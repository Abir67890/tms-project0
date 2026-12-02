"use client";

import React, { useMemo, useState } from "react";

const SBM_LOGO = "/brand/sbm-logo.png";

const C = {
  bg: "#06110f",
  bg2: "#0b1b16",
  panel: "#0f241f",
  panel2: "#132f27",
  ink: "#f2fff8",
  muted: "rgba(242,255,248,.72)",
  soft: "rgba(242,255,248,.52)",
  line: "rgba(215,255,54,.23)",
  line2: "rgba(99,255,210,.24)",
  lime: "#d7ff36",
  mint: "#63ffd2",
  cyan: "#7bdfff",
  red: "#ff4f68",
  orange: "#ff9b5c",
  amber: "#ffd166",
  green: "#59ffa0",
  violet: "#b99cff",
};

const DEFECTS = [
  {
    id: "dimension",
    name: "Dimension incorrecte",
    station: "Coupe textile",
    freq: 28,
    sev: 92,
    body: "Dos · Épaules · Cou",
    cause: "Flexion du tronc, fatigue visuelle, repérage instable et ajustements répétés.",
    action: "Table réglable, gabarit dimensionnel, double contrôle visuel.",
    method: "SIPOC + 5M + PDCA",
    prevention: "Stabiliser les repères, réduire la flexion, améliorer l’éclairage local.",
    quick: "Gabarit + double mesure",
  },
  {
    id: "couture",
    name: "Couture irrégulière",
    station: "Assemblage",
    freq: 22,
    sev: 86,
    body: "Poignet · Doigts · Cou",
    cause: "Déviation du poignet, cadence élevée, tension fil et manque de micro-pauses.",
    action: "Support avant-bras, réglage machine, rotation courte des tâches.",
    method: "DMAIC",
    prevention: "Maintenir poignet neutre, réduire gestes répétitifs, programmer micro-pauses.",
    quick: "Support avant-bras",
  },
  {
    id: "plis",
    name: "Plis mal formés",
    station: "Finition",
    freq: 18,
    sev: 78,
    body: "Main · Épaule · Cou",
    cause: "Gestes fins répétitifs, fatigue attentionnelle, standard visuel insuffisant.",
    action: "Standard photo, formation geste, auto-contrôle première pièce.",
    method: "PDCA",
    prevention: "Stabiliser le geste, réduire reprises, renforcer feedback opérateur.",
    quick: "Standard photo",
  },
  {
    id: "tache",
    name: "Tache / salissure",
    station: "Repassage",
    freq: 13,
    sev: 70,
    body: "Épaules · Dos",
    cause: "Manipulation excessive, flux propre-sale mélangé, chariot encombré.",
    action: "Flux propre-sale, chariot adapté, zone d’attente dédiée.",
    method: "5S + 5M",
    prevention: "Réduire manutentions inutiles, torsions et reprises produit.",
    quick: "Séparation flux",
  },
  {
    id: "emballage",
    name: "Mauvais emballage",
    station: "Emballage",
    freq: 11,
    sev: 66,
    body: "Dos · Genoux · Épaules",
    cause: "Hauteur table non adaptée, manque d’espace, flexion et torsion.",
    action: "Réorganisation poste, table à bonne hauteur, standard colisage.",
    method: "Lean 5S",
    prevention: "Réduire flexion lombaire, déplacements inutiles et manipulations forcées.",
    quick: "Table hauteur utile",
  },
  {
    id: "retouche",
    name: "Retouche répétée",
    station: "Tous postes",
    freq: 8,
    sev: 95,
    body: "Fatigue globale",
    cause: "Défaut amont, surcharge, pression cadence, absence QRQC rapide.",
    action: "QRQC quotidien, preuve photo, analyse amont, standardisation.",
    method: "QRQC + DMAIC",
    prevention: "Réduire reprises, charge mentale et fatigue cumulée en fin de poste.",
    quick: "QRQC quotidien",
  },
];

const FLOW = [
  ["reception", "Réception", "Matières · tissus · accessoires"],
  ["appro", "Approvisionnement", "Préparer et acheminer vers postes"],
  ["ligne", "Contrôle en ligne", "Première pièce · cadence · geste réel"],
  ["final", "Contrôle final", "Produit fini · conformité"],
  ["nc", "Non-conformité", "Isolement · analyse · décision"],
  ["qrqc", "QRQC Ergo", "Correction courte terrain"],
  ["reporting", "Reporting", "Suivi défauts · TMS · ROI"],
];

const CHECKS = {
  reception: [
    "Référence lot vérifiée",
    "Quantité conforme",
    "Défaut matière photographié",
    "Lot douteux isolé",
    "Écart fournisseur tracé",
  ],
  appro: [
    "Bon poste identifié",
    "Dimensions vérifiées",
    "Outils prêts",
    "Rupture flux signalée",
    "Acheminement sans encombrement",
  ],
  ligne: [
    "Première pièce contrôlée",
    "Posture opérateur observée",
    "Micro-arrêts notés",
    "Retouche immédiate repérée",
    "Écart prescrit/réel identifié",
  ],
  final: [
    "Contrôle esthétique terminé",
    "Contrôle dimensionnel terminé",
    "Défaut qualifié",
    "Décision retouche/rebut validée",
    "Trace qualité enregistrée",
  ],
  nc: [
    "Produit isolé",
    "Poste source identifié",
    "Cause ergonomique associée",
    "Action corrective ouverte",
    "Responsable désigné",
  ],
  qrqc: [
    "5 Pourquoi lancé",
    "Cause 5M validée",
    "Action immédiate assignée",
    "Standard visuel mis à jour",
    "Efficacité vérifiée",
  ],
  reporting: [
    "Défauts récurrents suivis",
    "Actions ouvertes suivies",
    "ROI estimé",
    "RULA/REBA estimés",
    "Rapport exporté",
  ],
};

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

