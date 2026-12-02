import React from "react";

export default function Topbar({ onRunAnalysis, analysisLoading = false }) {
  return (
    <header className="ea-topbar">
      <div>
        <div className="ea-topbar-title">TOPBAR TEST OK</div>
        <div className="ea-topbar-sub">
          If you see this, Topbar.jsx is the active file.
        </div>
      </div>

      <div className="ea-topbar-actions">
        <button
          className="ea-btn ea-btn-primary"
          type="button"
          onClick={() => {
            alert("RUN BUTTON CLICK OK");
            if (onRunAnalysis) onRunAnalysis();
          }}
        >
          {analysisLoading ? "Running..." : "Run Analysis Test"}
        </button>
      </div>
    </header>
  );
}