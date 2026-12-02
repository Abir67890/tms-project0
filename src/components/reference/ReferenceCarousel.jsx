"use client";

import React from "react";
import { REFERENCE_MEDIA_LIBRARY } from "../../data/referenceMedia";

export default function ReferenceCarousel({ moduleKey }) {
  const items = REFERENCE_MEDIA_LIBRARY.filter((item) => item.category === "reference-visual" && (!moduleKey || item.module === moduleKey || item.id.includes(moduleKey)));
  if (!items.length) return null;

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ fontSize: 13, fontWeight: 800, color: "#fafafa" }}>Références visuelles</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
        {items.map((item) => (
          <div
            key={item.id}
            style={{
              borderRadius: 16,
              border: "1px solid rgba(255,255,255,0.08)",
              background: "rgba(255,255,255,0.03)",
              overflow: "hidden",
            }}
          >
            <div style={{ position: "relative", paddingTop: "56%", background: "rgba(0,0,0,0.2)" }}>
              <img
                src={item.src}
                alt={item.title}
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <div style={{ padding: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: "#fafafa" }}>{item.title}</div>
              <div style={{ marginTop: 4, fontSize: 11, color: "var(--desktop-text-secondary)", lineHeight: 1.55 }}>{item.annotation}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
