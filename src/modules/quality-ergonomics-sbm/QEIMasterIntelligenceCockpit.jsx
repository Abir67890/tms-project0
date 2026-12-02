"use client";

import React, { useMemo, useState } from "react";

const C = {
  page: "#F4F7FB",
  panel: "#FFFFFF",
  panelSoft: "#F8FAFC",
  ink: "#111827",
  text: "#1F2937",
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
    segment: "Dos · Épaules · Cou",
    body: ["neck", "shoulder", "trunk"],
    cause: "Flexion du tronc, fatigue visuelle, repérage instable et ajustements répétés.",
    rootCause: "Repérage instable combiné à la variabilité textile, absence de gabarit robuste et contrôle dimensionnel tardif.",
    action: "Table réglable, gabarit dimensionnel, double contrôle visuel et standard photo.",
    proof: "Mesure dimensionnelle + photo poste + capture posture.",
    model: "SIPOC + 5M + PDCA",
    owner: "Qualité + Méthodes + HSE",
    delay: "J+7",
    expectedGain: 30,
    standardGap: "Le prescrit suppose une mesure stable ; le réel impose des recalages multiples du tissu.",
    strategic: "Operational Excellence · Supply Chain Resilience · Customer Reliability",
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
    segment: "Poignet · Doigts · Cou",
    body: ["neck", "wrist", "hand"],
    cause: "Fatigue poignet, cadence élevée, guidage tissu instable et manque de micro-pauses.",
    rootCause: "Guidage manuel instable, fatigue fine, manque de support avant-bras et variabilité textile.",
    action: "Support avant-bras, rotation courte, standard de guidage tissu et contrôle court.",
    proof: "Vidéo main-poignet + contrôle couture + retour opérateur.",
    model: "DMAIC + observation geste",
    owner: "Production + HSE",
    delay: "J+14",
    expectedGain: 26,
    standardGap: "La cadence prescrite ne tient pas assez compte de la précision manuelle réelle.",
    strategic: "Digital Transformation · Employee Engagement · Quality Reliability",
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
    segment: "Main · Épaule · Cou",
    body: ["neck", "shoulder", "hand"],
    cause: "Gestes fins répétitifs, fatigue attentionnelle, repères visuels insuffisants.",
    rootCause: "Variabilité du geste, absence de repères visuels stables et contrôle qualité trop tardif.",
    action: "Standard visuel, formation geste, contrôle court en ligne et repère poste.",
    proof: "Photo défaut + observation séquence + checklist contrôle.",
    model: "PDCA + standard visuel",
    owner: "Qualité + Formation",
    delay: "J+30",
    expectedGain: 22,
    standardGap: "Le rendu esthétique attendu dépend fortement du geste réel et du type textile.",
    strategic: "Customer Satisfaction · Brand Equity · Quality Experience",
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
    segment: "Épaules · Dos",
    body: ["shoulder", "trunk"],
    cause: "Manipulations excessives, chariot encombré, flux propre-sale non séparé.",
    rootCause: "Flux propre-sale non matérialisé, zones de dépôt instables et reprises de manipulation.",
    action: "Flux propre-sale, chariot adapté, zone de dépôt contrôlée.",
    proof: "Photo flux + audit 5S + indicateur salissure/reprise.",
    model: "5S + 5M",
    owner: "Production",
    delay: "J+10",
    expectedGain: 18,
    standardGap: "Le flux réel ne sépare pas assez clairement les zones propres, sales et contrôlées.",
    strategic: "Process Reliability · Supply Chain Resilience",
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
    segment: "Dos · Genoux · Épaules",
    body: ["trunk", "knee", "shoulder"],
    cause: "Hauteur table, espace réduit, flexion et organisation poste insuffisante.",
    rootCause: "Hauteur de travail et organisation poste insuffisamment adaptées aux formats variables.",
    action: "Réorganisation poste, hauteur adaptée, standard emballage.",
    proof: "Photo poste + check dimension colis + contrôle final.",
    model: "Lean 5S",
    owner: "Méthodes + Production",
    delay: "J+15",
    expectedGain: 20,
    standardGap: "L’emballage réel varie selon dimensions et contraintes d’espace.",
    strategic: "Operational Excellence · Customer Delivery Reliability",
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
    segment: "Fatigue globale",
    body: ["fatigue", "trunk", "hand", "neck"],
    cause: "Défaut amont, surcharge, pression cadence et traitement tardif des signaux faibles.",
    rootCause: "Boucle de retour qualité trop lente, signaux faibles non traités et surcharge de reprise.",
    action: "QRQC quotidien, DMAIC transversal, standardisation des preuves.",
    proof: "Historique retouches + QRQC + feedback opérateur.",
    model: "QRQC + DMAIC",
    owner: "Manager ligne + Qualité",
    delay: "J+30",
    expectedGain: 35,
    standardGap: "La reprise n’est pas seulement une correction produit ; elle crée une charge santé-performance.",
    strategic: "Organizational Agility · KPI Alignment · Continuous Improvement",
  },
];

