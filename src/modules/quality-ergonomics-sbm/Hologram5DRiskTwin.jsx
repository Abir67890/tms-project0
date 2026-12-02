"use client";

import React, { useMemo, useState } from "react";

const C = {
  bg: "#050B18",
  panel: "rgba(15,23,42,.82)",
  line: "rgba(148,163,184,.24)",
  text: "#EAF2FF",
  muted: "#9FB0C8",
  cyan: "#22D3EE",
  blue: "#3B82F6",
  green: "#10B981",
  amber: "#F59E0B",
  red: "#F43F5E",
  violet: "#8B5CF6",
};

const NODES = [
  { id: "neck", label: "Cou / cervicales", x: 0, y: 1.72, z: 0, base: 76 },
  { id: "shoulderL", label: "Épaule gauche", x: -0.30, y: 1.52, z: 0, base: 82 },
  { id: "shoulderR", label: "Épaule droite", x: 0.30, y: 1.52, z: 0, base: 82 },
  { id: "trunk", label: "Dos / lombaires", x: 0, y: 1.20, z: 0, base: 88 },
  { id: "wristL", label: "Poignet gauche", x: -0.56, y: 1.08, z: 0, base: 84 },
  { id: "wristR", label: "Poignet droit", x: 0.56, y: 1.08, z: 0, base: 84 },
  { id: "handL", label: "Main gauche", x: -0.64, y: 0.95, z: 0, base: 78 },
  { id: "handR", label: "Main droite", x: 0.64, y: 0.95, z: 0, base: 78 },
  { id: "kneeL", label: "Genou gauche", x: -0.18, y: 0.55, z: 0, base: 56 },
  { id: "kneeR", label: "Genou droit", x: 0.18, y: 0.55, z: 0, base: 56 },
];

const BONES = [
  ["neck", "trunk"],
  ["neck", "shoulderL"],
  ["neck", "shoulderR"],
  ["shoulderL", "wristL"],
  ["shoulderR", "wristR"],
  ["wristL", "handL"],
  ["wristR", "handR"],
  ["trunk", "kneeL"],
  ["trunk", "kneeR"],
];

const EVIDENCE = [
  {
    defect: "Dimension incorrecte",
    station: "Coupe textile",
    segment: "Dos · Épaules · Cou",
    action: "Table réglable + gabarit dimensionnel + double contrôle visuel.",
    proof: "Mesure dimensionnelle + photo poste + posture.",
    risk: 92,
  },
  {
    defect: "Couture irrégulière",
    station: "Assemblage",
    segment: "Poignet · Doigts · Cou",
    action: "Support avant-bras + rotation courte + standard guidage.",
    proof: "Vidéo main-poignet + contrôle couture.",
    risk: 86,
  },
  {
    defect: "Retouche répétée",
    station: "Transversal",
    segment: "Fatigue globale",
    action: "QRQC quotidien + DMAIC transversal + preuves standardisées.",
    proof: "Historique retouches + feedback opérateur.",
    risk: 95,
  },
];

function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(v) || 0));
}

function riskColor(v) {
  if (v >= 85) return C.red;
  if (v >= 70) return C.amber;
  if (v >= 55) return C.blue;
  return C.green;
}

function riskLabel(v) {
  if (v >= 85) return "Critique";
  if (v >= 70) return "Élevé";
  if (v >= 55) return "Modéré";
  return "Maîtrisé";
}

function scoreNode(node, hour, scenario, layer) {
  const fatigueDrift = hour * 4.2;
  const scenarioGain = scenario === "after" ? 22 : 0;

  let layerBoost = 0;
  if (layer === "fatigue") layerBoost = node.id === "trunk" || node.id === "neck" ? 12 : 4;
  if (layer === "quality") layerBoost = node.id.includes("wrist") || node.id.includes("hand") ? 10 : 5;
  if (layer === "proof") layerBoost = -8;

  return clamp(node.base + fatigueDrift + layerBoost - scenarioGain);
}

function AxisCard({ title, value, text, color }) {
  return (
    <div
      style={{
        border: `1px solid ${C.line}`,
        background: "rgba(15,23,42,.72)",
        borderRadius: 18,
        padding: 12,
      }}
    >
      <div style={{ color, fontSize: 11, fontWeight: 950, letterSpacing: ".12em", textTransform: "uppercase" }}>
        {title}
      </div>
      <strong style={{ display: "block", marginTop: 6, color, fontSize: 26 }}>{value}</strong>
      <p style={{ margin: "6px 0 0", color: C.muted, lineHeight: 1.45, fontSize: 12 }}>{text}</p>
    </div>
  );
}

