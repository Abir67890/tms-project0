"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React, { useMemo, useState } from "react";

const SCENARIOS = {
  coupe: {
    label: "Coupe textile",
    risk: 88,
    gap: 34,
    fatigue: 79,
    quality: 64,
    roi: 76,
    mainRisk: "Dos · Épaules · Poignets",
    cause: "Manipulation de grandes pièces textiles, flexions répétées et ajustements dimensionnels.",
  },
  repassage: {
    label: "Repassage",
    risk: 81,
    gap: 26,
    fatigue: 72,
    quality: 59,
    roi: 68,
    mainRisk: "Épaules · Nuque · Lombaires",
    cause: "Station debout prolongée, gestes répétitifs des membres supérieurs et chaleur ambiante.",
  },
  assemblage: {
    label: "Assemblage / piquage",
    risk: 74,
    gap: 21,
    fatigue: 67,
    quality: 71,
    roi: 61,
    mainRisk: "Poignets · Doigts · Nuque",
    cause: "Travail précis, posture assise prolongée, contraintes visuelles et micro-gestes répétés.",
  },
};

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(value) || 0));
}

function riskColor(value) {
  const v = clamp(value);
  if (v >= 75) return "#ef4444";
  if (v >= 50) return "#f59e0b";
  return "#84cc16";
}

function KpiCard({ label, value, suffix = "", note, hot }) {
  return (
    <div className={hot ? "sri-kpi hot" : "sri-kpi"}>
      <span>{label}</span>
      <strong>{value}{suffix}</strong>
      <small>{note}</small>
    </div>
  );
}

function Meter({ label, value }) {
  const v = clamp(value);
  return (
    <div className="sri-meter">
      <div className="sri-meter-head">
        <span>{label}</span>
        <b>{v}/100</b>
      </div>
      <div className="sri-track">
        <div className="sri-fill" style={{ width: `${v}%`, background: riskColor(v) }} />
      </div>
    </div>
  );
}

function TmsSystemicModel() {
  const nodes = [
    ["Management", 90, 120, "#dbeafe"],
    ["Organisation", 230, 70, "#dbeafe"],
    ["Méthodes", 380, 105, "#ecfccb"],
    ["Outils", 540, 75, "#ecfccb"],
    ["Matière textile", 675, 125, "#fef3c7"],
    ["Ambiance physique", 110, 390, "#fef3c7"],
    ["Cadence", 270, 430, "#fee2e2"],
    ["Compétences", 430, 405, "#e0e7ff"],
    ["Fatigue", 575, 430, "#fee2e2"],
    ["Qualité attendue", 710, 385, "#fef3c7"],
  ];

  return (
    <svg className="sri-svg" viewBox="0 0 900 560" role="img" aria-label="Modèle systémique TMS">
      <rect width="900" height="560" rx="30" fill="#f8fafc" />
      <text x="260" y="44" fontSize="24" fontWeight="900" fill="#111827">
        Modèle systémique des TMS en textile sur-mesure
      </text>

      <ellipse cx="450" cy="290" rx="370" ry="215" fill="#eef2ff" stroke="#111827" strokeWidth="2" />
      <ellipse cx="305" cy="292" rx="145" ry="92" fill="#ffffff" stroke="#334155" strokeWidth="2" />
      <ellipse cx="600" cy="292" rx="145" ry="92" fill="#ffffff" stroke="#334155" strokeWidth="2" />
      <circle cx="450" cy="292" r="62" fill="#fee2e2" stroke="#991b1b" strokeWidth="3" />

      <text x="250" y="278" fontSize="17" fontWeight="800">Facteurs</text>
      <text x="228" y="304" fontSize="17" fontWeight="800">psychosociaux</text>
      <text x="558" y="278" fontSize="17" fontWeight="800">Facteurs</text>
      <text x="532" y="304" fontSize="17" fontWeight="800">biomécaniques</text>
      <text x="428" y="300" fontSize="25" fontWeight="900" fill="#7f1d1d">TMS</text>

      {nodes.map(([label, x, y, color]) => (
        <g key={label}>
          <path
            d={`M${x + 65} ${y + 22} C ${x + 125} ${y + 60}, 400 260, 450 292`}
            fill="none"
            stroke="#94a3b8"
            strokeWidth="2"
            strokeDasharray="6 8"
          />
          <rect x={x} y={y} width="136" height="44" rx="18" fill={color} stroke="#475569" strokeWidth="1.5" />
          <text x={x + 12} y={y + 27} fontSize="12.5" fontWeight="800" fill="#111827">{label}</text>
        </g>
      ))}

      <rect x="245" y="492" width="410" height="38" rx="18" fill="#111827" />
      <text x="274" y="516" fontSize="14" fontWeight="900" fill="#ffffff">
        Risque élevé quand exigences augmentent et marges de manœuvre diminuent
      </text>
    </svg>
  );
}

