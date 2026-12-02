"use client";

import React, { useMemo, useState } from "react";
import QEIUltraDetailedReportStudio from "./QEIUltraDetailedReportStudio";
import RobotErgonomicIntelligenceStudio from "./RobotErgonomicIntelligenceStudio";
import RealDynamicFilmEvidenceStudio from "./RealDynamicFilmEvidenceStudio";
import CinematicErgoFilmStudio from "./CinematicErgoFilmStudio";
import FutureEvidenceAnalytics from "./FutureEvidenceAnalytics";
import ChartsProofsProStudio from "./ChartsProofsProStudio";
import PremiumAnalyticsProStudio from "./PremiumAnalyticsProStudio";
import Hologram5DRiskTwin from "./Hologram5DRiskTwin";

const C = {
  page: "#F5F7FB",
  panel: "#FFFFFF",
  soft: "#F8FAFC",
  ink: "#111827",
  text: "#243044",
  muted: "#64748B",
  line: "rgba(15,23,42,.12)",
  navy: "#0F172A",
  blue: "#2563EB",
  cyan: "#0891B2",
  green: "#059669",
  amber: "#D97706",
  red: "#E11D48",
  violet: "#7C3AED",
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
    body: ["neck", "shoulder", "trunk"],
    segment: "Dos · Épaules · Cou",
    cause: "Flexion du tronc, fatigue visuelle, repérage instable, recalages répétés du tissu.",
    root: "Le poste suppose une mesure stable, mais le réel impose des ajustements continus liés à la variabilité textile.",
    action: "Table réglable, gabarit dimensionnel, double contrôle visuel et standard photo.",
    proof: "Mesure dimensionnelle + photo poste + capture posture.",
    owner: "Qualité + Méthodes + HSE",
    delay: "J+7",
    model: "SIPOC + 5M + PDCA",
    gain: 32,
    investment: 1200,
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
    body: ["neck", "wrist", "hand"],
    segment: "Poignet · Doigts · Cou",
    cause: "Fatigue poignet, cadence élevée, guidage tissu instable, manque de micro-pauses.",
    root: "La précision manuelle demandée dépasse le support physique disponible au poste.",
    action: "Support avant-bras, rotation courte, standard de guidage tissu et micro-pauses ciblées.",
    proof: "Vidéo main-poignet + contrôle couture + retour opérateur.",
    owner: "Production + HSE",
    delay: "J+14",
    model: "DMAIC + observation geste",
    gain: 28,
    investment: 900,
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
    body: ["neck", "shoulder", "hand"],
    segment: "Main · Épaule · Cou",
    cause: "Gestes fins répétitifs, fatigue attentionnelle, repères visuels insuffisants.",
    root: "L’exigence esthétique dépend fortement du geste réel et de repères visuels insuffisamment stabilisés.",
    action: "Standard visuel, formation geste, contrôle court en ligne et repères poste.",
    proof: "Photo défaut + observation séquence + checklist contrôle.",
    owner: "Qualité + Formation",
    delay: "J+30",
    model: "PDCA + standard visuel",
    gain: 24,
    investment: 700,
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
    body: ["shoulder", "trunk"],
    segment: "Épaules · Dos",
    cause: "Manipulations excessives, chariot encombré, flux propre-sale non séparé.",
    root: "Le flux propre-sale n’est pas matérialisé assez clairement dans l’espace réel.",
    action: "Flux propre-sale, chariot adapté, zone de dépôt contrôlée.",
    proof: "Photo flux + audit 5S + indicateur salissure.",
    owner: "Production",
    delay: "J+10",
    model: "5S + 5M",
    gain: 20,
    investment: 650,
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
    body: ["trunk", "knee", "shoulder"],
    segment: "Dos · Genoux · Épaules",
    cause: "Hauteur table, espace réduit, flexion et organisation poste insuffisante.",
    root: "La variabilité des formats n’est pas absorbée par le poste actuel.",
    action: "Réorganisation poste, hauteur adaptée, standard emballage.",
    proof: "Photo poste + check dimension colis + contrôle final.",
    owner: "Méthodes + Production",
    delay: "J+15",
    model: "Lean 5S",
    gain: 22,
    investment: 800,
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
    body: ["fatigue", "trunk", "hand", "neck"],
    segment: "Fatigue globale",
    cause: "Défaut amont, surcharge, pression cadence et traitement tardif des signaux faibles.",
    root: "La retouche devient une charge organisationnelle, biomécanique et économique.",
    action: "QRQC quotidien, DMAIC transversal, standardisation des preuves.",
    proof: "Historique retouches + QRQC + feedback opérateur.",
    owner: "Manager ligne + Qualité",
    delay: "J+30",
    model: "QRQC + DMAIC",
    gain: 36,
    investment: 1500,
  },
];

const KPI_BASE = [
  { id: "defectRate", domain: "Qualité", name: "Taux de défauts", current: 18, target: 8, unit: "%", weight: 18, lower: true, desc: "Réduit la non-qualité visible et les reprises." },
  { id: "rework", domain: "Qualité", name: "Taux de retouche", current: 14, target: 5, unit: "%", weight: 16, lower: true, desc: "Indique la charge cachée qualité + TMS." },
  { id: "fpy", domain: "Qualité", name: "First Pass Yield", current: 78, target: 93, unit: "%", weight: 20, lower: false, desc: "Capacité à produire bon du premier coup." },
  { id: "proof", domain: "Qualité", name: "Couverture preuves terrain", current: 42, target: 90, unit: "%", weight: 14, lower: false, desc: "Photo, vidéo, mesure, QRQC, validation." },
  { id: "rula", domain: "Ergonomie", name: "RULA moyen", current: 6, target: 3, unit: "/7", weight: 20, lower: true, desc: "Criticité membres supérieurs." },
  { id: "reba", domain: "Ergonomie", name: "REBA moyen", current: 9, target: 5, unit: "/15", weight: 18, lower: true, desc: "Exposition globale posture-effort." },
  { id: "fatigue", domain: "Ergonomie", name: "Indice fatigue fin poste", current: 74, target: 38, unit: "/100", weight: 18, lower: true, desc: "Dérive fatigue et compensation." },
  { id: "breaks", domain: "Ergonomie", name: "Micro-pauses conformes", current: 35, target: 80, unit: "%", weight: 14, lower: false, desc: "Récupération réelle pendant l’activité." },
  { id: "cycle", domain: "Performance", name: "Écart cycle prescrit/réel", current: 22, target: 8, unit: "%", weight: 18, lower: true, desc: "Variabilité organisationnelle et cadence." },
  { id: "qrqc", domain: "Performance", name: "Clôture QRQC à délai", current: 48, target: 85, unit: "%", weight: 18, lower: false, desc: "Vitesse de traitement terrain." },
  { id: "capa", domain: "Performance", name: "Maturité CAPA", current: 44, target: 88, unit: "%", weight: 16, lower: false, desc: "Passage action → preuve → standard." },
  { id: "roi", domain: "Performance", name: "ROI prévention", current: 52, target: 85, unit: "%", weight: 16, lower: false, desc: "Gain santé-performance." },
  { id: "nps", domain: "Stratégie", name: "Satisfaction client qualité", current: 58, target: 82, unit: "/100", weight: 14, lower: false, desc: "Lien défauts, image qualité, satisfaction." },
  { id: "digital", domain: "Stratégie", name: "Digitalisation preuves", current: 38, target: 90, unit: "%", weight: 14, lower: false, desc: "Données exploitables pour décisions." },
  { id: "agility", domain: "Stratégie", name: "Agilité organisationnelle", current: 55, target: 85, unit: "%", weight: 16, lower: false, desc: "Capacité à apprendre et corriger vite." },
  { id: "resilience", domain: "Stratégie", name: "Résilience flux qualité", current: 62, target: 88, unit: "%", weight: 16, lower: false, desc: "Stabilité du flux face à la variabilité." },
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
  const c = Number(k.current);
  const t = Math.max(Number(k.target), 0.1);
  return k.lower ? clamp((t / Math.max(c, 0.1)) * 100) : clamp((c / t) * 100);
}

