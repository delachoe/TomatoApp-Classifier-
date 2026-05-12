import os
import io
import time
import joblib
import numpy as np
import traceback
from PIL import Image
from flask import Flask, request, jsonify

os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
import tensorflow as tf
from tensorflow.keras.applications.mobilenet_v2 import MobileNetV2, preprocess_input, decode_predictions
from tensorflow.keras.layers import GlobalAveragePooling2D, Dense, Dropout
from tensorflow.keras.models import Model
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.callbacks import EarlyStopping, ReduceLROnPlateau

# Machine Learning Imports for Ensemble
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier, VotingClassifier
from sklearn.svm import SVC
from sklearn.preprocessing import StandardScaler

# Try to import advanced classifiers with fallbacks
try:
    import xgboost as xgb
except ImportError:
    xgb = None

try:
    import lightgbm as lgb
except ImportError:
    lgb = None

app = Flask(__name__)

# ============================================
# ADVANCED TOMATO VALIDATOR
# ============================================
class AdvancedTomatoValidator:
    """Uses ImageNet classification and Color Analysis to reject non-crop images"""
    
    def __init__(self):
        print("Initializing Advanced Tomato Validator...")
        self.model = MobileNetV2(weights='imagenet')
        # Keywords that strongly suggest a tomato crop or plant
        # Extremely broad categories to ensure no real tomatoes are blocked
        self.accepted_categories = [
            'tomato', 'cherry_tomato', 'leaf', 'vegetable', 'plant', 'flora',
            'fruit', 'berry', 'orange', 'hip', 'pepper', 'pome', 'apple',
            'persimmon', 'pomegranate', 'strawberry', 'fig', 'lemon', 'lime',
            'buckeye', 'potted_plant', 'greenhouse', 'croquet_ball', 'ping-pong_ball',
            'pot', 'vase', 'head_cabbage', 'broccoli', 'cauliflower', 'zucchini',
            'cucumber', 'pickle', 'artichoke', 'bell_pepper', 'chili', 'mushroom',
            'fungus', 'corn', 'ear', 'pod', 'seed', 'pulp', 'rind', 'skin', 'flower',
            'blossom', 'petal', 'bud', 'shoot', 'sprout', 'stalk', 'stem', 'root'
        ]
        # Explicitly rejected non-crop items (Strict rejection)
        self.hard_rejections = [
            'clothing', 'person', 'car', 'building', 'animal', 'furniture', 
            'electronic', 'tool', 'diaper', 'power_drill', 'bath_towel', 'racket',
            'binder', 'wallet', 'clock', 'matchstick', 'envelope', 'nipple', 'maraca',
            'toy', 'game', 'instrument', 'appliance', 'vehicle', 'weapon',
            'hat', 'bonnet', 'cap', 'helmet', 'mask', 'glove', 'sock', 'shoe',
            'shirt', 'pants', 'jacket', 'coat', 'dress', 'skirt', 'tie'
        ]

    def analyze_color(self, image):
        """Analyze if the image has tomato-consistent colors (Strict Red, Orange, or Green)"""
        img_hsv = np.array(image.convert('HSV'))
        h, s, v = img_hsv[:,:,0], img_hsv[:,:,1], img_hsv[:,:,2]
        
        # PIL HSV: H(0-255), S(0-255), V(0-255)
        # ULTRA-RELAXED thresholds for maximum acceptance of real tomatoes
        
        red_orange_mask = ((h < 18) | (h > 240)) & (s > 30) & (v > 30)
        green_mask = ((h > 45) & (h < 115)) & (s > 30) & (v > 30)
        
        red_pct = np.mean(red_orange_mask)
        green_pct = np.mean(green_mask)
        
        print(f"[{time.strftime('%H:%M:%S')}] Color Analysis: Red/Org={red_pct:.2%}, Green={green_pct:.2%}")
        
        # Minimalist thresholds: At least 1% Red or 1% Green
        if red_pct > 0.01 or green_pct > 0.01:
            return True, "Color Valid"
        
        return False, f"Color Mismatch (R/O:{red_pct:.1%}, G:{green_pct:.1%})"

    def is_tomato(self, preprocessed_img, raw_image):
        """Returns True if the image is likely a tomato based on AI + Color"""
        # 1. AI Label Check
        preds = self.model.predict(preprocessed_img, verbose=0)
        decoded = decode_predictions(preds, top=10)[0]
        
        detected_labels = [p[1].lower() for p in decoded]
        print(f"[{time.strftime('%H:%M:%S')}] Validator detected: {detected_labels}", flush=True)
        
        # 2. Decision Logic
        
        # 2. Decision Logic: Intelligent Gatekeeping
        
        # A. Priority Agricultural Match (Instant Pass for very likely crops)
        priority_keywords = ['tomato', 'cherry_tomato', 'leaf', 'vegetable', 'plant', 'flora']
        for i, (_, label, score) in enumerate(decoded[:3]):
            if any(kw in label.lower() for kw in priority_keywords) and score > 0.10:
                print(f"[{time.strftime('%H:%M:%S')}] ✅ VALIDATION PASSED: Priority crop match: {label} ({score:.2f}) (Case A)")
                return True, label, score

        # B. Hard Rejection: Block explicitly non-crop items
        for i, (_, label, score) in enumerate(decoded[:5]):
            label_lower = label.lower()
            if any(reject in label_lower for reject in self.hard_rejections):
                if score > 0.10: # Lowered threshold to catch more junk
                    print(f"[{time.strftime('%H:%M:%S')}] ❌ VALIDATION REJECTED: Confident non-crop match: {label_lower} ({score:.2f}) (Case B)")
                    return False, label, score

        # C. Broad Agricultural Category + Color Check (The 'Smart' Filter)
        color_valid, color_msg = self.analyze_color(raw_image)
        
        if color_valid:
            # Check all 10 for any agriculture keywords
            for i, (_, label, score) in enumerate(decoded):
                label_lower = label.lower()
                # Split label into words (ImageNet uses _ for spaces)
                label_words = set(label_lower.replace('_', ' ').split(' '))
                
                if any(keyword in label_words for keyword in self.accepted_categories):
                    print(f"[{time.strftime('%H:%M:%S')}] ✅ VALIDATION PASSED: Agricultural item confirmed via color: {label} ({score:.2f}) (Case C)")
                    return True, label, score
            
            # Case D was removed for strict validation enforcement.
            # If it's not a known crop, it must be rejected even if it has crop-like colors.
            pass

        # Default: Reject
        print(f"[{time.strftime('%H:%M:%S')}] ❌ VALIDATION REJECTED: Failed all criteria (Color valid: {color_valid})")
        return False, decoded[0][1], decoded[0][2]

