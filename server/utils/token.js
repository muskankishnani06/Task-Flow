import jwt from 'jsonwebtoken';
import env from '../config/env.js';

/**
 * Cookie settings are shared by setAuthCookie and clearAuthCookie so the
 * browser removes exactly the cookie that was created.
 */
const getCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProduction,
  sameSite: env.isProduction ? 'none' : 'lax',
  path: '/',
});

export const generateToken = (userId) =>
  jwt.sign({ userId: String(userId) }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

export const setAuthCookie = (res, token) => {
  res.cookie(env.cookieName, token, {
    ...getCookieOptions(),
    maxAge: env.cookieMaxAgeMs,
  });
};

export const clearAuthCookie = (res) => {
  res.clearCookie(env.cookieName, getCookieOptions());
};
