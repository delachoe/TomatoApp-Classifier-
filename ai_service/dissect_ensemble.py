import joblib
import os
import sys

# Add the directory to sys.path so it can find the EnhancedEnsembleClassifier class if needed
sys.path.append(r'c:\Users\DELL\Documents\new build\ai_service')

from app import EnhancedEnsembleClassifier

MODEL_PATH = r'c:\Users\DELL\Documents\new build\ai_service\ensemble_classifier.pkl'

def dissect():
    if not os.path.exists(MODEL_PATH):
        print(f"Model not found at {MODEL_PATH}")
        return

    try:
        print(f"Loading model from {MODEL_PATH}...")
        ensemble = joblib.load(MODEL_PATH)
        
        print("\n--- Object Type ---")
        print(type(ensemble))
        
        print("\n--- Object Attributes ---")
        for attr in dir(ensemble):
            if not attr.startswith('__'):
                val = getattr(ensemble, attr)
                if not callable(val):
                    print(f"{attr}: {val}")
                else:
                    print(f"{attr}() [Method]")
        
        if hasattr(ensemble, 'models'):
            print("\n--- Component Models ---")
            for name, model in ensemble.models.items():
                print(f"{name}: {type(model)}")
                
        # Check for any strings that might be "not a tomato"
        print("\n--- Searching for 'tomato' in object attributes ---")
        for attr in dir(ensemble):
            try:
                val = str(getattr(ensemble, attr))
                if 'tomato' in val.lower():
                    print(f"Found in {attr}: {val}")
            except:
                pass

    except Exception as e:
        print(f"Error dissecting model: {e}")

if __name__ == '__main__':
    dissect()