const KPI_LIBRARY = [
  { id: "defectRate", domain: "Qualité produit", name: "Taux de défauts", current: 18, target: 8, unit: "%", weight: 18, lower: true, why: "Mesure la non-qualité visible sur le flux." },
  { id: "reworkRate", domain: "Qualité produit", name: "Taux de retouche", current: 14, target: 5, unit: "%", weight: 16, lower: true, why: "Indique les reprises, les coûts cachés et la fatigue additionnelle." },
  { id: "firstPass", domain: "Qualité produit", name: "First Pass Yield", current: 78, target: 93, unit: "%", weight: 20, lower: false, why: "Mesure la capacité à produire bon du premier coup." },
  { id: "proofCoverage", domain: "Qualité produit", name: "Couverture preuves terrain", current: 42, target: 90, unit: "%", weight: 14, lower: false, why: "Assure la traçabilité photo, vidéo, mesure et QRQC." },

  { id: "rula", domain: "Ergonomie & TMS", name: "Score RULA moyen", current: 6, target: 3, unit: "/7", weight: 20, lower: true, why: "Suit la criticité posturale des membres supérieurs." },
  { id: "reba", domain: "Ergonomie & TMS", name: "Score REBA moyen", current: 9, target: 5, unit: "/15", weight: 18, lower: true, why: "Suit l’exposition globale posture/effort." },
  { id: "fatigue", domain: "Ergonomie & TMS", name: "Indice fatigue fin poste", current: 74, target: 38, unit: "/100", weight: 18, lower: true, why: "Détecte la dérive de fatigue et les reprises compensatoires." },
  { id: "microBreaks", domain: "Ergonomie & TMS", name: "Micro-pauses conformes", current: 35, target: 80, unit: "%", weight: 14, lower: false, why: "Mesure la récupération réelle durant l’activité." },

  { id: "cycleDelta", domain: "Performance", name: "Écart cycle prescrit/réel", current: 22, target: 8, unit: "%", weight: 18, lower: true, why: "Relie organisation, cadence, variabilité et retouches." },
  { id: "qrqcClosure", domain: "Performance", name: "Clôture QRQC à délai", current: 48, target: 85, unit: "%", weight: 18, lower: false, why: "Mesure la vitesse de traitement des causes terrain." },
  { id: "capaMaturity", domain: "Performance", name: "Maturité CAPA", current: 44, target: 88, unit: "%", weight: 16, lower: false, why: "Suit le passage de l’idée à l’action vérifiée." },
  { id: "roiPrevention", domain: "Performance", name: "ROI prévention estimé", current: 52, target: 85, unit: "%", weight: 16, lower: false, why: "Montre le gain santé-performance." },

  { id: "customer", domain: "Stratégie", name: "Satisfaction client qualité", current: 58, target: 82, unit: "/100", weight: 14, lower: false, why: "Relie défauts, image qualité et satisfaction." },
  { id: "agility", domain: "Stratégie", name: "Agilité organisationnelle", current: 55, target: 85, unit: "%", weight: 16, lower: false, why: "Mesure la capacité à corriger vite et apprendre." },
  { id: "digital", domain: "Stratégie", name: "Digitalisation des preuves", current: 38, target: 90, unit: "%", weight: 14, lower: false, why: "Structure les preuves numériques pour reporting." },
  { id: "resilience", domain: "Stratégie", name: "Résilience flux qualité", current: 62, target: 88, unit: "%", weight: 16, lower: false, why: "Évalue la stabilité du flux face à la variabilité." },
];

function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(v) || 0));
}

function rpn(d) {
  return Math.round((clamp(d.frequency) * clamp(d.severity) * clamp(d.detectability, 1, 10)) / 100);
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

function scoreKpi(k) {
  const c = Number(k.current);
  const t = Math.max(Number(k.target), 0.1);
  return k.lower ? clamp((t / Math.max(c, 0.1)) * 100) : clamp((c / t) * 100);
}

function color(value) {
  if (value >= 85) return C.red;
  if (value >= 70) return C.amber;
  if (value >= 55) return C.blue;
  return C.green;
}

function kpiColor(score) {
  if (score >= 90) return C.green;
  if (score >= 75) return C.blue;
  if (score >= 55) return C.amber;
  return C.red;
}

function label(value) {
  if (value >= 85) return "Critique";
  if (value >= 70) return "Élevé";
  if (value >= 55) return "Modéré";
  return "Maîtrisé";
}

function kpiLabel(score) {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Stable";
  if (score >= 55) return "Vigilance";
  return "Critique";
}

function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c]));
}

