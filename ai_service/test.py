import os
import joblib
import numpy as np
from PIL import Image

os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
from tensorflow.keras.applications.mobilenet_v2 import MobileNetV2, preprocess_input

print("Loading models...")
tree_model = joblib.load(r'c:\Users\DELL\Documents\new build\decision_tree_classifier.pkl')
feature_model = MobileNetV2(include_top=False, weights='imagenet', pooling='avg', input_shape=(224, 224, 3))

test_images = [
    r"c:\Users\DELL\Documents\new build\server\uploads\leaf-1774864008740-145878399.jpg",
    r"c:\Users\DELL\Documents\new build\server\uploads\leaf-1774864186451-674834636.jpg",
    r"c:\Users\DELL\Documents\new build\server\uploads\leaf-1774864216812-201619175.jpg",
    r"c:\Users\DELL\Documents\new build\server\uploads\leaf-1774864233514-740246074.png"
]

for img_path in test_images:
    print(f"\nTesting: {os.path.basename(img_path)}")
    img = Image.open(img_path).convert("RGB").resize((224, 224))
    img_array = np.array(img, dtype=np.float32)
    img_array = np.expand_dims(img_array, axis=0)
    
    # Method 1: Keras prep (-1 to 1)
    img_keras = preprocess_input(img_array.copy())
    feat_keras = feature_model.predict(img_keras, verbose=0)
    pred_keras = tree_model.predict(feat_keras)[0]
    prob_keras = tree_model.predict_proba(feat_keras)[0] if hasattr(tree_model, 'predict_proba') else None
    print(f"  Method 1 (keras_prep): Class {pred_keras}, Probs: {prob_keras}")
    
    # Method 2: Scale 0 to 1
    img_div = img_array.copy() / 255.0
    feat_div = feature_model.predict(img_div, verbose=0)
    pred_div = tree_model.predict(feat_div)[0]
    prob_div = tree_model.predict_proba(feat_div)[0] if hasattr(tree_model, 'predict_proba') else None
    print(f"  Method 2 (div 255)   : Class {pred_div}, Probs: {prob_div}")
    
    # Method 3: No scaling
    feat_raw = feature_model.predict(img_array, verbose=0)
    pred_raw = tree_model.predict(feat_raw)[0]
    prob_raw = tree_model.predict_proba(feat_raw)[0] if hasattr(tree_model, 'predict_proba') else None
    print(f"  Method 3 (raw 0-255) : Class {pred_raw}, Probs: {prob_raw}")
