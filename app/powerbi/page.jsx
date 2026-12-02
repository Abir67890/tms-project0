"use client";

export default function PowerBIPage() {
  return (
    <div style={{ padding: 30, color: "white" }}>
      <h1>Power BI / Data Mart</h1>

      <h2>Tables analytiques</h2>

      <pre>
fact_analyses_tms
fact_prescrit_reel
fact_fatigue_timeline

dim_operator
dim_station
dim_site
      </pre>

      <h2>KPI Direction</h2>
      <ul>
        <li>ROI prévention</li>
        <li>Coût de l’inaction</li>
        <li>Dérive fatigue</li>
        <li>Écart prescrit/réel</li>
      </ul>

      <h2>Structure BI</h2>
      <p>Modèle en étoile : faits au centre + dimensions autour</p>
    </div>
  );
}
