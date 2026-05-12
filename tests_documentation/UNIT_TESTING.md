# Unit Testing - TomatoApp-Classifier

Unit testing focuses on verifying the smallest parts of the application in isolation. For this project, we test the AI classification logic and the Chatbot service endpoints using `pytest`.

## Test Summary Table

| Test ID | Test Name | Description | Expected Outcome | Status |
|---------|-----------|-------------|------------------|--------|
| UT-001  | Chatbot Health | Verifies the `/api/health` endpoint of the chatbot service. | Status code 200, "Chatbot is alive" message. | PASSED |
| UT-002  | Chatbot Chat (No Msg) | Tests error handling when no message is provided to the chat endpoint. | Status code 400, error message returned. | PASSED |
| UT-003  | Chatbot Chat Success | Verifies successful message sending and reply reception. | Status code 200, valid AI reply returned. | PASSED |
| UT-004  | AI Health (No File) | Tests prediction endpoint without providing an image file. | Status code 400, "No image part" error. | PASSED |
| UT-005  | AI Predict (Not Tomato) | Tests the validator's ability to reject non-tomato images. | Status code 400, rejection message. | PASSED |
| UT-006  | AI Predict Success | Tests the full prediction pipeline for a valid tomato image. | Status code 200, "Healthy" classification. | PASSED |

## Code Snapshots

The following screenshot shows the implementation of the unit tests using `pytest` and `unittest.mock`.

![Unit Test Code Snapshot](file:///C:/Users/DELL/.gemini/antigravity/brain/7e47f95c-541b-439a-88f2-9b7dead2f65b/unit_test_code_snapshot_1777364274035.png)

## Results Snapshot

The tests were executed using the command `pytest tests/unit/test_python_services.py`. All tests passed successfully.

![Unit Test Results Snapshot](file:///C:/Users/DELL/.gemini/antigravity/brain/7e47f95c-541b-439a-88f2-9b7dead2f65b/unit_test_results_snapshot_1777364635552.png)

## Test Descriptions

### UT-001: Chatbot Health
Ensures that the Chatbot service is running and accessible. It mocks the Generative AI library to avoid external API calls during testing.

### UT-004: AI Health (No File)
Validates the input validation logic of the AI service. If a user or client fails to provide an image file, the system should gracefully return a 400 Bad Request error.

### UT-006: AI Predict Success
This is a critical test that mocks the entire ML pipeline (Feature Extractor and Ensemble Model) to verify that the API correctly handles a successful classification flow and returns the expected JSON structure.
