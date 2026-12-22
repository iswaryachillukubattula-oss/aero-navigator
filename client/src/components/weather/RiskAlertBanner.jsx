function RiskAlertBanner({ risk }) {
  if (!risk) return null;

  const levelStyles = {
    low: {
      badgeClass: 'badge-ok',
      panelClass: 'risk-panel-low',
      label: 'Low Weather Risk',
    },
    moderate: {
      badgeClass: 'badge-warn',
      panelClass: 'risk-panel-moderate',
      label: 'Moderate Weather Risk',
    },
    high: {
      badgeClass: 'badge-error',
      panelClass: 'risk-panel-high',
      label: 'High Weather Risk',
    },
  };

  const style = levelStyles[risk.level] || levelStyles.low;

  return (
    <section className={`card risk-panel ${style.panelClass}`}>
      <div className="section-header">
        <div>
          <h3>Weather Risk Assessment</h3>
          <p className="muted-text">{risk.summary}</p>
        </div>
        <span className={`badge ${style.badgeClass}`}>{style.label}</span>
      </div>

      {risk.alerts && risk.alerts.length > 0 ? (
        <ul className="alert-list">
          {risk.alerts.map((alert, index) => (
            <li
              key={`${alert.title}-${index}`}
              className={`alert-item alert-item-${alert.severity}`}
            >
              <strong>{alert.title}:</strong> {alert.message}
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted-text" style={{ marginTop: '0.75rem' }}>
          No active wind, visibility, precipitation, or storm alerts at this location.
        </p>
      )}
    </section>
  );
}

export default RiskAlertBanner;
