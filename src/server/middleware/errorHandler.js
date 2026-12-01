/**
 * VidyaSutra - Centralized Error & 404 Handlers
 * Masks internal stack traces in production.
 */

export function notFoundHandler(req, res, _next) {
  res.status(404).json({
    error: 'Resource Not Found',
    path: req.originalUrl
  });
}

export function globalErrorHandler(err, _req, res, _next) {
  const status = typeof err?.status === 'number' && err.status >= 400 ? err.status : 500;
  const isProd = process.env.NODE_ENV === 'production';

  res.status(status).json({
    error: status === 500 && isProd ? 'Internal Server Error' : err?.message || 'Unexpected Error'
  });
}
