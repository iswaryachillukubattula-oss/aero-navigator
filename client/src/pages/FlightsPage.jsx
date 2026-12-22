import { useEffect, useState } from 'react';
import { apiRequest } from '../api/apiClient.js';
import DataSourceBadge from '../components/common/DataSourceBadge.jsx';
import StatusBanner from '../components/common/StatusBanner.jsx';
import FlightCard from '../components/flights/FlightCard.jsx';

function FlightsPage({ onCheckWeather, onInspectRoute }) {
  const [flightInput, setFlightInput] = useState('');
  const [originInput, setOriginInput] = useState('');
  const [destinationInput, setDestinationInput] = useState('');

  const [searchResults, setSearchResults] = useState([]);
  const [searchSource, setSearchSource] = useState('');
  const [searchProvider, setSearchProvider] = useState('');
  const [searchNotice, setSearchNotice] = useState('');
  const [searchLoading, setSearchLoading] = useState(true);
  const [searchError, setSearchError] = useState('');

  const [trackedFlights, setTrackedFlights] = useState([]);
  const [trackedStorage, setTrackedStorage] = useState('');
  const [trackedNotice, setTrackedNotice] = useState('');
  const [trackedLoading, setTrackedLoading] = useState(true);
  const [trackError, setTrackError] = useState('');
  const [mutatingFlight, setMutatingFlight] = useState('');

  async function loadSearchResults(filters = {}) {
    setSearchLoading(true);
    setSearchError('');

    try {
      const params = new URLSearchParams();
      if (filters.flight) params.set('flight', filters.flight);
      if (filters.origin) params.set('origin', filters.origin);
      if (filters.destination) params.set('destination', filters.destination);

      const queryString = params.toString();
      const data = await apiRequest(
        `/api/flights/search${queryString ? `?${queryString}` : ''}`
      );

      setSearchResults(data.flights || []);
      setSearchSource(data.source || '');
      setSearchProvider(data.provider || '');
      setSearchNotice(data.notice || '');
    } catch (err) {
      setSearchError(err.message || 'Failed to search flights.');
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  }

  async function loadTrackedFlights() {
    setTrackedLoading(true);
    setTrackError('');

    try {
      const data = await apiRequest('/api/flights/tracked');
      setTrackedFlights(data.flights || []);
      setTrackedStorage(data.storage || '');
      setTrackedNotice(data.notice || '');
    } catch (err) {
      setTrackError(err.message || 'Failed to load tracked flights.');
    } finally {
      setTrackedLoading(false);
    }
  }

  useEffect(() => {
    loadSearchResults();
    loadTrackedFlights();
  }, []);

  function handleSearchSubmit(event) {
    event.preventDefault();
    loadSearchResults({
      flight: flightInput.trim().toUpperCase(),
      origin: originInput.trim().toUpperCase(),
      destination: destinationInput.trim().toUpperCase(),
    });
  }

  function handleResetFilters() {
    setFlightInput('');
    setOriginInput('');
    setDestinationInput('');
    loadSearchResults({});
  }

  async function handleToggleTrack(flight, currentlyTracked) {
    setMutatingFlight(flight.flightNumber);
    setTrackError('');

    try {
      if (currentlyTracked) {
        await apiRequest(`/api/flights/tracked/${encodeURIComponent(flight.flightNumber)}`, {
          method: 'DELETE',
        });
      } else {
        await apiRequest('/api/flights/tracked', {
          method: 'POST',
          body: JSON.stringify({
            flightNumber: flight.flightNumber,
            airline: flight.airline,
            originIata: flight.originIata,
            destinationIata: flight.destinationIata,
            status: flight.status,
            aircraft: flight.aircraft,
            departureTime: flight.departureTime,
            arrivalTime: flight.arrivalTime,
            source: flight.source,
          }),
        });
      }

      await loadTrackedFlights();
    } catch (err) {
      setTrackError(err.message || 'Could not update tracked flights.');
    } finally {
      setMutatingFlight('');
    }
  }

  const trackedSet = new Set(trackedFlights.map((item) => item.flightNumber));

  return (
    <div className="page-stack">
      <section className="card">
        <div className="section-header">
          <div>
            <h2>Flight Search &amp; Tracking</h2>
            <p className="muted-text">
              Search flights by flight number, origin IATA, or destination IATA and save
              flights to your tracked watchlist.
            </p>
          </div>
          <DataSourceBadge source={searchSource} provider={searchProvider} />
        </div>

        <form className="flight-search-grid" onSubmit={handleSearchSubmit}>
          <input
            type="text"
            className="text-input"
            placeholder="Flight (e.g., BA178)"
            value={flightInput}
            onChange={(e) => setFlightInput(e.target.value.toUpperCase())}
            maxLength={8}
            aria-label="Flight number"
          />
          <input
            type="text"
            className="text-input"
            placeholder="Origin IATA (e.g., JFK)"
            value={originInput}
            onChange={(e) => setOriginInput(e.target.value.toUpperCase())}
            maxLength={3}
            aria-label="Origin airport code"
          />
          <input
            type="text"
            className="text-input"
            placeholder="Destination IATA (e.g., LHR)"
            value={destinationInput}
            onChange={(e) => setDestinationInput(e.target.value.toUpperCase())}
            maxLength={3}
            aria-label="Destination airport code"
          />

          <div className="flight-search-buttons">
            <button type="submit" className="btn btn-inline" disabled={searchLoading}>
              {searchLoading ? 'Searching...' : 'Search Flights'}
            </button>
            {(flightInput || originInput || destinationInput) && (
              <button
                type="button"
                className="btn btn-secondary btn-inline"
                onClick={handleResetFilters}
                disabled={searchLoading}
              >
                Clear
              </button>
            )}
          </div>
        </form>

        {searchNotice && <StatusBanner variant="warn">{searchNotice}</StatusBanner>}
        {searchError && <StatusBanner variant="error">{searchError}</StatusBanner>}
      </section>

      <section className="card">
        <div className="section-header">
          <div>
            <h3>My Tracked Flights ({trackedFlights.length})</h3>
            <p className="muted-text">
              Saved flights remain accessible across your workflow.
            </p>
          </div>
          {trackedStorage && (
            <span
              className={`badge ${
                trackedStorage === 'mongodb' ? 'badge-ok' : 'badge-warn'
              }`}
            >
              {trackedStorage === 'mongodb' ? 'MongoDB' : 'Session Memory'}
            </span>
          )}
        </div>

        {trackedNotice && <StatusBanner variant="warn">{trackedNotice}</StatusBanner>}
        {trackError && <StatusBanner variant="error">{trackError}</StatusBanner>}

        {trackedLoading ? (
          <p className="muted-text" style={{ marginTop: '0.75rem' }}>
            Loading tracked flights...
          </p>
        ) : trackedFlights.length === 0 ? (
          <p className="muted-text" style={{ marginTop: '0.75rem' }}>
            No flights tracked yet. Click &ldquo;Track Flight&rdquo; on any result below.
          </p>
        ) : (
          <div className="flight-grid" style={{ marginTop: '1rem' }}>
            {trackedFlights.map((flight) => (
              <FlightCard
                key={`tracked-${flight.flightNumber}`}
                flight={flight}
                isTracked
                onToggleTrack={handleToggleTrack}
                onCheckWeather={onCheckWeather}
                onInspectRoute={onInspectRoute}
                actionDisabled={mutatingFlight === flight.flightNumber}
              />
            ))}
          </div>
        )}
      </section>

      <section className="page-stack">
        <div className="section-header">
          <h3>Search Results ({searchResults.length})</h3>
        </div>

        {searchLoading ? (
          <section className="card">
            <p className="muted-text">Searching flight schedules...</p>
          </section>
        ) : searchResults.length === 0 ? (
          <section className="card">
            <p className="muted-text">
              No flights matched your filters. Try clearing filters to view available flights.
            </p>
          </section>
        ) : (
          <div className="flight-grid">
            {searchResults.map((flight) => (
              <FlightCard
                key={flight.flightNumber}
                flight={flight}
                isTracked={trackedSet.has(flight.flightNumber)}
                onToggleTrack={handleToggleTrack}
                onCheckWeather={onCheckWeather}
                onInspectRoute={onInspectRoute}
                actionDisabled={mutatingFlight === flight.flightNumber}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default FlightsPage;
