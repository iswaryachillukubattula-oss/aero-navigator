import Airport from '../models/Airport.js';
import { getDatabaseStatus } from '../config/db.js';
import { airportsSeed } from '../data/airportsSeed.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function filterSeedAirports(query, limit) {
  const term = query.toLowerCase();
  const filtered = term
    ? airportsSeed.filter(
        (airport) =>
          airport.iata.toLowerCase().includes(term) ||
          airport.icao.toLowerCase().includes(term) ||
          airport.name.toLowerCase().includes(term) ||
          airport.city.toLowerCase().includes(term) ||
          airport.country.toLowerCase().includes(term)
      )
    : airportsSeed;

  return filtered.slice(0, limit);
}

/**
 * Searches airports from MongoDB when connected, or falls back to the local
 * reference dataset when MongoDB is disconnected.
 */
export async function searchAirports(rawQuery = '', limit = 50) {
  if (getDatabaseStatus() === 'connected') {
    const filter = rawQuery
      ? {
          $or: [
            { iata: { $regex: escapeRegex(rawQuery), $options: 'i' } },
            { icao: { $regex: escapeRegex(rawQuery), $options: 'i' } },
            { name: { $regex: escapeRegex(rawQuery), $options: 'i' } },
            { city: { $regex: escapeRegex(rawQuery), $options: 'i' } },
            { country: { $regex: escapeRegex(rawQuery), $options: 'i' } },
          ],
        }
      : {};

    const airports = await Airport.find(filter)
      .sort({ city: 1, iata: 1 })
      .limit(limit)
      .lean();

    const notice =
      !rawQuery && airports.length === 0
        ? 'MongoDB is connected, but the airports collection is empty. Run "npm run seed:airports" inside server/ to populate it.'
        : undefined;

    return {
      storage: 'mongodb',
      notice,
      airports,
    };
  }

  return {
    storage: 'local-reference',
    notice:
      'MongoDB is not connected yet. Showing local reference airport data until MONGODB_URI is configured and seeded.',
    airports: filterSeedAirports(rawQuery, limit),
  };
}

/**
 * Looks up a single airport by its 3-letter IATA or 4-letter ICAO code.
 */
export async function findAirportByCode(rawCode) {
  const code = (rawCode || '').trim().toUpperCase();

  if (getDatabaseStatus() === 'connected') {
    const airport = await Airport.findOne({
      $or: [{ iata: code }, { icao: code }],
    }).lean();

    return {
      storage: 'mongodb',
      airport,
    };
  }

  const airport =
    airportsSeed.find((item) => item.iata === code || item.icao === code) || null;

  return {
    storage: 'local-reference',
    notice: 'MongoDB is not connected yet. Using local reference airport data.',
    airport,
  };
}
