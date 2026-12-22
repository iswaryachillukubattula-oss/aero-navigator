function SummaryCard({ title, value, subtitle, badge }) {
  return (
    <article className="card summary-card">
      <div className="section-header">
        <span className="metric-label">{title}</span>
        {badge}
      </div>
      <div className="summary-value">{value}</div>
      {subtitle && <p className="muted-text">{subtitle}</p>}
    </article>
  );
}

export default SummaryCard;
