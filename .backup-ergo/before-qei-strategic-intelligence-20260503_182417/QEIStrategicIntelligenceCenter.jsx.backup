"use client";

import React, { useMemo, useRef, useState } from "react";

const C = {
  bg: "#F3F6FA",
  card: "#FFFFFF",
  ink: "#0F172A",
  text: "#273449",
  muted: "#64748B",
  line: "rgba(15,23,42,.12)",
  navy: "#0F172A",
  blue: "#1D4ED8",
  cyan: "#0891B2",
  green: "#059669",
  amber: "#D97706",
  red: "#DC2626",
  violet: "#7C3AED",
  slate: "#334155",
};

const DEFECTS = [
  {
    id: "dimension",
    nc: "NC-QE-001",
    defect: "Dimension incorrecte",
    station: "Coupe textile",
    family: "Coupe",
    operation: "Mesure · traçage · coupe grand format",
    frequency: 28,
    severity: 92,
    detectability: 2,
    qualityImpact: 94,
    ergoImpact: 90,
    costImpact: 88,
    cycleDelta: 26,
    proofRate: 42,
    segment: "Dos · Épaules · Cou",
    body: ["neck", "shoulder", "trunk"],
    cause: "Flexion du tronc, fatigue visuelle, repérage instable et recalages répétés du tissu.",
    root: "Variabilité textile + absence de repère dimensionnel robuste + posture contrainte.",
    action: "Table réglable, gabarit dimensionnel, double contrôle visuel et standard photo.",
    proof: "Mesure dimensionnelle + photo poste + capture posture.",
    owner: "Qualité + Méthodes + HSE",
    delay: "J+7",
    gain: 32,
  },
  {
    id: "couture",
    nc: "NC-QE-002",
    defect: "Couture irrégulière",
    station: "Assemblage",
    family: "Assemblage",
    operation: "Guidage tissu · couture · contrôle ligne",
    frequency: 22,
    severity: 86,
    detectability: 3,
    qualityImpact: 88,
    ergoImpact: 84,
    costImpact: 76,
    cycleDelta: 19,
    proofRate: 35,
    segment: "Poignet · Doigts · Cou",
    body: ["neck", "wrist", "hand"],
    cause: "Fatigue poignet, cadence élevée, guidage tissu instable et manque de micro-pauses.",
    root: "Précision élevée avec support insuffisant de l’avant-bras et cadence soutenue.",
    action: "Support avant-bras, rotation courte, standard de guidage tissu et micro-pauses ciblées.",
    proof: "Vidéo main-poignet + contrôle couture + retour opérateur.",
    owner: "Production + HSE",
    delay: "J+14",
    gain: 28,
  },
  {
    id: "plis",
    nc: "NC-QE-003",
    defect: "Plis mal formés",
    station: "Finition",
    family: "Finition",
    operation: "Formation plis · alignement · contrôle esthétique",
    frequency: 18,
    severity: 78,
    detectability: 3,
    qualityImpact: 82,
    ergoImpact: 76,
    costImpact: 64,
    cycleDelta: 16,
    proofRate: 50,
    segment: "Main · Épaule · Cou",
    body: ["neck", "shoulder", "hand"],
    cause: "Gestes fins répétitifs, fatigue attentionnelle et repères visuels insuffisants.",
    root: "Geste expert non standardisé + repères visuels faibles + fatigue attentionnelle.",
    action: "Standard visuel, formation geste, contrôle court en ligne et repères poste.",
    proof: "Photo défaut + observation séquence + checklist contrôle.",
    owner: "Qualité + Formation",
    delay: "J+30",
    gain: 24,
  },
  {
    id: "salissure",
    nc: "NC-QE-004",
    defect: "Tache / salissure",
    station: "Repassage",
    family: "Repassage",
    operation: "Manipulation · repassage · transfert",
    frequency: 13,
    severity: 70,
    detectability: 4,
    qualityImpact: 74,
    ergoImpact: 68,
    costImpact: 56,
    cycleDelta: 13,
    proofRate: 55,
    segment: "Épaules · Dos",
    body: ["shoulder", "trunk"],
    cause: "Manipulations excessives, chariot encombré, flux propre-sale non séparé.",
    root: "Flux matière mal matérialisé et espaces de dépôt insuffisamment séparés.",
    action: "Flux propre-sale, chariot adapté, zone de dépôt contrôlée.",
    proof: "Photo flux + audit 5S + indicateur salissure.",
    owner: "Production",
    delay: "J+10",
    gain: 20,
  },
  {
    id: "emballage",
    nc: "NC-QE-005",
    defect: "Mauvais emballage",
    station: "Emballage",
    family: "Emballage",
    operation: "Pliage · emballage · contrôle colis",
    frequency: 11,
    severity: 66,
    detectability: 3,
    qualityImpact: 70,
    ergoImpact: 66,
    costImpact: 52,
    cycleDelta: 12,
    proofRate: 48,
    segment: "Dos · Genoux · Épaules",
    body: ["trunk", "knee", "shoulder"],
    cause: "Hauteur table, espace réduit, flexion et organisation poste insuffisante.",
    root: "Variabilité des formats non absorbée par le poste actuel.",
    action: "Réorganisation poste, hauteur adaptée, standard emballage.",
    proof: "Photo poste + check dimension colis + contrôle final.",
    owner: "Méthodes + Production",
    delay: "J+15",
    gain: 22,
  },
  {
    id: "retouche",
    nc: "NC-QE-006",
    defect: "Retouche répétée",
    station: "Tous postes",
    family: "Transversal",
    operation: "Détection · reprise · revalidation",
    frequency: 8,
    severity: 95,
    detectability: 4,
    qualityImpact: 96,
    ergoImpact: 88,
    costImpact: 91,
    cycleDelta: 31,
    proofRate: 30,
    segment: "Fatigue globale",
    body: ["fatigue", "trunk", "hand", "neck"],
    cause: "Défaut amont, surcharge, pression cadence et traitement tardif des signaux faibles.",
    root: "Boucle de retouche non maîtrisée : coût, fatigue, délai et désorganisation.",
    action: "QRQC quotidien, DMAIC transversal, standardisation des preuves.",
    proof: "Historique retouches + QRQC + feedback opérateur.",
    owner: "Manager ligne + Qualité",
    delay: "J+30",
    gain: 36,
  },
];

