import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { createAccessToken } from '../config/auth.js';

const publicUser = (user) => ({
  id: user.id,
  fullName: user.full_name,
  email: user.email,
  role: user.role,
});

export async function register(req, res) {
  const fullName = String(req.body.fullName || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (fullName.length < 2) return res.status(400).json({ error: 'Please enter your full name.' });
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
  if (password.length < 8) return res.status(400).json({ error: 'Your password must be at least 8 characters.' });

  try {
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured');
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO users (full_name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, full_name, email, role`,
      [fullName, email, passwordHash]
    );
    const user = result.rows[0];
    res.status(201).json({ user: publicUser(user), token: createAccessToken(user) });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ error: 'An account with this email already exists.' });
    console.error('Registration error:', error.message);
    res.status(500).json({ error: 'Unable to create your account.' });
  }
}

export async function login(req, res) {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });

  try {
    const result = await pool.query(
      'SELECT id, full_name, email, password_hash, role FROM users WHERE email = $1',
      [email]
    );
    const user = result.rows[0];
    if (!user || !user.password_hash || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Incorrect email or password.' });
    }

    res.json({ user: publicUser(user), token: createAccessToken(user) });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ error: 'Unable to sign in right now.' });
  }
}

export async function getCurrentUser(req, res) {
  try {
    const result = await pool.query(
      'SELECT id, full_name, email, role FROM users WHERE id = $1',
      [req.auth.sub]
    );
    if (!result.rows[0]) return res.status(401).json({ error: 'This account no longer exists.' });
    res.json({ user: publicUser(result.rows[0]) });
  } catch (error) {
    console.error('Session error:', error.message);
    res.status(500).json({ error: 'Unable to validate your session.' });
  }
}
