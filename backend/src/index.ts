import "dotenv/config";
import cors from "cors";
import express, { type Request, type Response, type NextFunction } from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { z } from "zod";

const app = express();
const port = Number(process.env.PORT || 3000);
const ollamaBaseUrl = (process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434").replace(/\/+$/, "");
const ollamaModel = process.env.OLLAMA_MODEL || "qwen2.5-coder:7b";
const ollamaTimeoutMs = Number(process.env.OLLAMA_TIMEOUT_MS || 120000);
const allowedOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

const chatSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string().trim().min(1).max(12000),
    })
  ).min(1).max(24),
});

type ChatMessage = z.infer<typeof chatSchema>["messages"][number];

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error("This origin is not allowed."));
  },
}));
app.use(express.json({ limit: "256kb" }));

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many requests. Please wait a moment and try again." },
});

app.get("/", (_req: Request, res: Response) => {
  res.json({ name: "BuildX API", status: "running" });
});

app.get("/health", async (_req: Request, res: Response) => {
  try {
    const response = await fetch(ollamaBaseUrl + "/api/tags", {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      res.status(503).json({ status: "degraded", ollama: "unavailable" });
      return;
    }
    res.json({ status: "ok", ollama: "connected", model: ollamaModel });
  } catch {
    res.status(503).json({
      status: "degraded",
      ollama: "unreachable",
      message: "The API is running, but it cannot reach the configured Ollama server.",
    });
  }
});

app.post("/api/chat", chatLimiter, async (req: Request, res: Response) => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Send between 1 and 24 valid chat messages. Each message must be under 12,000 characters." });
    return;
  }

  const messages: ChatMessage[] = parsed.data.messages;
  const ollamaMessages = [
    {
      role: "system",
      content:
        "You are BuildX, a helpful AI coding assistant. Help users understand, write, debug, and improve software. " +
        "Explain important assumptions, use readable code blocks when useful, and never claim code was tested unless it actually was. " +
        "When a request is ambiguous, ask a concise clarifying question. Be accurate, practical, and respectful.",
    },
    ...messages.slice(-20),
  ];

  try {
    const response = await fetch(ollamaBaseUrl + "/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: ollamaModel,
        messages: ollamaMessages,
        stream: false,
      }),
      signal: AbortSignal.timeout(ollamaTimeoutMs),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("Ollama returned HTTP", response.status, detail.slice(0, 500));
      res.status(502).json({
        error: "BuildX AI could not get a response from Ollama. Check the model name and Ollama server.",
      });
      return;
    }

    const data = (await response.json()) as {
      message?: { content?: string };
    };
    const message = data.message?.content?.trim();

    if (!message) {
      res.status(502).json({ error: "Ollama returned an empty response." });
      return;
    }

    res.json({ message, model: ollamaModel });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    console.error("Ollama request failed:", error);
    res.status(502).json({
      error: timedOut
        ? "BuildX AI took too long to respond. Please try again."
        : "BuildX API cannot reach Ollama. Verify OLLAMA_BASE_URL and that the model server is online.",
    });
  }
});

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof Error && error.message === "This origin is not allowed.") {
    res.status(403).json({ error: "This app origin is not allowed by the API." });
    return;
  }
  if (error instanceof SyntaxError) {
    res.status(400).json({ error: "The request body must contain valid JSON." });
    return;
  }
  console.error("Unhandled API error:", error);
  res.status(500).json({ error: "An unexpected server error occurred." });
});

app.listen(port, "0.0.0.0", () => {
  console.log("BuildX API listening on port " + port);
  console.log("Configured Ollama model: " + ollamaModel);
});