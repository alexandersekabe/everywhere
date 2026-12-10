import express from 'express';
import { getCountries, getProvincesByCountry, getTownsByProvince } from '../controllers/locationController.js';

const router = express.Router();

router.get('/countries', getCountries);
router.get('/provinces', getProvincesByCountry);
router.get('/towns', getTownsByProvince);

export default router;
