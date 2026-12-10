import { pool } from '../config/db.js';

// Search listings by town and optional type filter
export const searchListings = async (req, res) => {
  const { townId, type } = req.query;

  if (!townId) {
    return res.status(400).json({ error: "townId parameter is required to search listings" });
  }

  try {
    // Base relational query string pulling from all detail extensions
    let queryString = `
      SELECT 
        l.id, 
        l.title, 
        l.description, 
        l.type, 
        l.base_price, 
        l.price_model,
        l.landmark_directions,
        l.latitude,
        l.longitude,
        l.created_at,
        COALESCE((
          SELECT ROUND(AVG(r.rating)::numeric, 1)
          FROM listing_reviews r
          WHERE r.listing_id = l.id
        ), 0)::float AS rating,
        (
          SELECT COUNT(*)::int
          FROM listing_reviews r
          WHERE r.listing_id = l.id
        ) AS review_count,
        -- Accommodation Details
        a.max_guests, a.bedrooms, a.beds, a.bathrooms, a.has_solar_backup, a.has_secure_parking,
        -- Activity Details
        act.duration_minutes, act.max_group_size, act.meeting_point, act.includes_food, act.requires_fitness_level,
        -- Conference Venue Details
        v.seating_capacity, v.has_projector, v.has_sound_system, v.has_catering_available, v.has_generator_or_inverter
      FROM listings l
      LEFT JOIN accommodation_details a ON l.id = a.listing_id
      LEFT JOIN activity_details act ON l.id = act.listing_id
      LEFT JOIN venue_details v ON l.id = v.listing_id
      WHERE l.town_id = $1
    `;

    const queryParams = [townId];

    // Append dynamic filter if the user is looking for a specific category
    if (type) {
      queryString += ` AND l.type = $2`;
      queryParams.push(type);
    }

    // Sort listings newest first
    queryString += ` ORDER BY l.created_at DESC`;

    const result = await pool.query(queryString, queryParams);
    res.json(result.rows);
    
  } catch (err) {
    console.error("Database error while searching listings:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getListingReviews = async (req, res) => {
  const listingId = Number(req.params.listingId);
  if (!Number.isInteger(listingId) || listingId <= 0) {
    return res.status(400).json({ error: 'Invalid listing ID.' });
  }

  try {
    const result = await pool.query(
      `SELECT
         r.id,
         r.rating,
         r.comment,
         r.created_at,
         r.updated_at,
         r.user_id,
         u.full_name
       FROM listing_reviews r
       JOIN users u ON u.id = r.user_id
       WHERE r.listing_id = $1
       ORDER BY r.created_at DESC`,
      [listingId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Unable to load listing reviews:', error.message);
    res.status(500).json({ error: 'Unable to load reviews.' });
  }
};

export const saveListingReview = async (req, res) => {
  const listingId = Number(req.params.listingId);
  const userId = Number(req.auth.sub);
  const rating = Number(req.body.rating);
  const comment = String(req.body.comment || '').trim();

  if (!Number.isInteger(listingId) || listingId <= 0) {
    return res.status(400).json({ error: 'Invalid listing ID.' });
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
  }
  if (comment.length < 5 || comment.length > 1000) {
    return res.status(400).json({ error: 'Review must be between 5 and 1000 characters.' });
  }

  try {
    const listing = await pool.query('SELECT host_id FROM listings WHERE id = $1', [listingId]);
    if (!listing.rows[0]) return res.status(404).json({ error: 'Listing not found.' });
    if (Number(listing.rows[0].host_id) === userId) {
      return res.status(403).json({ error: 'You cannot review your own listing.' });
    }

    const result = await pool.query(
      `INSERT INTO listing_reviews (listing_id, user_id, rating, comment)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (listing_id, user_id)
       DO UPDATE SET rating = EXCLUDED.rating, comment = EXCLUDED.comment, updated_at = NOW()
       RETURNING id, listing_id, user_id, rating, comment, created_at, updated_at`,
      [listingId, userId, rating, comment]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Unable to save listing review:', error.message);
    res.status(500).json({ error: 'Unable to save your review.' });
  }
};
