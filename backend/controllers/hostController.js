import { pool } from '../config/db.js';
import { getAllSettings } from '../config/admin.js';

export async function listListingsForHost(req, res) {
  const hostId = req.auth.sub;
  try {
    const result = await pool.query(
      `SELECT l.*, ls.monthly_rate, ls.discount_percent, ls.discount_until, ls.active, ls.next_billing_date,
              ad.max_guests, ad.bedrooms, ad.beds, ad.bathrooms,
              vd.seating_capacity, vd.has_projector,
              act.duration_minutes, act.max_group_size
       FROM listings l
       LEFT JOIN listing_subscriptions ls ON ls.listing_id = l.id
       LEFT JOIN accommodation_details ad ON ad.listing_id = l.id
       LEFT JOIN venue_details vd ON vd.listing_id = l.id
       LEFT JOIN activity_details act ON act.listing_id = l.id
       WHERE l.host_id = $1
       ORDER BY l.created_at DESC`,
      [hostId]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('List host listings error:', error.message);
    res.status(500).json({ error: 'Unable to load your listings.' });
  }
}

export async function createListing(req, res) {
  const hostId = req.auth.sub;
  const { title, description, type, latitude, longitude, basePrice, priceModel, landmark, details } = req.body;

  if (!title || !description || !type || !basePrice) {
    return res.status(400).json({ error: 'Title, description, type, and price are required.' });
  }

  try {
    const settings = await getAllSettings();
    const monthlyRate = Number(settings.monthly_rate) || 200;
    const earlyBirdDiscount = Number(settings.early_bird_discount) || 0;
    const earlyBirdUntil = settings.early_bird_until ? new Date(settings.early_bird_until) : new Date();
    const isEarlyBird = new Date() < earlyBirdUntil;

    const listing = await pool.query(
      `INSERT INTO listings (host_id, title, description, type, latitude, longitude, base_price, price_model, landmark_directions, town_id, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 1, NOW())
       RETURNING id, title, type`,
      [hostId, title, description, type, latitude || 0, longitude || 0, basePrice, priceModel || 'per_night', landmark]
    );
    const listingId = listing.rows[0].id;

    if (type === 'accommodation' && details) {
      await pool.query(
        `INSERT INTO accommodation_details (listing_id, max_guests, bedrooms, beds, bathrooms, has_solar_backup, has_secure_parking)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [listingId, details.maxGuests, details.bedrooms, details.beds, details.bathrooms, details.solar, details.parking]
      );
    } else if (type === 'conference_venue' && details) {
      await pool.query(
        `INSERT INTO venue_details (listing_id, seating_capacity, has_projector, has_sound_system, has_catering_available, has_generator_or_inverter)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [listingId, details.seats, details.projector, details.sound, details.catering, details.power]
      );
    } else if (type === 'activity' && details) {
      await pool.query(
        `INSERT INTO activity_details (listing_id, duration_minutes, max_group_size, meeting_point, includes_food, requires_fitness_level)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [listingId, details.minutes, details.group, details.meeting, details.food, details.fitness || 'Easy']
      );
    }

    const discount = isEarlyBird ? earlyBirdDiscount : 0;
    const discountUntil = isEarlyBird ? earlyBirdUntil : null;
    await pool.query(
      `INSERT INTO listing_subscriptions (listing_id, host_id, monthly_rate, discount_percent, discount_until, active, next_billing_date)
       VALUES ($1, $2, $3, $4, $5, TRUE, NOW() + INTERVAL '30 days')`,
      [listingId, hostId, monthlyRate, discount, discountUntil]
    );

    res.status(201).json({
      listing: listing.rows[0],
      subscription: {
        monthlyRate,
        discount,
        discountUntil,
        effectiveRate: monthlyRate * (1 - discount / 100),
      },
    });
  } catch (error) {
    console.error('Create listing error:', error.message);
    res.status(500).json({ error: 'Unable to create your listing.' });
  }
}

export async function updateListing(req, res) {
  const hostId = req.auth.sub;
  const { id } = req.params;
  const { title, description, basePrice, details } = req.body;

  try {
    const listing = await pool.query('SELECT host_id FROM listings WHERE id = $1', [id]);
    if (!listing.rows[0] || listing.rows[0].host_id !== hostId) {
      return res.status(403).json({ error: 'You do not have permission to edit this listing.' });
    }

    await pool.query(
      'UPDATE listings SET title = COALESCE($1, title), description = COALESCE($2, description), base_price = COALESCE($3, base_price) WHERE id = $4',
      [title, description, basePrice, id]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Update listing error:', error.message);
    res.status(500).json({ error: 'Unable to update your listing.' });
  }
}

export async function deleteListing(req, res) {
  const hostId = req.auth.sub;
  const { id } = req.params;

  try {
    const listing = await pool.query('SELECT host_id FROM listings WHERE id = $1', [id]);
    if (!listing.rows[0] || listing.rows[0].host_id !== hostId) {
      return res.status(403).json({ error: 'You do not have permission to delete this listing.' });
    }

    await pool.query('DELETE FROM listings WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete listing error:', error.message);
    res.status(500).json({ error: 'Unable to delete your listing.' });
  }
}
