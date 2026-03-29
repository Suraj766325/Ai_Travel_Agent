// controllers/chatController.js
// Main agentic workflow controller

const {
  getSession,
  updateSession,
  addMessage,
  resetSession,
  getMissingSlots,
  isReadyToSearch,
} = require("../utils/conversationState");

const { resolveCity, suggestHubs } = require("../utils/stationResolver");

const {
  checkTrainAvailability,
  getFlightDetails,
  findConnectingRoutes,
  normalizeTrains,
  generateMockTrains,
  generateMockFlights,
} = require("../utils/travelApi");

const {
  extractTravelSlots,
  generateResponse,
  classifyIntent,
} = require("../utils/geminiService");

// ─── Main Chat Handler ────────────────────────────────────────────────────────

async function handleChat(req, res) {
  const { message, sessionId } = req.body;

  if (!message || !sessionId) {
    return res.status(400).json({ error: "message and sessionId are required" });
  }

  try {
    let session = getSession(sessionId);
    addMessage(sessionId, "user", message);

    // ── Step 1: Classify intent
    const intent = await classifyIntent(message);
    console.log(`[${sessionId}] Intent: ${intent}`);

    // Handle reset/new search
    if (intent === "RESET") {
      resetSession(sessionId);
      session = getSession(sessionId);
      return res.json({
        message: "Sure! Let's start a new search. Where would you like to travel from and to?",
        type: "text",
        session: { phase: "slot_filling" },
      });
    }

    // Handle greetings
    if (intent === "GREET" && session.phase === "greeting") {
      updateSession(sessionId, { phase: "slot_filling" });
      return res.json({
        message:
          "Namaste! 🙏 I'm RailMind, your AI travel assistant. I can help you find trains and flights across India. Where would you like to go, and when?",
        type: "text",
        session: { phase: "slot_filling" },
      });
    }

    // ── Step 2: Extract slots from message
    const extracted = await extractTravelSlots(
      message,
      session.slots,
      session.history.slice(-6)
    );

    console.log(`[${sessionId}] Extracted slots:`, extracted);

    // Merge extracted slots into session (don't overwrite with null)
    const updatedSlots = { ...session.slots };
    if (extracted.source) updatedSlots.source = extracted.source;
    if (extracted.destination) updatedSlots.destination = extracted.destination;
    if (extracted.date) updatedSlots.date = extracted.date;
    if (extracted.time) updatedSlots.time = extracted.time;
    if (extracted.travelClass) updatedSlots.travelClass = extracted.travelClass;
    if (extracted.mode) updatedSlots.mode = extracted.mode;

    // Resolve city codes
    const resolvedCodes = { ...session.resolvedCodes };
    if (updatedSlots.source) {
      const src = resolveCity(updatedSlots.source);
      if (src) {
        resolvedCodes.sourceCode = src.rail;
        resolvedCodes.sourceFlightCode = src.flight;
        resolvedCodes.sourceName = src.name;
      }
    }
    if (updatedSlots.destination) {
      const dst = resolveCity(updatedSlots.destination);
      if (dst) {
        resolvedCodes.destCode = dst.rail;
        resolvedCodes.destFlightCode = dst.flight;
        resolvedCodes.destName = dst.name;
      }
    }

    updateSession(sessionId, { slots: updatedSlots, resolvedCodes });
    session = getSession(sessionId);

    // ── Step 3: Check for availability request on a specific train
    if (intent === "CHECK_AVAILABILITY" && session.searchResults.trains.length > 0) {
      return handleAvailabilityCheck(req, res, session, sessionId, message);
    }

    // ── Step 4: Check if we have enough slots to search
    const missing = getMissingSlots(session);

    if (missing.length > 0) {
      const askMessages = {
        source: "Which city are you travelling from?",
        destination: "Which city is your destination?",
        date: "What date would you like to travel? (e.g., 'tomorrow', '25th July', 'next Monday')",
      };
      const nextMissing = missing[0];
      const askMsg = askMessages[nextMissing];
      addMessage(sessionId, "assistant", askMsg);
      return res.json({
        message: askMsg,
        type: "asking_slot",
        missingSlot: nextMissing,
        slots: updatedSlots,
      });
    }

    // ── Step 5: All slots filled — perform search
    updateSession(sessionId, { phase: "searching" });

    const { sourceCode, destCode, sourceName, destName } = session.resolvedCodes;
    const { date, mode } = session.slots;

    if (!sourceCode || !destCode) {
      const errorMsg = `I couldn't recognize one of the cities. Could you please clarify? For example, say "from Mumbai to Delhi".`;
      addMessage(sessionId, "assistant", errorMsg);
      return res.json({ message: errorMsg, type: "error" });
    }

    // Announce searching
    const searchingMsg = `Searching for ${mode === "flight" ? "flights" : "trains"}${mode === "both" ? " and flights" : ""} from ${sourceName || session.slots.source} to ${destName || session.slots.destination} on ${date}... 🔍`;

    // ── Step 6: Search trains
    const trainResults = await searchTrains(sourceCode, destCode, date, session, sessionId);
    
    // ── Step 7: Optionally search flights
    let flightResults = [];
    const shouldSearchFlights =
      mode === "flight" ||
      mode === "both" ||
      (trainResults.trains.length > 0 &&
        isLongJourney(trainResults.trains[0]?.duration));

    if (shouldSearchFlights && session.resolvedCodes.sourceFlightCode && session.resolvedCodes.destFlightCode) {
      flightResults = generateMockFlights(
        session.resolvedCodes.sourceFlightCode,
        session.resolvedCodes.destFlightCode
      );
    }

    // Update session with results
    updateSession(sessionId, {
      phase: "results",
      searchResults: {
        trains: trainResults.trains,
        connectingRoutes: trainResults.connecting,
        flights: flightResults,
      },
    });

    // ── Step 8: Build response
    const hasDirectTrains = trainResults.trains.length > 0;
    const hasConnecting = trainResults.connecting.length > 0;
    const hasFlights = flightResults.length > 0;

    let responseMessage = "";
    let responseType = "results";

    if (hasDirectTrains) {
      responseMessage = `Found ${trainResults.trains.length} direct train${trainResults.trains.length > 1 ? "s" : ""} from ${sourceName} to ${destName} on ${date}.${hasFlights ? " I've also found flights for comparison." : ""}`;
    } else if (hasConnecting) {
      responseMessage = `No direct trains found on this route. I've found ${trainResults.connecting.length} connecting route${trainResults.connecting.length > 1 ? "s" : ""} through intermediate junctions.${trainResults.hubsSearched ? ` I searched via ${trainResults.hubsSearched.join(", ")}.` : ""}`;
    } else {
      responseMessage = `I couldn't find any trains or connecting routes for ${sourceName} to ${destName} on ${date}. Would you like to try a different date or check flights?`;
      responseType = "no_results";
    }

    addMessage(sessionId, "assistant", responseMessage);

    return res.json({
      message: responseMessage,
      type: responseType,
      data: {
        trains: trainResults.trains,
        connectingRoutes: trainResults.connecting,
        flights: flightResults,
        source: sourceName || session.slots.source,
        destination: destName || session.slots.destination,
        date,
      },
      slots: session.slots,
    });
  } catch (error) {
    console.error("Chat handler error:", error);
    return res.status(500).json({
      message: "Something went wrong on my end. Please try again!",
      type: "error",
      error: error.message,
    });
  }
}

