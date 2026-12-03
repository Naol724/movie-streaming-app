import rateLimit from 'express-rate-limit';

const defaults = {
  standardHeaders: true,
  legacyHeaders:   false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many requests. Please try again later.',
    });
  },
};

/** General API limiter — 200 req / 15 min per IP */
export const apiLimiter = rateLimit({
  ...defaults,
  windowMs: 15 * 60 * 1000,
  max:      200,
});

/** Auth limiter — 15 attempts / 15 min per IP */
export const authLimiter = rateLimit({
  ...defaults,
  windowMs: 15 * 60 * 1000,
  max:      15,
  message:  'Too many authentication attempts. Try again in 15 minutes.',
});
