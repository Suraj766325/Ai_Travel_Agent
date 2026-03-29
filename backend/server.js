// server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const chatRoutes = require("./routes/chatRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ─── Routes ───────────────────────────────────────────────────────────────────

app.use("/api", chatRoutes);

// Root
app.get("/", (req, res) => {
  res.json({
    name: "RailMind Travel Agent API",
    version: "1.0.0",
    endpoints: {
      chat: "POST /api/chat",
      session: "GET /api/session/:sessionId",
      health: "GET /api/health",
    },
  });
});

// 404
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// ─── Start ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\n🚂 RailMind Travel Agent Backend`);
  console.log(`   Running on: http://localhost:${PORT}`);
  console.log(`   Gemini API: ${process.env.GEMINI_API_KEY ? "✅ Configured" : "❌ Missing"}`);
  console.log(`   RapidAPI:   ${process.env.RAPIDAPI_KEY ? "✅ Configured" : "⚠️  Mock mode"}\n`);
});

module.exports = app;