const KPIS = [
  { id: "defectRate", domain: "Qualité", name: "Taux de défauts", current: 18, target: 8, unit: "%", lower: true, weight: 18 },
  { id: "rework", domain: "Qualité", name: "Taux de retouche", current: 14, target: 5, unit: "%", lower: true, weight: 16 },
  { id: "fpy", domain: "Qualité", name: "First Pass Yield", current: 78, target: 93, unit: "%", lower: false, weight: 20 },
  { id: "rula", domain: "Ergonomie", name: "RULA moyen", current: 6, target: 3, unit: "/7", lower: true, weight: 20 },
  { id: "reba", domain: "Ergonomie", name: "REBA moyen", current: 9, target: 5, unit: "/15", lower: true, weight: 18 },
  { id: "fatigue", domain: "Ergonomie", name: "Indice fatigue", current: 74, target: 38, unit: "/100", lower: true, weight: 18 },
  { id: "cycle", domain: "Performance", name: "Écart cycle réel/prescrit", current: 22, target: 8, unit: "%", lower: true, weight: 18 },
  { id: "proof", domain: "Preuves", name: "Couverture preuves terrain", current: 42, target: 90, unit: "%", lower: false, weight: 14 },
];

const PROOF_TYPES = [
  "Photo défaut",
  "Capture posture",
  "Mesure dimension",
  "Vidéo geste réel",
  "Checklist QRQC",
  "Avant / après",
  "Feedback opérateur",
  "Validation J+30",
];

function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(v) || 0));
}

function rpn(d) {
  return Math.round((d.frequency * d.severity * d.detectability) / 100);
}

function risk(d) {
  return clamp(Math.round(
    d.severity * 0.22 +
    d.qualityImpact * 0.20 +
    d.ergoImpact * 0.24 +
    d.costImpact * 0.12 +
    d.cycleDelta * 0.10 +
    rpn(d) * 0.12
  ));
}

function kpiScore(k) {
  const c = Number(k.current || 0);
  const t = Math.max(Number(k.target || 1), 0.1);
  return k.lower ? clamp((t / Math.max(c, 0.1)) * 100) : clamp((c / t) * 100);
}

function color(v) {
  if (v >= 85) return C.red;
  if (v >= 70) return C.amber;
  if (v >= 55) return C.blue;
  return C.green;
}

function level(v) {
  if (v >= 85) return "Critique";
  if (v >= 70) return "Élevé";
  if (v >= 55) return "Modéré";
  return "Maîtrisé";
}

function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  }[c]));
}

function downloadFile(name, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function Card({ children, tone = C.blue, dark = false, style }) {
  return (
    <section
      style={{
        border: dark ? "1px solid rgba(255,255,255,.14)" : `1px solid ${C.line}`,
        borderTop: `5px solid ${tone}`,
        borderRadius: 30,
        padding: 18,
        background: dark
          ? "linear-gradient(180deg,#0F172A,#020617)"
          : "linear-gradient(180deg,#FFFFFF,#F8FAFC)",
        color: dark ? "#EAF2FF" : C.ink,
        boxShadow: dark ? "0 28px 90px rgba(2,6,23,.36)" : "0 18px 52px rgba(15,23,42,.08)",
        ...style,
      }}
    >
      {children}
    </section>
  );
}

function Badge({ children, tone = C.blue }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        borderRadius: 999,
        padding: "6px 10px",
        background: `${tone}18`,
        color: tone,
        fontSize: 10,
        fontWeight: 950,
        letterSpacing: ".08em",
        textTransform: "uppercase",
      }}
    >
      {children}
    </span>
  );
}

function Mini({ label, value, tone = C.blue, hint }) {
  return (
    <div
      style={{
        border: `1px solid ${C.line}`,
        borderRadius: 20,
        padding: 14,
        background: "#fff",
      }}
    >
      <div style={{ color: C.muted, fontSize: 10, fontWeight: 950, textTransform: "uppercase", letterSpacing: ".1em" }}>
        {label}
      </div>
      <strong style={{ display: "block", marginTop: 7, color: tone, fontSize: 30, lineHeight: 1 }}>
        {value}
      </strong>
      {hint && <p style={{ margin: "8px 0 0", color: C.text, fontSize: 12, lineHeight: 1.45 }}>{hint}</p>}
    </div>
  );
}

