const User = require('../models/User');
const ApiError = require('../utils/ApiError');

/**
 * Update profile fields. Password changes require the current password and
 * are hashed by the model hook on save.
 */
async function updateProfile(userId, { name, email, currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+password');
  if (!user) throw new ApiError(404, 'User not found');

  if (newPassword) {
    if (!currentPassword) throw new ApiError(422, 'Current password is required to set a new password');
    const matches = await user.comparePassword(currentPassword);
    if (!matches) throw new ApiError(401, 'Current password is incorrect');
    user.password = newPassword;
  }

  if (name !== undefined) user.name = name;
  if (email !== undefined) user.email = String(email).toLowerCase().trim();

  await user.save();

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

module.exports = { updateProfile };
