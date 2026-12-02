"use client";

import React, { useMemo, useState } from "react";

const CALIBRATION_RATIO = 0.2;
const SAFETY_THRESHOLD_CM = 40;

function checkErgoAlert(pixelDistance) {
  const physicalDistance = pixelDistance * CALIBRATION_RATIO;
  return {
    isSafe: physicalDistance >= SAFETY_THRESHOLD_CM,
    distanceCm: physicalDistance.toFixed(1)
  };
}


const C = {
  bg: "#F6F8FC",
  bg2: "#EEF3F9",
  card: "#FFFFFF",
  soft: "#F8FAFC",
  ink: "#111827",
  text: "#273449",
  muted: "#64748B",
  line: "rgba(15,23,42,.12)",
  navy: "#0F172A",
  blue: "#2563EB",
  cyan: "#0891B2",
  emerald: "#059669",
  amber: "#D97706",
  red: "#E11D48",
  violet: "#7C3AED",
};

const defectsSeed = [
  {
    id: "d1",
    nc: "NC-QE-001",
    defect: "Dimension incorrecte",
    station: "Coupe textile",
    family: "Coupe",
    operation: "Mesure · traçage · coupe grand format",
    frequency: 28,
    severity: 92,
    detectability: 2,
    segment: "Dos · Épaules · Cou",
    body: ["trunk", "shoulder", "neck"],
    cause5m: {
      man: "Fatigue visuelle, flexion du tronc, contrôle dimensionnel répété.",
      method: "Gabarit insuffisant, double contrôle non systématique.",
      machine: "Table non réglable et outils de mesure non stabilisés.",
      material: "Tissu grand format, glissant, variable selon commande.",
      milieu: "Espace de coupe et éclairage parfois insuffisants.",
    },
    rootCause: "Repérage instable combiné à la variabilité textile et au manque de gabarit robuste.",
    action: "Table réglable, gabarit dimensionnel, double contrôle visuel et standard photo.",
    proof: "Mesure dimensionnelle + photo poste + capture posture.",
    owner: "Qualité + Méthodes + HSE",
    delay: "J+7",
    model: "SIPOC + 5M + PDCA",
  },
  {
    id: "d2",
    nc: "NC-QE-002",
    defect: "Couture irrégulière",
    station: "Assemblage",
    family: "Assemblage",
    operation: "Guidage tissu · couture · contrôle ligne",
    frequency: 22,
    severity: 86,
    detectability: 3,
    segment: "Poignet · Doigts · Cou",
    body: ["wrist", "hand", "neck"],
    cause5m: {
      man: "Fatigue poignet, pince digitale, attention divisée.",
      method: "Guidage tissu non standardisé, micro-pauses insuffisantes.",
      machine: "Support avant-bras absent ou mal adapté.",
      material: "Textile lourd ou glissant, tension irrégulière.",
      milieu: "Éclairage local et confort visuel variables.",
    },
    rootCause: "Guidage manuel instable, fatigue fine et manque de support physique.",
    action: "Support avant-bras, rotation courte, standard de guidage tissu.",
    proof: "Vidéo main-poignet + contrôle couture + retour opérateur.",
    owner: "Production + HSE",
    delay: "J+14",
    model: "DMAIC + observation geste",
  },
  {
    id: "d3",
    nc: "NC-QE-003",
    defect: "Plis mal formés",
    station: "Finition",
    family: "Finition",
    operation: "Formation plis · alignement · contrôle esthétique",
    frequency: 18,
    severity: 78,
    detectability: 3,
    segment: "Main · Épaule · Cou",
    body: ["hand", "shoulder", "neck"],
    cause5m: {
      man: "Gestes fins répétitifs, fatigue attentionnelle.",
      method: "Repères visuels insuffisants, contrôle tardif.",
      machine: "Absence d’aide au positionnement.",
      material: "Variabilité textile et sensibilité esthétique.",
      milieu: "Plan de travail encombré.",
    },
    rootCause: "Variabilité du geste et manque de repères visuels stabilisés.",
    action: "Standard visuel, formation geste, contrôle court en ligne.",
    proof: "Photo défaut + observation séquence + grille contrôle.",
    owner: "Qualité + Formation",
    delay: "J+30",
    model: "PDCA + standard visuel",
  },
  {
    id: "d4",
    nc: "NC-QE-004",
    defect: "Tache / salissure",
    station: "Repassage",
    family: "Repassage",
    operation: "Manipulation · repassage · transfert",
    frequency: 13,
    severity: 70,
    detectability: 4,
    segment: "Épaules · Dos",
    body: ["shoulder", "trunk"],
    cause5m: {
      man: "Manipulations répétées et vigilance variable.",
      method: "Flux propre-sale non séparé.",
      machine: "Chariot ou zone de dépôt inadaptée.",
      material: "Textile sensible aux frottements.",
      milieu: "Encombrement et circulation insuffisante.",
    },
    rootCause: "Flux propre-sale non matérialisé dans l’espace réel.",
    action: "Flux propre-sale, chariot adapté, zone de dépôt contrôlée.",
    proof: "Photo flux + audit 5S + indicateur salissure.",
    owner: "Production",
    delay: "J+10",
    model: "5S + 5M",
  },
  {
    id: "d5",
    nc: "NC-QE-005",
    defect: "Mauvais emballage",
    station: "Emballage",
    family: "Emballage",
    operation: "Pliage · emballage · contrôle colis",
    frequency: 11,
    severity: 66,
    detectability: 3,
    segment: "Dos · Genoux · Épaules",
    body: ["trunk", "knee", "shoulder"],
    cause5m: {
      man: "Flexion, gestes répétitifs et contraintes d’espace.",
      method: "Standard emballage insuffisamment visuel.",
      machine: "Hauteur table non adaptée.",
      material: "Dimensions colis variables.",
      milieu: "Espace réduit.",
    },
    rootCause: "Organisation poste et hauteur de travail non adaptées.",
    action: "Réorganisation poste, hauteur adaptée, standard emballage.",
    proof: "Photo poste + checklist colis + avant/après.",
    owner: "Méthodes + Production",
    delay: "J+15",
    model: "Lean 5S",
  },
  {
    id: "d6",
    nc: "NC-QE-006",
    defect: "Retouche répétée",
    station: "Tous postes",
    family: "Transversal",
    operation: "Détection · reprise · revalidation",
    frequency: 8,
    severity: 95,
    detectability: 4,
    segment: "Fatigue globale",
    body: ["fatigue", "trunk", "hand"],
    cause5m: {
      man: "Surcharge, fatigue drift, pression cadence.",
      method: "Traitement tardif des signaux faibles.",
      machine: "Données poste non centralisées.",
      material: "Variabilité amont non absorbée.",
      milieu: "Coordination qualité-production insuffisante.",
    },
    rootCause: "Défauts amont et absence de boucle QRQC courte.",
    action: "QRQC quotidien, DMAIC transversal, standardisation des preuves.",
    proof: "Historique retouches + QRQC + feedback opérateur.",
    owner: "Manager ligne + Qualité",
    delay: "J+30",
    model: "QRQC + DMAIC",
  },
];

