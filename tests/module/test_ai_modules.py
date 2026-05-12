import os
import sys
sys.path.append(os.getcwd())
import pytest

from ai_service.app import AdvancedTomatoValidator, EnhancedEnsembleClassifier
from PIL import Image
import io
import numpy as np

@pytest.fixture
def validator():
    return AdvancedTomatoValidator()

@pytest.fixture
def ensemble():
    e = EnhancedEnsembleClassifier()
    e.build_ensemble()
    # Fit with dummy data
    dummy_data = np.zeros((2, 1280))
    e.scaler.fit(dummy_data)
    return e

def test_validator_color_analysis_red(validator):
    # Create a red image
    img = Image.new('RGB', (100, 100), color='red')
    is_valid, msg = validator.analyze_color(img)
    assert is_valid == True
    assert "Color Valid" in msg

def test_validator_color_analysis_blue(validator):
    # Create a blue image
    img = Image.new('RGB', (100, 100), color='blue')
    is_valid, msg = validator.analyze_color(img)
    assert is_valid == False
    assert "Color Mismatch" in msg

def test_ensemble_prediction_shape(ensemble):
    dummy_features = np.zeros((1, 1280))
    # We need to mock the voting classifier's internal models or just the predict_proba
    from unittest.mock import MagicMock
    ensemble.ensemble = MagicMock()
    ensemble.ensemble.predict_proba.return_value = np.array([[0.1, 0.9]])
    
    preds, confs = ensemble.predict_with_confidence(dummy_features)
    assert len(preds) == 1
    assert preds[0] == 1
    assert confs[0] == 0.9
