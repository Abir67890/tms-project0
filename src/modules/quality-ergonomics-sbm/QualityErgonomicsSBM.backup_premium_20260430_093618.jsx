"use client";

import React, { useMemo, useState } from "react";

const C = {
  bg: "#06110f",
  ink: "#ecfff7",
  muted: "rgba(236,255,247,.68)",
  soft: "rgba(236,255,247,.48)",
  panel: "rgba(10,28,24,.86)",
  panel2: "rgba(16,42,36,.72)",
  line: "rgba(215,255,54,.20)",
  line2: "rgba(99,255,210,.22)",
  lime: "#d7ff36",
  mint: "#63ffd2",
  cyan: "#74dcff",
  red: "#ff5d73",
  orange: "#ff985c",
  amber: "#ffcc66",
  violet: "#b999ff",
  green: "#63ff9b",
};

const defects = [
  {
    id: "dimension",
    label: "Dimension incorrecte",
    station: "Coupe textile",
    freq: 28,
    gravity: 92,
    segment: "Dos · Épaules · Cou",
    cause: "Flexion du tronc, fatigue visuelle, repérage instable, ajustements répétés.",
    method: "SIPOC + 5M + PDCA",
    action: "Table réglable, gabarit dimensionnel, double contrôle visuel.",
    prevention: "Réduire flexion tronc, stabiliser repères, améliorer éclairage local.",
  },
  {
    id: "couture",
    label: "Couture irrégulière",
    station: "Assemblage",
    freq: 22,
    gravity: 86,
    segment: "Poignet · Doigts · Cou",
    cause: "Déviation poignet, cadence élevée, manque micro-pauses, tension fil.",
    method: "DMAIC",
    action: "Support avant-bras, réglage machine, rotation courte des tâches.",
    prevention: "Neutralité poignet, alternance gestuelle, pause active 30–60 secondes.",
  },
  {
    id: "plis",
    label: "Plis mal formés",
    station: "Finition",
    freq: 18,
    gravity: 78,
    segment: "Main · Épaule · Cou",
    cause: "Gestes fins répétitifs, fatigue attentionnelle, standard visuel faible.",
    method: "PDCA + standard visuel",
    action: "Photo standard, formation geste, auto-contrôle première pièce.",
    prevention: "Réduire reprises, stabiliser geste, augmenter feedback opérateur.",
  },
  {
    id: "tache",
    label: "Tache / salissure",
    station: "Repassage",
    freq: 13,
    gravity: 70,
    segment: "Épaules · Dos",
    cause: "Manipulation excessive, flux propre-sale mélangé, chariot encombré.",
    method: "5S + 5M",
    action: "Flux propre-sale, chariot adapté, zone d’attente dédiée.",
    prevention: "Réduire manutention inutile et torsions répétées.",
  },
  {
    id: "emballage",
    label: "Mauvais emballage",
    station: "Emballage",
    freq: 11,
    gravity: 66,
    segment: "Dos · Genoux · Épaules",
    cause: "Hauteur table non adaptée, manque espace, flexion et torsion.",
    method: "Lean 5S",
    action: "Réorganisation poste, table à bonne hauteur, standard colisage.",
    prevention: "Réduire flexion lombaire et déplacement inutile.",
  },
  {
    id: "retouche",
    label: "Retouche répétée",
    station: "Tous postes",
    freq: 8,
    gravity: 95,
    segment: "Fatigue globale",
    cause: "Défaut amont, surcharge, pression cadence, absence boucle QRQC rapide.",
    method: "QRQC + DMAIC",
    action: "QRQC quotidien, preuve photo, analyse amont, standardisation.",
    prevention: "Réduire reprises et fatigue cumulée en fin de poste.",
  },
];

const qrqcSteps = [
  "Détecter défaut",
  "Isoler NC",
  "Relier au geste réel",
  "Identifier cause 5M",
  "Corriger poste",
  "Standardiser",
  "Suivre ROI",
];

