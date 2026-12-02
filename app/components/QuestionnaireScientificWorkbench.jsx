"use client";

import { useMemo, useState } from "react";

const MODELS = [
  {
    id: "karasek",
    title: "Karasek",
    name: "Demande · Latitude · Soutien",
    domain: "Stress au travail",
    axes: [
      { id: "demand", label: "Demande psychologique", direct: true },
      { id: "latitude", label: "Latitude décisionnelle", direct: false },
      { id: "support", label: "Soutien social", direct: false },
    ],
    items: [
      "Je dois travailler très vite",
      "Je reçois parfois des demandes contradictoires",
      "Je peux choisir la meilleure façon d’organiser ma tâche",
      "Je reçois une aide suffisante de mes collègues",
      "Je reçois un soutien suffisant du responsable",
    ],
    interpretation:
      "Le risque est élevé lorsque la demande psychologique est forte, tandis que l’autonomie et le soutien social sont faibles.",
  },
  {
    id: "siegrist",
    title: "Siegrist",
    name: "Effort · Récompense",
    domain: "Reconnaissance et justice organisationnelle",
    axes: [
      { id: "effort", label: "Effort fourni", direct: true },
      { id: "reward", label: "Récompense / reconnaissance", direct: false },
      { id: "justice", label: "Justice perçue", direct: false },
    ],
    items: [
      "La pression de qualité augmente ma tension",
      "Je me sens reconnu(e) pour la qualité de mon travail",
      "Je suis satisfait(e) des outils et équipements disponibles",
      "Mon travail a du sens pour moi",
      "Je me sens motivé(e) à contribuer à l’amélioration",
    ],
    interpretation:
      "Le risque augmente lorsque les efforts sont élevés et que la reconnaissance, la récompense ou la justice sont faibles.",
  },
  {
    id: "maslach",
    title: "Maslach",
    name: "Épuisement · Distance · Efficacité",
    domain: "Burnout",
    axes: [
      { id: "exhaustion", label: "Épuisement émotionnel", direct: true },
      { id: "distance", label: "Distance / détachement", direct: true },
      { id: "efficacy", label: "Efficacité perçue", direct: false },
    ],
    items: [
      "Je me sens émotionnellement vidé(e) par mon travail",
      "Je me sens physiquement épuisé(e) en fin de journée",
      "Je me sens fatigué(e) dès le début de journée",
      "Je me sens parfois détaché(e) ou démotivé(e)",
      "La précision diminue en fin de poste",
    ],
    interpretation:
      "Le burnout devient préoccupant lorsque l’épuisement et la distance augmentent alors que le sentiment d’efficacité diminue.",
  },
  {
    id: "nordic",
    title: "Questionnaire Nordique",
    name: "Zone · Durée · Gêne fonctionnelle",
    domain: "Symptômes TMS",
    axes: [
      { id: "pain", label: "Intensité douleur", direct: true },
      { id: "duration", label: "Durée / fréquence", direct: true },
      { id: "function", label: "Gêne fonctionnelle", direct: true },
    ],
    items: [
      "Douleurs cervicales au cours des 7 derniers jours",
      "Douleurs épaules au cours des 7 derniers jours",
      "Douleurs poignets, mains ou doigts",
      "Fourmillements ou perte de force dans la main",
      "Douleurs lombaires au cours des 7 derniers jours",
    ],
    interpretation:
      "La criticité augmente lorsque la douleur est récente, fréquente et associée à une gêne fonctionnelle.",
  },
  {
    id: "rula_reba",
    title: "RULA / REBA",
    name: "Posture · Force · Répétition",
    domain: "Exposition biomécanique",
    axes: [
      { id: "posture", label: "Posture contrainte", direct: true },
      { id: "force", label: "Force / manutention", direct: true },
      { id: "repetition", label: "Répétitivité / durée", direct: true },
    ],
    items: [
      "Tronc souvent penché vers l’avant",
      "Cou souvent fléchi ou tourné",
      "Épaules souvent élevées",
      "Poignets pliés, déviés ou en torsion",
      "Gestes répétitifs avec mains ou doigts",
    ],
    interpretation:
      "La charge biomécanique est élevée lorsque posture contrainte, force et répétitivité se combinent.",
  },
  {
    id: "prescrit_reel",
    title: "Prescrit / Réel",
    name: "Fiche · Activité réelle · Écart",
    domain: "Analyse ergonomique de l’activité",
    axes: [
      { id: "prescribed", label: "Réalisme du prescrit", direct: false },
      { id: "real", label: "Contraintes du réel", direct: true },
      { id: "gap", label: "Décalage observé", direct: true },
    ],
    items: [
      "Le travail réel correspond à la fiche d’opération",
      "Les temps prescrits sont réalistes",
      "Ajustements non prévus fréquents",
      "Dimensions variables modifiant la méthode",
      "Cadence réelle supérieure à la cadence prescrite",
    ],
    interpretation:
      "Le risque organisationnel augmente lorsque le prescrit ne couvre pas les contraintes réelles de l’activité.",
  },
];

