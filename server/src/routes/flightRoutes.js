import { Router } from 'express';
import {
  addTrackedFlight,
  handleSearchFlights,
  listTrackedFlights,
  removeTrackedFlight,
} from '../controllers/flightController.js';

const router = Router();

router.get('/search', handleSearchFlights);
router.get('/tracked', listTrackedFlights);
router.post('/tracked', addTrackedFlight);
router.delete('/tracked/:flightNumber', removeTrackedFlight);

export default router;
