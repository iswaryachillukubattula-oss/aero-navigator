import { Router } from 'express';
import { getAirportByCode, listAirports } from '../controllers/airportController.js';

const router = Router();

router.get('/', listAirports);
router.get('/:code', getAirportByCode);

export default router;
