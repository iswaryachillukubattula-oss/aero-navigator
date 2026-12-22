import { analyzeWeatherAwareRoute } from '../services/routeService.js';

/**
 * GET /api/routes/analyze?origin=JFK&destination=LHR
 */
export async function analyzeRoute(req, res, next) {
  try {
    const origin =
      typeof req.query.origin === 'string' ? req.query.origin.trim().toUpperCase() : '';
    const destination =
      typeof req.query.destination === 'string'
        ? req.query.destination.trim().toUpperCase()
        : '';

    if (!/^[A-Z0-9]{3,4}$/.test(origin) || !/^[A-Z0-9]{3,4}$/.test(destination)) {
      return res.status(400).json({
        error: 'Both origin and destination airport codes are required (e.g., ?origin=JFK&destination=LHR).',
      });
    }

    const analysis = await analyzeWeatherAwareRoute(origin, destination);
    return res.json(analysis);
  } catch (error) {
    next(error);
  }
}
