const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/** Collect express-validator errors into one 422 response. */
function validate(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const details = result.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));
  return next(new ApiError(422, details[0]?.message || 'Validation failed', details));
}

module.exports = { validate };
