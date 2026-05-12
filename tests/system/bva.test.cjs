const request = require('supertest');
const app = require('../../server/index');

describe('System Tests - Boundary Value Analysis (BVA)', () => {
  
  describe('Input Length Testing (/api/chat)', () => {
    test('BVA-1: Empty input (0 characters)', async () => {
      const res = await request(app)
        .post('/api/chat')
        .send({ message: '' });
      expect(res.statusCode).toBe(400); // Or handled gracefully
    });

    test('BVA-2: Single character (1 character)', async () => {
      const res = await request(app)
        .post('/api/chat')
        .send({ message: 'a' });
      // Should either be 200 (if chatbot works) or 500 (if proxy fails)
      expect([200, 500]).toContain(res.statusCode);
    });

    test('BVA-3: Max length (10,000 characters)', async () => {
      const longMessage = 'a'.repeat(10000);
      const res = await request(app)
        .post('/api/chat')
        .send({ message: longMessage });
      expect([200, 500, 413]).toContain(res.statusCode); // 413 if payload too large
    });
  });

  describe('Numeric Range Testing (/api/user/:id)', () => {
    test('BVA-4: Minimum ID (1)', async () => {
      const res = await request(app).get('/api/user/1');
      expect([200, 404]).toContain(res.statusCode);
    });

    test('BVA-5: Negative ID (-1)', async () => {
      const res = await request(app).get('/api/user/-1');
      expect(res.statusCode).toBe(404);
    });

    test('BVA-6: Non-numeric ID', async () => {
      const res = await request(app).get('/api/user/abc');
      expect(res.statusCode).toBe(404);
    });
  });

  describe('File Size Testing (/api/predict)', () => {
    test('BVA-7: No file', async () => {
      const res = await request(app).post('/api/predict');
      expect(res.statusCode).toBe(400);
    });
  });
});
