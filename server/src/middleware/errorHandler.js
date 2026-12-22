// Handles requests to unknown routes
export function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// Centralized Express error handler so route errors return consistent JSON
export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  console.error(`[Error] ${statusCode} - ${message}`);

  res.status(statusCode).json({
    error: message,
  });
}