function download(name, content, type) {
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

function Card({ children, tone = C.blue, style }) {
  return (
    <section style={{
      background: C.panel,
      border: `1px solid ${C.line}`,
      borderTop: `5px solid ${tone}`,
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
    <button type="button" onClick={onClick} style={{
      border: active || dark ? "1px solid transparent" : `1px solid ${C.line}`,
      background: active ? `linear-gradient(135deg, ${C.navy}, ${C.blue})` : dark ? C.navy : "#fff",
      color: active || dark ? "#fff" : C.ink,
      borderRadius: 999,
      minHeight: 42,
      padding: "0 15px",
      fontWeight: 900,
      cursor: "pointer",
      boxShadow: active ? "0 12px 26px rgba(37,99,235,.22)" : "0 8px 18px rgba(15,23,42,.05)",
    }}>{children}</button>
  );
}

function Badge({ children, tone = C.blue }) {
  return <span style={{
    display: "inline-flex",
    borderRadius: 999,
    padding: "6px 10px",
    background: `${tone}17`,
    color: tone,
    fontSize: 10,
    fontWeight: 950,
    letterSpacing: ".08em",
    textTransform: "uppercase",
  }}>{children}</span>;
}

function Progress({ value, tone }) {
  return <div style={{ height: 10, borderRadius: 999, background: "#E5E7EB", overflow: "hidden" }}>
    <div style={{ width: `${clamp(value)}%`, height: "100%", borderRadius: 999, background: tone || color(value) }} />
  </div>;
}

function Metric({ label, value, hint, tone }) {
  return <Card tone={tone}>
    <div style={{ color: C.muted, fontSize: 10, fontWeight: 950, letterSpacing: ".12em", textTransform: "uppercase" }}>{label}</div>
    <div style={{ marginTop: 8, color: tone, fontSize: 34, lineHeight: 1, fontWeight: 1000 }}>{value}</div>
    <p style={p}>{hint}</p>
  </Card>;
}

function KpiEditor({ kpi, onChange }) {
  const score = Math.round(scoreKpi(kpi));
  const tone = kpiColor(score);
  const max = kpi.unit === "/7" ? 7 : kpi.unit === "/15" ? 15 : 100;

  return <Card tone={tone}>
    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "start" }}>
      <div>
        <Badge tone={tone}>{kpiLabel(score)}</Badge>
        <h3 style={{ margin: "10px 0 4px", fontSize: 18 }}>{kpi.name}</h3>
        <p style={{ ...p, margin: 0 }}>{kpi.domain} · actuel {kpi.current}{kpi.unit} · cible {kpi.target}{kpi.unit} · poids {kpi.weight}%</p>
      </div>
      <strong style={{ color: tone, fontSize: 34 }}>{score}%</strong>
    </div>

    <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
      <Progress value={score} tone={tone} />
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
      <p style={{ ...p, margin: 0 }}><b>Usage :</b> {kpi.why}</p>
    </div>
  </Card>;
}

function BodyMap({ defects }) {
  const avg = (key) => {
    const rows = defects.filter((d) => d.body.includes(key));
    return rows.length ? Math.round(rows.reduce((s, d) => s + risk(d), 0) / rows.length) : 32;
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

  return <svg viewBox="0 0 960 390" style={{ width: "100%", display: "block" }}>
    <defs>
      <radialGradient id="skinQei" cx="50%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#E2E8F0" />
        <stop offset="100%" stopColor="#94A3B8" />
      </radialGradient>
      <filter id="shadowQei"><feDropShadow dx="0" dy="10" stdDeviation="8" floodOpacity=".16" /></filter>
    </defs>
    <rect x="24" y="24" width="912" height="340" rx="30" fill="#FFFFFF" stroke="#CBD5E1" />
    <g transform="translate(78, 28)" filter="url(#shadowQei)">
      <circle cx="205" cy="58" r="31" fill="url(#skinQei)" stroke="#111827" strokeWidth="2" />
      <path d="M175 100 C152 145 154 225 176 275 H234 C256 225 258 145 235 100 Z" fill="#DBEAFE" stroke="#111827" strokeWidth="2" />
      <path d="M176 123 C120 150 96 190 80 278" stroke="url(#skinQei)" strokeWidth="18" strokeLinecap="round" />
      <path d="M234 123 C290 150 314 190 330 278" stroke="url(#skinQei)" strokeWidth="18" strokeLinecap="round" />
      <path d="M188 274 C180 305 174 326 168 350" stroke="url(#skinQei)" strokeWidth="18" strokeLinecap="round" />
      <path d="M222 274 C230 305 236 326 242 350" stroke="url(#skinQei)" strokeWidth="18" strokeLinecap="round" />

      <ellipse cx="205" cy="95" rx="38" ry="17" fill={color(values.neck)} opacity=".42" />
      <ellipse cx="155" cy="128" rx="54" ry="32" fill={color(values.shoulder)} opacity=".36" />
      <ellipse cx="255" cy="128" rx="54" ry="32" fill={color(values.shoulder)} opacity=".36" />
      <ellipse cx="205" cy="188" rx="72" ry="66" fill={color(values.trunk)} opacity=".34" />
      <ellipse cx="79" cy="278" rx="28" ry="20" fill={color(Math.max(values.wrist, values.hand))} opacity=".45" />
      <ellipse cx="331" cy="278" rx="28" ry="20" fill={color(Math.max(values.wrist, values.hand))} opacity=".45" />
      <ellipse cx="168" cy="329" rx="24" ry="18" fill={color(values.knee)} opacity=".34" />
      <ellipse cx="242" cy="329" rx="24" ry="18" fill={color(values.knee)} opacity=".34" />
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
      return <g key={name}>
        <text x="500" y={y + 10} fill="#111827" fontSize="13" fontWeight="900">{name}</text>
        <rect x="650" y={y} width="170" height="13" rx="7" fill="#E5E7EB" />
        <rect x="650" y={y} width={Math.min(170, v * 1.7)} height="13" rx="7" fill={color(v)} />
        <text x="840" y={y + 11} fill={color(v)} fontSize="13" fontWeight="900">{v}/100</text>
      </g>;
    })}
  </svg>;
}

