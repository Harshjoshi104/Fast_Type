const ApiError = require('../utils/ApiError');
const { isProduction } = require('../config/constants');

/** 404 handler for unmatched API routes. */
function notFound(req, _res, next) {
  next(new ApiError(404, `Route ${req.method} ${req.originalUrl} was not found`));
}

/**
 * Centralized error handler. Produces one consistent JSON shape:
 * { success: false, message, details? }
 */
function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details;

  if (err.name === 'ValidationError') {
    statusCode = 422;
    details = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    message = details[0]?.message || 'Validation failed';
  }

  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid identifier format';
  }

  if (err.code === 11000) {
    statusCode = 409;
    message = 'An account with this email already exists';
  }

  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Request body is not valid JSON';
  }

  if (statusCode >= 500) {
    // eslint-disable-next-line no-console
    console.error('[error]', err);
    if (isProduction) message = 'Internal server error';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
  });
}

module.exports = { notFound, errorHandler };
