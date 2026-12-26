import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// GET /api/users/profile
export const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Profile retrieved successfully.',
    data: { user: req.user.toJSON() },
  });
});

// PUT /api/users/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const user = req.user;

  // Only `name` is editable. Email is the sign-in identifier and is read-only.
  user.name = req.body.name.trim();
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user: user.toJSON() },
  });
});

// PUT /api/users/change-password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');

  if (!user) {
    throw new ApiError(404, 'User account not found.');
  }

  const isCurrentPasswordCorrect = await user.comparePassword(currentPassword);

  if (!isCurrentPasswordCorrect) {
    throw new ApiError(400, 'Current password is incorrect.', [
      { field: 'currentPassword', message: 'Current password is incorrect.' },
    ]);
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password changed successfully.',
    data: null,
  });
});
