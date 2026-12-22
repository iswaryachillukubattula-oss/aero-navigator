/**
 * Displays a clear badge distinguishing live API data, sample data, and storage sources.
 */
function DataSourceBadge({ source, provider }) {
  if (!source) return null;

  const config = {
    live: {
      className: 'badge-ok',
      label: provider ? `Live API (${provider})` : 'Live API',
    },
    sample: {
      className: 'badge-warn',
      label: 'Sample Data',
    },
    mongodb: {
      className: 'badge-ok',
      label: 'MongoDB',
    },
    'local-reference': {
      className: 'badge-warn',
      label: 'Local Reference',
    },
  };

  const current = config[source] || {
    className: 'badge-warn',
    label: source,
  };

  return <span className={`badge ${current.className}`}>{current.label}</span>;
}

export default DataSourceBadge;
