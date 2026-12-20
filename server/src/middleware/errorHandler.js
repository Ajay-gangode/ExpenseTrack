const ApiError = require('../utils/ApiError');

const DB_UNAVAILABLE_ERRORS = ['MongoServerSelectionError', 'MongooseServerSelectionError', 'MongoNetworkError'];

/** Turns unknown routes into a 404 JSON response. */
function notFound(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Central error handler. Every error leaves the API in the same shape:
 * { success: false, message, errors? } and never includes stack traces,
 * connection strings or other internals.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  let status = 500;
  let message = 'Something went wrong on the server';
  let errors;

  if (err instanceof ApiError) {
    status = err.status;
    message = err.message;
    errors = err.errors;
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Malformed JSON in request body';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Request body is too large';
  } else if (err.name === 'ValidationError' && err.errors) {
    status = 400;
    errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    message = errors.map((e) => e.message).join('. ');
  } else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid value for "${err.path}"`;
  } else if (DB_UNAVAILABLE_ERRORS.includes(err.name)) {
    status = 503;
    message = 'Database is unavailable. Please try again shortly.';
  }

  if (status >= 500 && status !== 503) {
    // Full details go to the server log only, never to the client.
    console.error(err);
  }

  res.status(status).json({ success: false, message, ...(errors ? { errors } : {}) });
}

module.exports = { notFound, errorHandler };
