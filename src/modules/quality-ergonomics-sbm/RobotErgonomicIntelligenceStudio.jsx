"use client";

import React, { useMemo, useState } from "react";

const C = {
  ink: "#0F172A",
  text: "#243044",
  muted: "#64748B",
  line: "rgba(148,163,184,.28)",
  blue: "#2563EB",
  cyan: "#06B6D4",
  green: "#059669",
  amber: "#D97706",
  red: "#E11D48",
  violet: "#7C3AED",
  rose: "#F43F5E",
  night: "#020617",
  navy: "#0F172A",
  soft: "#F8FAFC",
};

const SENSOR_MODEL = [
  {
    id: "posture",
    title: "Posture",
    metric: "Angle articulaire",
    theory: "ISO 11226 · RULA · REBA",
    interpretation: "Détecte flexion du cou, tronc, épaules et poignet hors zone neutre.",
  },
  {
    id: "force",
    title: "Force",
    metric: "Effort / charge",
    theory: "NIOSH · ISO 11228",
    interpretation: "Relie manutention, traction textile, poids matière et contrainte lombaire.",
  },
  {
    id: "repetition",
    title: "Répétition",
    metric: "Cycles / minute",
    theory: "OCRA · gestes répétitifs",
    interpretation: "Mesure la charge cumulative sur poignets, doigts, épaules et cou.",
  },
  {
    id: "fatigue",
    title: "Fatigue drift",
    metric: "Dérive H+",
    theory: "Cumulative load model",
    interpretation: "Montre l’augmentation du risque entre début et fin de poste.",
  },
  {
    id: "proof",
    title: "Preuve terrain",
    metric: "Photo / vidéo / mesure",
    theory: "QRQC · CAPA · PDCA",
    interpretation: "Transforme le diagnostic en décision vérifiable et traçable.",
  },
];

const THEORETICAL_MODELS = [
  {
    title: "Modèle Biomécanique",
    formula: "Risque = posture × durée × répétition × force × récupération",
    explanation: "Le risque TMS augmente lorsque l’articulation reste loin de la zone neutre, avec répétition et faible récupération.",
  },
  {
    title: "Modèle Prescrit / Réel",
    formula: "Écart = activité réelle - activité prescrite",
    explanation: "Le robot compare le geste attendu au geste observé : recalage tissu, flexion, retouche, micro-arrêts.",
  },
  {
    title: "Modèle QRQC / CAPA",
    formula: "Preuve → cause racine → action → contrôle J+30",
    explanation: "La correction est acceptée seulement si une preuve terrain et un contrôle d’efficacité existent.",
  },
];

function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(v) || 0));
}

function rpn(d) {
  return Math.round((Number(d.frequency || 0) * Number(d.severity || 0) * Number(d.detectability || 1)) / 100);
}

function risk(d) {
  return clamp(Math.round(
    Number(d.severity || 0) * 0.22 +
    Number(d.qualityImpact || d.severity || 0) * 0.20 +
    Number(d.ergoImpact || d.severity || 0) * 0.24 +
    Number(d.costImpact || 0) * 0.12 +
    Number(d.cycleDelta || 0) * 0.10 +
    rpn(d) * 0.12
  ));
}

function tone(v) {
  if (v >= 85) return C.red;
  if (v >= 70) return C.amber;
  if (v >= 55) return C.blue;
  return C.green;
}

function label(v) {
  if (v >= 85) return "Critique";
  if (v >= 70) return "Élevé";
  if (v >= 55) return "Modéré";
  return "Maîtrisé";
}

function segmentScores(active, timeHour, scenario) {
  const base = risk(active);
  const drift = timeHour * 3.1;
  const gain = scenario === "after" ? Number(active.gain || 20) : 0;
  const score = clamp(base + drift - gain);

  const body = active.body || [];

  const scoreFor = (key, fallback) => {
    if (body.includes(key)) return Math.round(score);
    if (key === "shoulder" && body.includes("neck")) return Math.round(score * 0.78);
    if (key === "hand" && body.includes("wrist")) return Math.round(score * 0.82);
    if (key === "trunk" && body.includes("fatigue")) return Math.round(score * 0.90);
    return fallback;
  };

  return {
    global: Math.round(score),
    neck: scoreFor("neck", 34),
    shoulder: scoreFor("shoulder", 38),
    trunk: scoreFor("trunk", 42),
    elbow: scoreFor("elbow", 28),
    wrist: scoreFor("wrist", 30),
    hand: scoreFor("hand", 28),
    knee: scoreFor("knee", 24),
    fatigue: body.includes("fatigue") ? Math.round(score) : 35,
  };
}

