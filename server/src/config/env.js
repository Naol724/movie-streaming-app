import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function required(key) {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required environment variable: ${key}`);
  return val;
}

function optional(key, fallback = '') {
  return process.env[key] || fallback;
}

export const env = {
  port:               parseInt(optional('PORT', '5000'), 10),
  nodeEnv:            optional('NODE_ENV', 'development'),
  isDev:              optional('NODE_ENV', 'development') === 'development',
  isProd:             optional('NODE_ENV', 'development') === 'production',

  mongoUri:           required('MONGODB_URI'),

  jwtSecret:          required('JWT_SECRET'),
  jwtExpiresIn:       optional('JWT_EXPIRES_IN', '7d'),
  jwtRefreshSecret:   required('JWT_REFRESH_SECRET'),
  jwtRefreshExpiresIn: optional('JWT_REFRESH_EXPIRES_IN', '30d'),

  tmdbApiKey:         required('TMDB_API_KEY'),
  tmdbBaseUrl:        optional('TMDB_BASE_URL', 'https://api.themoviedb.org/3'),

  clientOrigin:       optional('CLIENT_ORIGIN', 'http://localhost:3000'),
  cookieSecret:       optional('COOKIE_SECRET', 'dev_cookie_secret'),
};
