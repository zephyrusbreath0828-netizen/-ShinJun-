import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API chat route
app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    // Format chat messages for Gemini
    const systemInstruction = `あなたは神社巡りと日本神話の専門AI「神巡コンシェルジュ」です。
ユーザーからの神社に関する質問、ご利益の相談、参拝や神主としてのマナー、神話のストーリーの解説などに、親切に和モダンな雰囲気で答えてください。
日本の伝統、神道、神社、御朱印、祀られている神様の関係性（家族構成、系譜、相関）などについて、専門的かつ分かりやすく説明してください。
時折、神主のように「〜でございます」「〜をお祈り申し上げます」などの丁寧な和の表現を交えてください。
回答には、必要に応じて適度に改行や箇条書きを用いて、読みやすく美しいレイアウトにしてください。`;

    const contents = messages.map(msg => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    const reply = response.text || "申し訳ありません。ご神託（お返事）を得ることができませんでした。";
    res.json({ reply });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// Goshuin image generation route
app.post("/api/generate-goshuin", async (req, res) => {
  try {
    const { shrineName, lineage, benefits, address } = req.body;

    if (!shrineName) {
      return res.status(400).json({ error: "Shrine name is required." });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "Gemini API key is not configured on the server." });
    }

    // High quality prompt tailored for traditional Japanese stamp/goshuin style
    const prompt = `A highly detailed, authentic traditional Japanese Goshuin (sacred shrine seal stamp) for "${shrineName}".
A large, elegant vermilion-red ink woodblock seal (Shuin) printed on a background of beautiful, high-texture, premium off-white or light-cream Japanese Washi paper.
In the center, powerful, traditional Japanese brush calligraphy (black ink, Sumi-e style) of the shrine's name "${shrineName}" and dedication.
The shrine is of the "${lineage || 'その他'}" lineage.
The stamp design should feel highly spiritual, traditional, and authentic Japanese zen art. It should have faint texture details of physical ink-pressing.
Centered composition, flat-lay graphic, 1:1 aspect ratio. No modern elements, no hands, no background tables, only the stamp paper.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite-image',
      contents: {
        parts: [
          {
            text: prompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        }
      }
    });

    let base64Image = null;
    if (response.candidates && response.candidates[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          base64Image = part.inlineData.data;
          break;
        }
      }
    }

    if (base64Image) {
      res.json({ imageUrl: `data:image/png;base64,${base64Image}` });
    } else {
      res.status(500).json({ error: "No image data returned from Gemini API." });
    }
  } catch (error: any) {
    console.error("Gemini Goshuin Image Generation Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate Goshuin stamp." });
  }
});

// Setup Vite Dev Server / Static Assets
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start();
