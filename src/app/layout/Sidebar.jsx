import React, { useState } from "react";

const items = [
  { icon: "◈", label: "Dashboard" },
  { icon: "◉", label: "Video" },
  { icon: "△", label: "Operators" },
  { icon: "▣", label: "Prescrit/Réel" },
  { icon: "◎", label: "Psychosocial" },
  { icon: "✦", label: "Reports" },
  { icon: "◌", label: "ROI" },
  { icon: "⚙", label: "Settings" },
];

export default function Sidebar() {
  const [active, setActive] = useState("Dashboard");

  return (
    <aside className="ea-sidebar">
      <div className="ea-brand">
        <div className="ea-brand-mark">EA</div>
        <div>
          <div className="ea-brand-title">ErgoAI</div>
          <div className="ea-brand-sub">TMS Cockpit</div>
        </div>
      </div>

      <div className="ea-sidebar-section">Workspace</div>

      <nav className="ea-nav">
        {items.map((item) => (
          <button
            key={item.label}
            className={`ea-nav-item ${active === item.label ? "active" : ""}`}
            onClick={() => setActive(item.label)}
            type="button"
          >
            <span className="ea-nav-icon">{item.icon}</span>
            <span className="ea-nav-label">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="ea-sidebar-footer">
        <div className="ea-user-card">
          <div className="ea-user-avatar">AB</div>
          <div>
            <div className="ea-user-name">Analyst</div>
            <div className="ea-user-role">Ergonomics Lead</div>
          </div>
        </div>
      </div>
    </aside>
  );
}