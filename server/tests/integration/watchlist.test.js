/**
 * Integration tests — WATCHLIST + FAVORITES endpoints (authenticated).
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';
import { connectDB } from '../../src/config/database.js';
import User from '../../src/models/User.js';
import Watchlist from '../../src/models/Watchlist.js';
import Favorite from '../../src/models/Favorite.js';

const TEST_EMAIL = `vitest-wl-${Date.now()}@vyora.dev`;
const TEST_PASS  = 'vitest-pass-1234';
const TMDB_ID    = 999999001;

let agent;

beforeAll(async () => {
  await connectDB();

  // Register + login via the API so the agent holds valid cookies
  await request(app)
    .post('/api/v1/auth/register')
    .send({ name: 'WL Tester', email: TEST_EMAIL, password: TEST_PASS });

  agent = request.agent(app);
  await agent.post('/api/v1/auth/login').send({ email: TEST_EMAIL, password: TEST_PASS });
});

afterAll(async () => {
  await User.deleteOne({ email: TEST_EMAIL }).catch(() => {});
  await Watchlist.deleteMany({ tmdbId: TMDB_ID }).catch(() => {});
  await Favorite.deleteMany({ tmdbId: TMDB_ID }).catch(() => {});
});

describe('Watchlist', () => {
  it('rejects unauthenticated access', async () => {
    const res = await request(app).get('/api/v1/watchlist');
    expect(res.status).toBe(401);
  });

  it('validates tmdbId and mediaType', async () => {
    const res = await agent
      .post('/api/v1/watchlist')
      .send({ tmdbId: 'abc', mediaType: 'banana', title: '' });

    expect(res.status).toBe(422);
  });

  it('adds a title to the watchlist', async () => {
    const res = await agent
      .post('/api/v1/watchlist')
      .send({ tmdbId: TMDB_ID, mediaType: 'movie', title: 'Vitest Test Movie', posterPath: '', releaseDate: '2026-01-01', voteAverage: 7 });

    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe('Vitest Test Movie');
    expect(res.body.data.status).toBe('want_to_watch');
  });

  it('is idempotent — same movie is not duplicated', async () => {
    const res = await agent
      .post('/api/v1/watchlist')
      .send({ tmdbId: TMDB_ID, mediaType: 'movie', title: 'Vitest Test Movie' });

    // Upsert: 201 with the existing doc (unique index guarantees no new row)
    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe('Vitest Test Movie');

    // The list contains exactly ONE entry for this tmdbId
    const list = await agent.get('/api/v1/watchlist');
    const matches = list.body.data.filter((i) => i.tmdbId === TMDB_ID);
    expect(matches).toHaveLength(1);
  });

  it('lists watchlist items', async () => {
    const res = await agent.get('/api/v1/watchlist');
    expect(res.status).toBe(200);
    const ids = res.body.data.map((i) => i.tmdbId);
    expect(ids).toContain(TMDB_ID);
  });

  it('removes the item', async () => {
    const res = await agent.delete(`/api/v1/watchlist/${TMDB_ID}`);
    expect(res.status).toBe(200);

    const check = await agent.get('/api/v1/watchlist');
    expect(check.body.data.map((i) => i.tmdbId)).not.toContain(TMDB_ID);
  });

  it('404s when removing a non-existent item', async () => {
    const res = await agent.delete('/api/v1/watchlist/424242');
    expect(res.status).toBe(404);
  });
});

describe('Favorites', () => {
  it('adds a favorite', async () => {
    const res = await agent
      .post('/api/v1/favorites')
      .send({ tmdbId: TMDB_ID, mediaType: 'movie', title: 'Vitest Fave', posterPath: '', releaseDate: '', voteAverage: 0 });

    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe('Vitest Fave');
  });

  it('checks favorite status', async () => {
    const res = await agent.get(`/api/v1/favorites/check/${TMDB_ID}`);
    expect(res.status).toBe(200);
    expect(res.body.data.isFavorite).toBe(true);
  });

  it('removes the favorite', async () => {
    const res = await agent.delete(`/api/v1/favorites/${TMDB_ID}`);
    expect(res.status).toBe(200);
  });
});
