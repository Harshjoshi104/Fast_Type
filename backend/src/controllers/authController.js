const authService = require('../services/authService');
const asyncHandler = require('../utils/asyncHandler');
const { tokenCookieOptions, TOKEN_COOKIE } = require('../config/constants');

const setAuthCookie = (res, token) => res.cookie(TOKEN_COOKIE, token, tokenCookieOptions);

const register = asyncHandler(async (req, res) => {
  const { user, token } = await authService.register(req.body);
  setAuthCookie(res, token);
  res.status(201).json({ success: true, data: { user } });
});

const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.login(req.body);
  setAuthCookie(res, token);
  res.status(200).json({ success: true, data: { user } });
});

const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(TOKEN_COOKIE, {
    httpOnly: true,
    secure: tokenCookieOptions.secure,
    sameSite: tokenCookieOptions.sameSite,
    path: '/',
  });
  res.status(200).json({ success: true, data: { message: 'Logged out' } });
});

const me = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.userId);
  res.status(200).json({ success: true, data: { user } });
});

module.exports = { register, login, logout, me };
