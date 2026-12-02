import React from "react";
import Card from "../shared/Card";

export default function PreventionROICard() {
  return (
    <Card title="Prevention ROI" subtitle="Projected gains from intervention plan">
      <div className="ea-roi-big">3.1×</div>

      <div className="ea-roi-bars">
        <div className="ea-bar-row">
          <span>TMS cost</span>
          <div className="ea-bar"><div style={{ width: "78%" }}></div></div>
        </div>
        <div className="ea-bar-row">
          <span>Expected savings</span>
          <div className="ea-bar green"><div style={{ width: "64%" }}></div></div>
        </div>
        <div className="ea-bar-row">
          <span>Productivity gain</span>
          <div className="ea-bar purple"><div style={{ width: "51%" }}></div></div>
        </div>
      </div>
    </Card>
  );
}