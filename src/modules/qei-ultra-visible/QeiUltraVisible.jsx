"use client";

import React, { useMemo, useState } from "react";

const C = {
  ink: "#0b1120",
  muted: "#64748b",
  line: "#d7dee9",
  navy: "#020617",
  blue: "#2563eb",
  cyan: "#06b6d4",
  green: "#16a34a",
  amber: "#f59e0b",
  red: "#dc2626",
  violet: "#7c3aed",
};

const INITIAL_ROWS = [
  {
    id: "dimension",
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
    owner: "Qualité + Méthodes + HSE",
    deadline: "J+7",
    targetReduction: 30,
  },
  {
    id: "couture",
    defect: "Couture irrégulière",
    station: "Assemblage",
    family: "Assemblage",
    frequency: 22,
    severity: 86,
    detectability: 3,
    segment: "Poignet · Doigts · Cou",
    cause: "Fatigue poignet, cadence élevée, guidage tissu instable et manque de micro-pauses.",
    action: "Support avant-bras, rotation courte, standard de guidage tissu.",
    proof: "Photo posture + retour opérateur",
    owner: "Production + HSE",
    deadline: "J+14",
    targetReduction: 26,
  },
  {
    id: "plis",
    defect: "Plis mal formés",
    station: "Finition",
    family: "Finition",
    frequency: 18,
    severity: 78,
    detectability: 3,
    segment: "Main · Épaule · Cou",
    cause: "Gestes fins répétitifs, fatigue attentionnelle, repères visuels insuffisants.",
    action: "Standard visuel, formation geste, contrôle court en ligne.",
    proof: "Photo standard + grille contrôle",
    owner: "Qualité + Formation",
    deadline: "J+30",
    targetReduction: 22,
  },
  {
    id: "salissure",
    defect: "Tache / salissure",
    station: "Repassage",
    family: "Repassage",
    frequency: 13,
    severity: 70,
    detectability: 4,
    segment: "Épaules · Dos",
    cause: "Manipulations excessives, chariot encombré, flux propre-sale non séparé.",
    action: "Flux propre-sale, chariot adapté, zone de dépôt contrôlée.",
    proof: "Plan flux + photo zone",
    owner: "Production",
    deadline: "J+10",
    targetReduction: 18,
  },
  {
    id: "retouche",
    defect: "Retouche répétée",
    station: "Tous postes",
    family: "Transversal",
    frequency: 8,
    severity: 95,
    detectability: 4,
    segment: "Fatigue globale",
    cause: "Défaut amont, surcharge, pression cadence et traitement tardif des signaux faibles.",
    action: "QRQC quotidien, DMAIC transversal, standardisation des preuves.",
    proof: "Fiche QRQC + indicateurs J+30",
    owner: "Manager ligne + Qualité",
    deadline: "J+30",
    targetReduction: 35,
  },
];

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(value) || 0));
}

function rpn(row) {
  return Math.round((clamp(row.frequency) * clamp(row.severity) * clamp(row.detectability, 0, 10)) / 100);
}

function riskColor(value) {
  if (value >= 85) return C.red;
  if (value >= 70) return C.amber;
  if (value >= 55) return C.blue;
  return C.green;
}

function riskLabel(value) {
  if (value >= 85) return "Critique";
  if (value >= 70) return "Élevé";
  if (value >= 55) return "Modéré";
  return "Maîtrisé";
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function Button({ children, tone = "blue", onClick }) {
  const map = {
    blue: ["#2563eb", "#0f766e"],
    green: ["#16a34a", "#0f766e"],
    violet: ["#7c3aed", "#2563eb"],
    dark: ["#020617", "#111827"],
    light: ["#ffffff", "#ffffff"],
  };
  const [a, b] = map[tone] || map.blue;

  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        minHeight: 40,
        padding: "0 14px",
        borderRadius: 999,
        border: tone === "light" ? "1px solid rgba(15,23,42,.12)" : "1px solid transparent",
        background: tone === "light" ? "#fff" : `linear-gradient(135deg, ${a}, ${b})`,
        color: tone === "light" ? C.ink : "#fff",
        fontWeight: 950,
        fontSize: 13,
        cursor: "pointer",
        boxShadow: "0 12px 28px rgba(15,23,42,.10)",
      }}
    >
      {children}
    </button>
  );
}

