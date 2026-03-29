// components/FlightCard.jsx
import React from "react";

export default function FlightCard({ flight }) {
  return (
    <div className="flight-card">
      <div className="flight-header">
        <div>
          <div className="flight-airline">{flight.airline}</div>
          <div className="flight-number">{flight.flightNumber}</div>
        </div>
        <span className="flight-badge">✈ Flight</span>
      </div>

      <div className="train-timing">
        <div className="time-block">
          <span className="time-value">{flight.departure}</span>
          <span className="time-label">Depart</span>
        </div>
        <div className="duration-track">
          <div
            className="duration-line"
            style={{
              background: "linear-gradient(90deg, var(--accent-teal), rgba(79,209,197,0.3))",
            }}
          />
          <span className="duration-label">{flight.duration}</span>
        </div>
        <div className="time-block">
          <span className="time-value">{flight.arrival}</span>
          <span className="time-label">Arrive</span>
        </div>
      </div>

      <div className="train-card-footer">
        <span className="flight-price">{flight.price}</span>
        <a
          href={`https://www.google.com/travel/flights`}
          target="_blank"
          rel="noreferrer"
          className="btn-check"
          style={{
            background: "linear-gradient(135deg, #065f46, #047857)",
            textDecoration: "none",
          }}
        >
          Book on Google →
        </a>
      </div>
    </div>
  );
}
