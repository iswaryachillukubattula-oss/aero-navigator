import DataSourceBadge from '../common/DataSourceBadge.jsx';

function WeatherCard({ weatherData }) {
  if (!weatherData) return null;

  const { airport, weather, source, provider } = weatherData;

  return (
    <section className="card">
      <div className="section-header">
        <div>
          <h3>
            {airport
              ? `${airport.iata} — ${airport.name}`
              : 'Weather Observation'}
          </h3>
          {airport && (
            <p className="airport-location">
              {airport.city}, {airport.country} ({airport.latitude.toFixed(2)}°,{' '}
              {airport.longitude.toFixed(2)}°)
            </p>
          )}
        </div>
        <DataSourceBadge source={source} provider={provider} />
      </div>

      <div className="weather-highlight">
        <div className="weather-temp">{weather.temperatureC}°C</div>
        <div>
          <div className="weather-condition">{weather.condition}</div>
          <div className="muted-text">
            Observed: {weather.observedAt} ({weather.timezone})
          </div>
        </div>
      </div>

      <dl className="weather-grid">
        <div>
          <dt>Wind Speed</dt>
          <dd>{weather.windSpeedKn} kn</dd>
        </div>
        <div>
          <dt>Wind Gusts</dt>
          <dd>{weather.windGustsKn} kn</dd>
        </div>
        <div>
          <dt>Wind Direction</dt>
          <dd>{weather.windDirectionDeg}°</dd>
        </div>
        <div>
          <dt>Visibility</dt>
          <dd>
            {weather.visibilityKm !== null ? `${weather.visibilityKm} km` : 'N/A'}
          </dd>
        </div>
        <div>
          <dt>Precipitation</dt>
          <dd>{weather.precipitationMm} mm</dd>
        </div>
        <div>
          <dt>Cloud Cover</dt>
          <dd>{weather.cloudCoverPercent}%</dd>
        </div>
        <div>
          <dt>Humidity</dt>
          <dd>{weather.humidityPercent}%</dd>
        </div>
      </dl>
    </section>
  );
}

export default WeatherCard;
