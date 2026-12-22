import { findAirportByCode, searchAirports } from '../services/airportService.js';

/**
 * GET /api/airports?q=london&limit=24
 */
export async function listAirports(req, res, next) {
  try {
    const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const parsedLimit = Number.parseInt(req.query.limit, 10);
    const limit = Number.isFinite(parsedLimit)
      ? Math.min(Math.max(parsedLimit, 1), 50)
      : 50;

    const result = await searchAirports(rawQuery, limit);

    return res.json({
      storage: result.storage,
      ...(result.notice ? { notice: result.notice } : {}),
      count: result.airports.length,
      airports: result.airports,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/airports/:code
 */
export async function getAirportByCode(req, res, next) {
  try {
    const code = (req.params.code || '').trim().toUpperCase();

    if (!/^[A-Z0-9]{3,4}$/.test(code)) {
      return res.status(400).json({
        error: 'Airport code must be a 3-letter IATA or 4-letter ICAO code (e.g., JFK or KJFK).',
      });
    }

    const result = await findAirportByCode(code);

    if (!result.airport) {
      return res.status(404).json({
        error: `No airport found matching code "${code}".`,
      });
    }

    return res.json({
      storage: result.storage,
      ...(result.notice ? { notice: result.notice } : {}),
      airport: result.airport,
    });
  } catch (error) {
    next(error);
  }
}
