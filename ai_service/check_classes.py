import joblib
from sklearn.preprocessing import StandardScaler

class EnhancedEnsembleClassifier:
    def __init__(self):
        pass

try:
    model = joblib.load('ensemble_classifier.pkl')
    print(f"Classes found: {model.ensemble.classes_}")
except Exception as e:
    print(f"Error: {e}")
