const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { signToken } = require('../utils/token');

/**
 * Register a new user and return the user plus a signed JWT.
 * The password is hashed by the User model's pre-save hook.
 */
async function register({ name, email, password }) {
  const normalizedEmail = String(email).toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail }).select('_id');
  if (existing) throw new ApiError(409, 'An account with this email already exists');

  const user = await User.create({ name, email: normalizedEmail, password });
  const token = signToken(user._id);
  return { user: user.toJSON(), token };
}

/** Verify credentials and return the user plus a signed JWT. */
async function login({ email, password }) {
  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
  if (!user) throw new ApiError(401, 'Invalid email or password');

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new ApiError(401, 'Invalid email or password');

  const token = signToken(user._id);
  user.password = undefined;
  return { user: user.toJSON(), token };
}

/** Load the authenticated user for GET /api/auth/me. */
async function getCurrentUser(userId) {
  const user = await User.findById(userId).select('name email createdAt updatedAt');
  if (!user) throw new ApiError(401, 'Session is no longer valid');
  return user.toJSON();
}

module.exports = { register, login, getCurrentUser };
