const dashboardService = require('../services/dashboardService');
const asyncHandler = require('../utils/asyncHandler');

const getDashboard = asyncHandler(async (req, res) => {
  const dashboard = await dashboardService.getDashboard(req.userId);
  res.status(200).json({ success: true, data: dashboard });
});

module.exports = { getDashboard };
