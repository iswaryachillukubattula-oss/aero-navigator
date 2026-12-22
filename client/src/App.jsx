import { useEffect, useState } from 'react';
import { apiRequest } from './api/apiClient.js';
import Navbar from './components/common/Navbar.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import AirportsPage from './pages/AirportsPage.jsx';
import WeatherPage from './pages/WeatherPage.jsx';
import FlightsPage from './pages/FlightsPage.jsx';
import RoutePlannerPage from './pages/RoutePlannerPage.jsx';

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'flights', label: 'Flights' },
  { id: 'routes', label: 'Route Map' },
  { id: 'weather', label: 'Weather' },
  { id: 'airports', label: 'Airports' },
  { id: 'status', label: 'System Status' },
];

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [weatherAirportCode, setWeatherAirportCode] = useState('JFK');
  const [routePair, setRoutePair] = useState({
    origin: 'JFK',
    destination: 'LHR',
  });
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function checkBackendHealth() {
    setLoading(true);
    setError('');

    try {
      const data = await apiRequest('/api/health');
      setHealth(data);
    } catch (err) {
      setError(err.message || 'Unable to reach the backend API.');
      setHealth(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    checkBackendHealth();
  }, []);

  function handleCheckWeather(iataCode) {
    setWeatherAirportCode(iataCode);
    setActiveTab('weather');
  }

  function handleInspectRoute(originIata, destinationIata) {
    setRoutePair({ origin: originIata, destination: destinationIata });
    setActiveTab('routes');
  }

  const isDbConnected = health?.database === 'connected';

  return (
    <div>
      <Navbar activeTab={activeTab} onSelectTab={setActiveTab} tabs={TABS} />

      <main className="app-main">
        {activeTab === 'dashboard' && (
          <DashboardPage
            onNavigateTab={setActiveTab}
            onCheckWeather={handleCheckWeather}
            onInspectRoute={handleInspectRoute}
          />
        )}

        {activeTab === 'flights' && (
          <FlightsPage
            onCheckWeather={handleCheckWeather}
            onInspectRoute={handleInspectRoute}
          />
        )}

        {activeTab === 'routes' && (
          <RoutePlannerPage
            initialOrigin={routePair.origin}
            initialDestination={routePair.destination}
          />
        )}

        {activeTab === 'weather' && (
          <WeatherPage initialAirportCode={weatherAirportCode} />
        )}

        {activeTab === 'airports' && (
          <AirportsPage onCheckWeather={handleCheckWeather} />
        )}

        {activeTab === 'status' && (
          <section className="card">
            <h2>System Health Check</h2>
            <p className="muted-text">
              Verifying communication between the React frontend, Express API, and MongoDB Atlas.
            </p>

            {loading && <p className="muted-text">Checking backend connection...</p>}

            {!loading && error && (
              <div className="status-row">
                <span className="badge badge-error">API Error: {error}</span>
              </div>
            )}

            {!loading && health && (
              <div className="status-row">
                <span className="badge badge-ok">API: {health.status}</span>
                <span className={`badge ${isDbConnected ? 'badge-ok' : 'badge-warn'}`}>
                  MongoDB: {health.database}
                </span>
              </div>
            )}

            <button className="btn" onClick={checkBackendHealth} disabled={loading}>
              {loading ? 'Checking...' : 'Re-check Connection'}
            </button>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
