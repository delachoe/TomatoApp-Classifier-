# 🍅 TomatoCare: Advanced Disease Diagnostic Ecosystem

TomatoCare is a production-grade microservice ecosystem designed to empower farmers with AI-driven crop diagnostics. By combining computer vision, natural language processing, and mobile payments, it provides a full-spectrum solution for tomato health management.

## 🏗 Ecosystem Architecture

The project is built as a **distributed system** of specialized microservices:

```mermaid
graph TD
    User((Farmer)) --> Mobile[Mobile App - Flutter]
    User --> Web[Web App - React]
    Mobile --> Backend[Shared Backend - Node.js]
    Web --> Backend
    Backend --> DB[(SQLite Database)]
    Backend --> AIService[AI Service - Python/TensorFlow]
    Backend --> Chatbot[Chatbot Service - Python/Gemini]
    Backend --> EcoCash[EcoCash API]
```

### 1. [Shared Backend (Node.js/Express)](./server/README.md)
The central orchestrator. Handles Auth, DB, Payments, and API Proxying.

### 2. [AI Diagnostic Service (Python/Flask)](./ai_service/README.md)
The brain of the system. Performs visual validation and disease classification using Ensemble ML.

### 3. [Chatbot Service (Python/Flask)](./chatbot_service/README.md)
The agricultural expert. Generates organic treatment plans using LLMs (Google Gemini).

### 4. [Mobile Application (Flutter)](./mobile/README.md)
The field interface. Optimized for fast scanning and payment on-the-go.

### 5. [Web Application (React/Vite)](./src/README.md)
The management dashboard for detailed analysis and history tracking.

---

## 🚀 Key Production Features

### 🛡 Security
- **JWT Authentication**: All inter-service and client-server communication is secured.
- **Data Protection**: Passwords are hashed with BCrypt; images are sanitized before processing.
- **Gatekeeping**: The `AdvancedTomatoValidator` prevents non-agricultural data from entering the diagnostic pipeline.

### 📈 Scalability & Performance
- **Microservices**: Each service can be scaled independently based on load (e.g., more AI workers for scan-heavy periods).
- **Statelessness**: Services do not store local state, making them ideal for Kubernetes clusters.
- **Caching**: Frequently used results are cached in the database to reduce redundant AI compute.

---

## 📖 Lifecycle & Documentation
- **[User Manual](./docs/USER_MANUAL.md)**: A complete guide on how to use the TomatoCare application features.
- **[Project Lifecycle Guide](./docs/architecture/LIFECYCLE.md)**: A deep dive into the Software Development Lifecycle (SDLC), Containerization, and Orchestration.

---
*Created as part of the TomatoCare Project Mastery Mission*