function Card({ children, tone = "default", style }) {
  const color =
    tone === "danger" ? C.red :
    tone === "blue" ? C.blue :
    tone === "green" ? C.green :
    "rgba(15,23,42,.12)";

  return (
    <section
      style={{
        border: `1px solid ${color}`,
        borderLeft: tone === "default" ? `1px solid ${color}` : `7px solid ${color}`,
        borderRadius: 28,
        padding: 18,
        background:
          tone === "danger"
            ? "linear-gradient(180deg,#fff,#fef2f2)"
            : tone === "blue"
              ? "linear-gradient(180deg,#fff,#eff6ff)"
              : tone === "green"
                ? "linear-gradient(180deg,#fff,#f0fdf4)"
                : "rgba(255,255,255,.88)",
        boxShadow: "0 22px 70px rgba(15,23,42,.10)",
        ...style,
      }}
    >
      {children}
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
      <div style={{ marginTop: 8, fontSize: 34, lineHeight: 1, letterSpacing: "-.06em", fontWeight: 1000, color }}>
        {value}
      </div>
      <p style={{ margin: "8px 0 0", color: C.muted, fontSize: 12.5, lineHeight: 1.5 }}>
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
    <span
      style={{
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
      }}
    >
      {children}
    </span>
  );
}

function Bar({ value, max = 100, color }) {
  const pct = Math.max(0, Math.min(100, (Number(value) || 0) / max * 100));
  return (
    <div style={{ height: 10, borderRadius: 999, background: "#e2e8f0", overflow: "hidden", border: "1px solid #cbd5e1" }}>
      <div style={{ width: `${pct}%`, height: "100%", borderRadius: 999, background: color || riskColor(pct) }} />
    </div>
  );
}

