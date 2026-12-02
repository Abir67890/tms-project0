"use client";

import React, { useMemo, useState } from "react";

const C = {
  bg: "#F5F7FB",
  panel: "#FFFFFF",
  panel2: "#F8FAFC",
  ink: "#111827",
  text: "#1F2937",
  muted: "#64748B",
  line: "rgba(15,23,42,.12)",
  navy: "#0F172A",
  blue: "#2563EB",
  cyan: "#0891B2",
  green: "#059669",
  amber: "#F59E0B",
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
    frequency: 28,
    severity: 92,
    detectability: 2,
    segment: "Dos · Épaules · Cou",
    cause: "Flexion du tronc, fatigue visuelle, repérage instable et ajustements répétés.",
    action: "Table réglable, gabarit dimensionnel, double contrôle visuel.",
    proof: "Mesure dimensionnelle + photo poste",
    model: "SIPOC + 5M + PDCA",
    owner: "Qualité + Méthodes",
    delay: "J+7",
  },
  {
    id: "couture",
    nc: "NC-QE-002",
    defect: "Couture irrégulière",
    station: "Assemblage",
    family: "Assemblage",
    frequency: 22,
    severity: 86,
    detectability: 3,
    segment: "Poignet · Doigts · Cou",
    cause: "Fatigue poignet, cadence élevée, guidage tissu instable et manque de micro-pauses.",
    action: "Support avant-bras, rotation courte, standard de guidage tissu.",
    proof: "Vidéo main-poignet + contrôle couture",
    model: "DMAIC + observation geste",
    owner: "Production + HSE",
    delay: "J+14",
  },
  {
    id: "plis",
    nc: "NC-QE-003",
    defect: "Plis mal formés",
    station: "Finition",
    family: "Finition",
    frequency: 18,
    severity: 78,
    detectability: 3,
    segment: "Main · Épaule · Cou",
    cause: "Gestes fins répétitifs, fatigue attentionnelle, repères visuels insuffisants.",
    action: "Standard visuel, formation geste, contrôle court en ligne.",
    proof: "Photo défaut + observation séquence",
    model: "PDCA + standard visuel",
    owner: "Qualité + Formation",
    delay: "J+30",
  },
  {
    id: "salissure",
    nc: "NC-QE-004",
    defect: "Tache / salissure",
    station: "Repassage",
    family: "Repassage",
    frequency: 13,
    severity: 70,
    detectability: 4,
    segment: "Épaules · Dos",
    cause: "Manipulations excessives, chariot encombré, flux propre-sale non séparé.",
    action: "Flux propre-sale, chariot adapté, zone de dépôt contrôlée.",
    proof: "Photo flux + audit 5S",
    model: "5S + 5M",
    owner: "Production",
    delay: "J+10",
  },
  {
    id: "emballage",
    nc: "NC-QE-005",
    defect: "Mauvais emballage",
    station: "Emballage",
    family: "Emballage",
    frequency: 11,
    severity: 66,
    detectability: 3,
    segment: "Dos · Genoux · Épaules",
    cause: "Hauteur table, espace réduit, flexion et organisation poste insuffisante.",
    action: "Réorganisation poste, hauteur adaptée, standard emballage.",
    proof: "Photo poste + check dimension colis",
    model: "Lean 5S",
    owner: "Méthodes + Production",
    delay: "J+15",
  },
  {
    id: "retouche",
    nc: "NC-QE-006",
    defect: "Retouche répétée",
    station: "Tous postes",
    family: "Transversal",
    frequency: 8,
    severity: 95,
    detectability: 4,
    segment: "Fatigue globale",
    cause: "Défaut amont, surcharge, pression cadence et traitement tardif des signaux faibles.",
    action: "QRQC quotidien, DMAIC transversal, standardisation des preuves.",
    proof: "Historique retouches + QRQC",
    model: "QRQC + DMAIC",
    owner: "Manager ligne + Qualité",
    delay: "J+30",
  },
];

