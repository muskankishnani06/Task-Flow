import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Protects private routes. The JWT is read only from the httpOnly cookie,
 * verified, and then exchanged for the current user document.
 */
export const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[env.cookieName];

  if (!token) {
    throw new ApiError(401, 'You are not logged in. Please log in to continue.');
  }

  let decoded;

  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new ApiError(401, 'Your session is invalid or has expired. Please log in again.');
  }

  if (!decoded.userId || !mongoose.isObjectIdOrHexString(decoded.userId)) {
    throw new ApiError(401, 'Your session is invalid. Please log in again.');
  }

  // password has `select: false`, so it is not loaded here.
  const user = await User.findById(decoded.userId);

  if (!user) {
    throw new ApiError(401, 'The account for this session no longer exists. Please log in again.');
  }

  req.user = user;
  next();
});
