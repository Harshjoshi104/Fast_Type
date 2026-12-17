const ApiError = require('../utils/ApiError');

/**
 * Validate the Origin header of state-changing requests against the
 * allow-list. Browsers always send it for cross-origin requests, so a
 * foreign site cannot drive cookie-authenticated writes.
 * Requests without an Origin (Postman, server-to-server) are allowed and
 * are still protected by the CSRF token check.
 */
function originCheck(req, _res, next) {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) return next();

  const origin = req.get('origin');
  if (!origin) return next();

  const allowed = (process.env.CLIENT_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  if (!allowed.includes(origin)) {
    return next(new ApiError(403, 'Request origin is not allowed'));
  }
  return next();
}

module.exports = { originCheck };
