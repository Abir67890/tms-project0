"use client";

import React from "react";

const QEI_ROWS = [
  {
    defect: "Dimension incorrecte",
    station: "Coupe textile",
    frequency: 28,
    severity: 92,
    detectability: 2,
    segment: "Dos · Épaules · Cou",
    cause: "Flexion du tronc, fatigue visuelle, repérage instable et ajustements répétés.",
    action: "Table réglable, gabarit dimensionnel, double contrôle visuel.",
    proof: "Mesure dimensionnelle + photo poste",
    reduction: 30,
  },
  {
    defect: "Couture irrégulière",
    station: "Assemblage",
    frequency: 22,
    severity: 86,
    detectability: 3,
    segment: "Poignet · Doigts · Cou",
    cause: "Fatigue poignet, cadence élevée, guidage tissu instable et manque de micro-pauses.",
    action: "Support avant-bras, rotation courte, standard de guidage tissu.",
    proof: "Photo posture + retour opérateur",
    reduction: 26,
  },
  {
    defect: "Plis mal formés",
    station: "Finition",
    frequency: 18,
    severity: 78,
    detectability: 3,
    segment: "Main · Épaule · Cou",
    cause: "Gestes fins répétitifs, fatigue attentionnelle, repères visuels insuffisants.",
    action: "Standard visuel, formation geste, contrôle court en ligne.",
    proof: "Photo standard + grille contrôle",
    reduction: 22,
  },
  {
    defect: "Tache / salissure",
    station: "Repassage",
    frequency: 13,
    severity: 70,
    detectability: 4,
    segment: "Épaules · Dos",
    cause: "Manipulations excessives, chariot encombré, flux propre-sale non séparé.",
    action: "Flux propre-sale, chariot adapté, zone de dépôt contrôlée.",
    proof: "Plan flux + photo zone",
    reduction: 18,
  },
  {
    defect: "Retouche répétée",
    station: "Tous postes",
    frequency: 8,
    severity: 95,
    detectability: 4,
    segment: "Fatigue globale",
    cause: "Défaut amont, surcharge, pression cadence et traitement tardif des signaux faibles.",
    action: "QRQC quotidien, DMAIC transversal, standardisation des preuves.",
    proof: "Fiche QRQC + indicateurs J+30",
    reduction: 35,
  },
];

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#039;",
  }[c]));
}

function n(value) {
  return Number(value) || 0;
}

function rpn(row) {
  return Math.round((n(row.frequency) * n(row.severity) * n(row.detectability)) / 100);
}

function riskColor(value) {
  if (value >= 85) return "#dc2626";
  if (value >= 70) return "#f59e0b";
  if (value >= 55) return "#2563eb";
  return "#16a34a";
}