function tone(v) {
  if (v >= 85) return C.red;
  if (v >= 70) return C.amber;
  if (v >= 55) return C.blue;
  return C.green;
}

function kpiTone(v) {
  if (v >= 90) return C.green;
  if (v >= 75) return C.blue;
  if (v >= 55) return C.amber;
  return C.red;
}

function status(v) {
  if (v >= 85) return "Critique";
  if (v >= 70) return "Élevé";
  if (v >= 55) return "Modéré";
  return "Maîtrisé";
}

function kpiStatus(v) {
  if (v >= 90) return "Excellent";
  if (v >= 75) return "Stable";
  if (v >= 55) return "Vigilance";
  return "Critique";
}

function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c]));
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

function Card({ children, color = C.blue, style }) {
  return (
    <section style={{
      background: C.panel,
      border: `1px solid ${C.line}`,
      borderTop: `5px solid ${color}`,
      borderRadius: 28,
      padding: 18,
      boxShadow: "0 18px 50px rgba(15,23,42,.08)",
      color: C.ink,
      ...style,
    }}>
      {children}
    </section>
  );
}

function Button({ children, active, onClick, dark }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        border: active || dark ? "1px solid transparent" : `1px solid ${C.line}`,
        background: active ? `linear-gradient(135deg, ${C.navy}, ${C.blue})` : dark ? C.navy : "#FFFFFF",
        color: active || dark ? "#FFFFFF" : C.ink,
        borderRadius: 999,
        minHeight: 42,
        padding: "0 15px",
        fontWeight: 900,
        cursor: "pointer",
        boxShadow: active ? "0 12px 26px rgba(37,99,235,.22)" : "0 8px 18px rgba(15,23,42,.05)",
      }}
    >
      {children}
    </button>
  );
}

function Badge({ children, color = C.blue }) {
  return (
    <span style={{
      display: "inline-flex",
      borderRadius: 999,
      padding: "6px 10px",
      background: `${color}17`,
      color,
      fontSize: 10,
      fontWeight: 950,
      letterSpacing: ".08em",
      textTransform: "uppercase",
    }}>
      {children}
    </span>
  );
}

function Progress({ value, color }) {
  return (
    <div style={{ height: 10, borderRadius: 999, background: "#E5E7EB", overflow: "hidden" }}>
      <div style={{ width: `${clamp(value)}%`, height: "100%", borderRadius: 999, background: color || tone(value) }} />
    </div>
  );
}

function Metric({ label, value, hint, color }) {
  return (
    <Card color={color}>
      <div style={{ color: C.muted, fontSize: 10, fontWeight: 950, letterSpacing: ".12em", textTransform: "uppercase" }}>{label}</div>
      <div style={{ marginTop: 8, color, fontSize: 34, lineHeight: 1, fontWeight: 1000 }}>{value}</div>
      <p style={p}>{hint}</p>
    </Card>
  );
}

function Mini({ label, value }) {
  return (
    <div style={{ border: `1px solid ${C.line}`, background: C.soft, borderRadius: 16, padding: 12 }}>
      <div style={{ color: C.muted, fontSize: 10, fontWeight: 900, textTransform: "uppercase" }}>{label}</div>
      <div style={{ marginTop: 4, color: C.ink, fontWeight: 1000 }}>{value}</div>
    </div>
  );
}

function KpiEditor({ kpi, onChange }) {
  const score = Math.round(kpiScore(kpi));
  const c = kpiTone(score);
  const max = kpi.unit === "/7" ? 7 : kpi.unit === "/15" ? 15 : 100;

  return (
    <Card color={c}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "start" }}>
        <div>
          <Badge color={c}>{kpiStatus(score)}</Badge>
          <h3 style={{ margin: "10px 0 4px", fontSize: 18 }}>{kpi.name}</h3>
          <p style={{ ...p, margin: 0 }}>{kpi.domain} · actuel {kpi.current}{kpi.unit} · cible {kpi.target}{kpi.unit} · poids {kpi.weight}%</p>
        </div>
        <strong style={{ color: c, fontSize: 34 }}>{score}%</strong>
      </div>

      <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
        <Progress value={score} color={c} />
        <label style={labelStyle}>Valeur actuelle
          <input type="range" min="0" max={max} value={kpi.current} onChange={(e) => onChange(kpi.id, "current", Number(e.target.value))} style={{ width: "100%" }} />
        </label>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <label style={labelStyle}>Cible
            <input type="number" value={kpi.target} onChange={(e) => onChange(kpi.id, "target", Number(e.target.value))} style={inputStyle} />
          </label>
          <label style={labelStyle}>Poids
            <input type="number" value={kpi.weight} onChange={(e) => onChange(kpi.id, "weight", Number(e.target.value))} style={inputStyle} />
          </label>
        </div>
        <p style={{ ...p, margin: 0 }}>{kpi.desc}</p>
      </div>
    </Card>
  );
}

