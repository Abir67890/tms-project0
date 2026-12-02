"use client";

import React from "react";

function Card({ title, status, reason, children }) {
  const ready = status === "ready" || status === "active" || status === "measured" || status === "documented";
  return (
    <div style={{ borderRadius: 16, padding: 14, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.03)", minHeight: 140 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: "#fafafa" }}>{title}</div>
        <div
          style={{
            padding: "4px 8px",
            borderRadius: 999,
            background: ready ? "rgba(131,231,255,0.14)" : "rgba(255,176,107,0.14)",
            color: ready ? "#83e7ff" : "#ffb06b",
            fontSize: 10,
            fontWeight: 800,
          }}
        >
          {ready ? "ready" : "waiting evidence"}
        </div>
      </div>
      {ready ? children : <div style={{ fontSize: 12, color: "var(--desktop-text-secondary)", lineHeight: 1.6 }}>{reason || "No measured evidence is available for this module yet."}</div>}
    </div>
  );
}

export function FuturePanel({ title, data, render }) {
  return (
    <Card title={title} status={data?.status} reason={data?.reason}>
      {render?.(data)}
    </Card>
  );
}

export function FutureGrid({ panels }) {
  return (
    <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
      {panels.map((panel) => (
        <FuturePanel key={panel.title} title={panel.title} data={panel.data} render={panel.render} />
      ))}
    </div>
  );
}

