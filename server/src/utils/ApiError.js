/** An error with an HTTP status code that is safe to show to API clients. */
class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors; // optional: [{ field, message }]
  }
}

module.exports = ApiError;
