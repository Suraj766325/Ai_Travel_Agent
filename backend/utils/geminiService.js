// utils/geminiService.js
// Gemini AI Studio integration for NLP and response generation

const axios = require("axios");

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_BASE_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

/**
 * Call Gemini API with a prompt
 */
async function callGemini(systemPrompt, userMessage, history = []) {
  try {
    // Build contents array for Gemini
    const contents = [];

    // Add conversation history
    for (const msg of history) {
      contents.push({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      });
    }

    // Add current user message
    contents.push({
      role: "user",
      parts: [{ text: userMessage }],
    });

    const response = await axios.post(
      `${GEMINI_BASE_URL}?key=${GEMINI_API_KEY}`,
      {
        system_instruction: {
          parts: [{ text: systemPrompt }],
        },
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1024,
        },
      },
      {
        headers: { "Content-Type": "application/json" },
        timeout: 30000,
      }
    );

    const text =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    return { success: true, text };
  } catch (error) {
    console.error("Gemini API Error:", error.response?.data || error.message);
    return { success: false, error: error.message, text: "" };
  }
}

/**
 * Extract travel slots from user message using Gemini
 * Returns structured JSON with source, destination, date, time, mode
 */
async function extractTravelSlots(userMessage, currentSlots = {}, history = []) {
  const today = new Date();
  const todayStr = today.toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const systemPrompt = `You are a travel slot extractor. Today is ${todayStr}.

Extract travel information from the user's message and return ONLY valid JSON (no markdown, no explanation).

Current known slots: ${JSON.stringify(currentSlots)}

Extract and return this JSON structure:
{
  "source": "city name or null",
  "destination": "city name or null", 
  "date": "DD-MM-YYYY or null",
  "time": "HH:MM or null (24hr format)",
  "mode": "train|flight|both|null",
  "travelClass": "SL|3A|2A|1A|CC|null",
  "confidence": 0.0-1.0
}

Rules:
- Keep existing slot values if user doesn't mention them (don't set to null if already known)
- Convert relative dates: "tomorrow" = ${new Date(today.getTime() + 86400000).toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" }).split("/").join("-")}, "next friday" = calculate correctly
- Format date strictly as DD-MM-YYYY
- If user asks to "check availability" or gives a class (SL/3A/2A/1A), extract travelClass
- Source/destination: use common city spellings
- Only return JSON, nothing else`;

  const result = await callGemini(systemPrompt, userMessage, history);

  if (!result.success) {
    return { source: null, destination: null, date: null, time: null, mode: null };
  }

  try {
    // Clean up response - remove markdown code blocks if present
    let jsonStr = result.text.trim();
    jsonStr = jsonStr.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    return JSON.parse(jsonStr);
  } catch (e) {
    console.error("Failed to parse slot extraction:", result.text);
    return { source: null, destination: null, date: null, time: null, mode: null };
  }
}

/**
 * Generate a natural language response using Gemini
 */
async function generateResponse(context, history = []) {
  const systemPrompt = `You are RailMind, a friendly and knowledgeable Indian travel assistant specializing in trains and flights. 

Personality:
- Warm, helpful, and efficient
- Uses natural conversational language
- Formats responses clearly but concisely
- Knows Indian railway system deeply
- Always honest when uncertain

Your role: Help users find trains and flights between Indian cities.
Current context: ${JSON.stringify(context)}

Guidelines:
- If asking for missing info, be specific and polite
- When showing search results, describe them naturally (the UI will render cards)
- For connecting routes, explain the layover clearly
- Suggest flights if train journey > 12 hours
- Keep responses under 150 words
- Use "₹" for prices, Indian time format
- Do NOT use markdown headers or bullet lists (the UI handles formatting)
- Speak naturally as if in a chat`;

  const userMsg = context.promptForGemini || "Continue the conversation";
  const result = await callGemini(systemPrompt, userMsg, history);
  return result.text || "I'm having trouble processing that. Please try again.";
}

/**
 * Determine intent from user message
 */
async function classifyIntent(userMessage) {
  const systemPrompt = `Classify the user's message into one of these intents. Return ONLY the intent name, nothing else.

Intents:
- SEARCH_TRAINS: User wants to find trains
- SEARCH_FLIGHTS: User wants to find flights  
- SEARCH_BOTH: User wants trains and flights
- CHECK_AVAILABILITY: User wants to check seats/availability for a specific train
- SELECT_TRAIN: User is selecting a specific train from results
- GREET: Greeting or small talk
- RESET: User wants to start over or search something new
- HELP: User needs help
- OTHER: Anything else`;

  const result = await callGemini(systemPrompt, userMessage, []);
  return result.text?.trim() || "OTHER";
}

module.exports = {
  callGemini,
  extractTravelSlots,
  generateResponse,
  classifyIntent,
};