function Card({ children, color = C.blue, dark = false, style }) {
  return (
    <section
      style={{
        border: dark ? "1px solid rgba(255,255,255,.14)" : "1px solid rgba(15,23,42,.12)",
        borderTop: `5px solid ${color}`,
        borderRadius: 30,
        padding: 18,
        background: dark
          ? "linear-gradient(180deg,rgba(15,23,42,.88),rgba(2,6,23,.92))"
          : "linear-gradient(180deg,#FFFFFF,#F8FAFC)",
        color: dark ? "#EAF2FF" : C.ink,
        boxShadow: dark ? "0 28px 90px rgba(0,0,0,.36)" : "0 20px 58px rgba(15,23,42,.10)",
        ...style,
      }}
    >
      {children}
    </section>
  );
}

function Badge({ children, color = C.blue }) {
  return (
    <span
      style={{
        display: "inline-flex",
        borderRadius: 999,
        padding: "6px 10px",
        background: `${color}18`,
        color,
        fontSize: 10,
        fontWeight: 950,
        letterSpacing: ".09em",
        textTransform: "uppercase",
      }}
    >
      {children}
    </span>
  );
}

function Mini({ label, value, color = C.blue, hint }) {
  return (
    <div style={{ border: "1px solid rgba(15,23,42,.12)", borderRadius: 20, padding: 14, background: "#FFFFFF" }}>
      <div style={{ color: C.muted, fontSize: 10, fontWeight: 950, letterSpacing: ".1em", textTransform: "uppercase" }}>{label}</div>
      <strong style={{ display: "block", marginTop: 7, color, fontSize: 30, lineHeight: 1 }}>{value}</strong>
      {hint && <p style={{ margin: "8px 0 0", color: C.text, fontSize: 12, lineHeight: 1.45 }}>{hint}</p>}
    </div>
  );
}

