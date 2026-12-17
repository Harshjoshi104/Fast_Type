const { body, query } = require('express-validator');

const MODES = ['time', 'words'];
const PRACTICE_MODES = ['words', 'paragraph', 'numbers'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];
const SORTS = ['newest', 'oldest', 'wpm_desc', 'wpm_asc'];

const numberField = (field, max, label) =>
  body(field)
    .exists({ checkFalsy: false })
    .withMessage(`${label} is required`)
    .isFloat({ min: 0, max })
    .withMessage(`${label} must be between 0 and ${max}`)
    .toFloat();

const createTestValidation = [
  body('mode').isIn(MODES).withMessage('Mode must be time or words'),
  body('practiceMode').isIn(PRACTICE_MODES).withMessage('Invalid practice mode'),
  body('difficulty').isIn(DIFFICULTIES).withMessage('Invalid difficulty'),
  numberField('duration', 3600, 'Duration'),
  numberField('targetWords', 500, 'Target words'),
  numberField('wpm', 1000, 'WPM'),
  numberField('rawWpm', 1500, 'Raw WPM'),
  numberField('accuracy', 100, 'Accuracy'),
  numberField('correctCharacters', 100000, 'Correct characters'),
  numberField('incorrectCharacters', 100000, 'Incorrect characters'),
  numberField('totalKeystrokeErrors', 100000, 'Total keystroke errors'),
  numberField('totalCharacters', 100000, 'Total characters'),
  numberField('consistency', 100, 'Consistency'),
];

const listTestsValidation = [
  query('mode').optional().isIn(MODES).withMessage('Invalid mode filter'),
  query('practiceMode').optional().isIn(PRACTICE_MODES).withMessage('Invalid practice mode filter'),
  query('difficulty').optional().isIn(DIFFICULTIES).withMessage('Invalid difficulty filter'),
  query('sort').optional().isIn(SORTS).withMessage('Invalid sort option'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be 1 or greater').toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be 1 to 50').toInt(),
];

module.exports = {
  createTestValidation,
  listTestsValidation,
  MODES,
  PRACTICE_MODES,
  DIFFICULTIES,
  SORTS,
};
