import os
import traceback
from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai

from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__)
CORS(app)

# Configure Gemini
# 🟢 CHANGE: Use environment variable instead of hardcoded key
GEMINI_KEY = os.environ.get("GEMINI_API_KEY")

if not GEMINI_KEY:
    print("ERROR: GEMINI_API_KEY environment variable is not set!")
    print("Please set it in your environment or a .env file.")
else:
    # 🟢 FIX: Ensure no accidental quotes or spaces
    GEMINI_KEY = GEMINI_KEY.strip().strip('"')
    genai.configure(api_key=GEMINI_KEY)

# Initialize the model with a system instruction
generation_config = {
  "temperature": 0.7,
  "top_p": 0.95,
  "top_k": 40,
  "max_output_tokens": 1024,
  "response_mime_type": "text/plain",
}

# List available models to terminal for debugging
print("--- Available Google Models ---")
for m in genai.list_models():
    if 'generateContent' in m.supported_generation_methods:
        print(f"Model: {m.name}")
print("-------------------------------")

model = genai.GenerativeModel(
    model_name="models/gemini-flash-latest",
    generation_config=generation_config,
    system_instruction="You are 'TomatoCare Virtual Assistant', a highly knowledgeable Virtual Agricultural Assistant for the TomatoCare application. Your expertise is strictly in tomato plants, diseases, gardening, and crop management. \n\nGuidelines:\n1. Be polite, professional, and helpful.\n2. If a user asks about tomato diseases (like early blight), provide generic actionable remedies.\n3. If a user asks something completely unrelated to plants or gardening (e.g., about movies or politics), politely redirect them back to tomato care topics.\n4. Keep responses concise but informative."
)

chat_sessions = {}

@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.json
    user_id = data.get('user_id', 'anonymous')
    message = data.get('message')

    print(f"📩 Chat request from user {user_id}: {message}")

    if not message:
        return jsonify({"error": "No message provided"}), 400

    try:
        # Simple session management
        if user_id not in chat_sessions:
            chat_sessions[user_id] = model.start_chat(history=[])
        
        chat_session = chat_sessions[user_id]
        response = chat_session.send_message(message)
        
        return jsonify({
            "status": "success",
            "reply": response.text
        })
    except Exception as e:
        print("!!! Chat Error Traceback (Caught in except block) !!!", flush=True)
        traceback.print_exc()
        return jsonify({
            "status": "error",
            "message": "The Assistant is currently resting. Please try again later."
        }), 500

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "Chatbot is alive"})

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    print(f"Botanist Assistant running at http://0.0.0.0:{port}")
    app.run(host='0.0.0.0', port=port)
