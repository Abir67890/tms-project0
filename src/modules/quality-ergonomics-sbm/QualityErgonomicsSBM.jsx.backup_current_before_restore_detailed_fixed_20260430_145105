"use client";

import React, { useMemo, useState } from "react";

const LOGO = "/brand/sbm-logo.png";

const C = {
  beige: "#E3DCD2",
  beige2: "#F4EFE8",
  copper: "#CC8B65",
  copper2: "#A96F3F",
  green: "#013328",
  green2: "#064438",
  black: "#100C0D",
  charcoal: "#1A1718",
  gray: "#6F665E",
  line: "rgba(16,12,13,.12)",
  white: "#FFFFFF",
  risk: "#70492B",
};

const DEFECTS = [
  {
    id: "dimension",
    name: "Dimension incorrecte",
    short: "Dimension",
    station: "Coupe textile",
    family: "Coupe",
    freq: 28,
    sev: 92,
    detect: 2,
    body: "Dos · Épaules · Cou",
    cause: "Flexion du tronc, fatigue visuelle, repérage instable et ajustements répétés.",
    action: "Table réglable, gabarit dimensionnel, double contrôle visuel.",
    evidence: "Mesure dimensionnelle + photo poste",
    method: "SIPOC + 5M + PDCA",
    owner: "Qualité + Méthodes",
    due: "J+7",
  },
  {
    id: "seam",
    name: "Couture irrégulière",
    short: "Couture",
    station: "Assemblage",
    family: "Assemblage",
    freq: 22,
    sev: 86,
    detect: 3,
    body: "Poignet · Doigts · Cou",
    cause: "Fatigue poignet, cadence élevée, guidage tissu instable et manque de micro-pauses.",
    action: "Support avant-bras, rotation courte, standard de guidage tissu.",
    evidence: "Vidéo main-poignet + contrôle couture",
    method: "DMAIC + observation geste",
    owner: "Production + HSE",
    due: "J+10",
  },
  {
    id: "fold",
    name: "Plis mal formés",
    short: "Plis",
    station: "Finition",
    family: "Finition",
    freq: 18,
    sev: 78,
    detect: 3,
    body: "Main · Épaule · Cou",
    cause: "Gestes fins répétitifs, fatigue attentionnelle, repères visuels insuffisants.",
    action: "Standard visuel, formation geste, contrôle court en ligne.",
    evidence: "Photo défaut + observation séquence",
    method: "PDCA + standard visuel",
    owner: "Finition + Qualité",
    due: "J+14",
  },
  {
    id: "stain",
    name: "Tache / salissure",
    short: "Tache",
    station: "Repassage",
    family: "Repassage",
    freq: 13,
    sev: 70,
    detect: 4,
    body: "Épaules · Dos",
    cause: "Manipulations excessives, chariot encombré, flux propre-sale non séparé.",
    action: "Flux propre-sale, chariot adapté, zone de dépôt contrôlée.",
    evidence: "Photo flux + audit 5S",
    method: "5S + 5M",
    owner: "Atelier + HSE",
    due: "J+12",
  },
  {
    id: "packing",
    name: "Mauvais emballage",
    short: "Emballage",
    station: "Emballage",
    family: "Emballage",
    freq: 11,
    sev: 66,
    detect: 3,
    body: "Dos · Genoux · Épaules",
    cause: "Hauteur table, espace réduit, flexion et organisation poste insuffisante.",
    action: "Réorganisation poste, hauteur adaptée, standard emballage.",
    evidence: "Photo poste + check dimension colis",
    method: "Lean 5S",
    owner: "Logistique + Méthodes",
    due: "J+15",
  },
  {
    id: "rework",
    name: "Retouche répétée",
    short: "Retouche",
    station: "Tous postes",
    family: "Transversal",
    freq: 8,
    sev: 95,
    detect: 4,
    body: "Fatigue globale",
    cause: "Défaut amont, surcharge, pression cadence et traitement tardif des signaux faibles.",
    action: "QRQC quotidien, DMAIC transversal, standardisation des preuves.",
    evidence: "Historique retouches + QRQC",
    method: "QRQC + DMAIC",
    owner: "Direction atelier",
    due: "J+5",
  },
];

const CHECKLIST = [
  {
    group: "Observer",
    items: [
      "Photo du défaut",
      "Poste source identifié",
      "Moment du cycle noté",
      "Opérateur consulté",
    ],
  },
  {
    group: "Comprendre",
    items: [
      "Cause 5M discutée",
      "Segment corporel noté",
      "Preuve vidéo ou photo",
      "Hypothèse validée terrain",
    ],
  },
  {
    group: "Agir",
    items: [
      "Action corrective définie",
      "Responsable désigné",
      "Échéance confirmée",
      "Contrôle après action prévu",
    ],
  },
];

function clamp(n, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(n) || 0));
}

function riskLabel(v) {
  if (v >= 80) return "CRITIQUE";
  if (v >= 65) return "ÉLEVÉ";
  if (v >= 45) return "MODÉRÉ";
  return "MAÎTRISÉ";
}

function riskColor(v) {
  if (v >= 80) return C.risk;
  if (v >= 65) return C.copper2;
  if (v >= 45) return C.copper;
  return C.green;
}