function pct(n) {
  return `${Math.round(n)}%`;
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

function Card({ children, className = "" }) {
  return <section className={`qe-card ${className}`}>{children}</section>;
}

function SectionHead({ title, subtitle, tag }) {
  return (
    <div className="qe-section-head">
      <div>
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {tag && <b>{tag}</b>}
    </div>
  );
}

function Kpi({ label, value, note, color }) {
  return (
    <div className="qe-kpi">
      <span>{label}</span>
      <strong style={{ color }}>{value}</strong>
      <small>{note}</small>
    </div>
  );
}

function SipocDiagram() {
  const items = [
    ["S", "Suppliers", "Tissus · accessoires", C.violet],
    ["I", "Inputs", "Bon · outils · opérateurs", C.cyan],
    ["P", "Process", "Réception → production → QRQC", C.lime],
    ["O", "Outputs", "Produit conforme · standards", C.green],
    ["C", "Customers", "Client · atelier · direction", C.amber],
  ];

  return (
    <Card>
      <SectionHead title="SIPOC · Flux qualité SBM" subtitle="Vue synthétique du flux produit et de la boucle QRQC." tag="Flux" />
      <svg viewBox="0 0 900 260" className="qe-svg">
        <defs>
          <marker id="sipocArrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
            <path d="M0,0 L0,6 L9,3 z" fill={C.lime} />
          </marker>
        </defs>
        <path
          d="M84 135 C220 54, 350 210, 452 135 S690 60, 818 135"
          fill="none"
          stroke={C.lime}
          strokeWidth="4"
          strokeDasharray="10 9"
          markerEnd="url(#sipocArrow)"
        />
        {items.map(([k, title, desc, color], i) => {
          const x = 42 + i * 175;
          const y = i % 2 === 0 ? 48 : 145;
          return (
            <g key={k}>
              <rect x={x} y={y} width="146" height="78" rx="18" fill="rgba(255,255,255,.055)" stroke={color} strokeOpacity=".68" />
              <circle cx={x + 28} cy={y + 30} r="19" fill={color} opacity=".18" />
              <text x={x + 28} y={y + 37} textAnchor="middle" fill={color} fontSize="21" fontWeight="950">{k}</text>
              <text x={x + 58} y={y + 28} fill={C.ink} fontSize="13" fontWeight="900">{title}</text>
              <foreignObject x={x + 15} y={y + 42} width="118" height="30">
                <div style={{ color: C.muted, fontSize: 10.5, lineHeight: 1.25, fontWeight: 700 }}>{desc}</div>
              </foreignObject>
            </g>
          );
        })}
      </svg>
    </Card>
  );
}

function ParetoDiagram({ selected, setSelected }) {
  let cum = 0;
  const total = DEFECTS.reduce((s, d) => s + d.freq, 0);
  const points = DEFECTS.map((d, i) => {
    cum += d.freq;
    return { ...d, cum: Math.round((cum / total) * 100), x: 66 + i * 96, h: d.freq * 5 };
  });

  return (
    <Card>
      <SectionHead title="Pareto · défauts dominants" subtitle="Clique sur une barre pour actualiser le diagnostic." tag="80/20" />
      <svg viewBox="0 0 680 270" className="qe-svg">
        <rect x="38" y="28" width="590" height="190" rx="18" fill="rgba(255,255,255,.035)" stroke={C.line} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1="52" y1={198 - i * 42} x2="612" y2={198 - i * 42} stroke="rgba(255,255,255,.08)" />
        ))}
        <polyline points={points.map((p) => `${p.x + 25},${202 - p.cum * 1.45}`).join(" ")} fill="none" stroke={C.lime} strokeWidth="3" />
        {points.map((p, i) => {
          const active = selected.id === p.id;
          return (
            <g key={p.id} onClick={() => setSelected(p)} style={{ cursor: "pointer" }}>
              <rect
                x={p.x}
                y={202 - p.h}
                width="50"
                height={p.h}
                rx="12"
                fill={i < 2 ? C.red : C.mint}
                opacity={active ? "1" : ".62"}
                stroke={active ? C.lime : "transparent"}
                strokeWidth="2"
              />
              <circle cx={p.x + 25} cy={202 - p.cum * 1.45} r={active ? 7 : 4} fill={active ? C.red : C.lime} />
              <text x={p.x + 25} y={193 - p.h} textAnchor="middle" fill={C.ink} fontSize="11" fontWeight="900">{p.freq}%</text>
              <text x={p.x + 25} y="242" textAnchor="middle" fill={active ? C.lime : C.muted} fontSize="10">{p.name.split(" ")[0]}</text>
            </g>
          );
        })}
      </svg>
    </Card>
  );
}

