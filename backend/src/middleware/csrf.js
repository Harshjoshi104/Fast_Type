const crypto = require('crypto');
const ApiError = require('../utils/ApiError');
const { CSRF_COOKIE, CSRF_HEADER, csrfCookieOptions } = require('../config/constants');

/**
 * Issue a CSRF token cookie if there is not one yet.
 * The token is random, readable by the frontend, and must be echoed in the
 * X-CSRF-Token header on state-changing requests (double-submit pattern).
 */
function issueCsrfToken(req, res, next) {
  try {
    let token = req.cookies?.[CSRF_COOKIE];
    if (!token) {
      token = crypto.randomBytes(32).toString('hex');
      res.cookie(CSRF_COOKIE, token, csrfCookieOptions);
    }
    res.status(200).json({ success: true, data: { csrfToken: token } });
  } catch (err) {
    next(err);
  }
}

/** Double-submit validation for POST, PUT, PATCH and DELETE. */
function requireCsrf(req, _res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

  const cookieToken = req.cookies?.[CSRF_COOKIE];
  const headerToken = req.get(CSRF_HEADER);

  if (!cookieToken || !headerToken || cookieToken.length !== headerToken.length) {
    return next(new ApiError(403, 'Missing or invalid CSRF token'));
  }

  const valid = crypto.timingSafeEqual(Buffer.from(cookieToken), Buffer.from(headerToken));
  if (!valid) return next(new ApiError(403, 'Missing or invalid CSRF token'));
  return next();
}

module.exports = { issueCsrfToken, requireCsrf };
