import React from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function DesktopShell({ children, onRunAnalysis, analysisLoading }) {
  return (
    <div className="ea-shell">
      <Sidebar />
      <div className="ea-main">
        <Topbar onRunAnalysis={onRunAnalysis} analysisLoading={analysisLoading} />
        <main className="ea-content">{children}</main>
      </div>
    </div>
  );
}