const mongoose = require('mongoose');
const TestResult = require('../models/TestResult');

/**
 * Build dashboard statistics from stored results with one aggregation.
 * No values are hardcoded; an empty account returns zeros.
 */
async function getDashboard(userId) {
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const summaryPromise = TestResult.aggregate([
    { $match: { userId: userObjectId } },
    {
      $group: {
        _id: null,
        totalTests: { $sum: 1 },
        bestWpm: { $max: '$wpm' },
        averageWpm: { $avg: '$wpm' },
        averageAccuracy: { $avg: '$accuracy' },
        totalTimeSeconds: { $sum: '$duration' },
      },
    },
  ]);

  const recentPromise = TestResult.find({ userId })
    .sort({ createdAt: -1 })
    .limit(5)
    .select('mode practiceMode difficulty duration wpm accuracy createdAt')
    .lean();

  // Last 20 results, returned oldest-to-newest so charts read left to right.
  const trendPromise = TestResult.find({ userId })
    .sort({ createdAt: -1 })
    .limit(20)
    .select('wpm accuracy createdAt')
    .lean();

  const [summaryRows, recent, trendRows] = await Promise.all([
    summaryPromise,
    recentPromise,
    trendPromise,
  ]);

  const summary = summaryRows[0] || {};
  return {
    stats: {
      totalTests: summary.totalTests || 0,
      bestWpm: Math.round((summary.bestWpm || 0) * 10) / 10,
      averageWpm: Math.round((summary.averageWpm || 0) * 10) / 10,
      averageAccuracy: Math.round((summary.averageAccuracy || 0) * 10) / 10,
      totalTimeSeconds: summary.totalTimeSeconds || 0,
    },
    recent,
    trend: trendRows.reverse(),
  };
}

module.exports = { getDashboard };