const KPI_DOMAINS = [
  {
    id: "quality",
    title: "Qualité produit",
    goal: "Réduire défauts, retouches, non-conformités et variabilité produit.",
    kpis: [
      { id: "defectRate", name: "Taux de défauts", unit: "%", current: 18, target: 8, weight: 18, lowerIsBetter: true },
      { id: "reworkRate", name: "Taux de retouche", unit: "%", current: 14, target: 5, weight: 16, lowerIsBetter: true },
      { id: "firstPass", name: "First Pass Yield", unit: "%", current: 78, target: 93, weight: 20, lowerIsBetter: false },
      { id: "proofCoverage", name: "Preuves terrain", unit: "%", current: 42, target: 90, weight: 14, lowerIsBetter: false },
    ],
  },
  {
    id: "ergonomics",
    title: "Ergonomie & TMS",
    goal: "Réduire exposition biomécanique, fatigue et écarts prescrit/réel.",
    kpis: [
      { id: "rula", name: "Score RULA moyen", unit: "/7", current: 6, target: 3, weight: 20, lowerIsBetter: true },
      { id: "reba", name: "Score REBA moyen", unit: "/15", current: 9, target: 5, weight: 18, lowerIsBetter: true },
      { id: "microBreaks", name: "Micro-pauses conformes", unit: "%", current: 35, target: 80, weight: 14, lowerIsBetter: false },
      { id: "fatigue", name: "Indice fatigue fin poste", unit: "/100", current: 74, target: 38, weight: 18, lowerIsBetter: true },
    ],
  },
  {
    id: "performance",
    title: "Performance opérationnelle",
    goal: "Stabiliser cadence, cycle, flux et productivité sans dégrader la santé.",
    kpis: [
      { id: "cycleDelta", name: "Écart cycle prescrit/réel", unit: "%", current: 22, target: 8, weight: 18, lowerIsBetter: true },
      { id: "throughput", name: "Débit conforme", unit: "%", current: 72, target: 90, weight: 16, lowerIsBetter: false },
      { id: "qrqcClosure", name: "Clôture QRQC à délai", unit: "%", current: 48, target: 85, weight: 18, lowerIsBetter: false },
      { id: "actionMaturity", name: "Maturité actions CAPA", unit: "%", current: 44, target: 88, weight: 16, lowerIsBetter: false },
    ],
  },
  {
    id: "strategy",
    title: "KPIs stratégiques",
    goal: "Relier qualité/ergonomie à satisfaction client, croissance, résilience et transformation digitale.",
    kpis: [
      { id: "nps", name: "NPS / satisfaction client", unit: "/100", current: 58, target: 82, weight: 14, lowerIsBetter: false },
      { id: "agility", name: "Agilité organisationnelle", unit: "%", current: 55, target: 85, weight: 16, lowerIsBetter: false },
      { id: "digitalAdoption", name: "Adoption digitale preuves", unit: "%", current: 38, target: 90, weight: 14, lowerIsBetter: false },
      { id: "resilience", name: "Résilience flux qualité", unit: "%", current: 62, target: 88, weight: 16, lowerIsBetter: false },
    ],
  },
];

function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(v) || 0));
}

function rpn(row) {
  return Math.round((clamp(row.frequency) * clamp(row.severity) * clamp(row.detectability, 0, 10)) / 100);
}

function defectRisk(row) {
  return Math.round(row.severity * 0.45 + row.frequency * 1.1 + rpn(row) * 0.25);
}

function kpiScore(kpi) {
  const current = Number(kpi.current);
  const target = Number(kpi.target);
  if (target === 0) return 0;

  if (kpi.lowerIsBetter) {
    return clamp((target / Math.max(current, 0.1)) * 100);
  }

  return clamp((current / target) * 100);
}

function gap(kpi) {
  return Math.round(Number(kpi.current) - Number(kpi.target));
}

function status(score) {
  if (score >= 90) return ["Excellent", C.green];
  if (score >= 75) return ["Stable", C.blue];
  if (score >= 55) return ["À surveiller", C.amber];
  return ["Critique", C.red];
}

function riskColor(v) {
  if (v >= 85) return C.red;
  if (v >= 70) return C.amber;
  if (v >= 55) return C.blue;
  return C.green;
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

function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  }[c]));
}