function IshikawaDiagram({ selected }) {
  const branches = [
    ["Main-d’œuvre", "Fatigue · cadence", C.cyan],
    ["Méthode", selected.method, C.lime],
    ["Machine", "Réglage · outil", C.amber],
    ["Matière", "Poids · glisse", C.violet],
    ["Milieu", "Lumière · espace", C.green],
  ];

  return (
    <Card>
      <SectionHead title="Ishikawa 5M · cause racine" subtitle="Lecture courte de la cause qualité–ergonomie." tag={riskLabel(selected.sev)} />
      <svg viewBox="0 0 780 285" className="qe-svg">
        <defs>
          <marker id="fishArrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
            <path d="M0,0 L0,6 L9,3 z" fill={C.red} />
          </marker>
        </defs>
        <line x1="72" y1="145" x2="610" y2="145" stroke={C.red} strokeWidth="4" markerEnd="url(#fishArrow)" />
        <ellipse cx="682" cy="145" rx="68" ry="42" fill="rgba(255,79,104,.12)" stroke={C.red} />
        <text x="682" y="141" textAnchor="middle" fill={C.ink} fontSize="13" fontWeight="900">Défaut</text>
        <text x="682" y="162" textAnchor="middle" fill={C.red} fontSize="11">+ TMS</text>
        {branches.map(([t, d, col], i) => {
          const x = 138 + i * 92;
          const top = i % 2 === 0;
          const y2 = top ? 56 : 232;
          return (
            <g key={t}>
              <line x1={x} y1="145" x2={x + 54} y2={y2} stroke={col} strokeWidth="3" />
              <rect x={x - 18} y={top ? 18 : 220} width="130" height="44" rx="13" fill="rgba(255,255,255,.055)" stroke={col} strokeOpacity=".48" />
              <text x={x + 47} y={top ? 37 : 239} textAnchor="middle" fill={col} fontSize="11" fontWeight="900">{t}</text>
              <text x={x + 47} y={top ? 54 : 256} textAnchor="middle" fill={C.muted} fontSize="9">{d}</text>
            </g>
          );
        })}
      </svg>
    </Card>
  );
}

