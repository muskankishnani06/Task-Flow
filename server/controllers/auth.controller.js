import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import {
  clearAuthCookie,
  generateToken,
  setAuthCookie,
} from '../utils/token.js';

const normalizeEmail = (email) => String(email).trim().toLowerCase();

const duplicateEmailError = () =>
  new ApiError(409, 'An account with this email already exists.', [
    { field: 'email', message: 'An account with this email already exists.' },
  ]);

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const normalizedEmail = normalizeEmail(email);

  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw duplicateEmailError();
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
  });

  setAuthCookie(res, generateToken(user._id));

  res.status(201).json({
    success: true,
    message: 'Account created successfully. Welcome to TaskFlow!',
    data: { user: user.toJSON() },
  });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // password is `select: false`, so explicitly request it for this check.
  const user = await User.findOne({ email: normalizeEmail(email) }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  setAuthCookie(res, generateToken(user._id));

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    data: { user: user.toJSON() },
  });
});

// POST /api/auth/logout
export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
    data: null,
  });
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Current user retrieved successfully.',
    data: { user: req.user.toJSON() },
  });
});
