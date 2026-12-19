const express = require("express");

const router = express.Router();

router.post("/ask", async (req, res) => {
  const { question, topic = "Web Development" } = req.body;

  if (!question || typeof question !== "string" || !question.trim()) {
    return res.status(400).json({ error: "Please provide a non-empty question." });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "GROQ_API_KEY is not configured in .env",
    });
  }

  const model = process.env.GROQ_MODEL || "llama-3.1-8b-instant";

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        max_tokens: 350,
        messages: [
          {
            role: "system",
            content: `You are a concise study tutor helping a student with ${topic}. Keep explanations clear and practical.`,
          },
          {
            role: "user",
            content: question.trim(),
          },
        ],
      }),
    });

    if (!response.ok) {
      const details = await response.text();
      return res.status(response.status).json({ error: "Groq API error", details });
    }

    const payload = await response.json();
    const answer = payload.choices?.[0]?.message?.content || "";

    return res.json({
      model,
      topic,
      answer,
    });
  } catch (err) {
    return res.status(500).json({ error: "Failed to contact Groq API", message: err.message });
  }
});

module.exports = router;