function ActivityRegulationModel() {
  return (
    <svg className="sri-svg" viewBox="0 0 900 520" role="img" aria-label="Activité réelle et régulation">
      <rect width="900" height="520" rx="30" fill="#f8fafc" />
      <text x="265" y="45" fontSize="24" fontWeight="900" fill="#111827">
        Activité réelle : régulation entre santé et production
      </text>

      <rect x="270" y="160" width="360" height="170" rx="34" fill="#dbeafe" stroke="#1e3a8a" strokeWidth="3" />
      <circle cx="450" cy="128" r="30" fill="#ffffff" stroke="#1e3a8a" strokeWidth="3" />
      <text x="372" y="220" fontSize="26" fontWeight="900" fill="#111827">Activité réelle</text>
      <text x="330" y="255" fontSize="16" fontWeight="700">Physique · Cognitive · Sociale</text>
      <text x="337" y="282" fontSize="14">Ajustements selon matière, délai, outil, fatigue et qualité</text>

      <rect x="45" y="70" width="255" height="76" rx="24" fill="#ffffff" stroke="#475569" strokeWidth="2" />
      <text x="70" y="101" fontSize="14" fontWeight="900">Conditions offertes</text>
      <text x="70" y="125" fontSize="12">poste · outil · tissu · éclairage · temps</text>

      <rect x="600" y="70" width="255" height="76" rx="24" fill="#ffffff" stroke="#475569" strokeWidth="2" />
      <text x="628" y="101" fontSize="14" fontWeight="900">Exigences attendues</text>
      <text x="628" y="125" fontSize="12">qualité · cadence · précision · délai</text>

      <rect x="110" y="405" width="260" height="76" rx="24" fill="#ffffff" stroke="#16a34a" strokeWidth="2" />
      <text x="138" y="436" fontSize="14" fontWeight="900">Effets santé</text>
      <text x="138" y="460" fontSize="12">douleur · fatigue · récupération · stress</text>

      <rect x="530" y="405" width="260" height="76" rx="24" fill="#ffffff" stroke="#ca8a04" strokeWidth="2" />
      <text x="558" y="436" fontSize="14" fontWeight="900">Effets production</text>
      <text x="558" y="460" fontSize="12">défauts · retouches · temps · conformité</text>

      <path d="M300 108 C360 125 365 155 390 175" stroke="#111827" strokeWidth="4" fill="none" />
      <path d="M600 108 C540 125 535 155 510 175" stroke="#111827" strokeWidth="4" fill="none" />
      <path d="M375 330 C335 368 295 388 240 405" stroke="#111827" strokeWidth="4" fill="none" />
      <path d="M525 330 C570 368 610 388 660 405" stroke="#111827" strokeWidth="4" fill="none" />

      <circle cx="450" cy="375" r="29" fill="#fef3c7" stroke="#92400e" strokeWidth="2" />
      <text x="426" y="381" fontSize="14" fontWeight="900" fill="#78350f">Écart</text>
    </svg>
  );
}

