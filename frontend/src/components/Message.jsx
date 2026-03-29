// components/Message.jsx
import React from "react";
import TrainCard from "./TrainCard";
import ConnectingCard from "./ConnectingCard";
import FlightCard from "./FlightCard";

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

const QUICK_REPLIES_BY_TYPE = {
  results: ["Check 3A availability", "Show me flights", "Try another date"],
  no_results: ["Try next day", "Search flights instead", "Start new search"],
  asking_slot: [],
};

export default function Message({ msg, onQuickReply, onCheckAvailability }) {
  const isBot = msg.role === "assistant" || msg.role === "bot";
  const hasData = msg.data && (
    (msg.data.trains && msg.data.trains.length > 0) ||
    (msg.data.connectingRoutes && msg.data.connectingRoutes.length > 0) ||
    (msg.data.flights && msg.data.flights.length > 0)
  );
  const quickReplies = QUICK_REPLIES_BY_TYPE[msg.type] || [];

  return (
    <div className={`message-row ${isBot ? "bot" : "user"}`}>
      <div className={`message-avatar ${isBot ? "bot" : "user"}`}>
        {isBot ? "🚂" : "👤"}
      </div>

      <div className="message-content">
        {/* Text bubble */}
        {msg.content && (
          <div className={`message-bubble ${isBot ? "bot" : "user"}`}>
            {msg.content}
          </div>
        )}

        {/* Results cards */}
        {isBot && hasData && (
          <div className="cards-wrapper">
            {/* Direct Trains */}
            {msg.data.trains && msg.data.trains.length > 0 && (
              <>
                <div className="results-section-label">🚄 Direct Trains</div>
                {msg.data.trains.map((train, i) => (
                  <TrainCard
                    key={i}
                    train={train}
                    onCheckAvailability={onCheckAvailability}
                  />
                ))}
              </>
            )}

            {/* Connecting Routes */}
            {msg.data.connectingRoutes && msg.data.connectingRoutes.length > 0 && (
              <>
                <div className="results-section-label" style={{ marginTop: 8 }}>
                  🔗 Connecting Routes
                </div>
                {msg.data.connectingRoutes.map((route, i) => (
                  <ConnectingCard
                    key={i}
                    route={route}
                    onCheckAvailability={onCheckAvailability}
                  />
                ))}
              </>
            )}

            {/* Flights */}
            {msg.data.flights && msg.data.flights.length > 0 && (
              <>
                <div className="results-section-label" style={{ marginTop: 8 }}>
                  ✈️ Flights
                </div>
                {msg.data.flights.map((flight, i) => (
                  <FlightCard key={i} flight={flight} />
                ))}
              </>
            )}
          </div>
        )}

        {/* Quick reply chips */}
        {isBot && quickReplies.length > 0 && (
          <div className="quick-replies">
            {quickReplies.map((reply, i) => (
              <button
                key={i}
                className="quick-chip"
                onClick={() => onQuickReply && onQuickReply(reply)}
              >
                {reply}
              </button>
            ))}
          </div>
        )}

        <span className="message-time">{formatTime(msg.timestamp)}</span>
      </div>
    </div>
  );
}
