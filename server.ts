import express from "express";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(express.json());

// Setup DeepSeek client (OpenAI-compatible)
const deepseek = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: "https://api.deepseek.com", // penting: ganti baseURL
});

app.post("/api/chat", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ reply: "❌ No prompt provided" });
    }

    // Panggil DeepSeek Chat API
    const completion = await deepseek.chat.completions.create({
      model: "deepseek-chat", // model default dari DeepSeek
      messages: [
        { role: "system", content: "You are Mastra AI, a helpful assistant." },
        { role: "user", content: prompt },
      ],
    });

    const reply = completion.choices[0]?.message?.content ?? "⚠️ No reply";

    res.json({ reply });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ reply: `❌ Error: ${err}` });
  }
});

app.listen(3000, () => {
  console.log("✅ Mastra API Proxy running at http://localhost:3000");
});