// ─── Train Search Logic ───────────────────────────────────────────────────────

async function searchTrains(sourceCode, destCode, date, session, sessionId) {
  const useMockData = !process.env.RAPIDAPI_KEY || process.env.RAPIDAPI_KEY === "your_rapidapi_key_here";

  if (useMockData) {
    console.log("[MOCK MODE] Using mock train data");
    // Simulate direct trains found
    return {
      trains: generateMockTrains(sourceCode, destCode, date),
      connecting: [],
      hubsSearched: [],
    };
  }

  // Try direct trains first
  const directResult = await checkTrainAvailability(sourceCode, destCode, date);

  if (directResult.success && directResult.data) {
    const trains = normalizeTrains(directResult.data);
    if (trains.length > 0) {
      return { trains, connecting: [], hubsSearched: [] };
    }
  }

  // No direct trains - trigger breakpoint logic
  console.log(`[${sessionId}] No direct trains. Searching via hubs...`);
  const hubs = suggestHubs(sourceCode, destCode);
  const hubNames = hubs.map((h) => h.name);

  const connecting = await findConnectingRoutes(sourceCode, destCode, date, hubs);

  return {
    trains: [],
    connecting,
    hubsSearched: hubNames,
  };
}

// ─── Availability Check ───────────────────────────────────────────────────────

async function handleAvailabilityCheck(req, res, session, sessionId, message) {
  // Extract train selection from message (e.g., "check 12301 in 3A")
  const trainNumberMatch = message.match(/\b(\d{4,5})\b/);
  const classMatch = message.match(/\b(SL|3A|2A|1A|CC|sl|3a|2a|1a|cc)\b/i);

  const selectedClass = classMatch ? classMatch[1].toUpperCase() : session.slots.travelClass || "SL";

  let targetTrain = null;
  if (trainNumberMatch) {
    const num = trainNumberMatch[1];
    targetTrain =
      session.searchResults.trains.find((t) => t.trainNumber === num) ||
      session.searchResults.connectingRoutes
        .flatMap((r) => [r.leg1, r.leg2])
        .find((t) => t?.trainNumber === num);
  } else if (session.searchResults.trains.length > 0) {
    targetTrain = session.searchResults.trains[0];
  }

  if (!targetTrain) {
    return res.json({
      message: "Which train would you like to check? Please mention the train number.",
      type: "text",
    });
  }

  const availabilityInfo = targetTrain.availability?.[selectedClass];
  const availMsg =
    availabilityInfo !== undefined
      ? availabilityInfo > 0
        ? `${targetTrain.trainName} (${targetTrain.trainNumber}) has ${availabilityInfo} seats available in ${selectedClass} class.`
        : `${targetTrain.trainName} (${targetTrain.trainNumber}) is fully booked in ${selectedClass} class. Would you like to check another class?`
      : `Live availability for ${targetTrain.trainName} in ${selectedClass} is being checked. Please verify on IRCTC.`;

  addMessage(sessionId, "assistant", availMsg);
  return res.json({
    message: availMsg,
    type: "availability",
    train: targetTrain,
    class: selectedClass,
  });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isLongJourney(durationStr) {
  if (!durationStr || durationStr === "N/A") return false;
  const match = durationStr.match(/(\d+)h/);
  return match && parseInt(match[1]) >= 12;
}

// ─── Session Info Endpoint ────────────────────────────────────────────────────

async function getSessionInfo(req, res) {
  const { sessionId } = req.params;
  const session = getSession(sessionId);
  return res.json({ session });
}

async function clearSession(req, res) {
  const { sessionId } = req.params;
  resetSession(sessionId);
  return res.json({ message: "Session cleared" });
}

module.exports = { handleChat, getSessionInfo, clearSession };
