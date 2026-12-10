import { pool } from '../config/db.js';

// Get all countries
export const getCountries = async (req, res) => {
  try {
    const result = await pool.query('SELECT id, name, country_code FROM countries ORDER BY name ASC');
    res.json(result.rows);
  } catch (err) {
    console.error("Database error fetching countries:", err);
    res.status(500).json({ error: "Server internal error" });
  }
};

// Get provinces for a specific country ID
export const getProvincesByCountry = async (req, res) => {
  const { countryId } = req.query;
  if (!countryId) {
    return res.status(400).json({ error: "countryId parameter is required" });
  }
  try {
    const result = await pool.query(
      'SELECT id, name FROM provinces WHERE country_id = $1 ORDER BY name ASC',
      [countryId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Database error fetching provinces:", err);
    res.status(500).json({ error: "Server internal error" });
  }
};

// Get towns/townships for a specific province ID
export const getTownsByProvince = async (req, res) => {
  const { provinceId } = req.query;
  if (!provinceId) {
    return res.status(400).json({ error: "provinceId parameter is required" });
  }
  try {
    const result = await pool.query(
      'SELECT id, name, postal_code FROM towns WHERE province_id = $1 ORDER BY name ASC',
      [provinceId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Database error fetching towns:", err);
    res.status(500).json({ error: "Server internal error" });
  }
};
