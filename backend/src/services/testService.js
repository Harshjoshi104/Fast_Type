const mongoose = require('mongoose');
const TestResult = require('../models/TestResult');
const ApiError = require('../utils/ApiError');

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  wpm_desc: { wpm: -1, createdAt: -1 },
  wpm_asc: { wpm: 1, createdAt: -1 },
};

const RESULT_FIELDS = {
  mode: 1,
  practiceMode: 1,
  difficulty: 1,
  duration: 1,
  targetWords: 1,
  wpm: 1,
  rawWpm: 1,
  accuracy: 1,
  correctCharacters: 1,
  incorrectCharacters: 1,
  totalKeystrokeErrors: 1,
  totalCharacters: 1,
  consistency: 1,
  createdAt: 1,
};

function assertValidId(id) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'Invalid test identifier');
}

/** Save a result for the authenticated user. */
async function createResult(userId, payload) {
  const result = await TestResult.create({ ...payload, userId });
  return result.toJSON();
}

/**
 * List the authenticated user's results with optional filters, sorting and
 * pagination. Only fields needed by the UI are returned.
 */
async function listResults(userId, { mode, practiceMode, difficulty, sort = 'newest', page = 1, limit = 10 }) {
  const filter = { userId };
  if (mode) filter.mode = mode;
  if (practiceMode) filter.practiceMode = practiceMode;
  if (difficulty) filter.difficulty = difficulty;

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 10));
  const sortOption = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;

  // Run the count and the page query together, not one after the other.
  const [total, items] = await Promise.all([
    TestResult.countDocuments(filter),
    TestResult.find(filter)
      .sort(sortOption)
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .select(RESULT_FIELDS)
      .lean(),
  ]);

  return {
    items,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

/** Load one result and verify that it belongs to the user. */
async function getResult(userId, id) {
  assertValidId(id);
  const result = await TestResult.findOne({ _id: id, userId }).lean();
  if (!result) throw new ApiError(404, 'Test result not found');
  return result;
}

/** Delete one result and verify ownership. */
async function deleteResult(userId, id) {
  assertValidId(id);
  const deleted = await TestResult.findOneAndDelete({ _id: id, userId }).lean();
  if (!deleted) throw new ApiError(404, 'Test result not found');
  return { id: String(deleted._id) };
}

module.exports = { createResult, listResults, getResult, deleteResult, SORT_OPTIONS };