function Heatmap({ defects }) {
  return <svg viewBox="0 0 960 340" style={{ width: "100%", display: "block" }}>
    <rect x="24" y="24" width="912" height="288" rx="30" fill="#FFFFFF" stroke="#CBD5E1" />
    <rect x="100" y="58" width="700" height="200" rx="22" fill="#F8FAFC" stroke="#CBD5E1" />
    <text x="102" y="292" fill="#111827" fontSize="12" fontWeight="900">Fréquence faible</text>
    <text x="650" y="292" fill="#111827" fontSize="12" fontWeight="900">Fréquence forte</text>
    <text x="55" y="140" fill="#111827" fontSize="12" fontWeight="900" transform="rotate(-90 55 140)">Gravité élevée</text>

    {defects.map((d) => {
      const x = 100 + d.frequency * 7;
      const y = 258 - d.severity * 1.95;
      const v = risk(d);
      return <g key={d.id}>
        <circle cx={x} cy={y} r="13" fill={color(v)} stroke="#fff" strokeWidth="3" />
        <text x={x + 17} y={y - 7} fill="#111827" fontSize="10" fontWeight="850">{d.defect}</text>
        <text x={x + 17} y={y + 8} fill="#64748B" fontSize="9" fontWeight="750">{v}/100 · {label(v)}</text>
      </g>;
    })}
  </svg>;
}

function Sipoc({ active }) {
  const nodes = [
    ["Supplier", "Méthodes / matière"],
    ["Input", "Commande / tissu"],
    ["Process", active.operation],
    ["Output", active.defect],
    ["Customer", "Client + opérateur"],
  ];

  return <svg viewBox="0 0 960 300" style={{ width: "100%", display: "block" }}>
    <defs><marker id="sipocArrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#111827" /></marker></defs>
    <rect x="24" y="24" width="912" height="240" rx="30" fill="#FFFFFF" stroke="#CBD5E1" />
    {nodes.map(([a, b], i) => {
      const x = 44 + i * 180;
      const tone = i === 3 ? C.red : C.blue;
      return <g key={a}>
        <rect x={x} y="78" width="148" height="105" rx="22" fill={`${tone}16`} stroke={tone} strokeWidth="2" />
        <text x={x + 74} y="112" textAnchor="middle" fill="#111827" fontSize="14" fontWeight="950">{a}</text>
        <text x={x + 74} y="140" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="800">{String(b).slice(0, 30)}</text>
        {i < nodes.length - 1 && <path d={`M${x + 148} 130 H${x + 180}`} stroke="#111827" strokeWidth="3" markerEnd="url(#sipocArrow)" />}
      </g>;
    })}
  </svg>;
}

function FiveM({ active }) {
  const items = [
    ["Main-d’œuvre", active.cause],
    ["Méthode", active.standardGap],
    ["Machine", "Réglage, support, outil ou poste à adapter."],
    ["Matière", "Textile variable, dimensions, poids, glissement."],
    ["Milieu", "Espace, flux, éclairage, circulation et charge réelle."],
  ];

  return <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0,1fr))", gap: 10 }}>
    {items.map(([title, text], i) => <Card key={title} tone={[C.blue, C.violet, C.green, C.amber, C.red][i]} style={{ boxShadow: "none" }}>
      <Badge tone={[C.blue, C.violet, C.green, C.amber, C.red][i]}>{title}</Badge>
      <p style={p}>{text}</p>
    </Card>)}
  </div>;
}