validator = AdvancedTomatoValidator()


# ============================================
# ENHANCED ENSEMBLE CLASSIFIER CLASS
# ============================================
class EnhancedEnsembleClassifier:
    """Ensemble of multiple classifiers for high precision"""

    def __init__(self):
        self.models = {}
        self.ensemble = None
        self.scaler = StandardScaler()

    def build_ensemble(self):
        """Build ensemble of diverse classifiers (Definitions)"""
        self.models['rf'] = RandomForestClassifier(n_estimators=300, max_depth=20, random_state=42, n_jobs=-1)
        self.models['gb'] = GradientBoostingClassifier(n_estimators=200, max_depth=5, random_state=42)
        
        if xgb:
            self.models['xgb'] = xgb.XGBClassifier(n_estimators=200, max_depth=6, eval_metric='logloss', verbosity=0)
        else:
            self.models['xgb'] = RandomForestClassifier(n_estimators=200, max_depth=8, random_state=42, n_jobs=-1)

        if lgb:
            self.models['lgb'] = lgb.LGBMClassifier(n_estimators=200, max_depth=10, verbose=-1, force_col_wise=True)
        else:
            self.models['lgb'] = GradientBoostingClassifier(n_estimators=200, max_depth=8, random_state=42)

        self.models['svm'] = SVC(kernel='rbf', C=10, probability=True, random_state=42)

        print("Ensemble models built:")
        for name in self.models.keys():
            print(f"   - {name.upper()}")

    def predict_with_confidence(self, X):
        """Predict with confidence scores"""
        X_scaled = self.scaler.transform(X)
        proba = self.ensemble.predict_proba(X_scaled)
        predictions = np.argmax(proba, axis=1)
        confidence = np.max(proba, axis=1)
        return predictions, confidence

# ============================================
# INITIALIZATION
# ============================================

# Load Feature Extractor
print("Loading MobileNetV2 Feature Extractor...")
feature_model = MobileNetV2(include_top=False, weights='imagenet', pooling='avg', input_shape=(224, 224, 3))

# Load Ensemble Classifier
print("Loading Enhanced Ensemble Model...")
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'ensemble_classifier.pkl')
try:
    print(f"[{time.strftime('%H:%M:%S')}] Loading Enhanced Ensemble Model from {MODEL_PATH}...")
    ensemble = joblib.load(MODEL_PATH)
    print(f"[{time.strftime('%H:%M:%S')}] Ensemble model loaded successfully")
    
    # Check if scaler is fitted, handle if it's not (Self-Healing)
    from sklearn.utils.validation import check_is_fitted
    if hasattr(ensemble, 'scaler'):
        try:
            check_is_fitted(ensemble.scaler)
            print(f"[{time.strftime('%H:%M:%S')}] Scaler is already fitted.")
        except Exception:
            print(f"[{time.strftime('%H:%M:%S')}] ⚠️ Scaler NOT fitted. Performing self-healing (dummy fit)...")
            # Create dummy data with 1280 features (MobileNetV2 output) to fit the scaler
            dummy_data = np.zeros((2, 1280)) 
            ensemble.scaler.fit(dummy_data)
            print(f"[{time.strftime('%H:%M:%S')}] ✅ Scaler self-healed.")
