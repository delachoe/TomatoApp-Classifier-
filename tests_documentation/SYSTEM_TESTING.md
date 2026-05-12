# System Testing - TomatoApp-Classifier

System testing evaluates the behavior of the complete and integrated software product. This phase uses Boundary Value Analysis (BVA) to test the robustness of the system against edge cases.

## Test Summary Table

| Test ID | Test Name | Description | Expected Outcome | Status |
|---------|-----------|-------------|------------------|--------|
| BVA-1   | Empty Chat Input | Sending an empty string to the chatbot endpoint. | 400 Bad Request | **FAILED (500)** |
| BVA-2   | Single Char Input | Sending a single character ("?") to the chatbot. | 200 OK | PASSED |
| BVA-3   | Max Chat Input | Sending a large payload (10,000 chars) to the chatbot. | 200 OK / Handle | PASSED |
| BVA-4   | Min User ID | Fetching stats for the first user (ID: 1). | 200 OK | PASSED |
| BVA-5   | Negative User ID | Fetching stats for an invalid ID (-1). | 404 Not Found | PASSED |
| BVA-6   | Non-numeric ID | Passing "abc" as a user ID in the URL. | 404 Not Found | **FAILED (500)** |
| BVA-7   | Predict No File | Calling the prediction API without an image. | 400 Bad Request | **FAILED (500)** |

## Code Snapshot

```javascript
describe('System Tests - Boundary Value Analysis (BVA)', () => {
  test('BVA-1: Empty input (0 characters)', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ message: '' });
    expect(res.statusCode).toBe(400); 
  });

  test('BVA-6: Non-numeric ID', async () => {
    const res = await request(app).get('/api/user/abc');
    expect(res.statusCode).toBe(404);
  });
});
```

## Results Snapshot

Execution of system tests using `npx jest tests/system/bva.test.js`.

```text
FAIL tests/system/bva.test.js
  ● System Tests - BVA › Input Length Testing › BVA-1: Empty input
    Expected: 400, Received: 500

  ● System Tests - BVA › Numeric Range Testing › BVA-6: Non-numeric ID
    Expected: 404, Received: 500

  ● System Tests - BVA › File Size Testing › BVA-7: No file
    Expected: 400, Received: 500

Test Suites: 1 failed, 1 total
Tests:       3 failed, 4 passed, 7 total
```

## Test Descriptions

### BVA-1: Empty Chat Input
This test identified a critical lack of input validation on the backend. Sending an empty message causes the downstream Python service to fail or the Node backend to crash, resulting in a 500 Internal Server Error instead of a graceful 400 Bad Request.

### BVA-6: Non-numeric ID
The system currently attempts to query the database with non-numeric strings when they are passed in the URL, causing a database driver error. A fix is required to validate that `:id` is a numeric value before proceeding to the DB query.

### BVA-7: Predict No File
The `/api/predict` endpoint lacks a check for the existence of `req.file` before processing, leading to a null pointer exception and a 500 error.
