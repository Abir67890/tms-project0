import React from "react";
import Card from "../shared/Card";

export default function PsychosocialMatrixCard() {
  return (
    <Card title="Psychosocial Matrix" subtitle="Karasek-style signal view">
      <div className="ea-matrix">
        <div className="ea-matrix-point strain" style={{ left: "72%", top: "28%" }}>
          Sophie
        </div>
        <div className="ea-matrix-point active" style={{ left: "55%", top: "52%" }}>
          Team Avg
        </div>
        <div className="ea-matrix-point calm" style={{ left: "36%", top: "66%" }}>
          Nadia
        </div>
      </div>
      <div className="ea-matrix-legend">
        <span className="strain">Strain</span>
        <span className="active">Active</span>
        <span className="calm">Calm</span>
      </div>
    </Card>
  );
}