function QualityMethodsBoard() {
  const pareto = [
    ["Retouches / reprises", 82],
    ["Posture contrainte", 74],
    ["Tissu lourd / glissant", 63],
    ["Éclairage / précision", 48],
    ["Outil / préhension", 41],
  ];

  return (
    <div className="sri-method-board">
      <div className="sri-method-card wide">
        <h3>SIPOC ergonomique textile</h3>
        <div className="sri-sipoc">
          {[
            ["S", "Suppliers", "Coupe, stock tissu, méthode"],
            ["I", "Inputs", "Tissu, fiche, dimensions, exigences"],
            ["P", "Process", "Couper · assembler · repasser · contrôler"],
            ["O", "Outputs", "Produit conforme, retouches, défauts"],
            ["C", "Customers", "Client, qualité, production, opérateur"],
          ].map(([letter, title, text]) => (
            <div className="sri-sipoc-cell" key={letter}>
              <b>{letter}</b>
              <strong>{title}</strong>
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="sri-method-card">
        <h3>Pareto ergonomie / qualité</h3>
        {pareto.map(([label, value]) => <Meter key={label} label={label} value={value} />)}
      </div>

      <div className="sri-method-card">
        <h3>Ishikawa 5M</h3>
        <svg className="sri-mini-svg" viewBox="0 0 760 250">
          <line x1="70" y1="125" x2="640" y2="125" stroke="#111827" strokeWidth="4" />
          <polygon points="640,103 710,125 640,147" fill="#111827" />
          <text x="610" y="82" fontSize="16" fontWeight="900">TMS / Défaut</text>

          {[
            ["Matière", 140, 45, -1],
            ["Méthode", 265, 45, -1],
            ["Machine", 390, 45, -1],
            ["Main-d’œuvre", 205, 210, 1],
            ["Milieu", 360, 210, 1],
          ].map(([t, x, y, dir]) => (
            <g key={t}>
              <line x1={x} y1={125} x2={x + 80} y2={y} stroke="#64748b" strokeWidth="3" />
              <rect x={x + 45} y={dir < 0 ? y - 30 : y - 8} width="125" height="34" rx="15" fill="#fff" stroke="#94a3b8" />
              <text x={x + 60} y={dir < 0 ? y - 9 : y + 15} fontSize="13" fontWeight="800">{t}</text>
            </g>
          ))}
        </svg>
      </div>

      <div className="sri-method-card wide">
        <h3>PDCA + DMAIC : boucle de transformation</h3>
        <div className="sri-pipeline">
          {["Plan", "Do", "Check", "Act", "Define", "Measure", "Analyze", "Improve", "Control"].map((x) => (
            <span key={x}>{x}</span>
          ))}
        </div>
        <p className="sri-note">
          Chaque action doit être reliée à un indicateur avant/après : score TMS, temps réel, défauts, retouches,
          fatigue perçue, coût caché et stabilité qualité.
        </p>
      </div>
    </div>
  );
}

function BodyHeatmap({ scenario }) {
  const values = scenario === "coupe"
    ? { neck: 48, shoulder: 82, back: 88, wrist: 76, knee: 42 }
    : scenario === "repassage"
      ? { neck: 66, shoulder: 84, back: 70, wrist: 58, knee: 46 }
      : { neck: 72, shoulder: 61, back: 55, wrist: 83, knee: 35 };

  return (
    <div className="sri-body-wrap">
      <svg className="sri-body" viewBox="0 0 320 430" role="img" aria-label="Cartographie corporelle TMS">
        <rect width="320" height="430" rx="26" fill="#f8fafc" />
        <circle cx="160" cy="62" r="34" fill="#e5e7eb" stroke="#111827" />
        <rect x="118" y="105" width="84" height="135" rx="38" fill={riskColor(values.back)} opacity="0.75" stroke="#111827" />
        <rect x="72" y="112" width="55" height="145" rx="24" fill={riskColor(values.shoulder)} opacity="0.65" stroke="#111827" />
        <rect x="193" y="112" width="55" height="145" rx="24" fill={riskColor(values.shoulder)} opacity="0.65" stroke="#111827" />
        <rect x="80" y="245" width="50" height="45" rx="18" fill={riskColor(values.wrist)} opacity="0.7" stroke="#111827" />
        <rect x="190" y="245" width="50" height="45" rx="18" fill={riskColor(values.wrist)} opacity="0.7" stroke="#111827" />
        <rect x="122" y="245" width="46" height="125" rx="20" fill={riskColor(values.knee)} opacity="0.55" stroke="#111827" />
        <rect x="172" y="245" width="46" height="125" rx="20" fill={riskColor(values.knee)} opacity="0.55" stroke="#111827" />
        <rect x="132" y="92" width="56" height="28" rx="14" fill={riskColor(values.neck)} opacity="0.7" stroke="#111827" />

        <text x="26" y="402" fontSize="12" fontWeight="800" fill="#111827">Heatmap segmentaire : couleur = niveau de risque</text>
      </svg>

      <div className="sri-body-legend">
        <Meter label="Nuque" value={values.neck} />
        <Meter label="Épaules" value={values.shoulder} />
        <Meter label="Dos" value={values.back} />
        <Meter label="Poignets" value={values.wrist} />
        <Meter label="Genoux" value={values.knee} />
      </div>
    </div>
  );
}

function ActionMatrix({ data }) {
  const rows = [
    ["Très urgent", "Retouches + posture critique", "Adapter hauteur, outils, flux matière", "0-30 jours"],
    ["Urgent", "Écart prescrit/réel supérieur à 20%", "Revoir fiche opération et sous-tâches cachées", "30-60 jours"],
    ["Important", "Fatigue drift fin de poste", "Micro-pauses, rotation, alternance charge fine/lourde", "60-90 jours"],
    ["Suivi", "Qualité instable", "QRQC ergonomique + indicateurs avant/après", "Mensuel"],
  ];

  return (
    <table>
      <thead>
        <tr>
          <th>Priorité</th>
          <th>Déclencheur</th>
          <th>Action recommandée</th>
          <th>Horizon</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([a, b, c, d]) => (
          <tr key={a}>
            <td><b>{a}</b></td>
            <td>{b}</td>
            <td>{c}</td>
            <td>{d}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function ScientificReportIntelligenceSBM() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [scenario, setScenario] = useState("coupe");
  const data = useMemo(() => SCENARIOS[scenario] || SCENARIOS.coupe, [scenario]);

  const composite = Math.round((data.risk * 0.45) + (data.fatigue * 0.25) + (data.gap * 0.2) + ((100 - data.quality) * 0.1));

  return (
    <>
      <section className="page sri-page">
        <p className="kicker">Scientific Report Intelligence · SBM Tunisie</p>
        <h2>Diagnostic TMS augmenté : activité réelle, qualité, prescrit/réel et ROI prévention</h2>

        <p>
          Ce module enrichit le rapport avec une lecture systémique : les TMS sont analysés comme le résultat
          d’une interaction entre gestes, cadences, variabilité textile, contraintes de qualité, marges de manœuvre,
          environnement physique et régulations opératoires.
        </p>

        <div className="sri-selector">
          {Object.entries(SCENARIOS).map(([id, item]) => (
            <button key={id} type="button" onClick={() => setScenario(id)} className={scenario === id ? "active" : ""}>
              {item.label}
            </button>
          ))}
        </div>

        <div className="sri-kpi-grid">
          <KpiCard hot label="Poste actif" value={data.label} note={data.cause} />
          <KpiCard label="Risque TMS" value={data.risk} suffix="/100" note={data.mainRisk} />
          <KpiCard label="Écart prescrit/réel" value={`+${data.gap}`} suffix="%" note="Sous-tâches cachées et régulations" />
          <KpiCard label="Fatigue drift" value={data.fatigue} suffix="/100" note="Dérive probable fin de poste" />
          <KpiCard label="Qualité stable" value={data.quality} suffix="/100" note="Retouches, reprises, défauts" />
          <KpiCard label="ROI prévention" value={data.roi} suffix="%" note="Potentiel de gain estimé" />
          <KpiCard label="Composite critique" value={composite} suffix="/100" note="Synthèse ergonomie + qualité" />
          <KpiCard label="Décision" value={composite >= 75 ? "Agir" : "Surveiller"} note="Priorisation du plan d’action" />
        </div>

        <div className="sri-split">
          <div>
            <h3>Cartographie corporelle active</h3>
            <BodyHeatmap scenario={scenario} />
          </div>
          <div>
            <h3>Indicateurs analytiques</h3>
            <Meter label="Risque biomécanique" value={data.risk} />
            <Meter label="Fatigue et vigilance" value={data.fatigue} />
            <Meter label="Écart prescrit/réel" value={data.gap * 2} />
            <Meter label="Instabilité qualité" value={100 - data.quality} />
            <Meter label="Potentiel ROI prévention" value={data.roi} />

            <div className="sri-diagnosis">
              <h4>Diagnostic actif</h4>
              <p>
                Le poste <b>{data.label}</b> présente un risque dominant sur <b>{data.mainRisk}</b>.
                La cause principale probable est : {data.cause}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="page sri-page">
        <p className="kicker">Fondement scientifique · Modèle systémique TMS</p>
        <h2>Modèle global : facteurs biomécaniques, psychosociaux et organisationnels</h2>
        <TmsSystemicModel />

        <div className="grid2">
          <div className="box">
            <h3>Analyse scientifique</h3>
            <ul>
              <li>Les contraintes biomécaniques expliquent les surcharges locales : dos, épaules, poignets.</li>
              <li>Les facteurs organisationnels expliquent répétitivité, reprises, retouches et pression temporelle.</li>
              <li>Les facteurs psychosociaux influencent fatigue, vigilance, douleur ressentie et récupération.</li>
            </ul>
          </div>
          <div className="box">
            <h3>Axes d’amélioration critiques</h3>
            <ul>
              <li>Augmenter les marges de manœuvre opérateur.</li>
              <li>Réduire les contraintes gestuelles répétées.</li>
              <li>Transformer l’organisation, pas seulement corriger la posture.</li>
              <li>Relier qualité, TMS, temps réel et ROI prévention.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="page sri-page">
        <p className="kicker">Activité réelle · Régulation</p>
        <h2>Modèle personne · activité · régulation · santé · production</h2>
        <ActivityRegulationModel />

        <table>
          <thead>
            <tr>
              <th>Élément observé</th>
              <th>Signification ergonomique</th>
              <th>Indicateur mesurable</th>
              <th>Action cockpit</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Micro-ajustements</td>
              <td>La tâche réelle dépasse la fiche prescrite.</td>
              <td>Nombre / cycle</td>
              <td>Timeline prescrit-réel.</td>
            </tr>
            <tr>
              <td>Retouches</td>
              <td>Signal de fatigue, imprécision ou contrainte matière.</td>
              <td>Retouches / poste</td>
              <td>QRQC ergonomique.</td>
            </tr>
            <tr>
              <td>Postures prolongées</td>
              <td>Risque lombaire, épaule, poignet ou nuque.</td>
              <td>Angle × durée</td>
              <td>Heatmap segmentaire.</td>
            </tr>
            <tr>
              <td>Ralentissement fin de poste</td>
              <td>Fatigue drift probable.</td>
              <td>Cycle H1 vs H7</td>
              <td>Courbe fatigue longitudinale.</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="page sri-page">
        <p className="kicker">Qualité · Amélioration continue</p>
        <h2>SIPOC · Ishikawa 5M · Pareto · PDCA · DMAIC</h2>
        <QualityMethodsBoard />
      </section>

      <section className="page sri-page">
        <p className="kicker">Plan d’action intelligent</p>
        <h2>Matrice de décision ergonomique : gravité, fréquence, qualité et coût caché</h2>

        <ActionMatrix data={data} />

        <div className="grid2">
          <div className="box">
            <h3>Actions techniques</h3>
            <ul>
              <li>Réglage hauteur table / assise / zone de prise.</li>
              <li>Réduction des amplitudes extrêmes épaule-poignet.</li>
              <li>Aides à la manipulation des grandes pièces textiles.</li>
              <li>Éclairage local renforcé pour tâches de précision.</li>
            </ul>
          </div>
          <div className="box">
            <h3>Actions organisationnelles</h3>
            <ul>
              <li>Rotation entre tâches fines et tâches lourdes.</li>
              <li>Micro-pauses ciblées selon fatigue drift.</li>
              <li>Fiche opération enrichie avec sous-tâches cachées.</li>
              <li>Suivi mensuel ROI prévention : défauts, retouches, temps perdu.</li>
            </ul>
          </div>
        </div>
      </section>

      <style>{`
        .sri-page {
          position: relative;
        }

        .sri-selector {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin: 14px 0 18px;
        }

        .sri-selector button {
          border: 1px solid #cbd5e1;
          border-radius: 999px;
          background: #fff;
          padding: 9px 14px;
          font-weight: 800;
          cursor: pointer;
        }

        .sri-selector button.active {
          background: #111827;
          color: #fff;
          border-color: #111827;
        }

        .sri-kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
          margin: 18px 0;
        }

        .sri-kpi {
          border: 1px solid #d1d5db;
          border-radius: 18px;
          padding: 14px;
          background: #fff;
          box-shadow: 0 10px 24px rgba(15, 23, 42, .08);
          min-height: 110px;
        }

        .sri-kpi.hot {
          background: linear-gradient(135deg, #111827, #374151);
          color: white;
        }

        .sri-kpi span {
          display: block;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: .08em;
          opacity: .72;
        }

        .sri-kpi strong {
          display: block;
          font-size: 22px;
          margin: 6px 0;
          line-height: 1.1;
        }

        .sri-kpi small {
          display: block;
          font-size: 11px;
          opacity: .78;
          line-height: 1.35;
        }

        .sri-split {
          display: grid;
          grid-template-columns: 1.05fr .95fr;
          gap: 18px;
          margin-top: 20px;
        }

        .sri-body-wrap {
          display: grid;
          grid-template-columns: 320px 1fr;
          gap: 16px;
          align-items: center;
        }

        .sri-body {
          width: 100%;
          height: auto;
          border: 1px solid #e5e7eb;
          border-radius: 24px;
          background: #fff;
        }

        .sri-body-legend {
          display: grid;
          gap: 10px;
        }

        .sri-diagnosis {
          border: 1px solid #d1d5db;
          border-radius: 18px;
          padding: 14px;
          margin-top: 16px;
          background: #f8fafc;
        }

        .sri-svg {
          width: 100%;
          height: auto;
          display: block;
          margin: 18px 0;
          border: 1px solid #e5e7eb;
          border-radius: 24px;
          box-shadow: 0 14px 35px rgba(15, 23, 42, .08);
          background: #fff;
        }

        .sri-method-board {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin: 18px 0;
        }

        .sri-method-card {
          border: 1px solid #d1d5db;
          border-radius: 22px;
          padding: 16px;
          background: #fff;
          box-shadow: 0 14px 30px rgba(15, 23, 42, .08);
        }

        .sri-method-card.wide {
          grid-column: 1 / -1;
        }

        .sri-sipoc {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 8px;
        }

        .sri-sipoc-cell {
          border: 1px solid #cbd5e1;
          border-radius: 16px;
          padding: 12px;
          background: #f8fafc;
          min-height: 96px;
        }

        .sri-sipoc-cell b {
          display: inline-grid;
          place-items: center;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: #111827;
          color: white;
          margin-bottom: 8px;
        }

        .sri-sipoc-cell strong {
          display: block;
          font-size: 12px;
          color: #111827;
          margin-bottom: 6px;
        }

        .sri-sipoc-cell span {
          display: block;
          font-size: 11px;
          color: #475569;
          line-height: 1.35;
        }

        .sri-mini-svg {
          width: 100%;
          height: auto;
          display: block;
        }

        .sri-meter {
          margin: 11px 0;
        }

        .sri-meter-head {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          font-size: 12px;
          font-weight: 800;
          margin-bottom: 6px;
        }

        .sri-track {
          height: 12px;
          background: #e5e7eb;
          border-radius: 999px;
          overflow: hidden;
        }

        .sri-fill {
          height: 100%;
          border-radius: 999px;
        }

        .sri-pipeline {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .sri-pipeline span {
          padding: 9px 12px;
          border-radius: 999px;
          background: #f8fafc;
          border: 1px solid #cbd5e1;
          font-size: 12px;
          font-weight: 900;
        }

        .sri-note {
          margin-top: 14px;
          color: #475569;
          font-size: 13px;
          line-height: 1.5;
        }

        @media print {
          .sri-selector {
            display: none;
          }

          .sri-page {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }

        @media (max-width: 900px) {
          .sri-kpi-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .sri-split,
          .sri-body-wrap,
          .sri-method-board {
            grid-template-columns: 1fr;
          }

          .sri-sipoc {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}

