const { GoogleGenerativeAI } = require("@google/generative-ai");
const Groq = require("groq-sdk");

const GEMINI_MODEL = "gemini-1.5-flash";
const GROQ_MODEL = "llama-3.3-70b-versatile";

function getGeminiClient() {
  if (!process.env.GEMINI_API_KEY) return null;
  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

function getGroqClient() {
  if (!process.env.GROQ_API_KEY) return null;
  return new Groq({ apiKey: process.env.GROQ_API_KEY });
}

async function generateWithGemini(prompt) {
  const genAI = getGeminiClient();
  if (!genAI) throw new Error("GEMINI_API_KEY not configured");

  const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });
  const result = await model.generateContent(prompt);
  const response = await result.response;
  return { text: response.text(), provider: "Gemini", model: GEMINI_MODEL };
}

async function generateWithGroq(prompt) {
  const groq = getGroqClient();
  if (!groq) throw new Error("GROQ_API_KEY not configured");

  const completion = await groq.chat.completions.create({
    messages: [{ role: "user", content: prompt }],
    model: GROQ_MODEL,
  });
  return {
    text: completion.choices[0]?.message?.content || "",
    provider: "Groq",
    model: GROQ_MODEL,
  };
}

/**
 * Tries Gemini first; falls back to Groq if Gemini fails or is unconfigured.
 */
async function generate(prompt) {
  // Try Gemini first
  if (process.env.GEMINI_API_KEY) {
    try {
      return await generateWithGemini(prompt);
    } catch (geminiError) {
      console.warn(
        `[geminiService] Gemini failed: ${geminiError.message}. Falling back to Groq...`
      );
    }
  }

  // Fallback to Groq
  if (process.env.GROQ_API_KEY) {
    try {
      return await generateWithGroq(prompt);
    } catch (groqError) {
      console.error(`[geminiService] Groq also failed: ${groqError.message}`);
      throw new Error(
        `Both AI providers failed. Last error: ${groqError.message}`
      );
    }
  }

  throw new Error(
    "No AI provider configured. Set GEMINI_API_KEY and/or GROQ_API_KEY."
  );
}

function getActiveProvider() {
  if (process.env.GEMINI_API_KEY) return `Gemini (${GEMINI_MODEL}), fallback: Groq`;
  if (process.env.GROQ_API_KEY) return `Groq (${GROQ_MODEL})`;
  return "No provider configured";
}

module.exports = { generate, getActiveProvider, GEMINI_MODEL, GROQ_MODEL };
