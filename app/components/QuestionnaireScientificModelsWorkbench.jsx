"use client";

import { useMemo, useState } from "react";

const MODELS = [
  {
    id: "karasek",
    title: "Modèle de Karasek",
    subtitle: "Demande psychologique · Latitude décisionnelle · Soutien social",
    family: "Stress au travail",
    principle:
      "Le risque de tension psychologique augmente lorsque la demande psychologique est élevée, que la latitude décisionnelle est faible et que le soutien social est insuffisant.",
    diagnostic:
      "Situation critique : demande élevée + faible autonomie + faible soutien. Cette configuration correspond à une situation de job strain.",
    questionnaireLink:
      "Ce modèle structure les items de stress, autonomie, soutien social, rythme, exigences contradictoires, charge mentale et organisation.",
    axes: [
      {
        key: "demand",
        label: "Demande psychologique",
        examples: [
          "Quantité de travail",
          "Travail très rapide",
          "Contraintes de temps",
          "Interruptions",
          "Imprévisibilité",
        ],
      },
      {
        key: "latitude",
        label: "Latitude décisionnelle",
        examples: [
          "Marge de manœuvre",
          "Choix de la méthode",
          "Utilisation des compétences",
          "Développement des compétences",
        ],
      },
      {
        key: "support",
        label: "Soutien social",
        examples: [
          "Soutien du responsable",
          "Soutien des collègues",
          "Clarté des consignes",
          "Aide en cas de difficulté",
        ],
      },
    ],
    items: [
      "Je dois travailler très vite",
      "Je reçois parfois des demandes contradictoires",
      "Je peux choisir la meilleure façon d’organiser ma tâche",
      "Je reçois une aide suffisante de mes collègues",
      "Je reçois un soutien suffisant de mon responsable",
    ],
    scaleExplanation:
      "Les items de demande sont lus en risque direct. Les items d’autonomie et de soutien sont inversés : plus l’autonomie ou le soutien est élevé, plus le risque diminue.",
  },
  {
    id: "siegrist",
    title: "Modèle de Siegrist",
    subtitle: "Équilibre Effort · Récompense",
    family: "Reconnaissance et justice organisationnelle",
    principle:
      "Le risque psychosocial augmente lorsque les efforts fournis sont élevés mais que les récompenses reçues sont faibles : reconnaissance, sécurité, estime, progression ou justice.",
    diagnostic:
      "Situation critique : effort élevé + récompense faible. Le déséquilibre produit une tension durable et peut alimenter stress, démotivation et fatigue.",
    questionnaireLink:
      "Ce modèle structure les items de satisfaction, reconnaissance, engagement, pression de qualité, sentiment d’injustice et rapport effort/récompense.",
    axes: [
      {
        key: "effort",
        label: "Efforts extrinsèques et intrinsèques",
        examples: [
          "Charge physique",
          "Charge mentale",
          "Pression temporelle",
          "Responsabilité qualité",
          "Surinvestissement",
        ],
      },
      {
        key: "reward",
        label: "Récompenses",
        examples: [
          "Reconnaissance",
          "Respect",
          "Sécurité",
          "Estime des collègues",
          "Stabilité professionnelle",
        ],
      },
      {
        key: "imbalance",
        label: "Déséquilibre",
        examples: [
          "Effort non reconnu",
          "Frustration",
          "Tension chronique",
          "Perte d’engagement",
        ],
      },
    ],
    items: [
      "Je me sens reconnu(e) pour la qualité de mon travail",
      "Je suis satisfait(e) des outils et équipements disponibles",
      "La pression de qualité augmente ma tension pendant le travail",
      "Mon travail a du sens pour moi",
      "Je me sens motivé(e) à contribuer à l’amélioration du travail",
    ],
    scaleExplanation:
      "Les items d’effort sont lus en risque direct. Les items de récompense, reconnaissance et satisfaction sont inversés : une récompense élevée réduit le risque.",
  },
  {
    id: "burnout",
    title: "Modèle transactionnel du Burnout",
    subtitle: "Inputs · Stresseurs · Réponses · Outputs · Burnout",
    family: "Épuisement professionnel",
    principle:
      "Le burnout résulte d’un processus : des contraintes d’entrée créent des stresseurs personnels et professionnels, qui produisent des réponses de stress puis des effets de sortie menant à l’épuisement.",
    diagnostic:
      "Situation critique : contraintes durables + récupération insuffisante + épuisement émotionnel + détachement + baisse du sentiment d’efficacité.",
    questionnaireLink:
      "Ce modèle structure les items de fatigue, épuisement émotionnel, fatigue physique, démotivation, récupération insuffisante, perte de précision et posture dégradée.",
    axes: [
      {
        key: "inputs",
        label: "Inputs",
        examples: [
          "Contraintes organisationnelles",
          "Environnement physique",
          "Charge élevée",
          "Faible contrôle",
        ],
      },
      {
        key: "stressors",
        label: "Stresseurs",
        examples: [
          "Stresseurs personnels",
          "Stresseurs professionnels",
          "Conflits de rôle",
          "Manque de récupération",
        ],
      },
      {
        key: "outputs",
        label: "Outputs / Burnout",
        examples: [
          "Épuisement",
          "Détachement",
          "Baisse d’efficacité",
          "Fatigue durable",
        ],
      },
    ],
    items: [
      "Je me sens émotionnellement vidé(e) par mon travail",
      "Je me sens physiquement épuisé(e) en fin de journée",
      "Je me sens fatigué(e) dès le début de la journée de travail",
      "La posture se dégrade en fin de poste",
      "La précision diminue en fin de poste",
    ],
    scaleExplanation:
      "Les items de burnout sont lus en risque direct. Plus la fréquence ou l’intensité est élevée, plus le niveau d’alerte est important.",
  },
  {
    id: "nordic",
    title: "Questionnaire Nordique",
    subtitle: "Localisation des symptômes TMS par zone corporelle",
    family: "Symptômes musculo-squelettiques",
    principle:
      "Le questionnaire nordique repère les douleurs par région corporelle afin de localiser les segments exposés et de relier symptômes, gestes et conditions de travail.",
    diagnostic:
      "Situation critique : douleur récente + gêne fonctionnelle + exposition répétée ou prolongée au poste.",
    questionnaireLink:
      "Ce modèle structure les items de douleurs cervicales, épaules, coudes, poignets/mains, lombaires, fourmillements et perte de force.",
    axes: [
      {
        key: "zone",
        label: "Zone corporelle",
        examples: ["Cou", "Épaules", "Coudes", "Poignets / mains", "Lombaires"],
      },
      {
        key: "duration",
        label: "Temporalité",
        examples: ["7 derniers jours", "12 derniers mois", "Fin de poste", "Après effort"],
      },
      {
        key: "functional",
        label: "Gêne fonctionnelle",
        examples: ["Douleur", "Fourmillements", "Perte de force", "Limitation"],
      },
    ],
    items: [
      "Douleurs cervicales au cours des 7 derniers jours",
      "Douleurs aux épaules au cours des 7 derniers jours",
      "Douleurs aux poignets, mains ou doigts",
      "Fourmillements, engourdissements ou perte de force dans la main",
      "Douleurs lombaires au cours des 7 derniers jours",
    ],
    scaleExplanation:
      "L’échelle combine intensité, fréquence et gêne fonctionnelle. Une douleur associée à une limitation ou perte de force augmente la criticité.",
  },
  {
    id: "rula_reba",
    title: "RULA / REBA",
    subtitle: "Évaluation posturale et charge biomécanique",
    family: "Exposition biomécanique",
    principle:
      "RULA et REBA évaluent la charge posturale selon les segments corporels, la force, la répétitivité, la durée et la stabilité de la posture.",
    diagnostic:
      "Situation critique : posture contrainte + répétitivité + force + durée élevée + récupération insuffisante.",
    questionnaireLink:
      "Ce modèle structure les items de tronc penché, cou fléchi, épaules élevées, poignets déviés, gestes répétitifs, manipulation textile et plan de travail inadapté.",
    axes: [
      {
        key: "posture",
        label: "Postures",
        examples: ["Tronc", "Cou", "Épaules", "Bras", "Poignets"],
      },
      {
        key: "load",
        label: "Charge",
        examples: ["Force", "Tissu lourd", "Maintien", "Traction", "Poussée"],
      },
      {
        key: "exposure",
        label: "Exposition",
        examples: ["Répétitivité", "Durée", "Cadence", "Micro-pauses"],
      },
    ],
    items: [
      "Tronc souvent penché vers l’avant pendant le travail",
      "Cou souvent fléchi ou tourné pour contrôler la précision",
      "Épaules souvent élevées ou bras éloignés du corps",
      "Poignets souvent pliés, déviés ou en torsion",
      "Gestes répétitifs avec les mains ou les doigts",
    ],
    scaleExplanation:
      "La cotation augmente lorsque la posture est éloignée de la neutralité, répétée, maintenue longtemps ou combinée avec force et cadence.",
  },
  {
    id: "prescrit_reel",
    title: "Analyse Prescrit / Réel",
    subtitle: "Écart entre fiche d’opération et activité réelle",
    family: "Analyse ergonomique de l’activité",
    principle:
      "L’analyse prescrit/réel compare ce qui est prévu par l’organisation avec ce que l’opérateur fait réellement pour faire face aux contraintes du terrain.",
    diagnostic:
      "Situation critique : écarts fréquents + ajustements non prévus + cadence réelle élevée + micro-pauses insuffisantes.",
    questionnaireLink:
      "Ce modèle structure les items de fiche opération, temps prescrits, cadence réelle, ajustements, dimensions variables, tissu lourd, retouches et micro-pauses.",
    axes: [
      {
        key: "prescribed",
        label: "Travail prescrit",
        examples: ["Fiche opération", "Temps standard", "Méthode prévue", "Cadence prévue"],
      },
      {
        key: "real",
        label: "Travail réel",
        examples: ["Ajustements", "Variabilité textile", "Contraintes terrain", "Retouches"],
      },
      {
        key: "gap",
        label: "Décalage",
        examples: ["Écart de cadence", "Écart de geste", "Écart de pause", "Écart qualité"],
      },
    ],
    items: [
      "Le travail réel correspond à la fiche d’opération prescrite",
      "Les temps prescrits sont réalistes par rapport au travail réel",
      "Ajustements non prévus fréquents pendant l’activité",
      "Les dimensions variables des commandes modifient fortement la méthode",
      "La cadence réelle est supérieure à la cadence prescrite",
    ],
    scaleExplanation:
      "Les items de conformité sont inversés. Les items d’écart, d’ajustement et de cadence réelle élevée augmentent directement le niveau de risque.",
  },
];

