const OPEN_METEO_BASE_URL = 'https://api.open-meteo.com/v1/forecast';

// Standard WMO weather interpretation codes returned by Open-Meteo
const WMO_WEATHER_CODES = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  56: 'Light freezing drizzle',
  57: 'Dense freezing drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  66: 'Light freezing rain',
  67: 'Heavy freezing rain',
  71: 'Slight snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  77: 'Snow grains',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  85: 'Slight snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with slight hail',
  99: 'Thunderstorm with heavy hail',
};

const STORM_CODES = new Set([95, 96, 99]);
const FREEZING_OR_HEAVY_CODES = new Set([56, 57, 65, 66, 67, 75, 82, 86]);
const FOG_CODES = new Set([45, 48]);

export function describeWeatherCode(code) {
  return WMO_WEATHER_CODES[code] || `Weather code ${code}`;
}

/**
 * Evaluates aviation weather risk from current observations.
 * Returns a transparent level ('low' | 'moderate' | 'high') and specific alerts.
 */
export function evaluateWeatherRisk(weather) {
  const alerts = [];

  if (STORM_CODES.has(weather.weatherCode)) {
    alerts.push({
      severity: 'high',
      title: 'Thunderstorm Activity',
      message: `${weather.condition} detected. Severe turbulence, lightning, and convective hazards possible.`,
    });
  } else if (FREEZING_OR_HEAVY_CODES.has(weather.weatherCode)) {
    alerts.push({
      severity: 'high',
      title: 'Severe Precipitation / Icing Risk',
      message: `${weather.condition} reported. Surface contamination or icing risk.`,
    });
  } else if (FOG_CODES.has(weather.weatherCode)) {
    alerts.push({
      severity: 'moderate',
      title: 'Fog Advisory',
      message: `${weather.condition} reported. Expect reduced runway visual range.`,
    });
  }

  if (weather.windSpeedKn >= 30 || weather.windGustsKn >= 40) {
    alerts.push({
      severity: 'high',
      title: 'Strong Wind / Severe Gusts',
      message: `Sustained wind ${weather.windSpeedKn} kn (gusts ${weather.windGustsKn} kn). Crosswind and windshear risk.`,
    });
  } else if (weather.windSpeedKn >= 20 || weather.windGustsKn >= 28) {
    alerts.push({
      severity: 'moderate',
      title: 'Elevated Winds',
      message: `Wind ${weather.windSpeedKn} kn with gusts up to ${weather.windGustsKn} kn.`,
    });
  }

  if (weather.visibilityKm !== null) {
    if (weather.visibilityKm < 1.5) {
      alerts.push({
        severity: 'high',
        title: 'Very Low Visibility',
        message: `Visibility is ${weather.visibilityKm} km (below 1.5 km). Low-visibility procedures likely.`,
      });
    } else if (weather.visibilityKm < 5) {
      alerts.push({
        severity: 'moderate',
        title: 'Reduced Visibility',
        message: `Visibility is ${weather.visibilityKm} km (below 5 km).`,
      });
    }
  }

  if (weather.precipitationMm >= 10) {
    alerts.push({
      severity: 'high',
      title: 'Heavy Precipitation',
      message: `Precipitation rate is ${weather.precipitationMm} mm. Braking action may be affected.`,
    });
  } else if (weather.precipitationMm >= 2) {
    alerts.push({
      severity: 'moderate',
      title: 'Active Precipitation',
      message: `Precipitation measured at ${weather.precipitationMm} mm.`,
    });
  }

  const hasHigh = alerts.some((alert) => alert.severity === 'high');
  const hasModerate = alerts.some((alert) => alert.severity === 'moderate');
  const level = hasHigh ? 'high' : hasModerate ? 'moderate' : 'low';

  const summary =
    level === 'high'
      ? 'High weather risk — significant flight or terminal hazards detected.'
      : level === 'moderate'
        ? 'Moderate weather risk — monitor winds, visibility, or precipitation.'
        : 'Low weather risk — conditions are generally favorable.';

  return {
    level,
    summary,
    alerts,
  };
}

/**
 * Fetches live current weather from Open-Meteo for the given coordinates.
 */
export async function fetchWeatherForCoordinates(latitude, longitude) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'precipitation',
      'weather_code',
      'cloud_cover',
      'wind_speed_10m',
      'wind_gusts_10m',
      'wind_direction_10m',
      'visibility',
    ].join(','),
    wind_speed_unit: 'kn',
    timezone: 'auto',
  });

  const url = `${OPEN_METEO_BASE_URL}?${params.toString()}`;

  let response;
  try {
    response = await fetch(url, {
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    const err = new Error('Unable to reach the live Open-Meteo weather service.');
    err.statusCode = 502;
    throw err;
  }

  if (!response.ok) {
    const err = new Error(`Open-Meteo returned HTTP ${response.status}.`);
    err.statusCode = 502;
    throw err;
  }

  const payload = await response.json();
  const current = payload.current;

  if (!current) {
    const err = new Error('Open-Meteo response did not include current weather data.');
    err.statusCode = 502;
    throw err;
  }

  const visibilityKm =
    typeof current.visibility === 'number'
      ? Number((current.visibility / 1000).toFixed(1))
      : null;

  const weather = {
    temperatureC: current.temperature_2m,
    humidityPercent: current.relative_humidity_2m,
    precipitationMm: current.precipitation ?? 0,
    weatherCode: current.weather_code,
    condition: describeWeatherCode(current.weather_code),
    cloudCoverPercent: current.cloud_cover,
    windSpeedKn: Math.round(current.wind_speed_10m ?? 0),
    windGustsKn: Math.round(current.wind_gusts_10m ?? 0),
    windDirectionDeg: current.wind_direction_10m,
    visibilityKm,
    observedAt: current.time,
    timezone: payload.timezone || 'UTC',
  };

  const risk = evaluateWeatherRisk(weather);

  return {
    source: 'live',
    provider: 'Open-Meteo',
    weather,
    risk,
  };
}
