const request = require('supertest');
const app = require('../../index');
const db = require('../../db');

describe('Acceptance Testing - User Journey', () => {
  let userId;
  const testEmail = `farmer_${Date.now()}@tomato.com`;

  afterAll(async () => {
    if (userId) {
      await db.query('DELETE FROM users WHERE id = $1', [userId]);
    }
    await db.pool.end();
  });

  test('ACC-1: Full User Journey (Register -> Login -> Stats Check)', async () => {
    // 1. Register
    const regRes = await request(app)
      .post('/api/register')
      .send({
        name: 'Farmer John',
        email: testEmail,
        password: 'SecurePass123!'
      });
    expect(regRes.statusCode).toBe(201);
    userId = regRes.body.id;

    // 2. Login
    const loginRes = await request(app)
      .post('/api/login')
      .send({
        email: testEmail,
        password: 'SecurePass123!'
      });
    expect(loginRes.statusCode).toBe(200);

    // 3. Check Profile/Stats
    const statsRes = await request(app)
      .get(`/api/user/${userId}/stats`)
      .set('x-user-id', userId.toString());
    expect(statsRes.statusCode).toBe(200);
    expect(statsRes.body.package).toBe('free');

    // 4. Verify user exists in DB
    const dbRes = await db.query('SELECT name FROM users WHERE id = $1', [userId]);
    expect(dbRes.rows[0].name).toBe('Farmer John');
  });
});
