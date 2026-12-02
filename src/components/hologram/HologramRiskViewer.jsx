"use client";

import React, { useEffect, useMemo, useState } from "react";
import { fetchHologramDemoScene } from "../../services/hologram3dApi";

const C = {
  bg: "#070b13",
  panel: "rgba(15,23,42,.82)",
  text: "#e5f2ff",
  muted: "#94a3b8",
  line: "rgba(148,163,184,.22)",
  cyan: "#22d3ee",
};

export default function HologramRiskViewer({ scene: sceneProp }) {
  const [scene, setScene] = useState(sceneProp || null);
  const [selected, setSelected] = useState(null);
  const [rotation, setRotation] = useState(18);

  useEffect(() => {
    if (sceneProp) {
      setScene(sceneProp);
      return;
    }

    fetchHologramDemoScene()
      .then(setScene)
      .catch((err) => {
        console.error("Hologram scene error", err);
      });
  }, [sceneProp]);

  const nodes = scene?.nodes || [];
  const bones = scene?.bones || [];

  const nodeById = useMemo(() => {
    const map = {};
    nodes.forEach((n) => {
      map[n.id] = n;
    });
    return map;
  }, [nodes]);

  function project(position) {
    const [x, y, z] = position;
    const angle = (rotation * Math.PI) / 180;
    const rx = x * Math.cos(angle) - z * Math.sin(angle);
    const rz = x * Math.sin(angle) + z * Math.cos(angle);
    const scale = 170 / (2.2 + rz);
    return {
      x: 360 + rx * scale,
      y: 340 - y * scale,
      scale,
    };
  }

  return (
    <section
      style={{
        borderRadius: 30,
        border: `1px solid ${C.line}`,
        background:
          "radial-gradient(circle at 30% 10%, rgba(34,211,238,.16), transparent 30%), linear-gradient(135deg,#020617,#0f172a)",
        color: C.text,
        padding: 18,
        boxShadow: "0 24px 70px rgba(0,0,0,.32)",
      }}
    >
      <header style={{ display: "flex", justifyContent: "space-between", gap: 14, alignItems: "center" }}>
        <div>
          <p style={{ margin: 0, color: C.cyan, fontSize: 11, fontWeight: 900, letterSpacing: ".14em", textTransform: "uppercase" }}>
            PyVista / Open3D / Three.js ready
          </p>
          <h2 style={{ margin: "6px 0 0", fontSize: 30, letterSpacing: "-.05em" }}>
            Hologram Risk Map 3D
          </h2>
          <p style={{ margin: "8px 0 0", color: C.muted }}>
            Carte 3D interactive des segments corporels exposés : rouge = critique, orange = élevé, vert = maîtrisé.
          </p>
        </div>

        <div style={{ textAlign: "right" }}>
          <strong style={{ display: "block", fontSize: 28, color: scene?.summary?.global_risk >= 85 ? "#ef4444" : "#22c55e" }}>
            {scene?.summary?.global_risk ?? "--"}/100
          </strong>
          <span style={{ color: C.muted }}>{scene?.summary?.risk_label || "Chargement"}</span>
        </div>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 320px", gap: 16, marginTop: 16 }}>
        <div style={{ border: `1px solid ${C.line}`, borderRadius: 24, background: "rgba(2,6,23,.48)", overflow: "hidden" }}>
          <svg viewBox="0 0 720 420" style={{ width: "100%", display: "block" }}>
            <defs>
              <filter id="holoGlow">
                <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#22d3ee" floodOpacity=".35" />
              </filter>
              <radialGradient id="floorGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(34,211,238,.22)" />
                <stop offset="100%" stopColor="rgba(34,211,238,0)" />
              </radialGradient>
            </defs>

            <ellipse cx="360" cy="350" rx="230" ry="38" fill="url(#floorGlow)" />
            <circle cx="360" cy="350" r="210" fill="none" stroke="rgba(34,211,238,.22)" strokeDasharray="8 10" />

            {bones.map(([a, b]) => {
              const na = nodeById[a];
              const nb = nodeById[b];
              if (!na || !nb) return null;
              const pa = project(na.position);
              const pb = project(nb.position);
              return (
                <line
                  key={`${a}-${b}`}
                  x1={pa.x}
                  y1={pa.y}
                  x2={pb.x}
                  y2={pb.y}
                  stroke="rgba(226,232,240,.55)"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              );
            })}

            {nodes.map((node) => {
              const p = project(node.position);
              const r = Math.max(8, node.radius * p.scale);
              const active = selected?.id === node.id;
              return (
                <g key={node.id} onClick={() => setSelected(node)} style={{ cursor: "pointer" }} filter="url(#holoGlow)">
                  <circle cx={p.x} cy={p.y} r={r + (active ? 7 : 0)} fill={node.color} opacity={active ? ".95" : ".78"} />
                  <circle cx={p.x - r * 0.25} cy={p.y - r * 0.3} r={Math.max(3, r * 0.22)} fill="rgba(255,255,255,.75)" />
                  <text x={p.x + r + 8} y={p.y - 4} fill="#e5f2ff" fontSize="10" fontWeight="800">
                    {node.label}
                  </text>
                  <text x={p.x + r + 8} y={p.y + 10} fill={node.color} fontSize="10" fontWeight="900">
                    {node.risk}/100
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <aside style={{ display: "grid", gap: 12 }}>
          <div style={{ border: `1px solid ${C.line}`, borderRadius: 20, padding: 12, background: C.panel }}>
            <label style={{ display: "grid", gap: 8, color: C.muted, fontSize: 12, fontWeight: 800 }}>
              Rotation hologramme
              <input
                type="range"
                min="-60"
                max="60"
                value={rotation}
                onChange={(e) => setRotation(Number(e.target.value))}
              />
            </label>
          </div>

          <div style={{ border: `1px solid ${C.line}`, borderRadius: 20, padding: 12, background: C.panel }}>
            <h3 style={{ margin: "0 0 8px", color: C.text }}>Segment sélectionné</h3>
            {selected ? (
              <>
                <strong style={{ color: selected.color, fontSize: 22 }}>{selected.risk}/100</strong>
                <p style={{ margin: "8px 0 0", color: C.text }}>{selected.label}</p>
                <p style={{ margin: "6px 0 0", color: C.muted }}>{selected.risk_label}</p>
              </>
            ) : (
              <p style={{ margin: 0, color: C.muted }}>Clique sur une zone corporelle.</p>
            )}
          </div>

          <div style={{ border: `1px solid ${C.line}`, borderRadius: 20, padding: 12, background: C.panel }}>
            <h3 style={{ margin: "0 0 8px", color: C.text }}>Moteurs disponibles</h3>
            <p style={{ margin: 0, color: C.muted, lineHeight: 1.55 }}>
              Pandas: {String(scene?.engine?.pandas)}<br />
              PyVista: {String(scene?.engine?.pyvista)}<br />
              Open3D: {String(scene?.engine?.open3d)}
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}