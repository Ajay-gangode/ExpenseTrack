const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');

/**
 * Fails fast with 503 when MongoDB is not connected, instead of letting the
 * request hang while Mongoose buffers the query.
 */
module.exports = function requireDb(_req, _res, next) {
  if (mongoose.connection.readyState !== 1) {
    return next(new ApiError(503, 'Database is unavailable. Please try again shortly.'));
  }
  return next();
};
