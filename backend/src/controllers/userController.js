const userService = require('../services/userService');
const asyncHandler = require('../utils/asyncHandler');

const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.userId, req.body);
  res.status(200).json({ success: true, data: { user } });
});

module.exports = { updateProfile };
