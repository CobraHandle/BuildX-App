# BuildX API

Private server-side API for the BuildX mobile application. It forwards chat requests to an Ollama server.

## Requirements

- Node.js 22.13 or newer, or Docker
- A reachable Ollama server
- The configured model downloaded on that Ollama server

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`.
3. Set `OLLAMA_BASE_URL` to the private address of your Ollama server.
4. Confirm `OLLAMA_MODEL` matches a model installed on that server. The default is `qwen2.5-coder:7b`.
5. Start the API with `npm run dev`.
6. Open `/health` to confirm the API can reach Ollama.

## Container build

Build the API image from this directory:

```sh
docker build -t buildx-api .
```

Run it with the environment variables from your deployment platform. Set `OLLAMA_BASE_URL` to a private network address reachable by the API container. Do not publish the Ollama port.

## API

- `GET /` returns the API status.
- `GET /health` checks the Ollama connection.
- `POST /api/chat` accepts `{ "messages": [{ "role": "user", "content": "..." }] }` and returns `{ "message": "..." }`.

The API validates input, limits request frequency, applies security headers, and keeps the Ollama URL on the server.

## Hosting and launch limitations

This API container does not include Ollama or the model weights. The machine running Ollama must remain available and have enough memory and processing capacity for the selected model. A free static website host cannot run this API or Ollama.

Do not expose an unauthenticated Ollama port or an unauthenticated public chat API to the internet. Before public launch, add real user authentication, per-user quotas, privacy-aware request logging, and stronger abuse prevention. The current rate limit is per server process and is not a substitute for authentication.

The GitHub Pages web preview is a separate static frontend. Its API URL must be configured at build time using `EXPO_PUBLIC_API_URL`, and the API's `CORS_ORIGINS` must include the published site origin.