function Matrix({ rows, top }) {
  return (
    <svg viewBox="0 0 760 270" style={{ width: "100%", height: "auto", display: "block" }}>
      <defs>
        <linearGradient id="critUltraForced" x1="0" x2="1">
          <stop offset="0%" stopColor="#dcfce7" />
          <stop offset="50%" stopColor="#fef3c7" />
          <stop offset="100%" stopColor="#fee2e2" />
        </linearGradient>
      </defs>
      <rect x="70" y="28" width="600" height="180" rx="24" fill="url(#critUltraForced)" stroke="#475569" strokeWidth="2" />
      <line x1="70" y1="208" x2="670" y2="208" stroke="#020617" strokeWidth="3" />
      <line x1="70" y1="208" x2="70" y2="28" stroke="#020617" strokeWidth="3" />
      <text x="75" y="238" fill="#020617" fontSize="12" fontWeight="900">Fréquence faible</text>
      <text x="550" y="238" fill="#020617" fontSize="12" fontWeight="900">Fréquence forte</text>
      <text x="28" y="75" fill="#020617" fontSize="12" fontWeight="900" transform="rotate(-90 28 75)">Gravité élevée</text>

      {rows.map((row) => {
        const x = 70 + clamp(row.frequency) * 6;
        const y = 208 - clamp(row.severity) * 1.8;
        const critical = row.id === top.id;
        return (
          <g key={row.id}>
            <circle cx={x} cy={y} r={critical ? 14 : 9} fill={critical ? C.red : C.blue} stroke="#fff" strokeWidth="3" />
            <text x={x + 15} y={y - 7} fill="#020617" fontSize="9" fontWeight="850">
              {row.defect.slice(0, 28)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function BodyMap({ rows }) {
  const segments = [
    ["Cou", "Cou"],
    ["Épaules", "Épaules"],
    ["Dos", "Dos"],
    ["Poignet · main", "Poignet"],
    ["Genoux", "Genoux"],
    ["Fatigue globale", "Fatigue"],
  ].map(([label, token]) => {
    const related = rows.filter((row) => row.segment.toLowerCase().includes(token.toLowerCase()));
    const value = related.length
      ? Math.round(related.reduce((sum, row) => sum + clamp(row.severity), 0) / related.length)
      : 42;
    return [label, value];
  });

  return (
    <svg viewBox="0 0 760 270" style={{ width: "100%", height: "auto", display: "block" }}>
      <circle cx="180" cy="55" r="28" fill="#f1c7a8" stroke="#7c2d12" strokeWidth="2" />
      <path d="M150 95 C130 135 132 188 150 220 H210 C228 188 230 135 210 95 Z" fill="#1d4ed8" stroke="#020617" strokeWidth="2" />
      <path d="M150 115 C105 135 90 165 80 210" stroke="#f1c7a8" strokeWidth="16" strokeLinecap="round" />
      <path d="M210 115 C255 135 270 165 280 210" stroke="#f1c7a8" strokeWidth="16" strokeLinecap="round" />
      <ellipse cx="180" cy="135" rx="72" ry="54" fill="#dc2626" opacity=".30" />
      <ellipse cx="128" cy="118" rx="48" ry="34" fill="#dc2626" opacity=".22" />
      <ellipse cx="232" cy="118" rx="48" ry="34" fill="#dc2626" opacity=".22" />

      {segments.map(([label, value], i) => {
        const y = 44 + i * 34;
        return (
          <g key={label}>
            <text x="390" y={y + 10} fill="#020617" fontSize="12" fontWeight="900">{label}</text>
            <rect x="500" y={y} width="190" height="12" rx="6" fill="#e2e8f0" />
            <rect x="500" y={y} width={Math.min(190, value * 1.9)} height="12" rx="6" fill={riskColor(value)} />
            <text x="705" y={y + 10} fill={riskColor(value)} fontSize="12" fontWeight="900">{value}/100</text>
          </g>
        );
      })}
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
    <svg viewBox="0 0 760 245" style={{ width: "100%", height: "auto", display: "block" }}>
      <defs>
        <marker id="arrowUltraForced" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0 0 L8 4 L0 8 Z" fill="#020617" />
        </marker>
      </defs>

      {items.map(([title, sub], i) => {
        const x = 20 + i * 148;
        return (
          <g key={title}>
            <rect x={x} y="42" width="126" height="88" rx="18" fill={i === 3 ? "#fee2e2" : "#dbeafe"} stroke={i === 3 ? C.red : C.blue} strokeWidth="2" />
            <text x={x + 63} y="76" textAnchor="middle" fill="#020617" fontSize="15" fontWeight="900">{title}</text>
            <text x={x + 63} y="104" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="800">{sub}</text>
            {i < 4 && <path d={`M${x + 126} 86 H${x + 148}`} stroke="#020617" strokeWidth="3" markerEnd="url(#arrowUltraForced)" />}
          </g>
        );
      })}

      <rect x="54" y="160" width="650" height="50" rx="18" fill="#fef2f2" stroke={C.red} />
      <text x="380" y="190" textAnchor="middle" fill="#7f1d1d" fontSize="14" fontWeight="900">
        {top.defect} · {top.segment} · preuve terrain
      </text>
    </svg>
  );
}

function Qrqc({ top }) {
  const rows = [
    ["Sécuriser", "Isoler la pièce ou le lot douteux", "Photo défaut + référence commande + poste", "Qualité", "Immédiat", "Prioritaire", "red"],
    ["Observer", "Comparer geste prescrit et geste réellement réalisé", "Capture vidéo ou observation terrain", "HSE / Ergonome", "J+1", "À documenter", "blue"],
    ["Analyser", "Relier défaut, 5M et segment corporel exposé", "Ishikawa + body map + matrice criticité", "Méthodes + Qualité", "J+3", "Analyse", "blue"],
    ["Corriger", top.action, top.proof, "Production", top.deadline, "Action", "blue"],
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

function Mini({ label, value, color = C.blue }) {
  return (
    <div style={{ border: `1px solid ${C.line}`, borderRadius: 18, padding: 12, background: "#fff" }}>
      <div style={{ color: C.muted, fontSize: 10, fontWeight: 950, letterSpacing: ".1em", textTransform: "uppercase" }}>{label}</div>
      <div style={{ marginTop: 6, color, fontWeight: 1000, fontSize: 22 }}>{value}</div>
    </div>
  );
}

function EditField({ label, value, onChange }) {
  return (
    <label style={{ display: "grid", gap: 6 }}>
      <span style={{ color: C.muted, fontSize: 10, fontWeight: 950, letterSpacing: ".1em", textTransform: "uppercase" }}>{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: "100%",
          border: `1px solid ${C.line}`,
          borderRadius: 14,
          padding: "10px 12px",
          outline: "none",
          color: C.ink,
          background: "#fff",
        }}
      />
    </label>
  );
}

function EditNumber({ label, value, onChange }) {
  return (
    <label style={{ display: "grid", gap: 6 }}>
      <span style={{ color: C.muted, fontSize: 10, fontWeight: 950, letterSpacing: ".1em", textTransform: "uppercase" }}>{label}</span>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: "100%",
          border: `1px solid ${C.line}`,
          borderRadius: 14,
          padding: "10px 12px",
          outline: "none",
          color: C.ink,
          background: "#fff",
        }}
      />
    </label>
  );
}

export default function QeiUltraVisible() {
  const [rows, setRows] = useState(INITIAL_ROWS);
  const [filter, setFilter] = useState("Tous");
  const [activeId, setActiveId] = useState(INITIAL_ROWS[0].id);
  const [scenario, setScenario] = useState(25);
  const [mode, setMode] = useState("dashboard");

  const families = useMemo(() => ["Tous", ...Array.from(new Set(rows.map((row) => row.family)))], [rows]);

  const visibleRows = useMemo(() => {
    return filter === "Tous" ? rows : rows.filter((row) => row.family === filter);
  }, [rows, filter]);

  const top = useMemo(() => {
    return [...visibleRows].sort((a, b) => rpn(b) - rpn(a))[0] || visibleRows[0] || rows[0];
  }, [visibleRows, rows]);

  const active = rows.find((row) => row.id === activeId) || top;

  const metrics = useMemo(() => {
    const base = visibleRows.length ? visibleRows : rows;
    const globalRisk = Math.round(
      base.reduce((sum, row) => sum + (clamp(row.frequency) * clamp(row.severity)) / 100, 0) /
        Math.max(1, base.length) *
        3.7
    );
    const avgSeverity = Math.round(base.reduce((sum, row) => sum + clamp(row.severity), 0) / Math.max(1, base.length));
    const avgRpn = Math.round(base.reduce((sum, row) => sum + rpn(row), 0) / Math.max(1, base.length));
    const proof = Math.round((base.filter((row) => row.proof.trim()).length / Math.max(1, base.length)) * 100);
    const roi = Math.round(
      base.reduce((sum, row) => {
        const gain = clamp(row.frequency) * clamp(row.severity) * clamp(row.targetReduction);
        return sum + gain;
      }, 0) / 10
    );
    const afterRisk = Math.max(0, Math.round(globalRisk * (1 - scenario / 100)));

    return { globalRisk, avgSeverity, avgRpn, proof, roi, afterRisk };
  }, [visibleRows, rows, scenario]);

  function updateRow(id, key, value) {
    setRows((current) =>
      current.map((row) =>
        row.id === id
          ? {
              ...row,
              [key]: ["frequency", "severity", "detectability", "targetReduction"].includes(key)
                ? Number(value)
                : value,
            }
          : row
      )
    );
  }

  function exportJson() {
    downloadFile(
      "sbm-qei-ultra-data.json",
      JSON.stringify({ rows, scenario, generatedAt: new Date().toISOString() }, null, 2),
      "application/json;charset=utf-8"
    );
  }

  function exportCsv() {
    const headers = ["defect", "station", "family", "frequency", "severity", "detectability", "segment", "cause", "action", "proof", "owner", "deadline", "targetReduction"];
    const csv = [
      headers.join(","),
      ...rows.map((row) =>
        headers.map((key) => `"${String(row[key] ?? "").replace(/"/g, '""')}"`).join(",")
      ),
    ].join("\n");

    downloadFile("sbm-qei-ultra-data.csv", csv, "text/csv;charset=utf-8");
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        color: C.ink,
        background:
          "radial-gradient(circle at 7% 3%, rgba(37,99,235,.18), transparent 32%), radial-gradient(circle at 92% 6%, rgba(22,163,74,.16), transparent 30%), linear-gradient(135deg, #edf2f7 0%, #f8fafc 46%, #eef2f7 100%)",
        fontFamily: 'Inter, "Segoe UI", Arial, system-ui, sans-serif',
        padding: 22,
      }}
    >
      <section style={{ width: "min(1720px, 100%)", margin: "0 auto", display: "grid", gap: 18 }}>
        <div
          style={{
            padding: "10px 14px",
            borderRadius: 999,
            background: "#dc2626",
            color: "#fff",
            width: "fit-content",
            fontWeight: 1000,
            letterSpacing: ".08em",
            textTransform: "uppercase",
            fontSize: 11,
            boxShadow: "0 16px 35px rgba(220,38,38,.24)",
          }}
        >
          ULTRA QEI VISIBLE MODULE · ROUTE FORCÉE ACTIVE
        </div>

        <header
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) auto",
            gap: 18,
            alignItems: "center",
            padding: 20,
            borderRadius: 34,
            border: "1px solid rgba(15,23,42,.12)",
            background: "rgba(255,255,255,.80)",
            boxShadow: "0 24px 80px rgba(15,23,42,.14)",
            backdropFilter: "blur(18px) saturate(1.2)",
          }}
        >
          <div>
            <p style={{ margin: 0, color: C.blue, fontSize: 11, fontWeight: 950, letterSpacing: ".15em", textTransform: "uppercase" }}>
              SBM · Qualité produit · Ergonomie intégrée
            </p>
            <h1 style={{ margin: "4px 0 0", fontSize: "clamp(34px, 5vw, 74px)", lineHeight: .9, letterSpacing: "-.075em", fontWeight: 1000 }}>
              Rapport Qualité · Ergonomie · TMS
            </h1>
            <p style={{ margin: "12px 0 0", maxWidth: 980, color: C.muted, lineHeight: 1.7, fontWeight: 700 }}>
              Plateforme QEI active reliant défauts qualité, gestes réels, contraintes biomécaniques,
              causes 5M, QRQC, preuves terrain, simulation avant/après et ROI prévention.
            </p>
          </div>

          <div style={{ display: "flex", gap: 9, flexWrap: "wrap", justifyContent: "flex-end" }}>
            <Button onClick={exportJson}>Export JSON</Button>
            <Button tone="green" onClick={exportCsv}>Export CSV</Button>
            <Button tone="dark" onClick={() => window.print()}>Print / PDF</Button>
          </div>
        </header>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 14 }}>
          <Kpi label="Risque QEI global" value={`${metrics.globalRisk}/100`} hint={riskLabel(metrics.globalRisk)} tone={metrics.globalRisk >= 75 ? "red" : "blue"} />
          <Kpi label="RPN moyen" value={metrics.avgRpn} hint="Priorité défaut × gravité × détectabilité" tone="amber" />
          <Kpi label="Gravité moyenne" value={`${metrics.avgSeverity}/100`} hint="Charge santé/qualité observée" tone="red" />
          <Kpi label="Preuves terrain" value={`${metrics.proof}%`} hint="Traçabilité QRQC disponible" tone="green" />
          <Kpi label="ROI prévention" value={`${metrics.roi} u`} hint="Gain potentiel santé-performance" tone="violet" />
        </section>

        <nav style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {["dashboard", "analyse", "modeles", "preuves", "donnees"].map((item) => (
            <Button key={item} tone={mode === item ? "dark" : "light"} onClick={() => setMode(item)}>
              {item}
            </Button>
          ))}
          <span style={{ flex: 1 }} />
          {families.map((item) => (
            <Button key={item} tone={filter === item ? "blue" : "light"} onClick={() => setFilter(item)}>
              {item}
            </Button>
          ))}
        </nav>

        {mode === "dashboard" && (
          <section style={{ display: "grid", gridTemplateColumns: "1.15fr .85fr", gap: 16 }}>
            <Card tone="danger">
              <Badge tone="red">Diagnostic prioritaire</Badge>
              <h2 style={h2Style}>{top.defect} · {top.station}</h2>
              <p style={pStyle}>
                RPN <strong>{rpn(top)}</strong> · fréquence <strong>{top.frequency}%</strong> · gravité <strong>{top.severity}/100</strong> · segment <strong>{top.segment}</strong>.
              </p>
              <p style={pStyle}>{top.cause}</p>
              <Bar value={top.severity} color={riskColor(top.severity)} />
            </Card>

            <Card tone="blue">
              <Badge tone="blue">Décision terrain</Badge>
              <h2 style={h2Style}>Action corrective recommandée</h2>
              <p style={pStyle}>{top.action}</p>
              <p style={pStyle}><strong>Preuve attendue :</strong> {top.proof}</p>
              <p style={pStyle}><strong>Responsables :</strong> {top.owner} · <strong>Délai :</strong> {top.deadline}</p>
            </Card>

            <Card style={{ gridColumn: "1 / -1" }}>
              <h2 style={h2Style}>Cartographie défaut → TMS → action</h2>
              <div style={{ overflowX: "auto" }}>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      {["Défaut", "Poste", "Fréq.", "Gravité", "RPN", "Segment", "Cause terrain", "Action"].map((h) => (
                        <th key={h} style={thStyle}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {visibleRows.map((row) => (
                      <tr key={row.id} onClick={() => setActiveId(row.id)} style={{ cursor: "pointer", background: row.id === activeId ? "#eff6ff" : "transparent" }}>
                        <td style={tdStyle}><strong>{row.defect}</strong><span style={smallStyle}>{row.family}</span></td>
                        <td style={tdStyle}>{row.station}</td>
                        <td style={tdStyle}>{row.frequency}%</td>
                        <td style={tdStyle}>{row.severity}/100<Bar value={row.severity} color={riskColor(row.severity)} /></td>
                        <td style={{ ...tdStyle, color: riskColor(row.severity), fontWeight: 950 }}>{rpn(row)}</td>
                        <td style={tdStyle}>{row.segment}</td>
                        <td style={tdStyle}>{row.cause}</td>
                        <td style={tdStyle}>{row.action}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </section>
        )}

        {mode === "analyse" && (
          <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Card>
              <h2 style={h2Style}>Simulation avant / après prévention</h2>
              <p style={pStyle}>Ajuste l’hypothèse de réduction pour visualiser l’impact sur le risque global.</p>
              <input type="range" min="0" max="60" value={scenario} onChange={(e) => setScenario(Number(e.target.value))} style={{ width: "100%" }} />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 14 }}>
                <Mini label="Avant" value={`${metrics.globalRisk}/100`} color={riskColor(metrics.globalRisk)} />
                <Mini label={`Après -${scenario}%`} value={`${metrics.afterRisk}/100`} color={riskColor(metrics.afterRisk)} />
              </div>
            </Card>

            <Card>
              <h2 style={h2Style}>Poste actif · édition rapide</h2>
              <div style={{ display: "grid", gap: 10 }}>
                <EditField label="Défaut" value={active.defect} onChange={(v) => updateRow(active.id, "defect", v)} />
                <EditField label="Poste" value={active.station} onChange={(v) => updateRow(active.id, "station", v)} />
                <EditField label="Segment corporel" value={active.segment} onChange={(v) => updateRow(active.id, "segment", v)} />
                <EditNumber label="Fréquence" value={active.frequency} onChange={(v) => updateRow(active.id, "frequency", v)} />
                <EditNumber label="Gravité" value={active.severity} onChange={(v) => updateRow(active.id, "severity", v)} />
                <EditNumber label="Détectabilité" value={active.detectability} onChange={(v) => updateRow(active.id, "detectability", v)} />
              </div>
            </Card>

            <Card style={{ gridColumn: "1 / -1" }}>
              <h2 style={h2Style}>Matrice criticité fréquence × gravité</h2>
              <Matrix rows={visibleRows} top={top} />
            </Card>
          </section>
        )}

        {mode === "modeles" && (
          <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Card>
              <h2 style={h2Style}>SIPOC · Qualité → Ergonomie</h2>
              <Sipoc top={top} />
            </Card>
            <Card>
              <h2 style={h2Style}>Body map synthétique</h2>
              <BodyMap rows={visibleRows} />
            </Card>
            <Card style={{ gridColumn: "1 / -1" }}>
              <h2 style={h2Style}>QRQC structuré</h2>
              <Qrqc top={top} />
            </Card>
          </section>
        )}

        {mode === "preuves" && (
          <section style={{ display: "grid", gap: 16 }}>
            <Card>
              <h2 style={h2Style}>Preuves terrain à intégrer</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 }}>
                {[
                  ["Photo défaut produit", "Zoom dimension, couture, pli, tache ou emballage non conforme."],
                  ["Posture réelle opérateur", "Capture dos, épaules, cou, poignet ou main pendant l’action réelle."],
                  ["Poste avant action", "Table, outil, tissu, flux, encombrement et portée bras."],
                  ["Poste après action", "Support, gabarit, réglage, standard ou zone séparée."],
                  ["Standard visuel", "Repère qualité affiché au poste."],
                  ["Preuve contrôle", "Mesure, grille QRQC, validation opérateur ou indicateur avant/après."],
                ].map(([label, desc]) => (
                  <div key={label} style={{ minHeight: 152, border: "2px dashed #94a3b8", borderRadius: 22, padding: 12, background: "#f8fafc" }}>
                    <div style={{ height: 78, borderRadius: 16, background: "repeating-linear-gradient(45deg,#e2e8f0 0,#e2e8f0 8px,#fff 8px,#fff 16px)", display: "grid", placeItems: "center", color: "#334155", fontSize: 10, fontWeight: 950, textTransform: "uppercase" }}>
                      Insérer photo
                    </div>
                    <strong style={{ display: "block", marginTop: 10 }}>{label}</strong>
                    <span style={{ display: "block", marginTop: 4, color: C.muted, fontSize: 12, lineHeight: 1.45 }}>{desc}</span>
                  </div>
                ))}
              </div>
            </Card>
          </section>
        )}

        {mode === "donnees" && (
          <Card>
            <h2 style={h2Style}>Données éditables et exportables</h2>
            <p style={pStyle}>Clique une ligne dans le dashboard, modifie ses paramètres dans Analyse, puis exporte en CSV/JSON.</p>
            <pre style={{ whiteSpace: "pre-wrap", background: "#020617", color: "#e2e8f0", padding: 18, borderRadius: 20, overflow: "auto" }}>
              {JSON.stringify(rows, null, 2)}
            </pre>
          </Card>
        )}
      </section>

      <style jsx>{`
        @media (max-width: 1180px) {
          section[style*="repeat(5"],
          section[style*="1.15fr"],
          section[style*="1fr 1fr"],
          div[style*="repeat(3"] {
            grid-template-columns: 1fr !important;
          }

          header {
            grid-template-columns: 1fr !important;
          }
        }

        @media print {
          main {
            background: white !important;
            padding: 0 !important;
          }

          nav,
          header button,
          div[style*="ULTRA QEI VISIBLE"] {
            display: none !important;
          }
        }
      `}</style>
    </main>
  );
}

const h2Style = {
  margin: "10px 0 12px",
  color: C.navy,
  fontSize: 26,
  fontWeight: 1000,
  letterSpacing: "-.055em",
};

const pStyle = {
  color: "#1e293b",
  lineHeight: 1.65,
  fontSize: 14,
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  tableLayout: "fixed",
  minWidth: 960,
  fontSize: 12,
};

const thStyle = {
  background: C.navy,
  color: "#fff",
  textAlign: "left",
  padding: 10,
  fontWeight: 950,
};

const tdStyle = {
  border: `1px solid ${C.line}`,
  padding: 10,
  verticalAlign: "top",
  wordBreak: "break-word",
  color: "#1e293b",
};

const smallStyle = {
  display: "block",
  marginTop: 4,
  color: C.muted,
  fontSize: 11,
};