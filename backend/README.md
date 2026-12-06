# BuildX API

Private server-side API for the BuildX mobile application. It forwards chat requests to an Ollama server.

## Requirements

- Node.js 22.13 or newer
- A reachable Ollama server
- The configured model downloaded on that Ollama server

## Local setup

1. Install dependencies with npm install.
2. Copy .env.example to .env.
3. Set OLLAMA_BASE_URL to the private address of your Ollama server.
4. Confirm OLLAMA_MODEL matches a model installed on that server. The default is qwen2.5-coder:7b.
5. Start the API with npm run dev.
6. Open /health to confirm the API can reach Ollama.

## API

- GET / returns the API status.
- GET /health checks the Ollama connection.
- POST /api/chat accepts { "messages": [{ "role": "user", "content": "..." }] } and returns { "message": "..." }.

The API validates input, limits request frequency, applies security headers, and keeps the Ollama URL on the server.

## Hosting note

This API does not host Ollama or download the model. The machine running Ollama must remain available and have enough memory and processing capacity for the selected model. A free app host does not imply free GPU/CPU model hosting. Do not expose an unauthenticated Ollama port directly to the public internet.

Before public launch, add user authentication, per-user quotas, request logging with privacy controls, and stronger abuse prevention.