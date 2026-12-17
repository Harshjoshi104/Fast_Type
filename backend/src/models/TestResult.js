const mongoose = require('mongoose');

const testResultSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    mode: {
      type: String,
      enum: ['time', 'words'],
      required: true,
    },
    practiceMode: {
      type: String,
      enum: ['words', 'paragraph', 'numbers'],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
    },
    duration: {
      type: Number,
      required: true,
      min: [0, 'Duration cannot be negative'],
      max: [3600, 'Duration is too large'],
    },
    targetWords: {
      type: Number,
      required: true,
      min: 0,
      max: 500,
    },
    wpm: { type: Number, required: true, min: 0, max: 1000 },
    rawWpm: { type: Number, required: true, min: 0, max: 1500 },
    accuracy: { type: Number, required: true, min: 0, max: 100 },
    correctCharacters: { type: Number, required: true, min: 0 },
    incorrectCharacters: { type: Number, required: true, min: 0 },
    totalKeystrokeErrors: { type: Number, required: true, min: 0 },
    totalCharacters: { type: Number, required: true, min: 0 },
    consistency: { type: Number, required: true, min: 0, max: 100 },
  },
  { timestamps: true }
);

// Supports fast, ordered history queries and dashboard aggregation.
testResultSchema.index({ userId: 1, createdAt: -1 });
testResultSchema.index({ userId: 1, wpm: -1 });

module.exports = mongoose.model('TestResult', testResultSchema);