function buildReportHtml() {
  const now = new Date().toLocaleString("fr-FR");
  const rows = QEI_ROWS;
  const top = [...rows].sort((a, b) => rpn(b) - rpn(a))[0];
  const risk = Math.round(
    rows.reduce((s, r) => s + (n(r.frequency) * n(r.severity)) / 100, 0) /
      rows.length *
      3.7
  );
  const avgRpn = Math.round(rows.reduce((s, r) => s + rpn(r), 0) / rows.length);
  const roi = Math.round(rows.reduce((s, r) => s + n(r.frequency) * n(r.severity) * n(r.reduction), 0) / 10);

  const bodyRows = rows.map((row) => `
    <tr>
      <td><b>${esc(row.defect)}</b><small>${esc(row.station)}</small></td>
      <td>${esc(row.station)}</td>
      <td>${n(row.frequency)}%</td>
      <td>${n(row.severity)}/100<div class="bar"><i style="width:${n(row.severity)}%;background:${riskColor(n(row.severity))}"></i></div></td>
      <td><b>${rpn(row)}</b></td>
      <td>${esc(row.segment)}</td>
      <td>${esc(row.cause)}</td>
      <td>${esc(row.action)}</td>
    </tr>
  `).join("");

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<title>SBM · Rapport Qualité Ergonomie TMS Ultra</title>
<style>
@page { size: A4; margin: 9mm; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
body {
  margin: 0;
  background: #eef2f7;
  color: #0f172a;
  font-family: "Segoe UI", Arial, sans-serif;
}
.toolbar {
  position: sticky;
  top: 10px;
  z-index: 10;
  width: min(1500px, calc(100vw - 24px));
  margin: 12px auto;
  padding: 12px;
  border-radius: 22px;
  background: rgba(255,255,255,.82);
  border: 1px solid rgba(15,23,42,.12);
  box-shadow: 0 18px 55px rgba(15,23,42,.14);
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
}
.toolbar b { color: #0f172a; }
.toolbar button {
  border: 0;
  border-radius: 999px;
  padding: 10px 14px;
  color: white;
  background: linear-gradient(135deg,#2563eb,#0f766e);
  font-weight: 900;
  cursor: pointer;
}
.report {
  width: min(1500px, calc(100vw - 24px));
  margin: 0 auto 30px;
  display: grid;
  gap: 18px;
}
.page {
  width: 210mm;
  min-height: 297mm;
  margin: 0 auto;
  padding: 11mm;
  page-break-after: always;
  position: relative;
  overflow: hidden;
  background: white;
  border-radius: 18px;
  box-shadow: 0 24px 80px rgba(15,23,42,.16);
}
.cover {
  min-height: 274mm;
  border-radius: 30px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: white;
  background:
    radial-gradient(circle at 12% 0%, rgba(56,189,248,.32), transparent 34%),
    radial-gradient(circle at 92% 4%, rgba(132,204,22,.22), transparent 33%),
    linear-gradient(135deg, #020617 0%, #0f172a 52%, #111827 100%);
}
.kicker {
  color: #bae6fd;
  font-size: 11px;
  font-weight: 950;
  letter-spacing: .16em;
  text-transform: uppercase;
}
h1 {
  margin: 0;
  max-width: 850px;
  font-size: 58px;
  line-height: .92;
  letter-spacing: -2.8px;
}
.subtitle {
  max-width: 820px;
  color: #e2e8f0;
  font-size: 15px;
  line-height: 1.75;
}
.kpis {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-top: 28px;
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
  font-weight: 950;
  text-transform: uppercase;
  letter-spacing: .09em;
}
.kpi b {
  display: block;
  margin-top: 8px;
  color: white;
  font-size: 30px;
}
.glass-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}
.glass {
  border: 1px solid rgba(255,255,255,.18);
  border-radius: 24px;
  padding: 18px;
  background: rgba(255,255,255,.11);
}
.glass p { color: #e2e8f0; }
h2 {
  margin: 0 0 14px;
  color: #020617;
  font-size: 25px;
  font-weight: 950;
  border-bottom: 4px solid #2563eb;
  padding-bottom: 9px;
}
.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.grid3 { display: grid; grid-template-columns: repeat(3,1fr); gap: 11px; }
.box {
  border: 1px solid #d7dee9;
  border-radius: 20px;
  padding: 14px;
  background: white;
  box-shadow: 0 10px 26px rgba(15,23,42,.07);
}
.box.danger { border-left: 7px solid #dc2626; background: linear-gradient(180deg,#fff,#fef2f2); }
.box.blue { border-left: 7px solid #2563eb; background: linear-gradient(180deg,#fff,#eff6ff); }
.box.green { border-left: 7px solid #16a34a; background: linear-gradient(180deg,#fff,#f0fdf4); }
.box p { font-size: 11.2px; line-height: 1.55; color: #1e293b; }
.badge {
  display: inline-block;
  padding: 6px 9px;
  border-radius: 999px;
  font-size: 9px;
  font-weight: 950;
  text-transform: uppercase;
}
.red { background: #fee2e2; color: #7f1d1d; border: 1px solid #fca5a5; }
.blue { background: #dbeafe; color: #1e3a8a; border: 1px solid #93c5fd; }
.green { background: #dcfce7; color: #14532d; border: 1px solid #86efac; }
table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 8.3px;
}
th {
  background: #020617;
  color: white;
  text-align: left;
  padding: 6px;
}
td {
  border: 1px solid #d7dee9;
  padding: 6px;
  vertical-align: top;
  word-break: break-word;
}
td small {
  display: block;
  color: #64748b;
  margin-top: 3px;
}
.bar {
  height: 9px;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
  border: 1px solid #cbd5e1;
}
.bar i { display: block; height: 100%; border-radius: 999px; }
.photo-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 11px;
}
.photo-slot {
  min-height: 138px;
  border: 2px dashed #94a3b8;
  border-radius: 20px;
  padding: 11px;
  background: #f8fafc;
}
.photo-box {
  height: 72px;
  border-radius: 14px;
  background: repeating-linear-gradient(45deg,#e2e8f0 0,#e2e8f0 8px,#fff 8px,#fff 16px);
  display: grid;
  place-items: center;
  color: #334155;
  font-size: 10px;
  font-weight: 950;
  text-transform: uppercase;
}
.timeline {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
}
.timeline div {
  border: 1px solid #d7dee9;
  border-radius: 18px;
  padding: 11px;
  text-align: center;
}
.timeline b { color: #2563eb; font-size: 18px; display: block; }
.timeline span { color: #475569; font-size: 9.6px; }
@media print {
  body { background: white; }
  .toolbar { display: none; }
  .report { width: auto; margin: 0; display: block; }
  .page { width: auto; min-height: auto; margin: 0; border-radius: 0; box-shadow: none; }
}
</style>
</head>
<body>
  <div class="toolbar">
    <div>
      <b>SBM · Rapport Qualité Ergonomie TMS Ultra</b><br/>
      <small>Rapport généré le ${esc(now)} · export PDF imprimable</small>
    </div>
    <button onclick="window.print()">Exporter PDF</button>
  </div>

  <main class="report">
    <section class="page">
      <div class="cover">
        <div>
          <p class="kicker">SBM · Qualité produit · Ergonomie intégrée</p>
          <h1>Rapport Qualité · Ergonomie · TMS</h1>
          <p class="subtitle">
            Rapport professionnel reliant défauts qualité, gestes réels, contraintes biomécaniques,
            causes 5M, checklist QRQC, preuves terrain, actions correctives et retour sur prévention.
          </p>
          <div class="kpis">
            <div class="kpi"><span>Risque global</span><b>${risk}/100</b></div>
            <div class="kpi"><span>RPN moyen</span><b>${avgRpn}</b></div>
            <div class="kpi"><span>Preuves prévues</span><b>100%</b></div>
            <div class="kpi"><span>ROI estimé</span><b>${roi} u</b></div>
          </div>
        </div>

        <div class="glass-grid">
          <div class="glass">
            <h3>Diagnostic prioritaire</h3>
            <p><b>${esc(top.defect)}</b> au poste <b>${esc(top.station)}</b>.</p>
            <p>RPN ${rpn(top)} · fréquence ${n(top.frequency)}% · gravité ${n(top.severity)}/100.</p>
            <p>Segment dominant : <b>${esc(top.segment)}</b>.</p>
          </div>
          <div class="glass">
            <h3>Décision recommandée</h3>
            <p>${esc(top.action)}</p>
            <p>Preuve attendue : <b>${esc(top.proof)}</b>.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="page">
      <h2>1. Synthèse exécutive active</h2>
      <div class="grid2">
        <div class="box danger">
          <span class="badge red">Priorité prévention</span>
          <h3>${esc(top.defect)} · ${esc(top.station)}</h3>
          <p><b>Fréquence</b> ${n(top.frequency)}% · <b>Gravité</b> ${n(top.severity)}/100 · <b>RPN</b> ${rpn(top)}.</p>
          <p>${esc(top.cause)}</p>
        </div>
        <div class="box blue">
          <span class="badge blue">Action terrain</span>
          <h3>Décision opérationnelle</h3>
          <p>${esc(top.action)}</p>
          <p><b>Responsables :</b> Qualité + Méthodes + HSE + Production · <b>Délai :</b> J+7 à J+30.</p>
        </div>
      </div>

      <h2 style="margin-top:24px;">2. Cartographie défaut → TMS → action</h2>
      <table>
        <thead>
          <tr>
            <th>Défaut</th><th>Poste</th><th>Fréq.</th><th>Gravité</th><th>RPN</th><th>Segment</th><th>Cause</th><th>Action</th>
          </tr>
        </thead>
        <tbody>${bodyRows}</tbody>
      </table>
    </section>

    <section class="page">
      <h2>3. Analyse causale 5M</h2>
      <div class="grid3">
        <div class="box"><h3>Main-d’œuvre</h3><p>Fatigue, apprentissage, attention divisée, pression cadence, variabilité des gestes.</p></div>
        <div class="box"><h3>Méthode</h3><p>Standard insuffisant, contrôle tardif, gabarit absent ou imprécis, reprises non tracées.</p></div>
        <div class="box"><h3>Machine</h3><p>Réglage poste, hauteur table, support insuffisant, outil inadapté ou difficile d’accès.</p></div>
        <div class="box"><h3>Matière</h3><p>Poids textile, glisse, plis, grandes dimensions, variabilité selon commande sur mesure.</p></div>
        <div class="box"><h3>Milieu</h3><p>Éclairage, encombrement, flux propre-sale, espace disponible, chariot et circulation.</p></div>
        <div class="box danger"><h3>Défaut + TMS</h3><p>${esc(top.defect)} · ${esc(top.segment)} · geste réel contraint.</p></div>
      </div>

      <h2 style="margin-top:24px;">4. QRQC terrain structuré</h2>
      <table>
        <thead><tr><th>Phase</th><th>Action terrain</th><th>Preuve attendue</th><th>Responsable</th><th>Délai</th><th>Statut</th></tr></thead>
        <tbody>
          <tr><td><b>Sécuriser</b></td><td>Isoler la pièce ou le lot douteux</td><td>Photo défaut + référence commande + poste</td><td>Qualité</td><td>Immédiat</td><td><span class="badge red">Prioritaire</span></td></tr>
          <tr><td><b>Observer</b></td><td>Comparer geste prescrit et geste réel</td><td>Capture vidéo ou observation terrain</td><td>HSE / Ergonome</td><td>J+1</td><td><span class="badge blue">À documenter</span></td></tr>
          <tr><td><b>Analyser</b></td><td>Relier défaut, 5M et segment corporel exposé</td><td>Ishikawa + body map + matrice criticité</td><td>Méthodes + Qualité</td><td>J+3</td><td><span class="badge blue">Analyse</span></td></tr>
          <tr><td><b>Corriger</b></td><td>${esc(top.action)}</td><td>${esc(top.proof)}</td><td>Production</td><td>J+7</td><td><span class="badge blue">Action</span></td></tr>
          <tr><td><b>Contrôler</b></td><td>Comparer défauts, reprises, inconfort et temps cycle</td><td>Indicateurs J+1 / J+7 / J+30</td><td>Manager ligne</td><td>J+30</td><td><span class="badge green">Suivi</span></td></tr>
        </tbody>
      </table>
    </section>

    <section class="page">
      <h2>5. Preuves terrain à intégrer</h2>
      <div class="photo-grid">
        ${[
          ["Photo défaut produit", "Zoom sur dimension, couture, pli, tache ou emballage non conforme."],
          ["Posture réelle opérateur", "Capture dos, épaules, cou, poignet ou main pendant l’action réelle."],
          ["Poste avant action", "Table, outil, tissu, flux, encombrement et portée bras."],
          ["Poste après action", "Support, gabarit, réglage, standard ou zone séparée."],
          ["Standard visuel", "Repère qualité affiché au poste."],
          ["Preuve contrôle", "Mesure, grille QRQC, validation opérateur ou indicateur avant/après."],
        ].map(([a,b]) => `<div class="photo-slot"><div class="photo-box">Insérer photo</div><b>${esc(a)}</b><p>${esc(b)}</p></div>`).join("")}
      </div>

      <h2 style="margin-top:24px;">6. Timeline de mise en œuvre</h2>
      <div class="timeline">
        <div><b>J0</b><span>Détection défaut + sécurisation du lot.</span></div>
        <div><b>J+1</b><span>Observation geste réel + photo posture.</span></div>
        <div><b>J+3</b><span>Analyse 5M + criticité + décision.</span></div>
        <div><b>J+7</b><span>Action poste + standard visuel.</span></div>
        <div><b>J+30</b><span>Contrôle efficacité + ROI prévention.</span></div>
      </div>
    </section>
  </main>
</body>
</html>`;
}

export default function GlobalRichReportButton() {
  function openReport() {
    const html = buildReportHtml();
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  return (
    <button
      type="button"
      onClick={openReport}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: 42,
        padding: "0 16px",
        borderRadius: 999,
        border: "1px solid rgba(37,99,235,.28)",
        background: "linear-gradient(135deg,#2563eb,#0f766e)",
        color: "#fff",
        fontWeight: 950,
        fontSize: 13,
        cursor: "pointer",
        boxShadow: "0 16px 36px rgba(15,23,42,.20)",
      }}
    >
      Rapport Qualité · Ergonomie · TMS Ultra
    </button>
  );
}