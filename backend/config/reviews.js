import { pool } from './db.js';

export async function ensureReviewsTable(db = pool) {
  await db.query(`
    CREATE TABLE IF NOT EXISTS listing_reviews (
      id SERIAL PRIMARY KEY,
      listing_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
      comment TEXT NOT NULL CHECK (char_length(comment) BETWEEN 5 AND 1000),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (listing_id, user_id)
    );

    CREATE INDEX IF NOT EXISTS listing_reviews_listing_id_idx
      ON listing_reviews (listing_id);
  `);
}