const kpiSeed = [
  { id: "defect", domain: "Qualité", name: "Taux défauts", current: 18, target: 8, weight: 18, unit: "%", lower: true },
  { id: "rework", domain: "Qualité", name: "Taux retouches", current: 14, target: 5, weight: 16, unit: "%", lower: true },
  { id: "fpy", domain: "Qualité", name: "First Pass Yield", current: 78, target: 93, weight: 20, unit: "%", lower: false },
  { id: "proof", domain: "Qualité", name: "Couverture preuves", current: 42, target: 90, weight: 14, unit: "%", lower: false },
  { id: "rula", domain: "Ergonomie", name: "RULA moyen", current: 6, target: 3, weight: 20, unit: "/7", lower: true },
  { id: "reba", domain: "Ergonomie", name: "REBA moyen", current: 9, target: 5, weight: 18, unit: "/15", lower: true },
  { id: "fatigue", domain: "Ergonomie", name: "Fatigue fin poste", current: 74, target: 38, weight: 18, unit: "/100", lower: true },
  { id: "breaks", domain: "Ergonomie", name: "Micro-pauses conformes", current: 35, target: 80, weight: 14, unit: "%", lower: false },
  { id: "cycle", domain: "Performance", name: "Écart cycle prescrit/réel", current: 22, target: 8, weight: 18, unit: "%", lower: true },
  { id: "qrqc", domain: "Performance", name: "Clôture QRQC à délai", current: 48, target: 85, weight: 18, unit: "%", lower: false },
  { id: "digital", domain: "Stratégie", name: "Digitalisation preuves", current: 38, target: 90, weight: 14, unit: "%", lower: false },
  { id: "nps", domain: "Stratégie", name: "Satisfaction client qualité", current: 58, target: 82, weight: 14, unit: "/100", lower: false },
];