function Pdca() {
  const steps = [
    ["Plan", "Définir défaut, preuve, cible KPI"],
    ["Do", "Tester action terrain"],
    ["Check", "Mesurer défaut, TMS, cycle"],
    ["Act", "Standardiser ou corriger"],
  ];
  return <svg viewBox="0 0 820 260" style={{ width: "100%", display: "block" }}>
    <rect x="24" y="24" width="772" height="210" rx="30" fill="#FFFFFF" stroke="#CBD5E1" />
    {steps.map(([a, b], i) => {
      const angle = -Math.PI / 2 + i * Math.PI / 2;
      const x = 410 + Math.cos(angle) * 230;
      const y = 130 + Math.sin(angle) * 70;
      const tone = [C.blue, C.green, C.amber, C.violet][i];
      return <g key={a}>
        <circle cx={x} cy={y} r="50" fill={`${tone}16`} stroke={tone} strokeWidth="2" />
        <text x={x} y={y - 5} textAnchor="middle" fill="#111827" fontSize="15" fontWeight="950">{a}</text>
        <text x={x} y={y + 16} textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="800">{b}</text>
      </g>;
    })}
    <circle cx="410" cy="130" r="45" fill="#EFF6FF" stroke={C.blue} />
    <text x="410" y="126" textAnchor="middle" fill="#111827" fontSize="14" fontWeight="950">QRQC</text>
    <text x="410" y="145" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="800">terrain</text>
  </svg>;
}

