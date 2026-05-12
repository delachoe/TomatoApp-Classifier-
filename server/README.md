# 🌐 TomatoCare Shared Backend (The Orchestrator)

The Shared Backend is the central nervous system of the project. It acts as the "API Gateway," managing user authentication, database operations, and the orchestration of requests between the frontend and the AI microservices.

## 🛠 Technology Stack
- **Language**: Node.js (JavaScript)
- **Framework**: Express.js
- **Database**: SQLite (via `better-sqlite3`)
- **Payment Gateway**: EcoCash API (Sandbox integration)
- **Security**: JWT (JSON Web Tokens), BCrypt (Password hashing)

### Strengths
- **Non-Blocking I/O**: Efficiently handles hundreds of concurrent connections (ideal for mobile/web traffic).
- **Unified API**: Simplifies the frontend by providing a single endpoint for all features.
- **Robust Integration**: Centralizes complex logic like payments and diagnostic history.

### Weaknesses
- **Monolithic Risk**: As the orchestrator, it can become a single point of failure if not properly modularized.
- **CPU Tasks**: Not ideal for heavy computation (which is why we offload AI tasks to Python services).

---

## 📂 Directory Structure & File Explanations

| File | Description |
| :--- | :--- |
| `index.js` | **The Core Server**. Defines all REST endpoints, middleware, and AI service proxy logic. |
| `db.js` | **Database Layer**. Manages connections and queries to the SQLite database. |
| `ecocash_service.js` | **Payment Logic**. Encapsulates the EcoCash merchant API integration, including authentication and transaction polling. |
| `init_db.js` | **Schema Initialization**. Creates tables for users, uploads, and payments. |
| `migrate_pricing.js` | **Maintenance Utility**. Updates pricing tiers and package features in the database. |
| `uploads/` | Local storage directory for diagnostic images (in a production system, this would be S3/Cloud Storage). |

---

## 🏗 System Architecture & Lifecycle

### 1. Authentication & Security
The backend implements a stateless JWT-based authentication system. 
- **User Registration**: Passwords are salted and hashed using BCrypt before storage.
- **Authorized Routes**: Most endpoints require a valid Bearer token in the header.

### 2. The Orchestration Flow
When a user scans a tomato:
1. The backend receives the image.
2. It forwards the image to the **AI Service** (Validation & Diagnosis).
3. It receives the result, stores it in the database for the user's history, and then calls the **Chatbot Service** to get a treatment plan.
4. It returns the combined response to the user.

---

## 🐳 Containerization & Production Readiness

### Docker Integration
```dockerfile
FROM node:18-slim
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["node", "index.js"]
```

### Production Features
- **Logging**: Uses console-based logging for requests and payment events (planned: integration with Winston/ELK).
- **Env Vars**: Stores `JWT_SECRET` and `ECOCASH_API_KEY` in `.env`.
- **Statelessness**: The server doesn't store session data in memory, making it easy to scale across multiple instances.

---

## 📈 Performance & Scalability
The backend can be scaled horizontally using a Load Balancer (Nginx or Kubernetes Ingress). Since SQLite is local, a production version would transition to a managed PostgreSQL instance to support multi-instance write operations.

---
*Part of the TomatoCare Project Lifecycle Documentation*
