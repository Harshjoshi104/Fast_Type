/**
 * API integration tests for Fast Type.
 * Run with: npm test (inside backend/).
 * Uses the local MongoDB server and a dedicated fast_type_test database.
 */
process.env.NODE_ENV = 'test';
process.env.MONGO_URI = process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/fast_type_test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-fast-type';
process.env.CLIENT_ORIGINS = 'http://localhost:5173';

const { before, after, beforeEach, describe, it } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');

const validResult = {
  mode: 'time',
  practiceMode: 'words',
  difficulty: 'medium',
  duration: 30,
  targetWords: 0,
  wpm: 62.5,
  rawWpm: 70.1,
  accuracy: 96.4,
  correctCharacters: 140,
  incorrectCharacters: 5,
  totalKeystrokeErrors: 9,
  totalCharacters: 145,
  consistency: 82.3,
};

async function csrf(agent) {
  const res = await agent.get('/api/auth/csrf').expect(200);
  return res.body.data.csrfToken;
}

async function registerUser(agent, overrides = {}) {
  const token = await csrf(agent);
  const payload = {
    name: 'Test User',
    email: `user${Date.now()}${Math.random().toString(16).slice(2)}@example.com`,
    password: 'password123',
    ...overrides,
  };
  const res = await agent.post('/api/auth/register').set('x-csrf-token', token).send(payload);
  return { res, payload, csrfToken: token };
}

before(async () => {
  await mongoose.connect(process.env.MONGO_URI);
});

