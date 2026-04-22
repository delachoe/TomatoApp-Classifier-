import joblib

def inspect():
    model_path = r'c:\Users\DELL\Documents\new build\decision_tree_classifier.pkl'
    try:
        model = joblib.load(model_path)
            
        print("--- Model Information ---")
        print("Type:", type(model))
        
        if hasattr(model, 'n_features_in_'):
            print("Number of input features expected:", model.n_features_in_)
        
        if hasattr(model, 'classes_'):
            print("Classes:", model.classes_)
            
        if hasattr(model, 'feature_names_in_'):
            print("Feature Names:", model.feature_names_in_)
            
    except Exception as e:
        print("Error inspecting model:", str(e))

if __name__ == '__main__':
    inspect()
