"use client";

import React, { useMemo, useState } from "react";

const C = {
  ink: "#111827",
  deep: "#111827",
  espresso: "#1F2937",
  muted: "#4B5563",
  soft: "#6B7280",
  paper: "#F9FAFB",
  cream: "#F3F4F6",
  sand: "#E5E7EB",
  pearl: "#FFFFFF",
  rose: "#2563EB",
  clay: "#1D4ED8",
  copper: "#1E40AF",
  blue: "#2563EB",
  cyan: "#0891B2",
  green: "#059669",
  mint: "#0D9488",
  amber: "#F59E0B",
  red: "#E11D48",
  violet: "#7C3AED",
  line: "rgba(15,23,42,.14)",
  glass: "rgba(255,255,255,.84)",
};

const INITIAL_DEFECTS = [
  {
    id: "dim-coupe",
    ncCode: "NC-QE-001",
    defect: "Dimension incorrecte",
    station: "Coupe textile",
    process: "Mesure · repérage · coupe",
    family: "Coupe",
    operation: "Mesurer, tracer, positionner le textile, réaliser la coupe.",
    frequency: 28,
    severity: 92,
    detectability: 2,
    costImpact: 88,
    qualityImpact: 94,
    ergonomicImpact: 90,
    cycleImpact: 26,
    customerImpact: 92,
    recurrence: 84,
    segment: "Dos · Épaules · Cou",
    standardGap: "Le prescrit suppose une mesure stable, mais le réel exige plusieurs recalages matière.",
    rootCause: "Repérage instable, grande dimension textile, absence de gabarit robuste, ajustements répétés.",
    tmsMechanism: "Flexion du tronc, élévation des épaules, contrôle visuel prolongé et contrainte cervicale.",
    action: "Table réglable, gabarit dimensionnel, double contrôle visuel et standard photo.",
    proof: "Mesure dimensionnelle, photo poste, capture posture, temps de reprise.",
    owner: "Qualité + Méthodes + HSE",
    delay: "J+7",
    expectedGain: 30,
    recommendation: "Installer un poste de coupe piloté par gabarit, avec repère visuel, double validation et photo preuve.",
  },
  {
    id: "couture",
    ncCode: "NC-QE-002",
    defect: "Couture irrégulière",
    station: "Assemblage",
    process: "Guidage tissu · couture · contrôle ligne",
    family: "Assemblage",
    operation: "Guider le tissu, maintenir la ligne de couture, contrôler l’alignement.",
    frequency: 22,
    severity: 86,
    detectability: 3,
    costImpact: 76,
    qualityImpact: 88,
    ergonomicImpact: 84,
    cycleImpact: 19,
    customerImpact: 82,
    recurrence: 78,
    segment: "Poignet · Doigts · Cou",
    standardGap: "La cadence attendue ne tient pas assez compte de la finesse du guidage manuel.",
    rootCause: "Guidage tissu instable avec fatigue fine et manque de support physique.",
    tmsMechanism: "Déviation poignet, pince digitale, flexion cervicale et cadence élevée.",
    action: "Support avant-bras, rotation courte, standard de guidage tissu et contrôle court.",
    proof: "Photo posture poignet, retour opérateur, mesure cadence, taux retouche.",
    owner: "Production + HSE",
    delay: "J+14",
    expectedGain: 26,
    recommendation: "Standardiser le guidage, ajouter un support avant-bras et mesurer la dérive qualité en fin de poste.",
  },
  {
    id: "plis",
    ncCode: "NC-QE-003",
    defect: "Plis mal formés",
    station: "Finition",
    process: "Formation plis · alignement · contrôle",
    family: "Finition",
    operation: "Former les plis, aligner, contrôler visuellement et corriger.",
    frequency: 18,
    severity: 78,
    detectability: 3,
    costImpact: 64,
    qualityImpact: 82,
    ergonomicImpact: 76,
    cycleImpact: 16,
    customerImpact: 80,
    recurrence: 70,
    segment: "Main · Épaule · Cou",
    standardGap: "La variabilité du rendu esthétique n’est pas assez intégrée dans le contrôle en ligne.",
    rootCause: "Variabilité du geste et manque de repères visuels stabilisés.",
    tmsMechanism: "Maintien bras, gestes fins répétitifs, contrôle visuel et tension main/épaule.",
    action: "Standard visuel, formation geste, contrôle court en ligne et repère poste.",
    proof: "Photo standard, checklist poste, avant/après taux défaut.",
    owner: "Qualité + Formation",
    delay: "J+30",
    expectedGain: 22,
    recommendation: "Créer un standard visuel de plis acceptables/non acceptables et former sur gestes critiques.",
  },
  {
    id: "salissure",
    ncCode: "NC-QE-004",
    defect: "Tache / salissure",
    station: "Repassage",
    process: "Manipulation · repassage · transfert",
    family: "Repassage",
    operation: "Manipuler, repasser, transférer et protéger le textile.",
    frequency: 13,
    severity: 70,
    detectability: 4,
    costImpact: 56,
    qualityImpact: 74,
    ergonomicImpact: 68,
    cycleImpact: 13,
    customerImpact: 75,
    recurrence: 58,
    segment: "Épaules · Dos",
    standardGap: "Le flux propre-sale n’est pas assez matérialisé dans l’espace réel.",
    rootCause: "Flux propre-sale non séparé et zones de dépôt non stabilisées.",
    tmsMechanism: "Manipulations répétées, station debout, flexion légère et charge épaules.",
    action: "Flux propre-sale, chariot adapté, zone de dépôt contrôlée.",
    proof: "Mini-plan flux, photo zone, indicateur salissure/reprise.",
    owner: "Production",
    delay: "J+10",
    expectedGain: 18,
    recommendation: "Séparer visuellement les zones propres/sales et limiter les reprises de manipulation.",
  },
  {
    id: "retouche",
    ncCode: "NC-QE-005",
    defect: "Retouche répétée",
    station: "Tous postes",
    process: "Détection · reprise · revalidation",
    family: "Transversal",
    operation: "Détecter défaut, reprendre, recontrôler et réintégrer dans le flux.",
    frequency: 8,
    severity: 95,
    detectability: 4,
    costImpact: 91,
    qualityImpact: 96,
    ergonomicImpact: 88,
    cycleImpact: 31,
    customerImpact: 94,
    recurrence: 86,
    segment: "Fatigue globale",
    standardGap: "La boucle de retour qualité est trop lente par rapport aux signaux faibles terrain.",
    rootCause: "Défauts amont et manque de boucle QRQC courte.",
    tmsMechanism: "Cumul charge mentale, reprise gestuelle et fatigue globale de fin de poste.",
    action: "QRQC quotidien, DMAIC transversal, standardisation des preuves.",
    proof: "Fiche QRQC, données J+7/J+30, feedback opérateur.",
    owner: "Manager ligne + Qualité",
    delay: "J+30",
    expectedGain: 35,
    recommendation: "Créer un rituel QRQC 12 minutes par jour avec preuves, causes, actions et validation J+30.",
  },
];

