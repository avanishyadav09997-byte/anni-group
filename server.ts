import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Healthcheck Endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "Avni group Backend", timestamp: new Date().toISOString() });
});

// AI Chatbot for Groups (@GroupBot)
app.post("/api/ai/chat", async (req, res) => {
  try {
    const { prompt, groupName, channelName, recentMessages } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      // Fallback if no API key present
      return res.json({
        reply: `Hello! I am @GroupBot. (Note: Set a valid GEMINI_API_KEY in Secrets to unlock full AI powers!). Here's a quick thought on "${prompt}": Great topic for the ${groupName || "group"} community!`,
      });
    }

    const context = `You are @GroupBot, an intelligent, helpful, and friendly AI assistant inside the "${groupName || "Community"}" group channel "#${channelName || "general"}".
Keep your answers concise, engaging, and well-formatted with markdown and emojis when appropriate.
${recentMessages && recentMessages.length > 0 ? `Recent context in channel:\n${recentMessages.map((m: any) => `${m.senderName}: ${m.text}`).join("\n")}` : ""}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `${context}\n\nUser asked: ${prompt}`,
    });

    const replyText = response.text || "I couldn't process that request right now.";
    return res.json({ reply: replyText });
  } catch (err: any) {
    console.error("AI Chat Error:", err);
    res.status(500).json({ error: "Failed to generate AI response", details: err.message });
  }
});

// AI Group Message Summaries
app.post("/api/ai/summarize", async (req, res) => {
  try {
    const { messages, groupName, channelName } = req.body;
    const ai = getGeminiClient();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "No messages provided for summary" });
    }

    if (!ai) {
      const summary = `📌 **Summary for #${channelName || "channel"} in ${groupName || "Group"}**:\n- ${messages.length} recent messages discussed.\n- Key topics included team updates, upcoming events, and media sharing.`;
      return res.json({ summary });
    }

    const formattedMessages = messages
      .slice(-30)
      .map((m: any) => `[${m.timestamp || "recent"}] ${m.senderName}: ${m.text || (m.type !== 'text' ? `<${m.type}>` : '')}`)
      .join("\n");

    const prompt = `Please provide a clear, structured bullet-point summary of the following chat conversation from the channel "#${channelName || "general"}" in the group "${groupName || "Community"}". Include key decisions, questions, and action items if any.\n\nConversation:\n${formattedMessages}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    return res.json({ summary: response.text || "No summary could be generated." });
  } catch (err: any) {
    console.error("AI Summarize Error:", err);
    res.status(500).json({ error: "Failed to summarize chat", details: err.message });
  }
});

async function startServer() {
  // Vite middleware setup for Development vs Production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Avni group Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
