import React from "react";
import Card from "../shared/Card";

export default function LongitudinalHealthCard() {
  return (
    <Card title="Longitudinal Worker Health" subtitle="Trend tracking over months">
      <div className="ea-trend-list">
        <div className="ea-trend-row">
          <span>Cervical</span>
          <div className="ea-bar red"><div style={{ width: "68%" }}></div></div>
        </div>
        <div className="ea-trend-row">
          <span>Lumbar</span>
          <div className="ea-bar amber"><div style={{ width: "58%" }}></div></div>
        </div>
        <div className="ea-trend-row">
          <span>Upper limb</span>
          <div className="ea-bar cyan"><div style={{ width: "74%" }}></div></div>
        </div>
        <div className="ea-trend-row">
          <span>Mental load</span>
          <div className="ea-bar purple"><div style={{ width: "49%" }}></div></div>
        </div>
      </div>
    </Card>
  );
}