const SCALE = [
  ["0", "Non évalué", "Aucune preuve suffisante"],
  ["1", "Très faible", "Exposition rare"],
  ["2", "Faible", "Exposition présente mais maîtrisée"],
  ["3", "Modéré", "Action de prévention nécessaire"],
  ["4", "Élevé", "Action corrective prioritaire"],
  ["5", "Critique", "Intervention rapide nécessaire"],
];

function clamp(n) {
  return Math.max(0, Math.min(5, Number(n || 0)));
}

function riskLevel(score) {
  if (score >= 4.5) return "Critique";
  if (score >= 3.5) return "Élevé";
  if (score >= 2.5) return "Modéré";
  if (score >= 1.5) return "Faible";
  if (score > 0) return "Très faible";
  return "Non évalué";
}

function computeScore(model, values) {
  const scores = model.axes.map((axis) => {
    const raw = clamp(values[axis.id]);
    return axis.direct ? raw : 5 - raw;
  });

  const score = scores.reduce((a, b) => a + b, 0) / Math.max(1, scores.length);
  return Number(score.toFixed(2));
}

export default function QuestionnaireScientificWorkbench() {
  const [modelId, setModelId] = useState("karasek");
  const [values, setValues] = useState({
    demand: 4,
    latitude: 2,
    support: 2,
    effort: 4,
    reward: 2,
    justice: 2,
    exhaustion: 3,
    distance: 2,
    efficacy: 3,
    pain: 3,
    duration: 3,
    function: 2,
    posture: 4,
    force: 3,
    repetition: 4,
    prescribed: 2,
    real: 4,
    gap: 4,
  });

  const model = MODELS.find((m) => m.id === modelId) || MODELS[0];

  const score = useMemo(() => computeScore(model, values), [model, values]);
  const level = riskLevel(score);

  const evidenceCompleteness = useMemo(() => {
    const answered = model.axes.filter((axis) => Number(values[axis.id]) > 0).length;
    return Math.round((answered / model.axes.length) * 100);
  }, [model, values]);

  return (
    <section className="qsw">
      <style>{`
        .qsw {
          color: #172033;
          display: grid;
          gap: 18px;
          font-family: Inter, system-ui, sans-serif;
        }

        .qsw-shell {
          overflow: hidden;
          border-radius: 30px;
          border: 1px solid rgba(23,32,51,.12);
          background:
            radial-gradient(circle at top left, rgba(205,222,255,.70), transparent 34%),
            linear-gradient(135deg, #f8f5ec 0%, #f3efe4 48%, #fbfaf6 100%);
          box-shadow: 0 28px 90px rgba(23,32,51,.14);
        }

        .qsw-header {
          padding: 24px;
          border-bottom: 1px solid rgba(23,32,51,.10);
        }

        .qsw-kicker {
          font-size: 11px;
          font-weight: 900;
          color: #667085;
          letter-spacing: .14em;
          text-transform: uppercase;
        }

        .qsw-title {
          margin: 8px 0;
          font-size: clamp(28px, 4vw, 50px);
          line-height: .98;
          letter-spacing: -.055em;
          color: #111827;
        }

        .qsw-lead {
          max-width: 1050px;
          margin: 0;
          color: #4b5563;
          line-height: 1.65;
        }

        .qsw-grid {
          display: grid;
          grid-template-columns: 280px minmax(0, 1fr);
          min-height: 760px;
        }

        .qsw-nav {
          padding: 14px;
          border-right: 1px solid rgba(23,32,51,.10);
          background: rgba(255,255,255,.45);
          display: grid;
          gap: 10px;
          align-content: start;
        }

        .qsw-tab {
          text-align: left;
          padding: 13px;
          border-radius: 18px;
          border: 1px solid rgba(23,32,51,.10);
          background: rgba(255,255,255,.70);
          color: #172033;
          cursor: pointer;
        }

        .qsw-tab.active {
          background: #172033;
          color: white;
          box-shadow: 0 16px 38px rgba(23,32,51,.22);
        }

        .qsw-tab b {
          display: block;
          font-size: 13px;
          margin-bottom: 4px;
        }

        .qsw-tab span {
          display: block;
          font-size: 11px;
          opacity: .72;
          line-height: 1.35;
        }

        .qsw-main {
          padding: 20px;
          display: grid;
          gap: 16px;
          align-content: start;
        }

        .qsw-card {
          padding: 18px;
          border-radius: 24px;
          border: 1px solid rgba(23,32,51,.10);
          background: rgba(255,255,255,.72);
          box-shadow: 0 14px 36px rgba(23,32,51,.08);
        }

        .qsw-card h3,
        .qsw-card h4 {
          margin: 0 0 10px;
          color: #111827;
        }

        .qsw-work {
          display: grid;
          grid-template-columns: minmax(0, 1.2fr) minmax(320px, .8fr);
          gap: 16px;
        }

        .qsw-svg {
          width: 100%;
          min-height: 380px;
          display: block;
        }

        .qsw-node {
          fill: #fffaf0;
          stroke: rgba(23,32,51,.55);
          stroke-width: 1.2;
        }

        .qsw-node2 {
          fill: #e7ecf7;
          stroke: rgba(23,32,51,.58);
          stroke-width: 1.3;
        }

        .qsw-nodeRisk {
          fill: #fff2f2;
          stroke: rgba(185,28,28,.58);
          stroke-width: 1.3;
        }

        .qsw-text {
          fill: #111827;
          font-size: 12px;
          font-weight: 800;
        }

        .qsw-small {
          fill: #4b5563;
          font-size: 10px;
          font-weight: 500;
        }

        .qsw-arrow {
          stroke: #1f2937;
          stroke-width: 1.4;
          fill: none;
          marker-end: url(#arrow);
        }

        .qsw-controls {
          display: grid;
          gap: 12px;
        }

        .qsw-slider {
          padding: 12px;
          border-radius: 16px;
          background: rgba(248,245,236,.82);
          border: 1px solid rgba(23,32,51,.08);
        }

        .qsw-slider label {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          font-weight: 800;
          font-size: 13px;
          color: #111827;
          margin-bottom: 8px;
        }

        .qsw-slider input {
          width: 100%;
          accent-color: #172033;
        }

        .qsw-kpis {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
        }

        .qsw-kpi {
          padding: 14px;
          border-radius: 18px;
          background: rgba(255,255,255,.70);
          border: 1px solid rgba(23,32,51,.10);
        }

        .qsw-kpi span {
          display: block;
          font-size: 11px;
          color: #667085;
          margin-bottom: 6px;
        }

        .qsw-kpi strong {
          font-size: 26px;
          color: #111827;
        }

        .qsw-items {
          display: grid;
          gap: 8px;
        }

        .qsw-item {
          display: grid;
          grid-template-columns: 28px 1fr;
          gap: 8px;
          padding: 10px;
          border-radius: 14px;
          background: rgba(248,245,236,.86);
          border: 1px solid rgba(23,32,51,.08);
          color: #374151;
          font-size: 13px;
          line-height: 1.4;
        }

        .qsw-item i {
          width: 22px;
          height: 22px;
          border-radius: 999px;
          background: #172033;
          color: white;
          display: grid;
          place-items: center;
          font-size: 11px;
          font-weight: 900;
          font-style: normal;
        }

        .qsw-scale {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 8px;
        }

        .qsw-scale div {
          min-height: 92px;
          padding: 10px;
          border-radius: 14px;
          background: rgba(255,255,255,.68);
          border: 1px solid rgba(23,32,51,.10);
        }

        .qsw-scale strong {
          font-size: 20px;
          display: block;
        }

        .qsw-scale b {
          display: block;
          font-size: 12px;
          margin: 4px 0;
        }

        .qsw-scale span {
          font-size: 11px;
          color: #4b5563;
          line-height: 1.35;
          display: block;
        }

        @media (max-width: 1100px) {
          .qsw-grid,
          .qsw-work {
            grid-template-columns: 1fr;
          }

          .qsw-nav {
            grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
            border-right: 0;
            border-bottom: 1px solid rgba(23,32,51,.10);
          }

          .qsw-scale,
          .qsw-kpis {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
      `}</style>

      <div className="qsw-shell">
        <header className="qsw-header">
          <div className="qsw-kicker">Module dynamique mesurable</div>
          <h2 className="qsw-title">Questionnaire scientifique actif</h2>
          <p className="qsw-lead">
            Le module relie chaque modèle théorique aux items du questionnaire.
            Les curseurs modifient le niveau de risque en temps réel. La lecture
            produite est directement exploitable pour l’analyse ergonomique :
            score, niveau, complétude des preuves et priorisation.
          </p>
        </header>

        <div className="qsw-grid">
          <aside className="qsw-nav">
            {MODELS.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`qsw-tab ${m.id === model.id ? "active" : ""}`}
                onClick={() => setModelId(m.id)}
              >
                <b>{m.title}</b>
                <span>{m.name}</span>
              </button>
            ))}
          </aside>

          <main className="qsw-main">
            <section className="qsw-card">
              <h3>{model.title} · {model.domain}</h3>
              <p style={{ margin: 0, color: "#4b5563", lineHeight: 1.6 }}>
                {model.interpretation}
              </p>
            </section>

            <section className="qsw-kpis">
              <div className="qsw-kpi">
                <span>Score modèle</span>
                <strong>{score}/5</strong>
              </div>
              <div className="qsw-kpi">
                <span>Niveau</span>
                <strong>{level}</strong>
              </div>
              <div className="qsw-kpi">
                <span>Preuves complétées</span>
                <strong>{evidenceCompleteness}%</strong>
              </div>
            </section>

            <div className="qsw-work">
              <section className="qsw-card">
                <h4>Schéma actif du modèle</h4>
                <ModelDiagram model={model} values={values} score={score} />
              </section>

              <section className="qsw-card qsw-controls">
                <h4>Mesures actives</h4>
                {model.axes.map((axis) => (
                  <div className="qsw-slider" key={axis.id}>
                    <label>
                      <span>{axis.label}</span>
                      <strong>{values[axis.id] ?? 0}/5</strong>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="5"
                      value={values[axis.id] ?? 0}
                      onChange={(e) =>
                        setValues((prev) => ({
                          ...prev,
                          [axis.id]: Number(e.target.value),
                        }))
                      }
                    />
                  </div>
                ))}

                <div style={{ color: "#4b5563", lineHeight: 1.6 }}>
                  <b style={{ color: "#111827" }}>Lecture : </b>
                  {buildReading(model, score, level)}
                </div>
              </section>
            </div>

            <section className="qsw-card">
              <h4>Items du questionnaire associés</h4>
              <div className="qsw-items">
                {model.items.map((item, index) => (
                  <div className="qsw-item" key={item}>
                    <i>{index + 1}</i>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="qsw-card">
              <h4>Échelle d’évaluation</h4>
              <div className="qsw-scale">
                {SCALE.map(([n, label, desc]) => (
                  <div key={n}>
                    <strong>{n}</strong>
                    <b>{label}</b>
                    <span>{desc}</span>
                  </div>
                ))}
              </div>
            </section>
          </main>
        </div>
      </div>
    </section>
  );
}

function buildReading(model, score, level) {
  if (model.id === "karasek") {
    return `Le modèle indique un niveau ${level}. La lecture combine demande psychologique, autonomie et soutien social.`;
  }
  if (model.id === "siegrist") {
    return `Le modèle indique un niveau ${level}. La lecture mesure le déséquilibre entre effort fourni et reconnaissance reçue.`;
  }
  if (model.id === "maslach") {
    return `Le modèle indique un niveau ${level}. La lecture suit l’épuisement, la distance et l’efficacité perçue.`;
  }
  return `Le modèle indique un niveau ${level}. Le score synthétique est ${score}/5 et doit être complété par les preuves terrain.`;
}

function ModelDiagram({ model, values, score }) {
  if (model.id === "karasek") return <KarasekDiagram values={values} score={score} />;
  if (model.id === "siegrist") return <SiegristDiagram values={values} score={score} />;
  if (model.id === "maslach") return <BurnoutDiagram values={values} score={score} />;
  return <GenericDiagram model={model} values={values} score={score} />;
}

function BaseDefs() {
  return (
    <defs>
      <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
        <path d="M0,0 L0,6 L9,3 z" fill="#1f2937" />
      </marker>
    </defs>
  );
}

function KarasekDiagram({ values, score }) {
  return (
    <svg className="qsw-svg" viewBox="0 0 760 430">
      <BaseDefs />
      <rect x="292" y="162" width="178" height="74" rx="8" className="qsw-node2" />
      <text x="381" y="192" textAnchor="middle" className="qsw-text">Modèle de</text>
      <text x="381" y="210" textAnchor="middle" className="qsw-text">Karasek</text>

      <rect x="50" y="64" width="178" height="76" rx="8" className="qsw-node" />
      <text x="139" y="91" textAnchor="middle" className="qsw-text">Soutien social</text>
      <text x="139" y="114" textAnchor="middle" className="qsw-small">Score : {values.support}/5</text>

      <rect x="522" y="48" width="188" height="105" rx="8" className="qsw-nodeRisk" />
      <text x="616" y="76" textAnchor="middle" className="qsw-text">Demande psychologique</text>
      <text x="616" y="101" textAnchor="middle" className="qsw-small">Quantité · rapidité · imprévu</text>
      <text x="616" y="122" textAnchor="middle" className="qsw-small">Score : {values.demand}/5</text>

      <rect x="300" y="300" width="174" height="92" rx="8" className="qsw-nodeRisk" />
      <text x="387" y="328" textAnchor="middle" className="qsw-text">Latitude décisionnelle</text>
      <text x="387" y="354" textAnchor="middle" className="qsw-small">Marge de manœuvre</text>
      <text x="387" y="374" textAnchor="middle" className="qsw-small">Score : {values.latitude}/5</text>

      <rect x="560" y="284" width="150" height="74" rx="8" className="qsw-node2" />
      <text x="635" y="312" textAnchor="middle" className="qsw-text">Tension</text>
      <text x="635" y="332" textAnchor="middle" className="qsw-text">{score}/5</text>

      <line x1="228" y1="104" x2="292" y2="182" className="qsw-arrow" />
      <line x1="522" y1="100" x2="470" y2="184" className="qsw-arrow" />
      <line x1="387" y1="300" x2="387" y2="236" className="qsw-arrow" />
      <line x1="470" y1="200" x2="560" y2="318" className="qsw-arrow" />
    </svg>
  );
}

function SiegristDiagram({ values, score }) {
  return (
    <svg className="qsw-svg" viewBox="0 0 760 430">
      <BaseDefs />
      <text x="380" y="45" textAnchor="middle" className="qsw-text">Équilibre Effort / Récompense</text>

      <line x1="190" y1="100" x2="570" y2="100" stroke="#1f2937" strokeWidth="2" />
      <line x1="380" y1="100" x2="380" y2="242" stroke="#1f2937" strokeWidth="3" />
      <circle cx="380" cy="100" r="8" fill="#1f2937" />

      <polygon points="200,110 310,110 255,215" fill="#fff7ed" stroke="#1f2937" />
      <polygon points="450,110 560,110 505,215" fill="#fff7ed" stroke="#1f2937" />

      <text x="255" y="240" textAnchor="middle" className="qsw-text">Effort</text>
      <text x="255" y="260" textAnchor="middle" className="qsw-small">Score : {values.effort}/5</text>

      <text x="505" y="240" textAnchor="middle" className="qsw-text">Récompense</text>
      <text x="505" y="260" textAnchor="middle" className="qsw-small">Score : {values.reward}/5</text>

      <rect x="230" y="328" width="300" height="54" rx="8" className="qsw-nodeRisk" />
      <text x="380" y="350" textAnchor="middle" className="qsw-text">Déséquilibre calculé</text>
      <text x="380" y="368" textAnchor="middle" className="qsw-small">Niveau : {score}/5</text>
    </svg>
  );
}

function BurnoutDiagram({ values, score }) {
  return (
    <svg className="qsw-svg" viewBox="0 0 800 430">
      <BaseDefs />

      <rect x="42" y="155" width="170" height="90" rx="8" className="qsw-node" />
      <text x="127" y="185" textAnchor="middle" className="qsw-text">Inputs</text>
      <text x="127" y="208" textAnchor="middle" className="qsw-small">Contraintes initiales</text>

      <rect x="306" y="58" width="190" height="90" rx="8" className="qsw-nodeRisk" />
      <text x="401" y="88" textAnchor="middle" className="qsw-text">Épuisement</text>
      <text x="401" y="112" textAnchor="middle" className="qsw-small">Score : {values.exhaustion}/5</text>

      <rect x="306" y="282" width="190" height="90" rx="8" className="qsw-nodeRisk" />
      <text x="401" y="312" textAnchor="middle" className="qsw-text">Distance</text>
      <text x="401" y="336" textAnchor="middle" className="qsw-small">Score : {values.distance}/5</text>

      <rect x="580" y="155" width="170" height="90" rx="8" className="qsw-node2" />
      <text x="665" y="185" textAnchor="middle" className="qsw-text">Efficacité</text>
      <text x="665" y="208" textAnchor="middle" className="qsw-small">Score : {values.efficacy}/5</text>

      <rect x="650" y="305" width="120" height="48" rx="8" className="qsw-nodeRisk" />
      <text x="710" y="334" textAnchor="middle" className="qsw-text">Burnout {score}/5</text>

      <line x1="212" y1="185" x2="306" y2="103" className="qsw-arrow" />
      <line x1="212" y1="215" x2="306" y2="327" className="qsw-arrow" />
      <line x1="496" y1="103" x2="580" y2="185" className="qsw-arrow" />
      <line x1="496" y1="327" x2="580" y2="215" className="qsw-arrow" />
      <line x1="665" y1="245" x2="710" y2="305" className="qsw-arrow" />
    </svg>
  );
}

function GenericDiagram({ model, values, score }) {
  const [a, b, c] = model.axes;

  return (
    <svg className="qsw-svg" viewBox="0 0 760 430">
      <BaseDefs />

      <rect x="55" y="165" width="160" height="82" rx="8" className="qsw-node" />
      <text x="135" y="195" textAnchor="middle" className="qsw-text">{a.label}</text>
      <text x="135" y="218" textAnchor="middle" className="qsw-small">Score : {values[a.id]}/5</text>

      <rect x="300" y="165" width="160" height="82" rx="8" className="qsw-node2" />
      <text x="380" y="195" textAnchor="middle" className="qsw-text">{b.label}</text>
      <text x="380" y="218" textAnchor="middle" className="qsw-small">Score : {values[b.id]}/5</text>

      <rect x="545" y="165" width="160" height="82" rx="8" className="qsw-nodeRisk" />
      <text x="625" y="195" textAnchor="middle" className="qsw-text">{c.label}</text>
      <text x="625" y="218" textAnchor="middle" className="qsw-small">Score : {values[c.id]}/5</text>

      <line x1="215" y1="206" x2="300" y2="206" className="qsw-arrow" />
      <line x1="460" y1="206" x2="545" y2="206" className="qsw-arrow" />

      <rect x="250" y="315" width="260" height="58" rx="8" className="qsw-node2" />
      <text x="380" y="340" textAnchor="middle" className="qsw-text">Score modèle : {score}/5</text>
      <line x1="380" y1="247" x2="380" y2="315" className="qsw-arrow" />
    </svg>
  );
}