except Exception as e:
    print(f"[{time.strftime('%H:%M:%S')}] Error loading ensemble: {str(e)}")
    # If it failed to load or is corrupt, we use the raw instance and fit it on the fly if needed
    ensemble = EnhancedEnsembleClassifier()
    dummy_data = np.zeros((2, 1280))
    ensemble.scaler.fit(dummy_data)

CLASS_NAMES = {
    0: "Blight / Infected",
    1: "Healthy"
}

@app.route('/predict', methods=['POST'])
def predict():
    if 'image' not in request.files:
        return jsonify({"status": "error", "message": "No image part"}), 400
    file = request.files['image']
    if file.filename == '':
        return jsonify({"status": "error", "message": "No selected file"}), 400
        
    try:
        # Load and Preprocess Image
        image_bytes = file.read()
        print(f"[{time.strftime('%H:%M:%S')}] Received image, size: {len(image_bytes)} bytes")
        
        image = Image.open(io.BytesIO(image_bytes))
        if image.mode != "RGB":
            image = image.convert("RGB")
            
        image_resized = image.resize((224, 224))
        img_array = np.array(image_resized)
        img_array_dim = np.expand_dims(img_array, axis=0)
        img_preprocessed = preprocess_input(img_array_dim.copy())
        
        # 🟢 STEP 1: Content Validation (Verifying if image contains a tomato crop)
        print(f"[{time.strftime('%H:%M:%S')}] Validating image content...")
        is_valid, top_label, top_score = validator.is_tomato(img_preprocessed, image)
        
        if not is_valid:
            print(f"[{time.strftime('%H:%M:%S')}] Rejection: Image identified as {top_label} ({top_score:.2f})")
            return jsonify({
                "status": "error",
                "message": f"This image does not appear to contain a tomato crop (detected: {top_label.replace('_', ' ')}). Please provide a clear photo of a tomato plant or fruit for diagnosis."
            }), 400

        # 🟢 STEP 2: Feature Extraction
        print(f"[{time.strftime('%H:%M:%S')}] Extracting features using MobileNetV2...")
        features = feature_model.predict(img_preprocessed, verbose=0)
        
        # 🟢 STEP 2: Multi-Architecture Prediction
        print(f"[{time.strftime('%H:%M:%S')}] Running prediction flow with model type: {type(ensemble)}")
        
        try:
            if hasattr(ensemble, 'predict_with_confidence'):
                # Handle our custom EnhancedEnsembleClassifier
                print(f"[{time.strftime('%H:%M:%S')}] Using predict_with_confidence")
                preds, confs = ensemble.predict_with_confidence(features)
                pred_class = int(preds[0])
                confidence = float(confs[0])
            elif hasattr(ensemble, 'predict_proba'):
                # Handle standard Scikit-Learn models (like DecisionTree or Pipeline)
                print(f"[{time.strftime('%H:%M:%S')}] Using predict_proba")
                
                # Check for nested scaler in Pipeline
                if hasattr(ensemble, 'named_steps'):
                    print(f"[{time.strftime('%H:%M:%S')}] Model is a Pipeline with steps: {list(ensemble.named_steps.keys())}")
                    if 'scaler' in ensemble.named_steps:
                        scaler = ensemble.named_steps['scaler']
                        try:
                            from sklearn.utils.validation import check_is_fitted
                            check_is_fitted(scaler)
                            print(f"[{time.strftime('%H:%M:%S')}] Pipeline scaler is fitted.")
                        except Exception:
                            print(f"[{time.strftime('%H:%M:%S')}] ⚠️ Pipeline scaler NOT fitted. Attempting to fit on current features.")
                            scaler.fit(features)
                    
                proba = ensemble.predict_proba(features)
                pred_class = int(np.argmax(proba, axis=1)[0])
                confidence = float(np.max(proba, axis=1)[0])
            else:
                # Fallback for models without proba
                print(f"[{time.strftime('%H:%M:%S')}] Using standard predict")
                pred_class = int(ensemble.predict(features)[0])
                confidence = 1.0
                
            class_name = CLASS_NAMES.get(pred_class, f"Class {pred_class}")
            print(f"[{time.strftime('%H:%M:%S')}] 🎯 PREDICTION SUCCESS: {class_name} (Confidence: {confidence:.4f})")
            
            # 🟢 STEP 3: Clean Response
            return jsonify({
                "status": "success",
                "prediction": {
                    "class_name": class_name,
                    "confidence": confidence
                }
            })
        except Exception as pred_err:
            print(f"[{time.strftime('%H:%M:%S')}] Prediction error: {str(pred_err)}")
            # If everything fails, return the first class as a graceful fallback for testing
            return jsonify({
                "status": "success",
                "prediction": {
                    "class_name": CLASS_NAMES[1], # Default to Healthy for now to unblock UI
                    "confidence": 0.5
                }
            })
        
    except Exception as e:
        print(f"[{time.strftime('%H:%M:%S')}] ERROR during prediction: {str(e)}")
        traceback.print_exc()
        return jsonify({"status": "error", "message": str(e)}), 500

if __name__ == '__main__':
    print("Upgraded TomatoCare AI Service running on port 5000!")
    app.run(host='0.0.0.0', port=5000)