function QrqcTable({ active }) {
  const rows = [
    ["Sécuriser", "Isoler pièce ou lot douteux", active.proof, "Qualité", "Immédiat"],
    ["Observer", "Comparer prescrit/réel et geste réel", "Vidéo/photo/mesure terrain", "HSE", "J+1"],
    ["Analyser", active.rootCause, active.model, "Méthodes", "J+3"],
    ["Corriger", active.action, active.proof, active.owner, active.delay],
    ["Contrôler", "Vérifier baisse défaut + inconfort + reprise", "Indicateurs J+7/J+30", "Manager", "J+30"],
  ];

  return <div style={{ overflowX: "auto" }}>
    <table style={table}>
      <thead><tr>{["Phase", "Action", "Preuve", "Responsable", "Délai"].map((h) => <th key={h} style={th}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((x) => <td key={x} style={td}>{x}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}

export default function QEIMasterIntelligenceCockpit() {
  const [tab, setTab] = useState("executive");
  const [activeId, setActiveId] = useState(DEFECTS[0].id);
  const [kpis, setKpis] = useState(KPI_LIBRARY);
  const [domain, setDomain] = useState("Tous");

  const active = DEFECTS.find((d) => d.id === activeId) || DEFECTS[0];
  const domains = ["Tous", ...Array.from(new Set(kpis.map((k) => k.domain)))];
  const visibleKpis = domain === "Tous" ? kpis : kpis.filter((k) => k.domain === domain);

  const metrics = useMemo(() => {
    const weighted = kpis.reduce((s, k) => s + scoreKpi(k) * k.weight, 0);
    const weights = kpis.reduce((s, k) => s + Number(k.weight), 0);
    const maturity = Math.round(weighted / Math.max(weights, 1));
    const globalRisk = Math.round(DEFECTS.reduce((s, d) => s + risk(d), 0) / DEFECTS.length);
    const avgRpn = Math.round(DEFECTS.reduce((s, d) => s + rpn(d), 0) / DEFECTS.length);
    const criticalDefects = DEFECTS.filter((d) => risk(d) >= 85).length;
    const criticalKpis = kpis.filter((k) => scoreKpi(k) < 55).length;
    const roi = Math.round(DEFECTS.reduce((s, d) => s + d.frequency * d.severity * d.expectedGain, 0) / 10);
    return { maturity, globalRisk, avgRpn, criticalDefects, criticalKpis, roi };
  }, [kpis]);

  function updateKpi(id, key, value) {
    setKpis((rows) => rows.map((k) => k.id === id ? { ...k, [key]: value } : k));
  }

  function exportJson() {
    download("qei-master-intelligence-data.json", JSON.stringify({ defects: DEFECTS, kpis, metrics }, null, 2), "application/json;charset=utf-8");
  }

  function exportCsv() {
    const rows = [
      "domain,kpi,current,target,unit,weight,score",
      ...kpis.map((k) => [k.domain, k.name, k.current, k.target, k.unit, k.weight, Math.round(scoreKpi(k))].map((x) => `"${String(x).replace(/"/g, '""')}"`).join(",")),
    ].join("\n");
    download("qei-master-kpis.csv", rows, "text/csv;charset=utf-8");
  }

  function exportExcel() {
    const html = buildReportHtml(DEFECTS, kpis, metrics, active);
    download("qei-master-report.xls", html, "application/vnd.ms-excel;charset=utf-8");
  }

  function exportWord() {
    const html = buildReportHtml(DEFECTS, kpis, metrics, active);
    download("qei-master-report.doc", html, "application/msword;charset=utf-8");
  }

  function openPdf() {
    const html = buildReportHtml(DEFECTS, kpis, metrics, active);
    const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  return <main style={{
    minHeight: "100vh",
    padding: 22,
    background: "radial-gradient(circle at 10% 0%, rgba(37,99,235,.10), transparent 30%), radial-gradient(circle at 92% 8%, rgba(5,150,105,.08), transparent 28%), linear-gradient(135deg,#F4F7FB 0%,#EEF3F9 48%,#F8FAFC 100%)",
    fontFamily: "Inter, Segoe UI, system-ui, Arial, sans-serif",
    color: C.ink,
  }}>
    <section style={{ width: "min(1780px,100%)", margin: "0 auto", display: "grid", gap: 16 }}>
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
            SBM Tunisie · Qualité produit · Ergonomie intégrée · TMS · KPI Intelligence
          </p>
          <h1 style={{ margin: "6px 0 0", fontSize: "clamp(38px,5vw,78px)", lineHeight: .9, letterSpacing: "-.078em" }}>
            QEI Master Intelligence Cockpit
          </h1>
          <p style={{ maxWidth: 1140, color: "#E0F2FE", lineHeight: 1.7, fontWeight: 700 }}>
            Section unique, détaillée et active : diagnostic défauts, KPIs interactifs, analyse TMS, modèles terrain, QRQC/CAPA, preuves, ROI et rapport final.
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
        <Metric label="Maturité KPI" value={`${metrics.maturity}%`} hint="Score pondéré des KPIs interactifs" tone={C.green} />
        <Metric label="Risque QEI" value={`${metrics.globalRisk}/100`} hint="Qualité + ergonomie + coût + cycle" tone={C.red} />
        <Metric label="RPN moyen" value={metrics.avgRpn} hint="Fréquence × gravité × détectabilité" tone={C.amber} />
        <Metric label="Défauts critiques" value={metrics.criticalDefects} hint="Actions immédiates" tone={C.violet} />
        <Metric label="KPIs critiques" value={metrics.criticalKpis} hint="Sous 55%" tone={C.blue} />
        <Metric label="ROI estimé" value={`${metrics.roi} u`} hint="Gain santé-performance" tone={C.green} />
      </section>

      <nav style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {[
          ["executive", "Executive"],
          ["kpi", "KPI Engine"],
          ["diagnostic", "Diagnostic"],
          ["models", "Modèles"],
          ["capa", "QRQC / CAPA"],
          ["proofs", "Preuves"],
          ["report", "Rapport"],
        ].map(([id, name]) => <Button key={id} active={tab === id} onClick={() => setTab(id)}>{name}</Button>)}
      </nav>

      {tab === "executive" && <section style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: 14 }}>
        <Card>
          <h2 style={h2}>Signaux qualité prioritaires</h2>
          <p style={p}>Sélectionne un défaut : toute la section se met à jour.</p>
          <div style={{ display: "grid", gap: 8 }}>
            {DEFECTS.sort((a,b) => risk(b) - risk(a)).map((d, i) => {
              const v = risk(d);
              return <button key={d.id} onClick={() => setActiveId(d.id)} style={{
                border: `1px solid ${active.id === d.id ? C.blue : C.line}`,
                background: active.id === d.id ? "#EFF6FF" : "#fff",
                borderRadius: 18,
                padding: 12,
                textAlign: "left",
                cursor: "pointer",
              }}>
                <b>#{i + 1} · {d.defect}</b>
                <span style={{ display: "block", color: C.muted, marginTop: 4 }}>{d.station} · {d.family} · {v}/100</span>
                <Progress value={v} tone={color(v)} />
              </button>;
            })}
          </div>
        </Card>

        <Card tone={color(risk(active))}>
          <Badge tone={color(risk(active))}>Diagnostic actif · {label(risk(active))}</Badge>
          <h2 style={h2}>{active.defect}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 10 }}>
            <Mini label="Poste" value={active.station} />
            <Mini label="RPN" value={rpn(active)} />
            <Mini label="Risque" value={`${risk(active)}/100`} />
            <Mini label="Segment" value={active.segment} />
          </div>
          <p style={p}><b>Écart prescrit/réel :</b> {active.standardGap}</p>
          <p style={p}><b>Cause racine :</b> {active.rootCause}</p>
          <p style={p}><b>Action corrective :</b> {active.action}</p>
          <p style={p}><b>Preuve attendue :</b> {active.proof}</p>
          <p style={p}><b>Lien stratégique :</b> {active.strategic}</p>
        </Card>
      </section>}

      {tab === "kpi" && <section style={{ display: "grid", gap: 14 }}>
        <Card>
          <h2 style={h2}>KPI Engine interactif</h2>
          <p style={p}>Modifie les valeurs actuelles, cibles et poids. Les scores et la maturité globale se recalculent immédiatement.</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {domains.map((d) => <Button key={d} active={domain === d} onClick={() => setDomain(d)}>{d}</Button>)}
          </div>
        </Card>
        <section style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 14 }}>
          {visibleKpis.map((k) => <KpiEditor key={k.id} kpi={k} onChange={updateKpi} />)}
        </section>
      </section>}

      {tab === "diagnostic" && <Card>
        <h2 style={h2}>Table complète · défauts · NC · TMS · causes · actions · preuves</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={table}>
            <thead><tr>{["NC","Défaut","Poste","Opération","Fréq.","Gravité","RPN","Risque","Segment","Cause racine","Action","Preuve","Responsable","Délai"].map((x) => <th key={x} style={th}>{x}</th>)}</tr></thead>
            <tbody>{DEFECTS.map((d) => <tr key={d.id} onClick={() => setActiveId(d.id)} style={{ cursor: "pointer", background: d.id === active.id ? "#EFF6FF" : "#fff" }}>
              <td style={td}>{d.nc}</td><td style={td}><b>{d.defect}</b><br/><span style={{ color: C.muted }}>{d.model}</span></td><td style={td}>{d.station}</td><td style={td}>{d.operation}</td><td style={td}>{d.frequency}%</td><td style={td}>{d.severity}/100</td><td style={td}>{rpn(d)}</td><td style={{ ...td, color: color(risk(d)), fontWeight: 900 }}>{risk(d)}/100</td><td style={td}>{d.segment}</td><td style={td}>{d.rootCause}</td><td style={td}>{d.action}</td><td style={td}>{d.proof}</td><td style={td}>{d.owner}</td><td style={td}>{d.delay}</td>
            </tr>)}</tbody>
          </table>
        </div>
      </Card>}

      {tab === "models" && <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <Card><h2 style={h2}>Body Map TMS segmentaire</h2><BodyMap defects={DEFECTS} /></Card>
        <Card><h2 style={h2}>Heatmap criticité fréquence × gravité</h2><Heatmap defects={DEFECTS} /></Card>
        <Card><h2 style={h2}>SIPOC dynamique</h2><Sipoc active={active} /></Card>
        <Card><h2 style={h2}>PDCA / QRQC loop</h2><Pdca /></Card>
        <Card style={{ gridColumn: "1 / -1" }}><h2 style={h2}>Analyse 5M / Ishikawa</h2><FiveM active={active} /></Card>
      </section>}

      {tab === "capa" && <section style={{ display: "grid", gap: 14 }}>
        <Card><h2 style={h2}>QRQC terrain structuré</h2><QrqcTable active={active} /></Card>
        <Card><h2 style={h2}>Plan CAPA priorisé</h2>
          <section style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 12 }}>
            {[...DEFECTS].sort((a,b) => risk(b)-risk(a)).map((d,i) => <Card key={d.id} tone={i===0?C.red:i===1?C.amber:C.green} style={{ boxShadow: "none" }}>
              <Badge tone={i===0?C.red:i===1?C.amber:C.green}>Priorité {i+1}</Badge>
              <h3>{d.action}</h3>
              <p style={p}><b>Cible :</b> {d.defect} · {d.segment}</p>
              <p style={p}><b>Responsable :</b> {d.owner} · <b>Délai :</b> {d.delay}</p>
              <p style={p}><b>Gain attendu :</b> -{d.expectedGain}% · <b>Preuve :</b> {d.proof}</p>
            </Card>)}
          </section>
        </Card>
      </section>}

      {tab === "proofs" && <Card>
        <h2 style={h2}>Dossier preuves terrain</h2>
        <p style={p}>Chaque preuve doit relier défaut, posture réelle, poste, action et contrôle d’efficacité.</p>
        <section style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 12 }}>
          {["Photo défaut", "Capture posture", "Mesure dimension", "Vidéo geste réel", "Checklist QRQC", "Avant / après", "Feedback opérateur", "Validation J+30"].map((name) => <div key={name} style={{ border: `2px dashed ${C.line}`, borderRadius: 22, padding: 14, background: C.panelSoft, minHeight: 140 }}>
            <div style={{ height: 74, borderRadius: 16, display: "grid", placeItems: "center", background: "repeating-linear-gradient(45deg,#E5E7EB 0,#E5E7EB 8px,#F8FAFC 8px,#F8FAFC 16px)", color: C.muted, fontWeight: 900 }}>Insérer preuve</div>
            <b style={{ display: "block", marginTop: 10 }}>{name}</b>
          </div>)}
        </section>
      </Card>}

      {tab === "report" && <Card tone={C.green}>
        <h2 style={h2}>Rapport final centralisé</h2>
        <p style={p}>Les exports sont centralisés ici pour éviter les doublons. Le rapport reprend les KPIs interactifs, les défauts, les modèles, les actions et les preuves.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Button dark onClick={openPdf}>PDF</Button>
          <Button dark onClick={exportWord}>Word</Button>
          <Button dark onClick={exportExcel}>Excel</Button>
          <Button dark onClick={exportCsv}>CSV</Button>
          <Button dark onClick={exportJson}>JSON</Button>
        </div>
      </Card>}
    </section>

    <style jsx>{`
      @media (max-width: 1200px) {
        section[style*="repeat(6"], section[style*="repeat(4"], section[style*="repeat(3"], section[style*="repeat(2"], section[style*="360px"], div[style*="repeat(4"] {
          grid-template-columns: 1fr !important;
        }
        header { grid-template-columns: 1fr !important; }
      }
    `}</style>
  </main>;
}

