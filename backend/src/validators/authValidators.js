const { body } = require('express-validator');

const registerValidation = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2 to 60 characters'),
  body('email').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be 8 to 72 characters'),
];

const loginValidation = [
  body('email').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

const profileValidation = [
  body('name').optional().trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2 to 60 characters'),
  body('email').optional().trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('currentPassword').optional().isString(),
  body('newPassword')
    .optional()
    .isLength({ min: 8, max: 72 })
    .withMessage('New password must be 8 to 72 characters'),
];

module.exports = { registerValidation, loginValidation, profileValidation };