function RobotAnatomicalMap({ active, timeHour, scenario, selectedSegment, setSelectedSegment }) {
  const s = segmentScores(active, timeHour, scenario);
  const score = s.global;

  const segments = [
    ["neck", "Cou", s.neck, 490, 118],
    ["shoulder", "Épaules", s.shoulder, 490, 188],
    ["trunk", "Dos", s.trunk, 490, 292],
    ["wrist", "Poignets", s.wrist, 310, 320],
    ["hand", "Mains", s.hand, 250, 400],
    ["knee", "Genoux", s.knee, 450, 500],
    ["fatigue", "Fatigue", s.fatigue, 710, 118],
  ];

  return (
    <svg viewBox="0 0 1280 720" style={{ width: "100%", display: "block" }}>
      <defs>
        <linearGradient id="robotBg" x1="0" x2="1">
          <stop offset="0%" stopColor="#06111F" />
          <stop offset="55%" stopColor="#10233F" />
          <stop offset="100%" stopColor="#111827" />
        </linearGradient>
        <linearGradient id="robotMetal" x1="0" x2="1">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="45%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#F8FAFC" />
        </linearGradient>
        <filter id="robotGlow">
          <feDropShadow dx="0" dy="0" stdDeviation="9" floodColor={tone(score)} floodOpacity=".46" />
        </filter>
        <filter id="robotShadow">
          <feDropShadow dx="0" dy="24" stdDeviation="22" floodOpacity=".42" />
        </filter>
      </defs>

      <rect width="1280" height="720" rx="34" fill="url(#robotBg)" />
      <circle cx="620" cy="360" r="300" fill="none" stroke="rgba(34,211,238,.10)" strokeWidth="2" />
      <circle cx="620" cy="360" r="210" fill="none" stroke="rgba(139,92,246,.11)" strokeWidth="2" strokeDasharray="12 12" />

      <text x="54" y="72" fill="#EAF2FF" fontSize="34" fontWeight="1000">Robot Ergonomique Intelligence</text>
      <text x="54" y="104" fill="#94A3B8" fontSize="14" fontWeight="800">
        Modèle robotique d’analyse : segments, capteurs, risque TMS, qualité, preuves et actions.
      </text>

      <g transform="translate(300 92)" filter="url(#robotShadow)">
        {/* Head */}
        <rect x="300" y="0" width="150" height="110" rx="36" fill="url(#robotMetal)" stroke="#0F172A" strokeWidth="4" />
        <circle cx="345" cy="48" r="14" fill="#0F172A" />
        <circle cx="405" cy="48" r="14" fill="#0F172A" />
        <rect x="344" y="78" width="62" height="10" rx="5" fill="#0F172A" />

        {/* Neck */}
        <rect x="354" y="110" width="42" height="44" rx="12" fill="#CBD5E1" stroke="#0F172A" strokeWidth="3" />

        {/* Torso */}
        <path d="M250 155 H500 L540 390 H210 Z" fill="#DBEAFE" stroke="#0F172A" strokeWidth="5" />
        <rect x="300" y="195" width="150" height="110" rx="28" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
        <circle cx="375" cy="250" r="46" fill="rgba(37,99,235,.14)" stroke="#2563EB" strokeWidth="5" />

        {/* Arms */}
        <path d="M250 180 C145 220 110 310 80 405" stroke="#CBD5E1" strokeWidth="40" strokeLinecap="round" fill="none" />
        <path d="M500 180 C610 220 650 310 690 405" stroke="#CBD5E1" strokeWidth="40" strokeLinecap="round" fill="none" />
        <circle cx="80" cy="405" r="32" fill="#E2E8F0" stroke="#0F172A" strokeWidth="4" />
        <circle cx="690" cy="405" r="32" fill="#E2E8F0" stroke="#0F172A" strokeWidth="4" />

        {/* Legs */}
        <path d="M320 390 C300 480 285 560 270 610" stroke="#CBD5E1" strokeWidth="42" strokeLinecap="round" fill="none" />
        <path d="M430 390 C460 480 480 560 500 610" stroke="#CBD5E1" strokeWidth="42" strokeLinecap="round" fill="none" />

        {/* Risk overlays */}
        <ellipse cx="375" cy="132" rx="75" ry="30" fill={tone(s.neck)} opacity=".38" filter="url(#robotGlow)" />
        <ellipse cx="250" cy="180" rx="92" ry="52" fill={tone(s.shoulder)} opacity=".28" />
        <ellipse cx="500" cy="180" rx="92" ry="52" fill={tone(s.shoulder)} opacity=".28" />
        <ellipse cx="375" cy="285" rx="116" ry="115" fill={tone(s.trunk)} opacity=".26" />
        <ellipse cx="80" cy="405" rx="46" ry="38" fill={tone(Math.max(s.wrist, s.hand))} opacity=".44" />
        <ellipse cx="690" cy="405" rx="46" ry="38" fill={tone(Math.max(s.wrist, s.hand))} opacity=".44" />
        <ellipse cx="270" cy="550" rx="45" ry="34" fill={tone(s.knee)} opacity=".35" />
        <ellipse cx="500" cy="550" rx="45" ry="34" fill={tone(s.knee)} opacity=".35" />
      </g>

      {/* Segment chips */}
      <g transform="translate(865 150)">
        <rect x="0" y="0" width="330" height="450" rx="30" fill="rgba(2,6,23,.66)" stroke="rgba(255,255,255,.16)" />
        <text x="24" y="42" fill="#67E8F9" fontSize="12" fontWeight="950" letterSpacing="2">SEGMENT RISK</text>
        {segments.map(([id, name, v], i) => {
          const y = 72 + i * 48;
          const active = selectedSegment === id;
          return (
            <g key={id} onClick={() => setSelectedSegment(id)} style={{ cursor: "pointer" }}>
              <rect x="22" y={y} width="286" height="34" rx="17" fill={active ? `${tone(v)}44` : "rgba(255,255,255,.08)"} stroke={active ? tone(v) : "rgba(255,255,255,.10)"} />
              <text x="38" y={y + 22} fill="#EAF2FF" fontSize="13" fontWeight="900">{name}</text>
              <rect x="132" y={y + 11} width="116" height="10" rx="5" fill="rgba(255,255,255,.14)" />
              <rect x="132" y={y + 11} width={Math.min(116, v * 1.16)} height="10" rx="5" fill={tone(v)} />
              <text x="264" y={y + 22} fill={tone(v)} fontSize="12" fontWeight="1000">{v}</text>
            </g>
          );
        })}
      </g>

      {/* Active diagnosis */}
      <g transform="translate(54 150)">
        <rect x="0" y="0" width="300" height="420" rx="30" fill="rgba(2,6,23,.62)" stroke="rgba(255,255,255,.16)" />
        <text x="24" y="42" fill="#67E8F9" fontSize="12" fontWeight="950" letterSpacing="2">ACTIVE DIAGNOSIS</text>
        <text x="24" y="92" fill={tone(score)} fontSize="46" fontWeight="1000">{score}/100</text>
        <text x="24" y="124" fill="#EAF2FF" fontSize="20" fontWeight="950">{label(score)}</text>
        <text x="24" y="168" fill="#94A3B8" fontSize="13" fontWeight="800">{String(active.defect || "").slice(0, 30)}</text>
        <text x="24" y="196" fill="#94A3B8" fontSize="13" fontWeight="800">{String(active.station || "").slice(0, 30)}</text>
        <text x="24" y="224" fill="#94A3B8" fontSize="13" fontWeight="800">{String(active.segment || "").slice(0, 30)}</text>
        <rect x="24" y="258" width="230" height="12" rx="6" fill="rgba(255,255,255,.14)" />
        <rect x="24" y="258" width={Math.min(230, score * 2.3)} height="12" rx="6" fill={tone(score)} />
        <text x="24" y="318" fill="#EAF2FF" fontSize="13" fontWeight="900">Action robotisée</text>
        <text x="24" y="344" fill="#94A3B8" fontSize="12" fontWeight="750">{String(active.action || "").slice(0, 36)}</text>
        <text x="24" y="366" fill="#94A3B8" fontSize="12" fontWeight="750">{String(active.action || "").slice(36, 72)}</text>
      </g>
    </svg>
  );
}

