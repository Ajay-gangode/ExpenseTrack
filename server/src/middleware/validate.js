const ApiError = require('../utils/ApiError');

const OBJECT_ID = /^[a-f\d]{24}$/i;

/**
 * Validates req[source] ("body" or "query") with a Zod schema.
 * On success the cleaned data is available as req.valid[source].
 */
function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }));
      return next(new ApiError(400, errors.map((e) => e.message).join('. '), errors));
    }
    req.valid = { ...(req.valid || {}), [source]: result.data };
    return next();
  };
}

/** Rejects malformed :id params with 400 before they reach the database. */
function validateObjectId(req, _res, next) {
  if (!OBJECT_ID.test(req.params.id)) {
    return next(new ApiError(400, 'Invalid transaction ID'));
  }
  return next();
}

module.exports = { validate, validateObjectId };