export default function Hologram5DRiskTwin() {
  const [hour, setHour] = useState(5);
  const [rotation, setRotation] = useState(22);
  const [scenario, setScenario] = useState("current");
  const [layer, setLayer] = useState("tms");
  const [selected, setSelected] = useState(null);

  const nodes = useMemo(() => {
    return NODES.map((node) => {
      const risk = Math.round(scoreNode(node, hour, scenario, layer));
      return {
        ...node,
        risk,
        color: riskColor(risk),
        labelRisk: riskLabel(risk),
      };
    });
  }, [hour, scenario, layer]);

  const nodeMap = useMemo(() => {
    const map = {};
    nodes.forEach((n) => {
      map[n.id] = n;
    });
    return map;
  }, [nodes]);

  const globalRisk = Math.round(nodes.reduce((s, n) => s + n.risk, 0) / nodes.length);
  const proofIndex = scenario === "after" ? 86 : 48;
  const roi = scenario === "after" ? 72 : 38;

  function project(node) {
    const angle = (rotation * Math.PI) / 180;
    const rx = node.x * Math.cos(angle) - node.z * Math.sin(angle);
    const rz = node.x * Math.sin(angle) + node.z * Math.cos(angle);
    const scale = 185 / (2.15 + rz);
    return {
      x: 390 + rx * scale,
      y: 365 - node.y * scale,
      scale,
    };
  }

  return (
    <section
      style={{
        borderRadius: 34,
        border: `1px solid ${C.line}`,
        background:
          "radial-gradient(circle at 18% 0%, rgba(34,211,238,.22), transparent 30%), radial-gradient(circle at 90% 10%, rgba(139,92,246,.16), transparent 32%), linear-gradient(135deg,#020617,#0F172A 48%,#111827)",
        color: C.text,
        padding: 20,
        boxShadow: "0 28px 90px rgba(2,6,23,.38)",
      }}
    >
      <header
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0,1fr) auto",
          gap: 14,
          alignItems: "center",
        }}
      >
        <div>
          <p
            style={{
              margin: 0,
              color: C.cyan,
              fontSize: 11,
              fontWeight: 950,
              letterSpacing: ".16em",
              textTransform: "uppercase",
            }}
          >
            Hologramme 5D · Body Twin · Time Drift · Risk Intelligence
          </p>
          <h2 style={{ margin: "6px 0 0", fontSize: 42, letterSpacing: "-.06em", lineHeight: 1 }}>
            Hologramme 5D Risk Twin
          </h2>
          <p style={{ margin: "10px 0 0", color: C.muted, lineHeight: 1.65, maxWidth: 1050 }}>
            5D = corps 3D + temps + intelligence risque. La taille et la couleur des zones changent selon l’heure,
            le scénario prévention, la couche d’analyse et le niveau TMS/qualité/preuve.
          </p>
        </div>

        <div style={{ textAlign: "right" }}>
          <strong style={{ display: "block", fontSize: 38, color: riskColor(globalRisk) }}>
            {globalRisk}/100
          </strong>
          <span style={{ color: C.muted }}>{riskLabel(globalRisk)}</span>
        </div>
      </header>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 12, marginTop: 16 }}>
        <AxisCard title="3D Body" value={`${nodes.length} zones`} text="Segments corporels projetés en espace 3D." color={C.cyan} />
        <AxisCard title="4D Time" value={`H+${hour}`} text="Fatigue drift simulée pendant le poste." color={C.amber} />
        <AxisCard title="5D Risk" value={`${globalRisk}/100`} text="Score combiné TMS, qualité et charge." color={riskColor(globalRisk)} />
        <AxisCard title="Proof/ROI" value={`${proofIndex}%`} text={`ROI prévention estimé : ${roi}%.`} color={C.green} />
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 340px", gap: 16, marginTop: 16 }}>
        <div style={{ border: `1px solid ${C.line}`, borderRadius: 28, overflow: "hidden", background: "rgba(2,6,23,.46)" }}>
          <svg viewBox="0 0 780 470" style={{ width: "100%", display: "block" }}>
            <defs>
              <filter id="glow5d">
                <feDropShadow dx="0" dy="0" stdDeviation="7" floodColor="#22D3EE" floodOpacity=".32" />
              </filter>
              <radialGradient id="floor5d" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(34,211,238,.26)" />
                <stop offset="100%" stopColor="rgba(34,211,238,0)" />
              </radialGradient>
            </defs>

            <ellipse cx="390" cy="405" rx="260" ry="42" fill="url(#floor5d)" />
            <circle cx="390" cy="405" r="240" fill="none" stroke="rgba(34,211,238,.20)" strokeDasharray="8 12" />
            <circle cx="390" cy="405" r="170" fill="none" stroke="rgba(139,92,246,.18)" strokeDasharray="5 10" />

            {BONES.map(([a, b]) => {
              const na = nodeMap[a];
              const nb = nodeMap[b];
              if (!na || !nb) return null;
              const pa = project(na);
              const pb = project(nb);
              return (
                <line
                  key={`${a}-${b}`}
                  x1={pa.x}
                  y1={pa.y}
                  x2={pb.x}
                  y2={pb.y}
                  stroke="rgba(226,232,240,.52)"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
              );
            })}

            {nodes.map((node) => {
              const p = project(node);
              const r = Math.max(10, 10 + node.risk / 5);
              const active = selected?.id === node.id;

              return (
                <g key={node.id} onClick={() => setSelected(node)} style={{ cursor: "pointer" }} filter="url(#glow5d)">
                  <circle cx={p.x} cy={p.y} r={r + (active ? 7 : 0)} fill={node.color} opacity={active ? ".98" : ".78"} />
                  <circle cx={p.x - r * 0.25} cy={p.y - r * 0.3} r={Math.max(3, r * 0.22)} fill="rgba(255,255,255,.82)" />
                  <text x={p.x + r + 10} y={p.y - 5} fill="#EAF2FF" fontSize="11" fontWeight="900">
                    {node.label}
                  </text>
                  <text x={p.x + r + 10} y={p.y + 10} fill={node.color} fontSize="11" fontWeight="950">
                    {node.risk}/100
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <aside style={{ display: "grid", gap: 12 }}>
          <div style={panelStyle}>
            <label style={labelStyle}>
              Temps / fatigue drift : H+{hour}
              <input type="range" min="0" max="8" value={hour} onChange={(e) => setHour(Number(e.target.value))} />
            </label>
          </div>

          <div style={panelStyle}>
            <label style={labelStyle}>
              Rotation 3D : {rotation}°
              <input type="range" min="-65" max="65" value={rotation} onChange={(e) => setRotation(Number(e.target.value))} />
            </label>
          </div>

          <div style={panelStyle}>
            <div style={{ color: C.muted, fontSize: 12, fontWeight: 900, marginBottom: 8 }}>Scénario</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {[
                ["current", "Actuel"],
                ["after", "Après prévention"],
              ].map(([id, name]) => (
                <button key={id} onClick={() => setScenario(id)} style={buttonStyle(scenario === id)}>
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div style={panelStyle}>
            <div style={{ color: C.muted, fontSize: 12, fontWeight: 900, marginBottom: 8 }}>Couche d’analyse</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {[
                ["tms", "TMS"],
                ["quality", "Qualité"],
                ["fatigue", "Fatigue"],
                ["proof", "Preuve"],
              ].map(([id, name]) => (
                <button key={id} onClick={() => setLayer(id)} style={buttonStyle(layer === id)}>
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div style={panelStyle}>
            <h3 style={{ margin: "0 0 8px", color: C.text }}>Zone sélectionnée</h3>
            {selected ? (
              <>
                <strong style={{ color: selected.color, fontSize: 28 }}>{selected.risk}/100</strong>
                <p style={{ margin: "8px 0 0", color: C.text }}>{selected.label}</p>
                <p style={{ margin: "4px 0 0", color: C.muted }}>{selected.labelRisk}</p>
              </>
            ) : (
              <p style={{ margin: 0, color: C.muted }}>Clique sur une zone du corps.</p>
            )}
          </div>
        </aside>
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 12, marginTop: 16 }}>
        {EVIDENCE.map((item) => (
          <div key={item.defect} style={panelStyle}>
            <strong style={{ color: riskColor(item.risk), fontSize: 18 }}>{item.defect}</strong>
            <p style={{ margin: "8px 0 0", color: C.muted, lineHeight: 1.5 }}>
              {item.station} · {item.segment}
            </p>
            <p style={{ margin: "8px 0 0", color: C.text, lineHeight: 1.5 }}>
              <b>Action :</b> {item.action}
            </p>
            <p style={{ margin: "6px 0 0", color: C.muted, lineHeight: 1.5 }}>
              <b>Preuve :</b> {item.proof}
            </p>
          </div>
        ))}
      </section>
    </section>
  );
}

const panelStyle = {
  border: `1px solid ${C.line}`,
  background: C.panel,
  borderRadius: 20,
  padding: 12,
};

const labelStyle = {
  display: "grid",
  gap: 8,
  color: C.muted,
  fontSize: 12,
  fontWeight: 900,
};

function buttonStyle(active) {
  return {
    border: active ? "1px solid transparent" : `1px solid ${C.line}`,
    background: active ? `linear-gradient(135deg, ${C.cyan}, ${C.blue})` : "rgba(15,23,42,.75)",
    color: "#fff",
    borderRadius: 999,
    padding: "8px 10px",
    cursor: "pointer",
    fontWeight: 900,
  };
}