function riskLevel(v) {
  if (v >= 85) return { label: "CRITIQUE", color: C.red };
  if (v >= 70) return { label: "ÉLEVÉ", color: C.orange };
  if (v >= 50) return { label: "MODÉRÉ", color: C.amber };
  return { label: "MAÎTRISÉ", color: C.green };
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

function Card({ children, style }) {
  return (
    <section
      style={{
        border: `1px solid ${C.line}`,
        borderRadius: 28,
        padding: 18,
        background:
          "linear-gradient(145deg, rgba(17,43,37,.88), rgba(6,17,15,.84))",
        boxShadow:
          "0 24px 80px rgba(0,0,0,.34), inset 0 1px 0 rgba(255,255,255,.06)",
        position: "relative",
        overflow: "hidden",
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(circle at 10% 0%, rgba(215,255,54,.10), transparent 35%), radial-gradient(circle at 90% 10%, rgba(99,255,210,.10), transparent 35%)",
        }}
      />
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </section>
  );
}

function Kpi({ label, value, sub, score }) {
  const lvl = riskLevel(score ?? 0);
  return (
    <Card style={{ minHeight: 126 }}>
      <div style={{ color: C.muted, fontSize: 12, fontWeight: 900 }}>{label}</div>
      <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", gap: 12 }}>
        <div>
          <div style={{ fontSize: 32, fontWeight: 950, letterSpacing: "-.04em" }}>{value}</div>
          <div style={{ color: C.soft, fontSize: 12 }}>{sub}</div>
        </div>
        {score != null && (
          <div
            style={{
              width: 62,
              height: 62,
              borderRadius: "50%",
              display: "grid",
              placeItems: "center",
              background: `conic-gradient(${lvl.color} ${Math.min(100, score) * 3.6}deg, rgba(255,255,255,.08) 0deg)`,
            }}
          >
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                background: C.bg,
                color: lvl.color,
                fontWeight: 950,
                fontSize: 11,
              }}
            >
              {Math.round(score)}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

function Sipoc() {
  const items = [
    ["S", "Suppliers", "Tissu · accessoires"],
    ["I", "Inputs", "Bon · outil · opérateur"],
    ["P", "Process", "Réception → QRQC"],
    ["O", "Outputs", "Produit conforme"],
    ["C", "Customers", "Client · atelier"],
  ];

  return (
    <Card>
      <h3 style={h3}>SIPOC réel · Flux qualité textile SBM</h3>
      <svg viewBox="0 0 980 230" style={{ width: "100%" }}>
        <defs>
          <marker id="arr" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
            <path d="M0,0 L0,6 L9,3 z" fill={C.lime} />
          </marker>
        </defs>
        {items.map((it, i) => {
          const x = 24 + i * 188;
          return (
            <g key={it[0]}>
              <rect x={x} y="45" width="150" height="118" rx="24" fill="rgba(255,255,255,.055)" stroke={i === 2 ? C.lime : C.mint} />
              <text x={x + 75} y="84" textAnchor="middle" fill={i === 2 ? C.lime : C.mint} fontSize="28" fontWeight="950">{it[0]}</text>
              <text x={x + 75} y="112" textAnchor="middle" fill={C.ink} fontSize="14" fontWeight="900">{it[1]}</text>
              <text x={x + 75} y="138" textAnchor="middle" fill={C.muted} fontSize="12">{it[2]}</text>
              {i < 4 && <line x1={x + 154} y1="104" x2={x + 184} y2="104" stroke={C.lime} strokeWidth="4" markerEnd="url(#arr)" />}
            </g>
          );
        })}
        <path d="M112 190 C310 222, 655 222, 858 190" fill="none" stroke={C.cyan} strokeWidth="3" strokeDasharray="9 9" opacity=".52" />
        <text x="490" y="214" textAnchor="middle" fill={C.muted} fontSize="13">Retour QRQC : défaut → cause ergonomique → action → standard</text>
      </svg>
    </Card>
  );
}

function Pareto({ selected, setSelected }) {
  let cum = 0;
  const total = defects.reduce((s, d) => s + d.freq, 0);
  return (
    <Card>
      <h3 style={h3}>Pareto interactif · Défauts qualité ↔ TMS</h3>
      <svg viewBox="0 0 760 330" style={{ width: "100%" }}>
        <line x1="50" y1="270" x2="710" y2="270" stroke={C.line} />
        <line x1="50" y1="40" x2="50" y2="270" stroke={C.line} />
        {defects.map((d, i) => {
          cum += d.freq;
          const cumulative = Math.round((cum / total) * 100);
          const x = 82 + i * 100;
          const h = d.freq * 5.8;
          const active = selected.id === d.id;
          return (
            <g key={d.id} onClick={() => setSelected(d)} style={{ cursor: "pointer" }}>
              <rect x={x} y={270 - h} width="54" height={h} rx="12" fill={active ? C.lime : C.mint} opacity={active ? ".95" : ".45"} />
              <circle cx={x + 27} cy={270 - cumulative * 2.1} r={active ? 8 : 5} fill={active ? C.red : C.lime} />
              <text x={x + 27} y={258 - h} textAnchor="middle" fill={C.ink} fontSize="12" fontWeight="950">{d.freq}%</text>
              <text x={x + 27} y="294" textAnchor="middle" fill={C.muted} fontSize="10">{d.label.split(" ")[0]}</text>
              <text x={x + 27} y="312" textAnchor="middle" fill={C.soft} fontSize="10">cum {cumulative}%</text>
            </g>
          );
        })}
      </svg>
    </Card>
  );
}

function Ishikawa({ selected }) {
  const branches = [
    ["Main-d’œuvre", "fatigue · cadence"],
    ["Méthode", selected.method],
    ["Machine", "réglage · outil"],
    ["Matière", "poids · glisse tissu"],
    ["Milieu", "lumière · espace"],
  ];

  return (
    <Card>
      <h3 style={h3}>Ishikawa 5M · Cause racine qualité-ergo</h3>
      <svg viewBox="0 0 880 350" style={{ width: "100%" }}>
        <defs>
          <marker id="fish" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
            <path d="M0,0 L0,6 L9,3 z" fill={C.red} />
          </marker>
        </defs>
        <line x1="90" y1="175" x2="710" y2="175" stroke={C.red} strokeWidth="5" markerEnd="url(#fish)" />
        <ellipse cx="785" cy="175" rx="76" ry="48" fill="rgba(255,93,115,.12)" stroke={C.red} />
        <text x="785" y="170" textAnchor="middle" fill={C.ink} fontSize="14" fontWeight="950">Défaut</text>
        <text x="785" y="192" textAnchor="middle" fill={C.red} fontSize="13">+ TMS</text>
        {branches.map((b, i) => {
          const x = 165 + i * 108;
          const top = i % 2 === 0;
          return (
            <g key={b[0]}>
              <line x1={x} y1="175" x2={x + 82} y2={top ? 70 : 282} stroke={i === 1 ? C.lime : C.mint} strokeWidth="3" />
              <rect x={x - 18} y={top ? 22 : 280} width="164" height="56" rx="17" fill="rgba(255,255,255,.055)" stroke={i === 1 ? C.lime : C.line2} />
              <text x={x + 64} y={top ? 45 : 303} textAnchor="middle" fill={i === 1 ? C.lime : C.ink} fontSize="13" fontWeight="950">{b[0]}</text>
              <text x={x + 64} y={top ? 65 : 323} textAnchor="middle" fill={C.muted} fontSize="11">{b[1]}</text>
            </g>
          );
        })}
        <text x="95" y="222" fill={C.muted} fontSize="13">Cause active : {selected.cause}</text>
      </svg>
    </Card>
  );
}

function Criticality({ selected, setSelected }) {
  return (
    <Card>
      <h3 style={h3}>Matrice criticité · Fréquence × Gravité</h3>
      <svg viewBox="0 0 580 380" style={{ width: "100%" }}>
        <defs>
          <linearGradient id="risk" x1="0" x2="1">
            <stop offset="0%" stopColor={C.green} stopOpacity=".16" />
            <stop offset="55%" stopColor={C.amber} stopOpacity=".18" />
            <stop offset="100%" stopColor={C.red} stopOpacity=".24" />
          </linearGradient>
        </defs>
        <rect x="70" y="35" width="430" height="285" rx="22" fill="url(#risk)" stroke={C.line} />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <line x1={70 + i * 107.5} y1="35" x2={70 + i * 107.5} y2="320" stroke="rgba(255,255,255,.08)" />
            <line x1="70" y1={35 + i * 71.25} x2="500" y2={35 + i * 71.25} stroke="rgba(255,255,255,.08)" />
          </g>
        ))}
        {defects.map((d) => {
          const x = 70 + d.freq * 14;
          const y = 320 - d.gravity * 2.75;
          const active = d.id === selected.id;
          return (
            <g key={d.id} onClick={() => setSelected(d)} style={{ cursor: "pointer" }}>
              <circle cx={x} cy={y} r={active ? 18 : 11} fill={active ? C.red : C.lime} opacity={active ? ".95" : ".65"} />
              <text x={x + 15} y={y - 12} fill={C.ink} fontSize="11" fontWeight="900">{d.freq}%</text>
            </g>
          );
        })}
        <text x="285" y="356" textAnchor="middle" fill={C.muted} fontSize="13">Fréquence défauts</text>
        <text x="18" y="178" transform="rotate(-90 18 178)" textAnchor="middle" fill={C.muted} fontSize="13">Gravité ergonomique</text>
      </svg>
    </Card>
  );
}