function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(v) || 0));
}

function rpn(d) {
  return Math.round((clamp(d.frequency) * clamp(d.severity) * clamp(d.detectability, 0, 10)) / 100);
}

function risk(d) {
  return clamp(Math.round(d.severity * 0.52 + d.frequency * 1.1 + rpn(d) * 0.22));
}

function kpiScore(k) {
  const c = Number(k.current);
  const t = Number(k.target || 1);
  return k.lower ? clamp((t / Math.max(c, 0.1)) * 100) : clamp((c / t) * 100);
}

function color(v) {
  if (v >= 85) return C.red;
  if (v >= 70) return C.amber;
  if (v >= 55) return C.blue;
  return C.emerald;
}

function kpiStatus(v) {
  if (v >= 90) return ["Excellent", C.emerald];
  if (v >= 75) return ["Stable", C.blue];
  if (v >= 55) return ["Vigilance", C.amber];
  return ["Critique", C.red];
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

function Card({ children, tone = C.blue, style }) {
  return (
    <section style={{
      background: C.card,
      border: `1px solid ${C.line}`,
      borderTop: `5px solid ${tone}`,
      borderRadius: 26,
      padding: 18,
      boxShadow: "0 18px 48px rgba(15,23,42,.08)",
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
      padding: "0 15px",
      minHeight: 42,
      fontWeight: 900,
      cursor: "pointer",
      boxShadow: active ? "0 12px 26px rgba(37,99,235,.22)" : "0 8px 18px rgba(15,23,42,.05)",
    }}>{children}</button>
  );
}

function Badge({ children, c = C.blue }) {
  return <span style={{
    display: "inline-flex",
    background: `${c}18`,
    color: c,
    borderRadius: 999,
    padding: "6px 10px",
    fontSize: 10,
    fontWeight: 950,
    letterSpacing: ".08em",
    textTransform: "uppercase",
  }}>{children}</span>;
}

function Progress({ value, c }) {
  return <div style={{ height: 10, background: "#E5E7EB", borderRadius: 999, overflow: "hidden" }}>
    <div style={{ width: `${clamp(value)}%`, height: "100%", background: c || color(value), borderRadius: 999 }} />
  </div>;
}

function Metric({ label, value, hint, c }) {
  return <Card tone={c}>
    <div style={{ fontSize: 10, color: C.muted, fontWeight: 950, letterSpacing: ".12em", textTransform: "uppercase" }}>{label}</div>
    <div style={{ marginTop: 8, fontSize: 34, fontWeight: 1000, color: c }}>{value}</div>
    <p style={p}>{hint}</p>
  </Card>;
}

function KpiEditor({ kpi, onChange }) {
  const score = Math.round(kpiScore(kpi));
  const [label, c] = kpiStatus(score);
  const max = kpi.unit === "/7" ? 7 : kpi.unit === "/15" ? 15 : 100;

  return <Card tone={c}>
    <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "start" }}>
      <div>
        <Badge c={c}>{label}</Badge>
        <h3 style={{ margin: "10px 0 4px", fontSize: 18 }}>{kpi.name}</h3>
        <p style={{ ...p, margin: 0 }}>{kpi.domain} · actuel {kpi.current}{kpi.unit} · cible {kpi.target}{kpi.unit} · poids {kpi.weight}%</p>
      </div>
      <strong style={{ fontSize: 34, color: c }}>{score}%</strong>
    </div>

    <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
      <Progress value={score} c={c} />
      <label style={labelStyle}>Valeur actuelle
        <input type="range" min="0" max={max} value={kpi.current} onChange={(e) => onChange(kpi.id, "current", Number(e.target.value))} style={{ width: "100%" }} />
      </label>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <label style={labelStyle}>Cible
          <input type="number" value={kpi.target} onChange={(e) => onChange(kpi.id, "target", Number(e.target.value))} style={input} />
        </label>
        <label style={labelStyle}>Poids
          <input type="number" value={kpi.weight} onChange={(e) => onChange(kpi.id, "weight", Number(e.target.value))} style={input} />
        </label>
      </div>
    </div>
  </Card>;
}