function SensorMatrix({ active, timeHour, scenario }) {
  const global = segmentScores(active, timeHour, scenario).global;

  return (
    <section style={{ display: "grid", gridTemplateColumns: "repeat(5,minmax(0,1fr))", gap: 12 }}>
      {SENSOR_MODEL.map((sensor, i) => {
        const sensorScore = clamp(global - i * 5 + (sensor.id === "proof" ? -12 : 6));
        return (
          <Card key={sensor.id} color={tone(sensorScore)}>
            <Badge color={tone(sensorScore)}>{sensor.title}</Badge>
            <h3 style={{ margin: "10px 0 6px", fontSize: 20 }}>{sensor.metric}</h3>
            <p style={p}><b>Référence :</b> {sensor.theory}</p>
            <p style={p}>{sensor.interpretation}</p>
            <div style={{ height: 12, borderRadius: 999, background: "#E5E7EB", overflow: "hidden" }}>
              <div style={{ width: `${sensorScore}%`, height: "100%", background: tone(sensorScore) }} />
            </div>
            <strong style={{ display: "block", marginTop: 8, color: tone(sensorScore), fontSize: 24 }}>{sensorScore}/100</strong>
          </Card>
        );
      })}
    </section>
  );
}

function TheoryModels() {
  return (
    <section style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 12 }}>
      {THEORETICAL_MODELS.map((m, i) => (
        <Card key={m.title} color={[C.blue, C.violet, C.green][i]}>
          <Badge color={[C.blue, C.violet, C.green][i]}>{m.title}</Badge>
          <h3 style={{ margin: "12px 0 8px", fontSize: 21 }}>{m.formula}</h3>
          <p style={p}>{m.explanation}</p>
        </Card>
      ))}
    </section>
  );
}

