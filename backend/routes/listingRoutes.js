import express from 'express';
import { requireAuth } from '../config/auth.js';
import { getListingReviews, saveListingReview, searchListings } from '../controllers/listingController.js';

const router = express.Router();

// Route: GET /api/listings/search?townId=1&type=accommodation
router.get('/search', searchListings);
router.get('/:listingId/reviews', getListingReviews);
router.post('/:listingId/reviews', requireAuth, saveListingReview);

export default router;