function Card({ children, tone = "blue", style }) {
  const color = tone === "red" ? C.red : tone === "green" ? C.green : tone === "amber" ? C.amber : tone === "violet" ? C.violet : C.blue;
  return (
    <section
      style={{
        background: C.panel,
        border: `1px solid ${C.line}`,
        borderTop: `5px solid ${color}`,
        borderRadius: 26,
        boxShadow: "0 18px 44px rgba(15,23,42,.08)",
        padding: 18,
        color: C.ink,
        ...style,
      }}
    >
      {children}
    </section>
  );
}

function Button({ children, active, onClick, tone = "default" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        minHeight: 42,
        padding: "0 15px",
        borderRadius: 999,
        border: active ? "1px solid transparent" : `1px solid ${C.line}`,
        background: active
          ? `linear-gradient(135deg, ${C.navy}, ${C.blue})`
          : tone === "dark"
            ? C.navy
            : "#FFFFFF",
        color: active || tone === "dark" ? "#FFFFFF" : C.ink,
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
    <span
      style={{
        display: "inline-flex",
        padding: "6px 10px",
        borderRadius: 999,
        background: `${color}18`,
        color,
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

function Progress({ value, color }) {
  return (
    <div style={{ height: 10, borderRadius: 999, background: "#E5E7EB", overflow: "hidden" }}>
      <div style={{ width: `${clamp(value)}%`, height: "100%", background: color || riskColor(value), borderRadius: 999 }} />
    </div>
  );
}

function KpiCard({ kpi, onChange }) {
  const score = Math.round(kpiScore(kpi));
  const [label, color] = status(score);
  return (
    <Card tone={score < 55 ? "red" : score < 75 ? "amber" : "green"}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "start" }}>
        <div>
          <Badge color={color}>{label}</Badge>
          <h3 style={{ margin: "10px 0 4px", color: C.ink, fontSize: 18 }}>{kpi.name}</h3>
          <p style={{ margin: 0, color: C.muted, fontSize: 12 }}>
            Actuel {kpi.current}{kpi.unit} · Cible {kpi.target}{kpi.unit} · Poids {kpi.weight}%
          </p>
        </div>
        <strong style={{ fontSize: 30, color }}>{score}%</strong>
      </div>

      <div style={{ marginTop: 14, display: "grid", gap: 10 }}>
        <Progress value={score} color={color} />

        <label style={fieldLabel}>
          Valeur actuelle
          <input
            type="range"
            min="0"
            max={kpi.unit === "/7" ? 7 : kpi.unit === "/15" ? 15 : 100}
            value={kpi.current}
            onChange={(e) => onChange(kpi.id, "current", Number(e.target.value))}
            style={{ width: "100%" }}
          />
        </label>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <label style={fieldLabel}>
            Cible
            <input type="number" value={kpi.target} onChange={(e) => onChange(kpi.id, "target", Number(e.target.value))} style={inputStyle} />
          </label>
          <label style={fieldLabel}>
            Poids
            <input type="number" value={kpi.weight} onChange={(e) => onChange(kpi.id, "weight", Number(e.target.value))} style={inputStyle} />
          </label>
        </div>

        <p style={{ margin: 0, color: C.text, fontSize: 13, lineHeight: 1.5 }}>
          Écart : <b style={{ color: Math.abs(gap(kpi)) > 15 ? C.red : C.green }}>{gap(kpi)}{kpi.unit}</b>.
          {kpi.lowerIsBetter ? " Plus la valeur baisse, plus le KPI s’améliore." : " Plus la valeur augmente, plus le KPI s’améliore."}
        </p>
      </div>
    </Card>
  );
}

function StrategyMap({ domain, activeDefect }) {
  const nodes = [
    ["Qualité", "Défauts / NC", C.blue],
    ["Ergonomie", "Gestes réels / TMS", C.green],
    ["Performance", "Cycle / retouche / ROI", C.amber],
    ["Stratégie", domain.title, C.violet],
    ["Décision", activeDefect.action, C.red],
  ];

  return (
    <svg viewBox="0 0 940 280" style={{ width: "100%", display: "block" }}>
      <defs>
        <marker id="arrowStrategy" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0 0 L8 4 L0 8 Z" fill="#111827" />
        </marker>
      </defs>
      <rect x="24" y="24" width="892" height="232" rx="28" fill="#FFFFFF" stroke="#CBD5E1" />
      {nodes.map(([title, sub, color], i) => {
        const x = 48 + i * 176;
        return (
          <g key={title}>
            <rect x={x} y="78" width="140" height="92" rx="20" fill={`${color}16`} stroke={color} strokeWidth="2" />
            <text x={x + 70} y="112" textAnchor="middle" fill="#111827" fontSize="15" fontWeight="950">{title}</text>
            <text x={x + 70} y="138" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="800">{String(sub).slice(0, 28)}</text>
            {i < nodes.length - 1 && <path d={`M${x + 140} 124 H${x + 176}`} stroke="#111827" strokeWidth="3" markerEnd="url(#arrowStrategy)" />}
          </g>
        );
      })}
      <text x="470" y="220" textAnchor="middle" fill="#64748B" fontSize="12" fontWeight="800">
        Lecture : chaque défaut qualité devient un signal santé-performance-stratégie avec action vérifiable.
      </text>
    </svg>
  );
}

function KpiTree({ domains }) {
  return (
    <svg viewBox="0 0 940 340" style={{ width: "100%", display: "block" }}>
      <rect x="24" y="24" width="892" height="292" rx="28" fill="#FFFFFF" stroke="#CBD5E1" />
      <circle cx="470" cy="80" r="42" fill="#DBEAFE" stroke={C.blue} strokeWidth="3" />
      <text x="470" y="77" textAnchor="middle" fill="#111827" fontSize="13" fontWeight="950">QEI</text>
      <text x="470" y="95" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="800">Cockpit</text>

      {domains.map((d, i) => {
        const angle = Math.PI + (i * Math.PI) / (domains.length - 1);
        const x = 470 + Math.cos(angle) * 340;
        const y = 240 + Math.sin(angle) * 115;
        const color = [C.blue, C.green, C.amber, C.violet][i % 4];
        return (
          <g key={d.id}>
            <line x1="470" y1="122" x2={x} y2={y - 36} stroke="#94A3B8" strokeWidth="2" />
            <rect x={x - 90} y={y - 36} width="180" height="72" rx="18" fill={`${color}16`} stroke={color} />
            <text x={x} y={y - 8} textAnchor="middle" fill="#111827" fontSize="12" fontWeight="950">{d.title}</text>
            <text x={x} y={y + 13} textAnchor="middle" fill="#64748B" fontSize="10" fontWeight="800">{d.kpis.length} KPIs interactifs</text>
          </g>
        );
      })}
    </svg>
  );
}

function RiskHeatmap({ defects }) {
  return (
    <svg viewBox="0 0 940 320" style={{ width: "100%", display: "block" }}>
      <rect x="24" y="24" width="892" height="260" rx="28" fill="#FFFFFF" stroke="#CBD5E1" />
      <rect x="92" y="62" width="700" height="178" rx="22" fill="#F8FAFC" stroke="#CBD5E1" />
      <text x="96" y="272" fill="#111827" fontSize="12" fontWeight="900">Fréquence faible</text>
      <text x="650" y="272" fill="#111827" fontSize="12" fontWeight="900">Fréquence forte</text>
      <text x="52" y="120" fill="#111827" fontSize="12" fontWeight="900" transform="rotate(-90 52 120)">Gravité élevée</text>

      {defects.map((d) => {
        const x = 92 + d.frequency * 7;
        const y = 240 - d.severity * 1.78;
        const risk = defectRisk(d);
        return (
          <g key={d.id}>
            <circle cx={x} cy={y} r="12" fill={riskColor(risk)} stroke="#FFFFFF" strokeWidth="3" />
            <text x={x + 16} y={y - 6} fill="#111827" fontSize="10" fontWeight="850">{d.defect}</text>
            <text x={x + 16} y={y + 8} fill="#64748B" fontSize="9" fontWeight="750">{risk}/100</text>
          </g>
        );
      })}
    </svg>
  );
}

function BodyMap({ defects }) {
  const segments = [
    ["Cou", "Cou"],
    ["Épaules", "Épaules"],
    ["Dos", "Dos"],
    ["Poignet / main", "Poignet"],
    ["Genoux", "Genoux"],
    ["Fatigue", "Fatigue"],
  ].map(([label, token]) => {
    const related = defects.filter((d) => d.segment.toLowerCase().includes(token.toLowerCase()));
    const value = related.length ? Math.round(related.reduce((s, d) => s + d.severity, 0) / related.length) : 35;
    return [label, value];
  });

  return (
    <svg viewBox="0 0 940 340" style={{ width: "100%", display: "block" }}>
      <rect x="24" y="24" width="892" height="292" rx="28" fill="#FFFFFF" stroke="#CBD5E1" />
      <circle cx="190" cy="82" r="28" fill="#CBD5E1" stroke="#111827" strokeWidth="2" />
      <path d="M162 122 C146 158 148 220 166 258 H214 C232 220 234 158 218 122 Z" fill="#BFDBFE" stroke="#111827" strokeWidth="2" />
      <path d="M162 136 C118 158 96 195 82 265" stroke="#CBD5E1" strokeWidth="16" strokeLinecap="round" />
      <path d="M218 136 C262 158 284 195 298 265" stroke="#CBD5E1" strokeWidth="16" strokeLinecap="round" />
      <ellipse cx="190" cy="166" rx="64" ry="54" fill={riskColor(segments[2][1])} opacity=".28" />
      <ellipse cx="142" cy="142" rx="42" ry="30" fill={riskColor(segments[1][1])} opacity=".32" />
      <ellipse cx="238" cy="142" rx="42" ry="30" fill={riskColor(segments[1][1])} opacity=".32" />
      <ellipse cx="82" cy="265" rx="24" ry="18" fill={riskColor(segments[3][1])} opacity=".38" />
      <ellipse cx="298" cy="265" rx="24" ry="18" fill={riskColor(segments[3][1])} opacity=".38" />

      {segments.map(([label, value], i) => {
        const y = 72 + i * 36;
        return (
          <g key={label}>
            <text x="430" y={y + 10} fill="#111827" fontSize="12" fontWeight="900">{label}</text>
            <rect x="570" y={y} width="190" height="12" rx="6" fill="#E5E7EB" />
            <rect x="570" y={y} width={Math.min(190, value * 1.9)} height="12" rx="6" fill={riskColor(value)} />
            <text x="780" y={y + 10} fill={riskColor(value)} fontSize="12" fontWeight="900">{value}/100</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function QualityErgonomicsUnifiedStrategicCockpit() {
  const [mode, setMode] = useState("executive");
  const [activeDefectId, setActiveDefectId] = useState(DEFECTS[0].id);
  const [activeDomainId, setActiveDomainId] = useState(KPI_DOMAINS[0].id);
  const [domains, setDomains] = useState(KPI_DOMAINS);

  const activeDefect = DEFECTS.find((d) => d.id === activeDefectId) || DEFECTS[0];
  const activeDomain = domains.find((d) => d.id === activeDomainId) || domains[0];

  const flatKpis = useMemo(() => domains.flatMap((d) => d.kpis.map((k) => ({ ...k, domain: d.title }))), [domains]);

  const metrics = useMemo(() => {
    const weighted = flatKpis.reduce((s, k) => s + kpiScore(k) * k.weight, 0);
    const weights = flatKpis.reduce((s, k) => s + Number(k.weight || 0), 0);
    const maturity = Math.round(weighted / Math.max(weights, 1));
    const risk = Math.round(DEFECTS.reduce((s, d) => s + defectRisk(d), 0) / DEFECTS.length);
    const rpnAvg = Math.round(DEFECTS.reduce((s, d) => s + rpn(d), 0) / DEFECTS.length);
    const criticalKpis = flatKpis.filter((k) => kpiScore(k) < 55).length;
    return { maturity, risk, rpnAvg, criticalKpis, totalKpis: flatKpis.length };
  }, [flatKpis]);

  function updateKpi(kpiId, key, value) {
    setDomains((current) =>
      current.map((domain) => ({
        ...domain,
        kpis: domain.kpis.map((kpi) => (kpi.id === kpiId ? { ...kpi, [key]: value } : kpi)),
      }))
    );
  }

  function exportJson() {
    downloadFile("qei-interactive-kpi-engine.json", JSON.stringify({ domains, defects: DEFECTS, metrics }, null, 2), "application/json;charset=utf-8");
  }

  function exportCsv() {
    const headers = ["domain", "kpi", "current", "target", "unit", "weight", "score"];
    const csv = [
      headers.join(","),
      ...flatKpis.map((k) =>
        [k.domain, k.name, k.current, k.target, k.unit, k.weight, Math.round(kpiScore(k))]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(",")
      ),
    ].join("\n");
    downloadFile("qei-interactive-kpi-engine.csv", csv, "text/csv;charset=utf-8");
  }

  function openReport() {
    const rows = flatKpis.map((k) => `<tr><td>${esc(k.domain)}</td><td>${esc(k.name)}</td><td>${k.current}${k.unit}</td><td>${k.target}${k.unit}</td><td>${k.weight}%</td><td>${Math.round(kpiScore(k))}%</td></tr>`).join("");
    const html = `<!doctype html><html><head><meta charset="utf-8"/><title>QEI KPI Report</title><style>body{font-family:Segoe UI,Arial,sans-serif;color:#111827}table{width:100%;border-collapse:collapse;font-size:10px}td,th{border:1px solid #CBD5E1;padding:7px}th{background:#0F172A;color:white}h1{font-size:34px}</style></head><body><h1>QEI Interactive KPI Report</h1><p>Maturité KPI: <b>${metrics.maturity}%</b> · Risque QEI: <b>${metrics.risk}/100</b> · RPN moyen: <b>${metrics.rpnAvg}</b></p><h2>KPIs interactifs</h2><table><thead><tr><th>Domaine</th><th>KPI</th><th>Actuel</th><th>Cible</th><th>Poids</th><th>Score</th></tr></thead><tbody>${rows}</tbody></table><h2>Diagnostic actif</h2><p>${esc(activeDefect.defect)} · ${esc(activeDefect.station)} · ${esc(activeDefect.action)}</p><script>window.onload=()=>setTimeout(()=>window.print(),300)</script></body></html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "radial-gradient(circle at 10% 0%, rgba(37,99,235,.10), transparent 30%), radial-gradient(circle at 92% 8%, rgba(5,150,105,.08), transparent 28%), linear-gradient(135deg, #F5F7FB 0%, #EEF3F8 48%, #F8FAFC 100%)",
        color: C.ink,
        fontFamily: "Inter, Segoe UI, system-ui, Arial, sans-serif",
        padding: 22,
      }}
    >
      <section style={{ width: "min(1740px, 100%)", margin: "0 auto", display: "grid", gap: 16 }}>
        <header
          style={{
            borderRadius: 34,
            padding: 24,
            background: "linear-gradient(135deg, #0F172A 0%, #1E3A8A 58%, #155E75 100%)",
            color: "#fff",
            boxShadow: "0 28px 90px rgba(15,23,42,.22)",
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) auto",
            gap: 16,
            alignItems: "center",
          }}
        >
          <div>
            <p style={{ margin: 0, color: "#A5F3FC", fontSize: 11, letterSpacing: ".16em", textTransform: "uppercase", fontWeight: 950 }}>
              SBM Tunisie · Quality Ergonomics Intelligence · KPI Engine
            </p>
            <h1 style={{ margin: "6px 0 0", fontSize: "clamp(34px, 5vw, 70px)", lineHeight: .92, letterSpacing: "-.07em" }}>
              Interactive KPI Cockpit
            </h1>
            <p style={{ maxWidth: 1080, margin: "12px 0 0", color: "#E0F2FE", lineHeight: 1.7, fontWeight: 700 }}>
              Un cockpit fonctionnel : KPIs modifiables, scores dynamiques, schémas modernes, diagnostic QEI,
              actions CAPA et rapport final.
            </p>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "end" }}>
            <Button tone="dark" onClick={exportJson}>JSON</Button>
            <Button tone="dark" onClick={exportCsv}>CSV</Button>
            <Button tone="dark" onClick={openReport}>Rapport PDF</Button>
          </div>
        </header>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 12 }}>
          <Card tone="blue"><Metric label="Maturité KPI" value={`${metrics.maturity}%`} hint="Score pondéré des KPIs interactifs" /></Card>
          <Card tone="red"><Metric label="Risque QEI" value={`${metrics.risk}/100`} hint="Défauts qualité + charge TMS" /></Card>
          <Card tone="amber"><Metric label="RPN moyen" value={metrics.rpnAvg} hint="Fréquence × gravité × détectabilité" /></Card>
          <Card tone="violet"><Metric label="KPIs critiques" value={metrics.criticalKpis} hint="KPIs sous 55%" /></Card>
          <Card tone="green"><Metric label="KPIs actifs" value={metrics.totalKpis} hint="Modifiables et exportables" /></Card>
        </section>

        <nav style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {[
            ["executive", "Executive"],
            ["kpi", "KPI Engine"],
            ["schemas", "Schémas"],
            ["diagnosis", "Diagnostic"],
            ["actions", "CAPA"],
            ["report", "Rapport"],
          ].map(([id, label]) => (
            <Button key={id} active={mode === id} onClick={() => setMode(id)}>{label}</Button>
          ))}
        </nav>

        {mode === "executive" && (
          <section style={{ display: "grid", gridTemplateColumns: "340px 1fr", gap: 14 }}>
            <Card>
              <h2 style={h2}>Domaines KPI</h2>
              <p style={p}>Choisir un domaine met à jour les KPIs, les schémas et le rapport.</p>
              <div style={{ display: "grid", gap: 8 }}>
                {domains.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setActiveDomainId(d.id)}
                    style={{
                      border: `1px solid ${activeDomain.id === d.id ? C.blue : C.line}`,
                      background: activeDomain.id === d.id ? "#EFF6FF" : "#FFFFFF",
                      borderRadius: 18,
                      padding: 12,
                      textAlign: "left",
                      cursor: "pointer",
                    }}
                  >
                    <b>{d.title}</b>
                    <span style={{ display: "block", color: C.muted, marginTop: 4 }}>{d.goal}</span>
                  </button>
                ))}
              </div>
            </Card>

            <Card tone="blue">
              <Badge color={C.blue}>Domaine actif</Badge>
              <h2 style={h2}>{activeDomain.title}</h2>
              <p style={p}>{activeDomain.goal}</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: 10, marginTop: 12 }}>
                {activeDomain.kpis.map((kpi) => {
                  const score = Math.round(kpiScore(kpi));
                  const [label, color] = status(score);
                  return (
                    <div key={kpi.id} style={{ border: `1px solid ${C.line}`, borderRadius: 18, padding: 12, background: "#F8FAFC" }}>
                      <Badge color={color}>{label}</Badge>
                      <h3 style={{ margin: "10px 0 4px", fontSize: 15 }}>{kpi.name}</h3>
                      <strong style={{ fontSize: 26, color }}>{score}%</strong>
                      <Progress value={score} color={color} />
                    </div>
                  );
                })}
              </div>
            </Card>
          </section>
        )}

        {mode === "kpi" && (
          <section style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 14 }}>
            {activeDomain.kpis.map((kpi) => (
              <KpiCard key={kpi.id} kpi={kpi} onChange={updateKpi} />
            ))}
          </section>
        )}

        {mode === "schemas" && (
          <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Card><h2 style={h2}>Strategy Map</h2><StrategyMap domain={activeDomain} activeDefect={activeDefect} /></Card>
            <Card><h2 style={h2}>KPI Tree</h2><KpiTree domains={domains} /></Card>
            <Card><h2 style={h2}>Risk Heatmap</h2><RiskHeatmap defects={DEFECTS} /></Card>
            <Card><h2 style={h2}>Body Map</h2><BodyMap defects={DEFECTS} /></Card>
          </section>
        )}

        {mode === "diagnosis" && (
          <section style={{ display: "grid", gridTemplateColumns: "340px 1fr", gap: 14 }}>
            <Card>
              <h2 style={h2}>Défauts actifs</h2>
              <div style={{ display: "grid", gap: 8 }}>
                {DEFECTS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setActiveDefectId(d.id)}
                    style={{
                      border: `1px solid ${activeDefect.id === d.id ? C.blue : C.line}`,
                      background: activeDefect.id === d.id ? "#EFF6FF" : "#FFFFFF",
                      borderRadius: 18,
                      padding: 12,
                      textAlign: "left",
                      cursor: "pointer",
                    }}
                  >
                    <b>{d.defect}</b>
                    <span style={{ display: "block", color: C.muted, marginTop: 4 }}>{d.station} · {d.family}</span>
                  </button>
                ))}
              </div>
            </Card>

            <Card tone="red">
              <Badge color={riskColor(defectRisk(activeDefect))}>Diagnostic actif</Badge>
              <h2 style={h2}>{activeDefect.defect}</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
                <Mini label="Poste" value={activeDefect.station} />
                <Mini label="RPN" value={rpn(activeDefect)} />
                <Mini label="Risque" value={`${defectRisk(activeDefect)}/100`} />
                <Mini label="Segment" value={activeDefect.segment} />
              </div>
              <p style={p}><b>Cause :</b> {activeDefect.cause}</p>
              <p style={p}><b>Action :</b> {activeDefect.action}</p>
              <p style={p}><b>Preuve :</b> {activeDefect.proof}</p>
            </Card>
          </section>
        )}

        {mode === "actions" && (
          <Card tone="green">
            <h2 style={h2}>Plan CAPA priorisé</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: 12 }}>
              {[...DEFECTS].sort((a, b) => defectRisk(b) - defectRisk(a)).map((d, i) => (
                <Card key={d.id} tone={i === 0 ? "red" : i === 1 ? "amber" : "green"} style={{ boxShadow: "none" }}>
                  <Badge color={i === 0 ? C.red : i === 1 ? C.amber : C.green}>Priorité {i + 1}</Badge>
                  <h3 style={{ margin: "10px 0 6px" }}>{d.action}</h3>
                  <p style={p}><b>Cible :</b> {d.defect} · {d.segment}</p>
                  <p style={p}><b>Responsable :</b> {d.owner} · <b>Délai :</b> {d.delay}</p>
                  <p style={p}><b>Preuve :</b> {d.proof}</p>
                </Card>
              ))}
            </div>
          </Card>
        )}

        {mode === "report" && (
          <Card tone="green">
            <h2 style={h2}>Rapport final</h2>
            <p style={p}>Exports centralisés, calculés à partir des KPIs modifiés et du diagnostic actif.</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button tone="dark" onClick={openReport}>PDF</Button>
              <Button tone="dark" onClick={exportCsv}>CSV</Button>
              <Button tone="dark" onClick={exportJson}>JSON</Button>
            </div>
          </Card>
        )}
      </section>
    </main>
  );
}

function Metric({ label, value, hint }) {
  return (
    <>
      <div style={{ fontSize: 10, color: C.muted, fontWeight: 950, letterSpacing: ".12em", textTransform: "uppercase" }}>{label}</div>
      <div style={{ marginTop: 8, fontSize: 34, fontWeight: 1000, color: C.ink }}>{value}</div>
      <p style={{ margin: "8px 0 0", color: C.text, fontSize: 13, lineHeight: 1.5 }}>{hint}</p>
    </>
  );
}

function Mini({ label, value }) {
  return (
    <div style={{ border: `1px solid ${C.line}`, background: "#F8FAFC", borderRadius: 16, padding: 12 }}>
      <div style={{ color: C.muted, fontSize: 10, fontWeight: 900, textTransform: "uppercase" }}>{label}</div>
      <div style={{ marginTop: 4, fontWeight: 1000, color: C.ink }}>{value}</div>
    </div>
  );
}

const h2 = { margin: "8px 0 12px", color: C.ink, fontSize: 25, letterSpacing: "-.04em", fontWeight: 1000 };
const p = { color: C.text, lineHeight: 1.65, fontSize: 14 };
const fieldLabel = { color: C.muted, fontSize: 12, fontWeight: 900, display: "grid", gap: 6 };
const inputStyle = { width: "100%", border: `1px solid ${C.line}`, borderRadius: 12, padding: "8px 10px", color: C.ink, background: "#FFFFFF" };