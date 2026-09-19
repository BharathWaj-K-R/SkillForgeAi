require("dotenv").config();
const express = require("express");
const path = require("path");
const { getActiveProvider } = require("./services/geminiService");

const tutorRoute = require("./routes/tutor");
const studyPlanRoute = require("./routes/studyPlan");

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ─────────────────────────────────────────────────────────────────
app.use(express.json());

// Serve React static build (production)
const clientDist = path.join(__dirname, "../client/dist");
app.use(express.static(clientDist));

// ── API Routes ─────────────────────────────────────────────────────────────────
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", provider: getActiveProvider(), timestamp: new Date().toISOString() });
});

app.use("/api/tutor", tutorRoute);
app.use("/api/study-plan", studyPlanRoute);

// ── SPA Fallback ───────────────────────────────────────────────────────────────
// Must come AFTER API routes so API 404s are not swallowed
app.get("*", (_req, res) => {
  res.sendFile(path.join(clientDist, "index.html"));
});

// ── Global Error Handler ───────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error("[server error]", err);
  res.status(500).json({ error: "Internal server error" });
});

const server = app.listen(PORT, () => {
  console.log(`\n🚀 SkillForgeAI server running on port ${PORT}`);
  console.log(`   AI provider: ${getActiveProvider()}`);
  console.log(`   http://localhost:${PORT}\n`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(
      `\n❌ Port ${PORT} is already in use. Run: taskkill /F /PID $(netstat -ano | findstr :${PORT}) or change PORT in .env\n`
    );
  } else {
    console.error("Server error:", err);
  }
  process.exit(1);
});
