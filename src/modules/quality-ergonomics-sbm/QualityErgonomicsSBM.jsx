"use client";
import GlobalRichReportButton from "../../../app/GlobalRichReportButton";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React, { useMemo, useState } from "react";

const LOGO = "data:image/png;base64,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";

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
  const safe = (value) =>
    String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");

  const defects = filtered && filtered.length ? filtered : [];
  const active = selected || defects[0] || {};
  const now = new Date().toLocaleString("fr-FR");

  const calcRpn = (d) =>
    Math.round(((Number(d.freq) || 0) * (Number(d.sev) || 0) * (Number(d.detect || 60))) / 100);

  const checklistTotal = typeof CHECKLIST !== "undefined"
    ? CHECKLIST.flatMap((g) => g.items || []).length
    : 12;

  const checklistDone = completed?.length || 0;
  const compliance = checklistTotal ? Math.round((checklistDone / checklistTotal) * 100) : 0;

  const checklistRows = [
    ["Sécuriser", "Isoler la pièce ou le lot douteux", "Photo défaut + référence commande + poste", "Qualité", "Immédiat", "Prioritaire"],
    ["Observer", "Comparer geste prescrit et geste réellement réalisé", "Capture vidéo ou observation terrain", "HSE / Ergonome", "J+1", "À documenter"],
    ["Analyser", "Relier défaut, 5M et segment corporel exposé", "Ishikawa + body map + matrice criticité", "Méthodes + Qualité", "J+3", "Analyse"],
    ["Corriger", "Installer support, gabarit, réglage ou standard visuel", "Photo avant/après + retour opérateur", "Production", "J+7", "Action"],
    ["Contrôler", "Comparer défauts, reprises, inconfort et temps cycle", "Indicateurs J+1 / J+7 / J+30", "Manager ligne", "J+30", "Suivi"],
  ];

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<title>SBM · Rapport Qualité Ergonomie TMS</title>
<style>
@page {
  size: A4;
  margin: 10mm;
}

* {
  box-sizing: border-box;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}

body {
  margin: 0;
  background: #111827;
  color: #0f172a;
  font-family: "Segoe UI", Arial, sans-serif;
  line-height: 1.45;
}

.page {
  width: 190mm;
  min-height: 277mm;
  margin: 0 auto;
  padding: 12mm;
  page-break-after: always;
  position: relative;
  overflow: hidden;
  background: #111827;
}

.page:last-child {
  page-break-after: auto;
}

.cover {
  min-height: 252mm;
  border-radius: 30px;
  padding: 30px;
  color: #111827;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background:
    radial-gradient(circle at 12% 0%, rgba(37,99,235,.34), transparent 36%),
    radial-gradient(circle at 88% 4%, rgba(22,163,74,.22), transparent 34%),
    linear-gradient(135deg, #020617 0%, #0f172a 52%, #111827 100%);
}

.cover-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 22px;
}

.logo {
  width: 160px;
  height: 82px;
  object-fit: contain;
  background: #111827;
  border-radius: 20px;
  padding: 10px;
  box-shadow: 0 20px 48px rgba(0,0,0,.36);
}

.meta {
  text-align: right;
  color: #cbd5e1;
  font-size: 11px;
  line-height: 1.6;
}

.meta b {
  color: #111827;
  display: block;
  font-size: 13px;
}

.eyebrow {
  margin: 54px 0 12px;
  color: #93c5fd;
  font-size: 11px;
  font-weight: 900;
  letter-spacing: .16em;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  max-width: 820px;
  color: #111827;
  font-size: 54px;
  line-height: .94;
  letter-spacing: -2px;
  font-weight: 950;
}

.subtitle {
  max-width: 780px;
  margin-top: 18px;
  color: #e2e8f0;
  font-size: 15px;
  line-height: 1.72;
  font-weight: 650;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-top: 30px;
}

.kpi {
  border: 1px solid rgba(255,255,255,.18);
  border-radius: 22px;
  padding: 16px;
  background: rgba(255,255,255,.11);
}

.kpi span {
  display: block;
  color: #cbd5e1;
  font-size: 9px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: .09em;
}

.kpi b {
  display: block;
  margin-top: 8px;
  color: #111827;
  font-size: 28px;
  letter-spacing: -.04em;
}

.cover-panels {
  display: grid;
  grid-template-columns: 1.1fr .9fr;
  gap: 16px;
}

.cover-panel {
  border-radius: 22px;
  padding: 18px;
  background: rgba(255,255,255,.10);
  border: 1px solid rgba(255,255,255,.18);
}

.cover-panel h3 {
  margin: 0 0 9px;
  color: #111827;
  font-size: 16px;
}

.cover-panel p {
  margin: 6px 0;
  color: #e2e8f0;
  font-size: 12px;
  line-height: 1.58;
}

h2 {
  margin: 0 0 14px;
  color: #020617;
  font-size: 24px;
  font-weight: 950;
  letter-spacing: -.04em;
  padding-bottom: 9px;
  border-bottom: 3px solid #2563eb;
}

h3 {
  margin: 0 0 8px;
  color: #020617;
  font-size: 16px;
  font-weight: 950;
}

p {
  color: #1e293b;
}