function RiskBars({ defects, activeId, setActiveId }) {
  const rows = [...defects].sort((a, b) => risk(b) - risk(a));
  const max = 100;

  return (
    <svg viewBox="0 0 1180 440" style={{ width: "100%", display: "block" }}>
      <rect x="24" y="24" width="1132" height="360" rx="34" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="58" y="72" fill="#0F172A" fontSize="27" fontWeight="1000">Risk Intelligence Bars</text>
      <text x="58" y="100" fill="#64748B" fontSize="13" fontWeight="850">
        Barres cliquables : chaque sélection met à jour la lecture, la body map, les modèles et les preuves.
      </text>

      {[0, 25, 50, 75, 100].map((v) => {
        const x = 245 + (v / 100) * 760;
        return (
          <g key={v}>
            <line x1={x} x2={x} y1="130" y2="335" stroke="#E2E8F0" strokeDasharray="5 8" />
            <text x={x} y="360" textAnchor="middle" fill="#64748B" fontSize="10" fontWeight="850">{v}</text>
          </g>
        );
      })}

      {rows.map((d, i) => {
        const v = risk(d);
        const y = 132 + i * 32;
        const w = (v / max) * 760;
        const active = activeId === d.id;
        return (
          <g key={d.id} onClick={() => setActiveId(d.id)} style={{ cursor: "pointer" }}>
            <text x="220" y={y + 18} fill="#0F172A" textAnchor="end" fontSize="12" fontWeight="900">
              {d.defect}
            </text>
            <rect x="245" y={y} width="760" height="22" rx="11" fill="#E5E7EB" />
            <rect x="245" y={y} width={w} height="22" rx="11" fill={color(v)} opacity={active ? 1 : .82} />
            <circle cx={245 + w} cy={y + 11} r={active ? 15 : 10} fill="#fff" stroke={color(v)} strokeWidth="4" />
            <text x="1025" y={y + 17} fill={color(v)} fontSize="12" fontWeight="1000">
              {v}/100
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function DriftLine({ active }) {
  const base = risk(active);
  const points = Array.from({ length: 9 }, (_, h) => ({
    h,
    current: clamp(base + h * 3.2 + (h >= 6 ? 5 : 0)),
    after: clamp(base - Number(active.gain || 20) + h * 1.2),
    proof: clamp(active.proofRate + h * 3),
  }));

  const mapX = (h) => 88 + h * 118;
  const mapY = (v) => 330 - v * 2.35;
  const path = (key) => points.map((p, i) => `${i === 0 ? "M" : "L"}${mapX(p.h)},${mapY(p[key])}`).join(" ");

  return (
    <svg viewBox="0 0 1180 430" style={{ width: "100%", display: "block" }}>
      <rect x="24" y="24" width="1132" height="360" rx="34" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="58" y="72" fill="#0F172A" fontSize="27" fontWeight="1000">Fatigue Drift · H0 → H8</text>
      <text x="58" y="100" fill="#64748B" fontSize="13" fontWeight="850">
        Courbes : scénario actuel, scénario après prévention et maturité preuves.
      </text>

      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          <line x1="88" x2="1032" y1={mapY(v)} y2={mapY(v)} stroke="#E2E8F0" strokeDasharray="5 8" />
          <text x="55" y={mapY(v) + 4} fill="#64748B" fontSize="10" fontWeight="850">{v}</text>
        </g>
      ))}

      <rect x="88" y={mapY(100)} width="944" height={mapY(85) - mapY(100)} fill="rgba(220,38,38,.08)" />
      <rect x="88" y={mapY(85)} width="944" height={mapY(70) - mapY(85)} fill="rgba(217,119,6,.08)" />

      <path d={path("current")} fill="none" stroke={C.red} strokeWidth="5" strokeLinecap="round" />
      <path d={path("after")} fill="none" stroke={C.green} strokeWidth="5" strokeLinecap="round" strokeDasharray="12 8" />
      <path d={path("proof")} fill="none" stroke={C.blue} strokeWidth="4" strokeLinecap="round" />

      {points.map((p) => (
        <g key={p.h}>
          <text x={mapX(p.h)} y="362" textAnchor="middle" fill="#0F172A" fontSize="10" fontWeight="950">H{p.h}</text>
          <circle cx={mapX(p.h)} cy={mapY(p.current)} r="6" fill={C.red} stroke="#fff" strokeWidth="3" />
          <circle cx={mapX(p.h)} cy={mapY(p.after)} r="6" fill={C.green} stroke="#fff" strokeWidth="3" />
          <circle cx={mapX(p.h)} cy={mapY(p.proof)} r="5" fill={C.blue} stroke="#fff" strokeWidth="2" />
        </g>
      ))}
    </svg>
  );
}

function SankeyModel({ active }) {
  const v = risk(active);
  const nodes = [
    ["Défaut", active.defect, C.red],
    ["Geste réel", active.operation, C.blue],
    ["Segment TMS", active.segment, C.amber],
    ["Cause racine", active.root, C.violet],
    ["CAPA", active.action, C.green],
  ];

  return (
    <svg viewBox="0 0 1180 360" style={{ width: "100%", display: "block" }}>
      <defs>
        <marker id="arrowStrategic" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto">
          <path d="M0 0 L9 4.5 L0 9 Z" fill="#0F172A" />
        </marker>
      </defs>
      <rect x="24" y="24" width="1132" height="290" rx="34" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="58" y="72" fill="#0F172A" fontSize="27" fontWeight="1000">Sankey QEI · Qualité → Ergonomie → Action</text>
      <text x="58" y="100" fill="#64748B" fontSize="13" fontWeight="850">
        Un modèle décisionnel propre : chaque défaut devient une chaîne causale vérifiable.
      </text>

      {nodes.map(([title, text, tone], i) => {
        const x = 58 + i * 220;
        return (
          <g key={title}>
            <rect x={x} y="150" width="168" height="96" rx="24" fill={`${tone}18`} stroke={tone} strokeWidth="2" />
            <text x={x + 84} y="185" textAnchor="middle" fill="#0F172A" fontSize="15" fontWeight="1000">{title}</text>
            <text x={x + 84} y="213" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="850">{String(text).slice(0, 31)}</text>
            {i < 4 && (
              <path
                d={`M${x + 168} 198 C${x + 185} 198 ${x + 205} 198 ${x + 220} 198`}
                stroke="#0F172A"
                strokeWidth={Math.max(3, Math.min(10, v / 10))}
                fill="none"
                markerEnd="url(#arrowStrategic)"
                opacity=".82"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function HeatMatrix({ defects }) {
  const rows = ["Coupe", "Assemblage", "Finition", "Repassage", "Emballage", "Transversal"];
  const cols = ["Qualité", "TMS", "Coût", "Cycle", "Preuves"];

  const value = (row, col) => {
    const d = defects.find((x) => x.family === row) || defects[0];
    if (col === "Qualité") return d.qualityImpact;
    if (col === "TMS") return d.ergoImpact;
    if (col === "Coût") return d.costImpact;
    if (col === "Cycle") return d.cycleDelta * 3;
    return 100 - d.proofRate;
  };

  return (
    <svg viewBox="0 0 980 520" style={{ width: "100%", display: "block" }}>
      <rect x="24" y="24" width="932" height="440" rx="34" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="58" y="72" fill="#0F172A" fontSize="24" fontWeight="1000">Matrice criticité multi-dimensions</text>
      <text x="58" y="100" fill="#64748B" fontSize="13" fontWeight="850">Lecture croisée : qualité, TMS, coût, cycle et insuffisance preuves.</text>

      {cols.map((c, i) => (
        <text key={c} x={250 + i * 125} y="142" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="950">{c}</text>
      ))}

      {rows.map((r, yIndex) => (
        <g key={r}>
          <text x="120" y={176 + yIndex * 48} textAnchor="end" fill="#0F172A" fontSize="12" fontWeight="950">{r}</text>
          {cols.map((c, xIndex) => {
            const v = clamp(value(r, c));
            return (
              <g key={c}>
                <rect x={195 + xIndex * 125} y={155 + yIndex * 48} width="96" height="34" rx="12" fill={color(v)} opacity=".82" />
                <text x={243 + xIndex * 125} y={177 + yIndex * 48} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="1000">{Math.round(v)}</text>
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}

function RadarKPI({ kpis }) {
  const domains = Array.from(new Set(kpis.map((k) => k.domain)));
  const items = domains.map((domain) => {
    const rows = kpis.filter((k) => k.domain === domain);
    const score = Math.round(rows.reduce((s, k) => s + kpiScore(k), 0) / Math.max(rows.length, 1));
    return { domain, score };
  });

  const size = 430;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 135;

  const points = items.map((item, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / items.length;
    const r = radius * item.score / 100;
    return {
      ...item,
      x: cx + Math.cos(a) * r,
      y: cy + Math.sin(a) * r,
      ax: cx + Math.cos(a) * radius,
      ay: cy + Math.sin(a) * radius,
      lx: cx + Math.cos(a) * (radius + 42),
      ly: cy + Math.sin(a) * (radius + 42),
    };
  });

  return (
    <svg viewBox={`0 0 ${size} ${size}`} style={{ width: "100%", maxWidth: 520, display: "block", margin: "0 auto" }}>
      <rect x="10" y="10" width={size - 20} height={size - 20} rx="34" fill="#FFFFFF" stroke="#CBD5E1" />
      {[25, 50, 75, 100].map((p) => (
        <circle key={p} cx={cx} cy={cy} r={radius * p / 100} fill="none" stroke="#E2E8F0" />
      ))}
      {points.map((p) => (
        <g key={p.domain}>
          <line x1={cx} y1={cy} x2={p.ax} y2={p.ay} stroke="#CBD5E1" />
          <text x={p.lx} y={p.ly} textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="950">{p.domain}</text>
        </g>
      ))}
      <polygon points={points.map((p) => `${p.x},${p.y}`).join(" ")} fill="rgba(29,78,216,.20)" stroke={C.blue} strokeWidth="4" />
      {points.map((p) => (
        <g key={p.domain + p.score}>
          <circle cx={p.x} cy={p.y} r="7" fill={p.score >= 75 ? C.green : p.score >= 55 ? C.amber : C.red} stroke="#FFFFFF" strokeWidth="3" />
          <text x={p.x + 10} y={p.y - 8} fill="#0F172A" fontSize="11" fontWeight="1000">{p.score}%</text>
        </g>
      ))}
    </svg>
  );
}

function BodyMap({ active }) {
  const v = risk(active);
  const body = active.body || [];
  const val = (key, fallback) => body.includes(key) ? v : fallback;

  const values = {
    neck: val("neck", 34),
    shoulder: val("shoulder", 38),
    trunk: val("trunk", 42),
    wrist: val("wrist", 30),
    hand: val("hand", 28),
    knee: val("knee", 24),
    fatigue: body.includes("fatigue") ? v : 35,
  };

  return (
    <svg viewBox="0 0 1180 580" style={{ width: "100%", display: "block" }}>
      <defs>
        <radialGradient id="skinStrategic" cx="50%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#94A3B8" />
        </radialGradient>
        <filter id="bodyShadowStrategic"><feDropShadow dx="0" dy="20" stdDeviation="18" floodOpacity=".20" /></filter>
      </defs>

      <rect x="24" y="24" width="1132" height="500" rx="34" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="58" y="72" fill="#0F172A" fontSize="26" fontWeight="1000">Body Map professionnelle</text>
      <text x="58" y="100" fill="#64748B" fontSize="13" fontWeight="850">Segments corporels associés au défaut : {active.defect}</text>

      <g transform="translate(150 115)" filter="url(#bodyShadowStrategic)">
        <ellipse cx="245" cy="385" rx="190" ry="34" fill="rgba(15,23,42,.10)" />
        <circle cx="245" cy="52" r="42" fill="url(#skinStrategic)" stroke="#0F172A" strokeWidth="3" />
        <path d="M212 105 C170 165 172 280 204 365 H286 C324 280 320 165 278 105 Z" fill="#DBEAFE" stroke="#0F172A" strokeWidth="3" />
        <path d="M207 132 C125 175 96 255 72 360" stroke="url(#skinStrategic)" strokeWidth="28" strokeLinecap="round" fill="none" />
        <path d="M282 132 C365 175 398 255 424 360" stroke="url(#skinStrategic)" strokeWidth="28" strokeLinecap="round" fill="none" />
        <circle cx="68" cy="365" r="23" fill="url(#skinStrategic)" stroke="#0F172A" strokeWidth="2" />
        <circle cx="428" cy="365" r="23" fill="url(#skinStrategic)" stroke="#0F172A" strokeWidth="2" />
        <path d="M218 362 C200 410 190 462 182 515" stroke="url(#skinStrategic)" strokeWidth="28" strokeLinecap="round" fill="none" />
        <path d="M273 362 C295 410 306 462 318 515" stroke="url(#skinStrategic)" strokeWidth="28" strokeLinecap="round" fill="none" />

        <ellipse cx="245" cy="103" rx="52" ry="24" fill={color(values.neck)} opacity=".48" />
        <ellipse cx="190" cy="143" rx="70" ry="42" fill={color(values.shoulder)} opacity=".42" />
        <ellipse cx="302" cy="143" rx="70" ry="42" fill={color(values.shoulder)} opacity=".42" />
        <ellipse cx="245" cy="245" rx="91" ry="105" fill={color(values.trunk)} opacity=".38" />
        <ellipse cx="68" cy="365" rx="38" ry="29" fill={color(Math.max(values.wrist, values.hand))} opacity=".52" />
        <ellipse cx="428" cy="365" rx="38" ry="29" fill={color(Math.max(values.wrist, values.hand))} opacity=".52" />
        <ellipse cx="182" cy="496" rx="34" ry="26" fill={color(values.knee)} opacity=".42" />
        <ellipse cx="318" cy="496" rx="34" ry="26" fill={color(values.knee)} opacity=".42" />
      </g>

      <g transform="translate(690 140)">
        {[
          ["Cou / cervicales", values.neck],
          ["Épaules", values.shoulder],
          ["Dos / lombaires", values.trunk],
          ["Poignet", values.wrist],
          ["Main / doigts", values.hand],
          ["Genoux", values.knee],
          ["Fatigue globale", values.fatigue],
        ].map(([name, score], i) => {
          const y = i * 48;
          return (
            <g key={name}>
              <text x="0" y={y + 15} fill="#0F172A" fontSize="14" fontWeight="950">{name}</text>
              <rect x="170" y={y} width="240" height="16" rx="8" fill="#E5E7EB" />
              <rect x="170" y={y} width={Math.min(240, score * 2.4)} height="16" rx="8" fill={color(score)} />
              <text x="430" y={y + 14} fill={color(score)} fontSize="14" fontWeight="1000">{score}/100</text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

function Robot({ active }) {
  const v = risk(active);

  return (
    <svg viewBox="0 0 1180 520" style={{ width: "100%", display: "block" }}>
      <rect x="24" y="24" width="1132" height="450" rx="34" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="58" y="72" fill="#0F172A" fontSize="26" fontWeight="1000">Robot ergonomique décisionnel</text>
      <text x="58" y="100" fill="#64748B" fontSize="13" fontWeight="850">Lecture robotique : données terrain → segments → risque → CAPA.</text>

      <g transform="translate(120 120)">
        <rect x="250" y="0" width="120" height="85" rx="28" fill="#E2E8F0" stroke="#0F172A" strokeWidth="4" />
        <circle cx="285" cy="38" r="10" fill="#0F172A" />
        <circle cx="335" cy="38" r="10" fill="#0F172A" />
        <rect x="290" y="62" width="40" height="8" rx="4" fill="#0F172A" />
        <rect x="288" y="86" width="45" height="35" rx="10" fill="#CBD5E1" stroke="#0F172A" strokeWidth="3" />
        <path d="M210 122 H410 L440 295 H180 Z" fill="#DBEAFE" stroke="#0F172A" strokeWidth="5" />
        <path d="M210 145 C120 180 95 250 70 330" stroke="#CBD5E1" strokeWidth="34" strokeLinecap="round" fill="none" />
        <path d="M410 145 C500 180 525 250 550 330" stroke="#CBD5E1" strokeWidth="34" strokeLinecap="round" fill="none" />
        <circle cx="70" cy="330" r="26" fill="#E2E8F0" stroke="#0F172A" strokeWidth="4" />
        <circle cx="550" cy="330" r="26" fill="#E2E8F0" stroke="#0F172A" strokeWidth="4" />
        <ellipse cx="310" cy="117" rx="60" ry="25" fill={color(v)} opacity=".34" />
        <ellipse cx="310" cy="220" rx="92" ry="82" fill={color(v)} opacity=".25" />
      </g>

      <g transform="translate(760 145)">
        <text x="0" y="0" fill="#0F172A" fontSize="18" fontWeight="1000">Diagnostic robot</text>
        <text x="0" y="45" fill={color(v)} fontSize="46" fontWeight="1000">{v}/100</text>
        <text x="0" y="78" fill="#0F172A" fontSize="20" fontWeight="950">{level(v)}</text>
        <text x="0" y="125" fill="#64748B" fontSize="13" fontWeight="850">Défaut : {active.defect}</text>
        <text x="0" y="152" fill="#64748B" fontSize="13" fontWeight="850">Poste : {active.station}</text>
        <text x="0" y="179" fill="#64748B" fontSize="13" fontWeight="850">Segment : {active.segment}</text>
        <text x="0" y="226" fill="#0F172A" fontSize="14" fontWeight="1000">Action CAPA</text>
        <text x="0" y="252" fill="#64748B" fontSize="12" fontWeight="850">{String(active.action).slice(0, 50)}</text>
        <text x="0" y="275" fill="#64748B" fontSize="12" fontWeight="850">{String(active.action).slice(50, 100)}</text>
      </g>
    </svg>
  );
}

function DataTables({ defects, kpis }) {
  return (
    <section style={{ display: "grid", gap: 14 }}>
      <Card tone={C.red}>
        <h2 style={h2}>Table complète défauts · qualité · TMS · CAPA</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={table}>
            <thead>
              <tr>
                {["NC", "Défaut", "Poste", "Famille", "Fréq.", "Gravité", "RPN", "Risque", "Segment TMS", "Cause", "Action", "Preuve", "Responsable", "Délai"].map((h) => <th key={h} style={th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {defects.map((d) => (
                <tr key={d.id}>
                  <td style={td}>{d.nc}</td>
                  <td style={td}><b>{d.defect}</b></td>
                  <td style={td}>{d.station}</td>
                  <td style={td}>{d.family}</td>
                  <td style={td}>{d.frequency}%</td>
                  <td style={td}>{d.severity}/100</td>
                  <td style={td}>{rpn(d)}</td>
                  <td style={{ ...td, color: color(risk(d)), fontWeight: 1000 }}>{risk(d)}/100</td>
                  <td style={td}>{d.segment}</td>
                  <td style={td}>{d.cause}</td>
                  <td style={td}>{d.action}</td>
                  <td style={td}>{d.proof}</td>
                  <td style={td}>{d.owner}</td>
                  <td style={td}>{d.delay}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card tone={C.blue}>
        <h2 style={h2}>Table KPI détaillée</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={table}>
            <thead>
              <tr>
                {["Domaine", "KPI", "Actuel", "Cible", "Poids", "Score", "Lecture"].map((h) => <th key={h} style={th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {kpis.map((k) => {
                const s = Math.round(kpiScore(k));
                return (
                  <tr key={k.id}>
                    <td style={td}>{k.domain}</td>
                    <td style={td}><b>{k.name}</b></td>
                    <td style={td}>{k.current}{k.unit}</td>
                    <td style={td}>{k.target}{k.unit}</td>
                    <td style={td}>{k.weight}%</td>
                    <td style={{ ...td, color: s >= 75 ? C.green : s >= 55 ? C.amber : C.red, fontWeight: 1000 }}>{s}%</td>
                    <td style={td}>{s >= 75 ? "Stable" : s >= 55 ? "Vigilance" : "Critique"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </section>
  );
}

function Evidence({ active }) {
  const refs = useRef({});
  const [proofs, setProofs] = useState({});

  function addFiles(type, files) {
    Array.from(files || []).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const item = {
          id: `${Date.now()}-${Math.random()}`,
          type,
          name: file.name,
          fileType: file.type,
          dataUrl: reader.result,
          defect: active.defect,
          station: active.station,
          gesture: active.operation,
          action: active.action,
          createdAt: new Date().toLocaleString("fr-FR"),
        };
        setProofs((old) => ({ ...old, [type]: [item, ...(old[type] || [])] }));
      };
      reader.readAsDataURL(file);
    });
  }

  const total = Object.values(proofs).reduce((s, arr) => s + arr.length, 0);

  return (
    <section style={{ display: "grid", gap: 14 }}>
      <Card tone={C.violet}>
        <Badge tone={C.violet}>Dossier preuves terrain</Badge>
        <h2 style={h2}>Chaque preuve relie défaut, poste, geste réel, action et contrôle d’efficacité.</h2>
        <p style={p}>Défaut actif : <b>{active.defect}</b> · Poste : <b>{active.station}</b> · Preuves insérées : <b>{total}</b></p>
      </Card>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 14 }}>
        {PROOF_TYPES.map((type) => {
          const rows = proofs[type] || [];
          return (
            <Card key={type} tone={rows.length ? C.green : C.amber}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "start" }}>
                <div>
                  <Badge tone={rows.length ? C.green : C.amber}>{rows.length ? "Complété" : "À compléter"}</Badge>
                  <h3 style={{ margin: "10px 0 6px", fontSize: 22 }}>{type}</h3>
                  <p style={p}>Relier cette preuve à : défaut, poste, geste réel, action corrective et contrôle J+7/J+30.</p>
                </div>
                <button type="button" onClick={() => refs.current[type]?.click()} style={primaryButton}>Insérer preuve</button>
              </div>

              <input
                ref={(el) => { refs.current[type] = el; }}
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx,.csv,.xlsx,.mp4,.mov"
                onChange={(e) => { addFiles(type, e.target.files); e.target.value = ""; }}
                style={{ display: "none" }}
              />

              <div
                onClick={() => refs.current[type]?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); addFiles(type, e.dataTransfer.files); }}
                style={{
                  minHeight: 104,
                  borderRadius: 20,
                  border: `2px dashed ${C.line}`,
                  background: C.soft,
                  display: "grid",
                  placeItems: "center",
                  color: C.muted,
                  fontWeight: 900,
                  cursor: "pointer",
                  marginTop: 12,
                  textAlign: "center",
                }}
              >
                Cliquer ou glisser-déposer : {type}
              </div>

              {rows.length > 0 && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10, marginTop: 12 }}>
                  {rows.map((proof) => (
                    <article key={proof.id} style={{ border: `1px solid ${C.line}`, borderRadius: 18, padding: 10, background: "#fff" }}>
                      {String(proof.fileType).startsWith("image/") ? (
                        <img src={proof.dataUrl} alt={proof.name} style={{ width: "100%", height: 130, objectFit: "cover", borderRadius: 14 }} />
                      ) : (
                        <div style={{ height: 130, display: "grid", placeItems: "center", background: C.soft, borderRadius: 14, color: C.muted, fontWeight: 900 }}>{proof.name}</div>
                      )}
                      <strong style={{ display: "block", marginTop: 8, fontSize: 13 }}>{proof.defect}</strong>
                      <p style={{ margin: "4px 0 0", color: C.muted, fontSize: 11 }}>{proof.station} · {proof.createdAt}</p>
                    </article>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </section>
    </section>
  );
}

function ActionPlan({ defects }) {
  const rows = [...defects].sort((a, b) => risk(b) - risk(a));
  return (
    <Card tone={C.green}>
      <h2 style={h2}>Plan d’action QRQC / CAPA priorisé</h2>
      <div style={{ overflowX: "auto" }}>
        <table style={table}>
          <thead>
            <tr>{["Priorité", "Défaut", "Poste", "Risque", "Cause racine", "Action", "Preuve", "Responsable", "Délai"].map((h) => <th key={h} style={th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((d, i) => (
              <tr key={d.id}>
                <td style={td}>P{i + 1}</td>
                <td style={td}><b>{d.defect}</b></td>
                <td style={td}>{d.station}</td>
                <td style={{ ...td, color: color(risk(d)), fontWeight: 1000 }}>{risk(d)}/100</td>
                <td style={td}>{d.root}</td>
                <td style={td}>{d.action}</td>
                <td style={td}>{d.proof}</td>
                <td style={td}>{d.owner}</td>
                <td style={td}>{d.delay}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function Report({ defects, kpis }) {
  const avg = Math.round(defects.reduce((s, d) => s + risk(d), 0) / defects.length);
  const avgKpi = Math.round(kpis.reduce((s, k) => s + kpiScore(k), 0) / kpis.length);
  const top = [...defects].sort((a, b) => risk(b) - risk(a))[0];

  function buildHtml() {
    const defectRows = defects.map((d) => `
      <tr>
        <td>${esc(d.nc)}</td>
        <td><b>${esc(d.defect)}</b></td>
        <td>${esc(d.station)}</td>
        <td>${risk(d)}/100</td>
        <td>${esc(d.segment)}</td>
        <td>${esc(d.cause)}</td>
        <td>${esc(d.action)}</td>
        <td>${esc(d.proof)}</td>
      </tr>
    `).join("");

    const kpiRows = kpis.map((k) => `
      <tr>
        <td>${esc(k.domain)}</td>
        <td><b>${esc(k.name)}</b></td>
        <td>${k.current}${esc(k.unit)}</td>
        <td>${k.target}${esc(k.unit)}</td>
        <td>${Math.round(kpiScore(k))}%</td>
      </tr>
    `).join("");

    return `<!doctype html>
<html>
<head>
<meta charset="utf-8"/>
<title>Rapport QEI Strategic Intelligence</title>
<style>
@page{size:A4;margin:10mm}
body{font-family:Segoe UI,Arial,sans-serif;color:#111827;background:white}
.hero{background:#0F172A;color:white;border-radius:20px;padding:18px;margin-bottom:14px}
h1{font-size:34px;margin:0 0 8px}
h2{border-bottom:4px solid #2563EB;padding-bottom:8px;margin-top:24px}
table{width:100%;border-collapse:collapse;font-size:9px;table-layout:fixed}
td,th{border:1px solid #CBD5E1;padding:6px;vertical-align:top;word-break:break-word}
th{background:#0F172A;color:white}
.card{border:1px solid #CBD5E1;border-radius:16px;padding:12px;margin:8px 0}
.metric{display:inline-block;border:1px solid #CBD5E1;border-radius:14px;padding:10px;margin:4px;min-width:130px}
.metric b{font-size:22px;display:block}
</style>
</head>
<body>
<section class="hero">
<h1>Rapport QEI Strategic Intelligence</h1>
<p>Qualité produit · Ergonomie · TMS · Body Map · Preuves · QRQC/CAPA · Recommandations</p>
</section>

<section>
<div class="metric"><span>Risque global</span><b>${avg}/100</b></div>
<div class="metric"><span>Maturité KPI</span><b>${avgKpi}%</b></div>
<div class="metric"><span>Priorité</span><b>${esc(top.family)}</b></div>
</section>

<h2>1. Synthèse exécutive</h2>
<p>Le défaut prioritaire est <b>${esc(top.defect)}</b> au poste <b>${esc(top.station)}</b>, avec un score de risque de <b>${risk(top)}/100</b>.</p>
<p>Action recommandée : <b>${esc(top.action)}</b>.</p>

<h2>2. Modèles intégrés</h2>
<div class="card"><b>Biomécanique :</b> Risque = posture × durée × répétition × force × récupération.</div>
<div class="card"><b>Prescrit / réel :</b> Écart = activité réelle observée - activité prescrite attendue.</div>
<div class="card"><b>QRQC / CAPA :</b> Preuve → cause racine → action → responsable → contrôle J+7/J+30.</div>
<div class="card"><b>Lecture stratégique :</b> Défaut qualité → geste réel → segment TMS → action mesurable.</div>

<h2>3. Défauts · qualité · TMS · action</h2>
<table>
<thead><tr><th>NC</th><th>Défaut</th><th>Poste</th><th>Risque</th><th>Segment</th><th>Cause</th><th>Action</th><th>Preuve</th></tr></thead>
<tbody>${defectRows}</tbody>
</table>

<h2>4. KPI</h2>
<table>
<thead><tr><th>Domaine</th><th>KPI</th><th>Actuel</th><th>Cible</th><th>Score</th></tr></thead>
<tbody>${kpiRows}</tbody>
</table>

<h2>5. Dossier preuves terrain</h2>
<p>Chaque preuve doit relier défaut, poste, geste réel, action corrective et contrôle d’efficacité J+7/J+30.</p>
<ul>${PROOF_TYPES.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>

<h2>6. Recommandations finales</h2>
<ul>
<li>Prioriser les défauts dont le score est supérieur à 85/100.</li>
<li>Renforcer les preuves terrain : photo, vidéo, mesure et validation J+30.</li>
<li>Relier chaque défaut qualité à un segment TMS et à une cause ergonomique.</li>
<li>Comparer avant/après prévention sur risque, fatigue, retouche et délai CAPA.</li>
</ul>

<script>window.onload=()=>setTimeout(()=>window.print(),300)</script>
</body>
</html>`;
  }

  return (
    <Card tone={C.green}>
      <h2 style={h2}>Rapport stratégique détaillé</h2>
      <p style={p}>Rapport consolidé : défauts, KPI, TMS, body map, preuves, QRQC/CAPA, modèles théoriques et recommandations.</p>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button type="button" onClick={() => {
          const url = URL.createObjectURL(new Blob([buildHtml()], { type: "text/html;charset=utf-8" }));
          window.open(url, "_blank", "noopener,noreferrer");
          setTimeout(() => URL.revokeObjectURL(url), 30000);
        }} style={primaryButton}>PDF Pro</button>

        <button type="button" onClick={() => downloadFile("rapport-qei-strategic.doc", buildHtml(), "application/msword;charset=utf-8")} style={primaryButton}>Word</button>
        <button type="button" onClick={() => downloadFile("rapport-qei-strategic.xls", buildHtml(), "application/vnd.ms-excel;charset=utf-8")} style={primaryButton}>Excel</button>
        <button type="button" onClick={() => downloadFile("rapport-qei-strategic.html", buildHtml(), "text/html;charset=utf-8")} style={primaryButton}>HTML</button>
        <button type="button" onClick={() => downloadFile("rapport-qei-strategic-data.json", JSON.stringify({ defects, kpis }, null, 2), "application/json;charset=utf-8")} style={primaryButton}>JSON</button>
      </div>
    </Card>
  );
}

export default function QEIStrategicIntelligenceCenter() {
  const [tab, setTab] = useState("command");
  const [activeId, setActiveId] = useState(DEFECTS[0].id);
  const active = DEFECTS.find((d) => d.id === activeId) || DEFECTS[0];

  const metrics = useMemo(() => {
    const avg = Math.round(DEFECTS.reduce((s, d) => s + risk(d), 0) / DEFECTS.length);
    const critical = DEFECTS.filter((d) => risk(d) >= 85).length;
    const avgRpn = Math.round(DEFECTS.reduce((s, d) => s + rpn(d), 0) / DEFECTS.length);
    const proof = Math.round(DEFECTS.reduce((s, d) => s + d.proofRate, 0) / DEFECTS.length);
    const kpi = Math.round(KPIS.reduce((s, k) => s + kpiScore(k), 0) / KPIS.length);
    return { avg, critical, avgRpn, proof, kpi };
  }, []);

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: 22,
        background:
          "radial-gradient(circle at 10% 0%, rgba(29,78,216,.10), transparent 30%), linear-gradient(135deg,#F3F6FA,#EEF3F9 48%,#F8FAFC)",
        fontFamily: "Inter, Segoe UI, system-ui, Arial, sans-serif",
        color: C.ink,
      }}
    >
      <section style={{ width: "min(1780px,100%)", margin: "0 auto", display: "grid", gap: 16 }}>
        <header
          style={{
            borderRadius: 38,
            padding: 28,
            background: "linear-gradient(135deg,#0F172A 0%,#1E3A8A 58%,#155E75 100%)",
            color: "#fff",
            boxShadow: "0 28px 90px rgba(15,23,42,.24)",
          }}
        >
          <p style={{ margin: 0, color: "#A5F3FC", fontSize: 11, fontWeight: 950, letterSpacing: ".16em", textTransform: "uppercase" }}>
            SBM Tunisie · Qualité produit · Ergonomie intégrée · TMS
          </p>
          <h1 style={{ margin: "8px 0 0", fontSize: "clamp(42px,6vw,84px)", lineHeight: .88, letterSpacing: "-.08em" }}>
            QEI Strategic Intelligence Center
          </h1>
          <p style={{ maxWidth: 1180, color: "#E0F2FE", lineHeight: 1.7, fontWeight: 700 }}>
            Une version plus propre, plus analytique et plus professionnelle : données, KPI, modèles, charts, body map, preuves terrain et rapport stratégique.
          </p>
        </header>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(5,minmax(0,1fr))", gap: 10 }}>
          <Mini label="Risque global" value={`${metrics.avg}/100`} tone={color(metrics.avg)} />
          <Mini label="Défauts critiques" value={metrics.critical} tone={C.red} />
          <Mini label="RPN moyen" value={metrics.avgRpn} tone={C.amber} />
          <Mini label="Preuves terrain" value={`${metrics.proof}%`} tone={C.violet} />
          <Mini label="Maturité KPI" value={`${metrics.kpi}%`} tone={C.green} />
        </section>

        <nav
          style={{
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            padding: 10,
            borderRadius: 999,
            background: "#FFFFFF",
            border: `1px solid ${C.line}`,
            boxShadow: "0 14px 38px rgba(15,23,42,.06)",
          }}
        >
          {[
            ["command", "Command Center"],
            ["data", "Données & KPI"],
            ["models", "Modèles & charts"],
            ["body", "Body Map"],
            ["proofs", "Preuves terrain"],
            ["report", "Rapport stratégique"],
          ].map(([id, name]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              style={{
                border: tab === id ? "1px solid transparent" : `1px solid ${C.line}`,
                background: tab === id ? `linear-gradient(135deg,${C.navy},${C.blue})` : "#fff",
                color: tab === id ? "#fff" : C.ink,
                borderRadius: 999,
                minHeight: 42,
                padding: "0 16px",
                fontWeight: 950,
                cursor: "pointer",
              }}
            >
              {name}
            </button>
          ))}
        </nav>

        {tab === "command" && (
          <section style={{ display: "grid", gridTemplateColumns: "1fr .95fr", gap: 14 }}>
            <Card tone={color(risk(active))}>
              <Badge tone={color(risk(active))}>Diagnostic prioritaire</Badge>
              <h2 style={h2}>{active.defect}</h2>
              <p style={p}><b>Poste :</b> {active.station} · <b>Segment :</b> {active.segment}</p>
              <p style={p}><b>Geste réel :</b> {active.operation}</p>
              <p style={p}><b>Cause terrain :</b> {active.cause}</p>
              <p style={p}><b>Cause racine :</b> {active.root}</p>
              <p style={p}><b>Action recommandée :</b> {active.action}</p>
              <p style={p}><b>Preuve attendue :</b> {active.proof}</p>
            </Card>
            <Card tone={C.blue}>
              <RiskBars defects={DEFECTS} activeId={activeId} setActiveId={setActiveId} />
            </Card>
          </section>
        )}

        {tab === "data" && <DataTables defects={DEFECTS} kpis={KPIS} />}

        {tab === "models" && (
          <section style={{ display: "grid", gap: 14 }}>
            <Card tone={C.blue}>
              <RiskBars defects={DEFECTS} activeId={activeId} setActiveId={setActiveId} />
            </Card>
            <Card tone={C.red}>
              <DriftLine active={active} />
            </Card>
            <section style={{ display: "grid", gridTemplateColumns: ".9fr 1.1fr", gap: 14 }}>
              <Card tone={C.violet}>
                <h2 style={h2}>Radar KPI</h2>
                <RadarKPI kpis={KPIS} />
              </Card>
              <Card tone={C.green}>
                <SankeyModel active={active} />
              </Card>
            </section>
            <Card tone={C.amber}>
              <HeatMatrix defects={DEFECTS} />
            </Card>
          </section>
        )}

        {tab === "body" && (
          <section style={{ display: "grid", gap: 14 }}>
            <Card tone={color(risk(active))}>
              <BodyMap active={active} />
            </Card>
            <Card tone={C.cyan}>
              <Robot active={active} />
            </Card>
          </section>
        )}

        {tab === "proofs" && <Evidence active={active} />}

        {tab === "report" && (
          <section style={{ display: "grid", gap: 14 }}>
            <ActionPlan defects={DEFECTS} />
            <Report defects={DEFECTS} kpis={KPIS} />
          </section>
        )}
      </section>
    </main>
  );
}

const h2 = { margin: "8px 0 12px", color: C.ink, fontSize: 28, letterSpacing: "-.05em", fontWeight: 1000 };
const p = { color: C.text, lineHeight: 1.65, fontSize: 14 };
const table = { width: "100%", borderCollapse: "separate", borderSpacing: 0, minWidth: 1180, fontSize: 12, border: `1px solid ${C.line}`, borderRadius: 16, overflow: "hidden" };
const th = { background: "linear-gradient(135deg,#0F172A,#1D4ED8)", color: "#fff", padding: 12, textAlign: "left", fontWeight: 950, fontSize: 12 };
const td = { borderBottom: `1px solid ${C.line}`, padding: 12, verticalAlign: "top", color: C.text, background: "#fff", fontSize: 12 };
const primaryButton = { border: 0, borderRadius: 999, minHeight: 42, padding: "0 14px", background: `linear-gradient(135deg, ${C.navy}, ${C.blue})`, color: "#fff", fontWeight: 950, cursor: "pointer" };