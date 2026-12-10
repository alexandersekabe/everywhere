import { pool } from '../config/db.js';
import { towns } from './sampleData.js';

const offsets = { accommodation: [0.004, -0.003], conference_venue: [-0.003, 0.004], activity: [0.006, 0.005] };

async function findHostId(client) {
  const columns = await client.query(
    `SELECT column_name FROM information_schema.columns
     WHERE table_schema = current_schema() AND table_name = 'users' AND column_name IN ('role', 'is_host')`
  );
  const names = columns.rows.map((row) => row.column_name);
  const condition = names.includes('role') ? "role = 'host'" : names.includes('is_host') ? 'is_host = TRUE' : 'TRUE';
  const result = await client.query(`SELECT id FROM users WHERE ${condition} ORDER BY id LIMIT 1`);
  return result.rows[0]?.id ?? null;
}

async function seed() {
  const client = await pool.connect();
  const counts = { towns: 0, listings: 0, skipped: 0 };

  try {
    await client.query('BEGIN');
    const country = await client.query("SELECT id FROM countries WHERE country_code = 'ZA'");
    if (!country.rows[0]) throw new Error('South Africa (ZA) is missing from countries.');
    const countryId = country.rows[0].id;
    const hostId = await findHostId(client);

    for (const town of towns) {
      const province = await client.query(
        `INSERT INTO provinces (country_id, name) VALUES ($1, $2)
         ON CONFLICT (country_id, name) DO UPDATE SET name = EXCLUDED.name RETURNING id`,
        [countryId, town.province]
      );
      const provinceId = province.rows[0].id;
      const townResult = await client.query(
        `INSERT INTO towns (province_id, name, postal_code) VALUES ($1, $2, $3)
         ON CONFLICT (province_id, name) DO NOTHING RETURNING id`,
        [provinceId, town.name, town.postalCode]
      );
      if (townResult.rows[0]) counts.towns += 1;
      const townId = townResult.rows[0]?.id
        ?? (await client.query('SELECT id FROM towns WHERE province_id = $1 AND name = $2', [provinceId, town.name])).rows[0].id;

      for (const item of town.listings) {
        const exists = await client.query('SELECT 1 FROM listings WHERE town_id = $1 AND title = $2', [townId, item.title]);
        if (exists.rows[0]) { counts.skipped += 1; continue; }

        const [dLat, dLng] = offsets[item.type];
        const listing = await client.query(
          `INSERT INTO listings (host_id, town_id, title, description, type, landmark_directions, latitude, longitude, base_price, price_model, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW() - make_interval(days => $11::int))
           RETURNING id`,
          [hostId, townId, item.title, item.description, item.type, item.landmark, town.lat + dLat, town.lng + dLng, item.price, item.model, counts.listings % 45]
        );
        const id = listing.rows[0].id;
        const d = item.d;

        if (item.type === 'accommodation') {
          await client.query(
            `INSERT INTO accommodation_details (listing_id, max_guests, bedrooms, beds, bathrooms, has_solar_backup, has_secure_parking)
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [id, d.guests, d.bedrooms, d.beds, d.bathrooms, d.solar, d.parking]
          );
        } else if (item.type === 'conference_venue') {
          await client.query(
            `INSERT INTO venue_details (listing_id, seating_capacity, has_projector, has_sound_system, has_catering_available, has_generator_or_inverter)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [id, d.seats, d.projector, d.sound, d.catering, d.power]
          );
        } else {
          await client.query(
            `INSERT INTO activity_details (listing_id, duration_minutes, max_group_size, meeting_point, includes_food, requires_fitness_level)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [id, d.minutes, d.group, d.meeting, d.food, d.fitness]
          );
        }
        counts.listings += 1;
      }
    }

    await client.query('COMMIT');
    console.log(`Seed complete: ${counts.towns} towns and ${counts.listings} listings added, ${counts.skipped} already present.`);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((error) => {
  console.error('Seed failed:', error.message);
  process.exit(1);
});
