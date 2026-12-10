import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import express from 'express';
import pg from 'pg';
import { pool } from '../config/db.js';
import { ensureUsersTable } from '../config/users.js';
import authRoutes from '../routes/authRoutes.js';

test('authentication works with fresh and legacy users tables', {
  skip: !process.env.TEST_DATABASE_URL && 'Set TEST_DATABASE_URL to run PostgreSQL integration tests',
}, async () => {
  const client = new pg.Client({ connectionString: process.env.TEST_DATABASE_URL });
  await client.connect();
  const originalQuery = pool.query;
  const originalSecret = process.env.JWT_SECRET;
  let server;

  try {
    await client.query('BEGIN');
    const schema = `auth_test_${randomUUID().replaceAll('-', '')}`;
    await client.query(`CREATE SCHEMA "${schema}"`);
    await client.query(`SET LOCAL search_path TO "${schema}"`);
    pool.query = client.query.bind(client);
    process.env.JWT_SECRET = 'test-secret';

    await ensureUsersTable(client);
    await ensureUsersTable(client);
    await client.query('DROP TABLE users');
    await client.query(`
      CREATE TABLE users (
        id SERIAL PRIMARY KEY,
        full_name VARCHAR(120) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        phone_number VARCHAR(30) NOT NULL UNIQUE,
        is_host BOOLEAN DEFAULT FALSE
      );
      INSERT INTO users (full_name, email, phone_number, is_host)
      VALUES ('Legacy Host', 'legacy@example.invalid', 'test-phone', TRUE);
    `);
    await ensureUsersTable(client);
    await ensureUsersTable(client);
    const legacy = await client.query('SELECT role, password_hash, phone_number FROM users WHERE email = $1', ['legacy@example.invalid']);
    assert.deepEqual(legacy.rows[0], { role: 'host', password_hash: null, phone_number: 'test-phone' });

    const app = express();
    app.use(express.json());
    app.use('/api/auth', authRoutes);
    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    const base = `http://127.0.0.1:${server.address().port}/api/auth`;
    const post = (path, body) => fetch(`${base}/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    let response = await post('login', { email: 'legacy@example.invalid', password: 'password123' });
    assert.equal(response.status, 401);

    delete process.env.JWT_SECRET;
    response = await post('register', { fullName: 'New User', email: 'new@example.invalid', password: 'password123' });
    assert.equal(response.status, 500);
    assert.equal((await client.query('SELECT COUNT(*)::int AS count FROM users')).rows[0].count, 1);
    process.env.JWT_SECRET = 'test-secret';

    response = await post('register', { fullName: 'New User', email: 'NEW@example.invalid', password: 'password123' });
    assert.equal(response.status, 201);
    const registered = await response.json();
    assert.equal(registered.user.email, 'new@example.invalid');
    assert.equal(registered.user.role, 'traveller');
    response = await fetch(`${base}/me`, { headers: { Authorization: `Bearer ${registered.token}` } });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).user.id, registered.user.id);
    response = await post('login', { email: 'new@example.invalid', password: 'password123' });
    assert.equal(response.status, 200);
    response = await post('login', { email: 'new@example.invalid', password: 'wrong-password' });
    assert.equal(response.status, 401);
    response = await post('register', { fullName: 'New User', email: 'new@example.invalid', password: 'password123' });
    assert.equal(response.status, 409);
  } finally {
    if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    pool.query = originalQuery;
    if (originalSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalSecret;
    await client.query('ROLLBACK');
    await client.end();
    await pool.end?.();
  }
});
