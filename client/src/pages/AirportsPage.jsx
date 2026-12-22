import { useEffect, useState } from 'react';
import { apiRequest } from '../api/apiClient.js';
import StatusBanner from '../components/common/StatusBanner.jsx';
import AirportCard from '../components/airports/AirportCard.jsx';
import AirportDetailPanel from '../components/airports/AirportDetailPanel.jsx';

function AirportsPage({ onCheckWeather }) {
  const [searchInput, setSearchInput] = useState('');
  const [airports, setAirports] = useState([]);
  const [selectedAirport, setSelectedAirport] = useState(null);
  const [storage, setStorage] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function fetchAirports(query = '') {
    setLoading(true);
    setError('');

    try {
      const params = query.trim()
        ? `?q=${encodeURIComponent(query.trim())}`
        : '';
      const data = await apiRequest(`/api/airports${params}`);

      setAirports(data.airports || []);
      setStorage(data.storage || '');
      setNotice(data.notice || '');

      // Keep the selected airport synced if it's still in results, or select the first one
      if (data.airports?.length > 0) {
        setSelectedAirport((prev) => {
          const stillPresent = data.airports.find((a) => a.iata === prev?.iata);
          return stillPresent || data.airports[0];
        });
      } else {
        setSelectedAirport(null);
      }
    } catch (err) {
      setError(err.message || 'Failed to load airports.');
      setAirports([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAirports();
  }, []);

  function handleSearchSubmit(event) {
    event.preventDefault();
    fetchAirports(searchInput);
  }

  function handleClearSearch() {
    setSearchInput('');
    fetchAirports('');
  }

  return (
    <div className="page-stack">
      <section className="card">
        <div className="section-header">
          <div>
            <h2>Airport Information</h2>
            <p className="muted-text">
              Search global airports by IATA/ICAO code, city, airport name, or country.
            </p>
          </div>
          {storage && (
            <span className={`badge ${storage === 'mongodb' ? 'badge-ok' : 'badge-warn'}`}>
              Source: {storage === 'mongodb' ? 'MongoDB' : 'Local Reference'}
            </span>
          )}
        </div>

        <form className="search-form" onSubmit={handleSearchSubmit}>
          <input
            type="text"
            className="text-input"
            placeholder="Try JFK, London, DEL, or Singapore..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Search airports"
          />
          <button type="submit" className="btn btn-inline" disabled={loading}>
            Search
          </button>
          {searchInput && (
            <button
              type="button"
              className="btn btn-secondary btn-inline"
              onClick={handleClearSearch}
              disabled={loading}
            >
              Clear
            </button>
          )}
        </form>

        {notice && (
          <StatusBanner variant="warn">{notice}</StatusBanner>
        )}

        {error && (
          <StatusBanner variant="error">{error}</StatusBanner>
        )}
      </section>

      {loading ? (
        <section className="card">
          <p className="muted-text">Loading airport directory...</p>
        </section>
      ) : airports.length === 0 ? (
        <section className="card">
          <p className="muted-text">
            No airports matched &ldquo;{searchInput}&rdquo;. Try another city or 3-letter IATA code.
          </p>
        </section>
      ) : (
        <div className="airports-layout">
          <div className="airport-grid">
            {airports.map((airport) => (
              <AirportCard
                key={airport.iata}
                airport={airport}
                isSelected={selectedAirport?.iata === airport.iata}
                onSelect={setSelectedAirport}
              />
            ))}
          </div>

          <AirportDetailPanel
            airport={selectedAirport}
            onCheckWeather={onCheckWeather}
          />
        </div>
      )}
    </div>
  );
}

export default AirportsPage;
