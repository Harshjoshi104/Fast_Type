const ApiError = require('../utils/ApiError');
const { verifyToken } = require('../utils/token');
const User = require('../models/User');
const { TOKEN_COOKIE } = require('../config/constants');

/**
 * Authentication middleware. Reads the JWT from the HttpOnly cookie,
 * verifies it, loads the current user and attaches it to req.user.
 */
async function requireAuth(req, _res, next) {
  try {
    const token = req.cookies?.[TOKEN_COOKIE];
    if (!token) throw new ApiError(401, 'Authentication required');

    let payload;
    try {
      payload = verifyToken(token);
    } catch {
      throw new ApiError(401, 'Session is invalid or has expired');
    }

    const user = await User.findById(payload.sub).select('name email createdAt');
    if (!user) throw new ApiError(401, 'User for this session no longer exists');

    req.user = user;
    req.userId = String(user._id);
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = { requireAuth };
