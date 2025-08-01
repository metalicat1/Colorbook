// index.js - AI Coloring Book Backend
const express = require("express");
const cors = require("cors");
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// POST /generate: Accepts prompt, returns base64 PNG
app.post("/generate", async (req, res) => {
  const prompt = req.body.prompt;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required." });
  }

  try {
    const response = await fetch(
  "https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0",
  {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.HF_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      inputs: `black and white line art of ${prompt}, coloring book style`,
      options: { wait_for_model: true },
    }),
  }
);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Hugging Face error:", errorText);
      return res.status(500).json({ error: "Failed to fetch image." });
    }

    const buffer = await response.buffer();
    const base64Image = `data:image/png;base64,${buffer.toString("base64")}`;
    res.json({ imageUrl: base64Image });
  } catch (err) {
    console.error("Backend error:", err);
    res.status(500).json({ error: "Server error generating image." });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
