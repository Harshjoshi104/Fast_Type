const express = require('express');
const userController = require('../controllers/userController');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { profileValidation } = require('../validators/authValidators');

const router = express.Router();

router.put('/profile', requireAuth, profileValidation, validate, userController.updateProfile);

module.exports = router;
