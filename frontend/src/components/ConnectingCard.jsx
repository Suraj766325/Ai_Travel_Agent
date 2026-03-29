// components/ConnectingCard.jsx
import React from "react";

export default function ConnectingCard({ route, onCheckAvailability }) {
  const { hub, leg1, leg2, layoverHours } = route;

  return (
    <div className="connecting-card">
      <div className="connecting-header">
        <span className="connecting-badge">🔗 Connecting</span>
        <span className="connecting-hub">via {hub}</span>
      </div>

      <div className="connecting-legs">
        {/* Leg 1 */}
        <div className="leg">
          <div className="leg-label">Leg 1</div>
          <div className="leg-train-info">
            <span className="leg-name">{leg1?.trainName}</span>
            <span className="leg-number">#{leg1?.trainNumber}</span>
          </div>
          <div className="leg-times">
            <span>{leg1?.departureTime}</span>
            <span>→</span>
            <span>{leg1?.arrivalTime}</span>
            {leg1?.duration && <span style={{ color: "var(--text-muted)" }}>({leg1.duration})</span>}
          </div>
        </div>

        {/* Layover */}
        <div className="layover-divider">
          <div className="layover-line" />
          <span className="layover-badge">⏳ {layoverHours}h wait at {hub}</span>
          <div className="layover-line" />
        </div>

        {/* Leg 2 */}
        <div className="leg">
          <div className="leg-label">Leg 2</div>
          <div className="leg-train-info">
            <span className="leg-name">{leg2?.trainName}</span>
            <span className="leg-number">#{leg2?.trainNumber}</span>
          </div>
          <div className="leg-times">
            <span>{leg2?.departureTime}</span>
            <span>→</span>
            <span>{leg2?.arrivalTime}</span>
            {leg2?.duration && <span style={{ color: "var(--text-muted)" }}>({leg2.duration})</span>}
          </div>
        </div>
      </div>

      <div className="train-card-footer" style={{ paddingTop: 12, marginTop: 8, borderTop: "1px solid var(--border)" }}>
        <span className="days-run" style={{ fontSize: 11, color: "var(--accent-amber)" }}>
          ⚠️ Minimum 3hr buffer guaranteed
        </span>
        <button
          className="btn-check"
          style={{ background: "linear-gradient(135deg, #92400e, #b45309)" }}
          onClick={() => onCheckAvailability && onCheckAvailability(leg1)}
        >
          Check Leg 1 →
        </button>
      </div>
    </div>
  );
}
