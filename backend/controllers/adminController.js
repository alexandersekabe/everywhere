import { pool } from '../config/db.js';
import { getAllSettings, updateSetting } from '../config/admin.js';

export async function getAdminSettings(req, res) {
  try {
    const settings = await getAllSettings();
    res.json(settings);
  } catch (error) {
    console.error('Get admin settings error:', error.message);
    res.status(500).json({ error: 'Unable to load settings.' });
  }
}

export async function updateAdminSettings(req, res) {
  const { monthlyRate, earlyBirdDiscount, earlyBirdUntil } = req.body;

  try {
    if (monthlyRate !== undefined) await updateSetting('monthly_rate', String(monthlyRate));
    if (earlyBirdDiscount !== undefined) await updateSetting('early_bird_discount', String(earlyBirdDiscount));
    if (earlyBirdUntil !== undefined) await updateSetting('early_bird_until', earlyBirdUntil);

    const settings = await getAllSettings();
    res.json(settings);
  } catch (error) {
    console.error('Update admin settings error:', error.message);
    res.status(500).json({ error: 'Unable to update settings.' });
  }
}

export async function getAllListings(req, res) {
  try {
    const result = await pool.query(`
      SELECT l.*, u.full_name, u.email,
             ls.monthly_rate, ls.discount_percent, ls.discount_until, ls.active, ls.next_billing_date,
             COUNT(b.id)::int as booking_count
      FROM listings l
      JOIN users u ON u.id = l.host_id
      LEFT JOIN listing_subscriptions ls ON ls.listing_id = l.id
      LEFT JOIN bookings b ON b.listing_id = l.id
      GROUP BY l.id, u.id, ls.id
      ORDER BY l.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Get all listings error:', error.message);
    res.status(500).json({ error: 'Unable to load listings.' });
  }
}

export async function getAllSubscriptions(req, res) {
  try {
    const result = await pool.query(`
      SELECT ls.*, l.title, l.type, u.full_name, u.email
      FROM listing_subscriptions ls
      JOIN listings l ON l.id = ls.listing_id
      JOIN users u ON u.id = ls.host_id
      ORDER BY ls.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Get subscriptions error:', error.message);
    res.status(500).json({ error: 'Unable to load subscriptions.' });
  }
}

export async function toggleListingStatus(req, res) {
  const { id } = req.params;
  const { active } = req.body;

  try {
    await pool.query('UPDATE listing_subscriptions SET active = $1 WHERE listing_id = $2', [active, id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Toggle listing status error:', error.message);
    res.status(500).json({ error: 'Unable to update status.' });
  }
}

export async function updateSubscriptionRate(req, res) {
  const { id } = req.params;
  const { monthlyRate, discountPercent, discountUntil } = req.body;

  try {
    await pool.query(
      'UPDATE listing_subscriptions SET monthly_rate = COALESCE($1, monthly_rate), discount_percent = COALESCE($2, discount_percent), discount_until = COALESCE($3, discount_until) WHERE listing_id = $4',
      [monthlyRate, discountPercent, discountUntil, id]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Update subscription error:', error.message);
    res.status(500).json({ error: 'Unable to update subscription.' });
  }
}
