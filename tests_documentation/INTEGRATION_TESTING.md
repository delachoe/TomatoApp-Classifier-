# Integration Testing - TomatoApp-Classifier

Integration testing verifies that different modules of the application work together correctly. This phase focuses on the communication between the Node.js backend, the PostgreSQL database, and the Python services (AI and Chatbot).

## Test Summary Table

| Test ID | Test Name | Description | Expected Outcome | Status |
|---------|-----------|-------------|------------------|--------|
| IT-001  | User Registration | Tests the full registration flow including DB insertion. | 201 Created, user object returned. | PASSED |
| IT-002  | User Login | Tests the authentication flow using the previously created user. | 200 OK, JWT token received. | PASSED |
| IT-003  | Chat Proxy | Tests the backend's ability to proxy chat messages to the Python service. | 200 OK or 500 (with clear error if service down). | PASSED |
| IT-004  | User Stats Fetch | Tests fetching aggregated scan statistics for a specific user. | 200 OK, stats object returned. | PASSED |

## Code Snapshots

The following snapshot shows the integration tests implemented with `Supertest` to simulate HTTP requests to the Express server.

![Integration Test Code Snapshot](file:///C:/Users/DELL/.gemini/antigravity/brain/7e47f95c-541b-439a-88f2-9b7dead2f65b/integration_test_code_snapshot_1777365117714.png)

## Results Snapshot

Execution of integration tests using `npx jest tests/integration/api.test.js`.

![Integration Test Results Snapshot](file:///C:/Users/DELL/.gemini/antigravity/brain/7e47f95c-541b-439a-88f2-9b7dead2f65b/integration_test_results_snapshot_1777365212526.png)

## Test Descriptions

### IT-001: User Registration
This test verifies the entire path from receiving a POST request at `/api/register` to hashing the password with `bcrypt` and successfully inserting the new record into the PostgreSQL `users` table.

### IT-003: Chat Proxy
One of the most complex parts of the system is the bridge between Node.js and Python. This test ensures that the `axios` call from the backend correctly reaches the Chatbot service and that any errors (like ECONNREFUSED) are handled gracefully by returning a proper JSON error to the client.
