// components/WelcomeScreen.jsx
import React from "react";

const EXAMPLES = [
  "Trains from Delhi to Mumbai tomorrow",
  "Ranchi to Patna on 25th July",
  "Bangalore to Chennai next Friday",
  "Flights from Hyderabad to Kolkata",
  "Book Rajdhani 3A class seats",
];

export default function WelcomeScreen({ onExampleClick }) {
  return (
    <div className="welcome-screen">
      <div className="welcome-icon">🚂</div>
      <div>
        <div className="welcome-title">RailMind</div>
        <div style={{ fontSize: 12, color: "var(--text-muted)", fontFamily: "var(--font-mono)", marginTop: 4 }}>
          AI-Powered Indian Travel Agent
        </div>
      </div>
      <p className="welcome-desc">
        Find trains and flights across India with live seat availability, 
        connecting routes via major junctions, and smart journey planning.
      </p>
      <div className="welcome-examples">
        {EXAMPLES.map((ex, i) => (
          <button
            key={i}
            className="example-chip"
            onClick={() => onExampleClick(ex)}
          >
            {ex}
          </button>
        ))}
      </div>
    </div>
  );
}
