import { useEffect, useState } from 'react';
import { apiRequest } from '../api/apiClient.js';
import StatusBanner from '../components/common/StatusBanner.jsx';
import RiskAlertBanner from '../components/weather/RiskAlertBanner.jsx';
import WeatherCard from '../components/weather/WeatherCard.jsx';

function WeatherPage({ initialAirportCode = 'JFK' }) {
  const [airports, setAirports] = useState([]);
  const [codeInput, setCodeInput] = useState(initialAirportCode);
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadAirportWeather(code) {
    const cleanCode = (code || '').trim().toUpperCase();
    if (!cleanCode) {
      setError('Please enter an IATA or ICAO airport code (e.g., JFK or EGLL).');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await apiRequest(
        `/api/weather?code=${encodeURIComponent(cleanCode)}`
      );
      setWeatherData(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch live weather.');
      setWeatherData(null);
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
    setCodeInput(initialAirportCode);
    loadAirportWeather(initialAirportCode);
  }, [initialAirportCode]);

  function handleSubmit(event) {
    event.preventDefault();
    loadAirportWeather(codeInput);
  }

  function handleDropdownChange(event) {
    const selected = event.target.value;
    if (!selected) return;
    setCodeInput(selected);
    loadAirportWeather(selected);
  }

  return (
    <div className="page-stack">
      <section className="card">
        <h2>Live Weather Monitoring &amp; Risk Alerts</h2>
        <p className="muted-text">
          Fetches real-time conditions from Open-Meteo and checks wind, visibility,
          precipitation, and storm thresholds.
        </p>

        <form className="search-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className="text-input"
            placeholder="Enter IATA or ICAO code (e.g., JFK, LHR, DEL)"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
            maxLength={4}
            aria-label="Airport code for weather"
          />

          {airports.length > 0 && (
            <select
              className="select-input"
              value={airports.some((a) => a.iata === codeInput) ? codeInput : ''}
              onChange={handleDropdownChange}
              aria-label="Select an airport"
            >
              <option value="">Quick-select airport...</option>
              {airports.map((airport) => (
                <option key={airport.iata} value={airport.iata}>
                  {airport.iata} — {airport.city} ({airport.country})
                </option>
              ))}
            </select>
          )}

          <button type="submit" className="btn btn-inline" disabled={loading}>
            {loading ? 'Checking...' : 'Check Weather'}
          </button>
        </form>

        {error && <StatusBanner variant="error">{error}</StatusBanner>}
      </section>

      {loading && (
        <section className="card">
          <p className="muted-text">Fetching live weather observations...</p>
        </section>
      )}

      {!loading && weatherData && (
        <>
          <RiskAlertBanner risk={weatherData.risk} />
          <WeatherCard weatherData={weatherData} />
        </>
      )}
    </div>
  );
}

export default WeatherPage;
