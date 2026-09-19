const express = require("express");
const { generate } = require("../services/geminiService");

const router = express.Router();

router.post("/", async (req, res) => {
  const { topic, level, timePerDay, duration } = req.body;

  if (!topic || !level || !timePerDay || !duration) {
    return res.status(400).json({ error: "All fields are required: topic, level, timePerDay, duration." });
  }

  const prompt = `You are SkillForgeAI, an expert curriculum designer and AI tutor.

Create a personalized, day-by-day study plan for the following student:

- Subject/Topic: ${topic}
- Current Level: ${level}
- Time Available Per Day: ${timePerDay}
- Duration/Deadline: ${duration}

Return ONLY valid JSON (no markdown, no code fences, no extra text) in exactly this format:
{
  "title": "Study Plan title string",
  "summary": "A one-sentence overview of this plan",
  "plan": [
    {
      "day": 1,
      "label": "Day 1",
      "topics": ["Topic A", "Topic B"],
      "description": "Short description of what to study and how",
      "resources": ["Optional resource or tip"]
    }
  ]
}

Make the plan realistic for the time available. Group days into logical learning phases. Be specific and actionable. Return only valid JSON.`;

  try {
    const result = await generate(prompt);
    let rawText = result.text.trim();

    // Strip markdown code fences if the model wrapped the JSON anyway
    rawText = rawText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();

    let studyPlan;
    try {
      studyPlan = JSON.parse(rawText);
    } catch (parseErr) {
      console.error("[/api/study-plan] JSON parse error:", parseErr.message);
      console.error("Raw response:", rawText.slice(0, 500));
      return res.status(500).json({
        error: "AI returned an unexpected format. Please try again.",
        raw: rawText.slice(0, 300),
      });
    }

    res.json({ ...studyPlan, provider: result.provider, model: result.model });
  } catch (err) {
    console.error("[/api/study-plan]", err.message);
    res.status(500).json({
      error: "Failed to generate study plan. Please try again later.",
      details: err.message,
    });
  }
});

module.exports = router;
