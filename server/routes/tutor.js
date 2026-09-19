const express = require("express");
const { generate } = require("../services/geminiService");

const router = express.Router();

router.post("/", async (req, res) => {
  const { question, depth } = req.body;

  if (!question || typeof question !== "string" || !question.trim()) {
    return res.status(400).json({ error: "A non-empty question is required." });
  }

  const depthInstruction =
    depth === "detailed"
      ? "Provide a thorough, in-depth technical explanation with examples, edge cases, and deeper concepts."
      : "Explain this in simple, beginner-friendly language. Use analogies and short sentences. Avoid jargon.";

  const prompt = `You are SkillForgeAI, a friendly and knowledgeable AI tutor.

${depthInstruction}

Student's question: "${question.trim()}"

Respond with a clear, well-structured explanation. Use markdown formatting (headings, bullet points, code blocks where appropriate).`;

  try {
    const result = await generate(prompt);
    res.json({ explanation: result.text, provider: result.provider, model: result.model });
  } catch (err) {
    console.error("[/api/tutor]", err.message);
    res.status(500).json({
      error: "Failed to generate explanation. Please try again later.",
      details: err.message,
    });
  }
});

module.exports = router;