function MethodMap({ progress }) {
  const steps = ["Define", "Measure", "Analyze", "Improve", "Control"];
  const active = Math.min(4, Math.floor(progress / 20));

  return (
    <Card>
      <SectionHead title="PDCA × DMAIC" subtitle="Roadmap de maîtrise et standardisation." tag={pct(progress)} />
      <div className="qe-method">
        <div className="qe-donut" style={{ background: `conic-gradient(${C.lime} ${progress * 3.6}deg, rgba(255,255,255,.08) 0deg)` }}>
          <div>
            <strong>PDCA</strong>
            <span>{progress}%</span>
          </div>
        </div>
        <div className="qe-pipeline">
          {steps.map((s, i) => (
            <div key={s} className={i <= active ? "on" : ""}>
              <i>{i + 1}</i>
              <span>{s}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

function CriticalityMap({ selected, setSelected }) {
  return (
    <Card className="wide">
      <SectionHead title="Matrice criticité · fréquence × gravité" subtitle="Priorise les actions immédiates." tag={selected.name} />
      <svg viewBox="0 0 760 330" className="qe-svg">
        <defs>
          <linearGradient id="heat" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor={C.green} stopOpacity=".18" />
            <stop offset="55%" stopColor={C.amber} stopOpacity=".20" />
            <stop offset="100%" stopColor={C.red} stopOpacity=".32" />
          </linearGradient>
        </defs>
        <rect x="72" y="30" width="580" height="240" rx="22" fill="url(#heat)" stroke={C.line} />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <line x1={72 + i * 145} y1="30" x2={72 + i * 145} y2="270" stroke="rgba(255,255,255,.08)" />
            <line x1="72" y1={30 + i * 60} x2="652" y2={30 + i * 60} stroke="rgba(255,255,255,.08)" />
          </g>
        ))}
        <text x="128" y="58" fill={C.green} fontSize="12" fontWeight="900">Surveillance</text>
        <text x="480" y="58" fill={C.red} fontSize="12" fontWeight="900">Action immédiate</text>
        {DEFECTS.map((d) => {
          const x = 72 + d.freq * 18;
          const y = 270 - d.sev * 2.25;
          const active = selected.id === d.id;
          return (
            <g key={d.id} onClick={() => setSelected(d)} style={{ cursor: "pointer" }}>
              <circle cx={x} cy={y} r={active ? 17 : 11} fill={active ? C.red : riskColor(d.sev)} opacity=".92" stroke={active ? C.ink : "transparent"} />
              <text x={x + 14} y={y - 12} fill={C.ink} fontSize="10" fontWeight="900">{d.freq}%</text>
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
    ["Cou", 150, 82, active("Cou")],
    ["Épaules", 212, 158, active("Épaules") || active("Épaule")],
    ["Dos", 150, 135, active("Dos")],
    ["Poignet/Main", 92, 158, active("Poignet") || active("Main") || active("Doigts")],
    ["Genoux", 188, 278, active("Genoux")],
  ];

  return (
    <Card>
      <SectionHead title="Body map · exposition" subtitle="Segments corporels associés au défaut actif." />
      <svg viewBox="0 0 420 320" className="qe-svg">
        <circle cx="150" cy="48" r="24" fill="rgba(255,255,255,.12)" stroke={C.ink} />
        <path d="M150 74 L150 178" stroke={active("Dos") ? C.red : C.ink} strokeWidth="10" strokeLinecap="round" />
        <path d="M150 104 L92 158" stroke={active("Poignet") || active("Main") || active("Doigts") ? C.red : C.ink} strokeWidth="9" strokeLinecap="round" />
        <path d="M150 104 L212 158" stroke={active("Épaules") || active("Épaule") ? C.red : C.ink} strokeWidth="9" strokeLinecap="round" />
        <path d="M150 178 L112 278" stroke={active("Genoux") ? C.red : C.ink} strokeWidth="9" strokeLinecap="round" />
        <path d="M150 178 L188 278" stroke={active("Genoux") ? C.red : C.ink} strokeWidth="9" strokeLinecap="round" />
        {zones.map(([label, x, y, on]) => (
          <g key={label}>
            <circle cx={x} cy={y} r={on ? 14 : 7} fill={on ? C.red : C.mint} opacity={on ? ".95" : ".32"} />
            <line x1={x + 12} y1={y} x2="310" y2={y} stroke={on ? C.red : C.line2} strokeWidth="1.5" />
            <text x="318" y={y + 4} fill={on ? C.red : C.muted} fontSize="11" fontWeight="800">{label}</text>
          </g>
        ))}
      </svg>
    </Card>
  );
}

function WorkstationMap({ selected }) {
  return (
    <Card>
      <SectionHead title="Visual twin · poste textile" subtitle="Poste, textile, opérateur et point de contrainte." />
      <svg viewBox="0 0 560 320" className="qe-svg">
        <path d="M70 230 L380 160 L500 220 L190 292 Z" fill="rgba(99,255,210,.10)" stroke={C.line2} />
        <path d="M110 150 L410 102 L486 142 L184 194 Z" fill="rgba(255,255,255,.055)" stroke={C.line2} />
        <path d="M140 160 C220 120, 280 185, 360 136 S450 130, 482 152" fill="none" stroke={C.cyan} strokeWidth="3" strokeDasharray="8 6" />
        <g transform="translate(270 58)">
          <circle cx="0" cy="0" r="20" fill="rgba(255,255,255,.14)" stroke={C.ink} />
          <path d="M0 22 L0 104" stroke={selected.body.includes("Dos") ? C.red : C.ink} strokeWidth="7" strokeLinecap="round" />
          <path d="M0 50 L-56 102" stroke={selected.body.includes("Épaules") ? C.red : C.ink} strokeWidth="7" strokeLinecap="round" />
          <path d="M0 50 L66 100" stroke={selected.body.includes("Poignet") || selected.body.includes("Main") ? C.red : C.ink} strokeWidth="7" strokeLinecap="round" />
          <circle cx="-56" cy="102" r="10" fill={C.red} opacity=".9" />
          <circle cx="66" cy="100" r="10" fill={C.red} opacity=".9" />
        </g>
        <rect x="372" y="40" width="150" height="62" rx="16" fill="rgba(255,79,104,.10)" stroke={C.red} />
        <text x="447" y="66" textAnchor="middle" fill={C.red} fontSize="11" fontWeight="900">Risque actif</text>
        <text x="447" y="86" textAnchor="middle" fill={C.ink} fontSize="10">{selected.name}</text>
      </svg>
    </Card>
  );
}

function buildReportHTML({ data, selected }) {
  const today = new Date().toLocaleString("fr-FR");
  const rows = DEFECTS.map((d) => `
    <tr>
      <td><b>${d.name}</b></td>
      <td>${d.station}</td>
      <td>${d.freq}%</td>
      <td><b>${d.sev}/100</b></td>
      <td>${d.body}</td>
      <td>${d.cause}</td>
      <td>${d.action}</td>
    </tr>
  `).join("");

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8"/>
<title>SBM · Rapport Qualité-Ergonomie</title>
<style>
@page { size: A4; margin: 12mm; }
body { margin:0; font-family: Arial, Helvetica, sans-serif; color:#17211d; background:#eef3ec; }
.page { width:210mm; min-height:297mm; margin:0 auto; background:#fff; padding:14mm; }
.cover {
  min-height:260mm; border-radius:24px; padding:26px; color:#ecfff7;
  background: radial-gradient(circle at 10% 0%, rgba(215,255,54,.28), transparent 35%),
              linear-gradient(135deg,#07110f,#10271f 62%,#07110f);
  display:flex; flex-direction:column; justify-content:space-between;
}
.logo { width:155px; height:78px; object-fit:contain; background:#fff; border-radius:18px; padding:10px; }
.eyebrow { color:#d7ff36; font-weight:900; letter-spacing:.12em; text-transform:uppercase; font-size:11px; }
h1 { font-size:44px; line-height:.95; letter-spacing:-2px; margin:18px 0 12px; }
.sub { color:rgba(236,255,247,.72); max-width:640px; font-size:15px; line-height:1.6; }
.grid { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin:18px 0; }
.kpi { border:1px solid #d8e5dc; border-radius:14px; padding:12px; background:#f8fbf7; }
.kpi span { display:block; color:#66766d; font-size:10px; font-weight:900; text-transform:uppercase; }
.kpi strong { display:block; margin-top:6px; font-size:22px; color:#0f2a23; }
h2 { margin-top:24px; padding-bottom:8px; border-bottom:2px solid #d7ff36; color:#0f2a23; }
.box { border-left:5px solid #ff4f68; background:#fff4f5; border-radius:14px; padding:14px; }
table { width:100%; border-collapse:collapse; font-size:11px; margin-top:12px; }
th { background:#0f2a23; color:#ecfff7; text-align:left; padding:8px; }
td { border:1px solid #d8e5dc; padding:8px; vertical-align:top; }
tr:nth-child(even) td { background:#f7faf5; }
.footer { margin-top:20px; padding-top:10px; border-top:1px solid #d8e5dc; font-size:10px; color:#66766d; display:flex; justify-content:space-between; }
@media print { body{background:#fff}.page{margin:0;width:auto;min-height:auto}.cover{border-radius:0;} }
</style>
</head>
<body>
<div class="page">
<section class="cover">
  <div>
    <img class="logo" src="${SBM_LOGO}" />
    <p class="eyebrow">SBM · Qualité Produit · Ergonomie intégrée</p>
    <h1>Quality Ergonomics Intelligence</h1>
    <p class="sub">Rapport professionnel reliant défauts qualité, gestes réels, risques TMS, QRQC, causes racines et ROI prévention.</p>
    <div class="grid">
      <div class="kpi"><span>Risque</span><strong>${data.risk}/100</strong></div>
      <div class="kpi"><span>Avancement</span><strong>${data.avg}%</strong></div>
      <div class="kpi"><span>Gravité</span><strong>${data.weighted}/100</strong></div>
      <div class="kpi"><span>ROI</span><strong>${data.roi} u</strong></div>
    </div>
  </div>
  <p style="color:rgba(236,255,247,.62);font-size:12px;">Généré le ${today} · ErgoAI_TMS Cockpit</p>
</section>

<h2>1. Résumé exécutif</h2>
<p>Le diagnostic actif concerne <b>${selected.name}</b> au poste <b>${selected.station}</b>. Niveau : <b>${riskLabel(selected.sev)}</b>.</p>
<div class="box">
  <p><b>Fréquence :</b> ${selected.freq}% · <b>Gravité :</b> ${selected.sev}/100</p>
  <p><b>Segment :</b> ${selected.body}</p>
  <p><b>Cause :</b> ${selected.cause}</p>
  <p><b>Action :</b> ${selected.action}</p>
  <p><b>Prévention :</b> ${selected.prevention}</p>
</div>

<h2>2. Cartographie défauts, causes et actions</h2>
<table>
<thead><tr><th>Défaut</th><th>Poste</th><th>Fréq.</th><th>Gravité</th><th>Segment</th><th>Cause</th><th>Action</th></tr></thead>
<tbody>${rows}</tbody>
</table>

<h2>3. Recommandations prioritaires</h2>
<ol>
<li>Traiter les défauts fréquence élevée × gravité forte.</li>
<li>Relier chaque non-conformité à une observation du geste réel.</li>
<li>Mettre à jour les standards visuels avec preuves photo avant/après.</li>
<li>Suivre les indicateurs : retouches, rebuts, inconfort, RULA/REBA et ROI.</li>
</ol>

<div class="footer"><span>SBM Tunisie · Qualité-Ergonomie</span><span>ErgoAI_TMS</span></div>
</div>
</body>
</html>`;
}

export default function QualityErgonomicsSBM() {
  const [selected, setSelected] = useState(DEFECTS[0]);
  const [activeFlow, setActiveFlow] = useState("ligne");
  const [checked, setChecked] = useState({});
  const [target, setTarget] = useState(30);
  const [cost, setCost] = useState(1.8);
  const [progress, setProgress] = useState(48);

  const activeChecks = CHECKS[activeFlow] || [];

  const data = useMemo(() => {
    const flowRows = FLOW.map(([id, name, desc]) => {
      const arr = CHECKS[id] || [];
      const done = arr.filter((_, i) => checked[id + "-" + i]).length;
      const completion = Math.round((done / arr.length) * 100) || 0;
      return { id, name, desc, total: arr.length, done, completion, risk: Math.min(100, 100 - completion + 20) };
    });
    const avg = Math.round(flowRows.reduce((s, r) => s + r.completion, 0) / flowRows.length);
    const risk = Math.round(flowRows.reduce((s, r) => s + r.risk, 0) / flowRows.length);
    const open = flowRows.reduce((s, r) => s + (r.total - r.done), 0);
    const weighted = Math.round(DEFECTS.reduce((s, d) => s + d.freq * d.sev, 0) / DEFECTS.reduce((s, d) => s + d.freq, 0));
    const roi = Math.round(DEFECTS.reduce((s, d) => s + d.freq * d.sev * cost, 0) * (target / 100));
    return { flowRows, avg, risk, open, weighted, roi };
  }, [checked, target, cost]);

  function toggleCheck(i) {
    const key = activeFlow + "-" + i;
    setChecked((p) => ({ ...p, [key]: !p[key] }));
  }

  function exportJSON() {
    downloadFile("SBM_Quality_Ergonomics.json", JSON.stringify({ data, selected, defects: DEFECTS }, null, 2), "application/json;charset=utf-8");
  }

  function exportCSV() {
    const rows = [["Défaut","Poste","Fréquence","Gravité","Segment","Cause","Action"], ...DEFECTS.map(d => [d.name,d.station,d.freq,d.sev,d.body,d.cause,d.action])];
    downloadFile("SBM_Quality_Ergonomics.csv", rows.map(r => r.map(x => `"${String(x).replace(/"/g,'""')}"`).join(";")).join("\n"), "text/csv;charset=utf-8");
  }

  function exportWord() {
    downloadFile("SBM_Quality_Ergonomics_Report.doc", buildReportHTML({ data, selected }), "application/msword;charset=utf-8");
  }

  function exportHTML() {
    downloadFile("SBM_Quality_Ergonomics_Report.html", buildReportHTML({ data, selected }), "text/html;charset=utf-8");
  }

  function exportPDF() {
    const w = window.open("", "_blank", "width=1200,height=900");
    if (!w) return;
    w.document.open();
    w.document.write(buildReportHTML({ data, selected }));
    w.document.close();
    setTimeout(() => {
      w.focus();
      w.print();
    }, 500);
  }

  return (
    <main className="qe-page">
      <style>{`
        .qe-page {
          min-height: 100vh;
          padding: 24px;
          color: ${C.ink};
          background:
            radial-gradient(circle at 8% 0%, rgba(215,255,54,.16), transparent 30%),
            radial-gradient(circle at 94% 6%, rgba(99,255,210,.14), transparent 34%),
            linear-gradient(135deg, #06110f, #0b1e18 52%, #050d0b);
          font-family: Inter, ui-sans-serif, system-ui, Segoe UI, Arial, sans-serif;
        }
        .qe-shell { max-width: 1480px; margin: 0 auto; display: grid; gap: 18px; }
        .qe-hero {
          border: 1px solid ${C.line};
          border-radius: 32px;
          padding: 24px;
          background: linear-gradient(135deg, rgba(255,255,255,.08), rgba(255,255,255,.025)), linear-gradient(135deg, rgba(15,38,32,.96), rgba(6,17,15,.92));
          box-shadow: 0 28px 100px rgba(0,0,0,.36), inset 0 1px 0 rgba(255,255,255,.08);
        }
        .qe-hero-top { display:flex; justify-content:space-between; gap:20px; align-items:flex-start; flex-wrap:wrap; }
        .qe-brand { display:flex; gap:16px; align-items:center; }
        .qe-brand img { width:76px; height:76px; object-fit:contain; background:white; border-radius:18px; padding:8px; box-shadow: 0 16px 40px rgba(0,0,0,.24); }
        .qe-eyebrow { color:${C.lime}; font-size:12px; font-weight:950; letter-spacing:.10em; text-transform:uppercase; margin:0 0 8px; }
        .qe-title { margin:0; font-size: clamp(34px, 4vw, 64px); line-height:.92; letter-spacing:-.06em; }
        .qe-sub { margin:10px 0 0; color:${C.muted}; max-width:850px; line-height:1.55; }
        .qe-actions { display:flex; gap:10px; flex-wrap:wrap; }
        .qe-btn { border:1px solid ${C.line}; color:${C.ink}; background:rgba(255,255,255,.06); border-radius:999px; padding:10px 14px; font-weight:900; cursor:pointer; }
        .qe-btn.primary { color:${C.bg}; background:linear-gradient(135deg, ${C.lime}, ${C.mint}); }
        .qe-kpis { margin-top:20px; display:grid; grid-template-columns:repeat(5,minmax(145px,1fr)); gap:14px; }
        .qe-kpi { border:1px solid ${C.line}; border-radius:22px; padding:16px; background:rgba(255,255,255,.055); min-height:116px; }
        .qe-kpi span { color:${C.muted}; font-size:12px; font-weight:850; }
        .qe-kpi strong { display:block; margin-top:8px; font-size:30px; letter-spacing:-.04em; }
        .qe-kpi small { color:${C.soft}; font-size:12px; }
        .qe-card { border:1px solid ${C.line}; border-radius:26px; padding:18px; background:linear-gradient(145deg, rgba(17,43,37,.88), rgba(6,17,15,.84)); box-shadow:0 18px 60px rgba(0,0,0,.28), inset 0 1px 0 rgba(255,255,255,.06); overflow:hidden; }
        .qe-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:18px; }
        .qe-grid-main { display:grid; grid-template-columns:420px 1fr; gap:18px; }
        .qe-grid-main.reverse { grid-template-columns:1fr 360px; }
        .qe-section-head { display:flex; justify-content:space-between; gap:14px; align-items:flex-start; margin-bottom:10px; }
        .qe-section-head h3 { margin:0; font-size:18px; letter-spacing:-.02em; }
        .qe-section-head p { margin:6px 0 0; color:${C.muted}; line-height:1.45; font-size:13px; }
        .qe-section-head b { color:${C.lime}; border:1px solid ${C.line}; border-radius:999px; padding:7px 10px; font-size:12px; white-space:nowrap; background:rgba(215,255,54,.08); }
        .qe-svg { width:100%; height:auto; display:block; }
        .qe-sim { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; }
        .qe-sim label { display:grid; gap:8px; color:${C.muted}; font-weight:850; }
        .qe-flow { display:grid; grid-template-columns:repeat(7,minmax(110px,1fr)); gap:10px; }
        .qe-flow button { border:1px solid ${C.line}; border-radius:18px; padding:12px; background:rgba(255,255,255,.045); color:${C.ink}; text-align:left; cursor:pointer; min-height:110px; }
        .qe-flow button.active { border-color:${C.lime}; background:rgba(215,255,54,.12); }
        .qe-check { display:flex; gap:10px; align-items:center; padding:12px; border-radius:16px; border:1px solid rgba(255,255,255,.10); background:rgba(255,255,255,.045); color:${C.muted}; font-weight:750; }
        .qe-diagnostic h2 { margin:10px 0; font-size:34px; line-height:1; letter-spacing:-.04em; }
        .qe-pill { display:inline-flex; border:1px solid; border-radius:999px; padding:7px 11px; font-weight:950; }
        .qe-diagnostic p { color:${C.muted}; line-height:1.48; margin:7px 0; }
        .qe-table-wrap { overflow:auto; }
        .qe-table { width:100%; min-width:980px; border-collapse:separate; border-spacing:0 8px; }
        .qe-table th { text-align:left; color:${C.muted}; font-size:12px; padding:0 10px; }
        .qe-table td { padding:12px 10px; color:${C.muted}; background:rgba(255,255,255,.045); border-top:1px solid rgba(255,255,255,.08); border-bottom:1px solid rgba(255,255,255,.08); font-size:13px; }
        .qe-method { display:grid; grid-template-columns:140px 1fr; gap:18px; align-items:center; min-height:190px; }
        .qe-donut { width:130px; height:130px; border-radius:50%; display:grid; place-items:center; }
        .qe-donut div { width:92px; height:92px; border-radius:50%; background:${C.bg}; display:grid; place-items:center; text-align:center; }
        .qe-donut strong { display:block; }
        .qe-donut span { color:${C.lime}; font-weight:900; }
        .qe-pipeline { display:grid; grid-template-columns:repeat(5,1fr); gap:8px; }
        .qe-pipeline div { border:1px solid rgba(255,255,255,.10); border-radius:16px; padding:12px 8px; text-align:center; background:rgba(255,255,255,.045); }
        .qe-pipeline div.on { border-color:${C.lime}; background:rgba(215,255,54,.12); }
        .qe-pipeline i { display:grid; place-items:center; width:26px; height:26px; margin:0 auto 8px; border-radius:50%; background:${C.lime}; color:${C.bg}; font-style:normal; font-weight:950; }
        .qe-pipeline span { font-size:11px; color:${C.muted}; font-weight:850; }
        @media (max-width: 1100px) {
          .qe-grid-2, .qe-grid-main, .qe-grid-main.reverse, .qe-sim { grid-template-columns:1fr; }
          .qe-kpis { grid-template-columns:repeat(2,1fr); }
          .qe-flow { grid-template-columns:repeat(2,1fr); }
        }
      `}</style>

      <div className="qe-shell">
        <header className="qe-hero">
          <div className="qe-hero-top">
            <div className="qe-brand">
              <img src={SBM_LOGO} alt="SBM Tunisie" />
              <div>
                <p className="qe-eyebrow">SBM · Qualité Produit · Ergonomie intégrée</p>
                <h1 className="qe-title">Quality Ergonomics Intelligence</h1>
                <p className="qe-sub">
                  Cockpit pratique et actionnable : défauts qualité, gestes réels, risques TMS,
                  QRQC, causes racines, actions correctives et ROI prévention.
                </p>
              </div>
            </div>

            <div className="qe-actions">
              <button className="qe-btn" onClick={exportJSON}>JSON</button>
              <button className="qe-btn" onClick={exportCSV}>Excel</button>
              <button className="qe-btn" onClick={exportWord}>Word</button>
              <button className="qe-btn primary" onClick={exportPDF}>PDF Pro</button>
              <button className="qe-btn primary" onClick={exportHTML}>Rapport HTML</button>
            </div>
          </div>

          <div className="qe-kpis">
            <Kpi label="Avancement" value={data.avg + "%"} note="Checklist validée" color={C.lime} />
            <Kpi label="Risque Q-Ergo" value={data.risk + "/100"} note={riskLabel(data.risk)} color={riskColor(data.risk)} />
            <Kpi label="Actions ouvertes" value={data.open} note="Points restants" color={C.amber} />
            <Kpi label="Gravité pondérée" value={data.weighted + "/100"} note="Défauts × fréquence" color={C.orange} />
            <Kpi label="ROI prédictif" value={data.roi + " u"} note="Gain potentiel" color={C.mint} />
          </div>
        </header>

        <Card>
          <SectionHead title="Simulation prévention mesurable" subtitle="Les indicateurs se recalculent selon la réduction cible, le coût unitaire et les validations terrain." />
          <div className="qe-sim">
            <label>Réduction cible défauts/TMS : <b>{target}%</b><input type="range" min="0" max="80" value={target} onChange={(e) => setTarget(Number(e.target.value))} /></label>
            <label>Coût unitaire estimé : <b>{cost.toFixed(1)} u / point</b><input type="range" min="0.5" max="5" step="0.1" value={cost} onChange={(e) => setCost(Number(e.target.value))} /></label>
            <label>Avancement DMAIC / QRQC : <b>{progress}%</b><input type="range" min="0" max="100" value={progress} onChange={(e) => setProgress(Number(e.target.value))} /></label>
          </div>
        </Card>

        <div className="qe-grid-2">
          <SipocDiagram />
          <ParetoDiagram selected={selected} setSelected={setSelected} />
        </div>

        <div className="qe-grid-2">
          <IshikawaDiagram selected={selected} />
          <MethodMap progress={progress} />
        </div>

        <Card>
          <SectionHead title="Flux QRQC actif · étapes terrain" subtitle="Chaque étape valide des preuves terrain et réduit le risque résiduel." />
          <div className="qe-flow">
            {data.flowRows.map((r) => (
              <button key={r.id} className={activeFlow === r.id ? "active" : ""} onClick={() => setActiveFlow(r.id)}>
                <strong style={{ fontSize: 22, color: activeFlow === r.id ? C.lime : C.ink }}>{r.completion}%</strong>
                <div style={{ color: riskColor(r.risk), fontWeight: 900, marginTop: 4 }}>{riskLabel(r.risk)}</div>
                <div style={{ fontWeight: 900, marginTop: 8 }}>{r.name}</div>
                <small style={{ color: C.soft }}>{r.desc}</small>
              </button>
            ))}
          </div>
        </Card>

        <div className="qe-grid-main">
          <Card>
            <SectionHead title={`Checklist active · ${FLOW.find((f) => f[0] === activeFlow)?.[1]}`} subtitle="Validation opérationnelle de l’étape sélectionnée." />
            <div style={{ display: "grid", gap: 10 }}>
              {activeChecks.map((item, i) => {
                const key = activeFlow + "-" + i;
                return (
                  <label className="qe-check" key={item}>
                    <input type="checkbox" checked={!!checked[key]} onChange={() => toggleCheck(i)} />
                    <span>{item}</span>
                  </label>
                );
              })}
            </div>
          </Card>

          <Card className="qe-diagnostic">
            <span className="qe-pill" style={{ color: riskColor(selected.sev), borderColor: riskColor(selected.sev) }}>
              {riskLabel(selected.sev)}
            </span>
            <h2>{selected.name}</h2>
            <p><b>Poste :</b> {selected.station}</p>
            <p><b>Fréquence :</b> {selected.freq}% · <b>Gravité :</b> {selected.sev}/100</p>
            <p><b>Segment corporel :</b> {selected.body}</p>
            <p><b>Cause ergonomique :</b> {selected.cause}</p>
            <p><b>Méthode :</b> {selected.method}</p>
            <p><b>Action corrective :</b> {selected.action}</p>
            <p><b>Prévention :</b> {selected.prevention}</p>
          </Card>
        </div>

        <div className="qe-grid-2">
          <WorkstationMap selected={selected} />
          <BodyMap selected={selected} />
        </div>

        <div className="qe-grid-main reverse">
          <CriticalityMap selected={selected} setSelected={setSelected} />
          <Card>
            <SectionHead title="Priorité action" subtitle="Action dominante pour le défaut actif." />
            <div style={{ display: "grid", gap: 12 }}>
              <Kpi label="Défaut actif" value={selected.freq + "%"} note={selected.name} color={C.red} />
              <Kpi label="Sévérité" value={selected.sev + "/100"} note={riskLabel(selected.sev)} color={riskColor(selected.sev)} />
              <Kpi label="Méthode" value={selected.method} note="Amélioration continue" color={C.lime} />
            </div>
          </Card>
        </div>

        <Card>
          <SectionHead title="Cartographie défaut qualité ↔ cause ergonomique ↔ action" subtitle="Tableau compact, lisible et exploitable dans le rapport." />
          <div className="qe-table-wrap">
            <table className="qe-table">
              <thead>
                <tr>
                  {["Défaut", "Poste", "Fréq.", "Gravité", "Segment", "Cause ergonomique", "Méthode", "Action"].map((h) => <th key={h}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {DEFECTS.map((d) => (
                  <tr key={d.id} onClick={() => setSelected(d)} style={{ cursor: "pointer" }}>
                    <td>{d.name}</td>
                    <td>{d.station}</td>
                    <td>{d.freq}%</td>
                    <td style={{ color: riskColor(d.sev), fontWeight: 950 }}>{d.sev}/100</td>
                    <td>{d.body}</td>
                    <td>{d.cause}</td>
                    <td>{d.method}</td>
                    <td>{d.action}</td>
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
