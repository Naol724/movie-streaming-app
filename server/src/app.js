import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

import { env } from './config/env.js';
import { logger } from './utils/logger.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

// Route modules
import authRoutes          from './modules/auth/auth.routes.js';
import moviesRoutes        from './modules/movies/movies.routes.js';
import searchRoutes        from './modules/search/search.routes.js';
import watchlistRoutes     from './modules/watchlist/watchlist.routes.js';
import favoritesRoutes     from './modules/favorites/favorites.routes.js';
import reviewsRoutes       from './modules/reviews/reviews.routes.js';
import ratingsRoutes       from './modules/ratings/ratings.routes.js';
import recommendRoutes     from './modules/recommendations/recommendations.routes.js';
import usersRoutes         from './modules/users/users.routes.js';
import notificationsRoutes from './modules/notifications/notifications.routes.js';
import adminRoutes         from './modules/admin/admin.routes.js';

const app = express();

// ─── Security & Parsing ───────────────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

app.use(cors({
  origin:      env.clientOrigin.split(',').map((o) => o.trim()),
  credentials: true,
  methods:     ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser(env.cookieSecret));

// ─── Logging ─────────────────────────────────────────────────────────────────
if (env.isDev) {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', {
    stream: { write: (msg) => logger.info(msg.trim()) },
  }));
}

// ─── Health Check (no rate limit) ────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({
    status:  'ok',
    service: 'vyora-api',
    version: '1.0.0',
    env:     env.nodeEnv,
    uptime:  process.uptime(),
  });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/v1', apiLimiter);

app.use('/api/v1/auth',          authRoutes);
app.use('/api/v1/movies',        moviesRoutes);
app.use('/api/v1/search',        searchRoutes);
app.use('/api/v1/watchlist',     watchlistRoutes);
app.use('/api/v1/favorites',     favoritesRoutes);
app.use('/api/v1/reviews',       reviewsRoutes);
app.use('/api/v1/ratings',       ratingsRoutes);
app.use('/api/v1/recommendations', recommendRoutes);
app.use('/api/v1/users',         usersRoutes);
app.use('/api/v1/notifications', notificationsRoutes);
app.use('/api/v1/admin',         adminRoutes);

// ─── 404 & Error Handling ─────────────────────────────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