const SCALE = [
  {
    value: 0,
    label: "Non évalué",
    explanation: "Aucune réponse ou preuve terrain disponible.",
    action: "Compléter par observation, entretien, vidéo ou mesure.",
  },
  {
    value: 1,
    label: "Très faible",
    explanation: "Exposition rare ou gêne très limitée.",
    action: "Surveillance simple.",
  },
  {
    value: 2,
    label: "Faible",
    explanation: "Exposition présente mais maîtrisée.",
    action: "Prévention légère ou ajustement simple.",
  },
  {
    value: 3,
    label: "Modéré",
    explanation: "Exposition régulière ou inconfort notable.",
    action: "Action de prévention nécessaire.",
  },
  {
    value: 4,
    label: "Élevé",
    explanation: "Risque important ou contrainte fréquente.",
    action: "Action corrective prioritaire.",
  },
  {
    value: 5,
    label: "Critique",
    explanation: "Situation critique ou contrainte très forte.",
    action: "Intervention rapide et suivi rapproché.",
  },
];

export default function QuestionnaireScientificModelsWorkbench() {
  const [activeModelId, setActiveModelId] = useState("karasek");
  const [scores, setScores] = useState({
    demand: 4,
    latitude: 2,
    support: 2,
    effort: 4,
    reward: 2,
    imbalance: 3,
    inputs: 3,
    stressors: 4,
    outputs: 3,
    zone: 3,
    duration: 3,
    functional: 2,
    posture: 4,
    load: 3,
    exposure: 4,
    prescribed: 2,
    real: 4,
    gap: 4,
  });

  const activeModel = MODELS.find((m) => m.id === activeModelId) || MODELS[0];

  const computed = useMemo(() => computeModelReading(activeModel, scores), [activeModel, scores]);

  return (
    <section className="qsw-root">
      <style>{`
        .qsw-root {
          display: grid;
          gap: 18px;
          color: #172033;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }

        .qsw-shell {
          border: 1px solid rgba(23, 32, 51, .12);
          border-radius: 28px;
          background:
            radial-gradient(circle at top left, rgba(205, 222, 255, .92), transparent 34%),
            linear-gradient(135deg, #f8f5ec 0%, #f3efe4 48%, #fbfaf6 100%);
          box-shadow: 0 28px 90px rgba(23, 32, 51, .14);
          overflow: hidden;
        }

        .qsw-header {
          padding: 24px 26px 18px;
          border-bottom: 1px solid rgba(23, 32, 51, .10);
          display: grid;
          gap: 8px;
        }

        .qsw-kicker {
          font-size: 11px;
          font-weight: 900;
          letter-spacing: .13em;
          text-transform: uppercase;
          color: #5d6472;
        }

        .qsw-title {
          margin: 0;
          font-size: clamp(28px, 4vw, 50px);
          letter-spacing: -.055em;
          line-height: .98;
          color: #111827;
        }

        .qsw-lead {
          margin: 0;
          max-width: 980px;
          color: #4b5563;
          line-height: 1.62;
          font-size: 14px;
        }

        .qsw-layout {
          display: grid;
          grid-template-columns: 285px minmax(0, 1fr);
          min-height: 740px;
        }

        .qsw-sidebar {
          border-right: 1px solid rgba(23, 32, 51, .10);
          background: rgba(255,255,255,.38);
          padding: 14px;
          display: grid;
          gap: 10px;
          align-content: start;
        }

        .qsw-model-tab {
          text-align: left;
          border: 1px solid rgba(23, 32, 51, .10);
          background: rgba(255,255,255,.68);
          border-radius: 18px;
          padding: 13px;
          cursor: pointer;
          color: #172033;
          transition: transform .18s ease, box-shadow .18s ease, background .18s ease;
        }

        .qsw-model-tab:hover {
          transform: translateY(-1px);
          box-shadow: 0 14px 30px rgba(23, 32, 51, .10);
        }

        .qsw-model-tab.active {
          background: #172033;
          color: #fff;
          box-shadow: 0 18px 40px rgba(23, 32, 51, .22);
        }

        .qsw-model-tab b {
          display: block;
          font-size: 13px;
          margin-bottom: 4px;
        }

        .qsw-model-tab span {
          display: block;
          font-size: 11px;
          opacity: .72;
          line-height: 1.35;
        }

        .qsw-main {
          padding: 20px;
          display: grid;
          gap: 18px;
          align-content: start;
        }

        .qsw-model-head {
          display: grid;
          gap: 8px;
          padding: 18px;
          border-radius: 24px;
          border: 1px solid rgba(23, 32, 51, .10);
          background: rgba(255,255,255,.58);
        }

        .qsw-family {
          font-size: 11px;
          font-weight: 900;
          letter-spacing: .1em;
          color: #6b7280;
          text-transform: uppercase;
        }

        .qsw-model-head h3 {
          margin: 0;
          font-size: 26px;
          letter-spacing: -.035em;
          color: #111827;
        }

        .qsw-model-head p {
          margin: 0;
          color: #4b5563;
          line-height: 1.55;
        }

        .qsw-workspace {
          display: grid;
          grid-template-columns: minmax(0, 1.2fr) minmax(320px, .8fr);
          gap: 18px;
        }

        .qsw-card {
          border: 1px solid rgba(23, 32, 51, .10);
          background: rgba(255,255,255,.70);
          border-radius: 24px;
          padding: 16px;
          box-shadow: 0 14px 35px rgba(23, 32, 51, .08);
        }

        .qsw-card h4 {
          margin: 0 0 10px;
          color: #111827;
          font-size: 16px;
          letter-spacing: -.02em;
        }

        .qsw-diagram {
          width: 100%;
          min-height: 380px;
          display: block;
        }

        .qsw-node {
          fill: #fffaf0;
          stroke: rgba(23, 32, 51, .55);
          stroke-width: 1.2;
        }

        .qsw-node-main {
          fill: #e7ecf7;
          stroke: rgba(23, 32, 51, .58);
          stroke-width: 1.3;
        }

        .qsw-node-risk {
          fill: #fff2f2;
          stroke: rgba(185, 28, 28, .58);
          stroke-width: 1.3;
        }

        .qsw-text {
          fill: #111827;
          font-size: 12px;
          font-weight: 800;
        }

        .qsw-small {
          fill: #374151;
          font-size: 10px;
          font-weight: 500;
        }

        .qsw-arrow {
          stroke: #1f2937;
          stroke-width: 1.4;
          fill: none;
          marker-end: url(#arrow);
        }

        .qsw-dashed {
          stroke-dasharray: 5 5;
        }

        .qsw-controls {
          display: grid;
          gap: 12px;
        }

        .qsw-slider {
          display: grid;
          gap: 6px;
          padding: 10px;
          border-radius: 16px;
          background: rgba(248, 245, 236, .8);
          border: 1px solid rgba(23, 32, 51, .08);
        }

        .qsw-slider label {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          font-size: 13px;
          font-weight: 800;
          color: #1f2937;
        }

        .qsw-slider input {
          width: 100%;
          accent-color: #172033;
        }

        .qsw-reading {
          display: grid;
          gap: 10px;
        }

        .qsw-badge {
          display: inline-flex;
          width: fit-content;
          padding: 7px 11px;
          border-radius: 999px;
          background: #172033;
          color: #fff;
          font-size: 12px;
          font-weight: 900;
        }

        .qsw-items {
          display: grid;
          gap: 8px;
        }

        .qsw-item {
          display: grid;
          grid-template-columns: 28px 1fr;
          gap: 8px;
          align-items: start;
          padding: 10px;
          border-radius: 15px;
          background: rgba(248, 245, 236, .85);
          border: 1px solid rgba(23, 32, 51, .08);
          font-size: 13px;
          line-height: 1.4;
          color: #374151;
        }

        .qsw-item i {
          width: 22px;
          height: 22px;
          border-radius: 999px;
          display: grid;
          place-items: center;
          background: #172033;
          color: #fff;
          font-style: normal;
          font-size: 11px;
          font-weight: 900;
        }

        .qsw-scale {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 8px;
        }

        .qsw-scale-step {
          border: 1px solid rgba(23, 32, 51, .10);
          border-radius: 16px;
          padding: 10px;
          background: rgba(255,255,255,.62);
          cursor: pointer;
          min-height: 100px;
        }

        .qsw-scale-step.active {
          outline: 2px solid #172033;
          box-shadow: 0 10px 26px rgba(23, 32, 51, .13);
        }

        .qsw-scale-step strong {
          font-size: 20px;
          display: block;
          margin-bottom: 4px;
        }

        .qsw-scale-step b {
          display: block;
          font-size: 12px;
          margin-bottom: 6px;
        }

        .qsw-scale-step span {
          display: block;
          font-size: 11px;
          color: #4b5563;
          line-height: 1.35;
        }

        @media (max-width: 1120px) {
          .qsw-layout, .qsw-workspace {
            grid-template-columns: 1fr;
          }

          .qsw-sidebar {
            border-right: 0;
            border-bottom: 1px solid rgba(23, 32, 51, .10);
            grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
          }

          .qsw-scale {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
      `}</style>

      <div className="qsw-shell">
        <header className="qsw-header">
          <div className="qsw-kicker">Référentiel scientifique interactif</div>
          <h2 className="qsw-title">Des modèles théoriques vers les questionnaires</h2>
          <p className="qsw-lead">
            Cette interface ne présente pas des statistiques. Elle montre le chemin logique :
            modèle théorique → dimensions → items du questionnaire → échelle d’évaluation →
            lecture diagnostique. Les schémas sont interactifs et changent selon le modèle choisi.
          </p>
        </header>

        <div className="qsw-layout">
          <aside className="qsw-sidebar">
            {MODELS.map((model) => (
              <button
                key={model.id}
                type="button"
                className={`qsw-model-tab ${model.id === activeModel.id ? "active" : ""}`}
                onClick={() => setActiveModelId(model.id)}
              >
                <b>{model.title}</b>
                <span>{model.subtitle}</span>
              </button>
            ))}
          </aside>

          <main className="qsw-main">
            <section className="qsw-model-head">
              <div className="qsw-family">{activeModel.family}</div>
              <h3>{activeModel.title}</h3>
              <p>{activeModel.principle}</p>
            </section>

            <div className="qsw-workspace">
              <section className="qsw-card">
                <h4>Schéma théorique interactif</h4>
                <ScientificDiagram model={activeModel} scores={scores} />
              </section>

              <section className="qsw-card qsw-controls">
                <h4>Paramètres actifs du modèle</h4>
                {activeModel.axes.map((axis) => (
                  <div className="qsw-slider" key={axis.key}>
                    <label>
                      <span>{axis.label}</span>
                      <strong>{scores[axis.key] ?? 0}/5</strong>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="5"
                      value={scores[axis.key] ?? 0}
                      onChange={(event) =>
                        setScores((prev) => ({
                          ...prev,
                          [axis.key]: Number(event.target.value),
                        }))
                      }
                    />
                  </div>
                ))}

                <div className="qsw-reading">
                  <span className="qsw-badge">{computed.level}</span>
                  <p style={{ margin: 0, color: "#4b5563", lineHeight: 1.55 }}>
                    {computed.interpretation}
                  </p>
                  <p style={{ margin: 0, color: "#4b5563", lineHeight: 1.55 }}>
                    <b>Lecture diagnostique : </b>
                    {activeModel.diagnostic}
                  </p>
                </div>
              </section>
            </div>

            <section className="qsw-card">
              <h4>Organisation du modèle vers les questionnaires</h4>
              <p style={{ marginTop: 0, color: "#4b5563", lineHeight: 1.6 }}>
                {activeModel.questionnaireLink}
              </p>

              <div className="qsw-items">
                {activeModel.items.map((item, index) => (
                  <div className="qsw-item" key={item}>
                    <i>{index + 1}</i>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="qsw-card">
              <h4>Échelle d’évaluation appliquée aux items</h4>
              <p style={{ marginTop: 0, color: "#4b5563", lineHeight: 1.6 }}>
                {activeModel.scaleExplanation}
              </p>

              <div className="qsw-scale">
                {SCALE.map((step) => (
                  <button
                    key={step.value}
                    type="button"
                    className={`qsw-scale-step ${Math.round(computed.raw) === step.value ? "active" : ""}`}
                    onClick={() => {
                      const firstAxis = activeModel.axes[0]?.key;
                      if (firstAxis) {
                        setScores((prev) => ({ ...prev, [firstAxis]: step.value }));
                      }
                    }}
                  >
                    <strong>{step.value}</strong>
                    <b>{step.label}</b>
                    <span>{step.explanation}</span>
                  </button>
                ))}
              </div>
            </section>
          </main>
        </div>
      </div>
    </section>
  );
}

function computeModelReading(model, scores) {
  const values = model.axes.map((axis) => Number(scores[axis.key] ?? 0));
  let raw = values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length);

  if (model.id === "karasek") {
    const demand = scores.demand ?? 0;
    const latitude = scores.latitude ?? 0;
    const support = scores.support ?? 0;
    raw = (demand + (5 - latitude) + (5 - support)) / 3;
  }

  if (model.id === "siegrist") {
    const effort = scores.effort ?? 0;
    const reward = scores.reward ?? 0;
    raw = (effort + (5 - reward) + (scores.imbalance ?? 0)) / 3;
  }

  if (model.id === "prescrit_reel") {
    const prescribed = scores.prescribed ?? 0;
    const real = scores.real ?? 0;
    const gap = scores.gap ?? 0;
    raw = ((5 - prescribed) + real + gap) / 3;
  }

  const rounded = Math.round(raw);

  if (rounded >= 5) {
    return {
      raw,
      level: "Niveau 5 · Critique",
      interpretation:
        "Le modèle indique une situation critique. Une intervention rapide est nécessaire avant de considérer uniquement des ajustements mineurs.",
    };
  }

  if (rounded >= 4) {
    return {
      raw,
      level: "Niveau 4 · Élevé",
      interpretation:
        "Le modèle indique un risque élevé. Une action corrective prioritaire doit être organisée et suivie.",
    };
  }

  if (rounded >= 3) {
    return {
      raw,
      level: "Niveau 3 · Modéré",
      interpretation:
        "Le modèle indique une exposition régulière. Une action de prévention est nécessaire.",
    };
  }

  if (rounded >= 2) {
    return {
      raw,
      level: "Niveau 2 · Faible",
      interpretation:
        "Le modèle indique un risque présent mais encore maîtrisé. Des ajustements simples peuvent suffire.",
    };
  }

  if (rounded >= 1) {
    return {
      raw,
      level: "Niveau 1 · Très faible",
      interpretation:
        "Le modèle indique une situation faiblement exposée. Une surveillance simple est suffisante.",
    };
  }

  return {
    raw,
    level: "Niveau 0 · Non évalué",
    interpretation:
      "Le modèle n’est pas encore évalué. Il faut compléter par réponse opérateur, observation, vidéo ou mesure.",
  };
}

function ScientificDiagram({ model, scores }) {
  if (model.id === "karasek") return <KarasekDiagram model={model} scores={scores} />;
  if (model.id === "siegrist") return <SiegristDiagram model={model} scores={scores} />;
  if (model.id === "burnout") return <BurnoutDiagram model={model} scores={scores} />;
  return <GenericModelDiagram model={model} scores={scores} />;
}

function KarasekDiagram({ scores }) {
  const demand = scores.demand ?? 0;
  const latitude = scores.latitude ?? 0;
  const support = scores.support ?? 0;
  const strain = Math.round((demand + (5 - latitude) + (5 - support)) / 3);

  return (
    <svg className="qsw-diagram" viewBox="0 0 760 430">
      <defs>
        <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
          <path d="M0,0 L0,6 L9,3 z" fill="#1f2937" />
        </marker>
      </defs>

      <rect x="292" y="160" width="178" height="74" rx="8" className="qsw-node-main" />
      <text x="381" y="192" textAnchor="middle" className="qsw-text">Modèle de</text>
      <text x="381" y="209" textAnchor="middle" className="qsw-text">Karasek</text>

      <rect x="48" y="58" width="175" height="76" rx="8" className="qsw-node" />
      <text x="135" y="83" textAnchor="middle" className="qsw-text">Soutien social</text>
      <text x="135" y="103" textAnchor="middle" className="qsw-small">Collègues · responsable</text>
      <text x="135" y="119" textAnchor="middle" className="qsw-small">Score : {support}/5</text>

      <rect x="520" y="42" width="185" height="106" rx="8" className="qsw-node-risk" />
      <text x="612" y="67" textAnchor="middle" className="qsw-text">Demande</text>
      <text x="612" y="84" textAnchor="middle" className="qsw-text">psychologique</text>
      <text x="612" y="106" textAnchor="middle" className="qsw-small">Quantité · rapidité</text>
      <text x="612" y="122" textAnchor="middle" className="qsw-small">Complexité · imprévu</text>
      <text x="612" y="138" textAnchor="middle" className="qsw-small">Score : {demand}/5</text>

      <rect x="300" y="298" width="170" height="92" rx="8" className="qsw-node-risk" />
      <text x="385" y="323" textAnchor="middle" className="qsw-text">Latitude</text>
      <text x="385" y="340" textAnchor="middle" className="qsw-text">décisionnelle</text>
      <text x="385" y="362" textAnchor="middle" className="qsw-small">Marge de manœuvre</text>
      <text x="385" y="378" textAnchor="middle" className="qsw-small">Score : {latitude}/5</text>

      <line x1="223" y1="96" x2="292" y2="178" className="qsw-arrow" />
      <line x1="520" y1="95" x2="470" y2="178" className="qsw-arrow" />
      <line x1="385" y1="298" x2="385" y2="234" className="qsw-arrow" />

      <rect x="552" y="284" width="150" height="74" rx="8" className="qsw-node-main" />
      <text x="627" y="312" textAnchor="middle" className="qsw-text">Tension</text>
      <text x="627" y="331" textAnchor="middle" className="qsw-text">calculée : {strain}/5</text>
      <line x1="470" y1="198" x2="552" y2="318" className="qsw-arrow qsw-dashed" />
    </svg>
  );
}

function SiegristDiagram({ scores }) {
  const effort = scores.effort ?? 0;
  const reward = scores.reward ?? 0;
  const imbalance = Math.round((effort + (5 - reward) + (scores.imbalance ?? 0)) / 3);

  return (
    <svg className="qsw-diagram" viewBox="0 0 760 430">
      <defs>
        <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
          <path d="M0,0 L0,6 L9,3 z" fill="#1f2937" />
        </marker>
      </defs>

      <text x="380" y="42" textAnchor="middle" className="qsw-text">Modèle Siegrist · Équilibre Effort / Récompense</text>

      <line x1="185" y1="92" x2="575" y2="92" stroke="#1f2937" strokeWidth="2" />
      <line x1="380" y1="92" x2="380" y2="238" stroke="#1f2937" strokeWidth="3" />
      <polygon points="200,102 310,102 255,208" fill="#fff7ed" stroke="#1f2937" />
      <polygon points="450,102 560,102 505,208" fill="#fff7ed" stroke="#1f2937" />

      <circle cx="380" cy="92" r="8" fill="#1f2937" />
      <polygon points="345,238 415,238 380,288" fill="#b91c1c" opacity=".85" />

      <text x="255" y="232" textAnchor="middle" className="qsw-text">Efforts</text>
      <text x="255" y="251" textAnchor="middle" className="qsw-small">Score : {effort}/5</text>

      <text x="505" y="232" textAnchor="middle" className="qsw-text">Récompenses</text>
      <text x="505" y="251" textAnchor="middle" className="qsw-small">Score : {reward}/5</text>

      <rect x="44" y="96" width="158" height="120" rx="8" className="qsw-node" />
      <text x="123" y="122" textAnchor="middle" className="qsw-text">Facteurs d’effort</text>
      <text x="123" y="146" textAnchor="middle" className="qsw-small">Charge physique</text>
      <text x="123" y="162" textAnchor="middle" className="qsw-small">Charge mentale</text>
      <text x="123" y="178" textAnchor="middle" className="qsw-small">Pression temporelle</text>
      <text x="123" y="194" textAnchor="middle" className="qsw-small">Responsabilité qualité</text>

      <rect x="558" y="96" width="158" height="120" rx="8" className="qsw-node" />
      <text x="637" y="122" textAnchor="middle" className="qsw-text">Récompenses</text>
      <text x="637" y="146" textAnchor="middle" className="qsw-small">Reconnaissance</text>
      <text x="637" y="162" textAnchor="middle" className="qsw-small">Estime</text>
      <text x="637" y="178" textAnchor="middle" className="qsw-small">Sécurité</text>
      <text x="637" y="194" textAnchor="middle" className="qsw-small">Justice</text>

      <rect x="230" y="328" width="300" height="54" rx="8" className="qsw-node-risk" />
      <text x="380" y="350" textAnchor="middle" className="qsw-text">Déséquilibre effort / récompense</text>
      <text x="380" y="368" textAnchor="middle" className="qsw-small">Niveau calculé : {imbalance}/5</text>
    </svg>
  );
}

function BurnoutDiagram({ scores }) {
  const level = Math.round(((scores.inputs ?? 0) + (scores.stressors ?? 0) + (scores.outputs ?? 0)) / 3);

  return (
    <svg className="qsw-diagram" viewBox="0 0 800 430">
      <defs>
        <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
          <path d="M0,0 L0,6 L9,3 z" fill="#1f2937" />
        </marker>
      </defs>

      <rect x="36" y="150" width="170" height="90" rx="8" className="qsw-node" />
      <text x="121" y="178" textAnchor="middle" className="qsw-text">Inputs</text>
      <text x="121" y="198" textAnchor="middle" className="qsw-small">Environnement</text>
      <text x="121" y="214" textAnchor="middle" className="qsw-small">Charge · contrôle</text>
      <text x="121" y="230" textAnchor="middle" className="qsw-small">Score : {scores.inputs}/5</text>

      <rect x="304" y="52" width="190" height="90" rx="8" className="qsw-node-risk" />
      <text x="399" y="80" textAnchor="middle" className="qsw-text">Stresseurs personnels</text>
      <text x="399" y="100" textAnchor="middle" className="qsw-small">Fatigue · santé</text>
      <text x="399" y="116" textAnchor="middle" className="qsw-small">Ressources · récupération</text>

      <rect x="304" y="276" width="190" height="90" rx="8" className="qsw-node-risk" />
      <text x="399" y="304" textAnchor="middle" className="qsw-text">Stresseurs de travail</text>
      <text x="399" y="324" textAnchor="middle" className="qsw-small">Rôle · conflit · ambiguïté</text>
      <text x="399" y="340" textAnchor="middle" className="qsw-small">Score : {scores.stressors}/5</text>

      <rect x="572" y="150" width="170" height="90" rx="8" className="qsw-node" />
      <text x="657" y="178" textAnchor="middle" className="qsw-text">Outputs</text>
      <text x="657" y="198" textAnchor="middle" className="qsw-small">Épuisement</text>
      <text x="657" y="214" textAnchor="middle" className="qsw-small">Distance · efficacité</text>
      <text x="657" y="230" textAnchor="middle" className="qsw-small">Score : {scores.outputs}/5</text>

      <rect x="650" y="292" width="120" height="48" rx="8" className="qsw-node-risk" />
      <text x="710" y="321" textAnchor="middle" className="qsw-text">Burnout {level}/5</text>

      <line x1="206" y1="178" x2="304" y2="100" className="qsw-arrow" />
      <line x1="206" y1="214" x2="304" y2="318" className="qsw-arrow" />
      <line x1="494" y1="98" x2="572" y2="176" className="qsw-arrow" />
      <line x1="494" y1="322" x2="572" y2="218" className="qsw-arrow" />
      <line x1="657" y1="240" x2="710" y2="292" className="qsw-arrow" />
      <line x1="399" y1="142" x2="399" y2="276" className="qsw-arrow qsw-dashed" />
    </svg>
  );
}

function GenericModelDiagram({ model, scores }) {
  const values = model.axes.map((axis) => scores[axis.key] ?? 0);

  return (
    <svg className="qsw-diagram" viewBox="0 0 760 430">
      <defs>
        <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
          <path d="M0,0 L0,6 L9,3 z" fill="#1f2937" />
        </marker>
      </defs>

      <rect x="55" y="164" width="160" height="82" rx="8" className="qsw-node" />
      <text x="135" y="194" textAnchor="middle" className="qsw-text">{model.axes[0].label}</text>
      <text x="135" y="216" textAnchor="middle" className="qsw-small">Score : {values[0]}/5</text>

      <rect x="300" y="164" width="160" height="82" rx="8" className="qsw-node-main" />
      <text x="380" y="194" textAnchor="middle" className="qsw-text">{model.axes[1].label}</text>
      <text x="380" y="216" textAnchor="middle" className="qsw-small">Score : {values[1]}/5</text>

      <rect x="545" y="164" width="160" height="82" rx="8" className="qsw-node-risk" />
      <text x="625" y="194" textAnchor="middle" className="qsw-text">{model.axes[2].label}</text>
      <text x="625" y="216" textAnchor="middle" className="qsw-small">Score : {values[2]}/5</text>

      <line x1="215" y1="205" x2="300" y2="205" className="qsw-arrow" />
      <line x1="460" y1="205" x2="545" y2="205" className="qsw-arrow" />

      <rect x="245" y="310" width="270" height="58" rx="8" className="qsw-node-main" />
      <text x="380" y="334" textAnchor="middle" className="qsw-text">Lecture vers questionnaire</text>
      <text x="380" y="352" textAnchor="middle" className="qsw-small">{model.family}</text>
      <line x1="380" y1="246" x2="380" y2="310" className="qsw-arrow qsw-dashed" />
    </svg>
  );
}
