import { useEffect, useState } from 'react';

const MAP_WIDTH = 1000;
const MAP_HEIGHT = 500;

const RISK_COLORS = {
  low: '#16a34a',
  moderate: '#d97706',
  high: '#dc2626',
};

// Simplified continent polygons (lon, lat) for clean geographic context
const CONTINENT_POLYGONS = [
  // North America
  [
    [-168, 65], [-140, 70], [-95, 70], [-78, 62], [-55, 52], [-66, 44],
    [-75, 35], [-81, 25], [-90, 29], [-97, 26], [-96, 19], [-84, 10],
    [-78, 8], [-85, 11], [-93, 15], [-105, 20], [-115, 32], [-124, 40],
    [-125, 49], [-136, 58], [-152, 60], [-164, 55],
  ],
  // Greenland
  [[-55, 60], [-42, 60], [-20, 70], [-24, 81], [-58, 80], [-68, 76]],
  // South America
  [
    [-78, 9], [-72, 12], [-61, 10], [-50, 1], [-35, -6], [-38, -13],
    [-42, -23], [-52, -33], [-64, -41], [-68, -54], [-74, -52], [-73, -40],
    [-71, -30], [-70, -18], [-81, -5], [-79, 2],
  ],
  // Europe
  [
    [-9, 37], [-9, 43], [-2, 43], [-5, 48], [2, 51], [8, 54], [10, 58],
    [5, 61], [15, 69], [28, 71], [40, 67], [55, 68], [58, 52], [44, 42],
    [30, 41], [23, 37], [16, 38], [12, 43], [5, 43], [-5, 36],
  ],
  // UK & Ireland
  [[-6, 50], [1, 51], [-2, 58], [-7, 57]],
  // Africa
  [
    [-17, 15], [-13, 28], [-6, 36], [10, 37], [25, 32], [33, 31],
    [43, 12], [51, 12], [41, -2], [40, -15], [34, -26], [20, -35],
    [14, -22], [12, -6], [8, 4], [-8, 5], [-16, 11],
  ],
  // Madagascar
  [[44, -25], [49, -13], [50, -20], [45, -25]],
  // Asia
  [
    [27, 41], [40, 42], [52, 40], [58, 52], [65, 68], [95, 75], [135, 71],
    [175, 66], [162, 55], [142, 53], [130, 42], [122, 39], [121, 31],
    [114, 22], [108, 12], [103, 2], [99, 13], [92, 21], [80, 13],
    [77, 8], [72, 20], [67, 25], [56, 26], [49, 29], [43, 13], [35, 30],
    [36, 36],
  ],
  // Japan
  [[130, 32], [136, 34], [141, 39], [145, 44], [140, 42], [134, 36]],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [141, -12], [146, -18], [153, -27],
    [150, -37], [140, -38], [130, -32], [116, -34], [114, -28],
  ],
];

function projectPoint(latitude, longitude) {
  const x = ((longitude + 180) / 360) * MAP_WIDTH;
  const y = ((90 - latitude) / 180) * MAP_HEIGHT;
  return { x, y };
}

