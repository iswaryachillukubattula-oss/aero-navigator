import { getDatabaseStatus } from '../config/db.js';
import { findAirportByCode, searchAirports } from '../services/airportService.js';
import { getTrackedFlights } from '../services/flightService.js';
import { fetchWeatherForCoordinates } from '../services/weatherService.js';

const DEFAULT_HUB_CODES = ['JFK', 'LHR', 'DEL', 'SIN'];

/**
 * GET /api/dashboard
 * Aggregates system status, airport directory stats, tracked flights,
 * and live Open-Meteo hub weather snapshots in one endpoint.
 */
export async function getDashboardOverview(req, res, next) {
  try {
    const [airportRes, trackedRes] = await Promise.all([
      searchAirports('', 50),
      getTrackedFlights(),
    ]);

    const hubAirports = await Promise.all(
      DEFAULT_HUB_CODES.map((code) => findAirportByCode(code))
    );

    const validHubs = hubAirports
      .map((item) => item.airport)
      .filter(Boolean);

    const weatherSettled = await Promise.allSettled(
      validHubs.map(async (airport) => {
        const result = await fetchWeatherForCoordinates(
          airport.latitude,
          airport.longitude
        );
        return {
          airport: {
            iata: airport.iata,
            name: airport.name,
            city: airport.city,
            country: airport.country,
          },
          ...result,
        };
      })
    );

    const hubWeather = [];
    let weatherErrorCount = 0;

    for (const outcome of weatherSettled) {
      if (outcome.status === 'fulfilled') {
        hubWeather.push(outcome.value);
      } else {
        weatherErrorCount += 1;
      }
    }

    const activeWeatherAlerts = hubWeather.reduce(
      (sum, hub) => sum + (hub.risk?.alerts?.length || 0),
      0
    );

    return res.json({
      system: {
        database: getDatabaseStatus(),
        flightFeedMode: process.env.FLIGHT_API_KEY?.trim() ? 'live' : 'sample',
        airportsCount: airportRes.airports.length,
        airportsStorage: airportRes.storage,
      },
      tracked: {
        storage: trackedRes.storage,
        ...(trackedRes.notice ? { notice: trackedRes.notice } : {}),
        count: trackedRes.flights.length,
        flights: trackedRes.flights,
      },
      weatherOverview: {
        hubCount: validHubs.length,
        loadedCount: hubWeather.length,
        activeAlertCount: activeWeatherAlerts,
        weatherNotice:
          weatherErrorCount > 0
            ? `Live weather could not be loaded for ${weatherErrorCount} hub(s). Check internet connectivity or retry.`
            : undefined,
        hubs: hubWeather,
      },
    });
  } catch (error) {
    next(error);
  }
}
