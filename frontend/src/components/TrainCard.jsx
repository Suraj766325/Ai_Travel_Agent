// components/TrainCard.jsx
import React from "react";

function getTrainBadge(name = "") {
  const n = name.toLowerCase();
  if (n.includes("rajdhani")) return { label: "Rajdhani", cls: "rajdhani" };
  if (n.includes("shatabdi")) return { label: "Shatabdi", cls: "express" };
  if (n.includes("duronto")) return { label: "Duronto", cls: "superfast" };
  if (n.includes("express")) return { label: "Express", cls: "express" };
  if (n.includes("superfast")) return { label: "Superfast", cls: "superfast" };
  return { label: "Train", cls: "default" };
}

function getClassStatus(train, cls) {
  if (!train.availability) return "default";
  const count = train.availability[cls];
  if (count === undefined) return "default";
  if (count === 0) return "full";
  if (count <= 5) return "waitlist";
  return "available";
}

function getClassLabel(train, cls) {
  if (!train.availability) return cls;
  const count = train.availability[cls];
  if (count === undefined) return cls;
  if (count === 0) return `${cls} WL`;
  return `${cls} (${count})`;
}

function formatDays(days) {
  if (!days || !days.length) return "";
  if (days.length === 7) return "Daily";
  return days.slice(0, 3).join(", ");
}

export default function TrainCard({ train, onCheckAvailability }) {
  const badge = getTrainBadge(train.trainName);
  const classes = train.classes && train.classes.length > 0 ? train.classes : ["SL", "3A", "2A"];

  return (
    <div className="train-card">
      <div className="train-card-header">
        <div className="train-name-block">
          <span className="train-number">#{train.trainNumber}</span>
          <span className="train-name">{train.trainName}</span>
        </div>
        <span className={`train-badge ${badge.cls}`}>{badge.label}</span>
      </div>

      <div className="train-timing">
        <div className="time-block">
          <span className="time-value">{train.departureTime || "—"}</span>
          <span className="time-label">Depart</span>
        </div>
        <div className="duration-track">
          <div className="duration-line" />
          <span className="duration-label">{train.duration || "—"}</span>
        </div>
        <div className="time-block">
          <span className="time-value">{train.arrivalTime || "—"}</span>
          <span className="time-label">Arrive</span>
        </div>
      </div>

      <div className="train-classes">
        {classes.map((cls) => {
          const status = getClassStatus(train, cls);
          return (
            <span key={cls} className={`class-tag ${status}`}>
              {getClassLabel(train, cls)}
            </span>
          );
        })}
      </div>

      <div className="train-card-footer">
        <span className="days-run">
          {formatDays(train.daysOfRun) ? `Runs: ${formatDays(train.daysOfRun)}` : ""}
        </span>
        <button
          className="btn-check"
          onClick={() => onCheckAvailability && onCheckAvailability(train)}
        >
          Check Availability →
        </button>
      </div>
    </div>
  );
}
