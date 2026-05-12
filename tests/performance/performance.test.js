const request = require('supertest');
const app = require('../../server/index');

describe('Performance Testing', () => {
  
  test('PERF-1: Response time for /api/health (Simple)', async () => {
    const start = Date.now();
    await request(app).get('/api/stats'); // Stats is usually fast
    const duration = Date.now() - start;
    
    console.log(`API Stats Response Time: ${duration}ms`);
    expect(duration).toBeLessThan(1000); // Expect < 1s
  });

  test('PERF-2: Chat Proxy Latency', async () => {
    const start = Date.now();
    const res = await request(app)
      .post('/api/chat')
      .send({ message: 'Performance test' });
    const duration = Date.now() - start;
    
    console.log(`Chat Proxy Response Time: ${duration}ms`);
    // Chatbot might be slow due to Gemini, but we check if it handles it
    expect(duration).toBeLessThan(5000); // Expect < 5s
  });

  test('PERF-3: Concurrent Requests (5)', async () => {
    const start = Date.now();
    const requests = Array(5).fill().map(() => request(app).get('/api/pricing'));
    const responses = await Promise.all(requests);
    const duration = Date.now() - start;
    
    console.log(`5 Concurrent Pricing Requests: ${duration}ms`);
    responses.forEach(res => expect(res.statusCode).toBe(200));
    expect(duration).toBeLessThan(2000); // Expect < 2s for all
  });
});
