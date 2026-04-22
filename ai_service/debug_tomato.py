import os
import numpy as np
import tensorflow as tf
from PIL import Image
from tensorflow.keras.applications.mobilenet_v2 import MobileNetV2, preprocess_input, decode_predictions

# Target the latest failed image
IMG_PATH = r"C:\Users\DELL\Documents\new build\server\uploads\leaf-1775834408023-189761296.jpg"

if not os.path.exists(IMG_PATH):
    print(f"File not found: {IMG_PATH}")
    exit()

print(f"Analyzing: {IMG_PATH}")

# Load model
model = MobileNetV2(weights='imagenet')

# Preprocess
img = Image.open(IMG_PATH).convert("RGB").resize((224, 224))
img_array = np.array(img)
img_array = np.expand_dims(img_array, axis=0)
img_preprocessed = preprocess_input(img_array)

# Predict
preds = model.predict(img_preprocessed)
decoded = decode_predictions(preds, top=20)[0]

print("\n--- TOP 20 PREDICTIONS ---")
for i, (id, label, prob) in enumerate(decoded):
    print(f"{i+1}. {label}: {prob:.4f}")

# Check for keywords
tomato_keywords = ['tomato', 'cherry_tomato', 'bell_pepper', 'vegetable', 'fruit', 'pizza', 'salsa']
found = [label for _, label, _ in decoded if any(kw in label.lower() for kw in tomato_keywords)]
print(f"\nMatching keywords found in Top 20: {found}")
