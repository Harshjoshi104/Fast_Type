const express = require('express');
const testController = require('../controllers/testController');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createTestValidation, listTestsValidation } = require('../validators/testValidators');

const router = express.Router();

router.use(requireAuth);

router.get('/', listTestsValidation, validate, testController.list);
router.post('/', createTestValidation, validate, testController.create);
router.get('/:id', testController.getOne);
router.delete('/:id', testController.remove);

module.exports = router;
