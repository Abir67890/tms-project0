"use client";

import React, { useMemo, useState } from "react";

const SBM_LOGO = "/brand/sbm-logo.png";

const C = {
  bg: "#050B0A",
  bg2: "#071611",
  card: "rgba(14, 33, 27, .92)",
  card2: "rgba(18, 43, 35, .84)",
  ink: "#F5FFF9",
  muted: "rgba(245,255,249,.70)",
  soft: "rgba(245,255,249,.48)",
  line: "rgba(215,255,54,.24)",
  line2: "rgba(99,255,210,.24)",
  lime: "#D7FF36",
  mint: "#63FFD2",
  cyan: "#74DCFF",
  red: "#FF4F68",
  orange: "#FF9B5C",
  amber: "#FFD166",
  green: "#59FFA0",
  violet: "#B99CFF",
};

const DEFECTS = [
  {
    id: "dimension",
    name: "Dimension incorrecte",
    family: "Coupe",
    station: "Coupe textile",
    freq: 28,
    sev: 92,
    probability: 88,
    detectability: 62,
    body: "Dos · Épaules · Cou",
    cause: "Flexion du tronc, fatigue visuelle, repérage instable et ajustements répétés.",
    action: "Table réglable, gabarit dimensionnel, double contrôle visuel.",
    method: "SIPOC + 5M + PDCA",
    owner: "Qualité + Méthodes",
    due: "J+7",
    evidence: "Mesure dimensionnelle + photo poste",
  },
  {
    id: "couture",
    name: "Couture irrégulière",
    family: "Assemblage",
    station: "Assemblage",
    freq: 22,
    sev: 86,
    probability: 82,
    detectability: 58,
    body: "Poignet · Doigts · Cou",
    cause: "Déviation du poignet, cadence élevée, tension fil et manque de micro-pauses.",
    action: "Support avant-bras, réglage machine, rotation courte des tâches.",
    method: "DMAIC",
    owner: "Production + Ergo",
    due: "J+10",
    evidence: "Vidéo geste + réglage machine",
  },
  {
    id: "plis",
    name: "Plis mal formés",
    family: "Finition",
    station: "Finition",
    freq: 18,
    sev: 78,
    probability: 74,
    detectability: 55,
    body: "Main · Épaule · Cou",
    cause: "Gestes fins répétitifs, fatigue attentionnelle, standard visuel insuffisant.",
    action: "Standard photo, formation geste, auto-contrôle première pièce.",
    method: "PDCA",
    owner: "Finition + Qualité",
    due: "J+14",
    evidence: "Standard photo avant/après",
  },
  {
    id: "tache",
    name: "Tache / salissure",
    family: "Repassage",
    station: "Repassage",
    freq: 13,
    sev: 70,
    probability: 65,
    detectability: 50,
    body: "Épaules · Dos",
    cause: "Manipulation excessive, flux propre-sale mélangé, chariot encombré.",
    action: "Flux propre-sale, chariot adapté, zone d’attente dédiée.",
    method: "5S + 5M",
    owner: "Repassage + HSE",
    due: "J+12",
    evidence: "Cartographie flux propre-sale",
  },
  {
    id: "emballage",
    name: "Mauvais emballage",
    family: "Emballage",
    station: "Emballage",
    freq: 11,
    sev: 66,
    probability: 61,
    detectability: 48,
    body: "Dos · Genoux · Épaules",
    cause: "Hauteur table non adaptée, manque d’espace, flexion et torsion.",
    action: "Réorganisation poste, table à bonne hauteur, standard colisage.",
    method: "Lean 5S",
    owner: "Logistique + Méthodes",
    due: "J+15",
    evidence: "Photo table + distance de prise",
  },
  {
    id: "retouche",
    name: "Retouche répétée",
    family: "Transversal",
    station: "Tous postes",
    freq: 8,
    sev: 95,
    probability: 90,
    detectability: 70,
    body: "Fatigue globale",
    cause: "Défaut amont, surcharge, pression cadence, absence QRQC rapide.",
    action: "QRQC quotidien, preuve photo, analyse amont, standardisation.",
    method: "QRQC + DMAIC",
    owner: "Direction atelier",
    due: "J+5",
    evidence: "QRQC board + preuve retouche",
  },
];

const CHECK_GROUPS = [
  {
    id: "quality",
    title: "Qualité produit",
    items: [
      "Défaut qualifié selon famille standardisée",
      "Fréquence mesurée sur une période définie",
      "Poste source identifié",
      "Décision retouche / rebut / acceptation tracée",
      "Preuve qualité ajoutée au dossier",
    ],
  },
  {
    id: "gesture",
    title: "Geste réel & ergonomie",
    items: [
      "Posture critique observée",
      "Segment corporel exposé identifié",
      "Écart prescrit/réel associé au défaut",
      "Micro-pauses observées ou absentes",
      "Charge de reprise estimée",
    ],
  },
  {
    id: "qrqc",
    title: "QRQC terrain",
    items: [
      "Produit non conforme isolé",
      "Cause 5M discutée au poste",
      "Action immédiate assignée",
      "Responsable et délai définis",
      "Contrôle d’efficacité planifié",
    ],
  },
];

