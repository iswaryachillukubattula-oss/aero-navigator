import { useEffect, useState } from 'react';
import { apiRequest } from '../api/apiClient.js';
import DataSourceBadge from '../components/common/DataSourceBadge.jsx';
import StatusBanner from '../components/common/StatusBanner.jsx';
import SummaryCard from '../components/dashboard/SummaryCard.jsx';
import FlightCard from '../components/flights/FlightCard.jsx';

const RISK_BADGE_MAP = {
  low: { className: 'badge-ok', label: 'Low Risk' },
  moderate: { className: 'badge-warn', label: 'Moderate Risk' },
  high: { className: 'badge-error', label: 'High Risk' },
};

function DashboardPage({ onNavigateTab, onCheckWeather, onInspectRoute }) {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removingFlight, setRemovingFlight] = useState('');

  async function loadDashboard() {
    setLoading(true);
    setError('');

    try {
      const data = await apiRequest('/api/dashboard');
      setOverview(data);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard overview.');
      setOverview(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handleUntrackFlight(flight) {
    setRemovingFlight(flight.flightNumber);
    try {
      await apiRequest(
        `/api/flights/tracked/${encodeURIComponent(flight.flightNumber)}`,
        { method: 'DELETE' }
      );
      await loadDashboard();
    } catch (err) {
      setError(err.message || 'Could not remove tracked flight.');
    } finally {
      setRemovingFlight('');
    }
  }

  if (loading) {
    return (
      <section className="card">
        <h2>Aero Navigator Dashboard</h2>
        <p className="muted-text">
          Loading tracked flights, airport stats, and live hub weather...
        </p>
      </section>
    );
  }

  if (error && !overview) {
    return (
      <section className="card">
        <h2>Aero Navigator Dashboard</h2>
        <StatusBanner variant="error">{error}</StatusBanner>
        <button type="button" className="btn" onClick={loadDashboard}>
          Retry
        </button>
      </section>
    );
  }

  const { system, tracked, weatherOverview } = overview;

  return (
    <div className="page-stack">
      <section className="card">
        <div className="section-header">
          <div>
            <h2>Operations Dashboard</h2>
            <p className="muted-text">
              Unified overview of tracked flights, airport coverage, and live Open-Meteo
              weather risk across global hubs.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-inline"
            onClick={loadDashboard}
          >
            Refresh Overview
          </button>
        </div>

        {error && <StatusBanner variant="error">{error}</StatusBanner>}
        {tracked.notice && <StatusBanner variant="warn">{tracked.notice}</StatusBanner>}
        {weatherOverview.weatherNotice && (
          <StatusBanner variant="warn">
            {weatherOverview.weatherNotice}
          </StatusBanner>
        )}
      </section>

      <section className="summary-grid">
        <SummaryCard
          title="Tracked Flights"
          value={tracked.count}
          subtitle={
            tracked.storage === 'mongodb'
              ? 'Persisted in MongoDB'
              : 'Temporary session storage'
          }
          badge={
            <DataSourceBadge
              source={
                tracked.storage === 'mongodb' ? 'mongodb' : 'local-reference'
              }
            />
          }
        />

        <SummaryCard
          title="Flight Feed Mode"
          value={system.flightFeedMode === 'live' ? 'Live API' : 'Sample Mode'}
          subtitle={
            system.flightFeedMode === 'live'
              ? 'Using FLIGHT_API_KEY'
              : 'Transparent demo flights'
          }
          badge={<DataSourceBadge source={system.flightFeedMode} />}
        />

        <SummaryCard
          title="Airport Directory"
          value={system.airportsCount}
          subtitle="Global IATA/ICAO airports"
          badge={<DataSourceBadge source={system.airportsStorage} />}
        />

        <SummaryCard
          title="Active Hub Alerts"
          value={weatherOverview.activeAlertCount}
          subtitle={`Across ${weatherOverview.loadedCount} of ${weatherOverview.hubCount} monitored hubs`}
          badge={
            <span
              className={`badge ${
                weatherOverview.activeAlertCount > 0 ? 'badge-warn' : 'badge-ok'
              }`}
            >
              {weatherOverview.activeAlertCount > 0 ? 'Alerts Active' : 'All Clear'}
            </span>
          }
        />
      </section>

      <section className="card">
        <div className="section-header">
          <div>
            <h3>Tracked Flights ({tracked.count})</h3>
            <p className="muted-text">
              Jump straight to weather-aware route visualization or airport weather.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-inline"
            onClick={() => onNavigateTab('flights')}
          >
            Search &amp; Track Flights
          </button>
        </div>

        {tracked.flights.length === 0 ? (
          <p className="muted-text" style={{ marginTop: '0.85rem' }}>
            You are not tracking any flights yet. Open the Flights tab to search and
            bookmark a flight.
          </p>
        ) : (
          <div className="flight-grid" style={{ marginTop: '1rem' }}>
            {tracked.flights.map((flight) => (
              <FlightCard
                key={`dash-${flight.flightNumber}`}
                flight={flight}
                isTracked
                onToggleTrack={handleUntrackFlight}
                onCheckWeather={onCheckWeather}
                onInspectRoute={onInspectRoute}
                actionDisabled={removingFlight === flight.flightNumber}
              />
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <div className="section-header">
          <div>
            <h3>Live Hub Weather Snapshot</h3>
            <p className="muted-text">
              Real-time conditions and risk scores at key international hubs.
            </p>
          </div>
          <DataSourceBadge source="live" provider="Open-Meteo" />
        </div>

        {weatherOverview.hubs.length === 0 ? (
          <p className="muted-text" style={{ marginTop: '0.85rem' }}>
            Live hub weather is unavailable offline. Verify internet access and click
            Refresh Overview.
          </p>
        ) : (
          <div className="hub-weather-grid">
            {weatherOverview.hubs.map((hub) => {
              const riskBadge =
                RISK_BADGE_MAP[hub.risk.level] || RISK_BADGE_MAP.low;

              return (
                <article key={hub.airport.iata} className="hub-card">
                  <div className="section-header">
                    <div>
                      <span className="code-pill">{hub.airport.iata}</span>
                      <strong style={{ marginLeft: '0.5rem' }}>
                        {hub.airport.city}
                      </strong>
                    </div>
                    <span className={`badge ${riskBadge.className}`}>
                      {riskBadge.label}
                    </span>
                  </div>

                  <div className="hub-temp-row">
                    <span className="hub-temp">{hub.weather.temperatureC}°C</span>
                    <span>{hub.weather.condition}</span>
                  </div>

                  <p className="muted-text" style={{ marginTop: '0.25rem' }}>
                    Wind: {hub.weather.windSpeedKn} kn (gusts{' '}
                    {hub.weather.windGustsKn} kn) &bull; Vis:{' '}
                    {hub.weather.visibilityKm !== null
                      ? `${hub.weather.visibilityKm} km`
                      : 'N/A'}
                  </p>

                  <div className="hub-card-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-inline btn-sm"
                      onClick={() => onCheckWeather(hub.airport.iata)}
                    >
                      Full Weather
                    </button>
                    {hub.airport.iata !== 'JFK' && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-inline btn-sm"
                        onClick={() => onInspectRoute('JFK', hub.airport.iata)}
                      >
                        Route from JFK
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default DashboardPage;
