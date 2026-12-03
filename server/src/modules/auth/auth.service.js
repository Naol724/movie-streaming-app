import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../../models/User.js';
import { env } from '../../config/env.js';
import { createError } from '../../middleware/errorHandler.js';

/** Sign a short-lived access token */
function signAccessToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), email: user.email, role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

/** Sign a long-lived refresh token */
function signRefreshToken(user) {
  return jwt.sign(
    { sub: user._id.toString() },
    env.jwtRefreshSecret,
    { expiresIn: env.jwtRefreshExpiresIn }
  );
}

/** Cookie options for HTTP-only access token */
export function accessCookieOptions() {
  return {
    httpOnly:  true,
    secure:    env.isProd,
    sameSite:  env.isProd ? 'strict' : 'lax',
    maxAge:    7 * 24 * 60 * 60 * 1000, // 7 days in ms
    path:      '/',
  };
}

/** Cookie options for refresh token */
export function refreshCookieOptions() {
  return {
    httpOnly:  true,
    secure:    env.isProd,
    sameSite:  env.isProd ? 'strict' : 'lax',
    maxAge:    30 * 24 * 60 * 60 * 1000, // 30 days
    path:      '/api/v1/auth',
  };
}

export async function register({ name, email, password }) {
  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) throw createError('An account with this email already exists', 409);

  const user = await User.create({
    name:         name.trim(),
    email:        email.toLowerCase().trim(),
    passwordHash: password, // hashed by pre-save hook
  });

  const accessToken  = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  return { user, accessToken, refreshToken };
}

export async function login({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
  if (!user) throw createError('Invalid email or password', 401);
  if (!user.isActive) throw createError('This account has been disabled', 403);

  const valid = await user.comparePassword(password);
  if (!valid) throw createError('Invalid email or password', 401);

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const accessToken  = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  return { user, accessToken, refreshToken };
}

export async function refreshAccessToken(refreshToken) {
  if (!refreshToken) throw createError('Refresh token required', 401);

  let payload;
  try {
    payload = jwt.verify(refreshToken, env.jwtRefreshSecret);
  } catch {
    throw createError('Invalid or expired refresh token', 401);
  }

  const user = await User.findById(payload.sub);
  if (!user || !user.isActive) throw createError('User not found', 401);

  return signAccessToken(user);
}

export async function getMe(userId) {
  const user = await User.findById(userId);
  if (!user) throw createError('User not found', 404);
  return user;
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) throw createError('User not found', 404);

  const valid = await user.comparePassword(currentPassword);
  if (!valid) throw createError('Current password is incorrect', 400);

  user.passwordHash = newPassword; // hashed by pre-save hook
  await user.save();
  return true;
}
