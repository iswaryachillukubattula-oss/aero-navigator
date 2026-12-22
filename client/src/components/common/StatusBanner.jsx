/**
 * Reusable banner for info notices, warnings, or API errors.
 */
function StatusBanner({ variant = 'info', children }) {
  if (!children) return null;

  return <div className={`banner banner-${variant}`}>{children}</div>;
}

export default StatusBanner;