const PHOTO_SLOTS = [
  ["Défaut produit", "Zoom sur NC, dimension, couture, pli, tache, emballage ou reprise."],
  ["Posture réelle", "Capture dos, épaules, cou, poignet ou main pendant le geste réel."],
  ["Poste avant action", "Table, outil, tissu, flux, encombrement, portée bras."],
  ["Poste après action", "Support, gabarit, réglage, standard ou zone séparée."],
  ["Standard visuel", "Repères qualité et méthode affichés au poste."],
  ["Preuve contrôle", "Mesure, checklist, QRQC, validation opérateur ou indicateur."],
];

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(value) || 0));
}

function rpn(row) {
  return Math.round(
    (clamp(row.frequency) * clamp(row.severity) * clamp(row.detectability, 0, 10)) / 100
  );
}

function composite(row) {
  return Math.round(
    clamp(row.severity) * 0.18 +
      clamp(row.qualityImpact) * 0.18 +
      clamp(row.ergonomicImpact) * 0.2 +
      clamp(row.costImpact) * 0.1 +
      clamp(row.cycleImpact) * 0.1 +
      clamp(row.customerImpact) * 0.12 +
      clamp(row.recurrence) * 0.12
  );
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

function Button({ children, onClick, active, tone = "default" }) {
  const bg = active
    ? `linear-gradient(135deg, ${C.deep}, ${C.clay})`
    : tone === "dark"
      ? `linear-gradient(135deg, ${C.deep}, #2A1E1A)`
      : tone === "green"
        ? `linear-gradient(135deg, ${C.green}, #0F766E)`
        : tone === "blue"
          ? `linear-gradient(135deg, ${C.blue}, ${C.cyan})`
          : "rgba(15,23,42,.72)";

  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        minHeight: 42,
        padding: "0 15px",
        borderRadius: 999,
        border: active || tone !== "default" ? "1px solid transparent" : `1px solid ${C.line}`,
        background: bg,
        color: active || tone !== "default" ? "#111827" : C.soft,
        fontWeight: 950,
        fontSize: 12,
        cursor: "pointer",
        boxShadow: "0 14px 30px rgba(16,12,13,.11)",
        transition: "transform .18s ease, box-shadow .18s ease",
      }}
    >
      {children}
    </button>
  );
}


function Card({ children, tone = "default", style }) {
  const left =
    tone === "danger" ? C.red :
    tone === "blue" ? C.blue :
    tone === "green" ? C.green :
    tone === "amber" ? C.amber :
    tone === "violet" ? C.violet :
    C.rose;

  const glow =
    tone === "danger" ? "rgba(201,40,40,.13)" :
    tone === "blue" ? "rgba(36,87,214,.12)" :
    tone === "green" ? "rgba(19,138,74,.12)" :
    tone === "amber" ? "rgba(209,123,15,.12)" :
    tone === "violet" ? "rgba(110,73,201,.12)" :
    "rgba(209,138,99,.12)";

  return (
    <section
      style={{
        position: "relative",
        overflow: "hidden",
        border: `1px solid ${C.line}`,
        borderLeft: `7px solid ${left}`,
        borderRadius: 34,
        padding: 20,
        background:
          "linear-gradient(145deg, rgba(255,255,255,.97), rgba(243,244,246,.92))",
        boxShadow:
          `0 26px 90px rgba(0,0,0,.38), 0 0 0 1px rgba(255,255,255,.08) inset, 0 18px 50px ${glow}`,
        backdropFilter: "blur(18px) saturate(1.15)",
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            `radial-gradient(circle at 0% 0%, ${glow}, transparent 34%), radial-gradient(circle at 100% 0%, rgba(255,255,255,.75), transparent 28%)`,
        }}
      />
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </section>
  );
}

function Kpi({ label, value, hint, tone = "blue" }) {
  const color =
    tone === "red" ? C.red :
    tone === "green" ? C.green :
    tone === "amber" ? C.amber :
    tone === "violet" ? C.violet :
    C.blue;

  return (
    <Card>
      <div style={{ color: C.muted, fontSize: 11, fontWeight: 950, letterSpacing: ".12em", textTransform: "uppercase" }}>
        {label}
      </div>
      <div style={{ marginTop: 8, color, fontSize: 36, fontWeight: 1000, letterSpacing: "-.07em", lineHeight: 1 }}>
        {value}
      </div>
      <p style={{ margin: "9px 0 0", color: C.muted, fontSize: 12.4, lineHeight: 1.45 }}>
        {hint}
      </p>
    </Card>
  );
}

function Badge({ children, tone = "blue" }) {
  const map = {
    red: ["#fee2e2", "#7f1d1d", "#fca5a5"],
    blue: ["#dbeafe", "#1e3a8a", "#93c5fd"],
    green: ["#dcfce7", "#14532d", "#86efac"],
    amber: ["#fef3c7", "#78350f", "#fcd34d"],
    violet: ["#ede9fe", "#4c1d95", "#c4b5fd"],
  };
  const [bg, color, border] = map[tone] || map.blue;

  return (
    <span style={{
      display: "inline-flex",
      padding: "6px 10px",
      borderRadius: 999,
      background: bg,
      color,
      border: `1px solid ${border}`,
      fontSize: 10,
      fontWeight: 950,
      letterSpacing: ".08em",
      textTransform: "uppercase",
    }}>
      {children}
    </span>
  );
}

