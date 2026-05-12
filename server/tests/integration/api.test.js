const request = require('supertest');
const app = require('../../index');
const db = require('../../db');

describe('API Integration Tests', () => {
  const testUser = {
    name: 'Integration Test User',
    email: `int_test_${Date.now()}@example.com`,
    password: 'SecurePass123!'
  };
  let userId = null;

  afterAll(async () => {
    // Cleanup
    if (userId) {
      await db.query('DELETE FROM users WHERE id = $1', [userId]);
    }
    await db.pool.end();
  });

  test('POST /api/register - Success', async () => {
    const res = await request(app)
      .post('/api/register')
      .send(testUser);
    
    expect(res.statusCode).toBe(201);
    userId = res.body.id;
  });

  test('POST /api/login - Success', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({
        email: testUser.email,
        password: testUser.password
      });
    
    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBeDefined();
    // No token in this implementation
  });

  test('POST /api/chat - Success (Proxy to Chatbot)', async () => {
    // Note: Requires chatbot_service to be running on 5001
    const res = await request(app)
      .post('/api/chat')
      .set('x-user-id', userId.toString())
      .send({
        user_id: userId,
        message: 'Hello Assistant'
      });
    
    if (res.statusCode === 200) {
      expect(res.body.status).toBe('success');
      expect(res.body.reply).toBeDefined();
    } else {
      expect(res.statusCode).toBe(500);
      expect(res.body.message).toBe('The Assistant is currently resting. Please try again later.');
    }
  });

  test('GET /api/user/:id/stats - Success', async () => {
    const res = await request(app)
      .get(`/api/user/${userId}/stats`)
      .set('x-user-id', userId.toString());
    
    expect(res.statusCode).toBe(200);
    expect(res.body.totalScans).toBeDefined();
  });
});
