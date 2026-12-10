import express from 'express';
import { requireAuth, requireAdmin } from '../config/auth.js';
import { listListingsForHost, createListing, updateListing, deleteListing } from '../controllers/hostController.js';
import { getAdminSettings, updateAdminSettings, getAllListings, getAllSubscriptions, toggleListingStatus, updateSubscriptionRate } from '../controllers/adminController.js';

const router = express.Router();

router.get('/my-listings', requireAuth, listListingsForHost);
router.post('/listings', requireAuth, createListing);
router.patch('/listings/:id', requireAuth, updateListing);
router.delete('/listings/:id', requireAuth, deleteListing);

router.get('/settings', requireAdmin, getAdminSettings);
router.patch('/settings', requireAdmin, updateAdminSettings);
router.get('/all-listings', requireAdmin, getAllListings);
router.get('/subscriptions', requireAdmin, getAllSubscriptions);
router.patch('/listings/:id/status', requireAdmin, toggleListingStatus);
router.patch('/listings/:id/rate', requireAdmin, updateSubscriptionRate);

export default router;