function Bar({ value, color }) {
  return (
    <div style={{ height: 10, borderRadius: 999, background: "#1E293B", border: "1px solid rgba(16,12,13,.12)", overflow: "hidden" }}>
      <div style={{ width: `${clamp(value)}%`, height: "100%", borderRadius: 999, background: color || riskColor(value) }} />
    </div>
  );
}

function Mini({ label, value, color = C.blue }) {
  return (
    <div style={{ border: `1px solid ${C.line}`, borderRadius: 20, padding: 12, background: "#0F172A" }}>
      <div style={{ color: C.muted, fontSize: 10, fontWeight: 950, letterSpacing: ".1em", textTransform: "uppercase" }}>{label}</div>
      <div style={{ marginTop: 6, color, fontWeight: 1000, fontSize: 23 }}>{value}</div>
    </div>
  );
}


function Matrix({ rows, top }) {
  return (
    <svg viewBox="0 0 860 330" style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label="Matrice criticité fréquence gravité">
      <defs>
        <linearGradient id="qeiMatrixPremiumReal" x1="0" x2="1">
          <stop offset="0%" stopColor="rgba(16,185,129,.18)" />
          <stop offset="48%" stopColor="rgba(245,158,11,.18)" />
          <stop offset="100%" stopColor="rgba(244,63,94,.18)" />
        </linearGradient>
        <filter id="dotShadow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#EAF2FF" floodOpacity=".22" />
        </filter>
      </defs>

      <rect x="34" y="18" width="792" height="286" rx="32" fill="#1F2937" stroke="rgba(148,163,184,.28)" />
      <rect x="92" y="45" width="660" height="210" rx="26" fill="url(#qeiMatrixPremiumReal)" stroke="#8F7769" strokeWidth="2" />

      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <line x1={92 + i * 165} y1="45" x2={92 + i * 165} y2="255" stroke="rgba(18,13,11,.16)" />
          <line x1="92" y1={45 + i * 52.5} x2="752" y2={45 + i * 52.5} stroke="rgba(18,13,11,.16)" />
        </g>
      ))}

      <text x="99" y="286" fill="#111827" fontSize="12" fontWeight="950">Fréquence faible</text>
      <text x="620" y="286" fill="#111827" fontSize="12" fontWeight="950">Fréquence forte</text>
      <text x="38" y="95" fill="#111827" fontSize="12" fontWeight="950" transform="rotate(-90 38 95)">Gravité élevée</text>

      <text x="145" y="72" fill="#166534" fontSize="11" fontWeight="950">Zone maîtrisée</text>
      <text x="390" y="72" fill="#92400E" fontSize="11" fontWeight="950">Zone vigilance</text>
      <text x="610" y="72" fill="#FDA4AF" fontSize="11" fontWeight="950">Zone critique</text>

      {rows.map((row) => {
        const x = 92 + clamp(row.frequency) * 6.6;
        const y = 255 - clamp(row.severity) * 2.1;
        const value = composite(row);
        const critical = row.id === top.id;
        return (
          <g key={row.id} filter="url(#dotShadow)">
            <circle cx={x} cy={y} r={critical ? 17 : 11} fill={critical ? C.red : riskColor(value)} stroke="#111827" strokeWidth="4" />
            <circle cx={x - 3} cy={y - 4} r={critical ? 5 : 3} fill="rgba(255,255,255,.85)" />
            <text x={x + 18} y={y - 9} fill="#111827" fontSize="10" fontWeight="900">
              {row.defect.slice(0, 34)}
            </text>
            <text x={x + 18} y={y + 6} fill="#9FB0C8" fontSize="9" fontWeight="800">
              {value}/100 · RPN {rpn(row)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}


function Pareto({ rows }) {
  const sorted = [...rows].sort((a, b) => composite(b) - composite(a)).slice(0, 6);
  const max = Math.max(...sorted.map(composite), 1);

  return (
    <svg viewBox="0 0 860 330" style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label="Pareto des risques composites">
      <defs>
        <linearGradient id="paretoFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#F43F5E" />
          <stop offset="45%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>

      <rect x="34" y="18" width="792" height="286" rx="32" fill="#1F2937" stroke="rgba(148,163,184,.28)" />
      <line x1="78" y1="258" x2="780" y2="258" stroke="#111827" strokeWidth="2" />
      <line x1="78" y1="58" x2="78" y2="258" stroke="#111827" strokeWidth="2" />

      {sorted.map((row, i) => {
        const value = composite(row);
        const h = value / max * 175;
        const x = 105 + i * 108;
        const y = 258 - h;
        return (
          <g key={row.id}>
            <rect x={x} y={y} width="58" height={h} rx="16" fill="url(#paretoFill)" opacity=".9" />
            <text x={x + 29} y={y - 10} textAnchor="middle" fill="#111827" fontSize="12" fontWeight="1000">{value}</text>
            <text x={x + 29} y="281" textAnchor="middle" fill="#111827" fontSize="10" fontWeight="900">{row.family}</text>
            <text x={x + 29} y="297" textAnchor="middle" fill="#9FB0C8" fontSize="8.5" fontWeight="800">{row.defect.slice(0, 14)}</text>
          </g>
        );
      })}

      <path
        d={sorted.map((row, i) => {
          const value = composite(row);
          const x = 134 + i * 108;
          const y = 258 - (value / max * 175);
          return `${i === 0 ? "M" : "L"}${x} ${y}`;
        }).join(" ")}
        fill="none"
        stroke="#111827"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}


function BodyMap({ rows }) {
  const segments = [
    ["Cou / cervicales", "Cou"],
    ["Épaules", "Épaules"],
    ["Dos / lombaires", "Dos"],
    ["Poignet · main", "Poignet"],
    ["Genoux", "Genoux"],
    ["Fatigue globale", "Fatigue"],
  ].map(([label, token]) => {
    const related = rows.filter((r) => r.segment.toLowerCase().includes(token.toLowerCase()));
    const value = related.length ? Math.round(related.reduce((s, r) => s + clamp(r.ergonomicImpact), 0) / related.length) : 42;
    return [label, value];
  });

  const get = (name) => segments.find(([label]) => label.includes(name))?.[1] || 40;

  return (
    <svg viewBox="0 0 900 360" style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label="Body map ergonomique segmentaire">
      <defs>
        <radialGradient id="skin" cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#F7C9A9" />
          <stop offset="100%" stopColor="#64748B" />
        </radialGradient>
        <filter id="bodyShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="12" stdDeviation="8" floodColor="#EAF2FF" floodOpacity=".18" />
        </filter>
      </defs>

      <rect x="30" y="20" width="840" height="316" rx="34" fill="#1F2937" stroke="rgba(148,163,184,.28)" />

      <g transform="translate(70, 28)" filter="url(#bodyShadow)">
        <circle cx="190" cy="54" r="30" fill="url(#skin)" stroke="#38BDF8" strokeWidth="2" />
        <path d="M163 92 C145 125 145 190 162 238 C170 262 210 262 218 238 C235 190 235 125 217 92 Z" fill="#1D4ED8" stroke="#111827" strokeWidth="2" />
        <path d="M157 104 C112 126 94 164 82 225" stroke="url(#skin)" strokeWidth="18" strokeLinecap="round" />
        <path d="M223 104 C268 126 286 164 298 225" stroke="url(#skin)" strokeWidth="18" strokeLinecap="round" />
        <path d="M170 236 C162 270 158 294 154 318" stroke="url(#skin)" strokeWidth="18" strokeLinecap="round" />
        <path d="M210 236 C218 270 222 294 226 318" stroke="url(#skin)" strokeWidth="18" strokeLinecap="round" />

        <ellipse cx="190" cy="88" rx="38" ry="18" fill={riskColor(get("Cou"))} opacity=".42" />
        <ellipse cx="147" cy="115" rx="52" ry="30" fill={riskColor(get("Épaules"))} opacity=".40" />
        <ellipse cx="233" cy="115" rx="52" ry="30" fill={riskColor(get("Épaules"))} opacity=".40" />
        <ellipse cx="190" cy="175" rx="70" ry="62" fill={riskColor(get("Dos"))} opacity=".36" />
        <ellipse cx="93" cy="226" rx="30" ry="20" fill={riskColor(get("Poignet"))} opacity=".46" />
        <ellipse cx="287" cy="226" rx="30" ry="20" fill={riskColor(get("Poignet"))} opacity=".46" />
        <ellipse cx="154" cy="292" rx="24" ry="20" fill={riskColor(get("Genoux"))} opacity=".35" />
        <ellipse cx="226" cy="292" rx="24" ry="20" fill={riskColor(get("Genoux"))} opacity=".35" />

        <line x1="330" y1="88" x2="260" y2="88" stroke="#9FB0C8" strokeWidth="2" strokeDasharray="6 6" />
        <line x1="330" y1="148" x2="255" y2="170" stroke="#9FB0C8" strokeWidth="2" strokeDasharray="6 6" />
        <line x1="330" y1="226" x2="287" y2="226" stroke="#9FB0C8" strokeWidth="2" strokeDasharray="6 6" />
      </g>

      {segments.map(([label, value], i) => {
        const y = 58 + i * 44;
        return (
          <g key={label}>
            <text x="500" y={y + 10} fill="#111827" fontSize="13" fontWeight="1000">{label}</text>
            <rect x="650" y={y} width="165" height="14" rx="7" fill="#1E293B" />
            <rect x="650" y={y} width={Math.min(165, value * 1.65)} height="14" rx="7" fill={riskColor(value)} />
            <text x="830" y={y + 11} fill={riskColor(value)} fontSize="13" fontWeight="1000">{value}/100</text>
          </g>
        );
      })}

      <text x="500" y="322" fill="#9FB0C8" fontSize="11" fontWeight="800">
        Lecture : couleur = intensité d’exposition ergonomique issue des défauts qualité et gestes réels.
      </text>
    </svg>
  );
}


function Sipoc({ top }) {
  const items = [
    ["Supplier", "Matière / méthode"],
    ["Input", "Tissu / commande"],
    ["Process", "Geste réel"],
    ["Output", "Défaut + TMS"],
    ["Customer", "Client / opérateur"],
  ];

  return (
    <svg viewBox="0 0 900 300" style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label="SIPOC qualité ergonomie">
      <defs>
        <marker id="qeiArrowPremium2" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0 0 L8 4 L0 8 Z" fill="#111827" />
        </marker>
        <linearGradient id="sipocCard" x1="0" x2="1">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#111827" />
        </linearGradient>
      </defs>

      <rect x="28" y="22" width="844" height="250" rx="34" fill="#1F2937" stroke="rgba(148,163,184,.28)" />

      {items.map(([title, sub], i) => {
        const x = 46 + i * 164;
        const danger = i === 3;
        return (
          <g key={title}>
            <rect x={x} y="62" width="138" height="104" rx="22" fill={danger ? "rgba(244,63,94,.18)" : "url(#sipocCard)"} stroke={danger ? C.red : C.rose} strokeWidth="2" />
            <text x={x + 69} y="102" textAnchor="middle" fill="#111827" fontSize="15" fontWeight="1000">{title}</text>
            <text x={x + 69} y="130" textAnchor="middle" fill="#9FB0C8" fontSize="10.5" fontWeight="850">{sub}</text>
            <circle cx={x + 69} cy="153" r="5" fill={danger ? C.red : C.rose} />
            {i < 4 && <path d={`M${x + 138} 113 H${x + 164}`} stroke="#111827" strokeWidth="3" markerEnd="url(#qeiArrowPremium2)" />}
          </g>
        );
      })}

      <rect x="78" y="198" width="744" height="48" rx="20" fill="rgba(244,63,94,.14)" stroke={C.red} />
      <text x="450" y="227" textAnchor="middle" fill="#FDA4AF" fontSize="14" fontWeight="1000">
        {top.defect} · {top.segment} · preuve terrain · action corrective
      </text>
    </svg>
  );
}

function Qrqc({ top }) {
  const rows = [
    ["Sécuriser", "Isoler pièce ou lot douteux", "Photo défaut + référence commande + poste", "Qualité", "Immédiat", "Prioritaire", "red"],
    ["Observer", "Comparer geste prescrit et geste réel", "Capture vidéo ou observation terrain", "HSE / Ergonome", "J+1", "À documenter", "blue"],
    ["Analyser", "Relier défaut, 5M et segment corporel exposé", "Ishikawa + body map + matrice criticité", "Méthodes + Qualité", "J+3", "Analyse", "blue"],
    ["Corriger", top.action, top.proof, "Production", top.delay, "Action", "blue"],
    ["Contrôler", "Comparer défauts, reprises, inconfort et temps cycle", "Indicateurs J+1 / J+7 / J+30", "Manager ligne", "J+30", "Suivi", "green"],
  ];

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={tableStyle}>
        <thead>
          <tr>
            {["Phase", "Action terrain", "Preuve attendue", "Responsable", "Délai", "Statut"].map((h) => (
              <th key={h} style={thStyle}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>
              <td style={tdStyle}><strong style={{ color: C.blue }}>{row[0]}</strong></td>
              <td style={tdStyle}>{row[1]}</td>
              <td style={tdStyle}>{row[2]}</td>
              <td style={tdStyle}>{row[3]}</td>
              <td style={tdStyle}>{row[4]}</td>
              <td style={tdStyle}><Badge tone={row[6]}>{row[5]}</Badge></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EditField({ label, value, onChange }) {
  return (
    <label style={{ display: "grid", gap: 6 }}>
      <span style={fieldLabelStyle}>{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} style={inputStyle} />
    </label>
  );
}

function EditNumber({ label, value, onChange }) {
  return (
    <label style={{ display: "grid", gap: 6 }}>
      <span style={fieldLabelStyle}>{label}</span>
      <input type="number" value={value} onChange={(e) => onChange(e.target.value)} style={inputStyle} />
    </label>
  );
}

export default function QualityErgonomicsOperationalProgram() {
  const [rows, setRows] = useState(INITIAL_DEFECTS);
  const [mode, setMode] = useState("overview");
  const [activeId, setActiveId] = useState(INITIAL_DEFECTS[0].id);
  const [scenario, setScenario] = useState(25);
  const [filter, setFilter] = useState("Tous");

  const families = useMemo(() => ["Tous", ...Array.from(new Set(rows.map((r) => r.family)))], [rows]);

  const visibleRows = useMemo(() => {
    return filter === "Tous" ? rows : rows.filter((r) => r.family === filter);
  }, [rows, filter]);

  const top = useMemo(() => {
    return [...visibleRows].sort((a, b) => composite(b) - composite(a))[0] || visibleRows[0] || rows[0];
  }, [visibleRows, rows]);

  const active = rows.find((r) => r.id === activeId) || top;

  const metrics = useMemo(() => {
    const base = visibleRows.length ? visibleRows : rows;
    const globalRisk = Math.round(base.reduce((s, r) => s + composite(r), 0) / Math.max(1, base.length));
    const avgRpn = Math.round(base.reduce((s, r) => s + rpn(r), 0) / Math.max(1, base.length));
    const quality = Math.round(base.reduce((s, r) => s + clamp(r.qualityImpact), 0) / Math.max(1, base.length));
    const ergo = Math.round(base.reduce((s, r) => s + clamp(r.ergonomicImpact), 0) / Math.max(1, base.length));
    const proof = Math.round((base.filter((r) => r.proof).length / Math.max(1, base.length)) * 100);
    const roi = Math.round(base.reduce((s, r) => s + clamp(r.frequency) * clamp(r.severity) * clamp(r.expectedGain), 0) / 10);
    const afterRisk = Math.max(0, Math.round(globalRisk * (1 - scenario / 100)));
    return { globalRisk, avgRpn, quality, ergo, proof, roi, afterRisk };
  }, [visibleRows, rows, scenario]);

  function updateRow(id, key, value) {
    setRows((current) =>
      current.map((row) =>
        row.id === id
          ? {
              ...row,
              [key]: [
                "frequency",
                "severity",
                "detectability",
                "costImpact",
                "qualityImpact",
                "ergonomicImpact",
                "cycleImpact",
                "customerImpact",
                "recurrence",
                "expectedGain",
              ].includes(key)
                ? Number(value)
                : value,
            }
          : row
      )
    );
  }

  function exportJson() {
    downloadFile(
      "sbm-quality-ergonomics-operational-data.json",
      JSON.stringify({ rows, scenario, generatedAt: new Date().toISOString() }, null, 2),
      "application/json;charset=utf-8"
    );
  }

  function exportCsv() {
    const headers = [
      "ncCode",
      "defect",
      "station",
      "process",
      "operation",
      "family",
      "frequency",
      "severity",
      "detectability",
      "costImpact",
      "qualityImpact",
      "ergonomicImpact",
      "cycleImpact",
      "customerImpact",
      "recurrence",
      "segment",
      "standardGap",
      "rootCause",
      "tmsMechanism",
      "action",
      "proof",
      "owner",
      "delay",
      "expectedGain",
      "recommendation",
    ];
    const csv = [
      headers.join(","),
      ...rows.map((row) =>
        headers.map((key) => `"${String(row[key] ?? "").replace(/"/g, '""')}"`).join(",")
      ),
    ].join("\n");
    downloadFile("sbm-quality-ergonomics-operational-data.csv", csv, "text/csv;charset=utf-8");
  }

  function exportExcel() {
    const html = `<html><head><meta charset="utf-8" /></head><body><table border="1"><thead><tr><th>NC</th><th>Défaut</th><th>Poste</th><th>Process</th><th>RPN</th><th>Composite</th><th>Action</th><th>Preuve</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${esc(r.ncCode)}</td><td>${esc(r.defect)}</td><td>${esc(r.station)}</td><td>${esc(r.process)}</td><td>${rpn(r)}</td><td>${composite(r)}</td><td>${esc(r.action)}</td><td>${esc(r.proof)}</td></tr>`).join("")}</tbody></table></body></html>`;
    downloadFile("sbm-quality-ergonomics-analysis.xls", html, "application/vnd.ms-excel;charset=utf-8");
  }

  function exportWord() {
    downloadFile("sbm-quality-ergonomics-report.doc", buildReportHtml(rows, metrics, top), "application/msword;charset=utf-8");
  }

  function openPrintReport() {
    const html = buildReportHtml(rows, metrics, top);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  return (
    <section
      id="quality-ergonomics-operational-program"
      style={{
        marginTop: 34,
        padding: 20,
        borderRadius: 40,
        border: `1px solid ${C.line}`,
        background:
          "radial-gradient(circle at 10% 0%, rgba(37,99,235,.22), transparent 30%), radial-gradient(circle at 92% 8%, rgba(5,150,105,.18), transparent 28%), linear-gradient(135deg, #111827 0%, #1F2937 45%, #273449 100%)",
        boxShadow: "0 34px 110px rgba(16,12,13,.16)",
      }}
    >
      <header style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: 18, alignItems: "center", marginBottom: 18 }}>
        <div>
          <p style={{ margin: 0, color: C.cyan, fontSize: 11, fontWeight: 1000, letterSpacing: ".17em", textTransform: "uppercase" }}>
            Programme opérationnel complet · qualité × ergonomie × TMS
          </p>
          <h2 style={{ margin: "7px 0 0", color: C.ink, fontSize: "clamp(34px, 5vw, 66px)", lineHeight: .92, letterSpacing: "-.075em", fontWeight: 1000 }}>
            Quality Ergonomics Intelligence Cockpit
          </h2>
          <p style={{ maxWidth: 1100, margin: "13px 0 0", color: C.muted, lineHeight: 1.75, fontWeight: 700 }}>
            Interface active et exploitable : elle transforme les défauts qualité en diagnostic ergonomique,
            priorise les risques TMS, relie les causes 5M, propose QRQC/CAPA, gère les preuves et génère
            les rapports Word, Excel, CSV, JSON et PDF.
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
          <Button onClick={exportJson} tone="dark">JSON</Button>
          <Button onClick={exportCsv} tone="blue">CSV</Button>
          <Button onClick={exportExcel} tone="green">Excel</Button>
          <Button onClick={exportWord} tone="dark">Word</Button>
          <Button onClick={openPrintReport} tone="dark">PDF</Button>
        </div>
      </header>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: 12, marginBottom: 16 }}>
        <Kpi label="Risque composite" value={`${metrics.globalRisk}/100`} hint={riskLabel(metrics.globalRisk)} tone={metrics.globalRisk >= 75 ? "red" : "blue"} />
        <Kpi label="RPN moyen" value={metrics.avgRpn} hint="Fréquence × gravité × détectabilité" tone="amber" />
        <Kpi label="Impact qualité" value={`${metrics.quality}/100`} hint="NC, reprises, coût, client" tone="violet" />
        <Kpi label="Impact TMS" value={`${metrics.ergo}/100`} hint="Segments et contrainte réelle" tone="red" />
        <Kpi label="Preuves" value={`${metrics.proof}%`} hint="Photos, mesures, QRQC" tone="green" />
        <Kpi label="ROI prévention" value={`${metrics.roi} u`} hint="Gain potentiel estimé" tone="blue" />
      </section>

      <nav style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
        {[
          ["overview", "Vision"],
          ["operations", "Opérations"],
          ["risks", "Risques"],
          ["models", "Modèles"],
          ["capa", "QRQC / CAPA"],
          ["proofs", "Preuves"],
          ["data", "Données"],
          ["report", "Rapport"],
        ].map(([id, label]) => (
          <Button key={id} active={mode === id} onClick={() => setMode(id)}>{label}</Button>
        ))}
        <span style={{ flex: 1 }} />
        {families.map((family) => (
          <Button key={family} active={filter === family} onClick={() => setFilter(family)}>{family}</Button>
        ))}
      </nav>

      {mode === "overview" && (
        <div style={{ display: "grid", gridTemplateColumns: "1.08fr .92fr", gap: 14 }}>
          <Card tone="danger">
            <Badge tone="red">Priorité intelligente</Badge>
            <h3 style={titleStyle}>{top.defect} · {top.station}</h3>
            <p style={pStyle}>
              Risque composite <strong>{composite(top)}/100</strong>, RPN <strong>{rpn(top)}</strong>,
              segment critique <strong>{top.segment}</strong>.
            </p>
            <p style={pStyle}>{top.rootCause}</p>
            <Bar value={composite(top)} color={riskColor(composite(top))} />
          </Card>

          <Card tone="blue">
            <Badge tone="blue">Décision recommandée</Badge>
            <h3 style={titleStyle}>{top.action}</h3>
            <p style={pStyle}><strong>Preuve :</strong> {top.proof}</p>
            <p style={pStyle}><strong>Responsables :</strong> {top.owner} · <strong>Délai :</strong> {top.delay}</p>
          </Card>

          <Card style={{ gridColumn: "1 / -1" }}>
            <h3 style={titleStyle}>Chaîne logique qualité → geste réel → TMS → action</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 10 }}>
              {[
                ["Défaut", top.defect, "red"],
                ["Geste réel", top.operation, "blue"],
                ["Mécanisme TMS", top.tmsMechanism, "amber"],
                ["Cause racine", top.rootCause, "violet"],
                ["Action", top.action, "green"],
              ].map(([label, text, tone]) => (
                <Card key={label} tone={tone === "red" ? "danger" : tone === "green" ? "green" : tone === "blue" ? "blue" : "default"} style={{ boxShadow: "none" }}>
                  <Badge tone={tone}>{label}</Badge>
                  <p style={{ ...pStyle, marginBottom: 0 }}>{text}</p>
                </Card>
              ))}
            </div>
          </Card>
        </div>
      )}

      {mode === "operations" && (
        <Card>
          <h3 style={titleStyle}>Table opérationnelle NC · défauts · TMS · action</h3>
          <div style={{ overflowX: "auto" }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  {["NC", "Défaut", "Poste", "Process", "Fréq.", "Gravité", "RPN", "Composite", "Segment", "Action"].map((h) => (
                    <th key={h} style={thStyle}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row) => (
                  <tr key={row.id} onClick={() => setActiveId(row.id)} style={{ cursor: "pointer", background: row.id === active.id ? "#FFF1E8" : "transparent" }}>
                    <td style={tdStyle}><strong>{row.ncCode}</strong></td>
                    <td style={tdStyle}>{row.defect}<span style={smallStyle}>{row.family}</span></td>
                    <td style={tdStyle}>{row.station}</td>
                    <td style={tdStyle}>{row.process}</td>
                    <td style={tdStyle}>{row.frequency}%</td>
                    <td style={tdStyle}>{row.severity}/100<Bar value={row.severity} color={riskColor(row.severity)} /></td>
                    <td style={{ ...tdStyle, color: riskColor(row.severity), fontWeight: 950 }}>{rpn(row)}</td>
                    <td style={{ ...tdStyle, color: riskColor(composite(row)), fontWeight: 950 }}>{composite(row)}/100</td>
                    <td style={tdStyle}>{row.segment}</td>
                    <td style={tdStyle}>{row.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {mode === "risks" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <Card>
            <h3 style={titleStyle}>Simulation avant / après amélioration</h3>
            <p style={pStyle}>Ajuste l’hypothèse de réduction pour évaluer l’effet des actions sur le risque composite.</p>
            <input type="range" min="0" max="60" value={scenario} onChange={(e) => setScenario(Number(e.target.value))} style={{ width: "100%" }} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 12 }}>
              <Mini label="Avant" value={`${metrics.globalRisk}/100`} color={riskColor(metrics.globalRisk)} />
              <Mini label={`Après -${scenario}%`} value={`${metrics.afterRisk}/100`} color={riskColor(metrics.afterRisk)} />
            </div>
          </Card>

          <Card>
            <h3 style={titleStyle}>Interprétation fiable</h3>
            <p style={pStyle}>
              Le score n’est pas décoratif : il combine impact qualité, contrainte ergonomique, coût,
              cycle, récurrence et impact client. Cela donne une priorité exploitable par Qualité, HSE,
              Méthodes et Production.
            </p>
            <p style={pStyle}>
              Priorité actuelle : <strong>{top.defect}</strong>, score <strong>{composite(top)}/100</strong>.
            </p>
          </Card>

          <Card style={{ gridColumn: "1 / -1" }}>
            <h3 style={titleStyle}>Matrice criticité fréquence × gravité</h3>
            <Matrix rows={visibleRows} top={top} />
          </Card>
        </div>
      )}

      {mode === "models" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <Card><h3 style={titleStyle}>SIPOC · Qualité → Ergonomie</h3><Sipoc top={top} /></Card>
          <Card><h3 style={titleStyle}>Body map segmentaire</h3><BodyMap rows={visibleRows} /></Card>
          <Card><h3 style={titleStyle}>Pareto des risques composites</h3><Pareto rows={visibleRows} /></Card>
          <Card><h3 style={titleStyle}>Matrice criticité</h3><Matrix rows={visibleRows} top={top} /></Card>
        </div>
      )}

      {mode === "capa" && (
        <div style={{ display: "grid", gap: 14 }}>
          <Card><h3 style={titleStyle}>QRQC terrain structuré</h3><Qrqc top={top} /></Card>
          <Card>
            <h3 style={titleStyle}>Plan CAPA priorisé</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: 12 }}>
              {[...visibleRows].sort((a, b) => composite(b) - composite(a)).slice(0, 6).map((row, i) => (
                <Card key={row.id} tone={i === 0 ? "danger" : i === 1 ? "blue" : "green"} style={{ boxShadow: "none" }}>
                  <Badge tone={i === 0 ? "red" : i === 1 ? "blue" : "green"}>Priorité {i + 1}</Badge>
                  <h4 style={{ margin: "10px 0 6px", fontSize: 16 }}>{row.action}</h4>
                  <p style={pStyle}><strong>Cible :</strong> {row.defect} · {row.segment}</p>
                  <p style={pStyle}><strong>Gain attendu :</strong> -{row.expectedGain}% · <strong>Délai :</strong> {row.delay}</p>
                </Card>
              ))}
            </div>
          </Card>
        </div>
      )}

      {mode === "proofs" && (
        <Card>
          <h3 style={titleStyle}>Preuves terrain et images à intégrer</h3>
          <p style={pStyle}>Les preuves transforment l’analyse en dossier exploitable : défaut, posture, poste, action, contrôle.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 }}>
            {PHOTO_SLOTS.map(([label, desc]) => (
              <div key={label} style={{ minHeight: 162, border: "2px dashed #475569", borderRadius: 24, padding: 12, background: "#0F172A" }}>
                <div style={{ height: 82, borderRadius: 18, background: "repeating-linear-gradient(45deg,#1E293B 0,#1E293B 8px,#111827 8px,#111827 16px)", display: "grid", placeItems: "center", color: C.muted, fontSize: 10, fontWeight: 950, textTransform: "uppercase" }}>
                  Insérer image
                </div>
                <strong style={{ display: "block", marginTop: 10 }}>{label}</strong>
                <span style={{ display: "block", marginTop: 4, color: C.muted, fontSize: 12, lineHeight: 1.45 }}>{desc}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {mode === "data" && (
        <Card>
          <h3 style={titleStyle}>Données actives et modifiables</h3>
          <p style={pStyle}>Modifier ces valeurs change directement les KPI, matrices, priorités, recommandations et rapports.</p>
          <div style={{ display: "grid", gap: 12 }}>
            {rows.map((row) => (
              <Card key={row.id} style={{ boxShadow: "none" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 100px 100px 100px", gap: 10, alignItems: "end" }}>
                  <EditField label="Défaut" value={row.defect} onChange={(v) => updateRow(row.id, "defect", v)} />
                  <EditField label="Poste" value={row.station} onChange={(v) => updateRow(row.id, "station", v)} />
                  <EditNumber label="Fréq." value={row.frequency} onChange={(v) => updateRow(row.id, "frequency", v)} />
                  <EditNumber label="Gravité" value={row.severity} onChange={(v) => updateRow(row.id, "severity", v)} />
                  <EditNumber label="Détect." value={row.detectability} onChange={(v) => updateRow(row.id, "detectability", v)} />
                </div>
              </Card>
            ))}
          </div>
        </Card>
      )}

      {mode === "report" && (
        <Card tone="green">
          <Badge tone="green">Rapport final téléchargeable</Badge>
          <h3 style={titleStyle}>Générer le rapport depuis l’analyse active</h3>
          <p style={pStyle}>
            Le rapport est la sortie finale : il utilise les données, KPI, modèles, actions, preuves,
            recommandations et interprétations du module.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
            <Button onClick={openPrintReport} tone="dark">Ouvrir rapport PDF</Button>
            <Button onClick={exportWord} tone="dark">Télécharger Word</Button>
            <Button onClick={exportExcel} tone="green">Télécharger Excel</Button>
            <Button onClick={exportCsv} tone="blue">Télécharger CSV</Button>
            <Button onClick={exportJson} tone="dark">Télécharger JSON</Button>
          </div>
        </Card>
      )}

      <style jsx>{`
        @media (max-width: 1200px) {
          section[style*="repeat(6"],
          div[style*="1.08fr"],
          div[style*="1fr 1fr"],
          div[style*="repeat(5"],
          div[style*="repeat(3"],
          div[style*="1fr 1fr 100px"] {
            grid-template-columns: 1fr !important;
          }
          header {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
}

function buildReportHtml(rows, metrics, top) {
  const tableRows = rows.map((r) => `
    <tr>
      <td>${esc(r.ncCode)}</td>
      <td>${esc(r.defect)}</td>
      <td>${esc(r.station)}</td>
      <td>${esc(r.process)}</td>
      <td>${rpn(r)}</td>
      <td>${composite(r)}/100</td>
      <td>${esc(r.segment)}</td>
      <td>${esc(r.action)}</td>
      <td>${esc(r.proof)}</td>
    </tr>
  `).join("");

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8"/>
<title>SBM Rapport Qualité Ergonomie TMS</title>
<style>
@page{size:A4;margin:10mm}
*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
body{margin:0;font-family:Segoe UI,Arial,sans-serif;color:#EAF2FF;background:#111827}
.page{padding:22px;page-break-after:always}
.cover{min-height:260mm;border-radius:28px;padding:30px;color:white;background:radial-gradient(circle at 15% 5%,rgba(204,139,101,.38),transparent 35%),linear-gradient(135deg,#EAF2FF,#2A1E1A);display:flex;flex-direction:column;justify-content:space-between}
h1{font-size:48px;line-height:.94;letter-spacing:-2px;margin:0}
h2{font-size:24px;border-bottom:4px solid #38BDF8;padding-bottom:8px}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:24px}
.kpi{border:1px solid rgba(255,255,255,.22);border-radius:20px;padding:14px;background:rgba(255,255,255,.1)}
.kpi span{display:block;color:#F1DED0;font-size:9px;font-weight:900;text-transform:uppercase}
.kpi b{display:block;margin-top:8px;color:#111827;font-size:28px}
.box{border:1px solid rgba(148,163,184,.28);border-radius:18px;padding:14px;margin:12px 0}
table{width:100%;border-collapse:collapse;font-size:8.5px;table-layout:fixed}
th{background:#EAF2FF;color:white}
td,th{border:1px solid rgba(148,163,184,.28);padding:7px;vertical-align:top;word-break:break-word}
@media print{.page{padding:0}.cover{border-radius:0}}
</style>
</head>
<body>
<section class="page">
  <div class="cover">
    <div>
      <p style="font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#F4C7A7;font-weight:900;">SBM · Qualité produit · Ergonomie intégrée</p>
      <h1>Rapport Qualité · Ergonomie · TMS</h1>
      <p style="max-width:760px;line-height:1.7;color:#F8EDE3;">Rapport généré depuis l’analyse active : défauts, NC, postes, risques TMS, causes, QRQC, CAPA, preuves et recommandations.</p>
      <div class="kpis">
        <div class="kpi"><span>Risque composite</span><b>${metrics.globalRisk}/100</b></div>
        <div class="kpi"><span>RPN moyen</span><b>${metrics.avgRpn}</b></div>
        <div class="kpi"><span>Impact qualité</span><b>${metrics.quality}/100</b></div>
        <div class="kpi"><span>ROI prévention</span><b>${metrics.roi} u</b></div>
      </div>
    </div>
    <div class="box" style="border-color:rgba(255,255,255,.22);background:rgba(255,255,255,.1);">
      <h2 style="color:white;border-color:#F4C7A7;">Priorité</h2>
      <p style="color:#111827;"><b>${esc(top.defect)}</b> · ${esc(top.station)} · ${esc(top.segment)}</p>
      <p style="color:#111827;">${esc(top.action)}</p>
    </div>
  </div>
</section>
<section class="page">
  <h2>1. Tableau NC · défauts · TMS · actions</h2>
  <table>
    <thead><tr><th>NC</th><th>Défaut</th><th>Poste</th><th>Process</th><th>RPN</th><th>Composite</th><th>Segment</th><th>Action</th><th>Preuve</th></tr></thead>
    <tbody>${tableRows}</tbody>
  </table>
  <h2>2. Interprétation</h2>
  <div class="box">
    <p><b>Priorité :</b> ${esc(top.defect)} au poste ${esc(top.station)}.</p>
    <p><b>Cause racine :</b> ${esc(top.rootCause)}</p>
    <p><b>Mécanisme TMS :</b> ${esc(top.tmsMechanism)}</p>
    <p><b>Recommandation :</b> ${esc(top.recommendation)}</p>
  </div>
</section>
<script>window.onload=()=>setTimeout(()=>window.print(),300)</script>
</body>
</html>`;
}

const titleStyle = {
  margin: "10px 0 12px",
  color: "#111827",
  fontSize: 24,
  fontWeight: 1000,
  letterSpacing: "-.05em",
};
const pStyle = {
  color: "#1F2937",
  lineHeight: 1.65,
  fontSize: 14,
};
const tableStyle = { width: "100%", borderCollapse: "collapse", tableLayout: "fixed", minWidth: 1120, fontSize: 12 };
const thStyle = {
  background: "linear-gradient(135deg, #111827, #1D4ED8)",
  color: "#FFFFFF",
  textAlign: "left",
  padding: 10,
  fontWeight: 950,
};
const tdStyle = {
  border: "1px solid rgba(15,23,42,.14)",
  padding: 10,
  verticalAlign: "top",
  wordBreak: "break-word",
  color: "#1F2937",
  background: "rgba(255,255,255,.88)",
};
const smallStyle = {
  display: "block",
  marginTop: 4,
  color: C.muted,
  fontSize: 11,
};
const fieldLabelStyle = {
  color: C.muted,
  fontSize: 10,
  fontWeight: 950,
  letterSpacing: ".1em",
  textTransform: "uppercase",
};
const inputStyle = {
  width: "100%",
  border: "1px solid rgba(15,23,42,.18)",
  borderRadius: 14,
  padding: "10px 12px",
  outline: "none",
  color: "#111827",
  background: "#FFFFFF",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,.90)",
};