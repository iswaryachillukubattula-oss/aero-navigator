function AirportDetailPanel({ airport, onCheckWeather }) {
  if (!airport) {
    return (
      <aside className="card detail-panel">
        <h3>Airport Details</h3>
        <p className="muted-text">
          Select any airport from the list to inspect its coordinates, elevation, and timezone.
        </p>
      </aside>
    );
  }

  const elevationMeters = Math.round(airport.elevationFt * 0.3048);

  return (
    <aside className="card detail-panel">
      <div className="detail-header">
        <span className="code-pill code-pill-lg">{airport.iata}</span>
        <div>
          <h3>{airport.name}</h3>
          <p className="airport-location">
            {airport.city}, {airport.country}
          </p>
        </div>
      </div>

      <dl className="detail-grid">
        <div>
          <dt>IATA Code</dt>
          <dd>{airport.iata}</dd>
        </div>
        <div>
          <dt>ICAO Code</dt>
          <dd>{airport.icao}</dd>
        </div>
        <div>
          <dt>Latitude</dt>
          <dd>{airport.latitude.toFixed(4)}°</dd>
        </div>
        <div>
          <dt>Longitude</dt>
          <dd>{airport.longitude.toFixed(4)}°</dd>
        </div>
        <div>
          <dt>Elevation</dt>
          <dd>
            {airport.elevationFt} ft ({elevationMeters} m)
          </dd>
        </div>
        <div>
          <dt>Timezone</dt>
          <dd>{airport.timezone}</dd>
        </div>
      </dl>

      {onCheckWeather && (
        <button
          type="button"
          className="btn"
          onClick={() => onCheckWeather(airport.iata)}
        >
          Check Live Weather for {airport.iata}
        </button>
      )}
    </aside>
  );
}

export default AirportDetailPanel;