function RiskArchitectureSchema({ active }) {
  const v = risk(active);
  const nodes = [
    ["Données", "Photo · vidéo · mesure", C.cyan],
    ["Robot", "Segmentation corporelle", C.blue],
    ["Analyse", "Posture · force · répétition", C.violet],
    ["Risque", `${v}/100 · ${label(v)}`, tone(v)],
    ["Action", active.action || "CAPA", C.green],
  ];

  return (
    <svg viewBox="0 0 1180 360" style={{ width: "100%", display: "block" }}>
      <defs>
        <marker id="robotArrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto">
          <path d="M0 0 L9 4.5 L0 9 Z" fill="#0F172A" />
        </marker>
      </defs>
      <rect x="24" y="24" width="1132" height="280" rx="34" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="58" y="72" fill="#0F172A" fontSize="27" fontWeight="1000">Architecture robotique d’analyse ergonomique</text>
      <text x="58" y="100" fill="#64748B" fontSize="13" fontWeight="850">Pipeline : données terrain → robot biomécanique → scoring → décision CAPA.</text>

      {nodes.map(([title, text, color], i) => {
        const x = 58 + i * 220;
        return (
          <g key={title}>
            <rect x={x} y="150" width="168" height="96" rx="24" fill={`${color}18`} stroke={color} strokeWidth="2" />
            <text x={x + 84} y="185" textAnchor="middle" fill="#0F172A" fontSize="15" fontWeight="1000">{title}</text>
            <text x={x + 84} y="213" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="850">{String(text).slice(0, 30)}</text>
            {i < nodes.length - 1 && <path d={`M${x + 168} 198 H${x + 220}`} stroke="#0F172A" strokeWidth="3" markerEnd="url(#robotArrow)" />}
          </g>
        );
      })}
    </svg>
  );
}

function FatigueDriftChart({ active, scenario }) {
  const base = risk(active);
  const points = Array.from({ length: 9 }, (_, h) => ({
    h,
    current: clamp(base + h * 3.1 + (h > 6 ? 5 : 0)),
    after: clamp(base - Number(active.gain || 20) + h * 1.3),
  }));

  const mapX = (h) => 90 + h * 120;
  const mapY = (v) => 330 - v * 2.35;
  const path = (key) => points.map((p, i) => `${i === 0 ? "M" : "L"}${mapX(p.h)},${mapY(p[key])}`).join(" ");

  return (
    <svg viewBox="0 0 1180 430" style={{ width: "100%", display: "block" }}>
      <rect x="24" y="24" width="1132" height="360" rx="34" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="58" y="72" fill="#0F172A" fontSize="27" fontWeight="1000">Fatigue drift · prédiction robotique H0 → H8</text>
      <text x="58" y="100" fill="#64748B" fontSize="13" fontWeight="850">Comparaison scénario actuel vs après prévention.</text>

      <rect x="90" y={mapY(100)} width="960" height={mapY(85) - mapY(100)} fill="rgba(225,29,72,.08)" />
      <rect x="90" y={mapY(85)} width="960" height={mapY(70) - mapY(85)} fill="rgba(217,119,6,.08)" />

      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          <line x1="90" x2="1050" y1={mapY(v)} y2={mapY(v)} stroke="#E2E8F0" strokeDasharray="5 8" />
          <text x="58" y={mapY(v) + 4} fill="#64748B" fontSize="10" fontWeight="850">{v}</text>
        </g>
      ))}

      <line x1="90" y1="330" x2="1050" y2="330" stroke="#0F172A" strokeWidth="2" />
      <line x1="90" y1="95" x2="90" y2="330" stroke="#0F172A" strokeWidth="2" />

      <path d={path("current")} fill="none" stroke={C.red} strokeWidth="5" strokeLinecap="round" />
      <path d={path("after")} fill="none" stroke={C.green} strokeWidth="5" strokeLinecap="round" strokeDasharray="12 8" />

      {points.map((p) => (
        <g key={p.h}>
          <text x={mapX(p.h)} y="360" textAnchor="middle" fill="#0F172A" fontSize="10" fontWeight="950">H{p.h}</text>
          <circle cx={mapX(p.h)} cy={mapY(p.current)} r="6" fill={C.red} stroke="#fff" strokeWidth="3" />
          <circle cx={mapX(p.h)} cy={mapY(p.after)} r="6" fill={C.green} stroke="#fff" strokeWidth="3" />
        </g>
      ))}

      <text x="890" y="72" fill={scenario === "after" ? C.green : C.red} fontSize="15" fontWeight="950">
        Scénario actif : {scenario === "after" ? "Après prévention" : "Actuel"}
      </text>
    </svg>
  );
}

