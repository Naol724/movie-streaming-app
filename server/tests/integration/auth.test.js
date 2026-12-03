/**
 * Integration tests — AUTH endpoints.
 * Runs against the real Express app and the configured MongoDB database.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';
import { connectDB } from '../../src/config/database.js';
import User from '../../src/models/User.js';

const TEST_EMAIL = `vitest-${Date.now()}@vyora.dev`;
const TEST_PASS  = 'vitest-pass-1234';

let agent; // supertest agent that persists cookies

beforeAll(async () => {
  await connectDB();
  agent = request.agent(app);
});

afterAll(async () => {
  // Clean up the test user
  await User.deleteOne({ email: TEST_EMAIL }).catch(() => {});
});

describe('POST /api/v1/auth/register', () => {
  it('rejects invalid input with 422', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'x', email: 'not-an-email', password: 'short' });

    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
  });

  it('registers a valid user and sets auth cookies', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Vitest User', email: TEST_EMAIL, password: TEST_PASS });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(TEST_EMAIL);
    expect(res.body.data.user.role).toBe('USER');
    // Never expose the hash
    expect(res.body.data.user.passwordHash).toBeUndefined();

    const cookies = res.headers['set-cookie'] || [];
    expect(cookies.some((c) => c.startsWith('accessToken='))).toBe(true);
    expect(cookies.some((c) => c.startsWith('refreshToken='))).toBe(true);
  });

  it('rejects duplicate registration with 409', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Vitest User', email: TEST_EMAIL, password: TEST_PASS });

    expect(res.status).toBe(409);
  });
});

describe('POST /api/v1/auth/login', () => {
  it('rejects a wrong password with 401', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: TEST_EMAIL, password: 'wrong-password' });

    expect(res.status).toBe(401);
  });

  it('logs in with correct credentials', async () => {
    const res = await agent
      .post('/api/v1/auth/login')
      .send({ email: TEST_EMAIL, password: TEST_PASS });

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(TEST_EMAIL);
  });
});

describe('GET /api/v1/auth/me', () => {
  it('rejects unauthenticated access with 401', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
  });

  it('returns the authenticated user with a valid cookie', async () => {
    const res = await agent.get('/api/v1/auth/me');
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(TEST_EMAIL);
  });
});

describe('GET /health', () => {
  it('reports ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('vyora-api');
  });
});
