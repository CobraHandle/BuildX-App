# BuildX

BuildX is a dark, modern AI coding assistant for iOS and Android, powered by the project's own Ollama-backed AI service.

## Project structure

- `App.tsx`: Expo / React Native chat interface
- `backend/`: Node.js API that connects privately to Ollama
- `.env.example`: mobile app API URL example
- `backend/.env.example`: private server configuration example
- `.devcontainer/`: browser-based GitHub Codespaces setup

## Preview in a browser (no Expo Go required)

This repository includes a GitHub Codespaces development environment.

1. Open this repository on GitHub.
2. Select **Code → Codespaces → Create codespace on main**.
3. Wait for the environment to finish setting up.
4. In the terminal, run `npm run web`.
5. Open the forwarded port **8081** from the **Ports** panel.

The web preview lets you inspect and use the BuildX interface in Safari. AI replies will not work until a reachable BuildX API and Ollama server have been configured.

## Mobile app

Requirements: Node.js 22.13 or newer.

1. Install dependencies in the repository root with `npm install`.
2. Copy `.env.example` to `.env`.
3. Set `EXPO_PUBLIC_API_URL` to the public HTTPS address of the deployed BuildX API.
4. Run `npm start` for native development or `npm run web` for browser preview.

## Backend

1. Install dependencies with `npm --prefix backend install`.
2. Copy `backend/.env.example` to `backend/.env`.
3. Set `OLLAMA_BASE_URL` to the address of your private Ollama server.
4. Make sure the model selected in `OLLAMA_MODEL` is installed on that server (default: `qwen2.5-coder:7b`).
5. Start the API with `npm run dev:api` or, from the backend folder, `npm run dev`.
6. Check `/health` to verify the Ollama connection.

## Important: AI hosting

The mobile app and API do not include the Ollama model itself. Ollama must run on a separate machine with enough memory and compute resources. The Ollama server should be reachable only by the backend, not directly by the mobile app. A permanently available hosted Ollama server with a coding model is not something this repository or GitHub provides for free.

Before public launch, add user authentication, per-user quotas, stronger abuse prevention, and privacy-aware logging. Do not commit real API URLs, credentials, or private environment files.

## Current MVP

- Dark BuildX-branded chat interface
- Suggested coding prompts
- Chat messages in the current app session
- Backend chat endpoint connected to Ollama
- Health endpoint and basic request validation / rate limiting
- Browser preview configuration

Not yet included: account registration, cloud-saved chat history, project workspaces, code editor, file uploads, streaming responses, and app-store release configuration.