function BodyMap({ defects }) {
  const map = {
    neck: avg(defects, "neck"),
    shoulder: avg(defects, "shoulder"),
    trunk: avg(defects, "trunk"),
    wrist: avg(defects, "wrist"),
    hand: avg(defects, "hand"),
    knee: avg(defects, "knee"),
    fatigue: avg(defects, "fatigue"),
  };

  return <svg viewBox="0 0 960 390" style={{ width: "100%", display: "block" }}>
    <defs>
      <radialGradient id="skin" cx="50%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#DDE7F3" />
        <stop offset="100%" stopColor="#94A3B8" />
      </radialGradient>
      <filter id="shadow"><feDropShadow dx="0" dy="10" stdDeviation="8" floodOpacity=".18" /></filter>
    </defs>
    <rect x="24" y="24" width="912" height="340" rx="30" fill="#fff" stroke="#CBD5E1" />
    <g transform="translate(75, 26)" filter="url(#shadow)">
      <circle cx="205" cy="58" r="31" fill="url(#skin)" stroke="#111827" strokeWidth="2" />
      <path d="M175 100 C152 145 154 225 176 275 H234 C256 225 258 145 235 100 Z" fill="#BFDBFE" stroke="#111827" strokeWidth="2" />
      <path d="M176 123 C120 150 96 190 80 278" stroke="url(#skin)" strokeWidth="18" strokeLinecap="round" />
      <path d="M234 123 C290 150 314 190 330 278" stroke="url(#skin)" strokeWidth="18" strokeLinecap="round" />
      <path d="M188 274 C180 305 174 326 168 350" stroke="url(#skin)" strokeWidth="18" strokeLinecap="round" />
      <path d="M222 274 C230 305 236 326 242 350" stroke="url(#skin)" strokeWidth="18" strokeLinecap="round" />
      <ellipse cx="205" cy="95" rx="38" ry="17" fill={color(map.neck)} opacity=".42" />
      <ellipse cx="155" cy="128" rx="54" ry="32" fill={color(map.shoulder)} opacity=".36" />
      <ellipse cx="255" cy="128" rx="54" ry="32" fill={color(map.shoulder)} opacity=".36" />
      <ellipse cx="205" cy="188" rx="72" ry="66" fill={color(map.trunk)} opacity=".34" />
      <ellipse cx="79" cy="278" rx="28" ry="20" fill={color(Math.max(map.wrist, map.hand))} opacity=".45" />
      <ellipse cx="331" cy="278" rx="28" ry="20" fill={color(Math.max(map.wrist, map.hand))} opacity=".45" />
      <ellipse cx="168" cy="329" rx="24" ry="18" fill={color(map.knee)} opacity=".34" />
      <ellipse cx="242" cy="329" rx="24" ry="18" fill={color(map.knee)} opacity=".34" />
    </g>
    {[
      ["Cou / cervicales", map.neck],
      ["Épaules", map.shoulder],
      ["Dos / lombaires", map.trunk],
      ["Poignet · main", Math.max(map.wrist, map.hand)],
      ["Genoux", map.knee],
      ["Fatigue globale", map.fatigue],
    ].map(([name, v], i) => {
      const y = 72 + i * 42;
      return <g key={name}>
        <text x="500" y={y + 10} fill="#111827" fontSize="13" fontWeight="900">{name}</text>
        <rect x="650" y={y} width="170" height="13" rx="7" fill="#E5E7EB" />
        <rect x="650" y={y} width={Math.min(170, v * 1.7)} height="13" rx="7" fill={color(v)} />
        <text x="840" y={y + 11} fill={color(v)} fontSize="13" fontWeight="900">{v}/100</text>
      </g>;
    })}
  </svg>;
}

