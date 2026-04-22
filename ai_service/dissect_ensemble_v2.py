import os
import sys
import pickle

# A simple mock to bypass missing xgboost/lightgbm
class MockModule:
    def __getattr__(self, name):
        return None

sys.modules['xgboost'] = MockModule()
sys.modules['lightgbm'] = MockModule()

# Add the directory to sys.path so it can find the EnhancedEnsembleClassifier class if needed
sys.path.append(r'c:\Users\DELL\Documents\new build\ai_service')

# We'll use a trick to load the pickle even if the class is different
import joblib

MODEL_PATH = r'c:\Users\DELL\Documents\new build\ai_service\ensemble_classifier.pkl'

def dissect():
    if not os.path.exists(MODEL_PATH):
        print(f"Model not found at {MODEL_PATH}")
        return

    try:
        print(f"Loading model from {MODEL_PATH}...")
        # Load with joblib but catch the class error if it exists
        try:
            ensemble = joblib.load(MODEL_PATH)
        except Exception as e:
            print(f"Standard load failed: {e}. Trying direct pickle...")
            with open(MODEL_PATH, 'rb') as f:
                ensemble = pickle.load(f)
        
        print("\n--- Object Type ---")
        print(type(ensemble))
        
        print("\n--- Object Attributes ---")
        for attr in dir(ensemble):
            if not attr.startswith('__'):
                try:
                    val = getattr(ensemble, attr)
                    if not callable(val):
                        print(f"{attr}: {type(val)}")
                    else:
                        print(f"{attr}() [Method]")
                except:
                    print(f"{attr}: [Error accessing]")
        
        # Search for classification names or keywords
        print("\n--- Searching for strings in object ---")
        def search_strings(obj, seen=None):
            if seen is None: seen = set()
            obj_id = id(obj)
            if obj_id in seen: return
            seen.add(obj_id)
            
            if isinstance(obj, str):
                if 'tomato' in obj.lower() or 'not' in obj.lower():
                    print(f"Found string: {obj}")
            elif isinstance(obj, dict):
                for k, v in obj.items():
                    search_strings(k, seen)
                    search_strings(v, seen)
            elif isinstance(obj, (list, tuple, set)):
                for item in obj:
                    search_strings(item, seen)
            elif hasattr(obj, '__dict__'):
                search_strings(obj.__dict__, seen)

        search_strings(ensemble)

    except Exception as e:
        print(f"Error dissecting model: {e}")

if __name__ == '__main__':
    dissect()