function SegmentRiskTable({ active, timeHour, scenario }) {
  const s = segmentScores(active, timeHour, scenario);
  const rows = [
    ["Cou", s.neck, "Flexion cervicale, vision proche, fatigue attentionnelle"],
    ["Épaules", s.shoulder, "Élévation, abduction, maintien statique"],
    ["Dos", s.trunk, "Flexion tronc, torsion, charge textile"],
    ["Poignets", s.wrist, "Déviation, guidage, répétition fine"],
    ["Mains", s.hand, "Pince, précision, pression tissu"],
    ["Genoux", s.knee, "Flexion, appuis, ajustements bas"],
    ["Fatigue", s.fatigue, "Dérive fin poste, baisse récupération"],
  ];

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, minWidth: 920 }}>
        <thead>
          <tr>
            {["Segment", "Score", "Niveau", "Lecture robotique", "Action"].map((h) => (
              <th key={h} style={th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([segment, score, reading]) => (
            <tr key={segment}>
              <td style={td}><b>{segment}</b></td>
              <td style={{ ...td, color: tone(score), fontWeight: 1000 }}>{score}/100</td>
              <td style={td}><Badge color={tone(score)}>{label(score)}</Badge></td>
              <td style={td}>{reading}</td>
              <td style={td}>{score >= 70 ? "Action immédiate : réduire contrainte + preuve terrain." : "Surveillance et standardisation."}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const h2 = { margin: "8px 0 12px", color: C.ink, fontSize: 26, letterSpacing: "-.045em", fontWeight: 1000 };
const p = { color: C.text, lineHeight: 1.65, fontSize: 14 };
const th = { background: "linear-gradient(135deg,#0F172A,#1D4ED8)", color: "#fff", padding: 12, textAlign: "left", fontWeight: 950, fontSize: 12 };
const td = { borderBottom: "1px solid rgba(15,23,42,.10)", padding: 12, verticalAlign: "top", color: C.text, background: "#fff", fontSize: 12 };
const primaryButton = { border: 0, borderRadius: 999, minHeight: 42, padding: "0 14px", background: `linear-gradient(135deg, ${C.navy}, ${C.blue})`, color: "#fff", fontWeight: 950, cursor: "pointer" };

export default function RobotErgonomicIntelligenceStudio({ defects = [] }) {
  const [selectedId, setSelectedId] = useState(defects[0]?.id || "");
  const [timeHour, setTimeHour] = useState(3);
  const [scenario, setScenario] = useState("current");
  const [view, setView] = useState("robot");
  const [selectedSegment, setSelectedSegment] = useState("trunk");

  const active = defects.find((d) => d.id === selectedId) || defects[0] || {};
  const s = segmentScores(active, timeHour, scenario);

  const sorted = [...defects].sort((a, b) => risk(b) - risk(a));

  return (
    <section style={{ display: "grid", gap: 14 }}>
      <section
        style={{
          borderRadius: 38,
          padding: 24,
          background:
            "radial-gradient(circle at 12% 0%, rgba(6,182,212,.22), transparent 32%), radial-gradient(circle at 90% 8%, rgba(124,58,237,.18), transparent 34%), linear-gradient(135deg,#020617,#0F172A 56%,#111827)",
          color: "#EAF2FF",
          boxShadow: "0 32px 100px rgba(2,6,23,.42)",
        }}
      >
        <Badge color={C.cyan}>Robot · Digital Ergonomics Twin</Badge>
        <h1 style={{ margin: "8px 0 0", fontSize: "clamp(42px,6vw,86px)", lineHeight: .88, letterSpacing: "-.085em" }}>
          Robot Ergonomique Intelligence Studio
        </h1>
        <p style={{ maxWidth: 1180, margin: "14px 0 0", color: "#BED3EA", lineHeight: 1.7, fontWeight: 700 }}>
          Robot biomécanique détaillé : analyse segmentaire, capteurs théoriques, modèles scientifiques, risques TMS, fatigue drift, preuves et actions CAPA.
        </p>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
          {[
            ["robot", "Robot Map"],
            ["sensors", "Capteurs"],
            ["models", "Modèles théoriques"],
            ["drift", "Fatigue Drift"],
            ["table", "Analyse segmentaire"],
          ].map(([id, name]) => (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              style={{
                border: view === id ? "1px solid transparent" : "1px solid rgba(255,255,255,.18)",
                background: view === id ? "linear-gradient(135deg,#06B6D4,#2563EB)" : "rgba(255,255,255,.10)",
                color: "#fff",
                borderRadius: 999,
                minHeight: 42,
                padding: "0 14px",
                cursor: "pointer",
                fontWeight: 950,
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </section>

      <Card color={tone(s.global)}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5,minmax(0,1fr))", gap: 10 }}>
          <Mini label="Risque robot" value={`${s.global}/100`} color={tone(s.global)} />
          <Mini label="Défaut actif" value={active.family || active.defect || "—"} color={tone(s.global)} />
          <Mini label="Poste" value={active.station || "—"} color={C.blue} />
          <Mini label="Temps" value={`H+${timeHour}`} color={C.violet} />
          <Mini label="Scénario" value={scenario === "after" ? "Après" : "Actuel"} color={scenario === "after" ? C.green : C.amber} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1.2fr", gap: 12, marginTop: 14, alignItems: "end" }}>
          <label style={{ display: "grid", gap: 6, color: C.muted, fontSize: 12, fontWeight: 900 }}>
            Temps / fatigue drift : H+{timeHour}
            <input type="range" min="0" max="8" value={timeHour} onChange={(e) => setTimeHour(Number(e.target.value))} />
          </label>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" onClick={() => setScenario("current")} style={{ ...primaryButton, background: scenario === "current" ? C.amber : C.navy }}>
              Actuel
            </button>
            <button type="button" onClick={() => setScenario("after")} style={{ ...primaryButton, background: scenario === "after" ? C.green : C.navy }}>
              Après prévention
            </button>
          </div>

          <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} style={{
            border: "1px solid rgba(15,23,42,.14)",
            borderRadius: 14,
            padding: "11px 12px",
            color: C.ink,
            background: "#fff",
            outline: "none",
            fontWeight: 850,
          }}>
            {sorted.map((d) => <option key={d.id} value={d.id}>{d.defect} · {d.station} · {risk(d)}/100</option>)}
          </select>
        </div>
      </Card>

      {view === "robot" && (
        <Card color={tone(s.global)} dark>
          <RobotAnatomicalMap
            active={active}
            timeHour={timeHour}
            scenario={scenario}
            selectedSegment={selectedSegment}
            setSelectedSegment={setSelectedSegment}
          />
        </Card>
      )}

      {view === "sensors" && <SensorMatrix active={active} timeHour={timeHour} scenario={scenario} />}

      {view === "models" && (
        <section style={{ display: "grid", gap: 14 }}>
          <TheoryModels />
          <Card color={C.cyan}><RiskArchitectureSchema active={active} /></Card>
        </section>
      )}

      {view === "drift" && (
        <Card color={C.red}>
          <FatigueDriftChart active={active} scenario={scenario} />
        </Card>
      )}

      {view === "table" && (
        <Card color={tone(s.global)}>
          <h2 style={h2}>Analyse segmentaire robotique</h2>
          <p style={p}>Lecture complète par segment : score, niveau, interprétation et action recommandée.</p>
          <SegmentRiskTable active={active} timeHour={timeHour} scenario={scenario} />
        </Card>
      )}

      <Card color={tone(s.global)}>
        <Badge color={tone(s.global)}>Interprétation robot</Badge>
        <h2 style={h2}>{active.defect}</h2>
        <p style={p}><b>Cause terrain :</b> {active.cause}</p>
        <p style={p}><b>Modèle robotique :</b> le robot relie le défaut produit au geste réel, au segment corporel exposé, puis à l’action CAPA vérifiable.</p>
        <p style={p}><b>Action recommandée :</b> {active.action}</p>
        <p style={p}><b>Preuve attendue :</b> {active.proof}</p>
      </Card>
    </section>
  );
}