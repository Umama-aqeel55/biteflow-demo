/**
 * Operational error with HTTP status code for consistent API responses.
 */
export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    ok: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const message = err instanceof Error ? err.message : 'Internal server error.';
  if (statusCode >= 500) {
    console.error('[backend:error]', message);
  }
  res.status(statusCode).json({
    ok: false,
    error: message,
  });
}
