import DataSourceBadge from '../common/DataSourceBadge.jsx';

const STATUS_BADGE_MAP = {
  'En Route': 'badge-ok',
  Scheduled: 'badge-info',
  Delayed: 'badge-warn',
  Landed: 'badge-neutral',
  Cancelled: 'badge-error',
};

function FlightCard({
  flight,
  isTracked,
  onToggleTrack,
  onCheckWeather,
  onInspectRoute,
  actionDisabled = false,
}) {
  const statusClass = STATUS_BADGE_MAP[flight.status] || 'badge-neutral';

  return (
    <article className="card flight-card">
      <div className="flight-card-top">
        <div>
          <div className="flight-title-row">
            <span className="code-pill">{flight.flightNumber}</span>
            <h3 className="flight-airline">{flight.airline}</h3>
          </div>
          <p className="muted-text" style={{ marginTop: '0.2rem' }}>
            Aircraft: {flight.aircraft || 'Unknown'}
          </p>
        </div>

        <div className="flight-badges">
          <span className={`badge ${statusClass}`}>{flight.status}</span>
          <DataSourceBadge source={flight.source} />
        </div>
      </div>

      <div className="flight-route-strip">
        <div className="route-endpoint">
          <span className="route-iata">{flight.originIata}</span>
          {flight.originAirport && (
            <span className="route-city">{flight.originAirport.city}</span>
          )}
          {flight.departureTime && (
            <span className="route-time">Dep: {flight.departureTime}</span>
          )}
        </div>

        <div className="route-arrow" aria-hidden="true">
          &rarr;
        </div>

        <div className="route-endpoint route-endpoint-right">
          <span className="route-iata">{flight.destinationIata}</span>
          {flight.destinationAirport && (
            <span className="route-city">{flight.destinationAirport.city}</span>
          )}
          {flight.arrivalTime && (
            <span className="route-time">Arr: {flight.arrivalTime}</span>
          )}
        </div>
      </div>

      {(flight.altitudeFt !== null && flight.altitudeFt !== undefined) ||
      (flight.speedKn !== null && flight.speedKn !== undefined) ? (
        <div className="flight-telemetry">
          <span>
            Altitude:{' '}
            <strong>
              {flight.altitudeFt !== null ? `${flight.altitudeFt.toLocaleString()} ft` : 'N/A'}
            </strong>
          </span>
          <span>
            Speed:{' '}
            <strong>{flight.speedKn !== null ? `${flight.speedKn} kn` : 'N/A'}</strong>
          </span>
        </div>
      ) : null}

      <div className="flight-actions">
        {onToggleTrack && (
          <button
            type="button"
            className={`btn btn-inline ${isTracked ? 'btn-secondary' : ''}`}
            onClick={() => onToggleTrack(flight, isTracked)}
            disabled={actionDisabled}
          >
            {isTracked ? 'Untrack Flight' : 'Track Flight'}
          </button>
        )}

        {onInspectRoute && (
          <button
            type="button"
            className="btn btn-secondary btn-inline"
            onClick={() =>
              onInspectRoute(flight.originIata, flight.destinationIata)
            }
          >
            Route Map
          </button>
        )}

        {onCheckWeather && (
          <>
            <button
              type="button"
              className="btn btn-secondary btn-inline"
              onClick={() => onCheckWeather(flight.originIata)}
            >
              {flight.originIata} Weather
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-inline"
              onClick={() => onCheckWeather(flight.destinationIata)}
            >
              {flight.destinationIata} Weather
            </button>
          </>
        )}
      </div>
    </article>
  );
}

export default FlightCard;
