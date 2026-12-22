import {
  createTrackedFlight,
  deleteTrackedFlightByNumber,
  getTrackedFlights,
  searchFlights,
} from '../services/flightService.js';

function normalizeCode(value) {
  return typeof value === 'string' ? value.trim().toUpperCase() : '';
}

/**
 * GET /api/flights/search?flight=BA178&origin=JFK&destination=LHR
 */
export async function handleSearchFlights(req, res, next) {
  try {
    const flight = normalizeCode(req.query.flight);
    const origin = normalizeCode(req.query.origin);
    const destination = normalizeCode(req.query.destination);

    if (flight && !/^[A-Z0-9]{2,8}$/.test(flight)) {
      return res.status(400).json({
        error: 'Flight number must be 2-8 alphanumeric characters (e.g., BA178).',
      });
    }

    if (origin && !/^[A-Z]{3}$/.test(origin)) {
      return res.status(400).json({
        error: 'Origin must be a 3-letter IATA airport code (e.g., JFK).',
      });
    }

    if (destination && !/^[A-Z]{3}$/.test(destination)) {
      return res.status(400).json({
        error: 'Destination must be a 3-letter IATA airport code (e.g., LHR).',
      });
    }

    const result = await searchFlights({ flight, origin, destination });

    return res.json({
      source: result.source,
      ...(result.provider ? { provider: result.provider } : {}),
      ...(result.notice ? { notice: result.notice } : {}),
      count: result.flights.length,
      flights: result.flights,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/flights/tracked
 */
export async function listTrackedFlights(req, res, next) {
  try {
    const result = await getTrackedFlights();
    return res.json({
      storage: result.storage,
      ...(result.notice ? { notice: result.notice } : {}),
      count: result.flights.length,
      flights: result.flights,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/flights/tracked
 */
export async function addTrackedFlight(req, res, next) {
  try {
    const flightNumber = normalizeCode(req.body.flightNumber);
    const airline = typeof req.body.airline === 'string' ? req.body.airline.trim() : '';
    const originIata = normalizeCode(req.body.originIata);
    const destinationIata = normalizeCode(req.body.destinationIata);
    const status = req.body.status || 'Scheduled';
    const aircraft = typeof req.body.aircraft === 'string' ? req.body.aircraft.trim() : 'Unknown';
    const departureTime =
      typeof req.body.departureTime === 'string' ? req.body.departureTime.trim() : '';
    const arrivalTime =
      typeof req.body.arrivalTime === 'string' ? req.body.arrivalTime.trim() : '';
    const source = req.body.source === 'live' ? 'live' : 'sample';
    const notes = typeof req.body.notes === 'string' ? req.body.notes.trim().slice(0, 200) : '';

    if (!/^[A-Z0-9]{2,8}$/.test(flightNumber)) {
      return res.status(400).json({
        error: 'Flight number is required (2-8 alphanumeric characters, e.g., BA178).',
      });
    }

    if (!airline) {
      return res.status(400).json({ error: 'Airline name is required.' });
    }

    if (!/^[A-Z]{3}$/.test(originIata) || !/^[A-Z]{3}$/.test(destinationIata)) {
      return res.status(400).json({
        error: 'Origin and destination must be valid 3-letter IATA codes.',
      });
    }

    if (originIata === destinationIata) {
      return res.status(400).json({
        error: 'Origin and destination airports cannot be the same.',
      });
    }

    const result = await createTrackedFlight({
      flightNumber,
      airline,
      originIata,
      destinationIata,
      status,
      aircraft: aircraft || 'Unknown',
      departureTime,
      arrivalTime,
      source,
      notes,
    });

    return res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/flights/tracked/:flightNumber
 */
export async function removeTrackedFlight(req, res, next) {
  try {
    const flightNumber = normalizeCode(req.params.flightNumber);

    if (!/^[A-Z0-9]{2,8}$/.test(flightNumber)) {
      return res.status(400).json({
        error: 'Invalid flight number.',
      });
    }

    const result = await deleteTrackedFlightByNumber(flightNumber);
    return res.json(result);
  } catch (error) {
    next(error);
  }
}
