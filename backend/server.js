import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import locationRoutes from './routes/locationRoutes.js';
import listingRoutes from './routes/listingRoutes.js';
import { pool } from './config/db.js';
import { ensureUsersTable } from './config/users.js';
import { ensureAdminTables } from './config/admin.js';
import { ensureReviewsTable } from './config/reviews.js';
import authRoutes from './routes/authRoutes.js';
import hostRoutes from './routes/hostRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;


app.use(cors());
app.use(express.json());

app.use('/api/locations', locationRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/host', hostRoutes);

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

async function startServer() {
  try {
    await pool.query('SELECT 1');
    await ensureUsersTable();
    await ensureAdminTables();
    await ensureReviewsTable();
    console.log('Database connection successful');
  } catch (error) {
    if (!process.env.DATABASE_URL) {
      console.log('DATABASE_URL is not configured; continuing without database access.');
    } else {
      console.error('Database connection failed:', error.message);
    }
  }
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`everywhere.com backend running on all interfaces at port ${PORT}`);
  });

  server.on('error', (error) => {
    console.error('Server failed to start:', error.message);
    process.exit(1);
  });
}

startServer();