function BodyMap({ defects }) {
  const avg = (key) => {
    const rows = defects.filter((d) => d.body.includes(key));
    return rows.length ? Math.round(rows.reduce((s, d) => s + risk(d), 0) / rows.length) : 30;
  };

  const values = {
    neck: avg("neck"),
    shoulder: avg("shoulder"),
    trunk: avg("trunk"),
    wrist: avg("wrist"),
    hand: avg("hand"),
    knee: avg("knee"),
    fatigue: avg("fatigue"),
  };

  return (
    <svg viewBox="0 0 960 390" style={{ width: "100%", display: "block" }}>
      <defs>
        <radialGradient id="skin" cx="50%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#94A3B8" />
        </radialGradient>
        <filter id="shadowBody"><feDropShadow dx="0" dy="10" stdDeviation="8" floodOpacity=".16" /></filter>
      </defs>
      <rect x="24" y="24" width="912" height="340" rx="30" fill="#FFFFFF" stroke="#CBD5E1" />
      <g transform="translate(78, 28)" filter="url(#shadowBody)">
        <circle cx="205" cy="58" r="31" fill="url(#skin)" stroke="#111827" strokeWidth="2" />
        <path d="M175 100 C152 145 154 225 176 275 H234 C256 225 258 145 235 100 Z" fill="#DBEAFE" stroke="#111827" strokeWidth="2" />
        <path d="M176 123 C120 150 96 190 80 278" stroke="url(#skin)" strokeWidth="18" strokeLinecap="round" />
        <path d="M234 123 C290 150 314 190 330 278" stroke="url(#skin)" strokeWidth="18" strokeLinecap="round" />
        <path d="M188 274 C180 305 174 326 168 350" stroke="url(#skin)" strokeWidth="18" strokeLinecap="round" />
        <path d="M222 274 C230 305 236 326 242 350" stroke="url(#skin)" strokeWidth="18" strokeLinecap="round" />
        <ellipse cx="205" cy="95" rx="38" ry="17" fill={tone(values.neck)} opacity=".42" />
        <ellipse cx="155" cy="128" rx="54" ry="32" fill={tone(values.shoulder)} opacity=".36" />
        <ellipse cx="255" cy="128" rx="54" ry="32" fill={tone(values.shoulder)} opacity=".36" />
        <ellipse cx="205" cy="188" rx="72" ry="66" fill={tone(values.trunk)} opacity=".34" />
        <ellipse cx="79" cy="278" rx="28" ry="20" fill={tone(Math.max(values.wrist, values.hand))} opacity=".45" />
        <ellipse cx="331" cy="278" rx="28" ry="20" fill={tone(Math.max(values.wrist, values.hand))} opacity=".45" />
        <ellipse cx="168" cy="329" rx="24" ry="18" fill={tone(values.knee)} opacity=".34" />
        <ellipse cx="242" cy="329" rx="24" ry="18" fill={tone(values.knee)} opacity=".34" />
      </g>

      {[
        ["Cou / cervicales", values.neck],
        ["Épaules", values.shoulder],
        ["Dos / lombaires", values.trunk],
        ["Poignet · main", Math.max(values.wrist, values.hand)],
        ["Genoux", values.knee],
        ["Fatigue globale", values.fatigue],
      ].map(([name, v], i) => {
        const y = 74 + i * 42;
        return (
          <g key={name}>
            <text x="500" y={y + 10} fill="#111827" fontSize="13" fontWeight="900">{name}</text>
            <rect x="650" y={y} width="170" height="13" rx="7" fill="#E5E7EB" />
            <rect x="650" y={y} width={Math.min(170, v * 1.7)} height="13" rx="7" fill={tone(v)} />
            <text x="840" y={y + 11} fill={tone(v)} fontSize="13" fontWeight="900">{v}/100</text>
          </g>
        );
      })}
    </svg>
  );
}

