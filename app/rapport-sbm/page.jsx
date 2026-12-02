"use client";

import React from "react";

function openReport() {
  const html = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>Rapport SBM Tunisie - ErgoAI TMS</title>
<style>
@page { size: A4; margin: 14mm 12mm; }
body { font-family: "Times New Roman", serif; font-size: 12pt; color:#101828; line-height:1.45; }
.cover {
  min-height: 930px;
  padding: 38px;
  border: 3px solid #213b1c;
  background: linear-gradient(135deg, rgba(214,255,64,.22), white 45%);
}
h1 { color:#213b1c; font-size:34pt; line-height:1.05; }
h2 { color:#263d1f; border-left:6px solid #d6ff40; padding-left:10px; }
.page { page-break-before: always; }
.kpis { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; }
.kpi { border:1px solid #c9d2bd; background:#f7fbea; padding:12px; }
.kpi strong { display:block; font-size:21pt; color:#213b1c; margin-top:8px; }
table { width:100%; border-collapse:collapse; margin:12px 0; }
th { background:#263d1f; color:white; padding:7px; }
td { border:1px solid #b7c1ad; padding:7px; vertical-align:top; }
.schema { border:1px solid #b7c1ad; padding:12px; margin:14px 0; }
svg { max-width:100%; height:auto; }
</style>
</head>
<body>

<section class="cover">
  <h1>Rapport professionnel ErgoAI TMS</h1>
  <h2>SBM Tunisie · Prescrit/Réel · Analyse vidéo · TMS · Performance</h2>
  <table>
    <tr><td><b>Entreprise</b></td><td>SBM Tunisie</td></tr>
    <tr><td><b>Périmètre</b></td><td>Textile sur-mesure : rideaux, voilages, stores</td></tr>
    <tr><td><b>Méthode</b></td><td>AST · Prescrit/Réel · RULA/REBA · fatigue drift</td></tr>
    <tr><td><b>Date</b></td><td>${new Date().toLocaleString("fr-FR")}</td></tr>
  </table>
</section>

<section class="page">
  <h1>1. Synthèse exécutive</h1>
  <div class="kpis">
    <div class="kpi">Risque TMS<strong>82/100</strong></div>
    <div class="kpi">Conformité<strong>64%</strong></div>
    <div class="kpi">Dérive fatigue<strong>71/100</strong></div>
    <div class="kpi">Priorité<strong>Élevée</strong></div>
  </div>
  <p>
    Le rapport transforme les écarts Prescrit/Réel en leviers de prévention,
    de qualité et de performance soutenable.
  </p>
</section>

<section class="page">
  <h1>2. Tableau Prescrit/Réel</h1>
  <table>
    <thead>
      <tr>
        <th>Opération</th><th>Prescrit</th><th>Réel</th><th>Écart</th><th>Risque</th><th>Analyse</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>Préparation textile</td><td>01:30</td><td>01:48</td><td>+20%</td><td>Modéré</td><td>Variabilité matière.</td></tr>
      <tr><td>Mesure / repérage</td><td>02:00</td><td>02:30</td><td>+25%</td><td>Élevé</td><td>Précision visuelle et flexion cervicale.</td></tr>
      <tr><td>Coupe textile</td><td>03:00</td><td>03:54</td><td>+30%</td><td>Critique</td><td>Épaules, dos lombaire, poignet.</td></tr>
      <tr><td>Ajustement / reprise</td><td>01:15</td><td>02:00</td><td>+60%</td><td>Critique</td><td>Régulation réelle non intégrée.</td></tr>
    </tbody>
  </table>
</section>

<section class="page">
  <h1>3. Schéma Prescrit/Réel</h1>
  <div class="schema">
    <svg viewBox="0 0 900 320">
      <rect x="60" y="70" width="180" height="70" rx="14" fill="#eef7d8" stroke="#263d1f"/>
      <text x="150" y="112" text-anchor="middle" font-weight="700">Travail prescrit</text>
      <rect x="360" y="70" width="180" height="70" rx="14" fill="#fff3e7" stroke="#e67e22"/>
      <text x="450" y="112" text-anchor="middle" font-weight="700">Travail réel</text>
      <rect x="660" y="70" width="180" height="70" rx="14" fill="#ffe5e9" stroke="#c0392b"/>
      <text x="750" y="112" text-anchor="middle" font-weight="700">Écart critique</text>
      <path d="M240 105 L360 105" stroke="#263d1f" stroke-width="4"/>
      <path d="M540 105 L660 105" stroke="#c0392b" stroke-width="4"/>
      <rect x="240" y="210" width="420" height="55" rx="14" fill="#e9f9ef" stroke="#2f8f4e"/>
      <text x="450" y="243" text-anchor="middle" font-weight="700">Prévention · Qualité · Performance soutenable</text>
    </svg>
  </div>
</section>

<section class="page">
  <h1>4. Recommandations</h1>
  <ul>
    <li>Réviser les temps prescrits à partir de l’activité réelle observée.</li>
    <li>Identifier les reprises qualité cachées.</li>
    <li>Prioriser les opérations avec RULA ≥ 6 ou REBA ≥ 7.</li>
    <li>Adapter hauteur, distance d’atteinte, supports textile et micro-pauses.</li>
  </ul>
</section>

</body>
</html>`;

  const win = window.open("", "_blank");
  if (!win) {
    alert("Autorise les popups.");
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
}

export default function RapportSBMPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        padding: 40,
        background: "#050807",
        color: "white",
        display: "grid",
        placeItems: "center",
      }}
    >
      <section
        style={{
          maxWidth: 760,
          padding: 30,
          borderRadius: 28,
          border: "1px solid rgba(214,255,64,.35)",
          background: "rgba(255,255,255,.07)",
        }}
      >
        <h1>Rapport SBM Tunisie</h1>
        <p>
          Page indépendante pour tester le nouveau rapport enrichi sans dépendre
          des anciens boutons du cockpit.
        </p>

        <button
          onClick={openReport}
          style={{
            marginTop: 20,
            border: "1px solid rgba(214,255,64,.5)",
            background: "linear-gradient(135deg, #d6ff40, #8cffbd)",
            color: "#07110b",
            borderRadius: 14,
            padding: "12px 16px",
            fontWeight: 950,
            cursor: "pointer",
          }}
        >
          Ouvrir le rapport enrichi
        </button>
      </section>
    </main>
  );
}
