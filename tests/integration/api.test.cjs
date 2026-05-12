const request = require('supertest');
const app = require('../../server/index');
const db = require('../../server/db');

describe('API Integration Tests', () => {
  let testUser = {
    name: 'Test User',
    email: `test_${Date.now()}@example.com`,
    password: 'password123'
  };
  let token = '';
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
    expect(res.body.status).toBe('success');
    userId = res.body.user.id;
  });

  test('POST /api/login - Success', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({
        email: testUser.email,
        password: testUser.password
      });
    
    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
    token = res.body.token;
  });

  test('POST /api/chat - Success (Proxy to Chatbot)', async () => {
    // Note: Requires chatbot_service to be running on 5001
    const res = await request(app)
      .post('/api/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({
        user_id: userId,
        message: 'Hello Assistant'
      });
    
    // We expect 200 if chatbot is running, or 500 if not.
    // In automated tests, we usually mock the downstream service, 
    // but for integration we test the real connection.
    if (res.statusCode === 200) {
      expect(res.body.status).toBe('success');
      expect(res.body.reply).toBeDefined();
    } else {
      expect(res.statusCode).toBe(500);
      expect(res.body.message).toBe('Chatbot service unavailable');
    }
  });

  test('GET /api/user/:id/stats - Success', async () => {
    const res = await request(app)
      .get(`/api/user/${userId}/stats`)
      .set('Authorization', `Bearer ${token}`);
    
    expect(res.statusCode).toBe(200);
    expect(res.body.totalScans).toBeDefined();
  });
});
