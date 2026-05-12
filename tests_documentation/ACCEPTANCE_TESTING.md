# Acceptance Testing - TomatoApp-Classifier

Acceptance testing (UAT) verifies if the system meets the business requirements and is ready for production. It simulates real user journeys.

## Test Summary Table

| Test ID | Test Name | Description | Expected Outcome | Status |
|---------|-----------|-------------|------------------|--------|
| ACC-1   | Full User Journey | Simulates a user registering, logging in, and viewing their dashboard stats. | Complete journey success. | PASSED |

## Code Snapshot

```javascript
describe('Acceptance Testing - User Journey', () => {
  test('ACC-1: Full User Journey (Register -> Login -> Stats Check)', async () => {
    // 1. Register
    const regRes = await request(app).post('/api/register').send(newUser);
    expect(regRes.statusCode).toBe(201);
    
    // 2. Login
    const loginRes = await request(app).post('/api/login').send({
      email: newUser.email,
      password: newUser.password
    });
    expect(loginRes.statusCode).toBe(200);
    
    // 3. Check Stats
    const statsRes = await request(app)
      .get(`/api/user/${regRes.body.id}/stats`)
      .set('Authorization', `Bearer ${loginRes.body.token}`);
    expect(statsRes.statusCode).toBe(200);
    expect(statsRes.body.totalScans).toBe(0);
  });
});
```

## Results Snapshot

Execution of acceptance tests using `npx jest tests/acceptance/acceptance.test.js`.

```text
PASS tests/acceptance/acceptance.test.js
  Acceptance Testing - User Journey
    √ ACC-1: Full User Journey (Register -> Login -> Stats Check) (235 ms)

Test Suites: 1 passed, 1 total
Tests:       1 passed, 1 total
Time:        0.957 s
```

## Test Descriptions

### ACC-1: Full User Journey
This is the "Happy Path" for a new user. It ensures that the primary business goal (onboarding a user and providing them with a dashboard) is achievable without technical friction. It spans multiple API endpoints and database interactions, confirming the system's overall health from a user's perspective.
