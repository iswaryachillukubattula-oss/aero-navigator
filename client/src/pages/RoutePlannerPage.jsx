import { useEffect, useState } from 'react';
import { apiRequest } from '../api/apiClient.js';
import DataSourceBadge from '../components/common/DataSourceBadge.jsx';
import StatusBanner from '../components/common/StatusBanner.jsx';
import FlightMap from '../components/map/FlightMap.jsx';

const PRESET_ROUTES = [
  { origin: 'JFK', destination: 'LHR', label: 'JFK → LHR' },
  { origin: 'DEL', destination: 'DXB', label: 'DEL → DXB' },
  { origin: 'SIN', destination: 'HND', label: 'SIN → HND' },
  { origin: 'ORD', destination: 'LAX', label: 'ORD → LAX' },
];

const RISK_BADGE_MAP = {
  low: { className: 'badge-ok', label: 'Low Route Risk' },
  moderate: { className: 'badge-warn', label: 'Moderate Route Risk' },
  high: { className: 'badge-error', label: 'High Route Risk' },
};

function RoutePlannerPage({ initialOrigin = 'JFK', initialDestination = 'LHR' }) {
  const [airports, setAirports] = useState([]);
  const [originInput, setOriginInput] = useState(initialOrigin);
  const [destinationInput, setDestinationInput] = useState(initialDestination);
  const [routeData, setRouteData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function analyzeRoute(originCode, destinationCode) {
    const cleanOrigin = (originCode || '').trim().toUpperCase();
    const cleanDest = (destinationCode || '').trim().toUpperCase();

    if (!cleanOrigin || !cleanDest) {
      setError('Please select both origin and destination airports.');
      return;
    }

    if (cleanOrigin === cleanDest) {
      setError('Origin and destination airports must be different.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await apiRequest(
        `/api/routes/analyze?origin=${encodeURIComponent(cleanOrigin)}&destination=${encodeURIComponent(cleanDest)}`
      );
      setRouteData(data);
    } catch (err) {
      setError(err.message || 'Failed to analyze route weather.');
      setRouteData(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    apiRequest('/api/airports?limit=50')
      .then((data) => setAirports(data.airports || []))
      .catch(() => setAirports([]));
  }, []);

  useEffect(() => {
    setOriginInput(initialOrigin);
    setDestinationInput(initialDestination);
    analyzeRoute(initialOrigin, initialDestination);
  }, [initialOrigin, initialDestination]);

  function handleSubmit(event) {
    event.preventDefault();
    analyzeRoute(originInput, destinationInput);
  }

  function handlePresetSelect(preset) {
    setOriginInput(preset.origin);
    setDestinationInput(preset.destination);
    analyzeRoute(preset.origin, preset.destination);
  }

  const overallRiskStyle = routeData
    ? RISK_BADGE_MAP[routeData.overallRisk.level] || RISK_BADGE_MAP.low
    : null;

  return (
    <div className="page-stack">
      <section className="card">
        <div className="section-header">
          <div>
            <h2>Interactive Flight Map &amp; Weather-Aware Route Planner</h2>
            <p className="muted-text">
              Calculates great-circle waypoints and evaluates live Open-Meteo weather at
              departure, en-route checkpoints (25%, 50%, 75%), and arrival.
            </p>
          </div>
          {routeData && (
            <DataSourceBadge
              source={routeData.source}
              provider={routeData.provider}
            />
          )}
        </div>

        <form className="flight-search-grid" onSubmit={handleSubmit}>
          <select
            className="select-input"
            value={originInput}
            onChange={(e) => setOriginInput(e.target.value)}
            aria-label="Origin airport"
          >
            {airports.length === 0 ? (
              <option value={originInput}>{originInput}</option>
            ) : (
              airports.map((airport) => (
                <option key={`orig-${airport.iata}`} value={airport.iata}>
                  From: {airport.iata} — {airport.city} ({airport.country})
                </option>
              ))
            )}
          </select>

          <select
            className="select-input"
            value={destinationInput}
            onChange={(e) => setDestinationInput(e.target.value)}
            aria-label="Destination airport"
          >
            {airports.length === 0 ? (
              <option value={destinationInput}>{destinationInput}</option>
            ) : (
              airports.map((airport) => (
                <option key={`dest-${airport.iata}`} value={airport.iata}>
                  To: {airport.iata} — {airport.city} ({airport.country})
                </option>
              ))
            )}
          </select>

          <button type="submit" className="btn btn-inline" disabled={loading}>
            {loading ? 'Analyzing Route...' : 'Analyze Route'}
          </button>
        </form>

        <div className="preset-row">
          <span className="muted-text" style={{ marginTop: 0 }}>
            Quick routes:
          </span>
          {PRESET_ROUTES.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className="btn btn-secondary btn-inline btn-sm"
              onClick={() => handlePresetSelect(preset)}
              disabled={loading}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {error && <StatusBanner variant="error">{error}</StatusBanner>}
      </section>

      {loading && (
        <section className="card">
          <p className="muted-text">
            Computing great-circle route and fetching live weather along checkpoints...
          </p>
        </section>
      )}

      {!loading && routeData && (
        <>
          <section className="card">
            <div className="section-header">
              <div>
                <h3>
                  {routeData.origin.iata} ({routeData.origin.city}) &rarr;{' '}
                  {routeData.destination.iata} ({routeData.destination.city})
                </h3>
                <p className="muted-text">{routeData.overallRisk.advisory}</p>
              </div>
              {overallRiskStyle && (
                <span className={`badge ${overallRiskStyle.className}`}>
                  {overallRiskStyle.label}
                </span>
              )}
            </div>

            <div className="route-metrics-grid">
              <div className="metric-box">
                <span className="metric-label">Great-Circle Distance</span>
                <strong className="metric-value">
                  {routeData.metrics.distanceKm.toLocaleString()} km (
                  {routeData.metrics.distanceNm.toLocaleString()} NM)
                </strong>
              </div>
              <div className="metric-box">
                <span className="metric-label">Est. Flight Time</span>
                <strong className="metric-value">
                  {routeData.metrics.estimatedDuration}
                </strong>
              </div>
              <div className="metric-box">
                <span className="metric-label">Weather Checkpoints</span>
                <strong className="metric-value">
                  {routeData.checkpoints.length} live points
                </strong>
              </div>
              <div className="metric-box">
                <span className="metric-label">Active Route Alerts</span>
                <strong className="metric-value">
                  {routeData.overallRisk.alertCount}
                </strong>
              </div>
            </div>
          </section>

          <section className="card" style={{ padding: '1rem' }}>
            <FlightMap routeData={routeData} />
          </section>

          {routeData.overallRisk.alerts.length > 0 && (
            <section className="card">
              <h3>Route Weather Advisories</h3>
              <ul className="alert-list">
                {routeData.overallRisk.alerts.map((alert, idx) => (
                  <li
                    key={`${alert.checkpoint}-${idx}`}
                    className={`alert-item alert-item-${alert.severity}`}
                  >
                    <strong>[{alert.checkpoint}] {alert.title}:</strong>{' '}
                    {alert.message}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="card">
            <h3>Checkpoint Weather Breakdown</h3>
            <div className="checkpoint-grid">
              {routeData.checkpoints.map((cp) => {
                const cpBadge = RISK_BADGE_MAP[cp.risk.level] || RISK_BADGE_MAP.low;
                return (
                  <div key={cp.id} className="checkpoint-card">
                    <div className="section-header">
                      <strong>{cp.label}</strong>
                      <span className={`badge ${cpBadge.className}`}>
                        {cp.risk.level.toUpperCase()}
                      </span>
                    </div>
                    <p className="muted-text" style={{ marginTop: '0.25rem' }}>
                      {cp.latitude.toFixed(2)}°, {cp.longitude.toFixed(2)}°
                    </p>
                    <p style={{ marginTop: '0.5rem', fontWeight: 600 }}>
                      {cp.weather.temperatureC}°C &bull; {cp.weather.condition}
                    </p>
                    <p className="muted-text" style={{ marginTop: '0.25rem' }}>
                      Wind: {cp.weather.windSpeedKn} kn (gusts {cp.weather.windGustsKn}{' '}
                      kn)
                      <br />
                      Visibility:{' '}
                      {cp.weather.visibilityKm !== null
                        ? `${cp.weather.visibilityKm} km`
                        : 'N/A'}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default RoutePlannerPage;
