import { findAirportByCode } from '../services/airportService.js';
import { fetchWeatherForCoordinates } from '../services/weatherService.js';

/**
 * GET /api/weather?code=JFK
 * or
 * GET /api/weather?lat=40.6413&lon=-73.7781
 */
export async function getWeather(req, res, next) {
  try {
    const rawCode = typeof req.query.code === 'string' ? req.query.code.trim().toUpperCase() : '';

    if (rawCode) {
      if (!/^[A-Z0-9]{3,4}$/.test(rawCode)) {
        return res.status(400).json({
          error: 'Airport code must be a 3-letter IATA or 4-letter ICAO code (e.g., JFK or KJFK).',
        });
      }

      const { airport } = await findAirportByCode(rawCode);
      if (!airport) {
        return res.status(404).json({
          error: `No airport found matching code "${rawCode}".`,
        });
      }

      const weatherResult = await fetchWeatherForCoordinates(
        airport.latitude,
        airport.longitude
      );

      return res.json({
        ...weatherResult,
        airport: {
          iata: airport.iata,
          icao: airport.icao,
          name: airport.name,
          city: airport.city,
          country: airport.country,
          latitude: airport.latitude,
          longitude: airport.longitude,
        },
      });
    }

    const lat = Number(req.query.lat);
    const lon = Number(req.query.lon);

    const hasValidCoords =
      req.query.lat !== undefined &&
      req.query.lon !== undefined &&
      Number.isFinite(lat) &&
      Number.isFinite(lon) &&
      lat >= -90 &&
      lat <= 90 &&
      lon >= -180 &&
      lon <= 180;

    if (!hasValidCoords) {
      return res.status(400).json({
        error:
          'Provide either an airport code (?code=JFK) or valid coordinates (?lat=40.64&lon=-73.78).',
      });
    }

    const weatherResult = await fetchWeatherForCoordinates(lat, lon);

    return res.json({
      ...weatherResult,
      coordinates: { latitude: lat, longitude: lon },
    });
  } catch (error) {
    next(error);
  }
}