function polygonToSvgPoints(coords) {
  return coords
    .map(([lon, lat]) => {
      const { x, y } = projectPoint(lat, lon);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

function FlightMap({ routeData }) {
  const [selectedCheckpointId, setSelectedCheckpointId] = useState(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    setSelectedCheckpointId(routeData?.checkpoints?.[0]?.id || null);
    setZoom(1);
  }, [routeData]);

  if (!routeData || !routeData.checkpoints?.length) {
    return null;
  }

  const { checkpoints, segments, pathPoints, origin, destination } = routeData;

  const selectedCheckpoint =
    checkpoints.find((cp) => cp.id === selectedCheckpointId) || checkpoints[0];

  // Compute bounding center in SVG coordinates for smooth zoom around the route
  const projectedCheckpoints = checkpoints.map((cp) => ({
    ...cp,
    ...projectPoint(cp.latitude, cp.longitude),
  }));

  const xs = projectedCheckpoints.map((p) => p.x);
  const ys = projectedCheckpoints.map((p) => p.y);
  const centerX = (Math.min(...xs) + Math.max(...xs)) / 2;
  const centerY = (Math.min(...ys) + Math.max(...ys)) / 2;

  const viewWidth = MAP_WIDTH / zoom;
  const viewHeight = MAP_HEIGHT / zoom;
  const viewMinX = Math.max(0, Math.min(MAP_WIDTH - viewWidth, centerX - viewWidth / 2));
  const viewMinY = Math.max(0, Math.min(MAP_HEIGHT - viewHeight, centerY - viewHeight / 2));

  // Split path points into continuous SVG polylines when crossing ±180° longitude
  const guidePaths = [];
  if (pathPoints && pathPoints.length > 1) {
    let currentChain = [];
    for (let i = 0; i < pathPoints.length; i += 1) {
      const pt = pathPoints[i];
      if (i > 0 && Math.abs(pt.longitude - pathPoints[i - 1].longitude) > 180) {
        if (currentChain.length > 1) guidePaths.push(currentChain);
        currentChain = [];
      }
      const { x, y } = projectPoint(pt.latitude, pt.longitude);
      currentChain.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    if (currentChain.length > 1) guidePaths.push(currentChain);
  }

  return (
    <div className="map-wrapper">
      <div className="map-toolbar">
        <div className="map-title">
          <strong>
            Route Map: {origin.iata} &rarr; {destination.iata}
          </strong>
          <span className="muted-text" style={{ marginTop: 0 }}>
            Click any checkpoint marker to inspect live weather
          </span>
        </div>

        <div className="map-zoom-controls">
          <button
            type="button"
            className="btn btn-secondary btn-inline btn-sm"
            onClick={() => setZoom((z) => Math.min(4, Number((z + 0.5).toFixed(1))))}
          >
            Zoom +
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-inline btn-sm"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
            disabled={zoom <= 1}
          >
            Zoom -
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-inline btn-sm"
            onClick={() => setZoom(1)}
            disabled={zoom === 1}
          >
            Reset
          </button>
        </div>
      </div>

      <div className="svg-map-frame">
        <svg
          viewBox={`${viewMinX.toFixed(1)} ${viewMinY.toFixed(1)} ${viewWidth.toFixed(1)} ${viewHeight.toFixed(1)}`}
          className="svg-world-map"
          role="img"
          aria-label={`Weather-aware flight route map from ${origin.iata} to ${destination.iata}`}
        >
          {/* Ocean backdrop */}
          <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="#e0f2fe" />

          {/* Latitude / Longitude graticule grid (30-degree intervals) */}
          {[-60, -30, 0, 30, 60].map((lat) => {
            const { y } = projectPoint(lat, 0);
            return (
              <line
                key={`lat-${lat}`}
                x1="0"
                y1={y}
                x2={MAP_WIDTH}
                y2={y}
                stroke={lat === 0 ? '#94a3b8' : '#bae6fd'}
                strokeWidth={lat === 0 ? 1 : 0.7}
                strokeDasharray={lat === 0 ? '4 4' : undefined}
              />
            );
          })}

          {[-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150].map((lon) => {
            const { x } = projectPoint(0, lon);
            return (
              <line
                key={`lon-${lon}`}
                x1={x}
                y1="0"
                x2={x}
                y2={MAP_HEIGHT}
                stroke={lon === 0 ? '#94a3b8' : '#bae6fd'}
                strokeWidth={lon === 0 ? 1 : 0.7}
                strokeDasharray={lon === 0 ? '4 4' : undefined}
              />
            );
          })}

          {/* Continents */}
          {CONTINENT_POLYGONS.map((poly, idx) => (
            <polygon
              key={`land-${idx}`}
              points={polygonToSvgPoints(poly)}
              fill="#cbd5e1"
              stroke="#94a3b8"
              strokeWidth="0.9"
            />
          ))}

          {/* Great-circle guide curve */}
          {guidePaths.map((chain, idx) => (
            <polyline
              key={`guide-${idx}`}
              points={chain.join(' ')}
              fill="none"
              stroke="#475569"
              strokeWidth={1.6 / Math.sqrt(zoom)}
              strokeDasharray="5 5"
              opacity="0.65"
            />
          ))}

          {/* Weather-risk colored segments */}
          {segments.map((seg, idx) => {
            const start = projectedCheckpoints[idx];
            const end = projectedCheckpoints[idx + 1];
            if (!start || !end) return null;

            // Skip direct line across ±180° jump so map doesn't draw a horizontal bar
            if (Math.abs(end.longitude - start.longitude) > 180) return null;

            const color = RISK_COLORS[seg.riskLevel] || RISK_COLORS.low;

            return (
              <line
                key={seg.id}
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                stroke={color}
                strokeWidth={4 / Math.sqrt(zoom)}
                strokeLinecap="round"
                opacity="0.92"
              >
                <title>
                  {seg.fromLabel} to {seg.toLabel} — Risk: {seg.riskLevel.toUpperCase()}
                </title>
              </line>
            );
          })}

          {/* Checkpoint markers */}
          {projectedCheckpoints.map((cp) => {
            const color = RISK_COLORS[cp.risk.level] || RISK_COLORS.low;
            const isEndpoint = cp.kind === 'origin' || cp.kind === 'destination';
            const isSelected = selectedCheckpoint?.id === cp.id;
            const baseRadius = isEndpoint ? 7.5 : 5;
            const radius = (isSelected ? baseRadius + 2 : baseRadius) / Math.sqrt(zoom);

            return (
              <g
                key={cp.id}
                className="map-marker-group"
                onClick={() => setSelectedCheckpointId(cp.id)}
              >
                <circle
                  cx={cp.x}
                  cy={cp.y}
                  r={radius}
                  fill={color}
                  stroke={isSelected ? '#0f172a' : '#ffffff'}
                  strokeWidth={(isSelected ? 2.5 : 1.5) / Math.sqrt(zoom)}
                />
                {isEndpoint && (
                  <text
                    x={cp.x}
                    y={cp.y - 11 / Math.sqrt(zoom)}
                    textAnchor="middle"
                    fontSize={12 / Math.sqrt(zoom)}
                    fontWeight="700"
                    fill="#0f172a"
                  >
                    {cp.kind === 'origin' ? origin.iata : destination.iata}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {selectedCheckpoint && (
        <div className="map-inspector">
          <div>
            <strong>{selectedCheckpoint.label}</strong>{' '}
            <span className="muted-text">
              ({selectedCheckpoint.latitude.toFixed(2)}°,{' '}
              {selectedCheckpoint.longitude.toFixed(2)}°)
            </span>
          </div>
          <div className="map-inspector-stats">
            <span>
              {selectedCheckpoint.weather.temperatureC}°C &bull;{' '}
              {selectedCheckpoint.weather.condition}
            </span>
            <span>
              Wind: {selectedCheckpoint.weather.windSpeedKn} kn (gusts{' '}
              {selectedCheckpoint.weather.windGustsKn} kn)
            </span>
            <span>
              Visibility:{' '}
              {selectedCheckpoint.weather.visibilityKm !== null
                ? `${selectedCheckpoint.weather.visibilityKm} km`
                : 'N/A'}
            </span>
            <span
              className={`badge ${
                selectedCheckpoint.risk.level === 'high'
                  ? 'badge-error'
                  : selectedCheckpoint.risk.level === 'moderate'
                    ? 'badge-warn'
                    : 'badge-ok'
              }`}
            >
              {selectedCheckpoint.risk.level.toUpperCase()} RISK
            </span>
          </div>
        </div>
      )}

      <div className="map-legend">
        <span className="legend-item">
          <span className="legend-dot legend-low" /> Low Risk
        </span>
        <span className="legend-item">
          <span className="legend-dot legend-moderate" /> Moderate Risk
        </span>
        <span className="legend-item">
          <span className="legend-dot legend-high" /> High Risk
        </span>
        <span className="legend-item">
          <span className="legend-dash" /> Great-Circle Arc
        </span>
      </div>
    </div>
  );
}

export default FlightMap;
