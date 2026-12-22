import TrackedFlight from '../models/TrackedFlight.js';
import { getDatabaseStatus } from '../config/db.js';
import { sampleFlights } from '../data/sampleFlights.js';
import { findAirportByCode } from './airportService.js';

const AVIATIONSTACK_BASE_URL = 'https://api.aviationstack.com/v1/flights';

// Used only when MongoDB is disconnected so tracking still works during local sessions
const inMemoryTrackedFlights = [];

function mapAviationStackStatus(rawStatus) {
  const normalized = (rawStatus || '').toLowerCase();
  if (normalized === 'active') return 'En Route';
  if (normalized === 'landed') return 'Landed';
  if (normalized === 'cancelled') return 'Cancelled';
  if (normalized === 'incident' || normalized === 'diverted') return 'Delayed';
  return 'Scheduled';
}

async function attachAirportMetadata(flight) {
  const [originRes, destRes] = await Promise.all([
    findAirportByCode(flight.originIata),
    findAirportByCode(flight.destinationIata),
  ]);

  return {
    ...flight,
    originAirport: originRes.airport
      ? {
          iata: originRes.airport.iata,
          name: originRes.airport.name,
          city: originRes.airport.city,
          country: originRes.airport.country,
          latitude: originRes.airport.latitude,
          longitude: originRes.airport.longitude,
        }
      : null,
    destinationAirport: destRes.airport
      ? {
          iata: destRes.airport.iata,
          name: destRes.airport.name,
          city: destRes.airport.city,
          country: destRes.airport.country,
          latitude: destRes.airport.latitude,
          longitude: destRes.airport.longitude,
        }
      : null,
  };
}

async function fetchLiveFlights({ flight, origin, destination }) {
  const apiKey = process.env.FLIGHT_API_KEY?.trim();
  const params = new URLSearchParams({
    access_key: apiKey,
    limit: '15',
  });

  if (flight) params.set('flight_iata', flight);
  if (origin) params.set('dep_iata', origin);
  if (destination) params.set('arr_iata', destination);

  let response;
  try {
    response = await fetch(`${AVIATIONSTACK_BASE_URL}?${params.toString()}`, {
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    const err = new Error('Unable to reach the live AviationStack flight API.');
    err.statusCode = 502;
    throw err;
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok || payload?.error) {
    const apiMessage = payload?.error?.message || `HTTP ${response.status}`;
    const err = new Error(`Live flight API error: ${apiMessage}`);
    err.statusCode = 502;
    throw err;
  }

  const items = Array.isArray(payload?.data) ? payload.data : [];

  const normalized = items
    .filter((item) => item?.flight?.iata && item?.departure?.iata && item?.arrival?.iata)
    .map((item) => ({
      flightNumber: item.flight.iata.toUpperCase(),
      airline: item.airline?.name || 'Unknown Airline',
      originIata: item.departure.iata.toUpperCase(),
      destinationIata: item.arrival.iata.toUpperCase(),
      status: mapAviationStackStatus(item.flight_status),
      aircraft: item.aircraft?.iata || 'Not specified',
      departureTime: item.departure?.scheduled || '',
      arrivalTime: item.arrival?.scheduled || '',
      altitudeFt: item.live?.altitude ? Math.round(item.live.altitude) : null,
      speedKn: item.live?.speed_horizontal
        ? Math.round(item.live.speed_horizontal * 0.539957)
        : null,
      source: 'live',
    }));

  const flights = await Promise.all(normalized.map(attachAirportMetadata));

  return {
    source: 'live',
    provider: 'AviationStack',
    flights,
  };
}

function filterSampleFlights({ flight, origin, destination }) {
  return sampleFlights.filter((item) => {
    if (flight && !item.flightNumber.includes(flight)) return false;
    if (origin && item.originIata !== origin) return false;
    if (destination && item.destinationIata !== destination) return false;
    return true;
  });
}

/**
 * Searches flights via AviationStack when FLIGHT_API_KEY is configured,
 * otherwise returns clearly labeled sample flights.
 */
export async function searchFlights({ flight = '', origin = '', destination = '' }) {
  const hasApiKey = Boolean(process.env.FLIGHT_API_KEY?.trim());

  if (hasApiKey) {
    return fetchLiveFlights({ flight, origin, destination });
  }

  const matched = filterSampleFlights({ flight, origin, destination });
  const flights = await Promise.all(matched.map(attachAirportMetadata));

  return {
    source: 'sample',
    notice:
      'FLIGHT_API_KEY is not set in server/.env. Displaying clearly labeled sample flight data for demonstration.',
    flights,
  };
}

export async function getTrackedFlights() {
  if (getDatabaseStatus() === 'connected') {
    const flights = await TrackedFlight.find().sort({ createdAt: -1 }).lean();
    return {
      storage: 'mongodb',
      flights,
    };
  }

  return {
    storage: 'in-memory-session',
    notice:
      'MongoDB is not connected yet. Tracked flights are kept in temporary server memory until MONGODB_URI is set.',
    flights: [...inMemoryTrackedFlights],
  };
}

export async function createTrackedFlight(flightPayload) {
  const { flightNumber } = flightPayload;

  if (getDatabaseStatus() === 'connected') {
    const existing = await TrackedFlight.findOne({ flightNumber }).lean();
    if (existing) {
      const err = new Error(`Flight ${flightNumber} is already in your tracked list.`);
      err.statusCode = 409;
      throw err;
    }

    const created = await TrackedFlight.create(flightPayload);
    return {
      storage: 'mongodb',
      flight: created,
    };
  }

  const existingLocal = inMemoryTrackedFlights.find(
    (item) => item.flightNumber === flightNumber
  );
  if (existingLocal) {
    const err = new Error(`Flight ${flightNumber} is already in your tracked list.`);
    err.statusCode = 409;
    throw err;
  }

  const createdLocal = {
    ...flightPayload,
    createdAt: new Date().toISOString(),
  };
  inMemoryTrackedFlights.unshift(createdLocal);

  return {
    storage: 'in-memory-session',
    flight: createdLocal,
  };
}

export async function deleteTrackedFlightByNumber(flightNumber) {
  if (getDatabaseStatus() === 'connected') {
    const deleted = await TrackedFlight.findOneAndDelete({ flightNumber }).lean();
    if (!deleted) {
      const err = new Error(`Tracked flight ${flightNumber} was not found.`);
      err.statusCode = 404;
      throw err;
    }

    return {
      storage: 'mongodb',
      removed: flightNumber,
    };
  }

  const index = inMemoryTrackedFlights.findIndex(
    (item) => item.flightNumber === flightNumber
  );
  if (index === -1) {
    const err = new Error(`Tracked flight ${flightNumber} was not found.`);
    err.statusCode = 404;
    throw err;
  }

  inMemoryTrackedFlights.splice(index, 1);

  return {
    storage: 'in-memory-session',
    removed: flightNumber,
  };
}
