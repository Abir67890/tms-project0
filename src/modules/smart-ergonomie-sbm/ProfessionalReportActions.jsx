"use client";

import React, { useState } from "react";

const LOGO_SRC = "/brand/sbm.logo.png.jpg";

function safe(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function fmtSec(sec) {
  const value = Math.max(0, Math.round(Number(sec) || 0));
  const m = Math.floor(value / 60);
  const s = value % 60;
  return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}

function pct(v) {
  return Math.round(Number(v) || 0) + "%";
}

function riskColor(score) {
  const s = Number(score) || 0;
  if (s >= 80) return "#c0392b";
  if (s >= 65) return "#e67e22";
  if (s >= 45) return "#c98200";
  return "#2f8f4e";
}

function riskLabel(score) {
  const s = Number(score) || 0;
  if (s >= 80) return "Critique";
  if (s >= 65) return "Élevé";
  if (s >= 45) return "Modéré";
  return "Maîtrisé";
}

function downloadBlob(filename, content, type) {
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

function buildHtml(rows = [], summary = {}, videoEvents = []) {
  const now = new Date().toLocaleString("fr-FR");
  const safeRows = Array.isArray(rows) ? rows : [];
  const safeEvents = Array.isArray(videoEvents) ? videoEvents : [];

  const totalPrescribed = Number(summary.totalPrescribedSec || 0);
  const totalReal = Number(summary.totalRealSec || 0);
  const totalDelta = totalReal - totalPrescribed;
  const globalRisk = Number(summary.globalPredictiveRisk || 0);
  const fatigue = Number(summary.fatigueDrift || 0);
  const conformity = Number(summary.conformity || 0);

  const avgPosture = safeRows.length
    ? Math.round(safeRows.reduce((s, r) => s + Number(r.postureRisk || 0), 0) / safeRows.length)
    : 0;

  const critical = safeRows
    .filter((r) => Number(r.predictiveRisk || 0) >= 65 || r.status === "Dépassement" || Number(r.postureRisk || 0) >= 65)
    .sort((a, b) => Number(b.predictiveRisk || 0) - Number(a.predictiveRisk || 0));

  const rowsHtml = safeRows.map((r, i) => \
    <tr>
      <td class="center">\</td>
      <td>
        <b>\</b>
        <div class="muted">\</div>
        <div class="muted">Posture attendue : \</div>
      </td>
      <td class="center">\</td>
      <td class="center">\</td>
      <td class="center">\\<br><span>\</span></td>
      <td class="center">\%</td>
      <td class="center">\</td>
      <td class="center">\/100</td>
      <td class="center">\</td>
      <td class="center">\</td>
      <td class="center"><b style="color:\">\/100</b><br><span>\</span></td>
      <td>\</td>
    </tr>
  \).join("");

  const priorityHtml = critical.length
    ? critical.slice(0, 6).map((r, i) => \
      <div class="priority">
        <div class="rank">\</div>
        <div>
          <h4>\</h4>
          <p><b>Risque :</b> \/100 · <b>Écart :</b> \ · <b>Posture :</b> \/100 · <b>RULA :</b> \ · <b>REBA :</b> \</p>
          <p>\</p>
        </div>
      </div>
    \).join("")
    : '<div class="good">Aucune opération critique détectée. La situation doit être confirmée sur plusieurs vidéos.</div>';

  const interpretation =
    globalRisk >= 80
      ? "Situation critique : forte probabilité de surcharge biomécanique, dérive fatigue et perte de performance soutenable."
      : globalRisk >= 65
      ? "Situation préoccupante : plusieurs écarts doivent être traités rapidement."
      : globalRisk >= 45
      ? "Situation intermédiaire : signaux faibles à surveiller et à valider sur plusieurs cycles."
      : "Situation globalement maîtrisée sous réserve de validation terrain.";

  return \
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>Rapport SBM Tunisie - Prescrit Réel Vidéo</title>
<style>
@page { size: A4; margin: 14mm 12mm; }

body {
  font-family: "Times New Roman", Georgia, serif;
  font-size: 12pt;
  line-height: 1.45;
  color: #101828;
  background: white;
}

.cover {
  min-height: 930px;
  padding: 36px;
  border: 3px solid #213b1c;
  position: relative;
  background:
    linear-gradient(135deg, rgba(214,255,64,.22), rgba(255,255,255,.96) 44%),
    radial-gradient(circle at 88% 10%, rgba(47,143,78,.16), transparent 30%);
}

.top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.logo {
  width: 170px;
  height: 100px;
  background: white;
  border: 1px solid #b8c3aa;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo img {
  max-width: 160px;
  max-height: 90px;
  object-fit: contain;
}

.fallback {
  font-family: Arial, sans-serif;
  font-size: 34px;
  font-weight: 900;
  color: #213b1c;
  letter-spacing: 2px;
}

.cover h1 {
  margin: 112px 0 14px;
  max-width: 820px;
  font-size: 34pt;
  line-height: 1.05;
  color: #213b1c;
}

.cover h2 {
  color: #56612c;
  font-size: 18pt;
  font-weight: normal;
}

.meta {
  margin-top: 70px;
  width: 100%;
  border-collapse: collapse;
}

.meta td {
  border: 1px solid #9ca38f;
  padding: 10px;
}

.seal {
  position: absolute;
  right: 36px;
  bottom: 36px;
  width: 178px;
  height: 178px;
  border-radius: 50%;
  border: 4px solid #d6ff40;
  background: rgba(214,255,64,.18);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #213b1c;
  font-family: Arial, sans-serif;
  font-weight: 900;
  text-align: center;
  transform: rotate(-8deg);
}

.page { page-break-before: always; }

h1.section {
  color: #213b1c;
  font-size: 22pt;
  border-bottom: 3px solid #d6ff40;
  padding-bottom: 8px;
}

h2 {
  color: #263d1f;
  font-size: 16pt;
  margin-top: 24px;
  border-left: 6px solid #d6ff40;
  padding-left: 10px;
}

.kpis {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin: 18px 0;
}

.kpi {
  border: 1px solid #c9d2bd;
  background: #f7fbea;
  padding: 12px;
}

.kpi label {
  font-family: Arial, sans-serif;
  display: block;
  font-size: 8.5pt;
  text-transform: uppercase;
  color: #526344;
  font-weight: bold;
}

.kpi strong {
  display: block;
  margin-top: 8px;
  font-family: Arial, sans-serif;
  font-size: 21pt;
  color: #213b1c;
}

.callout {
  border-left: 6px solid #d6ff40;
  background: #f8fbef;
  padding: 14px 16px;
  margin: 16px 0;
}

.toc, .method, .schema, .annex {
  border: 1px solid #c9d2bd;
  background: #fbfdf5;
  padding: 14px;
  margin: 14px 0;
}

.method-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.method-card {
  border: 1px solid #c9d2bd;
  background: white;
  padding: 12px;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin: 12px 0 18px;
}

th {
  background: #263d1f;
  color: white;
  font-family: Arial, sans-serif;
  font-size: 8.5pt;
  padding: 7px;
  border: 1px solid #263d1f;
}

td {
  border: 1px solid #b7c1ad;
  padding: 7px;
  vertical-align: top;
}

tr:nth-child(even) td { background: #fbfdf5; }

.center { text-align: center; }
.muted, td span { color: #667085; font-size: 10pt; }

.priority {
  display: grid;
  grid-template-columns: 48px 1fr;
  gap: 12px;
  border: 1px solid #e2b7b7;
  background: #fff7f7;
  padding: 12px;
  margin-bottom: 10px;
}

.rank {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #c0392b;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: Arial, sans-serif;
  font-weight: 900;
}

.good {
  border: 1px solid #b7d8bf;
  background: #eefaf1;
  color: #17613a;
  padding: 12px;
  font-weight: bold;
}

svg { max-width: 100%; height: auto; }

.matrix td {
  text-align: center;
  font-family: Arial, sans-serif;
  font-weight: 700;
}

.m-low { background: #e9f9ef !important; color: #17613a; }
.m-mid { background: #fff7d6 !important; color: #7a5a00; }
.m-high { background: #fff0e5 !important; color: #9a4a00; }
.m-critical { background: #ffe5e9 !important; color: #9f1239; }

.signature {
  margin-top: 50px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 34px;
}

.signature div {
  border-top: 1px solid #777;
  padding-top: 8px;
  min-height: 70px;
}
</style>
</head>

<body>

<section class="cover">
  <div class="top">
    <div>
      <div style="font-family:Arial,sans-serif;font-weight:900;color:#213b1c;letter-spacing:1px;font-size:14pt;">SBM TUNISIE</div>
      <div style="color:#667085;margin-top:4px;">Smart Ergonomie Intelligence · TMS · AST · Performance</div>
    </div>
    <div class="logo">
      <img src="\" onerror="this.style.display='none'; this.parentNode.innerHTML='<div class=&quot;fallback&quot;>SBM</div>';" />
    </div>
  </div>

  <h1>Rapport professionnel Prescrit / Réel à partir de l’analyse vidéo</h1>
  <h2>Chronométrage, écarts, charge réelle, risque TMS et prédiction de dérive</h2>

  <table class="meta">
    <tr><td><b>Entreprise</b></td><td>SBM Tunisie</td></tr>
    <tr><td><b>Périmètre</b></td><td>Production textile sur-mesure : rideaux, voilages, stores</td></tr>
    <tr><td><b>Méthode</b></td><td>Comparaison Prescrit/Réel · AST · Analyse vidéo · RULA/REBA · Prédiction fatigue</td></tr>
    <tr><td><b>Date</b></td><td>\</td></tr>
  </table>

  <div class="seal">RAPPORT<br/>ERGONOMIE<br/>INTELLIGENCE</div>
</section>

<section class="page">
  <h1 class="section">1. Synthèse exécutive</h1>

  <div class="toc">
    <h3>Sommaire</h3>
    <ol>
      <li>Synthèse exécutive</li>
      <li>Méthodologie Prescrit/Réel</li>
      <li>Tableau détaillé des opérations</li>
      <li>Modèles visuels d’analyse</li>
      <li>Analyse prédictive</li>
      <li>Recommandations</li>
      <li>Limites et annexes</li>
    </ol>
  </div>

  <div class="kpis">
    <div class="kpi"><label>Temps prescrit</label><strong>\</strong></div>
    <div class="kpi"><label>Temps réel vidéo</label><strong>\</strong></div>
    <div class="kpi"><label>Conformité</label><strong style="color:\">\%</strong></div>
    <div class="kpi"><label>Risque prédictif</label><strong style="color:\">\/100</strong></div>
  </div>

  <div class="callout"><b>Interprétation globale :</b> \</div>

  <table>
    <tr><td><b>Écart global de temps</b></td><td>\\</td></tr>
    <tr><td><b>Dérive fatigue estimée</b></td><td>\/100</td></tr>
    <tr><td><b>Goulot principal</b></td><td>\</td></tr>
    <tr><td><b>Posture moyenne</b></td><td>\/100</td></tr>
    <tr><td><b>Événements vidéo</b></td><td>\</td></tr>
  </table>
</section>

<section class="page">
  <h1 class="section">2. Méthodologie Prescrit / Réel</h1>

  <div class="method-grid">
    <div class="method-card"><h3>1. Prescrit manuel</h3><p>Temps attendus, tolérance, exigences qualité et posture visée.</p></div>
    <div class="method-card"><h3>2. Réel vidéo</h3><p>Durées extraites de la vidéo analysée avec posture, RULA, REBA et confiance.</p></div>
    <div class="method-card"><h3>3. Prédiction</h3><p>Croisement des écarts, de la posture et des scores biomécaniques.</p></div>
  </div>

  <div class="callout">
    <b>Formule de lecture :</b> Risque prédictif = f(écart temporel, posture vidéo, poids ergonomique, RULA, REBA, confiance).
  </div>
</section>

<section class="page">
  <h1 class="section">3. Tableau détaillé Prescrit / Réel</h1>
  <table>
    <thead>
      <tr>
        <th>N°</th><th>Opération</th><th>Prescrit</th><th>Réel vidéo</th><th>Écart</th><th>Tolérance</th><th>Statut</th><th>Posture</th><th>RULA</th><th>REBA</th><th>Prédiction</th><th>Remarque</th>
      </tr>
    </thead>
    <tbody>\</tbody>
  </table>
</section>

<section class="page">
  <h1 class="section">4. Modèles visuels d’analyse</h1>

  <div class="schema">
    <h3>Modèle 1 · Travail prescrit, réel et activité</h3>
    <svg viewBox="0 0 900 320">
      <defs><marker id="a1" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#263d1f"/></marker></defs>
      <rect x="40" y="125" width="130" height="60" rx="18" fill="#eef7d8" stroke="#263d1f"/>
      <text x="105" y="160" text-anchor="middle" font-weight="700">Travail</text>
      <rect x="280" y="60" width="170" height="70" rx="16" fill="#fff" stroke="#777"/>
      <text x="365" y="90" text-anchor="middle" font-weight="700">Tâche</text>
      <text x="365" y="112" text-anchor="middle" font-size="12">ce qu'on demande</text>
      <rect x="280" y="190" width="170" height="70" rx="16" fill="#fff" stroke="#777"/>
      <text x="365" y="220" text-anchor="middle" font-weight="700">Activité</text>
      <text x="365" y="242" text-anchor="middle" font-size="12">ce que l'opérateur fait</text>
      <rect x="620" y="40" width="190" height="55" rx="14" fill="#e8f0ff" stroke="#3b6fb6"/>
      <text x="715" y="73" text-anchor="middle" font-weight="700">Travail théorique</text>
      <rect x="620" y="115" width="190" height="55" rx="14" fill="#eef7d8" stroke="#6b8e23"/>
      <text x="715" y="148" text-anchor="middle" font-weight="700">Travail prescrit</text>
      <rect x="620" y="190" width="190" height="55" rx="14" fill="#fff3e7" stroke="#e67e22"/>
      <text x="715" y="223" text-anchor="middle" font-weight="700">Travail réel</text>
      <rect x="620" y="265" width="190" height="45" rx="14" fill="#e9f9ef" stroke="#2f8f4e"/>
      <text x="715" y="293" text-anchor="middle" font-weight="700">Travail réalisé</text>
      <path d="M170 155 C220 120 240 95 280 95" stroke="#263d1f" stroke-width="3" fill="none" marker-end="url(#a1)"/>
      <path d="M170 155 C220 185 240 225 280 225" stroke="#263d1f" stroke-width="3" fill="none" marker-end="url(#a1)"/>
      <path d="M450 95 C520 80 560 68 620 68" stroke="#3b6fb6" stroke-width="3" fill="none" marker-end="url(#a1)"/>
      <path d="M450 95 C520 120 560 142 620 142" stroke="#6b8e23" stroke-width="3" fill="none" marker-end="url(#a1)"/>
      <path d="M450 225 C520 218 560 218 620 218" stroke="#e67e22" stroke-width="3" fill="none" marker-end="url(#a1)"/>
    </svg>
  </div>

  <div class="schema">
    <h3>Modèle 2 · Iceberg du geste</h3>
    <svg viewBox="0 0 900 340">
      <rect x="40" y="40" width="820" height="115" rx="18" fill="#dff5ff" stroke="#3b6fb6"/>
      <rect x="40" y="155" width="820" height="155" rx="18" fill="#dceef5" stroke="#3b6fb6"/>
      <line x1="40" y1="155" x2="860" y2="155" stroke="#333" stroke-width="2" stroke-dasharray="8 8"/>
      <text x="70" y="75" font-weight="700" fill="#1f4f82">VISIBLE</text>
      <text x="70" y="190" font-weight="700" fill="#1f4f82">INVISIBLE</text>
      <path d="M390 65 L500 155 L570 285 L440 315 L325 280 L365 155 Z" fill="#ffffff" stroke="#555" stroke-width="2"/>
      <path d="M365 155 L500 155 L570 285 L440 315 L325 280 Z" fill="#c8e7f2" stroke="#555"/>
      <rect x="590" y="70" width="220" height="70" rx="12" fill="#fff" stroke="#999"/>
      <text x="700" y="100" text-anchor="middle" font-weight="700">Mouvement visible</text>
      <text x="700" y="122" text-anchor="middle" font-size="12">posture, force, répétition</text>
      <rect x="590" y="205" width="240" height="85" rx="12" fill="#fff" stroke="#999"/>
      <text x="710" y="235" text-anchor="middle" font-weight="700">Intention invisible</text>
      <text x="710" y="258" text-anchor="middle" font-size="12">stratégie, fatigue, qualité, arbitrage</text>
    </svg>
  </div>
</section>

<section class="page">
  <h1 class="section">5. Analyse prédictive et priorités</h1>
  <h2>Opérations prioritaires</h2>
  \

  <h2>Matrice de criticité</h2>
  <table class="matrix">
    <tr><th>Gravité / Probabilité</th><th>Faible</th><th>Modérée</th><th>Élevée</th><th>Très élevée</th></tr>
    <tr><td>Faible</td><td class="m-low">Suivi</td><td class="m-low">Suivi</td><td class="m-mid">Surveillance</td><td class="m-mid">Action simple</td></tr>
    <tr><td>Modérée</td><td class="m-low">Suivi</td><td class="m-mid">Surveillance</td><td class="m-high">Action</td><td class="m-high">Action prioritaire</td></tr>
    <tr><td>Élevée</td><td class="m-mid">Surveillance</td><td class="m-high">Action</td><td class="m-high">Prioritaire</td><td class="m-critical">Critique</td></tr>
    <tr><td>Critique</td><td class="m-high">Action</td><td class="m-high">Prioritaire</td><td class="m-critical">Critique</td><td class="m-critical">Urgent</td></tr>
  </table>
</section>

<section class="page">
  <h1 class="section">6. Recommandations</h1>
  <h2>Actions immédiates</h2>
  <ul>
    <li>Vérifier les opérations en dépassement temporel et les reprises non prescrites.</li>
    <li>Comparer les événements vidéo avec la fiche d’opération terrain.</li>
    <li>Prioriser les opérations avec posture supérieure à 65/100 ou RULA ≥ 6 / REBA ≥ 7.</li>
    <li>Identifier les causes : hauteur, largeur de table, poids textile, outillage, cadence et pression qualité.</li>
  </ul>

  <h2>Actions de conception</h2>
  <ul>
    <li>Créer des temps standards par famille de produit, poids textile et complexité de finition.</li>
    <li>Réduire les amplitudes extrêmes par supports, repères, tables et outils adaptés.</li>
    <li>Introduire des micro-pauses courtes dans les séquences répétitives ou statiques.</li>
  </ul>
</section>

<section class="page">
  <h1 class="section">7. Limites et annexes</h1>
  <div class="annex">
    Les résultats doivent être interprétés avec prudence lorsque la vidéo présente des occlusions,
    un cadrage incomplet, une faible luminosité, un seul cycle observé ou une faible confiance de détection.
  </div>

  <table>
    <tr><td><b>Nombre d’événements importés</b></td><td>\</td></tr>
    <tr><td><b>Nombre d’opérations prescrites</b></td><td>\</td></tr>
    <tr><td><b>Goulot principal</b></td><td>\</td></tr>
    <tr><td><b>Dérive fatigue</b></td><td>\/100</td></tr>
    <tr><td><b>Risque prédictif global</b></td><td>\/100</td></tr>
  </table>

  <h2>Conclusion</h2>
  <p>
    Ce rapport transforme les écarts Prescrit/Réel en leviers de prévention et de performance.
    L’objectif est de construire un prescrit réaliste, compatible avec la santé, la qualité,
    la variabilité textile et la performance soutenable.
  </p>

  <div class="signature">
    <div>Responsable analyse ergonomique<br/>Nom / signature</div>
    <div>Validation entreprise<br/>Nom / signature</div>
  </div>
</section>

</body>
</html>\;
}

function openPdf(rows, summary, videoEvents) {
  const html = buildHtml(rows, summary, videoEvents);
  const win = window.open("", "_blank");
  if (!win) {
    alert("Autorise les popups pour générer le PDF.");
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
  setTimeout(() => {
    win.focus();
    win.print();
  }, 700);
}

function exportFile(type, rows, summary, videoEvents) {
  const html = buildHtml(rows, summary, videoEvents);

  if (type === "word") {
    downloadBlob("rapport-sbm-prescrit-reel.doc", html, "application/msword;charset=utf-8");
  }

  if (type === "excel") {
    downloadBlob("rapport-sbm-prescrit-reel.xls", html, "application/vnd.ms-excel;charset=utf-8");
  }

  if (type === "html") {
    downloadBlob("rapport-sbm-prescrit-reel.html", html, "text/html;charset=utf-8");
  }
}

export default function ProfessionalReportActions({ rows = [], summary = {}, videoEvents = [], onCsv, onJson }) {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ position: "relative", display: "inline-flex" }}>
      <button
        className="primary"
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{ minWidth: 120 }}
      >
        Rapport {open ? "▲" : "▼"}
      </button>

      {open ? (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 10px)",
            right: 0,
            zIndex: 9999,
            minWidth: 210,
            padding: 8,
            borderRadius: 18,
            border: "1px solid rgba(214,255,64,.35)",
            background: "rgba(7,17,15,.98)",
            boxShadow: "0 24px 70px rgba(0,0,0,.45)",
            display: "grid",
            gap: 6,
          }}
        >
          <button type="button" onClick={() => { setOpen(false); openPdf(rows, summary, videoEvents); }}>PDF</button>
          <button type="button" onClick={() => { setOpen(false); exportFile("word", rows, summary, videoEvents); }}>Word</button>
          <button type="button" onClick={() => { setOpen(false); exportFile("excel", rows, summary, videoEvents); }}>Excel</button>
          <button type="button" onClick={() => { setOpen(false); exportFile("html", rows, summary, videoEvents); }}>HTML</button>
          {typeof onCsv === "function" ? <button type="button" onClick={() => { setOpen(false); onCsv(); }}>CSV</button> : null}
          {typeof onJson === "function" ? <button type="button" onClick={() => { setOpen(false); onJson(); }}>JSON</button> : null}
        </div>
      ) : null}
    </div>
  );
}
