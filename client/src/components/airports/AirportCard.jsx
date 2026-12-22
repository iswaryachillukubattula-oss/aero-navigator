function AirportCard({ airport, isSelected, onSelect }) {
  return (
    <button
      type="button"
      className={`airport-card ${isSelected ? 'airport-card-selected' : ''}`}
      onClick={() => onSelect(airport)}
    >
      <div className="airport-card-header">
        <span className="code-pill">{airport.iata}</span>
        <span className="icao-code">ICAO: {airport.icao}</span>
      </div>

      <h3 className="airport-name">{airport.name}</h3>
      <p className="airport-location">
        {airport.city}, {airport.country}
      </p>

      <div className="airport-meta">
        <span>
          {airport.latitude.toFixed(2)}°, {airport.longitude.toFixed(2)}°
        </span>
        <span>{airport.elevationFt} ft</span>
      </div>
    </button>
  );
}

export default AirportCard;
