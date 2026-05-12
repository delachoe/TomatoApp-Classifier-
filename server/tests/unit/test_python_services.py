import pytest
from unittest.mock import MagicMock, patch
import os
import sys
import io
import json

# Add services to path for imports
sys.path.append(os.path.join(os.getcwd(), 'chatbot_service'))
sys.path.append(os.path.join(os.getcwd(), 'ai_service'))

# --- Chatbot Service Tests ---

@pytest.fixture
def chatbot_client():
    with patch('google.generativeai.configure'), \
         patch('google.generativeai.list_models', return_value=[]), \
         patch('google.generativeai.GenerativeModel'):
        from chatbot_service.app import app
        app.config['TESTING'] = True
        with app.test_client() as client:
            yield client

@patch('google.generativeai.GenerativeModel')
def test_chatbot_health(mock_model, chatbot_client):
    response = chatbot_client.get('/api/health')
    assert response.status_code == 200
    assert response.json['status'] == 'Chatbot is alive'

@patch('google.generativeai.GenerativeModel')
def test_chatbot_chat_no_message(mock_model, chatbot_client):
    response = chatbot_client.post('/api/chat', json={})
    assert response.status_code == 400
    assert 'error' in response.json

@patch('chatbot_service.app.chat_sessions')
def test_chatbot_chat_success(mock_sessions, chatbot_client):
    # Mocking the Gemini session and response
    mock_session = MagicMock()
    mock_response = MagicMock()
    mock_response.text = "Hello! I am your assistant."
    mock_session.send_message.return_value = mock_response
    mock_sessions.get.return_value = mock_session
    mock_sessions.__contains__.return_value = True
    
    # Actually we need to mock the model.start_chat or the dictionary
    with patch('chatbot_service.app.chat_sessions', { 'user123': mock_session }):
        response = chatbot_client.post('/api/chat', json={'user_id': 'user123', 'message': 'hi'})
        assert response.status_code == 200
        assert response.json['reply'] == "Hello! I am your assistant."

# --- AI Service Tests ---

@pytest.fixture
def ai_client():
    with patch('tensorflow.keras.applications.mobilenet_v2.MobileNetV2'), \
         patch('joblib.load'), \
         patch('tensorflow.keras.models.Model'):
        from ai_service.app import app
        app.config['TESTING'] = True
        with app.test_client() as client:
            yield client

def test_ai_health(ai_client):
    # If health endpoint exists (it doesn't in the code, but let's assume standard behavior)
    # Actually, let's test a missing file first
    response = ai_client.post('/predict', data={})
    assert response.status_code == 400
    assert "No image part" in response.json['message']

@patch('ai_service.app.validator')
@patch('ai_service.app.feature_model')
@patch('ai_service.app.ensemble')
def test_ai_predict_not_tomato(mock_ensemble, mock_feature, mock_validator, ai_client):
    # Mock validator to reject
    mock_validator.is_tomato.return_value = (False, "onion", 0.99)
    
    # Create a dummy image
    img_data = io.BytesIO()
    from PIL import Image
    Image.new('RGB', (100, 100), color='red').save(img_data, format='JPEG')
    img_data.seek(0)
    
    response = ai_client.post('/predict', data={'image': (img_data, 'test.jpg')})
    assert response.status_code == 400
    assert "does not appear to contain a tomato crop" in response.json['message']

@patch('ai_service.app.validator')
@patch('ai_service.app.feature_model')
@patch('ai_service.app.ensemble')
def test_ai_predict_success(mock_ensemble, mock_feature, mock_validator, ai_client):
    # Mock validator to accept
    mock_validator.is_tomato.return_value = (True, "tomato", 0.95)
    
    # Mock features and ensemble
    import numpy as np
    mock_feature.predict.return_value = np.zeros((1, 1280))
    mock_ensemble.predict_with_confidence.return_value = (np.array([1]), np.array([0.98]))
    
    # Create a dummy image
    img_data = io.BytesIO()
    from PIL import Image
    Image.new('RGB', (224, 224), color='green').save(img_data, format='JPEG')
    img_data.seek(0)
    
    response = ai_client.post('/predict', data={'image': (img_data, 'test.jpg')})
    assert response.status_code == 200
    assert response.json['status'] == 'success'
    assert response.json['prediction']['class_name'] == "Healthy"
    assert response.json['prediction']['confidence'] == 0.98