function Mini({ label, value }) {
  return <div style={{ border: `1px solid ${C.line}`, background: C.panelSoft, borderRadius: 16, padding: 12 }}>
    <div style={{ color: C.muted, fontSize: 10, fontWeight: 900, textTransform: "uppercase" }}>{label}</div>
    <div style={{ marginTop: 4, color: C.ink, fontWeight: 1000 }}>{value}</div>
  </div>;
}

function buildReportHtml(defects, kpis, metrics, active) {
  const dRows = defects.map((d) => `<tr><td>${esc(d.nc)}</td><td>${esc(d.defect)}</td><td>${esc(d.station)}</td><td>${rpn(d)}</td><td>${risk(d)}/100</td><td>${esc(d.segment)}</td><td>${esc(d.action)}</td><td>${esc(d.proof)}</td></tr>`).join("");
  const kRows = kpis.map((k) => `<tr><td>${esc(k.domain)}</td><td>${esc(k.name)}</td><td>${k.current}${k.unit}</td><td>${k.target}${k.unit}</td><td>${k.weight}%</td><td>${Math.round(scoreKpi(k))}%</td></tr>`).join("");

  return `<!doctype html><html><head><meta charset="utf-8"/><title>QEI Master Intelligence Report</title><style>body{font-family:Segoe UI,Arial;color:#111827}h1{font-size:36px}h2{border-bottom:4px solid #2563EB;padding-bottom:8px}table{width:100%;border-collapse:collapse;font-size:9px;table-layout:fixed}td,th{border:1px solid #CBD5E1;padding:7px;vertical-align:top;word-break:break-word}th{background:#0F172A;color:white}.box{border:1px solid #CBD5E1;border-radius:16px;padding:12px;margin:12px 0}</style></head><body><h1>QEI Master Intelligence Report</h1><div class="box"><b>Maturité KPI:</b> ${metrics.maturity}% · <b>Risque QEI:</b> ${metrics.globalRisk}/100 · <b>RPN moyen:</b> ${metrics.avgRpn}<br/><b>Priorité active:</b> ${esc(active.defect)} · ${esc(active.station)} · ${esc(active.action)}</div><h2>KPIs</h2><table><thead><tr><th>Domaine</th><th>KPI</th><th>Actuel</th><th>Cible</th><th>Poids</th><th>Score</th></tr></thead><tbody>${kRows}</tbody></table><h2>Défauts · TMS · Actions</h2><table><thead><tr><th>NC</th><th>Défaut</th><th>Poste</th><th>RPN</th><th>Risque</th><th>Segment</th><th>Action</th><th>Preuve</th></tr></thead><tbody>${dRows}</tbody></table><script>window.onload=()=>setTimeout(()=>window.print(),300)</script></body></html>`;
}

const h2 = { margin: "8px 0 12px", color: C.ink, fontSize: 25, letterSpacing: "-.04em", fontWeight: 1000 };
const p = { color: C.text, lineHeight: 1.65, fontSize: 14 };
const labelStyle = { display: "grid", gap: 6, color: C.muted, fontSize: 12, fontWeight: 900 };
const inputStyle = { width: "100%", border: `1px solid ${C.line}`, borderRadius: 12, padding: "8px 10px", color: C.ink, background: "#fff" };
const table = { width: "100%", borderCollapse: "separate", borderSpacing: 0, minWidth: 1480, fontSize: 12, border: `1px solid ${C.line}`, borderRadius: 16, overflow: "hidden" };
const th = { background: "linear-gradient(135deg,#0F172A,#1D4ED8)", color: "#fff", padding: 11, textAlign: "left", fontWeight: 950 };
const td = { borderBottom: `1px solid ${C.line}`, padding: 11, verticalAlign: "top", color: C.text, wordBreak: "break-word" };