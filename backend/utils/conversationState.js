// utils/conversationState.js
// Manages per-session conversation state for slot filling

const sessions = new Map();

const INITIAL_STATE = {
  phase: "greeting", // greeting | slot_filling | searching | results | followup
  slots: {
    source: null,
    destination: null,
    date: null,
    time: null,
    travelClass: null, // SL, 3A, 2A, 1A, CC
    mode: null, // train | flight | both
  },
  resolvedCodes: {
    sourceCode: null,
    destCode: null,
    sourceFlightCode: null,
    destFlightCode: null,
  },
  searchResults: {
    trains: [],
    connectingRoutes: [],
    flights: [],
  },
  selectedTrain: null,
  history: [], // [{role, content}]
  createdAt: Date.now(),
  lastActivity: Date.now(),
};

function getSession(sessionId) {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, JSON.parse(JSON.stringify(INITIAL_STATE)));
  }
  const session = sessions.get(sessionId);
  session.lastActivity = Date.now();
  return session;
}

function updateSession(sessionId, updates) {
  const session = getSession(sessionId);
  const updated = deepMerge(session, updates);
  updated.lastActivity = Date.now();
  sessions.set(sessionId, updated);
  return updated;
}

function addMessage(sessionId, role, content) {
  const session = getSession(sessionId);
  session.history.push({ role, content, timestamp: Date.now() });
  // Keep history to last 20 messages to avoid context overflow
  if (session.history.length > 20) {
    session.history = session.history.slice(-20);
  }
  sessions.set(sessionId, session);
  return session;
}

function resetSession(sessionId) {
  sessions.set(sessionId, JSON.parse(JSON.stringify(INITIAL_STATE)));
  return sessions.get(sessionId);
}

function getMissingSlots(session) {
  const missing = [];
  const { slots } = session;
  if (!slots.source) missing.push("source");
  if (!slots.destination) missing.push("destination");
  if (!slots.date) missing.push("date");
  return missing;
}

function isReadyToSearch(session) {
  return getMissingSlots(session).length === 0;
}

// Clean up old sessions (older than 2 hours)
setInterval(() => {
  const now = Date.now();
  for (const [id, session] of sessions.entries()) {
    if (now - session.lastActivity > 2 * 60 * 60 * 1000) {
      sessions.delete(id);
    }
  }
}, 30 * 60 * 1000);

function deepMerge(target, source) {
  const result = { ...target };
  for (const key of Object.keys(source)) {
    if (
      source[key] &&
      typeof source[key] === "object" &&
      !Array.isArray(source[key])
    ) {
      result[key] = deepMerge(target[key] || {}, source[key]);
    } else {
      result[key] = source[key];
    }
  }
  return result;
}

module.exports = {
  getSession,
  updateSession,
  addMessage,
  resetSession,
  getMissingSlots,
  isReadyToSearch,
};
