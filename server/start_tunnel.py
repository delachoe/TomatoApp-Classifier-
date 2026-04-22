import os
from pyngrok import ngrok

# Set your authtoken (get from https://dashboard.ngrok.com/auth)
authtoken = "3BUIdTnSUbZg2PL6TcWLrTqkT10_4mRFaSMv72QVbDZi55XFJ"
ngrok.set_auth_token(authtoken)

# Kill existing tunnels
ngrok.kill()

# Create tunnel on port 3000 (Your Node.js Backend)
# This is where the EcoCash /api/payments/webhook lives
public_url = ngrok.connect(3000)

print(f"\n\x1b[32m✅ ngrok tunnel established!\x1b[0m")
print(f"\x1b[36m🔗 Public URL:\x1b[0m {public_url}")
print(f"\x1b[36m🚀 EcoCash Callback URL:\x1b[0m {public_url}/api/payments/webhook")
print("\nKeep this terminal open while testing payments.")
