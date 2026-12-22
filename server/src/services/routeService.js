import { findAirportByCode } from './airportService.js';
import { fetchWeatherForCoordinates } from './weatherService.js';

const EARTH_RADIUS_KM = 6371;
const RISK_PRIORITY = { low: 1, moderate: 2, high: 3 };

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

function toDegrees(radians) {
  return (radians * 180) / Math.PI;
}

/**
 * Computes great-circle distance between two coordinates using the Haversine formula.
 */
export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c);
}

/**
 * Interpolates points along the great-circle arc using 3D spherical linear interpolation (slerp).
 * Returns checkpoints from t = 0 (origin) to t = 1 (destination).
 */
export function buildGreatCircleCheckpoints(origin, destination, fractions = [0, 0.25, 0.5, 0.75, 1]) {
  const lat1 = toRadians(origin.latitude);
  const lon1 = toRadians(origin.longitude);
  const lat2 = toRadians(destination.latitude);
  const lon2 = toRadians(destination.longitude);

  const x1 = Math.cos(lat1) * Math.cos(lon1);
  const y1 = Math.cos(lat1) * Math.sin(lon1);
  const z1 = Math.sin(lat1);

  const x2 = Math.cos(lat2) * Math.cos(lon2);
  const y2 = Math.cos(lat2) * Math.sin(lon2);
  const z2 = Math.sin(lat2);

  const dot = Math.min(1, Math.max(-1, x1 * x2 + y1 * y2 + z1 * z2));
  const omega = Math.acos(dot);

  return fractions.map((t, index) => {
    let latitude = origin.latitude;
    let longitude = origin.longitude;

    if (t === 1) {
      latitude = destination.latitude;
      longitude = destination.longitude;
    } else if (t > 0 && omega > 1e-6) {
      const sinOmega = Math.sin(omega);
      const weightA = Math.sin((1 - t) * omega) / sinOmega;
      const weightB = Math.sin(t * omega) / sinOmega;

      const x = weightA * x1 + weightB * x2;
      const y = weightA * y1 + weightB * y2;
      const z = weightA * z1 + weightB * z2;

      latitude = Number(toDegrees(Math.atan2(z, Math.sqrt(x * x + y * y))).toFixed(4));
      longitude = Number(toDegrees(Math.atan2(y, x)).toFixed(4));
    }

    let label = `Waypoint ${index}`;
    let kind = 'waypoint';

    if (t === 0) {
      label = `${origin.iata} Departure`;
      kind = 'origin';
    } else if (t === 1) {
      label = `${destination.iata} Arrival`;
      kind = 'destination';
    } else {
      label = `En-Route ${Math.round(t * 100)}%`;
    }

    return {
      id: `cp-${index}`,
      label,
      kind,
      progressPercent: Math.round(t * 100),
      latitude,
      longitude,
    };
  });
}

function higherRisk(riskA, riskB) {
  return RISK_PRIORITY[riskA] >= RISK_PRIORITY[riskB] ? riskA : riskB;
}

function formatDurationMinutes(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m`;
}

/**
 * Computes great-circle route metrics, fetches live Open-Meteo weather along the route,
 * and scores each flight segment for weather-aware visualization.
 */
export async function analyzeWeatherAwareRoute(originCode, destinationCode) {
  const [originRes, destRes] = await Promise.all([
    findAirportByCode(originCode),
    findAirportByCode(destinationCode),
  ]);

  if (!originRes.airport) {
    const err = new Error(`Origin airport "${originCode}" was not found.`);
    err.statusCode = 404;
    throw err;
  }

  if (!destRes.airport) {
    const err = new Error(`Destination airport "${destinationCode}" was not found.`);
    err.statusCode = 404;
    throw err;
  }

  const origin = originRes.airport;
  const destination = destRes.airport;

  if (origin.iata === destination.iata) {
    const err = new Error('Origin and destination airports must be different.');
    err.statusCode = 400;
    throw err;
  }

  const distanceKm = calculateDistanceKm(
    origin.latitude,
    origin.longitude,
    destination.latitude,
    destination.longitude
  );
  const distanceNm = Math.round(distanceKm * 0.539957);
  // Estimate flight time using ~860 km/h typical jet cruise plus 25 min climb/descent buffer
  const estimatedMinutes = Math.round((distanceKm / 860) * 60 + 25);

  const rawCheckpoints = buildGreatCircleCheckpoints(origin, destination);

  // Smooth curve points for map polyline rendering
  const denseFractions = Array.from({ length: 25 }, (_, i) => i / 24);
  const pathPoints = buildGreatCircleCheckpoints(origin, destination, denseFractions).map(
    (pt) => ({ latitude: pt.latitude, longitude: pt.longitude })
  );

  // Fetch real-time weather at every route checkpoint in parallel
  const weatherResults = await Promise.all(
    rawCheckpoints.map((cp) =>
      fetchWeatherForCoordinates(cp.latitude, cp.longitude)
    )
  );

  const checkpoints = rawCheckpoints.map((cp, index) => ({
    ...cp,
    weather: weatherResults[index].weather,
    risk: weatherResults[index].risk,
  }));

  const segments = [];
  for (let i = 0; i < checkpoints.length - 1; i += 1) {
    const from = checkpoints[i];
    const to = checkpoints[i + 1];
    segments.push({
      id: `seg-${i}`,
      fromLabel: from.label,
      toLabel: to.label,
      from: { latitude: from.latitude, longitude: from.longitude },
      to: { latitude: to.latitude, longitude: to.longitude },
      riskLevel: higherRisk(from.risk.level, to.risk.level),
    });
  }

  let overallRiskLevel = 'low';
  const routeAlerts = [];

  for (const cp of checkpoints) {
    overallRiskLevel = higherRisk(overallRiskLevel, cp.risk.level);
    for (const alert of cp.risk.alerts) {
      routeAlerts.push({
        checkpoint: cp.label,
        ...alert,
      });
    }
  }

  const advisory =
    overallRiskLevel === 'high'
      ? 'High weather risk detected on one or more route checkpoints. Consider alternate routing, altitude adjustment, or departure timing review.'
      : overallRiskLevel === 'moderate'
        ? 'Moderate weather conditions detected along the route. Monitor wind gusts, visibility, and active advisories.'
        : 'Weather conditions along all route checkpoints currently indicate low operational risk.';

  return {
    source: 'live',
    provider: 'Open-Meteo',
    origin,
    destination,
    metrics: {
      distanceKm,
      distanceNm,
      estimatedMinutes,
      estimatedDuration: formatDurationMinutes(estimatedMinutes),
    },
    overallRisk: {
      level: overallRiskLevel,
      advisory,
      alertCount: routeAlerts.length,
      alerts: routeAlerts,
    },
    checkpoints,
    segments,
    pathPoints,
  };
}
