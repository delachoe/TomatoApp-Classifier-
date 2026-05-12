# 📱 TomatoCare Mobile Application

The TomatoCare Mobile App is a high-performance cross-platform application designed for farmers to perform on-site diagnosis and manage their crop health in real-time.

## 🛠 Technology Stack
- **Language**: Dart
- **Framework**: Flutter
- **State Management**: Provider / setState
- **Navigation**: Navigator 2.0 (Material Design)

### Strengths
- **Fast Development**: Hot reload allows for rapid UI iterations.
- **Native Performance**: Compiles to native ARM code for smooth animations and fast camera interactions.
- **Cross-Platform**: A single codebase serves both Android and iOS users.

### Weaknesses
- **Binary Size**: Flutter apps have a slightly larger baseline size compared to pure native apps.
- **Platform Specifics**: Some hardware features (like advanced camera settings) require custom platform-channel code.

---

## 📂 Directory Structure & File Explanations

| Path | Description |
| :--- | :--- |
| `lib/main.dart` | **Application Entry Point**. Initializes the app theme and routing. |
| `lib/screens/` | Contains the UI for `UserHomeScreen`, `LoginScreen`, `ResultsScreen`, and `PaymentScreen`. |
| `lib/services/` | **Network Layer**. Contains the API service that communicates with the Shared Backend. |
| `lib/models/` | Data classes for `User`, `DiagnosticResult`, and `PackageTier`. |
| `assets/images/` | Branding assets and icons. |

---

## 🏗 System Architecture & Lifecycle

### 1. User Experience (UX) Design
The mobile app is optimized for outdoor use, with high-contrast buttons and a simplified "Scan" workflow.
- **Scanning**: Uses the native device camera to capture high-resolution photos.
- **Offline Readiness**: (Planned) Caching of previous results for use without internet.

### 2. Connection to the Ecosystem
The mobile app connects to the **Shared Backend** via REST. It never talks directly to the AI microservices, ensuring that security and authentication are handled centrally by the Node.js server.

---

## 🐳 Containerization & Production Readiness

### Production Strategy
- **Obfuscation**: Code is obfuscated during the build process to protect intellectual property.
- **Environment Flavors**: Uses `--dart-define` to switch between `dev` (localhost) and `prod` (cloud server) API URLs.

---

## 📈 Scalability
While the mobile app itself is a client, it is designed to scale to thousands of users by minimizing heavy processing on the device and offloading diagnostic logic to the scalable AI backend.

---
*Part of the TomatoCare Project Lifecycle Documentation*
