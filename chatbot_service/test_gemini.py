import google.generativeai as genai
import traceback

GEMINI_KEY = "AIzaSyBiPfPUamhXfZpy3qtvD3ctnWT004OJhX4"
genai.configure(api_key=GEMINI_KEY)

print("Starting Gemini API Test...")
try:
    # Test model listing
    print("Available models:")
    for m in genai.list_models():
        if 'generateContent' in m.supported_generation_methods:
            print(f"- {m.name}")

    # Test generation
    print("\nTesting content generation with gemini-1.5-flash...")
    model = genai.GenerativeModel('gemini-1.5-flash')
    response = model.generate_content("Say hello")
    print(f"Response: {response.text}")
    print("\nTest SUCCESSFUL")
except Exception as e:
    print("\nTest FAILED")
    traceback.print_exc()
