import { validationResult } from 'express-validator';
import * as authService from './auth.service.js';
import { successResponse, errorResponse } from '../../utils/apiResponse.js';
import { createError } from '../../middleware/errorHandler.js';

function validate(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    errorResponse(res, 'Validation failed', 422, errors.array());
    return false;
  }
  return true;
}

export async function register(req, res, next) {
  if (!validate(req, res)) return;
  try {
    const { user, accessToken, refreshToken } = await authService.register(req.body);
    res.cookie('accessToken',  accessToken,  authService.accessCookieOptions());
    res.cookie('refreshToken', refreshToken, authService.refreshCookieOptions());
    successResponse(res, { user: user.toPublicJSON() }, 201);
  } catch (err) { next(err); }
}

export async function login(req, res, next) {
  if (!validate(req, res)) return;
  try {
    const { user, accessToken, refreshToken } = await authService.login(req.body);
    res.cookie('accessToken',  accessToken,  authService.accessCookieOptions());
    res.cookie('refreshToken', refreshToken, authService.refreshCookieOptions());
    successResponse(res, { user: user.toPublicJSON() });
  } catch (err) { next(err); }
}

export async function refresh(req, res, next) {
  try {
    const token = req.cookies?.refreshToken;
    const accessToken = await authService.refreshAccessToken(token);
    res.cookie('accessToken', accessToken, authService.accessCookieOptions());
    successResponse(res, { message: 'Token refreshed' });
  } catch (err) { next(err); }
}

export async function logout(req, res) {
  res.clearCookie('accessToken',  { path: '/' });
  res.clearCookie('refreshToken', { path: '/api/v1/auth' });
  successResponse(res, { message: 'Logged out successfully' });
}

export async function me(req, res, next) {
  try {
    const user = await authService.getMe(req.user.id);
    successResponse(res, { user: user.toPublicJSON() });
  } catch (err) { next(err); }
}

export async function changePassword(req, res, next) {
  if (!validate(req, res)) return;
  try {
    await authService.changePassword(req.user.id, req.body);
    res.clearCookie('accessToken',  { path: '/' });
    res.clearCookie('refreshToken', { path: '/api/v1/auth' });
    successResponse(res, { message: 'Password changed. Please log in again.' });
  } catch (err) { next(err); }
}
