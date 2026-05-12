# 🧠 TomatoCare AI Service

The AI Service is the core diagnostic engine of the TomatoCare ecosystem. It implements a sophisticated two-stage pipeline to identify tomato crops and diagnose their health with high precision.

## 🛠 Technology Stack
- **Language**: Python 3.9+
- **Framework**: Flask (Web Server)
- **Deep Learning**: TensorFlow & Keras (MobileNetV2)
- **Machine Learning**: Scikit-learn (RandomForest, SVM, GradientBoosting)
- **Image Processing**: Pillow (PIL) & NumPy

### Strengths
- **Accuracy**: Uses an ensemble of multiple models to reduce false positives.
- **Speed**: MobileNetV2 is optimized for fast feature extraction.
- **Explainability**: Decision-path logging (Cases A-D) allows for clear auditing of why an image was accepted or rejected.

### Weaknesses
- **Memory Footprint**: Loading multiple ML models (TensorFlow + Ensemble) requires significant RAM.
- **Single-Threaded**: Flask's development server is synchronous; production deployment requires Gunicorn.

---

## 📂 Directory Structure & File Explanations

| File | Description |
| :--- | :--- |
| `app.py` | **The Main Entry Point**. Contains the Flask API, the `AdvancedTomatoValidator` (Gatekeeper), and the `EnhancedEnsembleClassifier`. |
| `ensemble_classifier.pkl` | The serialized (saved) state of the trained ensemble model. |
| `test_ai_validator.py` | Automated testing script to verify the validator logic against various test cases. |
| `dissect_ensemble.py` | Utility to inspect the weights and inner workings of the ensemble model. |
| `debug_tomato.py` | Local script to test single image processing without running the full server. |

---

## 🏗 System Architecture & Lifecycle

### 1. The Validation Gate (The "Is it a Tomato?" Model)
Before running the expensive diagnostic model, the `AdvancedTomatoValidator` (powered by ImageNet) performs a high-speed check. 
- **Atomic Case**: Rejects non-crop items (clothing, tools) with high confidence.
- **Agriculture Check**: Scans for 40+ agricultural keywords (fruit, vegetable, orange, hip).
- **Color Analysis**: Analyzes the HSV spectrum for red/orange (5%) or green (8%) pixel density.

### 2. The Diagnosis Engine (The "Is it Healthy?" Model)
Once confirmed as a crop, the image features are extracted and fed into an **Ensemble Classifier**. This model combines predictions from:
- **Random Forest** (Diverse trees)
- **SVM** (Boundary optimization)
- **Gradient Boosting** (Error correction)

---

## 🐳 Containerization & Production Readiness

### Docker Integration (Planned)
To ensure this service runs identically in development and production:
```dockerfile
FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "app:app"]
```

### Production Features
- **Environment Variables**: Uses local `.env` for sensitivity settings.
- **Logging**: Comprehensive logging with timestamps and "Case" identifiers.
- **Scalability**: Designed as a stateless REST API, allowing it to be horizontally scaled behind a load balancer (e.g., in Kubernetes).

---

## 🔗 API Connections
- **Entry Point**: `POST /predict`
- **Input**: `multipart/form-data` (image file)
- **Output**: JSON containing `status`, `prediction`, and `confidence`.

---
*Part of the TomatoCare Project Lifecycle Documentation*
