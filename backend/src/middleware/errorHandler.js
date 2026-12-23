import { env } from '../config/env.js';

export function errorHandler(err, req, res, _next) {
  const status = err.statusCode || err.status || 500;
  const message =
    status >= 500 && env.nodeEnv === 'production'
      ? 'Internal server error'
      : err.message || 'Internal server error';

  if (status >= 500) {
    console.error('[API Error]', err);
  }

  res.status(status).json({ error: message });
}