beforeEach(async () => {
  await Promise.all(Object.values(mongoose.connection.collections).map((c) => c.deleteMany({})));
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('Health', () => {
  it('returns ok', async () => {
    const res = await request(app).get('/api/health').expect(200);
    assert.equal(res.body.data.status, 'ok');
  });
});

describe('Authentication', () => {
  it('rejects a state-changing request without a CSRF token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'No CSRF', email: 'nocsrf@example.com', password: 'password123' });
    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
  });

  it('registers a user, sets an HttpOnly cookie and never leaks the hash', async () => {
    const agent = request.agent(app);
    const { res, payload } = await registerUser(agent);

    assert.equal(res.status, 201);
    assert.equal(res.body.data.user.email, payload.email);
    assert.equal(res.body.data.user.password, undefined);

    const cookies = res.headers['set-cookie'].join(';');
    assert.match(cookies, /ft_token=/);
    assert.match(cookies, /HttpOnly/i);
  });

  it('rejects duplicate emails with 409', async () => {
    const agent = request.agent(app);
    const { payload, csrfToken } = await registerUser(agent);
    const res = await agent
      .post('/api/auth/register')
      .set('x-csrf-token', csrfToken)
      .send(payload);
    assert.equal(res.status, 409);
  });

  it('returns 422 for invalid registration data', async () => {
    const agent = request.agent(app);
    const token = await csrf(agent);
    const res = await agent
      .post('/api/auth/register')
      .set('x-csrf-token', token)
      .send({ name: 'A', email: 'not-an-email', password: 'short' });
    assert.equal(res.status, 422);
    assert.ok(Array.isArray(res.body.details));
  });

  it('logs in, returns the current user, and logs out', async () => {
    const agent = request.agent(app);
    const { payload, csrfToken } = await registerUser(agent);

    const wrong = await agent
      .post('/api/auth/login')
      .set('x-csrf-token', csrfToken)
      .send({ email: payload.email, password: 'wrong-password' });
    assert.equal(wrong.status, 401);

    const login = await agent
      .post('/api/auth/login')
      .set('x-csrf-token', csrfToken)
      .send({ email: payload.email, password: payload.password });
    assert.equal(login.status, 200);

    const me = await agent.get('/api/auth/me').expect(200);
    assert.equal(me.body.data.user.email, payload.email);

    await agent.post('/api/auth/logout').set('x-csrf-token', csrfToken).expect(200);
    await agent.get('/api/auth/me').expect(401);
  });

  it('rejects protected routes without a valid cookie', async () => {
    await request(app).get('/api/tests').expect(401);
    await request(app).get('/api/dashboard').expect(401);
  });

  it('rejects an invalid cookie token', async () => {
    await request(app).get('/api/auth/me').set('Cookie', ['ft_token=not-a-real-token']).expect(401);
  });

  it('updates the profile and password', async () => {
    const agent = request.agent(app);
    const { payload, csrfToken } = await registerUser(agent);

    const update = await agent
      .put('/api/users/profile')
      .set('x-csrf-token', csrfToken)
      .send({ name: 'Updated Name', currentPassword: payload.password, newPassword: 'newpassword123' });
    assert.equal(update.status, 200);
    assert.equal(update.body.data.user.name, 'Updated Name');

    await agent
      .post('/api/auth/login')
      .set('x-csrf-token', csrfToken)
      .send({ email: payload.email, password: 'newpassword123' })
      .expect(200);
  });
});

describe('Test results', () => {
  it('creates, lists, filters, sorts and reads results for the owner', async () => {
    const agent = request.agent(app);
    const { csrfToken } = await registerUser(agent);

    const first = await agent.post('/api/tests').set('x-csrf-token', csrfToken).send(validResult);
    assert.equal(first.status, 201);
    assert.equal(first.body.data.result.wpm, validResult.wpm);
    const resultId = first.body.data.result._id;

    await agent
      .post('/api/tests')
      .set('x-csrf-token', csrfToken)
      .send({ ...validResult, mode: 'words', practiceMode: 'numbers', difficulty: 'hard', wpm: 80 });

    const list = await agent.get('/api/tests?sort=wpm_desc&limit=10').expect(200);
    assert.equal(list.body.data.results.length, 2);
    assert.equal(list.body.data.results[0].wpm, 80);
    assert.equal(list.body.data.pagination.total, 2);

    const filtered = await agent.get('/api/tests?practiceMode=numbers&difficulty=hard').expect(200);
    assert.equal(filtered.body.data.results.length, 1);

    const one = await agent.get(`/api/tests/${resultId}`).expect(200);
    assert.equal(one.body.data.result._id, resultId);

    const removed = await agent.delete(`/api/tests/${resultId}`).set('x-csrf-token', csrfToken).expect(200);
    assert.equal(removed.body.data.id, resultId);
    await agent.get(`/api/tests/${resultId}`).expect(404);
  });

  it('rejects invalid payloads and invalid ids', async () => {
    const agent = request.agent(app);
    const { csrfToken } = await registerUser(agent);

    const bad = await agent
      .post('/api/tests')
      .set('x-csrf-token', csrfToken)
      .send({ ...validResult, mode: 'unknown', accuracy: 320 });
    assert.equal(bad.status, 422);

    await agent.get('/api/tests/not-an-object-id').expect(400);
  });

  it("does not let one user read or delete another user's result", async () => {
    const owner = request.agent(app);
    const { csrfToken: ownerToken } = await registerUser(owner);
    const created = await owner.post('/api/tests').set('x-csrf-token', ownerToken).send(validResult);
    const resultId = created.body.data.result._id;

    const other = request.agent(app);
    const { csrfToken: otherToken } = await registerUser(other);

    await other.get(`/api/tests/${resultId}`).expect(404);
    await other.delete(`/api/tests/${resultId}`).set('x-csrf-token', otherToken).expect(404);
    await other.get('/api/tests').expect(200).expect((res) => {
      assert.equal(res.body.data.results.length, 0);
    });
  });
});

describe('Dashboard', () => {
  it('returns empty stats for a new user', async () => {
    const agent = request.agent(app);
    await registerUser(agent);
    const res = await agent.get('/api/dashboard').expect(200);
    assert.equal(res.body.data.stats.totalTests, 0);
    assert.equal(res.body.data.stats.bestWpm, 0);
    assert.deepEqual(res.body.data.recent, []);
  });

  it('computes real statistics from saved results', async () => {
    const agent = request.agent(app);
    const { csrfToken } = await registerUser(agent);
    await agent.post('/api/tests').set('x-csrf-token', csrfToken).send({ ...validResult, wpm: 50, accuracy: 90, duration: 30 });
    await agent.post('/api/tests').set('x-csrf-token', csrfToken).send({ ...validResult, wpm: 70, accuracy: 98, duration: 60 });

    const res = await agent.get('/api/dashboard').expect(200);
    const { stats, recent, trend } = res.body.data;
    assert.equal(stats.totalTests, 2);
    assert.equal(stats.bestWpm, 70);
    assert.equal(stats.averageWpm, 60);
    assert.equal(stats.averageAccuracy, 94);
    assert.equal(stats.totalTimeSeconds, 90);
    assert.equal(recent.length, 2);
    assert.equal(trend.length, 2);
  });
});
