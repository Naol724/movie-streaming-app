/**
 * Seed script — creates the initial ADMIN user.
 * Usage: node src/scripts/seedAdmin.js
 *
 * Reads name/email/password from CLI args or env, defaults to
 *   admin@vyora.dev / vyora-admin-2024  (change in production!)
 */
import mongoose from 'mongoose';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { connectDB } from '../config/database.js';
import { logger } from '../utils/logger.js';

async function seed() {
  await connectDB();

  const name     = process.argv[2] || process.env.ADMIN_NAME     || 'VYORA Admin';
  const email    = process.argv[3] || process.env.ADMIN_EMAIL    || 'admin@vyora.dev';
  const password = process.argv[4] || process.env.ADMIN_PASSWORD || 'vyora-admin-2024';

  const existing = await User.findOne({ email: email.toLowerCase() });

  if (existing) {
    existing.role = 'ADMIN';
    await existing.save();
    logger.info(`Promoted existing user "${email}" to ADMIN`);
  } else {
    await User.create({ name, email, passwordHash: password, role: 'ADMIN' });
    logger.info(`Created ADMIN user "${email}"`);
  }

  logger.info('Login credentials:');
  logger.info(`  email:    ${email}`);
  logger.info(`  password: ${password}`);

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  logger.error(`Seed failed: ${err.message}`);
  process.exit(1);
});
