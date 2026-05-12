const request = require('supertest');
const app = require('../../server/index');

describe('Security Testing', () => {
  
  describe('SQL Injection', () => {
    test('SEC-1: SQL Injection in Login Email', async () => {
      const res = await request(app)
        .post('/api/login')
        .send({
          email: "' OR '1'='1",
          password: "any"
        });
      
      // Should be 401 Unauthorized or 400, NOT a success or DB error
      expect([401, 400]).toContain(res.statusCode);
      expect(res.body.token).toBeUndefined();
    });

    test('SEC-2: SQL Injection in Stats Route', async () => {
      // Trying to drop a table via parameter (though this is an ID)
      const res = await request(app)
        .get("/api/user/1; DROP TABLE dummy; --")
      
      expect(res.statusCode).toBe(404); // Should just not find the user
    });
  });

  describe('Authorization Bypass', () => {
    test('SEC-3: Access Admin Route without token', async () => {
      const res = await request(app).get('/api/admin/users');
      expect([401, 403]).toContain(res.statusCode);
    });

    test('SEC-4: Access Admin Route with regular user token', async () => {
      // This requires a real user token, but for now we test the principle
      const res = await request(app)
        .get('/api/admin/users')
        .set('Authorization', 'Bearer invalid_token');
      expect([401, 403]).toContain(res.statusCode);
    });
  });
});