function Heatmap({ defects }) {
  return (
    <svg viewBox="0 0 960 340" style={{ width: "100%", display: "block" }}>
      <rect x="24" y="24" width="912" height="288" rx="30" fill="#FFFFFF" stroke="#CBD5E1" />
      <rect x="100" y="58" width="700" height="200" rx="22" fill="#F8FAFC" stroke="#CBD5E1" />
      <text x="102" y="292" fill="#111827" fontSize="12" fontWeight="900">Fréquence faible</text>
      <text x="650" y="292" fill="#111827" fontSize="12" fontWeight="900">Fréquence forte</text>
      <text x="55" y="140" fill="#111827" fontSize="12" fontWeight="900" transform="rotate(-90 55 140)">Gravité élevée</text>

      {defects.map((d) => {
        const x = 100 + d.frequency * 7;
        const y = 258 - d.severity * 1.95;
        const v = risk(d);
        return (
          <g key={d.id}>
            <circle cx={x} cy={y} r="13" fill={tone(v)} stroke="#fff" strokeWidth="3" />
            <text x={x + 17} y={y - 7} fill="#111827" fontSize="10" fontWeight="850">{d.defect}</text>
            <text x={x + 17} y={y + 8} fill="#64748B" fontSize="9" fontWeight="750">{v}/100 · {status(v)}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Sipoc({ active }) {
  const nodes = [
    ["Supplier", "Méthodes / matière"],
    ["Input", "Commande / tissu"],
    ["Process", active.operation],
    ["Output", active.defect],
    ["Customer", "Client + opérateur"],
  ];

  return (
    <svg viewBox="0 0 960 300" style={{ width: "100%", display: "block" }}>
      <defs><marker id="sipocArrow2" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#111827" /></marker></defs>
      <rect x="24" y="24" width="912" height="240" rx="30" fill="#FFFFFF" stroke="#CBD5E1" />
      {nodes.map(([a, b], i) => {
        const x = 44 + i * 180;
        const c = i === 3 ? C.red : C.blue;
        return (
          <g key={a}>
            <rect x={x} y="78" width="148" height="105" rx="22" fill={`${c}16`} stroke={c} strokeWidth="2" />
            <text x={x + 74} y="112" textAnchor="middle" fill="#111827" fontSize="14" fontWeight="950">{a}</text>
            <text x={x + 74} y="140" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="800">{String(b).slice(0, 30)}</text>
            {i < nodes.length - 1 && <path d={`M${x + 148} 130 H${x + 180}`} stroke="#111827" strokeWidth="3" markerEnd="url(#sipocArrow2)" />}
          </g>
        );
      })}
    </svg>
  );
}

function FiveM({ active }) {
  const items = [
    ["Main-d’œuvre", active.cause, C.blue],
    ["Méthode", active.root, C.violet],
    ["Machine", "Réglage, support, outil ou poste à adapter.", C.green],
    ["Matière", "Textile variable : dimensions, poids, glissement, commande sur mesure.", C.amber],
    ["Milieu", "Espace, flux, éclairage, circulation, charge réelle et bruit organisationnel.", C.red],
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0,1fr))", gap: 10 }}>
      {items.map(([title, text, c]) => (
        <Card key={title} color={c} style={{ boxShadow: "none" }}>
          <Badge color={c}>{title}</Badge>
          <p style={p}>{text}</p>
        </Card>
      ))}
    </div>
  );
}

function PdcaDmaic() {
  const steps = [
    ["Define", "Définir défaut, poste, KPI, preuve", C.blue],
    ["Measure", "Mesurer fréquence, gravité, RPN, cycle", C.cyan],
    ["Analyze", "Analyser 5M, geste réel, cause racine", C.violet],
    ["Improve", "Tester action CAPA terrain", C.amber],
    ["Control", "Contrôler J+7/J+30 et standardiser", C.green],
  ];

  return (
    <svg viewBox="0 0 960 330" style={{ width: "100%", display: "block" }}>
      <rect x="24" y="24" width="912" height="270" rx="30" fill="#FFFFFF" stroke="#CBD5E1" />
      {steps.map(([a, b, c], i) => {
        const x = 62 + i * 176;
        return (
          <g key={a}>
            <rect x={x} y="92" width="140" height="100" rx="22" fill={`${c}16`} stroke={c} strokeWidth="2" />
            <text x={x + 70} y="128" textAnchor="middle" fill="#111827" fontSize="15" fontWeight="950">{a}</text>
            <text x={x + 70} y="154" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="800">{b}</text>
            <circle cx={x + 70} cy="188" r="5" fill={c} />
          </g>
        );
      })}
      <text x="480" y="245" textAnchor="middle" fill="#64748B" fontSize="12" fontWeight="800">DMAIC + PDCA : boucle courte terrain, mesure, action, preuve, standardisation.</text>
    </svg>
  );
}

function Timeline({ defects }) {
  return (
    <div style={{ display: "grid", gap: 10 }}>
      {[...defects].sort((a, b) => risk(b) - risk(a)).map((d, i) => {
        const v = risk(d);
        return (
          <div key={d.id} style={{ display: "grid", gridTemplateColumns: "70px 1fr 140px", gap: 12, alignItems: "center", border: `1px solid ${C.line}`, borderRadius: 18, padding: 12, background: C.soft }}>
            <Badge color={tone(v)}>P{i + 1}</Badge>
            <div>
              <b>{d.action}</b>
              <p style={{ ...p, margin: "4px 0 0" }}>{d.defect} · {d.owner} · preuve : {d.proof}</p>
            </div>
            <strong style={{ color: tone(v), textAlign: "right" }}>{d.delay}</strong>
          </div>
        );
      })}
    </div>
  );
}

function Qrqc({ active }) {
  const rows = [
    ["Sécuriser", "Isoler pièce/lot douteux", active.proof, "Qualité", "Immédiat"],
    ["Observer", "Comparer prescrit/réel, posture, geste, flux", "Photo + vidéo + mesure", "HSE", "J+1"],
    ["Analyser", active.root, active.model, "Méthodes", "J+3"],
    ["Corriger", active.action, active.proof, active.owner, active.delay],
    ["Contrôler", "Vérifier baisse défaut + inconfort + reprise", "Indicateurs J+7/J+30", "Manager", "J+30"],
  ];

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={table}>
        <thead><tr>{["Phase", "Action", "Preuve", "Responsable", "Délai"].map((h) => <th key={h} style={th}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((x) => <td key={x} style={td}>{x}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Simulation({ defects }) {
  const before = Math.round(defects.reduce((s, d) => s + risk(d), 0) / defects.length);
  const after = Math.round(defects.reduce((s, d) => s + risk(d) * (1 - d.gain / 100), 0) / defects.length);
  const gain = before - after;
  const investment = defects.reduce((s, d) => s + d.investment, 0);
  const potential = Math.round(gain * 420);

  return (
    <Card color={C.green}>
      <h2 style={h2}>Simulation avant / après prévention</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 12 }}>
        <Mini label="Risque avant" value={`${before}/100`} />
        <Mini label="Risque après" value={`${after}/100`} />
        <Mini label="Gain risque" value={`-${gain} pts`} />
        <Mini label="ROI potentiel" value={`${potential - investment} u`} />
      </div>
      <p style={p}>Cette simulation transforme les actions CAPA en impact visible : réduction du risque, baisse des retouches et gain santé-performance.</p>
    </Card>
  );
}

function buildReport(defects, kpis, metrics, active) {
  const dRows = defects.map((d) => `<tr><td>${esc(d.nc)}</td><td>${esc(d.defect)}</td><td>${esc(d.station)}</td><td>${rpn(d)}</td><td>${risk(d)}/100</td><td>${esc(d.segment)}</td><td>${esc(d.action)}</td><td>${esc(d.proof)}</td></tr>`).join("");
  const kRows = kpis.map((k) => `<tr><td>${esc(k.domain)}</td><td>${esc(k.name)}</td><td>${k.current}${k.unit}</td><td>${k.target}${k.unit}</td><td>${k.weight}%</td><td>${Math.round(kpiScore(k))}%</td></tr>`).join("");

  return `<!doctype html><html><head><meta charset="utf-8"/><title>QEI Supreme Intelligence Report</title><style>body{font-family:Segoe UI,Arial;color:#111827}h1{font-size:36px}h2{border-bottom:4px solid #2563EB;padding-bottom:8px}table{width:100%;border-collapse:collapse;font-size:9px;table-layout:fixed}td,th{border:1px solid #CBD5E1;padding:7px;vertical-align:top;word-break:break-word}th{background:#0F172A;color:white}.box{border:1px solid #CBD5E1;border-radius:16px;padding:12px;margin:12px 0}</style></head><body><h1>QEI Supreme Intelligence Report</h1><div class="box"><b>Maturité KPI:</b> ${metrics.maturity}% · <b>Risque global:</b> ${metrics.globalRisk}/100 · <b>RPN moyen:</b> ${metrics.avgRpn}<br/><b>Priorité active:</b> ${esc(active.defect)} · ${esc(active.action)}</div><h2>KPIs interactifs</h2><table><thead><tr><th>Domaine</th><th>KPI</th><th>Actuel</th><th>Cible</th><th>Poids</th><th>Score</th></tr></thead><tbody>${kRows}</tbody></table><h2>Défauts · TMS · Actions</h2><table><thead><tr><th>NC</th><th>Défaut</th><th>Poste</th><th>RPN</th><th>Risque</th><th>Segment</th><th>Action</th><th>Preuve</th></tr></thead><tbody>${dRows}</tbody></table><script>window.onload=()=>setTimeout(()=>window.print(),300)</script></body></html>`;
}


function HistogramRisk({ defects }) {
  const bins = [
    { label: "0-54", min: 0, max: 54 },
    { label: "55-69", min: 55, max: 69 },
    { label: "70-84", min: 70, max: 84 },
    { label: "85-100", min: 85, max: 100 },
  ];

  const data = bins.map((b) => ({
    ...b,
    count: defects.filter((d) => risk(d) >= b.min && risk(d) <= b.max).length,
  }));

  const max = Math.max(...data.map((d) => d.count), 1);

  return (
    <svg viewBox="0 0 760 330" style={{ width: "100%", display: "block" }}>
      <rect x="24" y="24" width="712" height="280" rx="28" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="50" y="58" fill="#111827" fontSize="16" fontWeight="950">Histogramme des risques QEI</text>
      <line x1="70" y1="260" x2="700" y2="260" stroke="#111827" strokeWidth="2" />
      <line x1="70" y1="80" x2="70" y2="260" stroke="#111827" strokeWidth="2" />

      {data.map((b, i) => {
        const h = (b.count / max) * 150;
        const x = 120 + i * 135;
        const y = 260 - h;
        const c = b.label === "85-100" ? C.red : b.label === "70-84" ? C.amber : b.label === "55-69" ? C.blue : C.green;
        return (
          <g key={b.label}>
            <rect x={x} y={y} width="76" height={h} rx="14" fill={c} opacity=".9" />
            <text x={x + 38} y={y - 10} textAnchor="middle" fill={c} fontSize="16" fontWeight="1000">{b.count}</text>
            <text x={x + 38} y="286" textAnchor="middle" fill="#111827" fontSize="12" fontWeight="900">{b.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function ParetoDefects({ defects }) {
  const rows = [...defects].sort((a, b) => risk(b) - risk(a));
  const total = Math.max(rows.reduce((s, d) => s + risk(d), 0), 1);
  let cumulative = 0;

  return (
    <svg viewBox="0 0 900 360" style={{ width: "100%", display: "block" }}>
      <rect x="24" y="24" width="852" height="300" rx="28" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="50" y="58" fill="#111827" fontSize="16" fontWeight="950">Pareto des défauts prioritaires</text>
      <line x1="70" y1="275" x2="830" y2="275" stroke="#111827" strokeWidth="2" />

      {rows.map((d, i) => {
        const v = risk(d);
        cumulative += v;
        const h = v * 1.9;
        const x = 95 + i * 115;
        const y = 275 - h;
        const percent = Math.round((cumulative / total) * 100);

        return (
          <g key={d.id}>
            <rect x={x} y={y} width="62" height={h} rx="14" fill={tone(v)} opacity=".9" />
            <text x={x + 31} y={y - 8} textAnchor="middle" fill={tone(v)} fontSize="12" fontWeight="1000">{v}</text>
            <text x={x + 31} y="298" textAnchor="middle" fill="#111827" fontSize="9" fontWeight="850">{d.family}</text>
            <circle cx={x + 31} cy={275 - percent * 1.8} r="5" fill="#0F172A" />
          </g>
        );
      })}
    </svg>
  );
}

function ScatterFrequencySeverity({ defects }) {
  return (
    <svg viewBox="0 0 820 360" style={{ width: "100%", display: "block" }}>
      <rect x="24" y="24" width="772" height="300" rx="28" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="50" y="58" fill="#111827" fontSize="16" fontWeight="950">Scatter fréquence × gravité</text>
      <rect x="90" y="82" width="640" height="210" rx="18" fill="#F8FAFC" stroke="#CBD5E1" />
      <text x="92" y="318" fill="#111827" fontSize="12" fontWeight="900">Fréquence faible</text>
      <text x="610" y="318" fill="#111827" fontSize="12" fontWeight="900">Fréquence forte</text>
      <text x="48" y="150" fill="#111827" fontSize="12" fontWeight="900" transform="rotate(-90 48 150)">Gravité élevée</text>

      {defects.map((d) => {
        const x = 90 + d.frequency * 6.4;
        const y = 292 - d.severity * 2.1;
        const v = risk(d);
        return (
          <g key={d.id}>
            <circle cx={x} cy={y} r={10 + v / 18} fill={tone(v)} opacity=".82" stroke="#fff" strokeWidth="3" />
            <text x={x + 18} y={y - 5} fill="#111827" fontSize="10" fontWeight="900">{d.defect}</text>
            <text x={x + 18} y={y + 9} fill="#64748B" fontSize="9" fontWeight="800">{v}/100</text>
          </g>
        );
      })}
    </svg>
  );
}

function RadarKpiVisual({ kpis }) {
  const domains = Array.from(new Set(kpis.map((k) => k.domain)));
  const items = domains.map((domain) => {
    const rows = kpis.filter((k) => k.domain === domain);
    const score = Math.round(rows.reduce((s, k) => s + kpiScore(k), 0) / Math.max(rows.length, 1));
    return { domain, score };
  });

  const size = 340;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 110;

  const points = items.map((item, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / items.length;
    const r = radius * item.score / 100;
    return {
      ...item,
      x: cx + Math.cos(a) * r,
      y: cy + Math.sin(a) * r,
      lx: cx + Math.cos(a) * (radius + 34),
      ly: cy + Math.sin(a) * (radius + 34),
      ax: cx + Math.cos(a) * radius,
      ay: cy + Math.sin(a) * radius,
    };
  });

  return (
    <svg viewBox={`0 0 ${size} ${size}`} style={{ width: "100%", maxWidth: 420, display: "block", margin: "0 auto" }}>
      <rect x="8" y="8" width={size - 16} height={size - 16} rx="28" fill="#FFFFFF" stroke="#CBD5E1" />
      {[25, 50, 75, 100].map((p) => (
        <circle key={p} cx={cx} cy={cy} r={radius * p / 100} fill="none" stroke="#E2E8F0" />
      ))}

      {points.map((p) => (
        <g key={p.domain}>
          <line x1={cx} y1={cy} x2={p.ax} y2={p.ay} stroke="#CBD5E1" />
          <text x={p.lx} y={p.ly} textAnchor="middle" fill="#111827" fontSize="10" fontWeight="850">{p.domain}</text>
        </g>
      ))}

      <polygon points={points.map((p) => `${p.x},${p.y}`).join(" ")} fill="rgba(37,99,235,.20)" stroke={C.blue} strokeWidth="3" />
      {points.map((p) => (
        <g key={p.domain + p.score}>
          <circle cx={p.x} cy={p.y} r="6" fill={kpiTone(p.score)} />
          <text x={p.x + 8} y={p.y - 8} fill={kpiTone(p.score)} fontSize="10" fontWeight="950">{p.score}%</text>
        </g>
      ))}
    </svg>
  );
}

function SignificancePanel({ defects, kpis }) {
  const maxRisk = Math.max(...defects.map(risk));
  const minRisk = Math.min(...defects.map(risk));
  const spread = maxRisk - minRisk;
  const critical = defects.filter((d) => risk(d) >= 85);
  const kpiCritical = kpis.filter((k) => kpiScore(k) < 55);
  const proofAverage = Math.round(defects.reduce((s, d) => s + d.proofRate, 0) / Math.max(defects.length, 1));
  const top = [...defects].sort((a, b) => risk(b) - risk(a))[0];

  const significance =
    spread >= 25
      ? "Dispersion forte : les risques sont concentrés sur quelques défauts prioritaires. Une logique Pareto est pertinente."
      : "Dispersion modérée : les risques sont répartis. Une action globale par poste est recommandée.";

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Card color={tone(maxRisk)} style={{ boxShadow: "none" }}>
        <Badge color={tone(maxRisk)}>Signification statistique terrain</Badge>
        <h3 style={{ margin: "10px 0 6px", fontSize: 22 }}>Ce que les données montrent</h3>
        <p style={p}>{significance}</p>
        <p style={p}>
          Le signal le plus fort est <b>{top.defect}</b> au poste <b>{top.station}</b>, avec un risque de <b style={{ color: tone(risk(top)) }}>{risk(top)}/100</b>.
          Cela signifie que l’action doit commencer par la cause racine, la preuve terrain et le QRQC associé.
        </p>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 10 }}>
        <Mini label="Amplitude risque" value={`${spread} pts`} />
        <Mini label="Défauts critiques" value={critical.length} />
        <Mini label="KPIs critiques" value={kpiCritical.length} />
        <Mini label="Preuves moyennes" value={`${proofAverage}%`} />
      </div>

      <Card color={C.green} style={{ boxShadow: "none" }}>
        <Badge color={C.green}>Interprétation automatique</Badge>
        <p style={p}>
          Priorité recommandée : réduire les reprises et stabiliser les gestes réels avant d’optimiser la cadence.
          Les preuves terrain doivent être renforcées parce qu’un score de preuve faible limite la fiabilité de l’analyse.
        </p>
      </Card>
    </div>
  );
}

function VisibleAnalyticsSuite({ defects, kpis }) {
  return (
    <section style={{ display: "grid", gap: 14 }}>
      <Card color={C.violet}>
        <h2 style={h2}>Analyse visuelle active</h2>
        <p style={p}>
          Cette zone rend visibles les analyses : histogramme, Pareto, scatter, radar KPI et interprétation.
          Elle transforme les données en décisions terrain lisibles.
        </p>
      </Card>

      <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <Card color={C.blue}><HistogramRisk defects={defects} /></Card>
        <Card color={C.amber}><ParetoDefects defects={defects} /></Card>
        <Card color={C.green}><ScatterFrequencySeverity defects={defects} /></Card>
        <Card color={C.violet}>
          <h2 style={h2}>Radar KPI par domaine</h2>
          <RadarKpiVisual kpis={kpis} />
        </Card>
      </section>

      <SignificancePanel defects={defects} kpis={kpis} />
    </section>
  );
}

export default function QEISupremeIntelligenceSuite() {
  const [tab, setTab] = useState("executive");
  const [activeId, setActiveId] = useState(DEFECTS[0].id);
  const [kpis, setKpis] = useState(KPI_BASE);
  const [domain, setDomain] = useState("Tous");

  const active = DEFECTS.find((d) => d.id === activeId) || DEFECTS[0];
  const domains = ["Tous", ...Array.from(new Set(kpis.map((k) => k.domain)))];
  const visibleKpis = domain === "Tous" ? kpis : kpis.filter((k) => k.domain === domain);

  const metrics = useMemo(() => {
    const weighted = kpis.reduce((s, k) => s + kpiScore(k) * k.weight, 0);
    const weights = kpis.reduce((s, k) => s + Number(k.weight), 0);
    const maturity = Math.round(weighted / Math.max(weights, 1));
    const globalRisk = Math.round(DEFECTS.reduce((s, d) => s + risk(d), 0) / DEFECTS.length);
    const avgRpn = Math.round(DEFECTS.reduce((s, d) => s + rpn(d), 0) / DEFECTS.length);
    const criticalDefects = DEFECTS.filter((d) => risk(d) >= 85).length;
    const criticalKpis = kpis.filter((k) => kpiScore(k) < 55).length;
    const proof = Math.round(DEFECTS.reduce((s, d) => s + d.proofRate, 0) / DEFECTS.length);
    return { maturity, globalRisk, avgRpn, criticalDefects, criticalKpis, proof };
  }, [kpis]);

  function updateKpi(id, key, value) {
    setKpis((rows) => rows.map((k) => k.id === id ? { ...k, [key]: value } : k));
  }

  function exportJson() {
    downloadFile("qei-supreme-intelligence-data.json", JSON.stringify({ defects: DEFECTS, kpis, metrics }, null, 2), "application/json;charset=utf-8");
  }

  function exportCsv() {
    const csv = [
      "domain,kpi,current,target,unit,weight,score",
      ...kpis.map((k) => [k.domain, k.name, k.current, k.target, k.unit, k.weight, Math.round(kpiScore(k))].map((x) => `"${String(x).replace(/"/g, '""')}"`).join(",")),
    ].join("\n");
    downloadFile("qei-supreme-kpis.csv", csv, "text/csv;charset=utf-8");
  }

  function exportExcel() {
    downloadFile("qei-supreme-report.xls", buildReport(DEFECTS, kpis, metrics, active), "application/vnd.ms-excel;charset=utf-8");
  }

  function exportWord() {
    downloadFile("qei-supreme-report.doc", buildReport(DEFECTS, kpis, metrics, active), "application/msword;charset=utf-8");
  }

  function openPdf() {
    const url = URL.createObjectURL(new Blob([buildReport(DEFECTS, kpis, metrics, active)], { type: "text/html;charset=utf-8" }));
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  return (
    <main style={{
      minHeight: "100vh",
      padding: 22,
      background: "radial-gradient(circle at 10% 0%, rgba(37,99,235,.10), transparent 30%), radial-gradient(circle at 92% 8%, rgba(5,150,105,.08), transparent 28%), linear-gradient(135deg,#F5F7FB 0%,#EEF3F9 48%,#F8FAFC 100%)",
      fontFamily: "Inter, Segoe UI, system-ui, Arial, sans-serif",
      color: C.ink,
    }}>
      <section style={{ width: "min(1800px,100%)", margin: "0 auto", display: "grid", gap: 16 }}>
        <header style={{
          borderRadius: 36,
          padding: 26,
          background: "linear-gradient(135deg,#0F172A 0%,#1E3A8A 58%,#155E75 100%)",
          color: "#fff",
          display: "grid",
          gridTemplateColumns: "minmax(0,1fr) auto",
          gap: 16,
          alignItems: "center",
          boxShadow: "0 28px 90px rgba(15,23,42,.22)",
        }}>
          <div>
            <p style={{ margin: 0, color: "#A5F3FC", fontSize: 11, fontWeight: 950, letterSpacing: ".16em", textTransform: "uppercase" }}>
              SBM Tunisie · Quality Ergonomics Intelligence · TMS · KPI · CAPA · QRQC
            </p>
            <h1 style={{ margin: "6px 0 0", fontSize: "clamp(38px,5vw,78px)", lineHeight: .9, letterSpacing: "-.078em" }}>
              QEI Supreme Intelligence Suite
            </h1>
            <p style={{ maxWidth: 1180, color: "#E0F2FE", lineHeight: 1.7, fontWeight: 700 }}>
              Une seule section complète : KPIs interactifs, diagnostic qualité/TMS, body map, heatmap, SIPOC, 5M, DMAIC, QRQC, CAPA, preuves, simulation et rapports.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "end" }}>
            <Button dark onClick={exportJson}>JSON</Button>
            <Button dark onClick={exportCsv}>CSV</Button>
            <Button dark onClick={exportExcel}>Excel</Button>
            <Button dark onClick={exportWord}>Word</Button>
            <Button dark onClick={openPdf}>PDF</Button>
          </div>
        </header>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(6,minmax(0,1fr))", gap: 12 }}>
          <Metric label="Maturité KPI" value={`${metrics.maturity}%`} hint="Score pondéré interactif" color={C.green} />
          <Metric label="Risque global" value={`${metrics.globalRisk}/100`} hint="Qualité + TMS + coût + cycle" color={C.red} />
          <Metric label="RPN moyen" value={metrics.avgRpn} hint="Fréquence × gravité × détectabilité" color={C.amber} />
          <Metric label="Défauts critiques" value={metrics.criticalDefects} hint="Priorité QRQC immédiate" color={C.violet} />
          <Metric label="KPIs critiques" value={metrics.criticalKpis} hint="Scores sous 55%" color={C.blue} />
          <Metric label="Preuves terrain" value={`${metrics.proof}%`} hint="Photo, vidéo, mesure, QRQC" color={C.cyan} />
        </section>

        <nav style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {[
            ["executive", "Executive"],
            ["kpi", "KPI Engine"],
            ["analytics", "Analyse visuelle"],
            ["analyticsPro", "Analytics Pro"],
            ["chartsProofs", "Charts & Preuves Pro"],
            ["futureEvidence", "Future Evidence Analytics"],
            ["cinematicFilm", "Film Ergonomique 5D"],
            ["realFilmEvidence", "Film + Body + Preuves Réel"],
            ["robotStudio", "Robot Ergonomique"],
            ["ultraDetailedReport", "Rapport Ultra Détaillé"],
            ["diagnostic", "Diagnostic"],
            ["models", "Schémas"],
            ["hologram5d", "Hologramme 5D"],
            ["simulation", "Simulation"],
            ["capa", "QRQC / CAPA"],
            ["proofs", "Preuves"],
            ["report", "Rapport"],
          ].map(([id, name]) => <Button key={id} active={tab === id} onClick={() => setTab(id)}>{name}</Button>)}
        </nav>

        {tab === "executive" && (
          <section style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: 14 }}>
            <Card>
              <h2 style={h2}>Signaux qualité prioritaires</h2>
              <p style={p}>Sélectionne un signal. Tous les modèles se mettent à jour.</p>
              <div style={{ display: "grid", gap: 8 }}>
                {[...DEFECTS].sort((a,b) => risk(b) - risk(a)).map((d, i) => {
                  const v = risk(d);
                  return (
                    <button key={d.id} onClick={() => setActiveId(d.id)} style={{
                      border: `1px solid ${active.id === d.id ? C.blue : C.line}`,
                      background: active.id === d.id ? "#EFF6FF" : "#fff",
                      borderRadius: 18,
                      padding: 12,
                      textAlign: "left",
                      cursor: "pointer",
                    }}>
                      <b>#{i + 1} · {d.defect}</b>
                      <span style={{ display: "block", color: C.muted, marginTop: 4 }}>{d.station} · {d.family} · {v}/100</span>
                      <Progress value={v} color={tone(v)} />
                    </button>
                  );
                })}
              </div>
            </Card>

            <Card color={tone(risk(active))}>
              <Badge color={tone(risk(active))}>Diagnostic actif · {status(risk(active))}</Badge>
              <h2 style={h2}>{active.defect}</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 10 }}>
                <Mini label="Poste" value={active.station} />
                <Mini label="RPN" value={rpn(active)} />
                <Mini label="Risque" value={`${risk(active)}/100`} />
                <Mini label="Segment" value={active.segment} />
              </div>
              <p style={p}><b>Cause terrain :</b> {active.cause}</p>
              <p style={p}><b>Cause racine :</b> {active.root}</p>
              <p style={p}><b>Action corrective :</b> {active.action}</p>
              <p style={p}><b>Preuve attendue :</b> {active.proof}</p>
              <Sipoc active={active} />
            </Card>
          </section>
        )}

        {tab === "kpi" && (
          <section style={{ display: "grid", gap: 14 }}>
            <Card>
              <h2 style={h2}>KPI Engine interactif</h2>
              <p style={p}>Modifie les valeurs, les cibles et les poids : la maturité globale se recalcule immédiatement.</p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {domains.map((d) => <Button key={d} active={domain === d} onClick={() => setDomain(d)}>{d}</Button>)}
              </div>
            </Card>
            <section style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 14 }}>
              {visibleKpis.map((k) => <KpiEditor key={k.id} kpi={k} onChange={updateKpi} />)}
            </section>
          </section>
        )}

        
        {tab === "analytics" && (
          <VisibleAnalyticsSuite defects={DEFECTS} kpis={kpis} />
        )}
        
        {tab === "analyticsPro" && (
          <PremiumAnalyticsProStudio defects={DEFECTS} kpis={kpis} />
        )}
        
        {tab === "chartsProofs" && (
          <ChartsProofsProStudio defects={DEFECTS} />
        )}
        
        {tab === "futureEvidence" && (
          <FutureEvidenceAnalytics defects={DEFECTS} />
        )}
        
        {tab === "cinematicFilm" && (
          <CinematicErgoFilmStudio defects={DEFECTS} />
        )}
        
        {tab === "realFilmEvidence" && (
          <RealDynamicFilmEvidenceStudio defects={DEFECTS} />
        )}
        
        {tab === "robotStudio" && (
          <RobotErgonomicIntelligenceStudio defects={DEFECTS} />
        )}
        
        {tab === "ultraDetailedReport" && (
          <QEIUltraDetailedReportStudio defects={DEFECTS} kpis={kpis} />
        )}
        {tab === "diagnostic" && (
          <Card>
            <h2 style={h2}>Table complète · Qualité · TMS · coût · preuve · action</h2>
            <div style={{ overflowX: "auto" }}>
              <table style={table}>
                <thead>
                  <tr>
                    {["NC","Défaut","Poste","Opération","Fréq.","Gravité","RPN","Risque","Segment","Cause racine","Action","Preuve","Responsable","Délai"].map((x) => <th key={x} style={th}>{x}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {DEFECTS.map((d) => (
                    <tr key={d.id} onClick={() => setActiveId(d.id)} style={{ cursor: "pointer", background: d.id === active.id ? "#EFF6FF" : "#fff" }}>
                      <td style={td}>{d.nc}</td>
                      <td style={td}><b>{d.defect}</b><br/><span style={{ color: C.muted }}>{d.model}</span></td>
                      <td style={td}>{d.station}</td>
                      <td style={td}>{d.operation}</td>
                      <td style={td}>{d.frequency}%</td>
                      <td style={td}>{d.severity}/100</td>
                      <td style={td}>{rpn(d)}</td>
                      <td style={{ ...td, color: tone(risk(d)), fontWeight: 900 }}>{risk(d)}/100</td>
                      <td style={td}>{d.segment}</td>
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
        )}

        {tab === "models" && (
          <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Card><h2 style={h2}>Body Map TMS segmentaire</h2><BodyMap defects={DEFECTS} /></Card>
            <Card><h2 style={h2}>Heatmap criticité</h2><Heatmap defects={DEFECTS} /></Card>
            <Card><h2 style={h2}>SIPOC dynamique</h2><Sipoc active={active} /></Card>
            <Card><h2 style={h2}>DMAIC / PDCA</h2><PdcaDmaic /></Card>
            <Card style={{ gridColumn: "1 / -1" }}><h2 style={h2}>Ishikawa / 5M</h2><FiveM active={active} /></Card>
          </section>
        )}

        {tab === "hologram5d" && (
          <Hologram5DRiskTwin />
        )}

        {tab === "simulation" && <Simulation defects={DEFECTS} />}

        {tab === "capa" && (
          <section style={{ display: "grid", gap: 14 }}>
            <Card><h2 style={h2}>QRQC terrain structuré</h2><Qrqc active={active} /></Card>
            <Card>
              <h2 style={h2}>Plan CAPA priorisé</h2>
              <section style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 12 }}>
                {[...DEFECTS].sort((a,b) => risk(b)-risk(a)).map((d,i) => (
                  <Card key={d.id} color={i===0?C.red:i===1?C.amber:C.green} style={{ boxShadow: "none" }}>
                    <Badge color={i===0?C.red:i===1?C.amber:C.green}>Priorité {i+1}</Badge>
                    <h3>{d.action}</h3>
                    <p style={p}><b>Cible :</b> {d.defect} · {d.segment}</p>
                    <p style={p}><b>Responsable :</b> {d.owner} · <b>Délai :</b> {d.delay}</p>
                    <p style={p}><b>Gain attendu :</b> -{d.gain}% · <b>Preuve :</b> {d.proof}</p>
                  </Card>
                ))}
              </section>
            </Card>
            <Card><h2 style={h2}>Timeline actions</h2><Timeline defects={DEFECTS} /></Card>
          </section>
        )}

        {tab === "proofs" && (
          <Card>
            <h2 style={h2}>Dossier preuves terrain</h2>
            <p style={p}>Chaque preuve doit relier défaut, poste, geste réel, action et contrôle d’efficacité.</p>
            <section style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 12 }}>
              {["Photo défaut", "Capture posture", "Mesure dimension", "Vidéo geste réel", "Checklist QRQC", "Avant / après", "Feedback opérateur", "Validation J+30"].map((name) => (
                <div key={name} style={{ border: `2px dashed ${C.line}`, borderRadius: 22, padding: 14, background: C.soft, minHeight: 140 }}>
                  <div style={{ height: 74, borderRadius: 16, display: "grid", placeItems: "center", background: "repeating-linear-gradient(45deg,#E5E7EB 0,#E5E7EB 8px,#F8FAFC 8px,#F8FAFC 16px)", color: C.muted, fontWeight: 900 }}>Insérer preuve</div>
                  <b style={{ display: "block", marginTop: 10 }}>{name}</b>
                </div>
              ))}
            </section>
          </Card>
        )}

        {tab === "report" && (
          <Card color={C.green}>
            <h2 style={h2}>Rapport final centralisé</h2>
            <p style={p}>Les exports sont ici uniquement pour éviter les doublons. Ils reprennent KPIs, diagnostic, actions, preuves et modèles.</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button dark onClick={openPdf}>PDF</Button>
              <Button dark onClick={exportWord}>Word</Button>
              <Button dark onClick={exportExcel}>Excel</Button>
              <Button dark onClick={exportCsv}>CSV</Button>
              <Button dark onClick={exportJson}>JSON</Button>
            </div>
          </Card>
        )}
      </section>
    </main>
  );
}

const h2 = { margin: "8px 0 12px", color: C.ink, fontSize: 25, letterSpacing: "-.04em", fontWeight: 1000 };
const p = { color: C.text, lineHeight: 1.65, fontSize: 14 };
const labelStyle = { display: "grid", gap: 6, color: C.muted, fontSize: 12, fontWeight: 900 };
const inputStyle = { width: "100%", border: `1px solid ${C.line}`, borderRadius: 12, padding: "8px 10px", color: C.ink, background: "#fff" };
const table = { width: "100%", borderCollapse: "separate", borderSpacing: 0, minWidth: 1480, fontSize: 12, border: `1px solid ${C.line}`, borderRadius: 16, overflow: "hidden" };
const th = { background: "linear-gradient(135deg,#0F172A,#1D4ED8)", color: "#fff", padding: 11, textAlign: "left", fontWeight: 950 };
const td = { borderBottom: `1px solid ${C.line}`, padding: 11, verticalAlign: "top", color: C.text, wordBreak: "break-word" };