// routes/chatRoutes.js
const express = require("express");
const router = express.Router();
const { handleChat, getSessionInfo, clearSession } = require("../controllers/chatController");

router.post("/chat", handleChat);
router.get("/session/:sessionId", getSessionInfo);
router.delete("/session/:sessionId", clearSession);

// Health check
router.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    gemini: !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "your_gemini_api_key_here",
    rapidapi: !!process.env.RAPIDAPI_KEY && process.env.RAPIDAPI_KEY !== "your_rapidapi_key_here",
  });
});

module.exports = router;