const TABS = [
  ["executive", "Vue exécutive"],
  ["analysis", "Analyse défauts"],
  ["qrqc", "QRQC terrain"],
  ["actions", "Plan d’actions"],
  ["report", "Rapport"],
];

function riskColor(score) {
  if (score >= 85) return C.red;
  if (score >= 70) return C.orange;
  if (score >= 50) return C.amber;
  return C.green;
}

function riskLabel(score) {
  if (score >= 85) return "CRITIQUE";
  if (score >= 70) return "ÉLEVÉ";
  if (score >= 50) return "MODÉRÉ";
  return "MAÎTRISÉ";
}

function clamp(n, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(n) || 0));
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

function buildReport({ data, selected }) {
  const today = new Date().toLocaleString("fr-FR");
  const rows = data.filtered.map(
    (d) => `
<tr>
<td><b>${d.name}</b></td>
<td>${d.station}</td>
<td>${d.freq}%</td>
<td><b>${d.sev}/100</b></td>
<td>${d.body}</td>
<td>${d.cause}</td>
<td>${d.action}</td>
<td>${d.owner}</td>
</tr>`
  ).join("");

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8"/>
<title>SBM · Rapport Qualité-Ergonomie</title>
<style>
@page{size:A4;margin:12mm}
*{box-sizing:border-box}
body{margin:0;background:#eef3ec;font-family:Arial,Helvetica,sans-serif;color:#14211d;line-height:1.48}
.page{width:210mm;min-height:297mm;margin:0 auto;background:#fff;padding:14mm}
.cover{min-height:255mm;border-radius:24px;padding:28px;color:#f4fff9;background:radial-gradient(circle at 10% 0%,rgba(215,255,54,.26),transparent 34%),linear-gradient(135deg,#06110f,#10271f 62%,#06110f);display:flex;flex-direction:column;justify-content:space-between}
.logo{width:150px;height:78px;object-fit:contain;background:white;border-radius:18px;padding:10px}
.eyebrow{color:#d7ff36;font-size:11px;font-weight:900;letter-spacing:.12em;text-transform:uppercase}
h1{font-size:44px;line-height:.95;letter-spacing:-2px;margin:18px 0 12px}
.sub{max-width:650px;color:rgba(244,255,249,.72);line-height:1.6}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:22px 0}
.kpi{border:1px solid #d8e5dc;border-radius:14px;padding:12px;background:#f8fbf7}
.kpi span{display:block;color:#66766d;font-size:10px;font-weight:900;text-transform:uppercase}
.kpi strong{display:block;margin-top:6px;font-size:22px;color:#10271f}
h2{margin-top:24px;padding-bottom:8px;border-bottom:2px solid #d7ff36;color:#10271f}
.box{border-left:5px solid #ff4f68;background:#fff4f5;border-radius:14px;padding:14px}
table{width:100%;border-collapse:collapse;font-size:10.5px;margin-top:12px}
th{background:#10271f;color:#f4fff9;text-align:left;padding:8px}
td{border:1px solid #d8e5dc;padding:8px;vertical-align:top}
.footer{margin-top:20px;border-top:1px solid #d8e5dc;padding-top:10px;color:#66766d;font-size:10px;display:flex;justify-content:space-between}
@media print{body{background:#fff}.page{margin:0;width:auto;min-height:auto}.cover{border-radius:0}}
</style>
</head>
<body>
<div class="page">
<section class="cover">
<div>
<img class="logo" src="${SBM_LOGO}"/>
<p class="eyebrow">SBM · Qualité Produit · Ergonomie intégrée</p>
<h1>Quality Ergonomics Intelligence</h1>
<p class="sub">Rapport professionnel reliant défauts qualité, gestes réels, risques TMS, QRQC, causes racines, actions correctives et ROI prévention.</p>
<div class="grid">
<div class="kpi"><span>Risque global</span><strong>${data.globalRisk}/100</strong></div>
<div class="kpi"><span>Conformité</span><strong>${data.compliance}%</strong></div>
<div class="kpi"><span>Gravité pondérée</span><strong>${data.weighted}/100</strong></div>
<div class="kpi"><span>ROI estimé</span><strong>${data.roi} u</strong></div>
</div>
</div>
<p style="color:rgba(244,255,249,.62);font-size:12px;">Généré le ${today} · ErgoAI_TMS · SBM Tunisie</p>
</section>

<h2>1. Diagnostic actif</h2>
<div class="box">
<p><b>${selected.name}</b> · ${selected.station} · ${riskLabel(selected.sev)}</p>
<p><b>Fréquence :</b> ${selected.freq}% · <b>Gravité :</b> ${selected.sev}/100 · <b>RPN :</b> ${Math.round(selected.sev * selected.probability * selected.detectability / 10000)}</p>
<p><b>Segment :</b> ${selected.body}</p>
<p><b>Cause :</b> ${selected.cause}</p>
<p><b>Action :</b> ${selected.action}</p>
<p><b>Responsable :</b> ${selected.owner} · <b>Délai :</b> ${selected.due}</p>
</div>

<h2>2. Cartographie défauts, causes et actions</h2>
<table>
<thead><tr><th>Défaut</th><th>Poste</th><th>Fréq.</th><th>Gravité</th><th>Segment</th><th>Cause</th><th>Action</th><th>Responsable</th></tr></thead>
<tbody>${rows}</tbody>
</table>

<h2>3. Recommandations immédiates</h2>
<ol>
<li>Traiter prioritairement les défauts combinant fréquence élevée, gravité forte et faible détectabilité.</li>
<li>Relier chaque non-conformité à une observation du geste réel et à un segment corporel exposé.</li>
<li>Standardiser les actions QRQC avec preuve photo avant/après.</li>
<li>Suivre retouches, rebuts, inconfort, RULA/REBA estimés et ROI prévention.</li>
</ol>

<div class="footer"><span>SBM Tunisie · Qualité-Ergonomie</span><span>ErgoAI_TMS</span></div>
</div>
</body>
</html>`;
}

function Metric({ label, value, note, tone }) {
  return (
    <div className="qei-metric">
      <span>{label}</span>
      <strong style={{ color: tone }}>{value}</strong>
      <small>{note}</small>
    </div>
  );
}

function Card({ title, subtitle, tag, children, className = "" }) {
  return (
    <section className={`qei-card ${className}`}>
      <div className="qei-card-head">
        <div>
          <h3>{title}</h3>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {tag && <b>{tag}</b>}
      </div>
      {children}
    </section>
  );
}

function Header({ data, selected, tab, setTab, exports }) {
  return (
    <header className="qei-header">
      <div className="qei-header-main">
        <div className="qei-brand">
          <img src={SBM_LOGO} alt="SBM Tunisie" />
          <div>
            <p>SBM · QUALITÉ PRODUIT · ERGONOMIE INTÉGRÉE</p>
            <h1>Quality Ergonomics Intelligence</h1>
            <span>Cockpit ultra-fonctionnel : défauts, gestes réels, TMS, QRQC, actions et ROI.</span>
          </div>
        </div>

        <div className="qei-actions">
          <button onClick={exports.json}>JSON</button>
          <button onClick={exports.csv}>Excel</button>
          <button onClick={exports.word}>Word</button>
          <button className="primary" onClick={exports.pdf}>PDF Pro</button>
          <button className="primary" onClick={exports.html}>Rapport HTML</button>
        </div>
      </div>

      <div className="qei-tabs">
        {TABS.map(([id, label]) => (
          <button key={id} className={tab === id ? "active" : ""} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>

      <div className="qei-metrics">
        <Metric label="Risque global" value={`${data.globalRisk}/100`} note={riskLabel(data.globalRisk)} tone={riskColor(data.globalRisk)} />
        <Metric label="Conformité preuves" value={`${data.compliance}%`} note="Checklist terrain" tone={C.lime} />
        <Metric label="Défaut actif" value={`${selected.freq}%`} note={selected.name} tone={C.red} />
        <Metric label="RPN simplifié" value={data.rpn} note="gravité × probabilité × détectabilité" tone={C.amber} />
        <Metric label="ROI estimé" value={`${data.roi} u`} note="gain potentiel" tone={C.mint} />
      </div>
    </header>
  );
}

function DefectRail({ selected, setSelected, filter, setFilter }) {
  const families = ["Tous", ...Array.from(new Set(DEFECTS.map((d) => d.family)))];

  return (
    <aside className="qei-rail">
      <div className="qei-panel-title">
        <h3>Défauts actifs</h3>
        <span>Priorisation</span>
      </div>

      <select value={filter} onChange={(e) => setFilter(e.target.value)} className="qei-select">
        {families.map((f) => <option key={f}>{f}</option>)}
      </select>

      <div className="qei-defects">
        {DEFECTS.filter((d) => filter === "Tous" || d.family === filter).map((d, i) => (
          <button key={d.id} className={selected.id === d.id ? "active" : ""} onClick={() => setSelected(d)}>
            <div>
              <b>{i + 1}. {d.name}</b>
              <span>{d.station} · {d.family}</span>
            </div>
            <strong style={{ color: riskColor(d.sev) }}>{d.freq}%</strong>
          </button>
        ))}
      </div>
    </aside>
  );
}

function Diagnostic({ selected, data }) {
  return (
    <aside className="qei-side">
      <div className="qei-panel-title">
        <h3>Diagnostic actif</h3>
        <span style={{ color: riskColor(selected.sev) }}>{riskLabel(selected.sev)}</span>
      </div>

      <h2>{selected.name}</h2>

      <div className="qei-info-grid">
        <Info label="Poste" value={selected.station} />
        <Info label="Fréquence" value={`${selected.freq}%`} />
        <Info label="Gravité" value={`${selected.sev}/100`} color={riskColor(selected.sev)} />
        <Info label="RPN" value={data.rpn} color={C.amber} />
      </div>

      <Box label="Cause ergonomique" text={selected.cause} />
      <Box label="Action corrective" text={selected.action} highlight />
      <Box label="Preuve terrain attendue" text={selected.evidence} />

      <div className="qei-owner">
        <b>{selected.method}</b>
        <span>{selected.owner} · {selected.due}</span>
      </div>
    </aside>
  );
}

function Info({ label, value, color }) {
  return (
    <div className="qei-info">
      <span>{label}</span>
      <b style={{ color: color || C.ink }}>{value}</b>
    </div>
  );
}

function Box({ label, text, highlight }) {
  return (
    <div className={highlight ? "qei-box highlight" : "qei-box"}>
      <span>{label}</span>
      <p>{text}</p>
    </div>
  );
}

function Checklist({ checked, setChecked }) {
  const total = CHECK_GROUPS.reduce((s, g) => s + g.items.length, 0);
  const done = Object.values(checked).filter(Boolean).length;
  const score = Math.round((done / total) * 100) || 0;

  return (
    <Card title="Checklist opérationnelle" subtitle="Validation terrain pour rendre le rapport exploitable." tag={`${score}%`}>
      <div className="qei-check-layout">
        <div className="qei-gauge" style={{ background: `conic-gradient(${score >= 70 ? C.green : score >= 40 ? C.amber : C.red} ${score * 3.6}deg, rgba(255,255,255,.08) 0deg)` }}>
          <div>
            <strong>{score}%</strong>
            <span>preuves</span>
          </div>
        </div>

        <div className="qei-checks">
          {CHECK_GROUPS.map((g) => (
            <div key={g.id}>
              <b>{g.title}</b>
              {g.items.map((item, i) => {
                const key = `${g.id}-${i}`;
                return (
                  <label key={item} className={checked[key] ? "checked" : ""}>
                    <input type="checkbox" checked={!!checked[key]} onChange={() => setChecked((p) => ({ ...p, [key]: !p[key] }))} />
                    <span>{item}</span>
                  </label>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

function SIPOC() {
  const items = [
    ["S", "Suppliers", "Tissus · accessoires", C.violet],
    ["I", "Inputs", "Bon · outils · opérateurs", C.cyan],
    ["P", "Process", "Réception → Production → QRQC", C.lime],
    ["O", "Outputs", "Produit conforme", C.green],
    ["C", "Customers", "Client · atelier", C.amber],
  ];

  return (
    <Card title="SIPOC visuel" subtitle="Flux qualité textile SBM." tag="Flux">
      <svg viewBox="0 0 760 220" className="qei-svg">
        <defs>
          <marker id="sipocArrowUltra" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
            <path d="M0,0 L0,6 L9,3 z" fill={C.lime} />
          </marker>
        </defs>
        <path d="M62 112 C175 52, 278 176, 380 112 S585 52, 706 112" fill="none" stroke={C.lime} strokeWidth="4" strokeDasharray="10 8" markerEnd="url(#sipocArrowUltra)" />
        {items.map(([k, title, desc, color], i) => {
          const x = 28 + i * 150;
          const y = i % 2 === 0 ? 35 : 120;
          return (
            <g key={k}>
              <rect x={x} y={y} width="126" height="66" rx="16" fill="rgba(255,255,255,.055)" stroke={color} strokeOpacity=".66" />
              <circle cx={x + 25} cy={y + 28} r="17" fill={color} opacity=".18" />
              <text x={x + 25} y={y + 34} textAnchor="middle" fill={color} fontSize="18" fontWeight="950">{k}</text>
              <text x={x + 52} y={y + 26} fill={C.ink} fontSize="11" fontWeight="900">{title}</text>
              <text x={x + 15} y={y + 51} fill={C.muted} fontSize="9.5">{desc}</text>
            </g>
          );
        })}
      </svg>
    </Card>
  );
}

function Pareto({ selected, setSelected }) {
  let cum = 0;
  const total = DEFECTS.reduce((s, d) => s + d.freq, 0);
  const points = DEFECTS.map((d, i) => {
    cum += d.freq;
    return { ...d, x: 48 + i * 82, h: d.freq * 4.4, cum: Math.round((cum / total) * 100) };
  });

  return (
    <Card title="Pareto interactif" subtitle="Défauts dominants et cumul." tag="80/20">
      <svg viewBox="0 0 610 220" className="qei-svg">
        <rect x="28" y="20" width="540" height="158" rx="18" fill="rgba(255,255,255,.035)" stroke={C.line} />
        <polyline points={points.map((p) => `${p.x + 23},${170 - p.cum * 1.15}`).join(" ")} fill="none" stroke={C.lime} strokeWidth="3" />
        {points.map((p, i) => {
          const active = selected.id === p.id;
          return (
            <g key={p.id} onClick={() => setSelected(p)} style={{ cursor: "pointer" }}>
              <rect x={p.x} y={170 - p.h} width="46" height={p.h} rx="11" fill={i < 2 ? C.red : C.mint} opacity={active ? "1" : ".60"} stroke={active ? C.lime : "transparent"} strokeWidth="2" />
              <circle cx={p.x + 23} cy={170 - p.cum * 1.15} r={active ? 7 : 4} fill={active ? C.red : C.lime} />
              <text x={p.x + 23} y={160 - p.h} textAnchor="middle" fill={C.ink} fontSize="10" fontWeight="900">{p.freq}%</text>
              <text x={p.x + 23} y="202" textAnchor="middle" fill={active ? C.lime : C.muted} fontSize="9">{p.name.split(" ")[0]}</text>
            </g>
          );
        })}
      </svg>
    </Card>
  );
}

function Criticality({ selected, setSelected }) {
  return (
    <Card title="Matrice criticité" subtitle="Fréquence × gravité ergonomique." tag={selected.name}>
      <svg viewBox="0 0 610 250" className="qei-svg">
        <defs>
          <linearGradient id="critHeatUltra" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor={C.green} stopOpacity=".18" />
            <stop offset="55%" stopColor={C.amber} stopOpacity=".20" />
            <stop offset="100%" stopColor={C.red} stopOpacity=".34" />
          </linearGradient>
        </defs>
        <rect x="54" y="26" width="500" height="180" rx="20" fill="url(#critHeatUltra)" stroke={C.line} />
        <text x="88" y="52" fill={C.green} fontSize="11" fontWeight="900">Surveillance</text>
        <text x="408" y="52" fill={C.red} fontSize="11" fontWeight="900">Action immédiate</text>
        {DEFECTS.map((d) => {
          const x = 54 + d.freq * 16;
          const y = 206 - d.sev * 1.72;
          const active = selected.id === d.id;
          return (
            <g key={d.id} onClick={() => setSelected(d)} style={{ cursor: "pointer" }}>
              <circle cx={x} cy={y} r={active ? 16 : 10} fill={active ? C.red : riskColor(d.sev)} opacity=".92" stroke={active ? C.ink : "transparent"} />
              <text x={x + 13} y={y - 10} fill={C.ink} fontSize="10" fontWeight="900">{d.freq}%</text>
            </g>
          );
        })}
      </svg>
    </Card>
  );
}

function Ishikawa({ selected }) {
  const branches = [
    ["Main-d’œuvre", "fatigue", C.cyan],
    ["Méthode", selected.method, C.lime],
    ["Machine", "réglage", C.amber],
    ["Matière", "tissu", C.violet],
    ["Milieu", "lumière", C.green],
  ];

  return (
    <Card title="Ishikawa 5M" subtitle="Cause racine qualité-ergo." tag={riskLabel(selected.sev)}>
      <svg viewBox="0 0 610 220" className="qei-svg">
        <defs>
          <marker id="fishArrowUltra" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
            <path d="M0,0 L0,6 L9,3 z" fill={C.red} />
          </marker>
        </defs>
        <line x1="54" y1="110" x2="500" y2="110" stroke={C.red} strokeWidth="4" markerEnd="url(#fishArrowUltra)" />
        <ellipse cx="545" cy="110" rx="50" ry="32" fill="rgba(255,79,104,.12)" stroke={C.red} />
        <text x="545" y="115" textAnchor="middle" fill={C.ink} fontSize="11" fontWeight="900">Défaut</text>
        {branches.map(([t, d, col], i) => {
          const x = 110 + i * 78;
          const top = i % 2 === 0;
          const y2 = top ? 42 : 180;
          return (
            <g key={t}>
              <line x1={x} y1="110" x2={x + 42} y2={y2} stroke={col} strokeWidth="3" />
              <text x={x + 8} y={top ? 34 : 194} fill={col} fontSize="10" fontWeight="900">{t}</text>
              <text x={x + 8} y={top ? 48 : 208} fill={C.muted} fontSize="9">{d}</text>
            </g>
          );
        })}
      </svg>
    </Card>
  );
}

function BodyMap({ selected }) {
  const active = (s) => selected.body.includes(s);
  const zones = [
    ["Cou", 150, 75, active("Cou")],
    ["Épaules", 210, 130, active("Épaules") || active("Épaule")],
    ["Dos", 150, 135, active("Dos")],
    ["Poignet/Main", 92, 150, active("Poignet") || active("Main") || active("Doigts")],
    ["Genoux", 185, 238, active("Genoux")],
  ];

  return (
    <Card title="Body map" subtitle="Segments corporels exposés." tag={selected.body}>
      <svg viewBox="0 0 410 280" className="qei-svg">
        <circle cx="150" cy="45" r="22" fill="rgba(255,255,255,.12)" stroke={C.ink} />
        <path d="M150 70 L150 170" stroke={active("Dos") ? C.red : C.ink} strokeWidth="9" strokeLinecap="round" />
        <path d="M150 100 L92 150" stroke={active("Poignet") || active("Main") || active("Doigts") ? C.red : C.ink} strokeWidth="8" strokeLinecap="round" />
        <path d="M150 100 L210 130" stroke={active("Épaules") || active("Épaule") ? C.red : C.ink} strokeWidth="8" strokeLinecap="round" />
        <path d="M150 170 L112 250" stroke={active("Genoux") ? C.red : C.ink} strokeWidth="8" strokeLinecap="round" />
        <path d="M150 170 L185 250" stroke={active("Genoux") ? C.red : C.ink} strokeWidth="8" strokeLinecap="round" />
        {zones.map(([label, x, y, on]) => (
          <g key={label}>
            <circle cx={x} cy={y} r={on ? 13 : 7} fill={on ? C.red : C.mint} opacity={on ? ".95" : ".32"} />
            <line x1={x + 11} y1={y} x2="300" y2={y} stroke={on ? C.red : C.line2} strokeWidth="1.5" />
            <text x="307" y={y + 4} fill={on ? C.red : C.muted} fontSize="10" fontWeight="800">{label}</text>
          </g>
        ))}
      </svg>
    </Card>
  );
}

function Simulation({ data, target, setTarget, cost, setCost }) {
  return (
    <Card title="Simulation ROI" subtitle="Impact prévention estimé." tag={`${data.roi} u`}>
      <div className="qei-sim">
        <label>
          Réduction cible
          <b>{target}%</b>
          <input type="range" min="0" max="80" value={target} onChange={(e) => setTarget(Number(e.target.value))} />
        </label>
        <label>
          Coût unitaire
          <b>{cost.toFixed(1)} u / point</b>
          <input type="range" min="0.5" max="5" step="0.1" value={cost} onChange={(e) => setCost(Number(e.target.value))} />
        </label>
        <div className="qei-roi">
          <span>Gain potentiel</span>
          <strong>{data.roi} u</strong>
          <small>Défauts × gravité × réduction</small>
        </div>
      </div>
    </Card>
  );
}

function ActionTable({ selected, setSelected, data }) {
  return (
    <Card title="Plan d’action qualité ↔ ergonomie" subtitle="Défaut · cause · action · responsable." tag={`${data.filtered.length} lignes`}>
      <div className="qei-table-wrap">
        <table>
          <thead>
            <tr>
              <th>Défaut</th>
              <th>Poste</th>
              <th>Fréq.</th>
              <th>Gravité</th>
              <th>Segment</th>
              <th>Cause ergonomique</th>
              <th>Action</th>
              <th>Responsable</th>
              <th>Délai</th>
            </tr>
          </thead>
          <tbody>
            {data.filtered.map((d) => (
              <tr key={d.id} onClick={() => setSelected(d)} className={selected.id === d.id ? "active" : ""}>
                <td><b>{d.name}</b></td>
                <td>{d.station}</td>
                <td>{d.freq}%</td>
                <td style={{ color: riskColor(d.sev), fontWeight: 950 }}>{d.sev}/100</td>
                <td>{d.body}</td>
                <td>{d.cause}</td>
                <td>{d.action}</td>
                <td>{d.owner}</td>
                <td>{d.due}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export default function QualityErgonomicsSBM() {
  const [selected, setSelected] = useState(DEFECTS[0]);
  const [checked, setChecked] = useState({});
  const [target, setTarget] = useState(30);
  const [cost, setCost] = useState(1.8);
  const [tab, setTab] = useState("executive");
  const [filter, setFilter] = useState("Tous");

  const data = useMemo(() => {
    const filtered = DEFECTS.filter((d) => filter === "Tous" || d.family === filter);
    const totalChecks = CHECK_GROUPS.reduce((s, g) => s + g.items.length, 0);
    const done = Object.values(checked).filter(Boolean).length;
    const compliance = Math.round((done / totalChecks) * 100) || 0;
    const weighted = Math.round(DEFECTS.reduce((s, d) => s + d.freq * d.sev, 0) / DEFECTS.reduce((s, d) => s + d.freq, 0));
    const rpn = Math.round(selected.sev * selected.probability * selected.detectability / 10000);
    const globalRisk = clamp(Math.round(weighted * 0.66 + rpn * 0.22 + (100 - compliance) * 0.12));
    const roi = Math.round(DEFECTS.reduce((s, d) => s + d.freq * d.sev * cost, 0) * (target / 100));
    return { filtered, compliance, weighted, rpn, globalRisk, roi };
  }, [checked, target, cost, selected, filter]);

  const exports = {
    json: () => downloadFile("SBM_Quality_Ergonomics.json", JSON.stringify({ data, selected, defects: DEFECTS }, null, 2), "application/json;charset=utf-8"),
    csv: () => {
      const rows = [["Défaut", "Poste", "Fréquence", "Gravité", "Segment", "Cause", "Action", "Responsable"], ...data.filtered.map((d) => [d.name, d.station, d.freq, d.sev, d.body, d.cause, d.action, d.owner])];
      downloadFile("SBM_Quality_Ergonomics.csv", rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(";")).join("\n"), "text/csv;charset=utf-8");
    },
    word: () => downloadFile("SBM_Quality_Ergonomics_Report.doc", buildReport({ data, selected }), "application/msword;charset=utf-8"),
    html: () => downloadFile("SBM_Quality_Ergonomics_Report.html", buildReport({ data, selected }), "text/html;charset=utf-8"),
    pdf: () => {
      const w = window.open("", "_blank", "width=1200,height=900");
      if (!w) return;
      w.document.open();
      w.document.write(buildReport({ data, selected }));
      w.document.close();
      setTimeout(() => {
        w.focus();
        w.print();
      }, 600);
    },
  };

  return (
    <main className="qei-page">
      <style>{`
        .qei-page {
          min-height: 100vh;
          padding: 18px;
          color: ${C.ink};
          background:
            radial-gradient(circle at 6% 0%, rgba(215,255,54,.18), transparent 30%),
            radial-gradient(circle at 94% 4%, rgba(99,255,210,.16), transparent 34%),
            linear-gradient(135deg, ${C.bg}, #0b1d18 52%, #050807);
          font-family: Inter, ui-sans-serif, system-ui, Segoe UI, Arial, sans-serif;
        }
        .qei-shell { max-width: 1640px; margin: 0 auto; display: grid; gap: 16px; }
        .qei-header {
          border: 1px solid ${C.line};
          border-radius: 30px;
          padding: 18px;
          background: linear-gradient(135deg, rgba(255,255,255,.085), rgba(255,255,255,.025)), linear-gradient(135deg, rgba(18,43,35,.96), rgba(6,17,15,.92));
          box-shadow: 0 28px 90px rgba(0,0,0,.34), inset 0 1px 0 rgba(255,255,255,.08);
        }
        .qei-header-main { display: flex; justify-content: space-between; gap: 18px; flex-wrap: wrap; }
        .qei-brand { display: flex; align-items: center; gap: 16px; }
        .qei-brand img { width: 76px; height: 76px; object-fit: contain; background: #fff; border-radius: 20px; padding: 8px; box-shadow: 0 18px 42px rgba(0,0,0,.24); }
        .qei-brand p { margin: 0 0 7px; color: ${C.lime}; font-weight: 950; font-size: 12px; letter-spacing: .1em; }
        .qei-brand h1 { margin: 0; font-size: clamp(34px, 4vw, 62px); line-height: .92; letter-spacing: -.06em; }
        .qei-brand span { display: block; margin-top: 8px; max-width: 880px; color: ${C.muted}; line-height: 1.5; }
        .qei-actions { display: flex; flex-wrap: wrap; gap: 10px; align-content: start; }
        .qei-actions button, .qei-tabs button {
          border: 1px solid ${C.line};
          background: rgba(255,255,255,.06);
          color: ${C.ink};
          border-radius: 999px;
          padding: 10px 14px;
          font-weight: 900;
          cursor: pointer;
        }
        .qei-actions button.primary, .qei-tabs button.active { color: ${C.bg}; background: linear-gradient(135deg, ${C.lime}, ${C.mint}); }
        .qei-tabs { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 16px; }
        .qei-metrics { margin-top: 16px; display: grid; grid-template-columns: repeat(5, minmax(145px, 1fr)); gap: 12px; }
        .qei-metric, .qei-card, .qei-rail, .qei-side, .qei-info {
          border: 1px solid ${C.line};
          background: linear-gradient(145deg, rgba(18,43,35,.90), rgba(6,17,15,.82));
          box-shadow: 0 18px 55px rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.06);
        }
        .qei-metric { border-radius: 20px; padding: 14px; }
        .qei-metric span, .qei-info span { display: block; color: ${C.muted}; font-size: 12px; font-weight: 850; }
        .qei-metric strong { display: block; margin-top: 6px; font-size: 28px; letter-spacing: -.04em; }
        .qei-metric small { color: ${C.soft}; font-size: 12px; }
        .qei-grid { display: grid; grid-template-columns: 300px minmax(0, 1fr) 360px; gap: 16px; align-items: start; }
        .qei-rail, .qei-side, .qei-card { border-radius: 24px; padding: 16px; }
        .qei-panel-title, .qei-card-head { display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; margin-bottom: 12px; }
        .qei-panel-title h3, .qei-card-head h3 { margin: 0; font-size: 18px; letter-spacing: -.02em; }
        .qei-panel-title span, .qei-card-head b { color: ${C.lime}; font-size: 12px; font-weight: 950; border: 1px solid ${C.line}; border-radius: 999px; padding: 6px 9px; background: rgba(215,255,54,.08); }
        .qei-card-head p { color: ${C.muted}; font-size: 13px; margin: 5px 0 0; line-height: 1.4; }
        .qei-select { width: 100%; margin-bottom: 12px; padding: 10px; border-radius: 14px; border: 1px solid ${C.line}; background: ${C.bg2}; color: ${C.ink}; font-weight: 800; }
        .qei-defects { display: grid; gap: 10px; }
        .qei-defects button {
          border: 1px solid rgba(255,255,255,.10);
          background: rgba(255,255,255,.045);
          color: ${C.ink};
          border-radius: 18px;
          padding: 12px;
          display: flex;
          justify-content: space-between;
          gap: 10px;
          text-align: left;
          cursor: pointer;
        }
        .qei-defects button.active { border-color: ${C.lime}; background: rgba(215,255,54,.12); }
        .qei-defects b { display: block; font-size: 13px; }
        .qei-defects span { color: ${C.muted}; font-size: 12px; }
        .qei-workspace { display: grid; gap: 16px; }
        .qei-visual-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .qei-svg { width: 100%; height: auto; display: block; }
        .qei-side h2 { margin: 12px 0; font-size: 32px; line-height: 1; letter-spacing: -.04em; }
        .qei-info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .qei-info { border-radius: 16px; padding: 12px; }
        .qei-info b { display: block; margin-top: 5px; font-size: 15px; }
        .qei-box, .qei-owner, .qei-roi {
          margin-top: 12px;
          border: 1px solid rgba(255,255,255,.10);
          background: rgba(255,255,255,.045);
          border-radius: 18px;
          padding: 12px;
        }
        .qei-box.highlight { border-color: ${C.line}; background: rgba(215,255,54,.08); }
        .qei-box span, .qei-roi span, .qei-roi small { color: ${C.muted}; font-size: 12px; font-weight: 900; }
        .qei-box p { color: ${C.ink}; line-height: 1.45; margin: 7px 0 0; font-size: 13px; }
        .qei-owner { display: flex; justify-content: space-between; gap: 10px; align-items: center; }
        .qei-owner b { color: ${C.lime}; }
        .qei-owner span { color: ${C.muted}; font-size: 12px; }
        .qei-check-layout { display: grid; grid-template-columns: 130px 1fr; gap: 16px; }
        .qei-gauge { width: 118px; height: 118px; border-radius: 50%; display: grid; place-items: center; }
        .qei-gauge div { width: 82px; height: 82px; border-radius: 50%; background: ${C.bg}; display: grid; place-items: center; text-align: center; }
        .qei-gauge strong { font-size: 22px; }
        .qei-gauge span { color: ${C.muted}; font-size: 11px; }
        .qei-checks { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
        .qei-checks > div { border: 1px solid rgba(255,255,255,.10); border-radius: 18px; padding: 12px; background: rgba(255,255,255,.035); }
        .qei-checks b { display: block; margin-bottom: 8px; color: ${C.lime}; }
        .qei-checks label { display: flex; gap: 8px; color: ${C.muted}; font-size: 12px; line-height: 1.35; margin: 7px 0; }
        .qei-checks label.checked { color: ${C.ink}; }
        .qei-sim { display: grid; gap: 12px; }
        .qei-sim label { display: grid; gap: 6px; color: ${C.muted}; font-size: 13px; font-weight: 850; }
        .qei-sim label b { color: ${C.lime}; font-size: 18px; }
        .qei-roi strong { display: block; color: ${C.lime}; font-size: 30px; margin: 4px 0; }
        .qei-table-wrap { overflow: auto; }
        table { width: 100%; min-width: 1150px; border-collapse: separate; border-spacing: 0 8px; }
        th { text-align: left; color: ${C.muted}; font-size: 12px; padding: 0 10px; }
        td { padding: 12px 10px; color: ${C.muted}; background: rgba(255,255,255,.045); border-top: 1px solid rgba(255,255,255,.08); border-bottom: 1px solid rgba(255,255,255,.08); font-size: 13px; }
        tr.active td { background: rgba(215,255,54,.10); color: ${C.ink}; }
        @media (max-width: 1250px) {
          .qei-grid { grid-template-columns: 1fr; }
          .qei-visual-grid, .qei-checks { grid-template-columns: 1fr; }
          .qei-metrics { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>

      <div className="qei-shell">
        <Header data={data} selected={selected} tab={tab} setTab={setTab} exports={exports} />

        <div className="qei-grid">
          <DefectRail selected={selected} setSelected={setSelected} filter={filter} setFilter={setFilter} />

          <section className="qei-workspace">
            {tab === "executive" && (
              <>
                <div className="qei-visual-grid">
                  <SIPOC />
                  <Pareto selected={selected} setSelected={setSelected} />
                </div>
                <div className="qei-visual-grid">
                  <Criticality selected={selected} setSelected={setSelected} />
                  <Simulation data={data} target={target} setTarget={setTarget} cost={cost} setCost={setCost} />
                </div>
              </>
            )}

            {tab === "analysis" && (
              <>
                <div className="qei-visual-grid">
                  <Ishikawa selected={selected} />
                  <BodyMap selected={selected} />
                </div>
                <ActionTable selected={selected} setSelected={setSelected} data={data} />
              </>
            )}

            {tab === "qrqc" && <Checklist checked={checked} setChecked={setChecked} />}

            {tab === "actions" && <ActionTable selected={selected} setSelected={setSelected} data={data} />}

            {tab === "report" && (
              <Card title="Rapport professionnel" subtitle="Exports prêts pour direction, qualité, HSE et ergonomie." tag="A4">
                <div className="qei-visual-grid">
                  <Metric label="Risque global" value={`${data.globalRisk}/100`} note={riskLabel(data.globalRisk)} tone={riskColor(data.globalRisk)} />
                  <Metric label="Rapport" value="PDF / Word" note="Avec logo SBM" tone={C.lime} />
                </div>
                <div className="qei-actions" style={{ marginTop: 16 }}>
                  <button className="primary" onClick={exports.pdf}>Générer PDF Pro</button>
                  <button onClick={exports.word}>Télécharger Word</button>
                  <button onClick={exports.html}>Télécharger HTML</button>
                </div>
              </Card>
            )}
          </section>

          <Diagnostic selected={selected} data={data} />
        </div>
      </div>
    </main>
  );
}
