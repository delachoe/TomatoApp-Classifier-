import joblib
import numpy as np

MODEL_PATH = r'c:\Users\DELL\Documents\new build\ensemble_classifier (1).pkl'

try:
    print(f"Loading {MODEL_PATH}...")
    model = joblib.load(MODEL_PATH)
    print(f"Model type: {type(model)}")
    
    if hasattr(model, 'classes_'):
        print(f"Classes: {model.classes_}")
    
    # Try a mock prediction if we can guess the shape
    # Current model expects 1280 features from MobileNetV2
    mock_features = np.random.rand(1, 1280)
    try:
        pred = model.predict(mock_features)
        print(f"Mock prediction successful! Result: {pred}")
    except Exception as e:
        print(f"Mock prediction failed: {e}")
        
    # Check if it has internal components (if it's a voting classifier or similar)
    if hasattr(model, 'estimators_'):
         print(f"Number of estimators: {len(model.estimators_)}")

except Exception as e:
    print(f"Error inspecting model: {e}")
