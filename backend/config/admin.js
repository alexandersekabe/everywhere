import { pool } from './db.js';

export async function ensureAdminTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS admin_settings (
      id SERIAL PRIMARY KEY,
      key VARCHAR(100) NOT NULL UNIQUE,
      value TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS listing_subscriptions (
      id SERIAL PRIMARY KEY,
      listing_id INTEGER NOT NULL UNIQUE REFERENCES listings(id) ON DELETE CASCADE,
      host_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      monthly_rate NUMERIC NOT NULL DEFAULT 200.00,
      discount_percent INTEGER DEFAULT 0,
      discount_until TIMESTAMPTZ,
      active BOOLEAN DEFAULT TRUE,
      next_billing_date TIMESTAMPTZ NOT NULL DEFAULT NOW() + INTERVAL '30 days',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    INSERT INTO admin_settings (key, value) VALUES ('monthly_rate', '200.00') ON CONFLICT DO NOTHING;
    INSERT INTO admin_settings (key, value) VALUES ('early_bird_discount', '90') ON CONFLICT DO NOTHING;
    INSERT INTO admin_settings (key, value) VALUES ('early_bird_until', '2025-02-28') ON CONFLICT DO NOTHING;
  `);
}

export async function getSetting(key) {
  const result = await pool.query('SELECT value FROM admin_settings WHERE key = $1', [key]);
  return result.rows[0]?.value;
}

export async function getAllSettings() {
  const result = await pool.query('SELECT key, value FROM admin_settings ORDER BY key');
  const settings = {};
  result.rows.forEach((row) => {
    settings[row.key] = row.value;
  });
  return settings;
}

export async function updateSetting(key, value) {
  await pool.query(
    'INSERT INTO admin_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = $2, updated_at = NOW()',
    [key, value]
  );
}