function avg(defects, key) {
  const rows = defects.filter((d) => d.body.includes(key));
  return rows.length ? Math.round(rows.reduce((s, d) => s + d.severity, 0) / rows.length) : 35;
}

function Heatmap({ defects }) {
  return <svg viewBox="0 0 960 340" style={{ width: "100%", display: "block" }}>
    <rect x="24" y="24" width="912" height="288" rx="30" fill="#fff" stroke="#CBD5E1" />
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
        <text x={x + 17} y={y + 8} fill="#64748B" fontSize="9" fontWeight="750">{v}/100</text>
      </g>;
    })}
  </svg>;
}

function StrategySchema({ active }) {
  const nodes = [
    ["Défaut", active.defect, C.red],
    ["Geste réel", active.operation, C.blue],
    ["TMS", active.segment, C.amber],
    ["Cause 5M", active.rootCause, C.violet],
    ["Action", active.action, C.emerald],
  ];

  return <svg viewBox="0 0 960 300" style={{ width: "100%", display: "block" }}>
    <defs><marker id="arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#111827" /></marker></defs>
    <rect x="24" y="24" width="912" height="240" rx="30" fill="#fff" stroke="#CBD5E1" />
    {nodes.map(([a, b, c], i) => {
      const x = 44 + i * 180;
      return <g key={a}>
        <rect x={x} y="78" width="148" height="105" rx="22" fill={`${c}16`} stroke={c} strokeWidth="2" />
        <text x={x + 74} y="113" textAnchor="middle" fill="#111827" fontSize="14" fontWeight="950">{a}</text>
        <text x={x + 74} y="140" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="800">{String(b).slice(0, 30)}</text>
        {i < nodes.length - 1 && <path d={`M${x + 148} 130 H${x + 180}`} stroke="#111827" strokeWidth="3" markerEnd="url(#arr)" />}
      </g>;
    })}
  </svg>;
}

function Qrqc({ active }) {
  const rows = [
    ["Sécuriser", "Isoler lot douteux", active.proof, "Qualité", "Immédiat"],
    ["Observer", "Observer geste réel et écart prescrit/réel", "Vidéo/photo terrain", "HSE", "J+1"],
    ["Analyser", active.rootCause, active.model, "Méthodes", "J+3"],
    ["Corriger", active.action, active.proof, active.owner, active.delay],
    ["Contrôler", "Vérifier baisse défaut + inconfort + reprise", "Indicateurs J+7/J+30", "Manager", "J+30"],
  ];

  return <div style={{ overflowX: "auto" }}><table style={table}><thead><tr>{["Phase", "Action", "Preuve", "Responsable", "Délai"].map((h) => <th key={h} style={th}>{h}</th>)}</tr></thead><tbody>{rows.map((r) => <tr key={r[0]}>{r.map((x) => <td key={x} style={td}>{x}</td>)}</tr>)}</tbody></table></div>;
}