.section {
  margin-bottom: 18px;
  page-break-inside: avoid;
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.grid-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.box {
  border: 1px solid #cbd5e1;
  border-radius: 18px;
  padding: 14px;
  background: #111827;
  box-shadow: 0 10px 26px rgba(15,23,42,.07);
}

.box.danger {
  border-left: 7px solid #dc2626;
  background: linear-gradient(180deg, #111827 0%, #fef2f2 100%);
}

.box.blue {
  border-left: 7px solid #2563eb;
  background: linear-gradient(180deg, #111827 0%, #eff6ff 100%);
}

.box.green {
  border-left: 7px solid #16a34a;
  background: linear-gradient(180deg, #111827 0%, #f0fdf4 100%);
}

.box p {
  margin: 6px 0;
  font-size: 11.5px;
  line-height: 1.55;
}

.badge {
  display: inline-block;
  padding: 6px 9px;
  border-radius: 999px;
  font-size: 9px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: .06em;
}

.badge.red {
  background: #fee2e2;
  color: #7f1d1d;
  border: 1px solid #fca5a5;
}

.badge.blue {
  background: #dbeafe;
  color: #1e3a8a;
  border: 1px solid #93c5fd;
}

.badge.green {
  background: #dcfce7;
  color: #14532d;
  border: 1px solid #86efac;
}

.table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 8.6px;
}

.table th {
  background: #020617;
  color: #111827;
  text-align: left;
  padding: 6px;
  font-weight: 900;
}

.table td {
  border: 1px solid #cbd5e1;
  padding: 6px;
  vertical-align: top;
  word-break: break-word;
}

.table tr:nth-child(even) td {
  background: #f8fafc;
}

.small {
  display: block;
  margin-top: 3px;
  color: #475569;
  font-size: 8px;
}

.bar {
  height: 9px;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
  border: 1px solid #cbd5e1;
}

.bar i {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #2563eb, #dc2626);
}
.phase {
  color: #1d4ed8 !important;
  font-weight: 950 !important;
}

.footer {
  position: absolute;
  left: 12mm;
  right: 12mm;
  bottom: 7mm;
  border-top: 1px solid #cbd5e1;
  padding-top: 5px;
  display: flex;
  justify-content: space-between;
  color: #64748b;
  font-size: 8.5px;
  text-transform: uppercase;
  letter-spacing: .08em;
}

.marker {
  color: #16a34a;
  font-weight: 950;
}

@media print {
  .page {
    width: auto;
    min-height: auto;
    margin: 0;
  }
}
</style>
</head>

<body>
  <div class="page">
    <div class="cover">
      <div>
        <div class="cover-top">
          <img class="logo" src="data:image/png;base64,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" alt="SBM logo" />
          <div class="meta">
            <b>SBM Tunisie</b>
            Rapport généré le ${safe(now)}<br/>
            ErgoAI_TMS · Qualité · Ergonomie · Prévention
          </div>
        </div>

        <p class="eyebrow">Rapport décisionnel qualité × ergonomie × TMS</p>
        <h1>Rapport Qualité · Ergonomie · TMS</h1>
<div style={{
  margin: "18px 0",
  display: "flex",
  justifyContent: "flex-end",
  gap: 12,
  flexWrap: "wrap"
}}>
  <GlobalRichReportButton />
</div>
        <p class="subtitle">
          <span class="marker">RAPPORT_BUILDREPORT_CORRIGE_VISIBLE</span> · Rapport professionnel reliant défauts qualité,
          gestes réels, contraintes biomécaniques, causes 5M, checklist QRQC,
          actions correctives et retour sur prévention.
        </p>

        <div class="kpi-grid">
          <div class="kpi"><span>Risque global</span><b>${safe(data?.globalRisk ?? 0)}/100</b></div>
          <div class="kpi"><span>RPN actif</span><b>${safe(data?.rpn ?? calcRpn(active))}</b></div>
          <div class="kpi"><span>Preuves validées</span><b>${compliance}%</b></div>
          <div class="kpi"><span>ROI estimé</span><b>${safe(data?.roi ?? 0)} u</b></div>
        </div>
      </div>

      <div class="cover-panels">
        <div class="cover-panel">
          <h3>Diagnostic prioritaire</h3>
          <p><b>${safe(active.name)}</b> au poste <b>${safe(active.station)}</b>.</p>
          <p>${safe(active.cause)}</p>
          <p>Segment corporel dominant : <b>${safe(active.body)}</b>.</p>
        </div>
        <div class="cover-panel">
          <h3>Décision recommandée</h3>
          <p>${safe(active.action)}</p>
          <p>Preuve attendue : <b>${safe(active.evidence)}</b>.</p>
          <p>Objectif de réduction : <b>${safe(targetReduction)}%</b> · Coût unitaire : <b>${safe(unitCost)} u</b>.</p>
        </div>
      </div>
    </div>
  </div>

  <div class="page">
    <div class="section">
      <h2>1. Synthèse exécutive</h2>
      <div class="grid-2">
        <div class="box danger">
          <span class="badge red">Priorité prévention</span>
          <h3 style="margin-top:10px;">Défaut critique observé</h3>
          <p><b>${safe(active.name)}</b> · poste <b>${safe(active.station)}</b>.</p>
          <p>Fréquence ${safe(active.freq)}% · Gravité ${safe(active.sev)}/100 · RPN ${calcRpn(active)}.</p>
          <p>${safe(active.cause)}</p>
        </div>

        <div class="box blue">
          <span class="badge blue">Action terrain</span>
          <h3 style="margin-top:10px;">Décision opérationnelle</h3>
          <p>${safe(active.action)}</p>
          <p><b>Preuve attendue :</b> ${safe(active.evidence)}</p>
          <p><b>Responsables :</b> Qualité + Méthodes + HSE · <b>Délai :</b> J+7</p>
        </div>
      </div>
    </div>

    <div class="section">
      <h2>2. Cartographie défaut → TMS → action</h2>
      <table class="table">
        <thead>
          <tr>
            <th>Défaut</th>
            <th>Poste</th>
            <th>Fréq.</th>
            <th>Gravité</th>
            <th>RPN</th>
            <th>Segment</th>
            <th>Cause terrain</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${defects.map((d) => `
            <tr>
              <td><b>${safe(d.name)}</b><span class="small">${safe(d.family)}</span></td>
              <td>${safe(d.station)}</td>
              <td>${safe(d.freq)}%</td>
              <td>
                ${safe(d.sev)}/100
                <div class="bar"><i style="width:${Math.max(0, Math.min(100, Number(d.sev) || 0))}%"></i></div>
              </td>
              <td><b>${calcRpn(d)}</b></td>
              <td>${safe(d.body)}</td>
              <td>${safe(d.cause)}</td>
              <td>${safe(d.action)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>

    <div class="footer">
      <span>SBM Tunisie · ErgoAI_TMS</span>
      <span>Qualité · Ergonomie · TMS · ROI</span>
    </div>
  </div>

  <div class="page">
    <div class="section">
      <h2>3. Analyse causale 5M</h2>
      <div class="grid-3">
        <div class="box"><h3>Main-d’œuvre</h3><p>Fatigue, apprentissage, attention divisée, pression cadence, variabilité des gestes.</p></div>
        <div class="box"><h3>Méthode</h3><p>Standard insuffisant, contrôle tardif, gabarit absent ou imprécis, reprises non tracées.</p></div>
        <div class="box"><h3>Machine</h3><p>Réglage poste, hauteur table, support insuffisant, outil inadapté ou difficile d’accès.</p></div>
        <div class="box"><h3>Matière</h3><p>Poids textile, glisse, plis, grandes dimensions, variabilité selon commande sur mesure.</p></div>
        <div class="box"><h3>Milieu</h3><p>Éclairage, encombrement, flux propre-sale, espace disponible, chariot et circulation.</p></div>
        <div class="box danger"><h3>Défaut + TMS</h3><p>${safe(active.name)} · ${safe(active.body)} · geste réel contraint.</p></div>
      </div>
    </div>

    <div class="section">
      <h2>4. Checklist QRQC terrain structurée</h2>
      <div class="checklist">
        <div class="check-row check-head">
          <div>Phase</div>
          <div>Action terrain</div>
          <div>Preuve attendue</div>
          <div>Responsable</div>
          <div>Délai</div>
          <div>Statut</div>
        </div>
        ${checklistRows.map((r) => `
          <div class="check-row">
            <div><p class="phase">${safe(r[0])}</p></div>
            <div><strong>${safe(r[1])}</strong></div>
            <div><p>${safe(r[2])}</p></div>
            <div><p>${safe(r[3])}</p></div>
            <div><p>${safe(r[4])}</p></div>
            <div><span class="badge ${r[5] === "Prioritaire" ? "red" : r[5] === "Suivi" ? "green" : "blue"}">${safe(r[5])}</span></div>
          </div>
        `).join("")}
      </div>
    </div>

    <div class="section">
      <h2>5. Plan d’action priorisé</h2>
      <div class="grid-2">
        <div class="box green">
          <span class="badge green">Action immédiate</span>
          <h3 style="margin-top:10px;">Poste et geste réel</h3>
          <p>Installer ou tester une solution visible au poste : table réglable, support avant-bras, gabarit dimensionnel, zone de dépôt propre-sale.</p>
          <p><b>Indicateur :</b> baisse défauts, reprises, inconfort et temps de correction.</p>
        </div>
        <div class="box blue">
          <span class="badge blue">Contrôle</span>
          <h3 style="margin-top:10px;">Validation J+1 / J+7 / J+30</h3>
          <p>Comparer avant/après : fréquence défaut, gravité TMS, preuves photo, feedback opérateur et stabilité du standard.</p>
          <p><b>Sortie attendue :</b> décision maintenir, ajuster ou étendre à d’autres postes.</p>
        </div>
      </div>
    </div>

    <div class="footer">
      <span>Rapport généré automatiquement</span>
      <span>SBM · Executive QEI Report</span>
    </div>
  </div>

  <div class="page">
    <div class="section">
      <h2>6. Modèles visuels d’analyse terrain</h2>

      <div class="model-grid">
        <div class="schema-card">
          <h3>Modèle SIPOC · Défaut qualité → contrainte ergonomique</h3>
          <svg viewBox="0 0 760 230">
            <defs>
              <linearGradient id="sipocBlue" x1="0" x2="1">
                <stop offset="0%" stop-color="#dbeafe"/>
                <stop offset="100%" stop-color="#eff6ff"/>
              </linearGradient>
            </defs>
            ${["Supplier","Input","Process","Output","Customer"].map((label, i) => `
              <g>
                <rect x="${20 + i * 148}" y="42" width="126" height="88" rx="18" fill="url(#sipocBlue)" stroke="#2563eb" stroke-width="2"/>
                <text x="${83 + i * 148}" y="76" text-anchor="middle" fill="#020617" font-size="16" font-weight="900">${label}</text>
                <text x="${83 + i * 148}" y="103" text-anchor="middle" fill="#C8D6EA" font-size="11" font-weight="700">
                  ${i === 0 ? "Matière / méthode" : i === 1 ? "Tissu / commande" : i === 2 ? "Geste réel" : i === 3 ? "Défaut / TMS" : "Client / opérateur"}
                </text>
                ${i < 4 ? `<path d="M${146 + i * 148} 86 H${166 + i * 148}" stroke="#020617" stroke-width="3" marker-end="url(#arrow)"/>` : ""}
              </g>
            `).join("")}
            <defs>
              <marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                <path d="M0 0 L8 4 L0 8 Z" fill="#020617"/>
              </marker>
            </defs>
            <rect x="42" y="158" width="676" height="44" rx="16" fill="#fee2e2" stroke="#dc2626"/>
            <text x="380" y="184" text-anchor="middle" fill="#7f1d1d" font-size="14" font-weight="900">
              Point critique : défaut qualité + posture contrainte + preuve terrain
            </text>
          </svg>
          <p>Ce modèle sert à relier la variabilité textile, le geste réel, le défaut produit et le risque TMS observable.</p>
        </div>

        <div class="schema-card">
          <h3>Ishikawa 5M · Cause racine qualité-ergonomie</h3>
          <svg viewBox="0 0 760 230">
            <line x1="95" y1="115" x2="650" y2="115" stroke="#020617" stroke-width="4"/>
            <polygon points="650,100 710,115 650,130" fill="#020617"/>
            ${[
              ["Main-d’œuvre", 180, 45],
              ["Méthode", 310, 45],
              ["Machine", 440, 45],
              ["Matière", 245, 185],
              ["Milieu", 390, 185]
            ].map(([label, x, y]) => `
              <line x1="${x}" y1="${y < 100 ? y + 25 : y - 25}" x2="${x + 70}" y2="115" stroke="#2563eb" stroke-width="3"/>
              <rect x="${x - 55}" y="${y - 22}" width="118" height="44" rx="14" fill="#eff6ff" stroke="#2563eb"/>
              <text x="${x + 4}" y="${y + 5}" text-anchor="middle" fill="#020617" font-size="12" font-weight="900">${label}</text>
            `).join("")}
            <rect x="555" y="78" width="150" height="74" rx="18" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
            <text x="630" y="108" text-anchor="middle" fill="#7f1d1d" font-size="13" font-weight="950">${safe(active.name)}</text>
            <text x="630" y="130" text-anchor="middle" fill="#7f1d1d" font-size="10" font-weight="800">${safe(active.body)}</text>
          </svg>
          <p>L’objectif est d’éviter une explication unique : le défaut est traité comme un système technique, humain et organisationnel.</p>
        </div>

        <div class="schema-card">
          <h3>Matrice criticité · fréquence × gravité</h3>
          <svg viewBox="0 0 760 260">
            <defs>
              <linearGradient id="critGrad" x1="0" x2="1">
                <stop offset="0%" stop-color="#dcfce7"/>
                <stop offset="48%" stop-color="#fef3c7"/>
                <stop offset="100%" stop-color="#fee2e2"/>
              </linearGradient>
            </defs>
            <rect x="70" y="28" width="600" height="180" rx="22" fill="url(#critGrad)" stroke="#475569" stroke-width="2"/>
            <line x1="70" y1="208" x2="670" y2="208" stroke="#020617" stroke-width="3"/>
            <line x1="70" y1="208" x2="70" y2="28" stroke="#020617" stroke-width="3"/>
            <text x="78" y="238" fill="#020617" font-size="12" font-weight="900">Fréquence faible</text>
            <text x="555" y="238" fill="#020617" font-size="12" font-weight="900">Fréquence forte</text>
            <text x="24" y="70" fill="#020617" font-size="12" font-weight="900" transform="rotate(-90 24 70)">Gravité élevée</text>
            ${defects.map((d, i) => {
              const x = 70 + Math.min(96, Math.max(5, Number(d.freq) || 5)) * 6;
              const y = 208 - Math.min(96, Math.max(5, Number(d.sev) || 5)) * 1.8;
              return `<circle cx="${x}" cy="${y}" r="${d.name === active.name ? 13 : 9}" fill="${d.name === active.name ? "#dc2626" : "#2563eb"}" stroke="#111827" stroke-width="3"/>
              <text x="${x + 14}" y="${y - 8}" fill="#020617" font-size="9" font-weight="800">${safe(d.name)}</text>`;
            }).join("")}
          </svg>
          <p>Les points les plus à droite et en haut doivent être traités en priorité car ils combinent répétition et gravité.</p>
        </div>

        <div class="schema-card">
          <h3>Body map synthétique · exposition segmentaire</h3>
          <svg viewBox="0 0 760 260">
            <circle cx="180" cy="55" r="28" fill="#f1c7a8" stroke="#7c2d12" stroke-width="2"/>
            <path d="M150 95 C130 135 132 188 150 220 H210 C228 188 230 135 210 95 Z" fill="#1d4ed8" stroke="#020617" stroke-width="2"/>
            <path d="M150 115 C105 135 90 165 80 210" stroke="#f1c7a8" stroke-width="16" stroke-linecap="round"/>
            <path d="M210 115 C255 135 270 165 280 210" stroke="#f1c7a8" stroke-width="16" stroke-linecap="round"/>
            <ellipse cx="180" cy="135" rx="72" ry="54" fill="#dc2626" opacity=".34"/>
            <ellipse cx="128" cy="118" rx="48" ry="34" fill="#dc2626" opacity=".28"/>
            <ellipse cx="232" cy="118" rx="48" ry="34" fill="#dc2626" opacity=".28"/>
            ${[
              ["Cou", 62, 390, 55, "#b45309"],
              ["Épaules", 86, 390, 92, "#dc2626"],
              ["Dos", 90, 390, 129, "#dc2626"],
              ["Poignet · main", 78, 390, 166, "#ea580c"],
              ["Genoux", 46, 390, 203, "#2563eb"]
            ].map(([label, score, x, y, color]) => `
              <text x="${x}" y="${y}" fill="#020617" font-size="12" font-weight="900">${label}</text>
              <rect x="${x + 110}" y="${y - 11}" width="190" height="12" rx="6" fill="#e2e8f0"/>
              <rect x="${x + 110}" y="${y - 11}" width="${Number(score) * 1.9}" height="12" rx="6" fill="${color}"/>
              <text x="${x + 315}" y="${y}" fill="${color}" font-size="12" font-weight="900">${score}/100</text>
            `).join("")}
          </svg>
          <p>Cette synthèse montre les zones corporelles à documenter par photo, vidéo ou observation courte.</p>
        </div>
      </div>
    </div>
  </div>

  <div class="page">
    <div class="section">
      <h2>7. Tableau de preuves terrain et photos à intégrer</h2>
      <p style="font-size:11.5px; font-weight:700; color:#1e293b;">
        Les emplacements ci-dessous doivent être complétés par des captures réelles : défaut produit, posture opérateur,
        poste avant/après, standard visuel et preuve de contrôle. Ces preuves rendent le rapport exploitable par HSE,
        Qualité, Méthodes et Production.
      </p>

      <div class="photo-grid">
        ${[
          ["Photo défaut produit", "Zoom sur dimension, couture, pli, tache ou emballage non conforme."],
          ["Posture réelle opérateur", "Capture dos, épaules, cou, poignet ou main pendant l’action réelle."],
          ["Poste avant action", "Montrer table, outil, tissu, flux, encombrement et portée bras."],
          ["Poste après action", "Montrer support, gabarit, réglage, standard ou zone séparée."],
          ["Standard visuel", "Photo du repère qualité affiché au poste."],
          ["Preuve contrôle", "Mesure, grille QRQC, validation opérateur ou indicateur avant/après."]
        ].map(([title, desc]) => `
          <div class="photo-slot">
            <div class="photo-box">Insérer photo</div>
            <b>${title}</b>
            <span>${desc}</span>
          </div>
        `).join("")}
      </div>
    </div>

    <div class="section">
      <h2>8. Tableau détaillé d’actions correctives</h2>
      <table class="detail-table">
        <thead>
          <tr>
            <th>Action</th>
            <th>Problème ciblé</th>
            <th>Preuve attendue</th>
            <th>Indicateur</th>
            <th>Responsable</th>
            <th>Échéance</th>
          </tr>
        </thead>
        <tbody>
          ${[
            ["Table réglable", "Flexion du tronc, portée bras, fatigue épaules", "Photo avant/après + hauteur mesurée", "Réduction posture dos/épaules", "Méthodes + Production", "J+7"],
            ["Gabarit dimensionnel", "Dimension incorrecte et reprises coupe", "Photo gabarit + mesure dimensionnelle", "Baisse défaut dimension", "Qualité", "J+7"],
            ["Support avant-bras", "Fatigue poignet/main, guidage textile instable", "Photo posture + retour opérateur", "Baisse inconfort poignet", "HSE + Maintenance", "J+14"],
            ["Flux propre-sale", "Salissure, reprises, déplacements inutiles", "Mini plan flux + photo zone", "Baisse taches/reprises", "Production", "J+10"],
            ["QRQC quotidien", "Détection tardive et manque de traçabilité", "Fiche QRQC remplie", "Temps de réaction défaut", "Manager ligne", "Quotidien"],
            ["Formation geste", "Variabilité geste réel et apprentissage", "Présence + observation geste", "Stabilité du standard", "HSE + Qualité", "J+30"]
          ].map((row) => `
            <tr>
              ${row.map((cell) => `<td>${cell}</td>`).join("")}
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>

    <div class="section">
      <h2>9. Timeline de mise en œuvre</h2>
      <div class="timeline">
        ${[
          ["J0", "Détection défaut + sécurisation du lot."],
          ["J+1", "Observation geste réel + photo posture."],
          ["J+3", "Analyse 5M + criticité + décision."],
          ["J+7", "Action poste + standard visuel."],
          ["J+30", "Contrôle efficacité + ROI prévention."]
        ].map(([day, text]) => `
          <div class="timeline-step">
            <b>${day}</b>
            <span>${text}</span>
          </div>
        `).join("")}
      </div>
    </div>

    <div class="footer">
      <span>SBM Tunisie · Rapport enrichi</span>
      <span>Modèles · Schémas · Photos · Tableaux · Checklist</span>
    </div>
  </div>

</body>
</html>`;
}




/* ===== PREMIUM VISUAL FALLBACKS - added safely, no deletion ===== */

function LeanRoadmap({ progress = 0 }) {
  const steps = ["Define", "Measure", "Analyze", "Improve", "Control"];
  const active = Math.min(4, Math.floor(Number(progress || 0) / 20));

  return (<Card>
      <h3 style={{ margin: "0 0 14px", fontSize: 18, fontWeight: 900, letterSpacing: "-0.02em", color: "#101a2d" }}>PDCA × DMAIC · Roadmap visuelle de maîtrise</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginTop: 14 }}>
        {steps.map((step, i) => (
          <div
            key={step}
            style={{
              border: `1px solid ${i <= active ? C.lime : C.line}`,
              borderRadius: 22,
              padding: 16,
              background: i <= active ? "rgba(215,255,54,.12)" : "rgba(255,255,255,.045)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 999,
                display: "grid",
                placeItems: "center",
                margin: "0 auto 10px",
                background: i <= active ? C.lime : "rgba(255,255,255,.08)",
                color: i <= active ? C.bg : C.muted,
                fontWeight: 950,
              }}
            >
              {i + 1}
            </div>
            <b style={{ color: i <= active ? C.lime : C.ink }}>{step}</b>
            <p style={{ ...p, marginTop: 8 }}>
              {["Défaut + poste", "Fréq. + gravité", "5M + geste réel", "Action poste", "Standard + ROI"][i]}
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}


/* ============================================================
   SAFE INLINE STYLE TOKENS
   Fix runtime errors: h3 is not defined / p is not defined
   ============================================================ */

const h3 = {
  margin: "0 0 14px",
  fontSize: 18,
  fontWeight: 900,
  letterSpacing: "-0.02em",
  color: "#0b1220",
};

const p = {
  margin: 0,
  fontSize: 13,
  lineHeight: 1.7,
  color: "#1F2937",
};

const smallText = {
  margin: 0,
  fontSize: 12,
  lineHeight: 1.6,
  color: "#C8D6EA",
};

const labelText = {
  margin: 0,
  fontSize: 11,
  fontWeight: 900,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "#C8D6EA",
};

const valueText = {
  margin: 0,
  fontSize: 22,
  fontWeight: 950,
  letterSpacing: "-0.04em",
  color: "#1F2937",
};

const premiumVisual = {
  ink: "#EAF2FF",
  text: "#0f172a",
  soft: "#1e293b",
  muted: "#9FB0C8",
  sub: "#475569",
  line: "rgba(148,163,184,.24)",

  bg: "linear-gradient(180deg, #f8fafc 0%, #eef2ff 52%, #f8fafc 100%)",
  panel: "linear-gradient(180deg, rgba(255,255,255,0.99) 0%, rgba(248,250,252,0.98) 100%)",
  card: "linear-gradient(180deg, #111827 0%, #f8fafc 100%)",
  textile:
    "repeating-linear-gradient(90deg, rgba(15,23,42,0.045) 0px, rgba(15,23,42,0.045) 1px, transparent 1px, transparent 10px), repeating-linear-gradient(0deg, rgba(15,23,42,0.035) 0px, rgba(15,23,42,0.035) 1px, transparent 1px, transparent 12px), linear-gradient(135deg, #111827 0%, #eff6ff 55%, #eef2ff 100%)",

  blue: "#1d4ed8",
  cyan: "#0e7490",
  green: "#15803d",
  amber: "#b45309",
  red: "#b91c1c",
  purple: "#6d28d9",
};

function HumanBadge({ children, tone = "blue" }) {
  const palette = {
    blue: ["#dbeafe", "#1d4ed8", "#bfdbfe"],
    cyan: ["#cffafe", "#0e7490", "#a5f3fc"],
    green: ["#dcfce7", "#15803d", "#bbf7d0"],
    amber: ["#fef3c7", "#b45309", "#fde68a"],
    red: ["#fee2e2", "#b91c1c", "#fecaca"],
    purple: ["#ede9fe", "#6d28d9", "#ddd6fe"],
    slate: ["#e2e8f0", "#C8D6EA", "#cbd5e1"],
  };

  const [bg, color, border] = palette[tone] || palette.blue;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "7px 11px",
        borderRadius: 999,
        background: bg,
        color,
        border: `1px solid ${border}`,
        fontSize: 11,
        fontWeight: 950,
        letterSpacing: "0.055em",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        boxShadow: "0 6px 18px rgba(15, 23, 42, 0.08)",
      }}
    >
      {children}
    </span>
  );
}

function HumanMetricCard({ label, value, detail, tone = "blue" }) {
  const colors = {
    blue: "#1d4ed8",
    green: "#15803d",
    amber: "#b45309",
    red: "#b91c1c",
    purple: "#6d28d9",
    cyan: "#0e7490",
  };
  const color = colors[tone] || colors.blue;

  return (
    <div
      style={{
        padding: 15,
        borderRadius: 22,
        background: "rgba(15,23,42,.82)",
        border: "1px solid rgba(15,23,42,0.10)",
        boxShadow: "0 16px 36px rgba(15,23,42,0.08)",
      }}
    >
      <p
        style={{
          margin: 0,
          color: "#9FB0C8",
          fontSize: 11,
          fontWeight: 950,
          letterSpacing: "0.065em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </p>
      <p
        style={{
          margin: "6px 0 2px",
          color,
          fontSize: 25,
          fontWeight: 950,
          letterSpacing: "-0.045em",
          lineHeight: 1,
        }}
      >
        {value}
      </p>
      {detail ? (
        <p
          style={{
            margin: 0,
            color: "#C8D6EA",
            fontSize: 12.5,
            lineHeight: 1.45,
            fontWeight: 700,
          }}
        >
          {detail}
        </p>
      ) : null}
    </div>
  );
}

function PremiumVisualShell({ title, subtitle, children, aside }) {
  return (
    <Card>
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          borderRadius: 32,
          padding: 24,
          background: premiumVisual.panel,
          border: "1px solid rgba(15,23,42,0.12)",
          boxShadow:
            "0 26px 70px rgba(15,23,42,0.13), inset 0 1px 0 rgba(255,255,255,0.95)",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 16% 0%, rgba(29,78,216,0.14), transparent 36%), radial-gradient(circle at 86% 4%, rgba(21,128,61,0.12), transparent 34%), linear-gradient(180deg, rgba(255,255,255,0.32), transparent)",
            pointerEvents: "none",
          }}
        />

        <div style={{ position: "relative", zIndex: 1 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 18,
              alignItems: "flex-start",
              marginBottom: 20,
            }}
          >
            <div style={{ maxWidth: 860 }}>
              <h3
                style={{
                  margin: 0,
                  color: "#06101f",
                  fontSize: 24,
                  fontWeight: 950,
                  letterSpacing: "-0.055em",
                  lineHeight: 1.08,
                }}
              >
                {title}
              </h3>
              {subtitle ? (
                <p
                  style={{
                    margin: "8px 0 0",
                    color: "#1F2937",
                    fontSize: 14,
                    lineHeight: 1.6,
                    fontWeight: 700,
                  }}
                >
                  {subtitle}
                </p>
              ) : null}
            </div>
            {aside}
          </div>

          {children}
        </div>
      </div>
    </Card>
  );
}

function MiniBadge({ children, tone = "blue" }) {
  const colors = {
    blue: ["#dbeafe", "#1d4ed8"],
    green: ["#dcfce7", "#15803d"],
    amber: ["#fef3c7", "#b45309"],
    red: ["#fee2e2", "#b91c1c"],
    purple: ["#ede9fe", "#6d28d9"],
    slate: ["#e2e8f0", "#C8D6EA"],
  };
  const [bg, color] = colors[tone] || colors.blue;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "7px 10px",
        borderRadius: 999,
        background: bg,
        color,
        fontSize: 11,
        fontWeight: 950,
        letterSpacing: "0.045em",
        textTransform: "uppercase",
        border: "1px solid rgba(15,23,42,0.08)",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}

function Criticality({ selected, setSelected }) {
  const defects = typeof qualityDefects !== "undefined" ? qualityDefects : [];
  const active = selected || defects[0] || {
    name: "Dimension incorrecte",
    station: "Coupe textile",
    freq: 74,
    sev: 82,
    detect: 68,
  };

  const x = Math.max(6, Math.min(94, Number(active.freq || 50)));
  const y = 100 - Math.max(8, Math.min(92, Number(active.sev || 50)));
  const rpn = Math.round(((active.freq || 0) * (active.sev || 0) * (active.detect || 50)) / 100);

  return (
    <PremiumVisualShell
      title="Matrice criticité premium · Fréquence × Gravité"
      subtitle="Carte de décision lisible : surveillance, action programmée, action immédiate selon criticité réelle du poste."
      aside={<MiniBadge tone={active.sev >= 75 ? "red" : active.sev >= 55 ? "amber" : "green"}>RPN {rpn}</MiniBadge>}
    >
      <div style={{ display: "grid", gridTemplateColumns: "1.25fr 0.75fr", gap: 18 }}>
        <div
          style={{
            position: "relative",
            height: 430,
            borderRadius: 28,
            padding: 22,
            background:
              "linear-gradient(135deg, rgba(220,252,231,0.95) 0%, rgba(254,243,199,0.95) 52%, rgba(254,226,226,0.98) 100%)",
            border: "1px solid rgba(15,23,42,0.14)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.9), 0 18px 42px rgba(15,23,42,0.1)",
            overflow: "hidden",
          }}
        >
          <svg viewBox="0 0 720 420" style={{ width: "100%", height: "100%" }}>
            <defs>
              <pattern id="critGrid" width="72" height="42" patternUnits="userSpaceOnUse">
                <path d="M72 0H0V42" fill="none" stroke="rgba(15,23,42,0.16)" strokeWidth="1" />
              </pattern>
              <filter id="dotShadow" x="-50%" y="-50%" width="200%" height="200%">
                <feDropShadow dx="0" dy="12" stdDeviation="8" floodColor="#0f172a" floodOpacity="0.26" />
              </filter>
            </defs>

            <rect x="58" y="28" width="610" height="328" rx="22" fill="url(#critGrid)" stroke="rgba(15,23,42,0.22)" />

            <text x="75" y="62" fill="#166534" fontSize="16" fontWeight="900">Surveillance</text>
            <text x="286" y="62" fill="#92400e" fontSize="16" fontWeight="900">Action programmée</text>
            <text x="492" y="62" fill="#991b1b" fontSize="16" fontWeight="900">Action immédiate</text>

            <line x1="58" y1="356" x2="668" y2="356" stroke="#0f172a" strokeWidth="2" />
            <line x1="58" y1="356" x2="58" y2="28" stroke="#0f172a" strokeWidth="2" />

            <text x="56" y="388" fill="#0f172a" fontSize="14" fontWeight="900">Faible fréquence</text>
            <text x="532" y="388" fill="#0f172a" fontSize="14" fontWeight="900">Forte fréquence</text>
            <text x="18" y="58" fill="#0f172a" fontSize="14" fontWeight="900" transform="rotate(-90 18 58)">Gravité élevée</text>

            {defects.slice(0, 10).map((d, i) => {
              const dx = 58 + Math.max(4, Math.min(96, d.freq || 50)) * 6.1;
              const dy = 356 - Math.max(4, Math.min(96, d.sev || 50)) * 3.28;
              const danger = d.sev >= 75 ? "#dc2626" : d.sev >= 55 ? "#d97706" : "#16a34a";
              const isActive = d.name === active.name;
              return (
                <g key={d.name} onClick={() => setSelected && setSelected(d)} style={{ cursor: "pointer" }}>
                  <circle
                    cx={dx}
                    cy={dy}
                    r={isActive ? 15 : 10}
                    fill={danger}
                    opacity={isActive ? 1 : 0.78}
                    filter={isActive ? "url(#dotShadow)" : undefined}
                    stroke="#ffffff"
                    strokeWidth={isActive ? 4 : 2}
                  />
                  {isActive ? (
                    <text x={dx + 20} y={dy - 14} fill="#07111f" fontSize="13" fontWeight="950">
                      {d.name}
                    </text>
                  ) : null}
                </g>
              );
            })}

            <circle
              cx={58 + x * 6.1}
              cy={356 - (100 - y) * 3.28}
              r="18"
              fill="#111827"
              stroke="#ffffff"
              strokeWidth="5"
              filter="url(#dotShadow)"
            />
          </svg>
        </div>

        <div
          style={{
            borderRadius: 28,
            padding: 18,
            background: premiumVisual.textile,
            border: "1px solid rgba(15,23,42,0.12)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.9)",
          }}
        >
          <MiniBadge tone={active.sev >= 75 ? "red" : "amber"}>Risque actif</MiniBadge>
          <h4 style={{ margin: "16px 0 6px", color: "#07111f", fontSize: 24, fontWeight: 950, letterSpacing: "-0.04em" }}>
            {active.name}
          </h4>
          <p style={{ margin: 0, color: "#334155", fontSize: 14, lineHeight: 1.65, fontWeight: 700 }}>
            Poste : <b>{active.station}</b>. Fréquence <b>{active.freq}%</b>, gravité <b>{active.sev}/100</b>,
            détection <b>{active.detect || 50}/100</b>.
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginTop: 18 }}>
            {[
              ["Fréq.", active.freq || 0, "#2563eb"],
              ["Gravité", active.sev || 0, "#dc2626"],
              ["Détection", active.detect || 50, "#7c3aed"],
            ].map(([label, value, color]) => (
              <div key={label} style={{ padding: 12, borderRadius: 18, background: "#ffffff", border: "1px solid rgba(15,23,42,0.1)" }}>
                <p style={{ margin: 0, color: "#475569", fontSize: 11, fontWeight: 900 }}>{label}</p>
                <p style={{ margin: "4px 0 0", color, fontSize: 22, fontWeight: 950 }}>{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PremiumVisualShell>
  );
}







function TextileWorkstationSchema({ selected }) {
  const active = selected || {
    name: "Dimension incorrecte",
    station: "Coupe textile",
    body: "Dos · épaules · poignets",
    method: "Ajustements répétés et contrôle dimensionnel tardif",
  };

  return (
    <PremiumVisualShell
      title="Visual twin · Poste textile SBM et zones de contrainte"
      subtitle="Représentation plus réaliste du poste textile : tissu, table, opérateur, flux, outil, zones de sollicitation biomécanique."
      aside={<MiniBadge tone="blue">Jumeau visuel</MiniBadge>}
    >
      <div style={{ display: "grid", gridTemplateColumns: "1.35fr 0.65fr", gap: 18 }}>
        <div
          style={{
            borderRadius: 30,
            padding: 14,
            background:
              "linear-gradient(180deg, #f8fafc, #e2e8f0)",
            border: "1px solid rgba(15,23,42,0.12)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.9), 0 20px 55px rgba(15,23,42,0.10)",
          }}
        >
          <svg viewBox="0 0 1040 520" style={{ width: "100%", height: "auto", display: "block" }}>
            <defs>
              <linearGradient id="floorPremium" x1="0" x2="1">
                <stop offset="0%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#cbd5e1" />
              </linearGradient>
              <linearGradient id="tableTopPremium" x1="0" x2="1">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="55%" stopColor="#f1f5f9" />
                <stop offset="100%" stopColor="#dbeafe" />
              </linearGradient>
              <pattern id="fabricWeave" width="18" height="18" patternUnits="userSpaceOnUse">
                <rect width="18" height="18" fill="#dbeafe" />
                <path d="M0 5H18M0 13H18M5 0V18M13 0V18" stroke="#93c5fd" strokeWidth="1" opacity="0.65" />
              </pattern>
              <filter id="premiumShadow" x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow dx="0" dy="18" stdDeviation="12" floodColor="#0f172a" floodOpacity="0.22" />
              </filter>
              <radialGradient id="riskGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ef4444" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect x="0" y="0" width="1040" height="520" rx="34" fill="url(#floorPremium)" />

            <path d="M120 380 L915 380 L1005 470 L50 470 Z" fill="#cbd5e1" opacity="0.85" />
            <path d="M155 165 L890 165 L958 325 L95 325 Z" fill="url(#tableTopPremium)" stroke="#64748b" strokeWidth="2" filter="url(#premiumShadow)" />
            <path d="M180 185 L860 185 L920 305 L130 305 Z" fill="url(#fabricWeave)" stroke="#2563eb" strokeWidth="2" opacity="0.98" />
            <path d="M235 204 C360 176, 520 240, 690 205 C760 190, 825 226, 875 214" fill="none" stroke="#1d4ed8" strokeWidth="4" opacity="0.55" />
            <path d="M252 245 C385 218, 530 282, 708 246 C776 232, 826 270, 885 252" fill="none" stroke="#1d4ed8" strokeWidth="3" opacity="0.38" />

            <rect x="190" y="324" width="32" height="118" rx="8" fill="#475569" />
            <rect x="812" y="324" width="32" height="118" rx="8" fill="#475569" />
            <rect x="472" y="324" width="36" height="128" rx="8" fill="#475569" />

            <g filter="url(#premiumShadow)">
              <circle cx="520" cy="91" r="36" fill="#f1c7a8" stroke="#7c2d12" strokeWidth="2" />
              <path d="M485 72 C500 34, 555 40, 560 82 C548 60, 523 60, 505 69 C498 74, 490 78, 485 72Z" fill="#1f2937" />
              <path d="M508 132 C485 160, 474 210, 480 258 L565 258 C568 210, 557 158, 532 132 Z" fill="#1e40af" stroke="#0f172a" strokeWidth="2" />
              <path d="M486 168 C430 182, 384 215, 342 246" fill="none" stroke="#f1c7a8" strokeWidth="18" strokeLinecap="round" />
              <path d="M552 168 C615 185, 660 222, 706 252" fill="none" stroke="#f1c7a8" strokeWidth="18" strokeLinecap="round" />
              <circle cx="342" cy="246" r="13" fill="#f1c7a8" />
              <circle cx="706" cy="252" r="13" fill="#f1c7a8" />
              <path d="M498 258 L470 358" stroke="#1e3a8a" strokeWidth="22" strokeLinecap="round" />
              <path d="M548 258 L590 358" stroke="#1e3a8a" strokeWidth="22" strokeLinecap="round" />
            </g>

            <ellipse cx="518" cy="154" rx="82" ry="48" fill="url(#riskGlow)" />
            <ellipse cx="360" cy="246" rx="56" ry="32" fill="url(#riskGlow)" />
            <ellipse cx="704" cy="252" rx="56" ry="32" fill="url(#riskGlow)" />
            <ellipse cx="520" cy="260" rx="92" ry="38" fill="url(#riskGlow)" opacity="0.72" />

            <g>
              <rect x="692" y="58" width="260" height="92" rx="22" fill="#ffffff" stroke="#cbd5e1" />
              <text x="716" y="89" fill="#0f172a" fontSize="16" fontWeight="950">Risque actif</text>
              <text x="716" y="118" fill="#dc2626" fontSize="18" fontWeight="950">{active.name}</text>
              <text x="716" y="140" fill="#334155" fontSize="13" fontWeight="800">{active.station}</text>
            </g>

            <g>
              {[
                [190, 116, "Tissu variable", "#2563eb"],
                [130, 350, "Table coupe", "#475569"],
                [614, 340, "Geste réel", "#dc2626"],
                [775, 352, "Contrôle dimension", "#7c3aed"],
              ].map(([x, y, label, color]) => (
                <g key={label}>
                  <circle cx={x} cy={y} r="7" fill={color} />
                  <rect x={x + 12} y={y - 16} width="150" height="30" rx="15" fill="#ffffff" stroke="#cbd5e1" />
                  <text x={x + 26} y={y + 4} fill="#0f172a" fontSize="12" fontWeight="900">{label}</text>
                </g>
              ))}
            </g>
          </svg>
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          {[
            ["Défaut observé", active.name, "red"],
            ["Poste", active.station, "blue"],
            ["Zone corporelle", active.body || "Dos · épaules · poignets", "purple"],
            ["Cause probable", active.method || "Ajustements répétés, contrôle tardif, manutention textile", "amber"],
          ].map(([label, value, tone]) => (
            <div
              key={label}
              style={{
                padding: 16,
                borderRadius: 22,
                background: "#ffffff",
                border: "1px solid rgba(15,23,42,0.11)",
                boxShadow: "0 12px 32px rgba(15,23,42,0.07)",
              }}
            >
              <MiniBadge tone={tone}>{label}</MiniBadge>
              <p style={{ margin: "10px 0 0", color: "#0f172a", fontSize: 15, lineHeight: 1.55, fontWeight: 850 }}>
                {value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </PremiumVisualShell>
  );
}










function BodyRiskSchema({ selected }) {
  const active = selected || {
    name: "Dimension incorrecte",
    station: "Coupe textile",
  };

  const zones = [
    { label: "Cou", score: 64, color: "#b45309", cause: "Flexion / rotation tête", x: 280, y: 115, lx: 435, ly: 80 },
    { label: "Épaules", score: 88, color: "#b91c1c", cause: "Élévation bras / portée", x: 222, y: 175, lx: 435, ly: 145 },
    { label: "Dos", score: 91, color: "#7f1d1d", cause: "Flexion tronc / maintien", x: 280, y: 292, lx: 435, ly: 210 },
    { label: "Poignet · main", score: 82, color: "#c2410c", cause: "Déviation / précision", x: 118, y: 505, lx: 24, ly: 330 },
    { label: "Genoux", score: 48, color: "#1d4ed8", cause: "Appui / station debout", x: 238, y: 590, lx: 435, ly: 475 },
  ];

  return (
    <Card>
      <div
        style={{
          borderRadius: 32,
          padding: 26,
          background: "linear-gradient(180deg, #111827 0%, #f8fafc 100%)",
          border: "2px solid rgba(15,23,42,0.16)",
          boxShadow: "0 24px 70px rgba(15,23,42,0.16)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", gap: 18, marginBottom: 24 }}>
          <div>
            <h3
              style={{
                margin: 0,
                color: "#020617",
                fontSize: 30,
                fontWeight: 950,
                letterSpacing: "-0.055em",
              }}
            >
              Body map · exposition biomécanique
            </h3>
            <p
              style={{
                margin: "8px 0 0",
                color: "#1F2937",
                fontSize: 14,
                fontWeight: 850,
                lineHeight: 1.6,
              }}
            >
              BODY MAP ANATOMIQUE ACTIVE · silhouette musculaire, zones TMS, lignes d’appel et scores segmentaires lisibles.
            </p>
          </div>

          <span
            style={{
              height: 36,
              display: "inline-flex",
              alignItems: "center",
              padding: "0 15px",
              borderRadius: 999,
              background: "#fee2e2",
              color: "#7f1d1d",
              border: "1px solid #fca5a5",
              fontSize: 11,
              fontWeight: 950,
              letterSpacing: "0.07em",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            Anatomical risk map
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(440px, 1fr) minmax(420px, 1.05fr)",
            gap: 24,
            alignItems: "center",
          }}
        >
          <div
            style={{
              minHeight: 720,
              borderRadius: 36,
              padding: 18,
              background:
                "radial-gradient(circle at 50% 12%, rgba(239,68,68,0.12), transparent 30%), linear-gradient(180deg, #111827 0%, #eef2ff 100%)",
              border: "2px solid rgba(15,23,42,0.18)",
              boxShadow:
                "inset 0 1px 0 rgba(255,255,255,0.9), 0 24px 60px rgba(15,23,42,0.16)",
            }}
          >
            <svg viewBox="0 0 600 760" style={{ width: "100%", height: "100%", display: "block" }}>
              <defs>
                <filter id="bodyMapStrongShadow" x="-40%" y="-40%" width="180%" height="180%">
                  <feDropShadow dx="0" dy="18" stdDeviation="12" floodColor="#020617" floodOpacity="0.28" />
                </filter>

                <linearGradient id="bodyMapMuscle" x1="0" x2="1">
                  <stop offset="0%" stopColor="#f7b992" />
                  <stop offset="50%" stopColor="#e87955" />
                  <stop offset="100%" stopColor="#b45309" />
                </linearGradient>

                <radialGradient id="bodyMapRed">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="bodyMapAmber">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </radialGradient>

                <pattern id="bodyMapMuscleLines" width="12" height="12" patternUnits="userSpaceOnUse">
                  <path d="M0 12 L12 0" stroke="rgba(127,29,29,0.38)" strokeWidth="1" />
                </pattern>
              </defs>

              <rect x="10" y="10" width="580" height="740" rx="36" fill="#111827" stroke="#475569" strokeWidth="2" />
              <ellipse cx="300" cy="705" rx="150" ry="28" fill="rgba(2,6,23,0.22)" />

              <g filter="url(#bodyMapStrongShadow)">
                <circle cx="300" cy="82" r="42" fill="url(#bodyMapMuscle)" stroke="#7c2d12" strokeWidth="2.5" />
                <path d="M260 66 C276 25, 324 25, 340 66 C318 51, 282 51, 260 66Z" fill="#3f1f12" />
                <path d="M282 92 C290 99, 310 99, 318 92" fill="none" stroke="#7c2d12" strokeWidth="2" />

                <path d="M280 124 L270 168 H330 L320 124 Z" fill="url(#bodyMapMuscle)" stroke="#7c2d12" strokeWidth="2" />

                <path
                  d="M244 168 C210 230, 212 370, 244 448 C268 484, 332 484, 356 448 C388 370, 390 230, 356 168 C330 145, 270 145, 244 168Z"
                  fill="url(#bodyMapMuscle)"
                  stroke="#7c2d12"
                  strokeWidth="2.5"
                />

                <path d="M300 160 L300 464" stroke="#7f1d1d" strokeWidth="3.2" opacity="0.72" />
                <path d="M258 202 C274 218, 288 226, 300 228 C312 226, 326 218, 342 202" fill="none" stroke="#7f1d1d" strokeWidth="2.4" opacity="0.75" />
                <path d="M252 262 C274 278, 288 286, 300 287 C312 286, 326 278, 348 262" fill="none" stroke="#7f1d1d" strokeWidth="2.4" opacity="0.75" />
                <path d="M252 322 C274 338, 288 346, 300 347 C312 346, 326 338, 348 322" fill="none" stroke="#7f1d1d" strokeWidth="2.4" opacity="0.75" />
                <path d="M264 392 C280 406, 292 412, 300 412 C308 412, 320 406, 336 392" fill="none" stroke="#7f1d1d" strokeWidth="2.4" opacity="0.75" />

                <path d="M244 178 C268 164, 292 180, 298 218 C268 222, 246 208, 226 188Z" fill="#fb8a6b" stroke="#7f1d1d" strokeWidth="1.7" opacity="0.96" />
                <path d="M356 178 C332 164, 308 180, 302 218 C332 222, 354 208, 374 188Z" fill="#fb8a6b" stroke="#7f1d1d" strokeWidth="1.7" opacity="0.96" />

                <path d="M236 188 C174 214, 138 292, 122 405" stroke="url(#bodyMapMuscle)" strokeWidth="34" strokeLinecap="round" fill="none" />
                <path d="M364 188 C426 214, 462 292, 478 405" stroke="url(#bodyMapMuscle)" strokeWidth="34" strokeLinecap="round" fill="none" />
                <path d="M122 405 C110 466, 104 508, 96 555" stroke="url(#bodyMapMuscle)" strokeWidth="28" strokeLinecap="round" fill="none" />
                <path d="M478 405 C490 466, 496 508, 504 555" stroke="url(#bodyMapMuscle)" strokeWidth="28" strokeLinecap="round" fill="none" />
                <circle cx="96" cy="570" r="21" fill="url(#bodyMapMuscle)" stroke="#7c2d12" strokeWidth="1.8" />
                <circle cx="504" cy="570" r="21" fill="url(#bodyMapMuscle)" stroke="#7c2d12" strokeWidth="1.8" />

                <path d="M250 450 C272 492, 328 492, 350 450 L330 525 H270 Z" fill="#c2410c" stroke="#7c2d12" strokeWidth="2" opacity="0.96" />

                <path d="M270 522 C236 584, 232 640, 224 690" stroke="url(#bodyMapMuscle)" strokeWidth="36" strokeLinecap="round" />
                <path d="M330 522 C364 584, 368 640, 376 690" stroke="url(#bodyMapMuscle)" strokeWidth="36" strokeLinecap="round" />
              </g>

              <path
                d="M244 168 C210 230, 212 370, 244 448 C268 484, 332 484, 356 448 C388 370, 390 230, 356 168 C330 145, 270 145, 244 168Z"
                fill="url(#bodyMapMuscleLines)"
                opacity="0.6"
              />

              <ellipse cx="300" cy="145" rx="82" ry="50" fill="url(#bodyMapAmber)" />
              <ellipse cx="242" cy="190" rx="88" ry="58" fill="url(#bodyMapRed)" />
              <ellipse cx="358" cy="190" rx="88" ry="58" fill="url(#bodyMapRed)" />
              <ellipse cx="300" cy="330" rx="120" ry="104" fill="url(#bodyMapRed)" />
              <ellipse cx="96" cy="570" rx="56" ry="40" fill="url(#bodyMapAmber)" />
              <ellipse cx="504" cy="570" rx="56" ry="40" fill="url(#bodyMapAmber)" />
              <ellipse cx="238" cy="610" rx="50" ry="46" fill="url(#bodyMapAmber)" opacity="0.58" />
              <ellipse cx="362" cy="610" rx="50" ry="46" fill="url(#bodyMapAmber)" opacity="0.58" />

              {zones.map((z) => (
                <g key={z.label}>
                  <path
                    d={`M${z.x} ${z.y} C${(z.x + z.lx) / 2} ${z.y}, ${(z.x + z.lx) / 2} ${z.ly}, ${z.lx} ${z.ly}`}
                    fill="none"
                    stroke={z.color}
                    strokeWidth="3"
                  />
                  <circle cx={z.x} cy={z.y} r="8" fill={z.color} stroke="#111827" strokeWidth="3" />
                  <rect x={z.lx} y={z.ly - 19} width="152" height="38" rx="19" fill="#111827" stroke={z.color} strokeWidth="2" />
                  <text x={z.lx + 16} y={z.ly + 5} fill="#020617" fontSize="12" fontWeight="950">
                    {z.label} · {z.score}
                  </text>
                </g>
              ))}

              <text x="300" y="42" textAnchor="middle" fill="#020617" fontSize="16" fontWeight="950">
                Schéma anatomique TMS · opérateur textile
              </text>
              <text x="300" y="735" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="850">
                Défaut actif : {active.name || "Dimension incorrecte"} · {active.station || "Coupe textile"}
              </text>
            </svg>
          </div>

          <div style={{ display: "grid", gap: 14 }}>
            {zones.map((z) => (
              <div
                key={z.label}
                style={{
                  padding: 18,
                  borderRadius: 24,
                  background: "rgba(15,23,42,.82)",
                  border: `2px solid ${z.color}`,
                  boxShadow: `0 16px 34px ${z.color}22`,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
                  <strong style={{ color: "#020617", fontSize: 18, fontWeight: 950 }}>
                    {z.label}
                  </strong>
                  <strong style={{ color: z.color, fontSize: 19, fontWeight: 950 }}>
                    {z.score}/100
                  </strong>
                </div>

                <p
                  style={{
                    margin: "6px 0 12px",
                    color: "#1F2937",
                    fontSize: 13.5,
                    lineHeight: 1.45,
                    fontWeight: 850,
                  }}
                >
                  {z.cause}
                </p>

                <div
                  style={{
                    height: 16,
                    borderRadius: 999,
                    background: "#cbd5e1",
                    border: "1px solid #64748b",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${z.score}%`,
                      height: "100%",
                      borderRadius: 999,
                      background: `linear-gradient(90deg, ${z.color}, #020617)`,
                      boxShadow: `0 0 22px ${z.color}88`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}





function ActionImpactMatrix({ selected }) {
  const active = selected || {
    name: "Dimension incorrecte",
    station: "Coupe textile",
  };

  const actions = [
    {
      name: "Table réglable",
      impact: 92,
      effort: 48,
      color: "#1d4ed8",
      owner: "Méthodes + Production",
      deadline: "J+7",
      proof: "Photo avant/après + hauteur mesurée",
      target: "Réduire flexion du tronc et élévation des épaules.",
      indicator: "Score dos/épaules avant-après",
      status: "Prioritaire",
    },
    {
      name: "Standard visuel",
      impact: 78,
      effort: 24,
      color: "#15803d",
      owner: "Qualité",
      deadline: "J+3",
      proof: "Standard photo affiché au poste",
      target: "Clarifier les critères qualité et éviter les reprises.",
      indicator: "Baisse défaut dimension / pli / couture",
      status: "Quick win",
    },
    {
      name: "Support avant-bras",
      impact: 86,
      effort: 34,
      color: "#7e22ce",
      owner: "HSE + Maintenance",
      deadline: "J+14",
      proof: "Photo posture + retour opérateur",
      target: "Réduire charge épaules, poignet et précision forcée.",
      indicator: "Inconfort poignet-main",
      status: "Ergo",
    },
    {
      name: "Flux propre-sale",
      impact: 72,
      effort: 42,
      color: "#b45309",
      owner: "Production",
      deadline: "J+10",
      proof: "Mini plan flux + photo zone",
      target: "Diminuer salissures, reprises et déplacements inutiles.",
      indicator: "Nombre de reprises / déplacements",
      status: "Organisation",
    },
    {
      name: "QRQC quotidien",
      impact: 80,
      effort: 20,
      color: "#be123c",
      owner: "Manager ligne",
      deadline: "Quotidien",
      proof: "Fiche QRQC remplie",
      target: "Réagir plus vite aux écarts qualité-posture.",
      indicator: "Temps de réaction défaut",
      status: "Pilotage",
    },
    {
      name: "Formation geste",
      impact: 68,
      effort: 32,
      color: "#0e7490",
      owner: "HSE + Qualité",
      deadline: "J+30",
      proof: "Présence + observation geste",
      target: "Stabiliser le geste réel et la compréhension du standard.",
      indicator: "Conformité geste réel",
      status: "Standard",
    },
  ];

  const selectedAction = actions[0];

  return (
    <Card>
      <div
        style={{
          borderRadius: 32,
          padding: 26,
          background: "linear-gradient(180deg, #111827 0%, #f8fafc 100%)",
          border: "2px solid rgba(15,23,42,0.16)",
          boxShadow: "0 24px 70px rgba(15,23,42,0.16)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", gap: 18, marginBottom: 24 }}>
          <div>
            <h3
              style={{
                margin: 0,
                color: "#020617",
                fontSize: 30,
                fontWeight: 950,
                letterSpacing: "-0.055em",
              }}
            >
              Portefeuille actions · impact prévention × effort
            </h3>
            <p
              style={{
                margin: "8px 0 0",
                color: "#1F2937",
                fontSize: 14,
                fontWeight: 850,
                lineHeight: 1.6,
              }}
            >
              ACTION PORTFOLIO PREMIUM ACTIVE · priorisation claire des actions selon impact TMS, effort terrain, preuve attendue et responsable.
            </p>
          </div>

          <span
            style={{
              height: 36,
              display: "inline-flex",
              alignItems: "center",
              padding: "0 15px",
              borderRadius: 999,
              background: "#dcfce7",
              color: "#14532d",
              border: "1px solid #86efac",
              fontSize: 11,
              fontWeight: 950,
              letterSpacing: "0.07em",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            Decision map
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(520px, 1.2fr) minmax(420px, 0.8fr)",
            gap: 24,
            alignItems: "stretch",
          }}
        >
          <div
            style={{
              minHeight: 520,
              borderRadius: 30,
              background:
                "linear-gradient(135deg, #dcfce7 0%, #eff6ff 45%, #fef3c7 100%)",
              border: "2px solid rgba(15,23,42,0.16)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.9), 0 20px 55px rgba(15,23,42,0.12)",
              overflow: "hidden",
              padding: 16,
            }}
          >
            <svg viewBox="0 0 820 520" style={{ width: "100%", height: "100%", display: "block" }}>
              <defs>
                <pattern id="actionPortfolioGrid" width="82" height="52" patternUnits="userSpaceOnUse">
                  <path d="M82 0H0V52" fill="none" stroke="rgba(15,23,42,0.18)" strokeWidth="1" />
                </pattern>

                <filter id="actionPortfolioShadow" x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow dx="0" dy="12" stdDeviation="8" floodColor="#020617" floodOpacity="0.28" />
                </filter>
              </defs>

              <rect x="78" y="52" width="660" height="355" rx="26" fill="url(#actionPortfolioGrid)" stroke="#475569" strokeWidth="2" />

              <rect x="78" y="52" width="330" height="177" fill="#bbf7d0" opacity="0.62" />
              <rect x="408" y="52" width="330" height="177" fill="#fde68a" opacity="0.62" />
              <rect x="78" y="229" width="330" height="178" fill="#dbeafe" opacity="0.48" />
              <rect x="408" y="229" width="330" height="178" fill="#fecaca" opacity="0.42" />

              <line x1="78" y1="407" x2="738" y2="407" stroke="#020617" strokeWidth="3" />
              <line x1="78" y1="407" x2="78" y2="52" stroke="#020617" strokeWidth="3" />

              <text x="96" y="88" fill="#14532d" fontSize="17" fontWeight="950">Quick wins</text>
              <text x="430" y="88" fill="#78350f" fontSize="17" fontWeight="950">Projets structurants</text>
              <text x="94" y="446" fill="#020617" fontSize="14" fontWeight="950">Effort faible</text>
              <text x="626" y="446" fill="#020617" fontSize="14" fontWeight="950">Effort fort</text>
              <text x="34" y="112" fill="#020617" fontSize="14" fontWeight="950" transform="rotate(-90 34 112)">Impact élevé</text>

              {actions.map((a) => {
                const cx = 78 + Math.max(5, Math.min(96, a.effort)) * 6.6;
                const cy = 407 - Math.max(5, Math.min(96, a.impact)) * 3.55;

                return (
                  <g key={a.name}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r="19"
                      fill={a.color}
                      stroke="#111827"
                      strokeWidth="4"
                      filter="url(#actionPortfolioShadow)"
                    />
                    <rect
                      x={cx + 24}
                      y={cy - 24}
                      width="210"
                      height="48"
                      rx="22"
                      fill="#111827"
                      stroke="#64748b"
                      strokeWidth="1.5"
                    />
                    <text x={cx + 40} y={cy - 5} fill="#020617" fontSize="13" fontWeight="950">
                      {a.name}
                    </text>
                    <text x={cx + 40} y={cy + 14} fill="#1e293b" fontSize="10.5" fontWeight="850">
                      Impact {a.impact} · Effort {a.effort}
                    </text>
                  </g>
                );
              })}

              <rect x="78" y="468" width="660" height="34" rx="17" fill="#020617" opacity="0.95" />
              <text x="408" y="490" textAnchor="middle" fill="#111827" fontSize="13" fontWeight="900">
                Lecture : prioriser les actions en haut à gauche = impact élevé + effort faible
              </text>
            </svg>
          </div>

          <div style={{ display: "grid", gap: 14 }}>
            <div
              style={{
                padding: 18,
                borderRadius: 24,
                background: "linear-gradient(135deg, #fee2e2 0%, #111827 100%)",
                border: "2px solid #fca5a5",
                boxShadow: "0 16px 38px rgba(185,28,28,0.16)",
              }}
            >
              <span
                style={{
                  display: "inline-flex",
                  padding: "7px 11px",
                  borderRadius: 999,
                  background: "#fee2e2",
                  color: "#7f1d1d",
                  border: "1px solid #fca5a5",
                  fontSize: 11,
                  fontWeight: 950,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                Défaut actif
              </span>

              <h4
                style={{
                  margin: "12px 0 6px",
                  color: "#020617",
                  fontSize: 22,
                  fontWeight: 950,
                  letterSpacing: "-0.04em",
                }}
              >
                {active.name || "Dimension incorrecte"}
              </h4>

              <p
                style={{
                  margin: 0,
                  color: "#7f1d1d",
                  fontSize: 13.5,
                  lineHeight: 1.55,
                  fontWeight: 850,
                }}
              >
                Prioriser les actions visibles au poste, testables rapidement et mesurables sur défaut qualité + exposition TMS.
              </p>
            </div>

            {actions.map((a) => (
              <div
                key={a.name}
                style={{
                  padding: 15,
                  borderRadius: 22,
                  background: "rgba(15,23,42,.82)",
                  border: `2px solid ${a.color}`,
                  boxShadow: `0 14px 32px ${a.color}20`,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
                  <strong style={{ color: "#020617", fontSize: 15.5, fontWeight: 950 }}>
                    {a.name}
                  </strong>

                  <span
                    style={{
                      padding: "5px 9px",
                      borderRadius: 999,
                      background: `${a.color}18`,
                      color: a.color,
                      fontSize: 11,
                      fontWeight: 950,
                      border: `1px solid ${a.color}`,
                    }}
                  >
                    {a.status}
                  </span>
                </div>

                <p
                  style={{
                    margin: "6px 0",
                    color: "#1F2937",
                    fontSize: 12.5,
                    lineHeight: 1.45,
                    fontWeight: 800,
                  }}
                >
                  {a.target}
                </p>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 8,
                    marginTop: 10,
                  }}
                >
                  <div
                    style={{
                      padding: 9,
                      borderRadius: 14,
                      background: "#f8fafc",
                      border: "1px solid #cbd5e1",
                    }}
                  >
                    <p style={{ margin: 0, color: "#9FB0C8", fontSize: 10, fontWeight: 950, textTransform: "uppercase" }}>
                      Preuve
                    </p>
                    <p style={{ margin: "4px 0 0", color: "#020617", fontSize: 11.5, fontWeight: 800 }}>
                      {a.proof}
                    </p>
                  </div>

                  <div
                    style={{
                      padding: 9,
                      borderRadius: 14,
                      background: "#f8fafc",
                      border: "1px solid #cbd5e1",
                    }}
                  >
                    <p style={{ margin: 0, color: "#9FB0C8", fontSize: 10, fontWeight: 950, textTransform: "uppercase" }}>
                      Suivi
                    </p>
                    <p style={{ margin: "4px 0 0", color: "#020617", fontSize: 11.5, fontWeight: 800 }}>
                      {a.indicator}
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    marginTop: 10,
                    height: 11,
                    borderRadius: 999,
                    background: "#e2e8f0",
                    border: "1px solid #cbd5e1",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${a.impact}%`,
                      height: "100%",
                      background: `linear-gradient(90deg, ${a.color}, #020617)`,
                    }}
                  />
                </div>

                <p
                  style={{
                    margin: "8px 0 0",
                    color: "#C8D6EA",
                    fontSize: 11.5,
                    lineHeight: 1.45,
                    fontWeight: 800,
                  }}
                >
                  Responsable : <b>{a.owner}</b> · Échéance : <b>{a.deadline}</b>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}



export default function QualityErgonomicsSBM() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [selectedId, setSelectedId] = useState("dimension");
  const [tab, setTab] = useState("executive");
  const [targetReduction, setTargetReduction] = useState(30);
  const [unitCost, setUnitCost] = useState(1.8);
  const [completed, setCompleted] = useState([]);

  const selected = DEFECTS.find((d) => d.id === selectedId) || DEFECTS[0];
  const setSelected = (d) => setSelectedId(d?.id || d);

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

  const enhanceQEIReportWithVisibleMedia = (html) => {
  const mediaPages = `
<style>
  .qei-media-page {
    width: 190mm;
    min-height: 277mm;
    margin: 0 auto;
    padding: 12mm;
    page-break-after: always;
    background: #111827;
    color: #0f172a;
    font-family: "Segoe UI", Arial, sans-serif;
  }

  .qei-media-page * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .qei-media-title {
    margin: 0 0 14px;
    color: #020617;
    font-size: 28px;
    font-weight: 950;
    letter-spacing: -0.05em;
    padding-bottom: 10px;
    border-bottom: 4px solid #2563eb;
  }

  .qei-media-subtitle {
    margin: 0 0 18px;
    color: #0f172a;
    font-size: 13px;
    line-height: 1.65;
    font-weight: 800;
  }

  .qei-media-marker {
    display: inline-block;
    margin-bottom: 14px;
    padding: 8px 12px;
    border-radius: 999px;
    background: #dcfce7;
    color: #14532d;
    border: 1px solid #86efac;
    font-size: 11px;
    font-weight: 950;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .qei-media-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-top: 14px;
  }

  .qei-media-card {
    min-height: 168px;
    border: 1px solid #cbd5e1;
    border-radius: 20px;
    padding: 13px;
    background: linear-gradient(180deg, #111827 0%, #f8fafc 100%);
    box-shadow: 0 12px 28px rgba(15, 23, 42, 0.08);
    page-break-inside: avoid;
  }

  .qei-media-frame {
    height: 86px;
    border-radius: 16px;
    border: 1px dashed #64748b;
    background:
      radial-gradient(circle at 28% 30%, rgba(37,99,235,0.16), transparent 28%),
      radial-gradient(circle at 78% 72%, rgba(220,38,38,0.14), transparent 28%),
      repeating-linear-gradient(45deg, #e2e8f0 0, #e2e8f0 8px, #111827 8px, #111827 16px);
    display: grid;
    place-items: center;
    color: #C8D6EA;
    font-size: 10px;
    font-weight: 950;
    text-transform: uppercase;
    margin-bottom: 10px;
  }

  .qei-media-card b {
    display: block;
    color: #020617;
    font-size: 12px;
    font-weight: 950;
    margin-bottom: 5px;
  }

  .qei-media-card span {
    display: block;
    color: #1e293b;
    font-size: 10.2px;
    line-height: 1.42;
    font-weight: 700;
  }

  .qei-model-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
    margin-top: 12px;
  }

  .qei-model-card {
    border: 1px solid #cbd5e1;
    border-radius: 20px;
    padding: 14px;
    background: #111827;
    box-shadow: 0 12px 28px rgba(15, 23, 42, 0.08);
    page-break-inside: avoid;
  }

  .qei-model-card h3 {
    margin: 0 0 10px;
    color: #020617;
    font-size: 16px;
    font-weight: 950;
  }

  .qei-model-card p {
    margin: 8px 0 0;
    color: #1e293b;
    font-size: 10.7px;
    line-height: 1.5;
    font-weight: 700;
  }

  .qei-model-card svg {
    width: 100%;
    height: auto;
    display: block;
  }

  .qei-advanced-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    margin-top: 12px;
    font-size: 8.8px;
  }

  .qei-advanced-table th {
    background: #020617;
    color: #111827;
    padding: 7px;
    text-align: left;
    font-weight: 950;
  }

  .qei-advanced-table td {
    border: 1px solid #cbd5e1;
    padding: 7px;
    color: #1e293b;
    vertical-align: top;
    font-weight: 650;
  }

  .qei-timeline {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 10px;
    margin-top: 14px;
  }

  .qei-timeline-step {
    min-height: 95px;
    border: 1px solid #cbd5e1;
    border-radius: 18px;
    padding: 12px;
    background: linear-gradient(180deg, #111827 0%, #eff6ff 100%);
  }

  .qei-timeline-step b {
    display: block;
    color: #1d4ed8;
    font-size: 13px;
    font-weight: 950;
    margin-bottom: 6px;
  }

  .qei-timeline-step span {
    color: #0f172a;
    font-size: 10px;
    line-height: 1.4;
    font-weight: 750;
  }
</style>

<div class="qei-media-page">
  <span class="qei-media-marker">RAPPORT MÉDIAS VISUELS AVANCÉS ACTIVÉ</span>
  <h2 class="qei-media-title">Médias terrain · photos · captures · preuves visuelles</h2>
  <p class="qei-media-subtitle">
    Cette page est ajoutée directement au moment de l’export. Elle doit apparaître dans HTML, Word et PDF Pro.
    Elle sert à intégrer les preuves réelles : photo défaut, capture posture, frame vidéo, poste avant/après,
    standard visuel et validation QRQC.
  </p>

  <div class="qei-media-grid">
    <div class="qei-media-card">
      <div class="qei-media-frame">Image défaut</div>
      <b>Photo défaut produit</b>
      <span>Zoom sur dimension incorrecte, couture irrégulière, pli, tache, salissure ou emballage non conforme.</span>
    </div>

    <div class="qei-media-card">
      <div class="qei-media-frame">Frame vidéo</div>
      <b>Capture posture réelle</b>
      <span>Image du geste réel : flexion tronc, élévation épaules, déviation poignet, portée bras.</span>
    </div>

    <div class="qei-media-card">
      <div class="qei-media-frame">Overlay TMS</div>
      <b>Annotation biomécanique</b>
      <span>Ajout futur : squelette, angles articulaires, zones rouges, risque segmentaire.</span>
    </div>

    <div class="qei-media-card">
      <div class="qei-media-frame">Avant action</div>
      <b>Poste avant correction</b>
      <span>Table, tissu, outil, flux, encombrement, hauteur, distance de préhension.</span>
    </div>

    <div class="qei-media-card">
      <div class="qei-media-frame">Après action</div>
      <b>Poste après correction</b>
      <span>Support avant-bras, gabarit, table réglée, standard visuel, zone propre-sale.</span>
    </div>

    <div class="qei-media-card">
      <div class="qei-media-frame">QRQC preuve</div>
      <b>Preuve de validation</b>
      <span>Fiche QRQC, mesure dimensionnelle, feedback opérateur, indicateur avant/après.</span>
    </div>
  </div>
</div>

<div class="qei-media-page">
  <span class="qei-media-marker">MODÈLES THÉORIQUES VISIBLES</span>
  <h2 class="qei-media-title">Schémas avancés · SIPOC · 5M · PDCA/DMAIC · Body map</h2>
  <p class="qei-media-subtitle">
    Les modèles ci-dessous structurent l’analyse : ils relient le défaut qualité, le travail réel,
    la contrainte biomécanique, la preuve terrain et l’action corrective.
  </p>

  <div class="qei-model-grid">
    <div class="qei-model-card">
      <h3>SIPOC · Qualité → Ergonomie</h3>
      <svg viewBox="0 0 760 230">
        <defs>
          <marker id="qeiArrowSipoc" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0 0 L8 4 L0 8 Z" fill="#020617"/>
          </marker>
        </defs>
        <rect x="20" y="42" width="126" height="88" rx="18" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <rect x="168" y="42" width="126" height="88" rx="18" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <rect x="316" y="42" width="126" height="88" rx="18" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <rect x="464" y="42" width="126" height="88" rx="18" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
        <rect x="612" y="42" width="126" height="88" rx="18" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
        <path d="M146 86 H168" stroke="#020617" stroke-width="3" marker-end="url(#qeiArrowSipoc)"/>
        <path d="M294 86 H316" stroke="#020617" stroke-width="3" marker-end="url(#qeiArrowSipoc)"/>
        <path d="M442 86 H464" stroke="#020617" stroke-width="3" marker-end="url(#qeiArrowSipoc)"/>
        <path d="M590 86 H612" stroke="#020617" stroke-width="3" marker-end="url(#qeiArrowSipoc)"/>
        <text x="83" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Supplier</text>
        <text x="231" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Input</text>
        <text x="379" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Process</text>
        <text x="527" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Output</text>
        <text x="675" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Customer</text>
        <text x="83" y="103" text-anchor="middle" fill="#C8D6EA" font-size="10" font-weight="700">Matière</text>
        <text x="231" y="103" text-anchor="middle" fill="#C8D6EA" font-size="10" font-weight="700">Commande</text>
        <text x="379" y="103" text-anchor="middle" fill="#C8D6EA" font-size="10" font-weight="700">Geste réel</text>
        <text x="527" y="103" text-anchor="middle" fill="#7f1d1d" font-size="10" font-weight="850">Défaut + TMS</text>
        <text x="675" y="103" text-anchor="middle" fill="#14532d" font-size="10" font-weight="850">Client</text>
      </svg>
      <p>Le SIPOC permet de suivre le passage matière → geste réel → défaut → exposition TMS.</p>
    </div>

    <div class="qei-model-card">
      <h3>Ishikawa 5M · Cause racine</h3>
      <svg viewBox="0 0 760 230">
        <line x1="95" y1="115" x2="650" y2="115" stroke="#020617" stroke-width="4"/>
        <polygon points="650,100 710,115 650,130" fill="#020617"/>
        <line x1="180" y1="70" x2="250" y2="115" stroke="#2563eb" stroke-width="3"/>
        <line x1="310" y1="70" x2="380" y2="115" stroke="#2563eb" stroke-width="3"/>
        <line x1="440" y1="70" x2="510" y2="115" stroke="#2563eb" stroke-width="3"/>
        <line x1="245" y1="160" x2="315" y2="115" stroke="#2563eb" stroke-width="3"/>
        <line x1="390" y1="160" x2="460" y2="115" stroke="#2563eb" stroke-width="3"/>
        <rect x="125" y="42" width="118" height="44" rx="14" fill="#eff6ff" stroke="#2563eb"/>
        <rect x="255" y="42" width="118" height="44" rx="14" fill="#eff6ff" stroke="#2563eb"/>
        <rect x="385" y="42" width="118" height="44" rx="14" fill="#eff6ff" stroke="#2563eb"/>
        <rect x="190" y="142" width="118" height="44" rx="14" fill="#eff6ff" stroke="#2563eb"/>
        <rect x="335" y="142" width="118" height="44" rx="14" fill="#eff6ff" stroke="#2563eb"/>
        <text x="184" y="68" text-anchor="middle" fill="#020617" font-size="12" font-weight="900">Main-d’œuvre</text>
        <text x="314" y="68" text-anchor="middle" fill="#020617" font-size="12" font-weight="900">Méthode</text>
        <text x="444" y="68" text-anchor="middle" fill="#020617" font-size="12" font-weight="900">Machine</text>
        <text x="249" y="168" text-anchor="middle" fill="#020617" font-size="12" font-weight="900">Matière</text>
        <text x="394" y="168" text-anchor="middle" fill="#020617" font-size="12" font-weight="900">Milieu</text>
        <rect x="555" y="78" width="150" height="74" rx="18" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
        <text x="630" y="108" text-anchor="middle" fill="#7f1d1d" font-size="13" font-weight="950">Défaut + TMS</text>
      </svg>
      <p>L’Ishikawa classe les causes entre méthode, matière, machine, milieu et activité réelle.</p>
    </div>

    <div class="qei-model-card">
      <h3>PDCA × DMAIC · Workflow de maîtrise</h3>
      <svg viewBox="0 0 760 230">
        <circle cx="380" cy="115" r="72" fill="#eff6ff" stroke="#2563eb" stroke-width="4"/>
        <path d="M380 43 A72 72 0 0 1 452 115" fill="none" stroke="#16a34a" stroke-width="10"/>
        <path d="M452 115 A72 72 0 0 1 380 187" fill="none" stroke="#d97706" stroke-width="10"/>
        <path d="M380 187 A72 72 0 0 1 308 115" fill="none" stroke="#dc2626" stroke-width="10"/>
        <path d="M308 115 A72 72 0 0 1 380 43" fill="none" stroke="#7c3aed" stroke-width="10"/>
        <text x="380" y="108" text-anchor="middle" fill="#020617" font-size="20" font-weight="950">PDCA</text>
        <text x="380" y="132" text-anchor="middle" fill="#C8D6EA" font-size="13" font-weight="800">DMAIC</text>
        <text x="120" y="58" fill="#020617" font-size="14" font-weight="900">Define</text>
        <text x="560" y="58" fill="#020617" font-size="14" font-weight="900">Measure</text>
        <text x="560" y="188" fill="#020617" font-size="14" font-weight="900">Improve</text>
        <text x="120" y="188" fill="#020617" font-size="14" font-weight="900">Control</text>
      </svg>
      <p>Le workflow transforme l’observation en action, puis en contrôle terrain mesurable.</p>
    </div>

    <div class="qei-model-card">
      <h3>Body map · zones TMS à documenter</h3>
      <svg viewBox="0 0 760 230">
        <circle cx="160" cy="48" r="26" fill="#f1c7a8" stroke="#7c2d12" stroke-width="2"/>
        <path d="M132 86 C112 132 114 180 132 214 H188 C206 180 208 132 188 86 Z" fill="#e87955" stroke="#7c2d12" stroke-width="2"/>
        <path d="M132 108 C95 132 82 160 72 205" stroke="#e87955" stroke-width="14" stroke-linecap="round"/>
        <path d="M188 108 C225 132 238 160 248 205" stroke="#e87955" stroke-width="14" stroke-linecap="round"/>
        <ellipse cx="160" cy="128" rx="66" ry="48" fill="#dc2626" opacity=".34"/>
        <ellipse cx="118" cy="110" rx="42" ry="30" fill="#dc2626" opacity=".28"/>
        <ellipse cx="202" cy="110" rx="42" ry="30" fill="#dc2626" opacity=".28"/>
        <text x="340" y="56" fill="#020617" font-size="12" font-weight="900">Cou</text>
        <rect x="460" y="46" width="122" height="12" rx="6" fill="#b45309"/>
        <text x="596" y="56" fill="#b45309" font-size="12" font-weight="900">64/100</text>
        <text x="340" y="92" fill="#020617" font-size="12" font-weight="900">Épaules</text>
        <rect x="460" y="82" width="170" height="12" rx="6" fill="#dc2626"/>
        <text x="644" y="92" fill="#dc2626" font-size="12" font-weight="900">88/100</text>
        <text x="340" y="128" fill="#020617" font-size="12" font-weight="900">Dos</text>
        <rect x="460" y="118" width="176" height="12" rx="6" fill="#7f1d1d"/>
        <text x="650" y="128" fill="#7f1d1d" font-size="12" font-weight="900">91/100</text>
        <text x="340" y="164" fill="#020617" font-size="12" font-weight="900">Poignet · main</text>
        <rect x="460" y="154" width="158" height="12" rx="6" fill="#c2410c"/>
        <text x="632" y="164" fill="#c2410c" font-size="12" font-weight="900">82/100</text>
      </svg>
      <p>La body map identifie les zones à capturer en photo ou vidéo pendant le geste réel.</p>
    </div>
  </div>
</div>

<div class="qei-media-page">
  <span class="qei-media-marker">PLAN D’ACTION VISUEL AVANCÉ</span>
  <h2 class="qei-media-title">Tableau actions · preuves · indicateurs · timeline</h2>

  <table class="qei-advanced-table">
    <thead>
      <tr>
        <th>Action</th>
        <th>Problème ciblé</th>
        <th>Média/preuve attendue</th>
        <th>Indicateur</th>
        <th>Responsable</th>
        <th>Échéance</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>Table réglable</td><td>Flexion tronc, épaules hautes</td><td>Photo avant/après</td><td>Réduction posture contrainte</td><td>Méthodes</td><td>J+7</td></tr>
      <tr><td>Gabarit dimensionnel</td><td>Dimension incorrecte</td><td>Mesure + photo gabarit</td><td>Baisse défaut dimension</td><td>Qualité</td><td>J+7</td></tr>
      <tr><td>Support avant-bras</td><td>Poignet/main, précision forcée</td><td>Photo posture + feedback</td><td>Baisse inconfort poignet</td><td>HSE</td><td>J+14</td></tr>
      <tr><td>Flux propre-sale</td><td>Salissure, reprises, déplacements</td><td>Plan flux + photo zone</td><td>Baisse reprises</td><td>Production</td><td>J+10</td></tr>
      <tr><td>QRQC quotidien</td><td>Détection tardive</td><td>Fiche QRQC remplie</td><td>Temps réaction défaut</td><td>Manager ligne</td><td>Quotidien</td></tr>
    </tbody>
  </table>

  <div class="qei-timeline">
    <div class="qei-timeline-step"><b>J0</b><span>Détection défaut + sécurisation du lot.</span></div>
    <div class="qei-timeline-step"><b>J+1</b><span>Observation geste réel + photo posture.</span></div>
    <div class="qei-timeline-step"><b>J+3</b><span>Analyse 5M + criticité + décision.</span></div>
    <div class="qei-timeline-step"><b>J+7</b><span>Action poste + standard visuel.</span></div>
    <div class="qei-timeline-step"><b>J+30</b><span>Contrôle efficacité + ROI prévention.</span></div>
  </div>

  <p style="margin-top:18px;">
    <span class="qei-media-marker">RAPPORT MÉDIAS ET SCHÉMAS VISIBLE</span>
  </p>
</div>
`;

  if (String(html).includes("RAPPORT MÉDIAS VISUELS AVANCÉS ACTIVÉ")) {
    return html;
  }

  if (String(html).includes("</body>")) {
    return String(html).replace("</body>", `${mediaPages}</body>`);
  }

  return String(html) + mediaPages;
};

  const getReportHtml = () => {
    const html = buildReport({
      selected,
      filtered,
      data,
      completed,
      targetReduction,
      unitCost,
    });

    const extraReportPages = `
<style>
  .ergoai-force-page {
    width: 190mm;
    min-height: 277mm;
    margin: 0 auto;
    padding: 12mm;
    page-break-after: always;
    background: #111827;
    color: #0f172a;
    font-family: "Segoe UI", Arial, sans-serif;
  }

  .ergoai-force-page h2 {
    margin: 0 0 14px;
    color: #020617;
    font-size: 26px;
    font-weight: 950;
    letter-spacing: -0.04em;
    border-bottom: 4px solid #2563eb;
    padding-bottom: 8px;
  }

  .ergoai-force-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
  }

  .ergoai-force-card {
    border: 1px solid #cbd5e1;
    border-radius: 20px;
    padding: 14px;
    background: linear-gradient(180deg, #111827 0%, #f8fafc 100%);
    box-shadow: 0 12px 28px rgba(15,23,42,0.08);
    page-break-inside: avoid;
  }

  .ergoai-force-card h3 {
    margin: 0 0 8px;
    color: #020617;
    font-size: 17px;
    font-weight: 950;
  }

  .ergoai-force-card p {
    color: #1e293b;
    font-size: 11.5px;
    line-height: 1.55;
    font-weight: 650;
  }

  .ergoai-force-card svg {
    width: 100%;
    height: auto;
    display: block;
  }

  .ergoai-photo-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-top: 14px;
  }

  .ergoai-photo-slot {
    min-height: 135px;
    border: 2px dashed #64748b;
    border-radius: 20px;
    padding: 12px;
    background: #f8fafc;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .ergoai-photo-box {
    height: 70px;
    border-radius: 14px;
    background: repeating-linear-gradient(45deg, #e2e8f0 0, #e2e8f0 8px, #111827 8px, #111827 16px);
    border: 1px solid #cbd5e1;
    display: grid;
    place-items: center;
    color: #C8D6EA;
    font-size: 10px;
    font-weight: 950;
    text-transform: uppercase;
  }

  .ergoai-force-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    font-size: 8.7px;
    margin-top: 12px;
  }

  .ergoai-force-table th {
    background: #020617;
    color: #111827;
    padding: 7px;
    text-align: left;
    font-weight: 950;
  }

  .ergoai-force-table td {
    border: 1px solid #cbd5e1;
    padding: 7px;
    vertical-align: top;
    color: #1e293b;
    font-weight: 650;
  }

  .ergoai-force-badge {
    display: inline-block;
    padding: 7px 10px;
    border-radius: 999px;
    background: #dcfce7;
    color: #14532d;
    border: 1px solid #86efac;
    font-size: 10px;
    font-weight: 950;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
</style>

<div class="ergoai-force-page">
  <h2>RAPPORT ENRICHI VISIBLE · Modèles théoriques et schémas</h2>
  <p style="font-size:13px;font-weight:800;color:#0f172a;">
    Cette page est ajoutée directement par getReportHtml(). Si elle apparaît, le bon export est modifié.
  </p>

  <div class="ergoai-force-grid">
    <div class="ergoai-force-card">
      <h3>Modèle SIPOC · Qualité → Ergonomie</h3>
      <svg viewBox="0 0 760 230">
        <defs>
          <marker id="forceArrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0 0 L8 4 L0 8 Z" fill="#020617"/>
          </marker>
        </defs>
        <rect x="20" y="42" width="126" height="88" rx="18" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <rect x="168" y="42" width="126" height="88" rx="18" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <rect x="316" y="42" width="126" height="88" rx="18" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <rect x="464" y="42" width="126" height="88" rx="18" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
        <rect x="612" y="42" width="126" height="88" rx="18" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
        <path d="M146 86 H168" stroke="#020617" stroke-width="3" marker-end="url(#forceArrow)"/>
        <path d="M294 86 H316" stroke="#020617" stroke-width="3" marker-end="url(#forceArrow)"/>
        <path d="M442 86 H464" stroke="#020617" stroke-width="3" marker-end="url(#forceArrow)"/>
        <path d="M590 86 H612" stroke="#020617" stroke-width="3" marker-end="url(#forceArrow)"/>
        <text x="83" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Supplier</text>
        <text x="231" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Input</text>
        <text x="379" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Process</text>
        <text x="527" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Output</text>
        <text x="675" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Customer</text>
        <text x="527" y="105" text-anchor="middle" fill="#7f1d1d" font-size="11" font-weight="900">Défaut + TMS</text>
      </svg>
      <p>Relie matière, commande textile, geste réel, défaut qualité et exposition TMS.</p>
    </div>

    <div class="ergoai-force-card">
      <h3>Ishikawa 5M · Cause racine</h3>
      <svg viewBox="0 0 760 230">
        <line x1="95" y1="115" x2="650" y2="115" stroke="#020617" stroke-width="4"/>
        <polygon points="650,100 710,115 650,130" fill="#020617"/>
        <line x1="180" y1="70" x2="250" y2="115" stroke="#2563eb" stroke-width="3"/>
        <line x1="310" y1="70" x2="380" y2="115" stroke="#2563eb" stroke-width="3"/>
        <line x1="440" y1="70" x2="510" y2="115" stroke="#2563eb" stroke-width="3"/>
        <line x1="245" y1="160" x2="315" y2="115" stroke="#2563eb" stroke-width="3"/>
        <line x1="390" y1="160" x2="460" y2="115" stroke="#2563eb" stroke-width="3"/>
        <rect x="125" y="42" width="118" height="44" rx="14" fill="#eff6ff" stroke="#2563eb"/>
        <rect x="255" y="42" width="118" height="44" rx="14" fill="#eff6ff" stroke="#2563eb"/>
        <rect x="385" y="42" width="118" height="44" rx="14" fill="#eff6ff" stroke="#2563eb"/>
        <rect x="190" y="142" width="118" height="44" rx="14" fill="#eff6ff" stroke="#2563eb"/>
        <rect x="335" y="142" width="118" height="44" rx="14" fill="#eff6ff" stroke="#2563eb"/>
        <text x="184" y="68" text-anchor="middle" fill="#020617" font-size="12" font-weight="900">Main-d’œuvre</text>
        <text x="314" y="68" text-anchor="middle" fill="#020617" font-size="12" font-weight="900">Méthode</text>
        <text x="444" y="68" text-anchor="middle" fill="#020617" font-size="12" font-weight="900">Machine</text>
        <text x="249" y="168" text-anchor="middle" fill="#020617" font-size="12" font-weight="900">Matière</text>
        <text x="394" y="168" text-anchor="middle" fill="#020617" font-size="12" font-weight="900">Milieu</text>
        <rect x="555" y="78" width="150" height="74" rx="18" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
        <text x="630" y="108" text-anchor="middle" fill="#7f1d1d" font-size="13" font-weight="950">Défaut + TMS</text>
      </svg>
      <p>Structure les causes : méthode, matière, machine, milieu et activité réelle.</p>
    </div>
  </div>
</div>

<div class="ergoai-force-page">
  <h2>Preuves terrain · Photos · Actions correctives</h2>

  <div class="ergoai-photo-grid">
    <div class="ergoai-photo-slot"><div class="ergoai-photo-box">Insérer photo</div><b>Photo défaut produit</b><span>Zoom sur dimension, couture, pli, tache ou emballage.</span></div>
    <div class="ergoai-photo-slot"><div class="ergoai-photo-box">Insérer photo</div><b>Posture réelle opérateur</b><span>Dos, épaules, cou, poignet, main pendant le geste réel.</span></div>
    <div class="ergoai-photo-slot"><div class="ergoai-photo-box">Insérer photo</div><b>Poste avant action</b><span>Table, outil, tissu, flux, encombrement et portée bras.</span></div>
    <div class="ergoai-photo-slot"><div class="ergoai-photo-box">Insérer photo</div><b>Poste après action</b><span>Support, gabarit, réglage, standard ou zone séparée.</span></div>
    <div class="ergoai-photo-slot"><div class="ergoai-photo-box">Insérer photo</div><b>Standard visuel</b><span>Repère qualité affiché au poste avec consigne claire.</span></div>
    <div class="ergoai-photo-slot"><div class="ergoai-photo-box">Insérer photo</div><b>Preuve contrôle</b><span>Mesure, QRQC, validation opérateur ou indicateur avant/après.</span></div>
  </div>

  <table class="ergoai-force-table">
    <thead>
      <tr>
        <th>Action</th>
        <th>Problème ciblé</th>
        <th>Preuve attendue</th>
        <th>Indicateur</th>
        <th>Responsable</th>
        <th>Échéance</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>Table réglable</td><td>Flexion tronc, épaules hautes</td><td>Photo avant/après</td><td>Réduction posture contrainte</td><td>Méthodes</td><td>J+7</td></tr>
      <tr><td>Gabarit dimensionnel</td><td>Dimension incorrecte</td><td>Mesure + photo gabarit</td><td>Baisse défaut dimension</td><td>Qualité</td><td>J+7</td></tr>
      <tr><td>Support avant-bras</td><td>Poignet/main, précision forcée</td><td>Photo posture + feedback</td><td>Baisse inconfort poignet</td><td>HSE</td><td>J+14</td></tr>
      <tr><td>Flux propre-sale</td><td>Salissure, reprises, déplacements</td><td>Plan flux + photo zone</td><td>Baisse reprises</td><td>Production</td><td>J+10</td></tr>
      <tr><td>QRQC quotidien</td><td>Détection tardive</td><td>Fiche QRQC remplie</td><td>Temps réaction défaut</td><td>Manager ligne</td><td>Quotidien</td></tr>
    </tbody>
  </table>

  <p style="margin-top:18px;">
    <span class="ergoai-force-badge">RAPPORT ENRICHI ACTIF</span>
  </p>
</div>
`;

    if (html.includes("</body>")) {
      return html.replace("</body>", `${extraReportPages}</body>`);
    }

    return html + extraReportPages;
  };

  const exportHtml = () => {
    downloadFile(
      `SBM_QEI_Rapport_${new Date().toISOString().replace(/[:.]/g, "-")}.html`,
      enhanceQEIReportWithVisibleMedia(getReportHtml()),
      "text/html;charset=utf-8"
    );
  };

  const openReport = (print = false) => {
    const html = enhanceQEIReportWithVisibleMedia(getReportHtml());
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
      `SBM_QEI_Rapport_${new Date().toISOString().replace(/[:.]/g, "-")}.doc`,
      enhanceQEIReportWithVisibleMedia(getReportHtml()),
      "application/msword;charset=utf-8"
    );
  };
  return (<main className="qei-page">
<div style={{
  position: "sticky",
  top: 0,
  zIndex: 99999,
  padding: "18px 24px",
  marginBottom: 20,
  borderRadius: 22,
  background: "linear-gradient(180deg, #111827 0%, #f8fafc 100%)",
  color: "#07110f",
  fontWeight: 950,
  fontSize: 22,
  boxShadow: "0 20px 60px rgba(0,0,0,.35)"
}}>
  
</div>
      <div className="qei-shell">
        <header className="qei-header">
          <div className="qei-header-main">
            <div className="qei-brand">
              <img src={LOGO} alt="SBM Tunisie" />
              <div>
                <p>SBM · Qualité produit · Ergonomie intégrée</p>
                <h1>Rapport Qualité · Ergonomie · TMS</h1>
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
                <div style={{
                  marginTop: 22,
                  padding: 18,
                  borderRadius: 28,
                  border: "2px solid rgba(215,255,54,.55)",
                  background: "linear-gradient(180deg, #111827 0%, #f8fafc 100%)",
                  boxShadow: "0 24px 70px rgba(0,0,0,.28)"
                }}>
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 12,
                    alignItems: "center",
                    flexWrap: "wrap",
                    marginBottom: 16
                  }}>
                    <div>
                      <h2 style={{
                        margin: 0,
                        color: C.ink || "#ECFFF7",
                        fontSize: 28,
                        letterSpacing: "-.04em"
                      }}>
                        VISUALS PREMIUM ACTIVÉS
                      </h2>
                      <p style={{
                        margin: "6px 0 0",
                        color: C.muted || "rgba(236,255,247,.68)",
                        fontSize: 13,
                        fontWeight: 750
                      }}>
                        Schémas avancés restaurés : SIPOC, Pareto, Ishikawa, criticité, body map, visual twin et impact actions.
                      </p>
                    </div>
                    <div style={{
                      borderRadius: 999,
                      padding: "8px 12px",
                      background: "rgba(215,255,54,.16)",
                      border: "1px solid rgba(215,255,54,.45)",
                      color: C.lime || "#D7FF36",
                      fontWeight: 950
                    }}>
                      PREMIUM MODE
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 18 }}>
                    <Sipoc />
                    <Pareto selected={selected} setSelected={setSelected} />
                    <Ishikawa selected={selected} />
                    <LeanRoadmap progress={data.compliance || 0} />
                    <Criticality selected={selected} setSelected={setSelected} />
                    <TextileWorkstationSchema selected={selected} />
                    <BodyRiskSchema selected={selected} />
                    <ActionImpactMatrix selected={selected} />
                  </div>
                </div>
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
          --gc-beige: #020617;
          --gc-beige-2: #F4EFE8;
          --gc-copper: #38BDF8;
          --gc-green: #013328;
          --gc-green-2: #064438;
          --gc-black: #EAF2FF;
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
            linear-gradient(180deg, #F4EFE8 0%, #020617 100%);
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
          background: #111827;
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
          color: #111827;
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
          background: #111827;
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
            linear-gradient(180deg, #F4EFE8 0%, #020617 100%);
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
          background: #111827;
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
        .qei-info-tile-copper::before { background: #38BDF8; }
        .qei-info-tile-dark::before { background: #EAF2FF; }

        .qei-info-tile span {
          color: #6F665E;
          font-size: 11px;
          font-weight: 950;
          letter-spacing: .05em;
          text-transform: uppercase;
        }

        .qei-info-tile b {
          color: #EAF2FF;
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
          color: #EAF2FF;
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
          background: #020617;
          border: 2px solid #38BDF8;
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
          color: #EAF2FF;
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
          background: #38BDF8;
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
          color: #EAF2FF;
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
          color: #EAF2FF;
          vertical-align: top;
        }

        .qei-pro-table tbody tr:hover td {
          background: #111827;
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
          color: #EAF2FF;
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
          background: conic-gradient(from -90deg, #38BDF8 0 28%, rgba(16,12,13,.10) 28% 100%) !important;
        }

        .qei-metric:nth-child(4)::before {
          background: conic-gradient(from -90deg, #EAF2FF 0 52%, rgba(16,12,13,.10) 52% 100%) !important;
        }

        .qei-metric:nth-child(5)::before {
          background: conic-gradient(from -90deg, #013328 0 74%, rgba(16,12,13,.10) 74% 100%) !important;
        }

        .qei-metric::after {
          content: "" !important;
          position: absolute !important;
          inset: 22px !important;
          border-radius: 999px !important;
          background: #111827af5 !important;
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
          color: #EAF2FF !important;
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
        .qei-info-tile-copper::before { background: #38BDF8 !important; }
        .qei-info-tile-dark::before { background: #EAF2FF !important; }

        .qei-info-tile span {
          color: #6F665E !important;
          font-size: 10.5px !important;
          font-weight: 950 !important;
          letter-spacing: .05em !important;
          text-transform: uppercase !important;
        }

        .qei-info-tile b {
          color: #EAF2FF !important;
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
          color: #EAF2FF !important;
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
          color: #EAF2FF !important;
          border-radius: 18px !important;
          padding: 12px !important;
          display: grid !important;
          grid-template-columns: minmax(0, 1fr) auto !important;
          gap: 10px !important;
          text-align: left !important;
          cursor: pointer !important;
        }

        .qei-defects button.active {
          background: #111827 !important;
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
          background: #020617 !important;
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

      

      

      
      `}
</style>
    </main>
  );
}

function Card({ title, subtitle, tag, children }) {
  return (<section className="qei-card">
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
  return (<div className="qei-metric">
      <span>{label}</span>
      <strong style={{ color: tone }}>{value}</strong>
      <small>{note}</small>
    </div>
  );
}

function Diagnostic({ selected, data }) {
  return (<aside className="qei-side">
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

  return (<svg className="qei-svg" viewBox="0 0 980 390" role="img">
      <defs>
        <linearGradient id="sipocProBg" x1="0" x2="1">
          <stop offset="0%" stopColor="#F4EFE8" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
        <linearGradient id="sipocProCard" x1="0" x2="1">
          <stop offset="0%" stopColor="#111827" />
          <stop offset="100%" stopColor="#F7EEE6" />
        </linearGradient>
        <filter id="sipocProShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="12" stdDeviation="9" floodColor="#EAF2FF" floodOpacity="0.16" />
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
        return (<g key={it[0]}>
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

            <text x={x + 72.5} y="235" textAnchor="middle" fill={active ? "#111827" : C.black} fontSize="13.5" fontWeight="950">{it[1]}</text>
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

  return (<svg className="qei-svg" viewBox="0 0 980 410" role="img">
      <defs>
        <linearGradient id="paretoProBar" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={C.green} />
          <stop offset="100%" stopColor={C.copper} />
        </linearGradient>
        <filter id="paretoShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#EAF2FF" floodOpacity="0.14" />
        </filter>
      </defs>

      <rect x="18" y="18" width="944" height="374" rx="32" fill="#F4EFE8" stroke="rgba(16,12,13,.14)" />
      <text x="48" y="58" fill={C.green} fontSize="20" fontWeight="950">Pareto Pro · Défauts dominants</text>
      <text x="48" y="83" fill={C.gray} fontSize="12.5">
        Prioriser les défauts qui pèsent le plus sur la qualité, les retouches et l’exposition TMS.
      </text>

      {[0, 25, 50, 75, 100].map((v) => {
        const y = 318 - v * 2.1;
        return (<g key={v}>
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

        return (<g key={d.id} onClick={() => onSelect(d.id)} style={{ cursor: "pointer" }}>
            {i > 0 && <line x1={prevCx} y1={prevCy} x2={cx} y2={cy} stroke={C.copper} strokeWidth="4" strokeLinecap="round" />}
            <rect x={x} y={y} width="68" height={h} rx="13" fill={active ? C.green : "url(#paretoProBar)"} opacity={active ? 1 : 0.82} filter="url(#paretoShadow)" />
            <circle cx={cx} cy={cy} r={active ? 8 : 5.8} fill={active ? C.black : C.copper} stroke="#111827" strokeWidth="2" />
            <text x={cx} y={y - 12} textAnchor="middle" fill={C.black} fontSize="12" fontWeight="950">{d.freq}%</text>
            <text x={cx} y="345" textAnchor="middle" fill={active ? C.green : C.gray} fontSize="11" fontWeight={active ? "950" : "750"}>{d.short}</text>
          </g>
        );
      })}

      <rect x="835" y="108" width="94" height="210" rx="22" fill="#111827" stroke="rgba(16,12,13,.12)" />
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
  return (<svg className="qei-svg" viewBox="0 0 980 420" role="img">
      <defs>
        <linearGradient id="matrixProBg" x1="0" x2="1" y1="1" y2="0">
          <stop offset="0%" stopColor="#DDE3DD" />
          <stop offset="46%" stopColor="#020617" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
        <filter id="matrixDotShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#EAF2FF" floodOpacity="0.18" />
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
        return (<g key={d.id} onClick={() => onSelect(d.id)} style={{ cursor: "pointer" }}>
            <circle cx={x} cy={y} r={active ? 16 : 10} fill={active ? C.green : C.copper} stroke="#111827" strokeWidth="3" filter="url(#matrixDotShadow)" />
            <text x={x + 18} y={y + 5} fill={active ? C.black : C.gray} fontSize="11" fontWeight={active ? "950" : "800"}>{d.short}</text>
          </g>
        );
      })}

      <rect x="805" y="112" width="120" height="230" rx="22" fill="#111827" stroke="rgba(16,12,13,.12)" />
      <text x="865" y="141" textAnchor="middle" fill={C.green} fontSize="12" fontWeight="950">Décision</text>
      <text x="865" y="170" textAnchor="middle" fill={C.black} fontSize="19" fontWeight="950">{selected.freq}%</text>
      <text x="865" y="190" textAnchor="middle" fill={C.gray} fontSize="10">fréquence</text>
      <text x="865" y="228" textAnchor="middle" fill={C.black} fontSize="19" fontWeight="950">{selected.sev}/100</text>
      <text x="865" y="248" textAnchor="middle" fill={C.gray} fontSize="10">gravité</text>
      <rect x="824" y="278" width="82" height="30" rx="15" fill={riskColor(selected.sev)} />
      <text x="865" y="298" textAnchor="middle" fill="#111827" fontSize="10" fontWeight="950">{riskLabel(selected.sev)}</text>
    </svg>
  );
}

function RoiSimulation({ targetReduction, setTargetReduction, unitCost, setUnitCost, data }) {
  const before = 100;
  const after = Math.max(0, 100 - targetReduction);

  return (<div className="qei-sim">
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

  return (<svg className="qei-svg" viewBox="0 0 980 420" role="img">
      <defs>
        <filter id="fishShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#EAF2FF" floodOpacity="0.14" />
        </filter>
      </defs>

      <rect x="18" y="18" width="944" height="384" rx="32" fill="#F4EFE8" stroke="rgba(16,12,13,.14)" />
      <text x="48" y="58" fill={C.green} fontSize="20" fontWeight="950">Ishikawa Pro · 5M ergonomique</text>
      <text x="48" y="83" fill={C.gray} fontSize="12.5">Relier la non-conformité aux facteurs humains, techniques et organisationnels.</text>

      <line x1="145" y1="220" x2="735" y2="220" stroke={C.green} strokeWidth="7" strokeLinecap="round" />
      <path d="M735 220 L802 178 L802 262 Z" fill={C.green} />

      <rect x="770" y="154" width="160" height="132" rx="28" fill={C.black} filter="url(#fishShadow)" />
      <text x="850" y="192" textAnchor="middle" fill="#111827" fontSize="15" fontWeight="950">Effet visible</text>
      <text x="850" y="220" textAnchor="middle" fill={C.copper} fontSize="14" fontWeight="950">{selected.short}</text>
      <text x="850" y="245" textAnchor="middle" fill="rgba(244,239,232,.72)" fontSize="11">qualité + TMS</text>

      {branches.map((b, i) => {
        const x = 210 + i * 108;
        const top = i % 2 === 0;
        const y2 = top ? 122 : 326;
        const boxY = top ? 82 : 306;
        return (<g key={b[0]}>
            <line x1={x} y1="220" x2={x + 78} y2={y2} stroke={C.copper} strokeWidth="5" strokeLinecap="round" />
            <rect x={x - 20} y={boxY} width="190" height="68" rx="20" fill="#111827" stroke="rgba(16,12,13,.12)" filter="url(#fishShadow)" />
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

  return (<div className="qei-check-pro">
      <div className="qei-check-dashboard">
        <div
          className="qei-gauge"
          style={{
            background: `conic-gradient(${C.green} ${Math.round((percent / 100) * 360)}deg, #020617 0deg)`,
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
          return (<div key={group.group} className="qei-check-group">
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
  return (<div className={`qei-info-tile qei-info-tile-${tone}`}>      <div>
        <span>{label}</span>
        <b>{value}</b>
        {note ? <small>{note}</small> : null}
      </div>
    </div>
  );
}

function StructuredDefectAnalysis({ selected, onSelect }) {
  const selectedRpn = Math.round((selected.freq * selected.sev * selected.detect) / 100);

  return (<Card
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

              return (<tr key={d.id} className={active ? "active" : ""} onClick={() => onSelect(d.id)}>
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

  return (<Card
      title="QRQC terrain structuré"
      subtitle="Workflow clair : sécuriser, observer, comprendre, décider, vérifier."
      tag={`${doneCount}/${qrqcRows.length}`}
    >
      <div className="qei-qrqc-flow">
        {qrqcRows.map((row, index) => {
          const done = completed.includes(row.checklist);
          return (<div className={`qei-qrqc-step ${done ? "done" : ""}`} key={row.step}>              <span>{row.step}</span>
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
              return (<tr key={row.step}>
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

  return (<Card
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

  return (<div className="qei-visual-grid">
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
  return (<Card title="Cartographie défaut qualité ↔ cause ergonomique ↔ action" subtitle="Traçabilité décisionnelle." tag="Tableau">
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










