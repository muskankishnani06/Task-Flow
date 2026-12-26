import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Load server/.env relative to this file so scripts work no matter which
// directory they are started from. Existing process.env values always win.
const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(serverDir, '.env'), quiet: true });

/**
 * Reads a required environment variable and stops the server early if it is
 * missing. Failing fast is much easier to debug than a random error later.
 */
const getRequired = (name) => {
  const value = process.env[name];

  if (!value || !value.trim()) {
    throw new Error(`Missing required environment variable: ${name}. Check server/.env.`);
  }

  return value.trim();
};

const getPositiveNumber = (name, fallback) => {
  const rawValue = process.env[name];

  if (rawValue === undefined || rawValue === '') {
    return fallback;
  }

  const value = Number(rawValue);

  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${name} must be a positive number.`);
  }

  return value;
};

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';
const jwtSecret = getRequired('JWT_SECRET');

if (jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters long.');
}

const cookieMaxAgeDays = getPositiveNumber('COOKIE_MAX_AGE_DAYS', 7);
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

const env = Object.freeze({
  nodeEnv,
  isProduction,
  port: getPositiveNumber('PORT', 5000),
  mongoUri: getRequired('MONGO_URI'),
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrls: clientUrl
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean),
  cookieName: process.env.COOKIE_NAME || 'token',
  cookieMaxAgeDays,
  cookieMaxAgeMs: cookieMaxAgeDays * 24 * 60 * 60 * 1000,
  bcryptSaltRounds: getPositiveNumber('BCRYPT_SALT_ROUNDS', 12),
});

export default env;
