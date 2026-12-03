import { env } from './config/env.js';
import { connectDB } from './config/database.js';
import { logger } from './utils/logger.js';
import app from './app.js';

async function bootstrap() {
  await connectDB();

  const server = app.listen(env.port, () => {
    logger.info(`VYORA API running on http://localhost:${env.port} [${env.nodeEnv}]`);
  });

  // Graceful shutdown
  const shutdown = (signal) => {
    logger.info(`${signal} received — shutting down gracefully`);
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT',  () => shutdown('SIGINT'));
}

bootstrap().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
