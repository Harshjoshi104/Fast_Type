/**
 * Wrap an async route handler so rejected promises reach Express error
 * handling. This removes repetitive try/catch blocks from controllers.
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
