/**
 * Application-wide constants.
 * Central place for cookie names and response shapes.
 */
const TOKEN_COOKIE = 'ft_token';
const CSRF_COOKIE = 'ft_csrf';
const CSRF_HEADER = 'x-csrf-token';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const TOKEN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const isProduction = process.env.NODE_ENV === 'production';

const tokenCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: 'lax',
  maxAge: TOKEN_MAX_AGE_MS,
  path: '/',
};

const csrfCookieOptions = {
  httpOnly: false, // the frontend must read it to send the matching header
  secure: isProduction,
  sameSite: 'lax',
  maxAge: TOKEN_MAX_AGE_MS,
  path: '/',
};

module.exports = {
  TOKEN_COOKIE,
  CSRF_COOKIE,
  CSRF_HEADER,
  JWT_EXPIRES_IN,
  TOKEN_MAX_AGE_MS,
  isProduction,
  tokenCookieOptions,
  csrfCookieOptions,
};
