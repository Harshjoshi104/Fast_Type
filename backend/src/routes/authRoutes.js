const express = require('express');
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/authController');
const { registerValidation, loginValidation } = require('../validators/authValidators');
const { validate } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { issueCsrfToken } = require('../middleware/csrf');

const router = express.Router();

// Slow down brute-force attempts against the auth endpoints.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Try again later.' },
});

router.get('/csrf', issueCsrfToken);
router.post('/register', authLimiter, registerValidation, validate, authController.register);
router.post('/login', authLimiter, loginValidation, validate, authController.login);
router.post('/logout', authController.logout);
router.get('/me', requireAuth, authController.me);

module.exports = router;
