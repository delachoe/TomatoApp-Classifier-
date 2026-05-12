# 🤖 TomatoCare Chatbot Service

The Chatbot Service provides intelligent treatment planning and expert horticultural advice through a secure integration with Large Language Models (LLMs).

## 🛠 Technology Stack
- **Language**: Python 3.9+
- **Framework**: Flask (Microservice)
- **AI Core**: Google Gemini Pro (via Generative AI API)
- **Integration**: JSON-based REST API

### Strengths
- **Contextual Intelligence**: Gemini can interpret complex disease symptoms and provide localized treatment plans.
- **Dynamic Response**: Unlike hardcoded advice, it can handle nuanced user questions.
- **Scalable**: Stateless API design fits perfectly into containerized environments.

### Weaknesses
- **Latency**: Depends on external API calls to Google Cloud.
- **Token Usage**: Requires careful management of API quotas and costs.

---

## 📂 Directory Structure & File Explanations

| File | Description |
| :--- | :--- |
| `app.py` | **Main API Handler**. Manages the `/chat` and `/generate_treatment` routes. Handles the prompt engineering to ensure the AI stays focused on tomato care. |
| `.env` | **Security Layer**. Stores the sensitive `GOOGLE_API_KEY`. (Do not commit to version control!) |
| `test_gemini.py` | Unit test script for verifying API connectivity and response consistency. |
| `requirements.txt` | Lists dependencies like `google-generativeai` and `flask`. |

---

## 🏗 System Architecture & Lifecycle

### 1. Planning & Prompt Engineering
The service uses a specialized system prompt that defines the AI as a "Tomato Horticultural Expert." This ensures that users receive safe, scientifically accurate advice.

### 2. The Feedback Loop
1. The **Shared Backend** sends a disease classification (e.g., "Blight").
2. The **Chatbot Service** formats a prompt: "The user has a tomato with Blight. Provide a 3-step organic treatment plan."
3. The response is returned to the user via the Mobile/Web UI.

---

## 🐳 Containerization & Production Readiness

### Docker Strategy
This service is perfectly suited for Docker because it has minimal dependencies compared to the AI Service.
```dockerfile
FROM python:3.9-alpine
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
ENV FLASK_APP=app.py
CMD ["flask", "run", "--host=0.0.0.0"]
```

### Security Features
- **Statelessness**: No user data is stored locally in the chatbot service, reducing the attack surface.
- **Input Sanitization**: All user queries are passed through the Gemini safety filters to prevent harmful content.

---

## 📈 Scalability
Since this service is lightweight, it can be deployed in a Kubernetes cluster with multiple replicas. If user traffic spikes during a pest outbreak, Kubernetes can spin up more chatbot containers to handle the load.

---
*Part of the TomatoCare Project Lifecycle Documentation*