function downloadFile(filename, content, type = "text/plain;charset=utf-8") {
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

function exportCsv(rows) {
  const cols = [
    "Défaut",
    "Poste",
    "Famille",
    "Fréquence",
    "Gravité",
    "Détectabilité",
    "RPN",
    "Segment",
    "Cause",
    "Action",
    "Méthode",
    "Responsable",
    "Délai",
  ];

  const esc = (v) => {
    const text = String(v ?? "");
    return `"${text.replace(/"/g, '""')}"`;
  };

  const csv = [
    cols.join(";"),
    ...rows.map((d) =>
      [
        d.name,
        d.station,
        d.family,
        d.freq,
        d.sev,
        d.detect,
        Math.round((d.freq * d.sev * d.detect) / 100),
        d.body,
        d.cause,
        d.action,
        d.method,
        d.owner,
        d.due,
      ]
        .map(esc)
        .join(";")
    ),
  ].join("\n");

  downloadFile("SBM_QEI_defauts_actions.csv", csv, "text/csv;charset=utf-8");
}

function buildReport({ selected, filtered, data, completed, targetReduction, unitCost }) {
  const now = new Date().toLocaleString("fr-FR");
  const rows = filtered
    .map(
      (d) => `
        <tr>
          <td><b>${d.name}</b><small>${d.family}</small></td>
          <td>${d.station}</td>
          <td>${d.freq}%</td>
          <td>${d.sev}/100</td>
          <td>${Math.round((d.freq * d.sev * d.detect) / 100)}</td>
          <td>${d.body}</td>
          <td>${d.cause}</td>
          <td>${d.action}</td>
        </tr>`
    )
    .join("");

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<title>SBM · Quality Ergonomics Intelligence</title>
<style>
@page {
  size: A4;
  margin: 8mm;
}

* {
  box-sizing: border-box;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}

html,
body {
  margin: 0;
  padding: 0;
  background: #e7dfcf !important;
  color: #17211d;
  font-family: "Georgia", "Times New Roman", serif;
  line-height: 1.42;
}

.page {
  width: 210mm;
  min-height: 297mm;
  margin: 0 auto;
  padding: 11mm;
  position: relative;
  page-break-after: always;
  overflow: hidden;
  background:
    radial-gradient(circle at 0% 0%, rgba(190,150,70,.16), transparent 30%),
    linear-gradient(180deg, #fffaf0 0%, #f6eddc 100%) !important;
}

.page:last-child {
  page-break-after: auto;
}

.page::before {
  content: "";
  position: absolute;
  inset: 5mm;
  border: 1.2px solid rgba(93,70,32,.20);
  border-radius: 18px;
  pointer-events: none;
}

.page::after {
  content: "SBM · ErgoAI_TMS · Quality Ergonomics Intelligence";
  position: absolute;
  left: 11mm;
  right: 11mm;
  bottom: 5mm;
  padding-top: 5px;
  border-top: 1px solid rgba(93,70,32,.20);
  color: #7a6a50;
  font-size: 8.5px;
  letter-spacing: .09em;
  text-transform: uppercase;
  font-family: "Segoe UI", Arial, sans-serif;
}

.cover {
  min-height: 275mm;
  border-radius: 32px;
  padding: 34px;
  color: #fff7e6;
  background:
    radial-gradient(circle at 10% 0%, rgba(236,200,126,.36), transparent 36%),
    radial-gradient(circle at 96% 8%, rgba(101,199,223,.16), transparent 34%),
    linear-gradient(135deg, #050814 0%, #101a2d 46%, #07110f 100%) !important;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
  position: relative;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.13);
}

.cover::before {
  content: "";
  position: absolute;
  inset: 18px;
  border: 1px solid rgba(255,255,255,.16);
  border-radius: 26px;
  pointer-events: none;
}

.cover::after {
  content: "EXECUTIVE QUALITY–ERGONOMICS REPORT";
  position: absolute;
  right: -42px;
  top: 135px;
  transform: rotate(90deg);
  color: rgba(236,200,126,.20);
  font-size: 20px;
  letter-spacing: .18em;
  font-weight: 900;
  font-family: "Segoe UI", Arial, sans-serif;
}

.cover-head,
.cover > div,
.cover-bottom {
  position: relative;
  z-index: 1;
}

.cover-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 22px;
}

.logo {
  width: 166px;
  height: 88px;
  object-fit: contain;
  background: #ffffff;
  border-radius: 22px;
  padding: 11px;
  box-shadow:
    0 22px 55px rgba(0,0,0,.36),
    0 0 0 1px rgba(236,200,126,.38);
}

.date-box {
  text-align: right;
  color: rgba(255,247,230,.72);
  font-size: 10.5px;
  line-height: 1.55;
  font-family: "Segoe UI", Arial, sans-serif;
}

.date-box b {
  display: block;
  color: #ffffff;
  font-size: 12px;
  margin-bottom: 3px;
}

.eyebrow {
  margin: 44px 0 12px;
  color: #ecc87e;
  font-size: 10.5px;
  font-weight: 900;
  letter-spacing: .18em;
  text-transform: uppercase;
  font-family: "Segoe UI", Arial, sans-serif;
}

h1 {
  max-width: 760px;
  margin: 0;
  font-size: 60px;
  line-height: .90;
  letter-spacing: -2.2px;
  color: #ffffff;
  font-weight: 900;
  font-family: "Georgia", "Times New Roman", serif;
}

.sub {
  max-width: 720px;
  margin-top: 18px;
  color: rgba(255,247,230,.80);
  font-size: 15.5px;
  line-height: 1.68;
}

.cover-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-top: 30px;
}

.cover-kpi {
  border: 1px solid rgba(236,200,126,.34);
  background:
    linear-gradient(145deg, rgba(255,255,255,.14), rgba(255,255,255,.045));
  border-radius: 22px;
  padding: 15px;
  min-height: 96px;
}

.cover-kpi span {
  display: block;
  color: rgba(255,247,230,.66);
  font-size: 8.5px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: .09em;
  font-family: "Segoe UI", Arial, sans-serif;
}

.cover-kpi b {
  display: block;
  margin-top: 8px;
  font-size: 29px;
  color: #ecc87e;
  letter-spacing: -.04em;
  font-family: "Segoe UI", Arial, sans-serif;
}

.cover-bottom {
  display: grid;
  grid-template-columns: 1.12fr .88fr;
  gap: 18px;
  align-items: stretch;
}

.cover-panel {
  border: 1px solid rgba(255,255,255,.17);
  background:
    linear-gradient(145deg, rgba(255,255,255,.13), rgba(255,255,255,.05));
  border-radius: 24px;
  padding: 18px;
}

.cover-panel h3 {
  margin: 0 0 10px;
  color: #ffffff;
  font-size: 17px;
  font-family: "Segoe UI", Arial, sans-serif;
}

.cover-panel p {
  margin: 6px 0;
  color: rgba(255,247,230,.80);
  font-size: 12px;
  font-family: "Segoe UI", Arial, sans-serif;
}

.status {
  display: inline-block;
  margin-top: 8px;
  padding: 7px 11px;
  border-radius: 999px;
  background: rgba(217,75,93,.18);
  color: #ffc0c8;
  border: 1px solid rgba(217,75,93,.44);
  font-size: 10.5px;
  font-weight: 900;
  font-family: "Segoe UI", Arial, sans-serif;
}

h2 {
  margin: 0 0 14px;
  color: #101a2d;
  font-size: 25px;
  letter-spacing: -.35px;
  padding-bottom: 8px;
  border-bottom: 3px solid #c79c46;
  font-family: "Georgia", "Times New Roman", serif;
}

h3 {
  margin: 0 0 8px;
  color: #101a2d;
  font-size: 16.5px;
  font-family: "Segoe UI", Arial, sans-serif;
}

.section {
  page-break-inside: avoid;
  margin-bottom: 18px;
  position: relative;
  z-index: 1;
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.grid-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.box,
.callout,
.step,
.action-card,
.mini-kpi,
.reco,
.schema {
  box-shadow: 0 10px 24px rgba(63,48,22,.075);
}

.box {
  border: 1px solid #d6c8aa;
  border-radius: 20px;
  padding: 15px;
  background:
    linear-gradient(180deg, #ffffff 0%, #fbf5e8 100%);
}

.diagnostic {
  border-left: 7px solid #d94b5d;
  background:
    linear-gradient(180deg, #fff8f8 0%, #fff0f2 100%);
}

.box p {
  margin: 6px 0;
  font-size: 11.5px;
  font-family: "Segoe UI", Arial, sans-serif;
}

.mini-kpis {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-top: 10px;
}

.mini-kpi {
  border: 1px solid #d6c8aa;
  border-radius: 15px;
  padding: 10px;
  background: #ffffff;
}

.mini-kpi span {
  display: block;
  color: #7a6a50;
  font-size: 8.5px;
  font-weight: 900;
  text-transform: uppercase;
  font-family: "Segoe UI", Arial, sans-serif;
}

.mini-kpi b {
  display: block;
  margin-top: 5px;
  color: #101a2d;
  font-size: 20px;
  letter-spacing: -.04em;
  font-family: "Segoe UI", Arial, sans-serif;
}

.callout {
  border-radius: 20px;
  border: 1px solid #d6c8aa;
  padding: 15px;
  background:
    radial-gradient(circle at 0% 0%, rgba(199,156,70,.12), transparent 30%),
    linear-gradient(135deg, #ffffff, #fbf5e8);
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 8px;
}

.tags span {
  border: 1px solid #d6c8aa;
  border-radius: 999px;
  padding: 6px 9px;
  font-size: 9.5px;
  background: #ffffff;
  color: #101a2d;
  font-weight: 800;
  font-family: "Segoe UI", Arial, sans-serif;
}

.schema {
  border: 1px solid #d6c8aa;
  border-radius: 24px;
  background:
    radial-gradient(circle at 10% 0%, rgba(199,156,70,.16), transparent 34%),
    linear-gradient(180deg, #ffffff 0%, #fbf5e8 100%);
  padding: 15px;
  overflow: hidden;
  position: relative;
}

.schema::before {
  content: "";
  position: absolute;
  inset: 8px;
  border: 1px solid rgba(16,26,45,.06);
  border-radius: 20px;
  pointer-events: none;
}

.schema h3 {
  position: relative;
  z-index: 1;
  margin-bottom: 10px;
}

.schema svg {
  width: 100%;
  height: auto;
  display: block;
  position: relative;
  z-index: 1;
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 8px;
}

.legend span {
  border-radius: 999px;
  padding: 5px 8px;
  font-size: 8.8px;
  font-weight: 850;
  background: #ffffff;
  border: 1px solid #d6c8aa;
  color: #101a2d;
  font-family: "Segoe UI", Arial, sans-serif;
}

.bar-row {
  display: grid;
  grid-template-columns: 128px 1fr 42px;
  gap: 8px;
  align-items: center;
  margin: 8px 0;
  font-size: 10.5px;
  font-family: "Segoe UI", Arial, sans-serif;
}

.bar-row span {
  font-weight: 750;
}

.bar-track {
  height: 10px;
  border-radius: 999px;
  background: #e4d7bc;
  overflow: hidden;
}

.bar-track i {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #d94b5d, #c79c46);
}

.matrix {
  height: 205px;
  border: 1px solid #d6c8aa;
  border-radius: 20px;
  background:
    linear-gradient(135deg, rgba(79,159,117,.13), rgba(199,156,70,.24), rgba(217,75,93,.22));
  position: relative;
  overflow: hidden;
}

.matrix::before,
.matrix::after {
  content: "";
  position: absolute;
  background: rgba(255,255,255,.70);
}

.matrix::before {
  left: 50%;
  top: 0;
  width: 1px;
  height: 100%;
}

.matrix::after {
  top: 50%;
  left: 0;
  height: 1px;
  width: 100%;
}

.dot {
  position: absolute;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #d94b5d;
  border: 2px solid #ffffff;
  box-shadow: 0 8px 18px rgba(0,0,0,.20);
}

.dot span {
  position: absolute;
  left: 16px;
  top: -5px;
  white-space: nowrap;
  font-size: 8.5px;
  font-weight: 800;
  font-family: "Segoe UI", Arial, sans-serif;
}

.actions-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.action-card {
  border: 1px solid #d6c8aa;
  border-radius: 18px;
  padding: 13px;
  background:
    linear-gradient(180deg, #ffffff, #fbf5e8);
  min-height: 100px;
}

.action-top {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}

.action-top b {
  font-size: 11.5px;
  color: #101a2d;
  font-family: "Segoe UI", Arial, sans-serif;
}

.action-top span {
  max-width: 112px;
  text-align: right;
  font-size: 8.2px;
  font-weight: 900;
  color: #d94b5d;
  font-family: "Segoe UI", Arial, sans-serif;
}

.action-card p {
  margin: 8px 0;
  font-size: 10.6px;
  font-family: "Segoe UI", Arial, sans-serif;
}

.action-card small {
  color: #7a6a50;
  font-size: 9.2px;
  font-family: "Segoe UI", Arial, sans-serif;
}

.roadmap {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 11px;
}

.step {
  border: 1px solid #d6c8aa;
  background:
    linear-gradient(180deg, #ffffff, #fbf5e8);
  border-radius: 18px;
  padding: 13px;
}

.step b {
  display: block;
  color: #101a2d;
  margin-bottom: 6px;
  font-family: "Segoe UI", Arial, sans-serif;
}

.step p {
  margin: 0;
  font-size: 10.8px;
  color: #4b463b;
  font-family: "Segoe UI", Arial, sans-serif;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 8.45px;
  table-layout: fixed;
  font-family: "Segoe UI", Arial, sans-serif;
}

th {
  background: #101a2d;
  color: #fffaf0;
  text-align: left;
  padding: 6px;
  font-weight: 900;
}

td {
  border: 1px solid #d6c8aa;
  padding: 6px;
  vertical-align: top;
  word-break: break-word;
}

td small {
  display: block;
  margin-top: 3px;
  color: #7a6a50;
}

tr:nth-child(even) td {
  background: #fbf5e8;
}

.reco {
  border-radius: 20px;
  padding: 16px;
  background:
    linear-gradient(180deg, #ffffff, #fbf5e8);
  border: 1px solid #d6c8aa;
}

.reco li {
  margin: 8px 0;
  font-size: 11.5px;
  font-family: "Segoe UI", Arial, sans-serif;
}

.footer {
  margin-top: 18px;
  padding-top: 10px;
  border-top: 1px solid #d6c8aa;
  color: #7a6a50;
  font-size: 9.5px;
  display: flex;
  justify-content: space-between;
  font-family: "Segoe UI", Arial, sans-serif;
}

@media print {
  body {
    background: #ffffff !important;
  }

  .page {
    margin: 0;
    width: auto;
    min-height: auto;
  }

  .cover {
    border-radius: 0;
  }

  a[href]::after {
    content: "";
  }
}
</style>
</head>
<body>
<div class="page">
  <div class="cover">
    <div>
      <img class="logo" src="${LOGO}" />
      <p class="eyebrow">SBM · Qualité Produit · Ergonomie intégrée</p>
      <h1>Quality Ergonomics Intelligence</h1>
      <p class="sub">Rapport décisionnel reliant défauts qualité, gestes réels, risques TMS, QRQC, actions correctives et ROI prévention.</p>
    </div>
    <div class="kpis">
      <div class="kpi"><span>Risque global</span><b>${data.globalRisk}/100</b></div>
      <div class="kpi"><span>Conformité preuves</span><b>${data.compliance}%</b></div>
      <div class="kpi"><span>Défaut actif</span><b>${selected.freq}%</b></div>
      <div class="kpi"><span>ROI estimé</span><b>${data.roi} u</b></div>
    </div>
    <p class="sub">Généré le ${now} · ErgoAI_TMS · SBM Tunisie</p>
  </div>
</div>

<div class="page">
  <h2>1. Synthèse exécutive</h2>
  <div class="grid2">
    <div class="box critical">
      <h3>Diagnostic prioritaire</h3>
      <p><b>${selected.name}</b> au poste <b>${selected.station}</b>.</p>
      <p>Fréquence ${selected.freq}% · Gravité ${selected.sev}/100 · RPN ${Math.round((selected.freq * selected.sev * selected.detect) / 100)}.</p>
      <p>${selected.cause}</p>
    </div>
    <div class="box">
      <h3>Décision recommandée</h3>
      <p>${selected.action}</p>
      <p><b>Preuve attendue :</b> ${selected.evidence}</p>
      <p><b>Responsable :</b> ${selected.owner} · <b>Délai :</b> ${selected.due}</p>
    </div>
  </div>

  <h2 style="margin-top:18px;">2. Cartographie défaut → TMS → action</h2>
  <table>
    <thead>
      <tr>
        <th>Défaut</th><th>Poste</th><th>Fréq.</th><th>Gravité</th><th>RPN</th><th>Segment</th><th>Cause</th><th>Action</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</div>

<div class="page">
  <h2>3. Analyse causale 5M</h2>
  <div class="grid3">
    <div class="box"><h3>Main-d’œuvre</h3><p>Fatigue, apprentissage, attention divisée, pression cadence.</p></div>
    <div class="box"><h3>Méthode</h3><p>Standard insuffisant, contrôle tardif, gabarit absent ou imprécis.</p></div>
    <div class="box"><h3>Machine</h3><p>Réglage poste, support insuffisant, outil inadapté, accessibilité.</p></div>
    <div class="box"><h3>Matière</h3><p>Poids, glisse, plis, variabilité dimensionnelle textile.</p></div>
    <div class="box"><h3>Milieu</h3><p>Éclairage, encombrement, flux propre-sale, espace disponible.</p></div>
    <div class="box critical"><h3>Défaut + TMS</h3><p>${selected.name} · ${selected.body} · ${selected.method}</p></div>
  </div>

  <h2 style="margin-top:18px;">4. Checklist terrain</h2>
  <div class="checks">
    ${CHECKLIST.flatMap((g) => g.items).map((i) => `<div class="check">${i}</div>`).join("")}
  </div>

  <h2 style="margin-top:18px;">5. Hypothèses de calcul</h2>
  <div class="box">
    <p>Réduction cible défauts/TMS : <b>${targetReduction}%</b>.</p>
    <p>Coût unitaire estimé : <b>${unitCost} u / point défaut</b>.</p>
    <p>Checklist validée : <b>${completed.length}</b> élément(s).</p>
  </div>

  <div class="footer">
    <span>SBM Tunisie · QEI</span>
    <span>Qualité · Ergonomie · Prévention · ROI</span>
  </div>
</div>
</body>
</html>`;
}

export default function QualityErgonomicsSBM() {
  const [selectedId, setSelectedId] = useState("dimension");
  const [tab, setTab] = useState("executive");
  const [targetReduction, setTargetReduction] = useState(30);
  const [unitCost, setUnitCost] = useState(1.8);
  const [completed, setCompleted] = useState([]);

  const selected = DEFECTS.find((d) => d.id === selectedId) || DEFECTS[0];

  const data = useMemo(() => {
    const globalRisk = Math.round(
      DEFECTS.reduce((sum, d) => sum + d.freq * d.sev, 0) /
        DEFECTS.reduce((sum, d) => sum + d.freq, 0)
    );

    const compliance = Math.round((completed.length / CHECKLIST.flatMap((g) => g.items).length) * 100);

    const weighted = DEFECTS.reduce((sum, d) => sum + d.freq * d.sev, 0);
    const roi = Math.round(weighted * (targetReduction / 100) * unitCost);

    return {
      globalRisk,
      compliance,
      roi,
      rpn: Math.round((selected.freq * selected.sev * selected.detect) / 100),
    };
  }, [completed, selected, targetReduction, unitCost]);

  const filtered = DEFECTS;

  const toggleCheck = (item) => {
    setCompleted((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));
  };

  const exportJson = () => {
    downloadFile(
      `SBM_QEI_JSON_${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          selected,
          defects: DEFECTS,
          data,
          completed,
          targetReduction,
          unitCost,
        },
        null,
        2
      ),
      "application/json;charset=utf-8"
    );
  };

  const getReportHtml = () =>
    buildReport({
      selected,
      filtered,
      data,
      completed,
      targetReduction,
      unitCost,
    });

  const exportHtml = () => {
    downloadFile(
      `SBM_QEI_Rapport_${new Date().toISOString().slice(0, 10)}.html`,
      getReportHtml(),
      "text/html;charset=utf-8"
    );
  };

  const openReport = (print = false) => {
    const html = getReportHtml();
    const w = window.open("", "_blank", "noopener,noreferrer");

    if (!w) {
      exportHtml();
      return;
    }

    w.document.open();
    w.document.write(html);
    w.document.close();

    if (print) {
      setTimeout(() => {
        w.focus();
        w.print();
      }, 700);
    }
  };

  const exportWord = () => {
    downloadFile(
      `SBM_QEI_Rapport_${new Date().toISOString().slice(0, 10)}.doc`,
      getReportHtml(),
      "application/msword;charset=utf-8"
    );
  };
  return (
    <main className="qei-page">
      <div className="qei-shell">
        <header className="qei-header">
          <div className="qei-header-main">
            <div className="qei-brand">
              <img src={LOGO} alt="SBM Tunisie" />
              <div>
                <p>SBM · Qualité produit · Ergonomie intégrée</p>
                <h1>Quality Ergonomics Intelligence</h1>
                <span>
                  Cockpit human-centered : observer les défauts, comprendre les causes ergonomiques, décider les actions QRQC,
                  suivre les preuves et estimer le ROI prévention.
                </span>
              </div>
            </div>

            <div className="qei-actions">
              <button type="button" onClick={exportJson}>JSON</button>
              <button type="button" onClick={() => exportCsv(filtered)}>Excel CSV</button>
              <button type="button" onClick={exportWord}>Word</button>
              <button type="button" className="primary" onClick={() => openReport(true)}>PDF Pro</button>
              <button type="button" onClick={exportHtml}>HTML</button>
            </div>
          </div>

          <nav className="qei-tabs">
            {[
              ["executive", "Vue exécutive"],
              ["analysis", "Analyse défauts"],
              ["qrqc", "QRQC terrain"],
              ["actions", "Plan d’actions"],
              ["report", "Rapport"],
            ].map(([id, label]) => (
              <button key={id} type="button" className={tab === id ? "active" : ""} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </nav>
        </header>

        <section className="qei-metrics">
          <Metric label="Risque global" value={`${data.globalRisk}/100`} note={riskLabel(data.globalRisk)} tone={riskColor(data.globalRisk)} />
          <Metric label="Conformité preuves" value={`${data.compliance}%`} note="Checklist terrain" tone={C.green} />
          <Metric label="Défaut actif" value={`${selected.freq}%`} note={selected.name} tone={C.copper} />
          <Metric label="RPN simplifié" value={data.rpn} note="gravité × probabilité × détectabilité" tone={C.black} />
          <Metric label="ROI estimé" value={`${data.roi} u`} note="gain potentiel" tone={C.green2} />
        </section>

        <section className="qei-grid">
          <Card title="Défauts actifs" subtitle="Sélectionner un signal qualité à analyser." tag="Priorisation">
            <select className="qei-select" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
              {DEFECTS.map((d, i) => (
                <option key={d.id} value={d.id}>
                  {i + 1}. {d.name}
                </option>
              ))}
            </select>

            <div className="qei-defects">
              {DEFECTS.map((d, i) => (
                <button
                  key={d.id}
                  type="button"
                  className={d.id === selected.id ? "active" : ""}
                  onClick={() => setSelectedId(d.id)}
                >
                  <span>
                    <b>{i + 1}. {d.name}</b>
                    <span>{d.station} · {d.family}</span>
                  </span>
                  <strong>{d.freq}%</strong>
                </button>
              ))}
            </div>
          </Card>

          <div className="qei-workspace">
            <Diagnostic selected={selected} data={data} />

            {tab === "executive" && (
              <>
                <div className="qei-visual-grid">
                  <Card title="SIPOC visuel" subtitle="Flux qualité textile SBM." tag="Flux">
                    <Sipoc />
                  </Card>
                  <Card title="Pareto interactif" subtitle="Défauts dominants et cumul." tag="80/20">
                    <Pareto selected={selected} onSelect={setSelectedId} />
                  </Card>
                </div>
                <div className="qei-visual-grid">
                  <Card title="Matrice criticité" subtitle="Fréquence × gravité ergonomique." tag="Priorité">
                    <CriticalMatrix selected={selected} onSelect={setSelectedId} />
                  </Card>
                  <Card title="Simulation ROI" subtitle="Impact prévention estimé." tag={`${data.roi} u`}>
                    <RoiSimulation
                      targetReduction={targetReduction}
                      setTargetReduction={setTargetReduction}
                      unitCost={unitCost}
                      setUnitCost={setUnitCost}
                      data={data}
                    />
                  </Card>
                </div>
              </>
            )}

            {tab === "analysis" && (
              <>
                <StructuredDefectAnalysis selected={selected} onSelect={setSelectedId} />
                <Card title="Ishikawa 5M" subtitle="Cause racine qualité + ergonomie." tag="5M">
                  <Ishikawa selected={selected} />
                </Card>
              </>
            )}

            {tab === "qrqc" && (
              <StructuredQRQC selected={selected} completed={completed} toggleCheck={toggleCheck} />
            )}

            {tab === "actions" && (
              <StructuredActionPlan selected={selected} />
            )}

            {tab === "report" && (
              <Card title="Rapport professionnel" subtitle="Exports prêts pour direction, qualité, HSE et ergonomie." tag="A4">
                <div className="qei-visual-grid">
                  <Metric label="Risque global" value={`${data.globalRisk}/100`} note={riskLabel(data.globalRisk)} tone={riskColor(data.globalRisk)} />
                  <Metric label="Rapport" value="PDF / Word" note="Avec logo SBM" tone={C.green} />
                </div>
                <div className="qei-actions" style={{ marginTop: 16, justifyContent: "flex-start" }}>
                  <button type="button" className="primary" onClick={() => openReport(true)}>PDF Pro</button>
                  <button type="button" onClick={exportHtml}>HTML</button>
                  <button type="button" onClick={exportWord}>Word</button>
                  <button type="button" onClick={() => exportCsv(filtered)}>Excel CSV</button>
                </div>
              </Card>
            )}
          </div>
        </section>
      </div>

      <style jsx>{`
        :global(body) {
          margin: 0;
        }

        :root {
          --gc-beige: #E3DCD2;
          --gc-beige-2: #F4EFE8;
          --gc-copper: #CC8B65;
          --gc-green: #013328;
          --gc-green-2: #064438;
          --gc-black: #100C0D;
          --gc-muted: #6F665E;
          --gc-line: rgba(16, 12, 13, .13);
          --gc-shadow: 0 18px 46px rgba(16, 12, 13, .10);
        }

        .qei-page {
          min-height: 100vh;
          padding: 24px;
          color: var(--gc-black);
          background:
            radial-gradient(circle at 8% -10%, rgba(204,139,101,.20), transparent 32%),
            radial-gradient(circle at 92% 0%, rgba(1,51,40,.16), transparent 34%),
            linear-gradient(180deg, #F4EFE8 0%, #E3DCD2 100%);
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
          overflow-x: hidden;
        }

        .qei-page * { box-sizing: border-box; }

        .qei-shell {
          max-width: 1640px;
          margin: 0 auto;
          display: grid;
          gap: 18px;
        }

        .qei-header {
          border: 1px solid rgba(255,255,255,.62);
          border-radius: 34px;
          padding: 22px;
          background:
            radial-gradient(circle at 90% 0%, rgba(204,139,101,.28), transparent 38%),
            linear-gradient(135deg, rgba(1,51,40,.97), rgba(6,68,56,.92));
          box-shadow: var(--gc-shadow);
          overflow: hidden;
          position: relative;
        }

        .qei-header::before {
          content: "";
          position: absolute;
          inset: 15px;
          border: 1px solid rgba(227,220,210,.24);
          border-radius: 26px;
          pointer-events: none;
        }

        .qei-header-main {
          position: relative;
          z-index: 1;
          display: grid;
          grid-template-columns: minmax(0, 1fr) 410px;
          gap: 24px;
          align-items: start;
        }

        .qei-brand {
          display: grid;
          grid-template-columns: 82px minmax(0, 1fr);
          gap: 17px;
          align-items: center;
        }

        .qei-brand img {
          width: 82px;
          height: 82px;
          object-fit: contain;
          background: #fff;
          border: 1px solid rgba(227,220,210,.50);
          border-radius: 24px;
          padding: 9px;
          box-shadow: 0 18px 42px rgba(0,0,0,.22);
        }

        .qei-brand p {
          margin: 0 0 8px;
          color: var(--gc-copper);
          font-size: 11px;
          font-weight: 950;
          letter-spacing: .16em;
          text-transform: uppercase;
        }

        .qei-brand h1 {
          margin: 0;
          color: #fff;
          font-size: clamp(38px, 4.5vw, 68px);
          line-height: .90;
          letter-spacing: -.07em;
          font-weight: 950;
          text-shadow: 0 12px 30px rgba(0,0,0,.28);
        }

        .qei-brand span {
          display: block;
          margin-top: 12px;
          max-width: 920px;
          color: rgba(244,239,232,.78);
          font-size: 15px;
          line-height: 1.58;
          font-weight: 600;
        }

        .qei-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          justify-content: flex-end;
          align-content: start;
        }

        .qei-actions button,
        .qei-tabs button {
          min-height: 40px;
          border: 1px solid rgba(227,220,210,.42);
          background: rgba(255,255,255,.12);
          color: #F4EFE8;
          border-radius: 999px;
          padding: 9px 14px;
          font-size: 13px;
          font-weight: 850;
          cursor: pointer;
          transition: transform .16s ease, background .16s ease, box-shadow .16s ease, border-color .16s ease;
        }

        .qei-actions button:hover,
        .qei-tabs button:hover {
          transform: translateY(-1px);
          background: rgba(255,255,255,.20);
          border-color: rgba(227,220,210,.70);
          box-shadow: 0 14px 30px rgba(0,0,0,.16);
        }

        .qei-actions button.primary {
          color: var(--gc-black);
          border-color: transparent;
          background: var(--gc-copper);
          box-shadow: 0 14px 30px rgba(204,139,101,.24);
        }

        .qei-tabs {
          position: relative;
          z-index: 1;
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          margin-top: 18px;
          padding-top: 16px;
          border-top: 1px solid rgba(227,220,210,.22);
        }

        .qei-tabs button.active {
          color: var(--gc-black);
          background: var(--gc-beige);
          border-color: var(--gc-beige);
        }

        .qei-metrics {
          display: grid;
          grid-template-columns: repeat(5, minmax(150px, 1fr));
          gap: 12px;
        }

        .qei-metric {
          min-height: 112px;
          border: 1px solid rgba(255,255,255,.70);
          border-radius: 22px;
          padding: 15px;
          background: rgba(255,255,255,.90);
          box-shadow: 0 16px 38px rgba(16,12,13,.10);
          position: relative;
          overflow: hidden;
        }

        .qei-metric::before {
          content: "";
          position: absolute;
          left: 15px;
          right: 15px;
          bottom: 13px;
          height: 4px;
          border-radius: 999px;
          background: var(--gc-green);
        }

        .qei-metric:nth-child(1)::before { background: #70492B; }
        .qei-metric:nth-child(2)::before { background: var(--gc-green); }
        .qei-metric:nth-child(3)::before { background: var(--gc-copper); }
        .qei-metric:nth-child(4)::before { background: var(--gc-black); }
        .qei-metric:nth-child(5)::before { background: #717C86; }

        .qei-metric span {
          display: block;
          color: var(--gc-muted);
          font-size: 11px;
          font-weight: 950;
          letter-spacing: .045em;
          text-transform: uppercase;
        }

        .qei-metric strong {
          display: block;
          margin-top: 8px;
          color: var(--gc-black);
          font-size: 30px;
          line-height: 1;
          letter-spacing: -.04em;
          font-weight: 950;
        }

        .qei-metric small {
          display: block;
          margin-top: 6px;
          color: var(--gc-muted);
          font-size: 12px;
          line-height: 1.3;
          padding-bottom: 8px;
        }

        .qei-grid,
        .qei-workspace {
          display: grid;
          grid-template-columns: 1fr;
          gap: 18px;
        }

        .qei-rail,
        .qei-side,
        .qei-card {
          border: 1px solid rgba(255,255,255,.72);
          background: rgba(255,255,255,.74);
          box-shadow: var(--gc-shadow);
          backdrop-filter: blur(18px);
        }

        .qei-rail,
        .qei-side,
        .qei-card {
          border-radius: 28px;
          padding: 20px;
        }

        .qei-side {
          order: -1;
          position: static;
          background: linear-gradient(135deg, rgba(255,255,255,.88), rgba(244,239,232,.76));
        }

        .qei-panel-title,
        .qei-card-head {
          display: flex;
          justify-content: space-between;
          gap: 14px;
          align-items: flex-start;
          margin-bottom: 15px;
          padding-bottom: 12px;
          border-bottom: 1px solid rgba(16,12,13,.10);
        }

        .qei-panel-title h3,
        .qei-card-head h3 {
          margin: 0;
          color: var(--gc-black);
          font-size: 19px;
          line-height: 1.1;
          letter-spacing: -.025em;
          font-weight: 950;
        }

        .qei-panel-title span,
        .qei-card-head b {
          color: var(--gc-green);
          font-size: 11px;
          font-weight: 950;
          border: 1px solid rgba(1,51,40,.18);
          border-radius: 999px;
          padding: 6px 10px;
          background: rgba(1,51,40,.08);
          white-space: nowrap;
        }

        .qei-card-head p {
          color: var(--gc-muted);
          font-size: 13px;
          margin: 6px 0 0;
          line-height: 1.45;
        }

        .qei-select {
          width: 100%;
          margin-bottom: 14px;
          padding: 12px 14px;
          border-radius: 15px;
          border: 1px solid rgba(16,12,13,.14);
          background: rgba(255,255,255,.75);
          color: var(--gc-black);
          font-weight: 850;
          outline: none;
        }

        .qei-defects {
          display: grid;
          grid-template-columns: repeat(6, minmax(170px, 1fr));
          gap: 10px;
        }

        .qei-defects button {
          min-height: 96px;
          border: 1px solid rgba(16,12,13,.11);
          background: rgba(255,255,255,.66);
          color: var(--gc-black);
          border-radius: 20px;
          padding: 13px;
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 10px;
          text-align: left;
          cursor: pointer;
          transition: transform .16s ease, background .16s ease, box-shadow .16s ease, border-color .16s ease;
        }

        .qei-defects button:hover {
          transform: translateY(-1px);
          background: rgba(255,255,255,.88);
          border-color: var(--gc-copper);
          box-shadow: 0 12px 28px rgba(16,12,13,.10);
        }

        .qei-defects button.active {
          background: #ffffff;
          border-color: var(--gc-green);
          box-shadow: 0 14px 30px rgba(1,51,40,.12);
        }

        .qei-defects b {
          display: block;
          font-size: 13px;
          line-height: 1.25;
          font-weight: 950;
        }

        .qei-defects span {
          display: block;
          margin-top: 5px;
          color: var(--gc-muted);
          font-size: 12px;
        }

        .qei-defects strong {
          font-size: 15px;
          color: var(--gc-green);
        }

        .qei-side h2 {
          margin: 8px 0 14px;
          color: var(--gc-black);
          font-size: 36px;
          line-height: .98;
          letter-spacing: -.05em;
          font-weight: 950;
        }

        .qei-info-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 10px;
        }

        .qei-info,
        .qei-box,
        .qei-owner,
        .qei-roi {
          border: 1px solid rgba(16,12,13,.10);
          background: rgba(255,255,255,.66);
          border-radius: 18px;
          padding: 12px;
        }

        .qei-box.highlight {
          border-color: rgba(112,73,43,.26);
          background: rgba(204,139,101,.15);
        }

        .qei-info span,
        .qei-box span,
        .qei-roi span,
        .qei-roi small {
          display: block;
          color: var(--gc-muted);
          font-size: 11px;
          font-weight: 950;
          letter-spacing: .045em;
          text-transform: uppercase;
        }

        .qei-info b {
          display: block;
          margin-top: 6px;
          color: var(--gc-black);
          font-size: 15px;
          line-height: 1.2;
          font-weight: 950;
        }

        .qei-box p {
          color: var(--gc-black);
          line-height: 1.5;
          margin: 8px 0 0;
          font-size: 13px;
        }

        .qei-owner {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          align-items: center;
        }

        .qei-owner b {
          color: var(--gc-green);
        }

        .qei-owner span {
          color: var(--gc-muted);
          font-size: 12px;
          text-align: right;
        }

        .qei-visual-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
        }

        .qei-svg {
          width: 100%;
          height: auto;
          min-height: 280px;
          display: block;
          margin-top: 6px;
          border-radius: 22px;
          background:
            radial-gradient(circle at 15% 8%, rgba(204,139,101,.13), transparent 32%),
            linear-gradient(180deg, #F4EFE8 0%, #E3DCD2 100%);
          border: 1px solid rgba(16,12,13,.12);
          box-shadow: inset 0 0 0 1px rgba(255,255,255,.72);
        }

        .qei-check-layout {
          display: grid;
          grid-template-columns: 132px minmax(0, 1fr);
          gap: 18px;
          align-items: start;
        }

        .qei-gauge {
          width: 122px;
          height: 122px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          box-shadow: 0 16px 34px rgba(16,12,13,.12);
        }

        .qei-gauge div {
          width: 86px;
          height: 86px;
          border-radius: 50%;
          background: #fff;
          display: grid;
          place-items: center;
          text-align: center;
          box-shadow: inset 0 0 0 1px rgba(16,12,13,.12);
        }

        .qei-gauge strong {
          color: var(--gc-black);
          font-size: 22px;
          line-height: 1;
        }

        .qei-gauge span {
          color: var(--gc-muted);
          font-size: 11px;
          margin-top: -12px;
        }

        .qei-checks {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
        }

        .qei-checks > div {
          border: 1px solid rgba(16,12,13,.10);
          border-radius: 20px;
          padding: 14px;
          background: rgba(255,255,255,.58);
        }

        .qei-checks b {
          display: block;
          margin-bottom: 8px;
          color: var(--gc-black);
        }

        .qei-checks label {
          display: flex;
          gap: 8px;
          color: var(--gc-muted);
          font-size: 12px;
          line-height: 1.35;
          margin: 8px 0;
          cursor: pointer;
        }

        .qei-checks label.checked {
          color: var(--gc-black);
        }

        .qei-checks input,
        .qei-sim input[type="range"] {
          accent-color: var(--gc-green);
        }

        .qei-sim {
          display: grid;
          gap: 13px;
        }

        .qei-sim label {
          display: grid;
          gap: 7px;
          color: var(--gc-muted);
          font-size: 13px;
          font-weight: 850;
        }

        .qei-sim label b {
          color: var(--gc-black);
          font-size: 18px;
        }

        .qei-roi {
          background: rgba(204,139,101,.15);
          border-color: rgba(204,139,101,.30);
        }

        .qei-roi strong {
          display: block;
          color: var(--gc-green);
          font-size: 34px;
          margin: 5px 0;
          letter-spacing: -.045em;
        }

        .qei-table-wrap {
          overflow: auto;
          border-radius: 20px;
        }

        table {
          width: 100%;
          min-width: 1150px;
          border-collapse: separate;
          border-spacing: 0 9px;
        }

        th {
          text-align: left;
          color: var(--gc-muted);
          font-size: 11px;
          padding: 0 10px;
          font-weight: 950;
          letter-spacing: .045em;
          text-transform: uppercase;
        }

        td {
          padding: 13px 10px;
          color: var(--gc-black);
          background: rgba(255,255,255,.72);
          border-top: 1px solid rgba(16,12,13,.10);
          border-bottom: 1px solid rgba(16,12,13,.10);
          font-size: 13px;
          line-height: 1.35;
        }

        tr.active td {
          background: rgba(204,139,101,.16);
          color: var(--gc-black);
        }

        td:first-child {
          border-radius: 16px 0 0 16px;
          border-left: 1px solid rgba(16,12,13,.10);
        }

        td:last-child {
          border-radius: 0 16px 16px 0;
          border-right: 1px solid rgba(16,12,13,.10);
        }

        @media (max-width: 1320px) {
          .qei-header-main {
            grid-template-columns: 1fr;
          }

          .qei-actions {
            justify-content: flex-start;
          }

          .qei-defects {
            grid-template-columns: repeat(3, minmax(180px, 1fr));
          }
        }

        @media (max-width: 980px) {
          .qei-visual-grid,
          .qei-checks,
          .qei-info-grid {
            grid-template-columns: 1fr;
          }

          .qei-metrics {
            grid-template-columns: repeat(2, 1fr);
          }

          .qei-defects {
            grid-template-columns: repeat(2, minmax(160px, 1fr));
          }
        }

        @media (max-width: 720px) {
          .qei-page {
            padding: 12px;
          }

          .qei-brand {
            grid-template-columns: 64px 1fr;
          }

          .qei-brand img {
            width: 64px;
            height: 64px;
            border-radius: 18px;
          }

          .qei-brand h1 {
            font-size: 32px;
          }

          .qei-actions,
          .qei-metrics,
          .qei-defects {
            grid-template-columns: 1fr;
          }

          .qei-check-layout {
            grid-template-columns: 1fr;
          }
        }
        /* ============================================================
           NO ICONS · STRUCTURED WORDS · TABLES · CIRCLES · CARDS
           ============================================================ */

        .qei-ui-icon {
          display: none !important;
        }

        .qei-cell-with-icon {
          display: block !important;
        }

        .qei-tile-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 16px;
        }

        .qei-info-tile {
          min-height: 128px;
          border: 1px solid rgba(16,12,13,.11);
          background:
            linear-gradient(180deg, rgba(255,255,255,.86), rgba(244,239,232,.76));
          border-radius: 22px;
          padding: 16px;
          display: grid;
          gap: 8px;
          position: relative;
          overflow: hidden;
        }

        .qei-info-tile::before {
          content: "";
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 6px;
          background: #013328;
        }

        .qei-info-tile-danger::before { background: #70492B; }
        .qei-info-tile-green::before { background: #013328; }
        .qei-info-tile-copper::before { background: #CC8B65; }
        .qei-info-tile-dark::before { background: #100C0D; }

        .qei-info-tile span {
          color: #6F665E;
          font-size: 11px;
          font-weight: 950;
          letter-spacing: .05em;
          text-transform: uppercase;
        }

        .qei-info-tile b {
          color: #100C0D;
          font-size: 18px;
          line-height: 1.12;
          letter-spacing: -.02em;
        }

        .qei-info-tile small {
          color: #6F665E;
          font-size: 12px;
          line-height: 1.35;
        }

        .qei-decision-strip {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 16px;
        }

        .qei-decision-strip > div {
          border: 1px solid rgba(16,12,13,.11);
          background: rgba(255,255,255,.72);
          border-radius: 20px;
          padding: 14px;
          display: grid;
          gap: 7px;
          position: relative;
        }

        .qei-decision-strip > div::before {
          content: attr(data-step);
          width: 30px;
          height: 30px;
          border-radius: 999px;
          background: #013328;
          color: #F4EFE8;
          display: grid;
          place-items: center;
          font-size: 12px;
          font-weight: 950;
          margin-bottom: 4px;
        }

        .qei-decision-strip span {
          color: #6F665E;
          font-size: 11px;
          font-weight: 950;
          letter-spacing: .045em;
          text-transform: uppercase;
        }

        .qei-decision-strip b {
          color: #100C0D;
          font-size: 13px;
          line-height: 1.35;
        }

        .qei-qrqc-flow {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 18px;
          align-items: stretch;
        }

        .qei-qrqc-step {
          min-height: 150px;
          border: 1px solid rgba(16,12,13,.12);
          background:
            linear-gradient(180deg, rgba(255,255,255,.86), rgba(244,239,232,.72));
          border-radius: 26px;
          padding: 16px;
          display: grid;
          grid-template-rows: auto auto 1fr;
          gap: 9px;
          text-align: center;
          position: relative;
        }

        .qei-qrqc-step::before {
          content: counter(qrqc);
          counter-increment: qrqc;
          width: 54px;
          height: 54px;
          border-radius: 999px;
          background: #E3DCD2;
          border: 2px solid #CC8B65;
          color: #013328;
          display: grid;
          place-items: center;
          margin: 0 auto 4px;
          font-size: 20px;
          font-weight: 950;
          box-shadow: 0 10px 22px rgba(16,12,13,.08);
        }

        .qei-qrqc-flow {
          counter-reset: qrqc;
        }

        .qei-qrqc-step.done::before {
          background: #013328;
          border-color: #013328;
          color: #F4EFE8;
        }

        .qei-qrqc-step span {
          color: #100C0D;
          font-weight: 950;
          font-size: 14px;
          line-height: 1.2;
        }

        .qei-qrqc-step b {
          align-self: end;
          justify-self: center;
          color: #6F665E;
          background: rgba(16,12,13,.06);
          border: 1px solid rgba(16,12,13,.09);
          border-radius: 999px;
          padding: 6px 10px;
          font-size: 11px;
        }

        .qei-qrqc-step.done b {
          color: #013328;
          background: rgba(1,51,40,.09);
          border-color: rgba(1,51,40,.18);
        }

        .qei-qrqc-step i {
          display: none !important;
        }

        .qei-qrqc-summary {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 16px;
        }

        .qei-qrqc-summary > div {
          border: 1px solid rgba(16,12,13,.11);
          background: rgba(255,255,255,.76);
          border-radius: 22px;
          padding: 15px;
          display: grid;
          gap: 7px;
        }

        .qei-qrqc-summary > div::before {
          content: "";
          height: 5px;
          width: 62px;
          border-radius: 999px;
          background: #CC8B65;
          margin-bottom: 4px;
        }

        .qei-qrqc-summary span,
        .qei-action-card span {
          color: #6F665E;
          font-size: 11px;
          font-weight: 950;
          letter-spacing: .045em;
          text-transform: uppercase;
        }

        .qei-qrqc-summary b {
          color: #013328;
          font-size: 17px;
          line-height: 1.15;
        }

        .qei-qrqc-summary small {
          color: #6F665E;
          font-size: 12px;
          line-height: 1.35;
        }

        .qei-action-board {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 16px;
          counter-reset: action;
        }

        .qei-action-card {
          min-height: 210px;
          border: 1px solid rgba(16,12,13,.11);
          background:
            linear-gradient(180deg, rgba(255,255,255,.88), rgba(244,239,232,.76));
          border-radius: 24px;
          padding: 16px;
          display: grid;
          gap: 9px;
          position: relative;
        }

        .qei-action-card::before {
          content: counter(action);
          counter-increment: action;
          width: 42px;
          height: 42px;
          border-radius: 14px;
          background: #013328;
          color: #F4EFE8;
          display: grid;
          place-items: center;
          font-weight: 950;
          font-size: 16px;
        }

        .qei-action-card-head {
          display: contents !important;
        }

        .qei-action-card p {
          color: #100C0D;
          font-size: 13px;
          line-height: 1.42;
          margin: 0;
        }

        .qei-action-meta {
          display: grid;
          grid-template-columns: 1fr;
          gap: 6px;
          border-top: 1px solid rgba(16,12,13,.10);
          padding-top: 10px;
          align-self: end;
        }

        .qei-action-meta small {
          color: #6F665E;
          font-weight: 850;
        }

        .qei-pro-table {
          min-width: 1280px;
          border-collapse: separate;
          border-spacing: 0 8px;
        }

        .qei-pro-table th {
          padding: 11px 12px;
          background: #013328;
          color: #F4EFE8;
          border: none;
          font-size: 10.5px;
          letter-spacing: .055em;
        }

        .qei-pro-table td {
          padding: 13px 12px;
          background: rgba(255,255,255,.86);
          border-top: 1px solid rgba(16,12,13,.10);
          border-bottom: 1px solid rgba(16,12,13,.10);
          color: #100C0D;
          vertical-align: top;
        }

        .qei-pro-table tbody tr:hover td {
          background: #fff;
        }

        .qei-pro-table td small {
          display: block;
          margin-top: 4px;
          color: #6F665E;
          font-size: 11px;
          line-height: 1.35;
        }

        .qei-status {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 25px;
          padding: 5px 10px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 900;
          white-space: nowrap;
          border: 1px solid rgba(16,12,13,.10);
          background: #F4EFE8;
          color: #100C0D;
        }

        .qei-status-danger {
          background: rgba(112,73,43,.14);
          border-color: rgba(112,73,43,.28);
          color: #70492B;
        }

        .qei-status-warn {
          background: rgba(204,139,101,.16);
          border-color: rgba(204,139,101,.30);
          color: #A96F3F;
        }

        .qei-status-success {
          background: rgba(1,51,40,.10);
          border-color: rgba(1,51,40,.24);
          color: #013328;
        }

        .qei-status-neutral {
          background: rgba(227,220,210,.56);
          color: #1A1718;
        }

        .qei-inline-check {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-weight: 850;
          color: #6F665E;
        }

        .qei-inline-check.checked {
          color: #013328;
        }

        .qei-inline-check input {
          accent-color: #013328;
        }

        @media (max-width: 1320px) {
          .qei-tile-grid,
          .qei-decision-strip,
          .qei-qrqc-summary {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .qei-qrqc-flow,
          .qei-action-board {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 720px) {
          .qei-tile-grid,
          .qei-decision-strip,
          .qei-qrqc-flow,
          .qei-qrqc-summary,
          .qei-action-board {
            grid-template-columns: 1fr;
          }
        }
        /* ============================================================
           CLEAN ANALYSE DÉFAUTS + KPI CIRCLES
           ============================================================ */

        /* Supprime tous les gros pictogrammes/icônes dans Analyse défauts, QRQC et Action */
        .qei-ui-icon,
        .qei-info-tile .qei-ui-icon,
        .qei-decision-strip .qei-ui-icon,
        .qei-cell-with-icon .qei-ui-icon,
        .qei-qrqc-summary .qei-ui-icon,
        .qei-action-card .qei-ui-icon {
          display: none !important;
        }

        .qei-cell-with-icon {
          display: block !important;
        }

        /* KPI haut : transformation en cercles lisibles */
        .qei-metrics {
          display: grid !important;
          grid-template-columns: repeat(5, minmax(150px, 1fr)) !important;
          gap: 16px !important;
          align-items: stretch !important;
        }

        .qei-metric {
          min-height: 184px !important;
          border-radius: 999px !important;
          padding: 18px !important;
          background:
            radial-gradient(circle at 50% 42%, rgba(255,255,255,.98), rgba(244,239,232,.86)) !important;
          border: 1px solid rgba(16,12,13,.13) !important;
          box-shadow:
            0 18px 42px rgba(16,12,13,.10),
            inset 0 0 0 8px rgba(255,255,255,.42) !important;
          display: grid !important;
          place-items: center !important;
          text-align: center !important;
          position: relative !important;
          overflow: hidden !important;
          aspect-ratio: 1 / 1 !important;
        }

        .qei-metric::before {
          content: "" !important;
          position: absolute !important;
          inset: 10px !important;
          width: auto !important;
          height: auto !important;
          border-radius: 999px !important;
          background: conic-gradient(
            from -90deg,
            #013328 0 68%,
            rgba(16,12,13,.10) 68% 100%
          ) !important;
          opacity: .92 !important;
          z-index: 0 !important;
        }

        .qei-metric:nth-child(1)::before {
          background: conic-gradient(from -90deg, #70492B 0 83%, rgba(16,12,13,.10) 83% 100%) !important;
        }

        .qei-metric:nth-child(2)::before {
          background: conic-gradient(from -90deg, #013328 0 8%, rgba(16,12,13,.10) 8% 100%) !important;
        }

        .qei-metric:nth-child(3)::before {
          background: conic-gradient(from -90deg, #CC8B65 0 28%, rgba(16,12,13,.10) 28% 100%) !important;
        }

        .qei-metric:nth-child(4)::before {
          background: conic-gradient(from -90deg, #100C0D 0 52%, rgba(16,12,13,.10) 52% 100%) !important;
        }

        .qei-metric:nth-child(5)::before {
          background: conic-gradient(from -90deg, #013328 0 74%, rgba(16,12,13,.10) 74% 100%) !important;
        }

        .qei-metric::after {
          content: "" !important;
          position: absolute !important;
          inset: 22px !important;
          border-radius: 999px !important;
          background: #fffaf5 !important;
          border: 1px solid rgba(16,12,13,.08) !important;
          z-index: 1 !important;
        }

        .qei-metric > span,
        .qei-metric > strong,
        .qei-metric > small {
          position: relative !important;
          z-index: 2 !important;
        }

        .qei-metric span {
          max-width: 118px !important;
          margin: 0 auto !important;
          color: #6F665E !important;
          font-size: 10px !important;
          font-weight: 950 !important;
          letter-spacing: .055em !important;
          line-height: 1.25 !important;
          text-transform: uppercase !important;
        }

        .qei-metric strong {
          margin-top: 8px !important;
          color: #100C0D !important;
          font-size: 25px !important;
          line-height: 1 !important;
          letter-spacing: -.045em !important;
          font-weight: 950 !important;
        }

        .qei-metric small {
          max-width: 124px !important;
          margin: 7px auto 0 !important;
          color: #6F665E !important;
          font-size: 10.5px !important;
          line-height: 1.25 !important;
        }

        /* Titre Défauts actifs plus compact et lisible */
        .qei-rail .qei-card-head,
        .qei-rail .qei-panel-title {
          align-items: center !important;
        }

        .qei-rail .qei-card-head h3,
        .qei-rail .qei-panel-title h3 {
          font-size: 20px !important;
        }

        .qei-rail .qei-card-head p,
        .qei-rail .qei-panel-title p {
          max-width: 720px !important;
          color: #6F665E !important;
        }

        /* Analyse défauts : carreaux sobres sans icônes énormes */
        .qei-tile-grid {
          display: grid !important;
          grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
          gap: 12px !important;
          margin-bottom: 16px !important;
        }

        .qei-info-tile {
          min-height: 104px !important;
          border: 1px solid rgba(16,12,13,.11) !important;
          background:
            linear-gradient(180deg, rgba(255,255,255,.88), rgba(244,239,232,.72)) !important;
          border-radius: 20px !important;
          padding: 15px !important;
          display: grid !important;
          grid-template-columns: 1fr !important;
          gap: 6px !important;
          position: relative !important;
          overflow: hidden !important;
        }

        .qei-info-tile::before {
          content: "" !important;
          position: absolute !important;
          left: 0 !important;
          top: 0 !important;
          bottom: 0 !important;
          width: 5px !important;
          background: #013328 !important;
        }

        .qei-info-tile-danger::before { background: #70492B !important; }
        .qei-info-tile-green::before { background: #013328 !important; }
        .qei-info-tile-copper::before { background: #CC8B65 !important; }
        .qei-info-tile-dark::before { background: #100C0D !important; }

        .qei-info-tile span {
          color: #6F665E !important;
          font-size: 10.5px !important;
          font-weight: 950 !important;
          letter-spacing: .05em !important;
          text-transform: uppercase !important;
        }

        .qei-info-tile b {
          color: #100C0D !important;
          font-size: 16px !important;
          line-height: 1.15 !important;
          letter-spacing: -.02em !important;
        }

        .qei-info-tile small {
          color: #6F665E !important;
          font-size: 11.5px !important;
          line-height: 1.32 !important;
        }

        /* Bande décisionnelle : cercles numérotés + texte organisé */
        .qei-decision-strip {
          display: grid !important;
          grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
          gap: 12px !important;
          margin-bottom: 16px !important;
          counter-reset: decision-step !important;
        }

        .qei-decision-strip > div {
          border: 1px solid rgba(16,12,13,.11) !important;
          background: rgba(255,255,255,.74) !important;
          border-radius: 20px !important;
          padding: 15px !important;
          display: grid !important;
          grid-template-columns: 46px minmax(0, 1fr) !important;
          gap: 11px !important;
          align-items: start !important;
          position: relative !important;
        }

        .qei-decision-strip > div::before {
          content: counter(decision-step) !important;
          counter-increment: decision-step !important;
          width: 42px !important;
          height: 42px !important;
          border-radius: 999px !important;
          background: #013328 !important;
          color: #F4EFE8 !important;
          display: grid !important;
          place-items: center !important;
          font-size: 15px !important;
          font-weight: 950 !important;
          grid-row: span 2 !important;
          box-shadow: 0 8px 18px rgba(1,51,40,.18) !important;
        }

        .qei-decision-strip span {
          color: #6F665E !important;
          font-size: 10.5px !important;
          font-weight: 950 !important;
          letter-spacing: .045em !important;
          text-transform: uppercase !important;
        }

        .qei-decision-strip b {
          color: #100C0D !important;
          font-size: 12.5px !important;
          line-height: 1.35 !important;
          font-weight: 850 !important;
        }

        /* Défauts actifs : chaque défaut devient un petit carreau propre */
        .qei-defects {
          display: grid !important;
          grid-template-columns: repeat(6, minmax(155px, 1fr)) !important;
          gap: 10px !important;
        }

        .qei-defects button {
          min-height: 88px !important;
          border: 1px solid rgba(16,12,13,.11) !important;
          background: rgba(255,255,255,.68) !important;
          color: #100C0D !important;
          border-radius: 18px !important;
          padding: 12px !important;
          display: grid !important;
          grid-template-columns: minmax(0, 1fr) auto !important;
          gap: 10px !important;
          text-align: left !important;
          cursor: pointer !important;
        }

        .qei-defects button.active {
          background: #ffffff !important;
          border-color: #013328 !important;
          box-shadow: 0 12px 26px rgba(1,51,40,.12) !important;
        }

        .qei-defects button b {
          font-size: 12.5px !important;
          line-height: 1.25 !important;
        }

        .qei-defects button span span {
          color: #6F665E !important;
          font-size: 11.3px !important;
        }

        .qei-defects strong {
          width: 42px !important;
          height: 42px !important;
          border-radius: 999px !important;
          background: #E3DCD2 !important;
          color: #013328 !important;
          display: grid !important;
          place-items: center !important;
          font-size: 12px !important;
          font-weight: 950 !important;
          border: 1px solid rgba(1,51,40,.14) !important;
        }

        @media (max-width: 1320px) {
          .qei-metrics {
            grid-template-columns: repeat(3, minmax(150px, 1fr)) !important;
          }

          .qei-tile-grid,
          .qei-decision-strip {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }

          .qei-defects {
            grid-template-columns: repeat(3, minmax(155px, 1fr)) !important;
          }
        }

        @media (max-width: 720px) {
          .qei-metrics,
          .qei-tile-grid,
          .qei-decision-strip,
          .qei-defects {
            grid-template-columns: 1fr !important;
          }

          .qei-metric {
            max-width: 220px !important;
            margin: 0 auto !important;
          }
        }
        /* ============================================================
           DELETE ALL ICONS · TEXT ONLY STRUCTURE
           ============================================================ */

        .qei-ui-icon,
        [class*="qei-ui-icon"],
        .qei-cell-with-icon .qei-ui-icon,
        .qei-info-tile .qei-ui-icon,
        .qei-decision-strip .qei-ui-icon,
        .qei-qrqc-summary .qei-ui-icon,
        .qei-action-card .qei-ui-icon,
        svg[aria-hidden="true"] {
          display: none !important;
          width: 0 !important;
          height: 0 !important;
          opacity: 0 !important;
          pointer-events: none !important;
        }

        .qei-cell-text {
          display: block !important;
        }

        .qei-cell-text b {
          display: block;
        }

        .qei-cell-text small {
          display: block;
          margin-top: 4px;
          color: #6F665E;
        }

        .qei-action-card-head-clean {
          display: flex;
          justify-content: flex-end;
          margin-bottom: 8px;
        }

        .qei-info-tile {
          display: grid !important;
          grid-template-columns: 1fr !important;
          gap: 6px !important;
          padding-left: 18px !important;
        }

        .qei-decision-strip > div {
          display: grid !important;
          grid-template-columns: 46px minmax(0, 1fr) !important;
          gap: 11px !important;
        }

        .qei-decision-strip > div::before {
          content: counter(decision-step) !important;
          counter-increment: decision-step !important;
          width: 42px !important;
          height: 42px !important;
          border-radius: 999px !important;
          background: #013328 !important;
          color: #F4EFE8 !important;
          display: grid !important;
          place-items: center !important;
          font-size: 15px !important;
          font-weight: 950 !important;
          grid-row: span 2 !important;
        }

        .qei-decision-strip {
          counter-reset: decision-step !important;
        }

        .qei-qrqc-step::before {
          display: grid !important;
        }

        .qei-action-card::before {
          display: grid !important;
        }

      

      

      
      `}</style>
    </main>
  );
}

function Card({ title, subtitle, tag, children }) {
  return (
    <section className="qei-card">
      <div className="qei-card-head">
        <div>
          <h3>{title}</h3>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        {tag ? <b>{tag}</b> : null}
      </div>
      {children}
    </section>
  );
}

function Metric({ label, value, note, tone = C.green }) {
  return (
    <div className="qei-metric">
      <span>{label}</span>
      <strong style={{ color: tone }}>{value}</strong>
      <small>{note}</small>
    </div>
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
        <div className="qei-info"><span>Poste</span><b>{selected.station}</b></div>
        <div className="qei-info"><span>Fréquence</span><b>{selected.freq}%</b></div>
        <div className="qei-info"><span>Gravité</span><b>{selected.sev}/100</b></div>
        <div className="qei-info"><span>RPN</span><b>{data.rpn}</b></div>
      </div>

      <div className="qei-box highlight">
        <span>Cause ergonomique</span>
        <p>{selected.cause}</p>
      </div>

      <div className="qei-box">
        <span>Action corrective</span>
        <p>{selected.action}</p>
      </div>

      <div className="qei-box">
        <span>Preuve terrain attendue</span>
        <p>{selected.evidence}</p>
      </div>

      <div className="qei-owner">
        <b>{selected.method}</b>
        <span>{selected.owner} · {selected.due}</span>
      </div>
    </aside>
  );
}

function Sipoc() {
  const items = [
    ["S", "Suppliers", "Tissus · accessoires", "Risque lot / nuance", "Contrôle réception"],
    ["I", "Inputs", "Bon · outils · opérateurs", "Risque mesure / outil", "Vérif. pré-série"],
    ["P", "Process", "Coupe → Assemblage → QRQC", "Risque geste / cadence", "Point contrôle ligne"],
    ["O", "Outputs", "Produit conforme", "Risque retouche", "Contrôle final"],
    ["C", "Customers", "Client · atelier · direction", "Risque réclamation", "Retour qualité"],
  ];

  return (
    <svg className="qei-svg" viewBox="0 0 980 390" role="img">
      <defs>
        <linearGradient id="sipocProBg" x1="0" x2="1">
          <stop offset="0%" stopColor="#F4EFE8" />
          <stop offset="100%" stopColor="#E3DCD2" />
        </linearGradient>
        <linearGradient id="sipocProCard" x1="0" x2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F7EEE6" />
        </linearGradient>
        <filter id="sipocProShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="12" stdDeviation="9" floodColor="#100C0D" floodOpacity="0.16" />
        </filter>
      </defs>

      <rect x="18" y="18" width="944" height="354" rx="32" fill="url(#sipocProBg)" stroke="rgba(16,12,13,.14)" />
      <text x="48" y="58" fill={C.green} fontSize="20" fontWeight="950">SIPOC Pro · Chaîne de valeur qualité textile</text>
      <text x="48" y="83" fill={C.gray} fontSize="12.5">
        Vision terrain : identifier où naît le défaut, quel geste est exposé, quelle preuve permet de décider.
      </text>

      <rect x="46" y="106" width="884" height="34" rx="17" fill="rgba(1,51,40,.08)" stroke="rgba(1,51,40,.12)" />
      <text x="74" y="128" fill={C.green} fontSize="12" fontWeight="900">Flux prescrit</text>
      <text x="228" y="128" fill={C.gray} fontSize="12">Réception</text>
      <text x="389" y="128" fill={C.gray} fontSize="12">Préparation</text>
      <text x="548" y="128" fill={C.gray} fontSize="12">Production</text>
      <text x="708" y="128" fill={C.gray} fontSize="12">Contrôle</text>
      <text x="846" y="128" fill={C.gray} fontSize="12">Client</text>

      {items.map((it, i) => {
        const x = 56 + i * 178;
        const active = it[0] === "P";
        return (
          <g key={it[0]}>
            {i > 0 && (
              <>
                <path d={`M${x - 44} 212 L${x - 16} 212`} stroke={C.copper} strokeWidth="5" strokeLinecap="round" />
                <path d={`M${x - 22} 202 L${x - 10} 212 L${x - 22} 222`} fill="none" stroke={C.copper} strokeWidth="5" strokeLinecap="round" />
              </>
            )}

            <rect
              x={x}
              y="160"
              width="145"
              height="158"
              rx="24"
              fill={active ? C.green : "url(#sipocProCard)"}
              stroke={active ? C.green : "rgba(16,12,13,.14)"}
              filter="url(#sipocProShadow)"
            />

            <circle cx={x + 72.5} cy="194" r="23" fill={active ? C.copper : C.beige} />
            <text x={x + 72.5} y="202" textAnchor="middle" fill={active ? C.black : C.green} fontSize="20" fontWeight="950">{it[0]}</text>

            <text x={x + 72.5} y="235" textAnchor="middle" fill={active ? "#fff" : C.black} fontSize="13.5" fontWeight="950">{it[1]}</text>
            <text x={x + 72.5} y="256" textAnchor="middle" fill={active ? "rgba(244,239,232,.80)" : C.gray} fontSize="10.5">{it[2]}</text>

            <rect x={x + 14} y="272" width="117" height="22" rx="11" fill={active ? "rgba(255,255,255,.13)" : "rgba(1,51,40,.07)"} />
            <text x={x + 72.5} y="287" textAnchor="middle" fill={active ? "#F4EFE8" : C.green} fontSize="9.5" fontWeight="850">{it[3]}</text>

            <text x={x + 72.5} y="308" textAnchor="middle" fill={active ? "rgba(244,239,232,.72)" : C.gray} fontSize="9.5">{it[4]}</text>
          </g>
        );
      })}

      <rect x="48" y="334" width="884" height="20" rx="10" fill="rgba(204,139,101,.16)" />
      <text x="490" y="348" textAnchor="middle" fill={C.black} fontSize="11" fontWeight="850">
        Lecture : flux qualité + risque ergonomique + preuve terrain par étape
      </text>
    </svg>
  );
}

function Pareto({ selected, onSelect }) {
  let cum = 0;
  const total = DEFECTS.reduce((s, d) => s + d.freq, 0);

  return (
    <svg className="qei-svg" viewBox="0 0 980 410" role="img">
      <defs>
        <linearGradient id="paretoProBar" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={C.green} />
          <stop offset="100%" stopColor={C.copper} />
        </linearGradient>
        <filter id="paretoShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#100C0D" floodOpacity="0.14" />
        </filter>
      </defs>

      <rect x="18" y="18" width="944" height="374" rx="32" fill="#F4EFE8" stroke="rgba(16,12,13,.14)" />
      <text x="48" y="58" fill={C.green} fontSize="20" fontWeight="950">Pareto Pro · Défauts dominants</text>
      <text x="48" y="83" fill={C.gray} fontSize="12.5">
        Prioriser les défauts qui pèsent le plus sur la qualité, les retouches et l’exposition TMS.
      </text>

      {[0, 25, 50, 75, 100].map((v) => {
        const y = 318 - v * 2.1;
        return (
          <g key={v}>
            <line x1="82" y1={y} x2="820" y2={y} stroke="rgba(16,12,13,.10)" strokeDasharray="5 7" />
            <text x="42" y={y + 4} fill={C.gray} fontSize="10">{v}%</text>
          </g>
        );
      })}

      <line x1="82" y1="318" x2="820" y2="318" stroke="rgba(16,12,13,.24)" />
      <line x1="82" y1="108" x2="82" y2="318" stroke="rgba(16,12,13,.24)" />

      {DEFECTS.map((d, i) => {
        const previousCum = cum;
        cum += d.freq;
        const h = d.freq * 7;
        const x = 118 + i * 112;
        const y = 318 - h;
        const active = d.id === selected.id;
        const cx = x + 34;
        const cy = 318 - (cum / total) * 205;
        const prevCx = 118 + Math.max(0, i - 1) * 112 + 34;
        const prevCy = 318 - (previousCum / total) * 205;

        return (
          <g key={d.id} onClick={() => onSelect(d.id)} style={{ cursor: "pointer" }}>
            {i > 0 && <line x1={prevCx} y1={prevCy} x2={cx} y2={cy} stroke={C.copper} strokeWidth="4" strokeLinecap="round" />}
            <rect x={x} y={y} width="68" height={h} rx="13" fill={active ? C.green : "url(#paretoProBar)"} opacity={active ? 1 : 0.82} filter="url(#paretoShadow)" />
            <circle cx={cx} cy={cy} r={active ? 8 : 5.8} fill={active ? C.black : C.copper} stroke="#fff" strokeWidth="2" />
            <text x={cx} y={y - 12} textAnchor="middle" fill={C.black} fontSize="12" fontWeight="950">{d.freq}%</text>
            <text x={cx} y="345" textAnchor="middle" fill={active ? C.green : C.gray} fontSize="11" fontWeight={active ? "950" : "750"}>{d.short}</text>
          </g>
        );
      })}

      <rect x="835" y="108" width="94" height="210" rx="22" fill="#fff" stroke="rgba(16,12,13,.12)" />
      <text x="882" y="137" textAnchor="middle" fill={C.green} fontSize="12" fontWeight="950">Légende</text>
      <rect x="855" y="158" width="18" height="18" rx="5" fill={C.green} />
      <text x="880" y="172" fill={C.gray} fontSize="10.5">défaut actif</text>
      <circle cx="864" cy="201" r="6" fill={C.copper} />
      <text x="880" y="205" fill={C.gray} fontSize="10.5">cumul</text>
      <line x1="856" y1="232" x2="874" y2="232" stroke={C.copper} strokeWidth="4" />
      <text x="880" y="236" fill={C.gray} fontSize="10.5">courbe</text>
      <text x="882" y="280" textAnchor="middle" fill={C.black} fontSize="11" fontWeight="850">80/20</text>
      <text x="882" y="297" textAnchor="middle" fill={C.gray} fontSize="9.5">agir d’abord</text>
    </svg>
  );
}

function CriticalMatrix({ selected, onSelect }) {
  return (
    <svg className="qei-svg" viewBox="0 0 980 420" role="img">
      <defs>
        <linearGradient id="matrixProBg" x1="0" x2="1" y1="1" y2="0">
          <stop offset="0%" stopColor="#DDE3DD" />
          <stop offset="46%" stopColor="#E3DCD2" />
          <stop offset="100%" stopColor="#CC8B65" />
        </linearGradient>
        <filter id="matrixDotShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#100C0D" floodOpacity="0.18" />
        </filter>
      </defs>

      <rect x="18" y="18" width="944" height="384" rx="32" fill="#F4EFE8" stroke="rgba(16,12,13,.14)" />
      <text x="48" y="58" fill={C.green} fontSize="20" fontWeight="950">Matrice Criticité Pro</text>
      <text x="48" y="83" fill={C.gray} fontSize="12.5">Décider selon fréquence, gravité et urgence de traitement terrain.</text>

      <rect x="98" y="112" width="680" height="230" rx="24" fill="url(#matrixProBg)" stroke="rgba(16,12,13,.16)" />
      <line x1="438" y1="112" x2="438" y2="342" stroke="rgba(16,12,13,.20)" strokeDasharray="8 8" />
      <line x1="98" y1="227" x2="778" y2="227" stroke="rgba(16,12,13,.20)" strokeDasharray="8 8" />

      <text x="154" y="148" fill={C.green} fontSize="12" fontWeight="950">Surveiller</text>
      <text x="598" y="148" fill={C.risk} fontSize="12" fontWeight="950">Action immédiate</text>
      <text x="142" y="310" fill={C.gray} fontSize="12" fontWeight="950">Maintenir</text>
      <text x="598" y="310" fill={C.copper2} fontSize="12" fontWeight="950">Planifier</text>

      <text x="98" y="370" fill={C.gray} fontSize="11">Fréquence faible</text>
      <text x="670" y="370" fill={C.gray} fontSize="11">Fréquence élevée</text>
      <text x="42" y="130" fill={C.gray} fontSize="11" transform="rotate(-90 42 130)">Gravité élevée</text>

      {DEFECTS.map((d) => {
        const x = 98 + (d.freq / 30) * 640;
        const y = 342 - (d.sev / 100) * 205;
        const active = d.id === selected.id;
        return (
          <g key={d.id} onClick={() => onSelect(d.id)} style={{ cursor: "pointer" }}>
            <circle cx={x} cy={y} r={active ? 16 : 10} fill={active ? C.green : C.copper} stroke="#fff" strokeWidth="3" filter="url(#matrixDotShadow)" />
            <text x={x + 18} y={y + 5} fill={active ? C.black : C.gray} fontSize="11" fontWeight={active ? "950" : "800"}>{d.short}</text>
          </g>
        );
      })}

      <rect x="805" y="112" width="120" height="230" rx="22" fill="#fff" stroke="rgba(16,12,13,.12)" />
      <text x="865" y="141" textAnchor="middle" fill={C.green} fontSize="12" fontWeight="950">Décision</text>
      <text x="865" y="170" textAnchor="middle" fill={C.black} fontSize="19" fontWeight="950">{selected.freq}%</text>
      <text x="865" y="190" textAnchor="middle" fill={C.gray} fontSize="10">fréquence</text>
      <text x="865" y="228" textAnchor="middle" fill={C.black} fontSize="19" fontWeight="950">{selected.sev}/100</text>
      <text x="865" y="248" textAnchor="middle" fill={C.gray} fontSize="10">gravité</text>
      <rect x="824" y="278" width="82" height="30" rx="15" fill={riskColor(selected.sev)} />
      <text x="865" y="298" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="950">{riskLabel(selected.sev)}</text>
    </svg>
  );
}

function RoiSimulation({ targetReduction, setTargetReduction, unitCost, setUnitCost, data }) {
  const before = 100;
  const after = Math.max(0, 100 - targetReduction);

  return (
    <div className="qei-sim">
      <div className="qei-roi">
        <span>Gain potentiel</span>
        <strong>{data.roi} u</strong>
        <small>Défauts × gravité × réduction</small>
      </div>

      <label>
        <span>Réduction cible défauts/TMS</span>
        <b>{targetReduction}%</b>
        <input type="range" min="5" max="70" value={targetReduction} onChange={(e) => setTargetReduction(Number(e.target.value))} />
      </label>

      <label>
        <span>Coût unitaire estimé</span>
        <b>{unitCost.toFixed(1)} u / point</b>
        <input type="range" min="0.5" max="5" step="0.1" value={unitCost} onChange={(e) => setUnitCost(Number(e.target.value))} />
      </label>

      <svg className="qei-svg" viewBox="0 0 980 260" role="img">
        <rect x="18" y="18" width="944" height="224" rx="32" fill="#F4EFE8" stroke="rgba(16,12,13,.14)" />
        <text x="48" y="58" fill={C.green} fontSize="20" fontWeight="950">ROI Pro · Avant / Après prévention</text>
        <text x="48" y="82" fill={C.gray} fontSize="12">Visualiser l’effet attendu de la réduction des défauts et des contraintes TMS.</text>

        <text x="74" y="126" fill={C.black} fontSize="13" fontWeight="950">Situation actuelle</text>
        <rect x="220" y="108" width="600" height="30" rx="15" fill="rgba(16,12,13,.10)" />
        <rect x="220" y="108" width={before * 5.8} height="30" rx="15" fill={C.risk} />
        <text x="838" y="129" fill={C.black} fontSize="12" fontWeight="900">100%</text>

        <text x="74" y="177" fill={C.black} fontSize="13" fontWeight="950">Après action</text>
        <rect x="220" y="159" width="600" height="30" rx="15" fill="rgba(16,12,13,.10)" />
        <rect x="220" y="159" width={after * 5.8} height="30" rx="15" fill={C.green} />
        <text x="838" y="180" fill={C.black} fontSize="12" fontWeight="900">{after}%</text>

        <rect x="74" y="205" width="278" height="24" rx="12" fill="rgba(204,139,101,.18)" />
        <text x="213" y="222" textAnchor="middle" fill={C.black} fontSize="11" fontWeight="900">Gain estimé : {data.roi} unités</text>
      </svg>
    </div>
  );
}

function Ishikawa({ selected }) {
  const branches = [
    ["Main-d’œuvre", "fatigue · cadence", "micro-pauses · formation"],
    ["Méthode", selected.method, "standard · contrôle"],
    ["Machine", "réglage · support", "hauteur · accessibilité"],
    ["Matière", "poids · glisse", "variabilité textile"],
    ["Milieu", "éclairage · espace", "flux · encombrement"],
  ];

  return (
    <svg className="qei-svg" viewBox="0 0 980 420" role="img">
      <defs>
        <filter id="fishShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#100C0D" floodOpacity="0.14" />
        </filter>
      </defs>

      <rect x="18" y="18" width="944" height="384" rx="32" fill="#F4EFE8" stroke="rgba(16,12,13,.14)" />
      <text x="48" y="58" fill={C.green} fontSize="20" fontWeight="950">Ishikawa Pro · 5M ergonomique</text>
      <text x="48" y="83" fill={C.gray} fontSize="12.5">Relier la non-conformité aux facteurs humains, techniques et organisationnels.</text>

      <line x1="145" y1="220" x2="735" y2="220" stroke={C.green} strokeWidth="7" strokeLinecap="round" />
      <path d="M735 220 L802 178 L802 262 Z" fill={C.green} />

      <rect x="770" y="154" width="160" height="132" rx="28" fill={C.black} filter="url(#fishShadow)" />
      <text x="850" y="192" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="950">Effet visible</text>
      <text x="850" y="220" textAnchor="middle" fill={C.copper} fontSize="14" fontWeight="950">{selected.short}</text>
      <text x="850" y="245" textAnchor="middle" fill="rgba(244,239,232,.72)" fontSize="11">qualité + TMS</text>

      {branches.map((b, i) => {
        const x = 210 + i * 108;
        const top = i % 2 === 0;
        const y2 = top ? 122 : 326;
        const boxY = top ? 82 : 306;
        return (
          <g key={b[0]}>
            <line x1={x} y1="220" x2={x + 78} y2={y2} stroke={C.copper} strokeWidth="5" strokeLinecap="round" />
            <rect x={x - 20} y={boxY} width="190" height="68" rx="20" fill="#fff" stroke="rgba(16,12,13,.12)" filter="url(#fishShadow)" />
            <text x={x + 75} y={boxY + 24} textAnchor="middle" fill={C.black} fontSize="12" fontWeight="950">{b[0]}</text>
            <text x={x + 75} y={boxY + 43} textAnchor="middle" fill={C.gray} fontSize="10.5">{b[1]}</text>
            <text x={x + 75} y={boxY + 58} textAnchor="middle" fill={C.copper2} fontSize="9.5">{b[2]}</text>
          </g>
        );
      })}

      <rect x="52" y="344" width="660" height="28" rx="14" fill="rgba(1,51,40,.08)" />
      <text x="382" y="363" textAnchor="middle" fill={C.green} fontSize="11" fontWeight="900">
        Sortie attendue : cause racine validée + action corrective + preuve de maîtrise
      </text>
    </svg>
  );
}

function Checklist({ completed, toggleCheck }) {
  const total = CHECKLIST.flatMap((g) => g.items).length;
  const percent = Math.round((completed.length / total) * 100);
  const maturity =
    percent >= 90 ? "Maîtrise robuste" :
    percent >= 65 ? "Maîtrise partielle" :
    percent >= 35 ? "Analyse incomplète" :
    "Preuves insuffisantes";

  return (
    <div className="qei-check-pro">
      <div className="qei-check-dashboard">
        <div
          className="qei-gauge"
          style={{
            background: `conic-gradient(${C.green} ${Math.round((percent / 100) * 360)}deg, #E3DCD2 0deg)`,
          }}
        >
          <div>
            <strong>{percent}%</strong>
            <span>preuves</span>
          </div>
        </div>

        <div className="qei-check-summary">
          <span>Checklist QRQC terrain</span>
          <h3>{maturity}</h3>
          <p>
            L’objectif est de sécuriser la décision : chaque action doit être liée à une preuve observable,
            un responsable, un délai et un contrôle après correction.
          </p>
          <div className="qei-check-progress">
            <i style={{ width: `${percent}%` }} />
          </div>
          <small>{completed.length}/{total} éléments validés</small>
        </div>

        <div className="qei-check-verdict">
          <b>{percent >= 65 ? "Décision possible" : "Décision à consolider"}</b>
          <p>{percent >= 65 ? "Les preuves sont suffisantes pour engager ou confirmer l’action." : "Compléter les preuves terrain avant validation finale."}</p>
        </div>
      </div>

      <div className="qei-checks">
        {CHECKLIST.map((group, groupIndex) => {
          const done = group.items.filter((item) => completed.includes(item)).length;
          const groupPercent = Math.round((done / group.items.length) * 100);
          return (
            <div key={group.group} className="qei-check-group">
              <div className="qei-check-group-head">
                <b>{groupIndex + 1}. {group.group}</b>
                <span>{groupPercent}%</span>
              </div>

              <div className="qei-mini-progress">
                <i style={{ width: `${groupPercent}%` }} />
              </div>

              {group.items.map((item) => (
                <label key={item} className={completed.includes(item) ? "checked" : ""}>
                  <input type="checkbox" checked={completed.includes(item)} onChange={() => toggleCheck(item)} />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}


function StatusPill({ children, tone = "neutral" }) {
  return <span className={`qei-status qei-status-${tone}`}>{children}</span>;
}

function InfoTile({ icon, label, value, note, tone = "neutral" }) {
  return (
    <div className={`qei-info-tile qei-info-tile-${tone}`}>      <div>
        <span>{label}</span>
        <b>{value}</b>
        {note ? <small>{note}</small> : null}
      </div>
    </div>
  );
}

function StructuredDefectAnalysis({ selected, onSelect }) {
  const selectedRpn = Math.round((selected.freq * selected.sev * selected.detect) / 100);

  return (
    <Card
      title="Analyse défauts structurée"
      subtitle="Vue métier : criticité, poste, segment TMS, cause, action et preuve attendue."
      tag="Diagnostic"
    >
      <div className="qei-tile-grid">
        <InfoTile icon="defect" label="Défaut actif" value={selected.name} note={selected.family} tone="danger" />
        <InfoTile icon="station" label="Poste concerné" value={selected.station} note="Zone d’observation terrain" tone="green" />
        <InfoTile icon="severity" label="Criticité" value={`${selected.sev}/100`} note={`RPN ${selectedRpn}`} tone="copper" />
        <InfoTile icon="body" label="Segment TMS" value={selected.body} note="Exposition biomécanique" tone="dark" />
      </div>

      <div className="qei-decision-strip">
        <div>          <span>Preuve attendue</span>
          <b>{selected.evidence}</b>
        </div>
        <div>          <span>Action recommandée</span>
          <b>{selected.action}</b>
        </div>
        <div>          <span>Responsable</span>
          <b>{selected.owner}</b>
        </div>
        <div>          <span>Délai</span>
          <b>{selected.due}</b>
        </div>
      </div>

      <div className="qei-table-wrap qei-pro-table-wrap">
        <table className="qei-pro-table">
          <thead>
            <tr>
              <th>Priorité</th>
              <th>Défaut qualité</th>
              <th>Poste / famille</th>
              <th>Fréq.</th>
              <th>Gravité</th>
              <th>RPN</th>
              <th>Segment TMS</th>
              <th>Cause ergonomique</th>
              <th>Action recommandée</th>
              <th>Décision</th>
            </tr>
          </thead>
          <tbody>
            {DEFECTS.map((d, index) => {
              const rpn = Math.round((d.freq * d.sev * d.detect) / 100);
              const active = d.id === selected.id;
              const tone = d.sev >= 85 ? "danger" : d.sev >= 70 ? "warn" : "neutral";

              return (
                <tr key={d.id} className={active ? "active" : ""} onClick={() => onSelect(d.id)}>
                  <td>
                    <div className="qei-cell-text">                      <span>
                        <b>#{index + 1}</b>
                        <small>{d.method}</small>
                      </span>
                    </div>
                  </td>
                  <td>
                    <b>{d.name}</b>
                    <small>{d.evidence}</small>
                  </td>
                  <td>
                    {d.station}
                    <small>{d.family}</small>
                  </td>
                  <td><StatusPill tone="neutral">{d.freq}%</StatusPill></td>
                  <td><StatusPill tone={tone}>{d.sev}/100</StatusPill></td>
                  <td><b>{rpn}</b></td>
                  <td>{d.body}</td>
                  <td>{d.cause}</td>
                  <td>{d.action}</td>
                  <td>
                    <StatusPill tone={d.sev >= 85 ? "danger" : "warn"}>
                      {d.sev >= 85 ? "Action immédiate" : "À planifier"}
                    </StatusPill>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="qei-table-note">
        <b>Lecture ergonomique :</b> cliquer sur une ligne met à jour le diagnostic, les schémas et le rapport. Le tableau relie la non-conformité au geste réel et à l’action vérifiable.
      </div>
    </Card>
  );
}

function StructuredQRQC({ selected, completed, toggleCheck }) {
  const qrqcRows = [
    {      step: "1. Sécuriser",
      objective: "Isoler le défaut et éviter sa répétition immédiate.",
      proof: "Photo défaut + produit isolé",
      owner: "Qualité ligne",
      due: "Aujourd’hui",
      checklist: "Photo du défaut",
    },
    {      step: "2. Observer",
      objective: "Identifier le poste, le geste réel et le moment du cycle.",
      proof: "Vidéo courte ou observation directe",
      owner: "Méthodes + HSE",
      due: "J+1",
      checklist: "Moment du cycle noté",
    },
    {      step: "3. Comprendre",
      objective: "Relier défaut qualité, cause 5M et contrainte TMS.",
      proof: "Cause 5M + segment corporel",
      owner: "Ergonomie",
      due: "J+2",
      checklist: "Cause 5M discutée",
    },
    {      step: "4. Décider",
      objective: "Choisir l’action corrective la plus simple et vérifiable.",
      proof: selected.action,
      owner: selected.owner,
      due: selected.due,
      checklist: "Action corrective définie",
    },
    {      step: "5. Vérifier",
      objective: "Contrôler l’efficacité après mise en place.",
      proof: "Avant / après défauts + inconfort",
      owner: "QRQC atelier",
      due: "J+30",
      checklist: "Contrôle après action prévu",
    },
  ];

  const doneCount = qrqcRows.filter((r) => completed.includes(r.checklist)).length;

  return (
    <Card
      title="QRQC terrain structuré"
      subtitle="Workflow clair : sécuriser, observer, comprendre, décider, vérifier."
      tag={`${doneCount}/${qrqcRows.length}`}
    >
      <div className="qei-qrqc-flow">
        {qrqcRows.map((row, index) => {
          const done = completed.includes(row.checklist);
          return (
            <div className={`qei-qrqc-step ${done ? "done" : ""}`} key={row.step}>              <span>{row.step}</span>
              <b>{done ? "Validé" : "À compléter"}</b>
              {index < qrqcRows.length - 1 ? <i /> : null}
            </div>
          );
        })}
      </div>

      <div className="qei-qrqc-summary">
        <div>          <span>Défaut traité</span>
          <b>{selected.name}</b>
          <small>{selected.station} · {selected.body}</small>
        </div>
        <div>          <span>Cause principale</span>
          <b>{selected.method}</b>
          <small>{selected.cause}</small>
        </div>
        <div>          <span>Action cible</span>
          <b>{selected.due}</b>
          <small>{selected.action}</small>
        </div>
      </div>

      <div className="qei-table-wrap qei-pro-table-wrap">
        <table className="qei-pro-table">
          <thead>
            <tr>
              <th>Étape QRQC</th>
              <th>Objectif terrain</th>
              <th>Preuve attendue</th>
              <th>Responsable</th>
              <th>Délai</th>
              <th>Statut checklist</th>
              <th>Décision</th>
            </tr>
          </thead>
          <tbody>
            {qrqcRows.map((row) => {
              const done = completed.includes(row.checklist);
              return (
                <tr key={row.step}>
                  <td>
                    <div className="qei-cell-text">                      <b>{row.step}</b>
                    </div>
                  </td>
                  <td>{row.objective}</td>
                  <td>{row.proof}</td>
                  <td>{row.owner}</td>
                  <td><StatusPill tone="neutral">{row.due}</StatusPill></td>
                  <td>
                    <label className={`qei-inline-check ${done ? "checked" : ""}`}>
                      <input type="checkbox" checked={done} onChange={() => toggleCheck(row.checklist)} />
                      {done ? "Validé" : "À compléter"}
                    </label>
                  </td>
                  <td>
                    <StatusPill tone={done ? "success" : "warn"}>
                      {done ? "Preuve OK" : "Preuve requise"}
                    </StatusPill>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Checklist completed={completed} toggleCheck={toggleCheck} />
    </Card>
  );
}

function StructuredActionPlan({ selected }) {
  const rows = [
    {      axis: "Correction poste",
      action: selected.action,
      priority: selected.sev >= 85 ? "P1 critique" : "P2 élevé",
      owner: selected.owner,
      due: selected.due,
      indicator: "Réduction fréquence défaut",
      target: `-${Math.min(50, selected.freq + 10)}%`,
      status: "À lancer",
    },
    {      axis: "Preuve terrain",
      action: selected.evidence,
      priority: "P1",
      owner: "Qualité ligne",
      due: "Avant clôture",
      indicator: "Preuve jointe",
      target: "100%",
      status: "À vérifier",
    },
    {      axis: "Standardisation",
      action: "Mettre à jour standard poste, contrôle visuel et consigne opérateur.",
      priority: "P2",
      owner: "Méthodes",
      due: "J+14",
      indicator: "Standard appliqué",
      target: "1 standard validé",
      status: "Planifié",
    },
    {      axis: "Prévention TMS",
      action: `Réduire contrainte sur ${selected.body} par ajustement poste, micro-pauses ou aide technique.`,
      priority: "P2",
      owner: "HSE + Ergonomie",
      due: "J+21",
      indicator: "Inconfort déclaré",
      target: "-30%",
      status: "À suivre",
    },
    {      axis: "Contrôle efficacité",
      action: "Comparer avant/après : défauts, retouches, temps perdu et inconfort.",
      priority: "P1",
      owner: "QRQC atelier",
      due: "J+30",
      indicator: "Rapport avant/après",
      target: "Validé",
      status: "À mesurer",
    },
  ];

  return (
    <Card
      title="Plan d’actions structuré"
      subtitle="Actions priorisées avec icônes, responsable, échéance, indicateur et statut."
      tag="PDCA"
    >
      <div className="qei-action-board">
        {rows.map((row) => (
          <div className="qei-action-card" key={row.axis}>
            <div className="qei-action-card-head-clean">              <StatusPill tone={row.priority.includes("P1") ? "danger" : "warn"}>{row.priority}</StatusPill>
            </div>
            <span>{row.axis}</span>
            <p>{row.action}</p>
            <div className="qei-action-meta">
              <small>{row.owner}</small>
              <small>{row.due}</small>
            </div>
          </div>
        ))}
      </div>

      <div className="qei-table-wrap qei-pro-table-wrap">
        <table className="qei-pro-table">
          <thead>
            <tr>
              <th>Axe</th>
              <th>Action</th>
              <th>Priorité</th>
              <th>Responsable</th>
              <th>Échéance</th>
              <th>Indicateur</th>
              <th>Cible</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.axis}>
                <td>
                  <div className="qei-cell-text">                    <b>{row.axis}</b>
                  </div>
                </td>
                <td>{row.action}</td>
                <td>
                  <StatusPill tone={row.priority.includes("P1") ? "danger" : "warn"}>
                    {row.priority}
                  </StatusPill>
                </td>
                <td>{row.owner}</td>
                <td>{row.due}</td>
                <td>{row.indicator}</td>
                <td><b>{row.target}</b></td>
                <td><StatusPill tone="neutral">{row.status}</StatusPill></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
function ActionPlan({ selected }) {
  const actions = [
    ["Action immédiate", selected.action, "J+1 à J+7"],
    ["Preuve terrain", selected.evidence, "Avant validation"],
    ["Standardisation", "Mettre à jour le standard poste + contrôle visuel.", "J+14"],
    ["Suivi", "Comparer défauts, retouches et inconfort après action.", "J+30"],
  ];

  return (
    <div className="qei-visual-grid">
      {actions.map(([title, text, due]) => (
        <div className="qei-box" key={title}>
          <span>{title}</span>
          <p>{text}</p>
          <div className="qei-owner" style={{ marginTop: 12 }}>
            <b>{due}</b>
            <span>{selected.owner}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function DefectsTable({ selected }) {
  return (
    <Card title="Cartographie défaut qualité ↔ cause ergonomique ↔ action" subtitle="Traçabilité décisionnelle." tag="Tableau">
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
              <th>Méthode</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {DEFECTS.map((d) => (
              <tr key={d.id} className={d.id === selected.id ? "active" : ""}>
                <td><b>{d.name}</b></td>
                <td>{d.station}</td>
                <td>{d.freq}%</td>
                <td>{d.sev}/100</td>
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
  );
}










