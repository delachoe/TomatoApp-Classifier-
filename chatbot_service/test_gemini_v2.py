import google.generativeai as genai
import traceback
import sys

GEMINI_KEY = "AIzaSyBiPfPUamhXfZpy3qtvD3ctnWT004OJhX4"
genai.configure(api_key=GEMINI_KEY)

def test_model(model_name):
    print(f"\n>>> Testing model: {model_name}")
    try:
        model = genai.GenerativeModel(model_name)
        response = model.generate_content("Hello, respond with ONE word: SUCCESS")
        print(f"Response: {response.text}")
        return True
    except Exception as e:
        print(f"FAILED with error: {type(e).__name__}: {str(e)}")
        return False

print("Starting Deep Gemini Diagnostic...")
models_to_try = [
    "gemini-2.0-flash",
    "gemini-1.5-flash",
    "gemini-pro",
    "models/gemini-2.0-flash",
    "models/gemini-1.5-flash",
    "models/gemini-pro"
]

results = {}
for m in models_to_try:
    results[m] = test_model(m)

print("\n" + "="*30)
print("DIAGNOSTIC SUMMARY:")
for m, success in results.items():
    status = "WORKS" if success else "FAILED"
    print(f"{m}: {status}")
print("="*30)