export default function QualityErgonomicsSBM() {
  const [selected, setSelected] = useState(defects[0]);
  const [reduction, setReduction] = useState(30);
  const [unitCost, setUnitCost] = useState(1.8);
  const [progress, setProgress] = useState(48);
  const [activeQrqc, setActiveQrqc] = useState(2);

  const metrics = useMemo(() => {
    const totalFreq = defects.reduce((s, d) => s + d.freq, 0);
    const weightedGravity = Math.round(
      defects.reduce((s, d) => s + d.freq * d.gravity, 0) / totalFreq
    );
    const risk = Math.round(defects.reduce((s, d) => s + d.freq * d.gravity / 100, 0));
    const roi = Math.round(defects.reduce((s, d) => s + d.freq * d.gravity, 0) * reduction / 100 * unitCost);
    const open = defects.filter((d) => d.gravity >= 75).length * 6 + Math.round((100 - progress) / 8);
    return { totalFreq, weightedGravity, risk, roi, open };
  }, [reduction, unitCost, progress]);

  const exportJSON = () => {
    downloadFile(
      "SBM_quality_ergonomics_intelligence.json",
      JSON.stringify({ metrics, selected, defects, reduction, unitCost, progress }, null, 2),
      "application/json;charset=utf-8"
    );
  };

  const exportCSV = () => {
    const head = "Defaut,Poste,Frequence,Gravite,Segment,Cause,Methode,Action";
    const rows = defects.map((d) =>
      [d.label, d.station, d.freq, d.gravity, d.segment, d.cause, d.method, d.action]
        .map((x) => `"${String(x).replace(/"/g, '""')}"`)
        .join(",")
    );
    downloadFile("SBM_quality_ergonomics_table.csv", [head, ...rows].join("\n"), "text/csv;charset=utf-8");
  };

  const exportHTML = () => {
    const html = `<!doctype html><html><head><meta charset="utf-8"/><title>SBM Quality Ergonomics</title>
<style>body{font-family:Arial;background:#07110f;color:#ecfff7;padding:30px}h1{color:#d7ff36}table{width:100%;border-collapse:collapse}td,th{border:1px solid #456;padding:9px}.card{border:1px solid #d7ff36;border-radius:16px;padding:16px;margin:12px 0}</style></head>
<body><h1>SBM · Quality Ergonomics Intelligence</h1>
<div class="card">Risque: ${metrics.risk}/100 · Gravité: ${metrics.weightedGravity}/100 · ROI: ${metrics.roi} u</div>
<h2>Diagnostic actif</h2><div class="card">${selected.label} · ${selected.station}<br/>${selected.cause}<br/>Action: ${selected.action}</div>
<table><thead><tr><th>Défaut</th><th>Poste</th><th>Fréq.</th><th>Gravité</th><th>Cause</th><th>Action</th></tr></thead><tbody>
${defects.map((d) => `<tr><td>${d.label}</td><td>${d.station}</td><td>${d.freq}%</td><td>${d.gravity}/100</td><td>${d.cause}</td><td>${d.action}</td></tr>`).join("")}
</tbody></table></body></html>`;
    downloadFile("SBM_quality_ergonomics_report.html", html, "text/html;charset=utf-8");
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: 24,
        color: C.ink,
        background:
          "radial-gradient(circle at 0% 0%, rgba(215,255,54,.14), transparent 32%), radial-gradient(circle at 100% 0%, rgba(99,255,210,.12), transparent 30%), linear-gradient(135deg, #06110f, #0b1714 52%, #050d0c)",
        fontFamily: "Inter, ui-sans-serif, system-ui, Segoe UI, Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: 1500, margin: "0 auto", display: "grid", gap: 18 }}>
        <header
          style={{
            border: `1px solid ${C.line}`,
            borderRadius: 36,
            padding: 26,
            background:
              "linear-gradient(135deg, rgba(15,38,32,.95), rgba(6,17,15,.88))",
            boxShadow: "0 34px 120px rgba(0,0,0,.42)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", gap: 18, flexWrap: "wrap" }}>
            <div>
              <div style={{ color: C.lime, fontWeight: 950, letterSpacing: ".08em", textTransform: "uppercase", fontSize: 12 }}>
                SBM · Qualité Produit · Ergonomie intégrée
              </div>
              <h1 style={{ margin: "10px 0 8px", fontSize: "clamp(36px, 5vw, 76px)", lineHeight: .9, letterSpacing: "-.065em" }}>
                Quality Ergonomics Intelligence
              </h1>
              <p style={{ margin: 0, maxWidth: 980, color: C.muted, lineHeight: 1.65 }}>
                Cockpit analytique réactif reliant défauts qualité, gestes réels, risques TMS,
                non-conformités, causes racines 5M, QRQC, actions correctives et ROI prévention.
              </p>
            </div>

            <div style={{ display: "flex", gap: 10, alignItems: "flex-start", flexWrap: "wrap" }}>
              <button onClick={exportJSON} style={btn}>JSON</button>
              <button onClick={exportHTML} style={btn}>PDF/HTML</button>
              <button onClick={exportHTML} style={btn}>Word</button>
              <button onClick={exportCSV} style={btn}>Excel/CSV</button>
            </div>
          </div>

          <div style={{ marginTop: 20, display: "grid", gridTemplateColumns: "repeat(5, minmax(150px,1fr))", gap: 14 }}>
            <Kpi label="Avancement QRQC" value={`${progress}%`} sub="boucle active" score={progress} />
            <Kpi label="Risque Qualité-Ergo" value={`${metrics.risk}/100`} sub={riskLevel(metrics.risk).label} score={metrics.risk} />
            <Kpi label="Gravité pondérée" value={`${metrics.weightedGravity}/100`} sub="défauts × fréquence" score={metrics.weightedGravity} />
            <Kpi label="Actions ouvertes" value={metrics.open} sub="points terrain restants" score={100 - progress} />
            <Kpi label="ROI prédictif" value={`${metrics.roi} u`} sub="gain potentiel" score={Math.min(100, metrics.roi / 55)} />
          </div>
        </header>

        <Card>
          <h3 style={h3}>Simulation prévention mesurable</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18 }}>
            <label style={label}>
              Réduction cible défauts/TMS : <b>{reduction}%</b>
              <input type="range" min="0" max="80" value={reduction} onChange={(e) => setReduction(Number(e.target.value))} />
            </label>
            <label style={label}>
              Coût unitaire estimé : <b>{unitCost.toFixed(1)} u / point défaut</b>
              <input type="range" min="0.5" max="5" step="0.1" value={unitCost} onChange={(e) => setUnitCost(Number(e.target.value))} />
            </label>
            <label style={label}>
              Avancement QRQC : <b>{progress}%</b>
              <input type="range" min="0" max="100" value={progress} onChange={(e) => setProgress(Number(e.target.value))} />
            </label>
          </div>
        </Card>

        <div style={{ display: "grid", gridTemplateColumns: "1.05fr .95fr", gap: 18 }}>
          <Sipoc />
          <Pareto selected={selected} setSelected={setSelected} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          <Ishikawa selected={selected} />
          <Criticality selected={selected} setSelected={setSelected} />
        </div>

        <Card>
          <h3 style={h3}>QRQC dynamique · Détection → Action → Standardisation</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(110px, 1fr))", gap: 12 }}>
            {qrqcSteps.map((s, i) => (
              <button
                key={s}
                type="button"
                onClick={() => setActiveQrqc(i)}
                style={{
                  border: `1px solid ${i <= activeQrqc ? C.lime : C.line}`,
                  borderRadius: 20,
                  padding: 14,
                  minHeight: 106,
                  color: C.ink,
                  textAlign: "left",
                  cursor: "pointer",
                  background: i <= activeQrqc ? "rgba(215,255,54,.12)" : "rgba(255,255,255,.045)",
                }}
              >
                <div style={{ color: i <= activeQrqc ? C.lime : C.muted, fontWeight: 950, fontSize: 20 }}>
                  {i + 1}
                </div>
                <div style={{ marginTop: 8, fontWeight: 900 }}>{s}</div>
              </button>
            ))}
          </div>
        </Card>

        <div style={{ display: "grid", gridTemplateColumns: "420px 1fr", gap: 18 }}>
          <Card>
            <h3 style={h3}>Diagnostic défaut sélectionné</h3>
            <div style={{ display: "grid", gap: 10 }}>
              {defects.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setSelected(d)}
                  style={{
                    border: `1px solid ${selected.id === d.id ? C.lime : C.line}`,
                    borderRadius: 18,
                    padding: 13,
                    textAlign: "left",
                    color: C.ink,
                    cursor: "pointer",
                    background: selected.id === d.id ? "rgba(215,255,54,.12)" : "rgba(255,255,255,.045)",
                  }}
                >
                  <div style={{ fontWeight: 950 }}>{d.label}</div>
                  <div style={{ color: C.muted, fontSize: 12 }}>{d.station} · {d.freq}% · gravité {d.gravity}/100</div>
                </button>
              ))}
            </div>
          </Card>

          <Card>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 210px", gap: 18, alignItems: "center" }}>
              <div>
                <div style={{ display: "inline-flex", border: `1px solid ${riskLevel(selected.gravity).color}`, color: riskLevel(selected.gravity).color, borderRadius: 999, padding: "8px 12px", fontWeight: 950 }}>
                  {riskLevel(selected.gravity).label}
                </div>
                <h2 style={{ margin: "12px 0 8px", fontSize: 34 }}>{selected.label}</h2>
                <p style={p}><b>Poste :</b> {selected.station}</p>
                <p style={p}><b>Fréquence :</b> {selected.freq}% · <b>Gravité :</b> {selected.gravity}/100</p>
                <p style={p}><b>Segment corporel :</b> {selected.segment}</p>
                <p style={p}><b>Cause ergonomique :</b> {selected.cause}</p>
                <p style={p}><b>Méthode :</b> {selected.method}</p>
                <p style={p}><b>Action corrective :</b> {selected.action}</p>
                <p style={p}><b>Prévention :</b> {selected.prevention}</p>
              </div>
              <div style={{ height: 210, borderRadius: "50%", display: "grid", placeItems: "center", background: `conic-gradient(${riskLevel(selected.gravity).color} ${selected.gravity * 3.6}deg, rgba(255,255,255,.08) 0deg)` }}>
                <div style={{ width: 152, height: 152, borderRadius: "50%", background: C.bg, display: "grid", placeItems: "center", textAlign: "center" }}>
                  <div>
                    <div style={{ fontSize: 42, fontWeight: 950 }}>{selected.gravity}</div>
                    <div style={{ color: riskLevel(selected.gravity).color, fontWeight: 950 }}>gravité</div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <Card>
          <h3 style={h3}>Cartographie défaut qualité ↔ cause ergonomique ↔ action</h3>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 10px", minWidth: 1050 }}>
              <thead>
                <tr>
                  {["Défaut", "Poste", "Fréq.", "Gravité", "Segment", "Cause ergonomique", "Méthode", "Action"].map((x) => (
                    <th key={x} style={{ textAlign: "left", color: C.muted, fontSize: 12, padding: "0 10px" }}>{x}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {defects.map((d) => (
                  <tr key={d.id} onClick={() => setSelected(d)} style={{ cursor: "pointer", background: selected.id === d.id ? "rgba(215,255,54,.12)" : "rgba(255,255,255,.045)" }}>
                    <td style={td}>{d.label}</td>
                    <td style={td}>{d.station}</td>
                    <td style={td}>{d.freq}%</td>
                    <td style={{ ...td, color: riskLevel(d.gravity).color, fontWeight: 950 }}>{d.gravity}/100</td>
                    <td style={td}>{d.segment}</td>
                    <td style={td}>{d.cause}</td>
                    <td style={td}>{d.method}</td>
                    <td style={td}>{d.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </main>
  );
}

const h3 = { margin: "0 0 14px", fontSize: 18, letterSpacing: "-.02em" };
const p = { color: C.muted, lineHeight: 1.6, margin: "7px 0" };
const label = { display: "grid", gap: 9, color: C.muted, fontWeight: 850 };
const td = { padding: "13px 10px", color: C.muted, fontSize: 13, borderTop: `1px solid ${C.line}`, borderBottom: `1px solid ${C.line}` };
const btn = {
  border: `1px solid ${C.line}`,
  color: C.ink,
  background: "rgba(255,255,255,.055)",
  borderRadius: 999,
  padding: "10px 14px",
  fontWeight: 900,
  cursor: "pointer",
};
