import React from "react";
import Card from "../shared/Card";

export default function FatigueCard() {
  return (
    <Card title="Fatigue Drift" subtitle="Progressive evolution during the shift">
      <div className="ea-line-chart">
        <svg viewBox="0 0 400 140" preserveAspectRatio="none">
          <path
            d="M 0 118 C 40 108, 70 95, 95 90 C 125 82, 155 70, 180 64 C 220 54, 245 42, 280 34 C 315 28, 350 20, 400 10"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            className="fatigue-line"
          />
        </svg>
      </div>
      <div className="ea-fatigue-footer">
        <span>Start shift</span>
        <strong>Projected overload at end shift</strong>
      </div>
    </Card>
  );
}