export default function QEIUltraGuardMode() {
  const [tab, setTab] = useState("dashboard");
  const [defects] = useState(defectsSeed);
  const [kpis, setKpis] = useState(kpiSeed);
  const [activeId, setActiveId] = useState(defectsSeed[0].id);
  const [domain, setDomain] = useState("Tous");

  const active = defects.find((d) => d.id === activeId) || defects[0];
  const visibleKpis = domain === "Tous" ? kpis : kpis.filter((k) => k.domain === domain);
  const domains = ["Tous", ...Array.from(new Set(kpis.map((k) => k.domain)))];

  const metrics = useMemo(() => {
    const weighted = kpis.reduce((s, k) => s + kpiScore(k) * k.weight, 0);
    const weights = kpis.reduce((s, k) => s + Number(k.weight), 0);
    const maturity = Math.round(weighted / Math.max(weights, 1));
    const globalRisk = Math.round(defects.reduce((s, d) => s + risk(d), 0) / defects.length);
    const criticalKpis = kpis.filter((k) => kpiScore(k) < 55).length;
    const avgRpn = Math.round(defects.reduce((s, d) => s + rpn(d), 0) / defects.length);
    return { maturity, globalRisk, criticalKpis, avgRpn };
  }, [kpis, defects]);

  function updateKpi(id, key, value) {
    setKpis((rows) => rows.map((k) => k.id === id ? { ...k, [key]: value } : k));
  }

  function exportJson() {
    downloadFile("qei-ultra-guard-data.json", JSON.stringify({ kpis, defects, metrics }, null, 2), "application/json;charset=utf-8");
  }

  function exportCsv() {
    const csv = [
      "domain,kpi,current,target,unit,weight,score",
      ...kpis.map((k) => [k.domain, k.name, k.current, k.target, k.unit, k.weight, Math.round(kpiScore(k))].map((x) => `"${String(x).replace(/"/g, '""')}"`).join(",")),
    ].join("\n");
    downloadFile("qei-ultra-guard-kpis.csv", csv, "text/csv;charset=utf-8");
  }

  function openReport() {
    const kpiRows = kpis.map((k) => `<tr><td>${esc(k.domain)}</td><td>${esc(k.name)}</td><td>${k.current}${k.unit}</td><td>${k.target}${k.unit}</td><td>${k.weight}%</td><td>${Math.round(kpiScore(k))}%</td></tr>`).join("");
    const defectRows = defects.map((d) => `<tr><td>${esc(d.nc)}</td><td>${esc(d.defect)}</td><td>${esc(d.station)}</td><td>${rpn(d)}</td><td>${risk(d)}/100</td><td>${esc(d.action)}</td></tr>`).join("");
    const html = `<!doctype html><html><head><meta charset="utf-8"/><title>QEI Ultra Guard Report</title><style>body{font-family:Segoe UI,Arial;color:#111827}h1{font-size:36px}table{width:100%;border-collapse:collapse;font-size:10px}td,th{border:1px solid #CBD5E1;padding:7px;vertical-align:top}th{background:#0F172A;color:white}</style></head><body><h1>QEI Ultra Guard Report</h1><p>Maturité KPI: <b>${metrics.maturity}%</b> · Risque global: <b>${metrics.globalRisk}/100</b> · RPN moyen: <b>${metrics.avgRpn}</b></p><h2>KPIs interactifs</h2><table><thead><tr><th>Domaine</th><th>KPI</th><th>Actuel</th><th>Cible</th><th>Poids</th><th>Score</th></tr></thead><tbody>${kpiRows}</tbody></table><h2>Défauts et actions</h2><table><thead><tr><th>NC</th><th>Défaut</th><th>Poste</th><th>RPN</th><th>Risque</th><th>Action</th></tr></thead><tbody>${defectRows}</tbody></table><script>window.onload=()=>setTimeout(()=>window.print(),300)</script></body></html>`;
    const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  return <main style={{
    minHeight: "100vh",
    padding: 22,
    background: "radial-gradient(circle at 10% 0%, rgba(37,99,235,.10), transparent 30%), radial-gradient(circle at 92% 8%, rgba(5,150,105,.08), transparent 28%), linear-gradient(135deg,#F6F8FC 0%,#EEF3F9 50%,#F8FAFC 100%)",
    fontFamily: "Inter, Segoe UI, system-ui, Arial, sans-serif",
    color: C.ink,
  }}>
    <section style={{ width: "min(1760px,100%)", margin: "0 auto", display: "grid", gap: 16 }}>
      <header style={{
        borderRadius: 34,
        padding: 24,
        background: "linear-gradient(135deg,#0F172A 0%,#1E3A8A 58%,#155E75 100%)",
        color: "#fff",
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr) auto",
        gap: 16,
        alignItems: "center",
        boxShadow: "0 28px 90px rgba(15,23,42,.22)",
      }}>
        <div>
          <p style={{ margin: 0, color: "#A5F3FC", fontSize: 11, fontWeight: 950, letterSpacing: ".16em", textTransform: "uppercase" }}>SBM Tunisie · Qualité · Ergonomie · TMS · KPI Engine</p>
          <h1 style={{ margin: "6px 0 0", fontSize: "clamp(36px,5vw,74px)", lineHeight: .9, letterSpacing: "-.075em" }}>QEI Ultra Guard Mode</h1>
          <p style={{ maxWidth: 1100, color: "#E0F2FE", lineHeight: 1.7, fontWeight: 700 }}>Un seul cockpit : KPIs interactifs, diagnostic, body map, heatmap, 5M, QRQC, CAPA et rapport final. Lisible, rapide, sans doublons.</p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "end" }}>
          <Button dark onClick={exportJson}>JSON</Button>
          <Button dark onClick={exportCsv}>CSV</Button>
          <Button dark onClick={openReport}>PDF</Button>
        </div>
      </header>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 12 }}>
        <Metric label="Maturité KPI" value={`${metrics.maturity}%`} hint="Score pondéré actif" c={C.emerald} />
        <Metric label="Risque QEI" value={`${metrics.globalRisk}/100`} hint="Défauts + TMS" c={C.red} />
        <Metric label="RPN moyen" value={metrics.avgRpn} hint="Criticité moyenne" c={C.amber} />
        <Metric label="KPIs critiques" value={metrics.criticalKpis} hint="Sous 55%" c={C.violet} />
      </section>

      <nav style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {[
          ["dashboard", "Dashboard"],
          ["kpi", "KPI Engine"],
          ["models", "Modèles"],
          ["diagnostic", "Diagnostic"],
          ["capa", "QRQC / CAPA"],
          ["report", "Rapport"],
        ].map(([id, name]) => <Button key={id} active={tab === id} onClick={() => setTab(id)}>{name}</Button>)}
      </nav>

      {tab === "dashboard" && <section style={{ display: "grid", gridTemplateColumns: "340px 1fr", gap: 14 }}>
        <Card>
          <h2 style={h2}>Défauts actifs</h2>
          <div style={{ display: "grid", gap: 8 }}>
            {defects.map((d) => <button key={d.id} onClick={() => setActiveId(d.id)} style={{
              border: `1px solid ${active.id === d.id ? C.blue : C.line}`,
              background: active.id === d.id ? "#EFF6FF" : "#fff",
              borderRadius: 18,
              padding: 12,
              textAlign: "left",
              cursor: "pointer",
            }}>
              <b>{d.defect}</b>
              <span style={{ display: "block", color: C.muted, marginTop: 4 }}>{d.station} · risque {risk(d)}/100</span>
              <Progress value={risk(d)} c={color(risk(d))} />
            </button>)}
          </div>
        </Card>
        <Card tone={color(risk(active))}>
          <Badge c={color(risk(active))}>Diagnostic actif</Badge>
          <h2 style={h2}>{active.defect}</h2>
          <p style={p}><b>Poste :</b> {active.station} · <b>Segment :</b> {active.segment} · <b>RPN :</b> {rpn(active)} · <b>Risque :</b> {risk(active)}/100</p>
          <p style={p}><b>Cause :</b> {active.rootCause}</p>
          <p style={p}><b>Action :</b> {active.action}</p>
          <p style={p}><b>Preuve :</b> {active.proof}</p>
          <StrategySchema active={active} />
        </Card>
      </section>}

      {tab === "kpi" && <section style={{ display: "grid", gap: 14 }}>
        <Card>
          <h2 style={h2}>Filtre domaine KPI</h2>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {domains.map((d) => <Button key={d} active={domain === d} onClick={() => setDomain(d)}>{d}</Button>)}
          </div>
        </Card>
        <section style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 14 }}>
          {visibleKpis.map((k) => <KpiEditor key={k.id} kpi={k} onChange={updateKpi} />)}
        </section>
      </section>}

      {tab === "models" && <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <Card><h2 style={h2}>Body Map TMS</h2><BodyMap defects={defects} /></Card>
        <Card><h2 style={h2}>Heatmap criticité</h2><Heatmap defects={defects} /></Card>
        <Card style={{ gridColumn: "1 / -1" }}><h2 style={h2}>Chaîne logique qualité → ergonomie → action</h2><StrategySchema active={active} /></Card>
      </section>}

      {tab === "diagnostic" && <Card>
        <h2 style={h2}>Table complète défauts · NC · TMS · actions · preuves</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={table}>
            <thead><tr>{["NC","Défaut","Poste","Opération","Fréq.","Gravité","RPN","Risque","Segment","Cause","Action","Preuve"].map((x) => <th key={x} style={th}>{x}</th>)}</tr></thead>
            <tbody>{defects.map((d) => <tr key={d.id} onClick={() => setActiveId(d.id)} style={{ cursor: "pointer", background: d.id === active.id ? "#EFF6FF" : "#fff" }}>
              <td style={td}>{d.nc}</td><td style={td}><b>{d.defect}</b><br/><span style={{ color: C.muted }}>{d.model}</span></td><td style={td}>{d.station}</td><td style={td}>{d.operation}</td><td style={td}>{d.frequency}%</td><td style={td}>{d.severity}/100</td><td style={td}>{rpn(d)}</td><td style={{ ...td, color: color(risk(d)), fontWeight: 900 }}>{risk(d)}/100</td><td style={td}>{d.segment}</td><td style={td}>{d.rootCause}</td><td style={td}>{d.action}</td><td style={td}>{d.proof}</td>
            </tr>)}</tbody>
          </table>
        </div>
      </Card>}

      {tab === "capa" && <section style={{ display: "grid", gap: 14 }}>
        <Card><h2 style={h2}>QRQC terrain structuré</h2><Qrqc active={active} /></Card>
        <Card><h2 style={h2}>Plan CAPA priorisé</h2><section style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 12 }}>
          {[...defects].sort((a,b) => risk(b)-risk(a)).map((d,i) => <Card key={d.id} tone={i===0?C.red:i===1?C.amber:C.emerald} style={{ boxShadow: "none" }}><Badge c={i===0?C.red:i===1?C.amber:C.emerald}>Priorité {i+1}</Badge><h3>{d.action}</h3><p style={p}><b>Cible :</b> {d.defect} · {d.segment}</p><p style={p}><b>Responsable :</b> {d.owner} · <b>Délai :</b> {d.delay}</p><p style={p}><b>Preuve :</b> {d.proof}</p></Card>)}
        </section></Card>
      </section>}

      {tab === "report" && <Card tone={C.emerald}>
        <h2 style={h2}>Rapport final centralisé</h2>
        <p style={p}>Tous les exports sont ici pour éviter les doublons. Le rapport utilise les KPIs interactifs et le diagnostic actif.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Button dark onClick={openReport}>PDF</Button>
          <Button dark onClick={exportCsv}>CSV</Button>
          <Button dark onClick={exportJson}>JSON</Button>
        </div>
      </Card>}
    </section>

    <style jsx>{`
      @media (max-width: 1200px) {
        section[style*="repeat(4"], section[style*="340px"], section[style*="1fr 1fr"], section[style*="repeat(3"], section[style*="repeat(2"] {
          grid-template-columns: 1fr !important;
        }
        header {
          grid-template-columns: 1fr !important;
        }
      }
    `}</style>
  </main>;
}

const h2 = { margin: "8px 0 12px", color: C.ink, fontSize: 25, letterSpacing: "-.04em", fontWeight: 1000 };
const p = { color: C.text, lineHeight: 1.65, fontSize: 14 };
const labelStyle = { display: "grid", gap: 6, color: C.muted, fontSize: 12, fontWeight: 900 };
const input = { width: "100%", border: `1px solid ${C.line}`, borderRadius: 12, padding: "8px 10px", color: C.ink, background: "#fff" };
const table = { width: "100%", borderCollapse: "separate", borderSpacing: 0, minWidth: 1320, fontSize: 12, border: `1px solid ${C.line}`, borderRadius: 16, overflow: "hidden" };
const th = { background: "linear-gradient(135deg,#0F172A,#1D4ED8)", color: "#fff", padding: 11, textAlign: "left", fontWeight: 950 };
const td = { borderBottom: `1px solid ${C.line}`, padding: 11, verticalAlign: "top", color: C.text, wordBreak: "break-word" };