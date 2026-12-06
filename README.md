# BuildX

BuildX is a dark, modern AI coding assistant for iOS and Android, powered by the project's own Ollama-backed AI service.

## Project structure

- App.tsx: Expo / React Native mobile chat interface
- backend/: Node.js API that securely connects to Ollama
- .env.example: mobile app public API URL example
- backend/.env.example: private server configuration example

## Mobile app

Requirements: Node.js 22.13 or newer.

1. Install dependencies in the repository root with npm install.
2. Copy .env.example to .env.
3. Set EXPO_PUBLIC_API_URL to the public HTTPS address of the deployed BuildX API.
4. Start Expo with npx expo start.
5. Open the project in Expo Go to preview it on a device.

## Backend

1. Open the backend directory.
2. Install dependencies with npm install.
3. Copy backend/.env.example to backend/.env.
4. Set OLLAMA_BASE_URL to the address of your Ollama server.
5. Make sure qwen2.5-coder:7b (or the model selected in OLLAMA_MODEL) is installed on that server.
6. Start the API with npm run dev.
7. Check /health to verify the Ollama connection.

## Important: AI hosting

The mobile app and API do not include the Ollama model itself. Ollama must run on a separate machine with sufficient resources. The Ollama server should be reachable only by the backend, not directly by the mobile app. A permanently available hosted Ollama server with a coding model is not something this repository or GitHub provides for free.

## Current MVP

- Dark BuildX-branded chat interface
- Suggested coding prompts
- Chat messages in the current app session
- Backend chat endpoint connected to Ollama
- Health endpoint and basic request validation / rate limiting

Not yet included: account registration, cloud-saved chat history, project workspaces, code editor, file uploads, streaming responses, and app-store release configuration.