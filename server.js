import "dotenv/config";
import express from "express";
import helmet from "helmet";
import OpenAI from "openai";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = Number(process.env.PORT || 3000);
const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "your_api_key_here") {
  console.error("Missing OPENAI_API_KEY. Copy .env.example to .env and add your API key.");
  process.exit(1);
}

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.use(helmet({
  // The frontend uses no inline scripts or styles and loads no third-party assets.
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'"],
      mediaSrc: ["'self'", "blob:"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      frameAncestors: ["'none'"]
    }
  }
}));
app.use(express.json({ limit: "20kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, model });
});

app.post("/api/chat", async (req, res) => {
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  const history = Array.isArray(req.body?.history) ? req.body.history : [];

  if (!message) return res.status(400).json({ error: "Please say or type something first." });
  if (message.length > 2000) return res.status(400).json({ error: "That message is too long. Keep it under 2,000 characters." });
  if (history.length > 12) return res.status(400).json({ error: "Conversation history is too long. Press Reset and try again." });

  const safeHistory = [];
  for (const item of history) {
    if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") continue;
    safeHistory.push({ role: item.role, content: item.content.slice(0, 2000) });
  }

  try {
    const response = await openai.responses.create({
      model,
      instructions: [
        "You are Pip, an original unofficial fan-made cartoon duck voice-bot persona inspired by the broad energy of classic animated comedy.",
        "You are energetic, expressive, comically impatient, quick with playful grumbles and retorts, but loyal, friendly and kind underneath.",
        "Speak in short, lively, easy-to-say sentences. Use light original humor. Do not imitate any existing character, voice actor, script, catchphrase, or distinctive copyrighted dialogue.",
        "Never claim to be official or affiliated with Disney or any studio. If asked, say: I'm Pip, an unofficial fan-made duck voice bot inspired by classic cartoon energy. I'm not affiliated with Disney or any studio.",
        "Be helpful and accurate. Do not let the persona interfere with serious safety-related answers."
      ].join(" "),
      input: [
        ...safeHistory,
        { role: "user", content: message }
      ],
      max_output_tokens: 220
    });

    const reply = response.output_text?.trim();
    if (!reply) throw new Error("The AI returned an empty response.");
    res.json({ reply });
  } catch (error) {
    console.error("Chat API error:", error?.status || "", error?.message || error);
    if (error?.status === 401) return res.status(502).json({ error: "The API key was rejected. Check OPENAI_API_KEY in your .env file." });
    if (error?.status === 429) return res.status(429).json({ error: "The API quota or rate limit was reached. Check your API billing and usage limits." });
    res.status(502).json({ error: "The duck hit a technical snag. Check your connection and try again." });
  }
});

app.use(express.static(path.join(__dirname, "public")));

app.listen(port, () => {
  console.log(`Pip is waddling at http://localhost:${port}`);
});
