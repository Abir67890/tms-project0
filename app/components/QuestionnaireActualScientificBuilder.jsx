"use client";

import { useMemo, useState } from "react";

const DIMENSIONS = [
  {
    id: "symptoms",
    label: "Symptômes TMS",
    model: "Questionnaire Nordique",
    purpose:
      "Identifier les douleurs, gênes fonctionnelles et signes précoces de TMS par région corporelle.",
    items: [
      "Douleurs cervicales",
      "Douleurs épaules",
      "Douleurs poignets / mains",
      "Fourmillements ou perte de force",
      "Douleurs lombaires",
    ],
  },
  {
    id: "biomechanics",
    label: "Exposition biomécanique",
    model: "RULA / REBA",
    purpose:
      "Évaluer les postures contraintes, la répétitivité, la force, la durée d’exposition et les contraintes segmentaires.",
    items: [
      "Tronc penché",
      "Cou fléchi ou tourné",
      "Épaules élevées",
      "Poignets déviés",
      "Gestes répétitifs",
      "Manipulation textile lourde",
    ],
  },
  {
    id: "prescrit_reel",
    label: "Prescrit / Réel",
    model: "Analyse ergonomique de l’activité",
    purpose:
      "Comparer la fiche d’opération avec l’activité réelle et identifier les ajustements imposés par le terrain.",
    items: [
      "Correspondance fiche / réel",
      "Temps prescrits réalistes",
      "Ajustements non prévus",
      "Dimensions variables",
      "Cadence réelle",
      "Micro-pauses réelles",
    ],
  },
  {
    id: "organization",
    label: "Organisation du travail",
    model: "Karasek + analyse organisationnelle",
    purpose:
      "Comprendre l’effet de la charge, des rotations, interruptions, espaces et marges de manœuvre.",
    items: [
      "Volume de production",
      "Rotations de poste",
      "Interruptions",
      "Espace de travail",
      "Autonomie d’organisation",
    ],
  },
  {
    id: "rps",
    label: "RPS · Stress · Soutien",
    model: "Karasek",
    purpose:
      "Mesurer la demande psychologique, la latitude décisionnelle et le soutien social.",
    items: [
      "Travail très rapide",
      "Demandes contradictoires",
      "Temps suffisant",
      "Soutien collègues",
      "Soutien responsable",
    ],
  },
  {
    id: "satisfaction",
    label: "Satisfaction · Engagement",
    model: "Siegrist",
    purpose:
      "Évaluer le rapport effort/récompense, la reconnaissance, le sens du travail et l’engagement.",
    items: [
      "Satisfaction générale",
      "Reconnaissance",
      "Outils disponibles",
      "Sens du travail",
      "Motivation d’amélioration",
    ],
  },
  {
    id: "burnout",
    label: "Fatigue · Burnout",
    model: "Maslach",
    purpose:
      "Identifier l’épuisement émotionnel, physique, la distance et la baisse d’efficacité.",
    items: [
      "Épuisement émotionnel",
      "Fatigue physique",
      "Fatigue dès le début du poste",
      "Détachement",
      "Baisse de précision",
    ],
  },
  {
    id: "environment",
    label: "Ambiances physiques",
    model: "Ergonomie environnementale",
    purpose:
      "Analyser l’effet de l’éclairage, du bruit, de la température, des fibres textiles et des zones d’ombre.",
    items: [
      "Éclairage",
      "Zones d’ombre",
      "Température",
      "Bruit",
      "Poussières textiles",
      "Gêne respiratoire",
    ],
  },
];

const INITIAL_QUESTIONS = [
  q("symptoms", "Douleurs cervicales", "Avez-vous ressenti des douleurs cervicales au cours des 7 derniers jours ?", "operator"),
  q("symptoms", "Douleurs épaules", "Avez-vous ressenti des douleurs aux épaules au cours des 7 derniers jours ?", "operator"),
  q("symptoms", "Poignets / mains", "Avez-vous ressenti des douleurs aux poignets, mains ou doigts ?", "operator"),
  q("symptoms", "Fourmillements", "Avez-vous ressenti des fourmillements, engourdissements ou perte de force dans la main ?", "operator"),
  q("symptoms", "Lombaires", "Avez-vous ressenti des douleurs lombaires au cours des 7 derniers jours ?", "operator"),

  q("biomechanics", "Tronc", "Le tronc est-il souvent penché vers l’avant pendant le travail ?", "observation"),
  q("biomechanics", "Cou", "Le cou est-il souvent fléchi ou tourné pour contrôler la précision ?", "observation"),
  q("biomechanics", "Épaules", "Les épaules sont-elles souvent élevées ou les bras éloignés du corps ?", "observation"),
  q("biomechanics", "Poignets", "Les poignets sont-ils souvent pliés, déviés ou en torsion ?", "observation"),
  q("biomechanics", "Répétitivité", "Les gestes mains/doigts sont-ils répétitifs pendant l’activité ?", "observation"),
  q("biomechanics", "Force", "L’opérateur doit-il tirer, pousser, maintenir ou ajuster des tissus lourds ou volumineux ?", "observation"),

  q("prescrit_reel", "Fiche opération", "Le travail réel correspond-il à la fiche d’opération prescrite ?", "operation_sheet", true),
  q("prescrit_reel", "Temps prescrits", "Les temps prescrits sont-ils réalistes par rapport au travail réel ?", "operation_sheet", true),
  q("prescrit_reel", "Ajustements", "Les ajustements non prévus sont-ils fréquents pendant l’activité ?", "observation"),
  q("prescrit_reel", "Dimensions variables", "Les dimensions variables des commandes modifient-elles fortement la méthode de travail ?", "observation"),
  q("prescrit_reel", "Cadence réelle", "La cadence réelle est-elle supérieure à la cadence prescrite ?", "video"),
  q("prescrit_reel", "Micro-pauses", "Les micro-pauses réelles sont-elles inférieures aux pauses prévues ?", "video"),

  q("organization", "Volume", "Le volume de production est-il compatible avec le temps disponible ?", "operator", true),
  q("organization", "Rotations", "Les rotations de poste sont-elles suffisantes ?", "operator", true),
  q("organization", "Interruptions", "Les interruptions perturbent-elles la concentration et la qualité du geste ?", "operator"),
  q("organization", "Espace", "L’espace est-il insuffisant pour manipuler les grandes pièces textiles ?", "observation"),
  q("organization", "Autonomie", "L’opérateur peut-il organiser sa tâche avec une marge de manœuvre suffisante ?", "operator", true),

  q("rps", "Vitesse", "L’opérateur doit-il travailler très vite ?", "operator"),
  q("rps", "Demandes contradictoires", "L’opérateur reçoit-il parfois des demandes contradictoires ?", "operator"),
  q("rps", "Temps suffisant", "L’opérateur dispose-t-il de suffisamment de temps pour terminer correctement le travail ?", "operator", true),
  q("rps", "Soutien collègues", "L’opérateur reçoit-il une aide suffisante de ses collègues ?", "operator", true),
  q("rps", "Soutien responsable", "L’opérateur reçoit-il un soutien suffisant du responsable ?", "operator", true),

  q("satisfaction", "Satisfaction générale", "L’opérateur est-il globalement satisfait de ses conditions de travail ?", "operator", true),
  q("satisfaction", "Reconnaissance", "L’opérateur se sent-il reconnu pour la qualité de son travail ?", "operator", true),
  q("satisfaction", "Outils", "Les outils et équipements disponibles sont-ils satisfaisants ?", "operator", true),
  q("satisfaction", "Sens du travail", "Le travail a-t-il du sens pour l’opérateur ?", "operator", true),
  q("satisfaction", "Engagement", "L’opérateur se sent-il motivé à contribuer à l’amélioration du travail ?", "operator", true),

  q("burnout", "Épuisement émotionnel", "L’opérateur se sent-il émotionnellement vidé par son travail ?", "operator"),
  q("burnout", "Fatigue physique", "L’opérateur se sent-il physiquement épuisé en fin de journée ?", "operator"),
  q("burnout", "Fatigue début poste", "L’opérateur se sent-il fatigué dès le début de la journée de travail ?", "operator"),
  q("burnout", "Détachement", "L’opérateur se sent-il parfois détaché ou démotivé par son travail ?", "operator"),
  q("burnout", "Précision", "La précision diminue-t-elle en fin de poste ?", "observation"),

  q("environment", "Éclairage", "L’éclairage est-il suffisant pour les tâches de précision ?", "measure", true),
  q("environment", "Ombres", "Des zones d’ombre gênent-elles le contrôle visuel ?", "observation"),
  q("environment", "Température", "La température est-elle inconfortable pendant le travail ?", "measure"),
  q("environment", "Bruit", "Le bruit gêne-t-il la concentration ou la communication ?", "measure"),
  q("environment", "Poussières", "La poussière textile ou les fibres provoquent-elles une gêne respiratoire ?", "operator"),
];

function q(dimension, item, question, source, reverse = false) {
  return {
    id: `${dimension}_${item}`.toLowerCase().replaceAll(" ", "_").replaceAll("/", "_"),
    dimension,
    item,
    question,
    source,
    reverse,
    score: 0,
    evidence: "",
    action: "",
  };
}

function riskScore(question) {
  const value = Number(question.score || 0);
  if (!value) return 0;
  return question.reverse ? (5 - value) * 20 : value * 20;
}

function riskLabel(score) {
  if (score >= 80) return "Critique";
  if (score >= 60) return "Élevé";
  if (score >= 40) return "Modéré";
  if (score > 0) return "Faible";
  return "Non évalué";
}

function sourceLabel(source) {
  return {
    operator: "Opérateur",
    observation: "Observation",
    video: "Vidéo",
    measure: "Mesure",
    operation_sheet: "Fiche opération",
  }[source] || source;
}

export default function QuestionnaireActualScientificBuilder() {
  const [questions, setQuestions] = useState(INITIAL_QUESTIONS);
  const [activeDimension, setActiveDimension] = useState("symptoms");
  const [search, setSearch] = useState("");
  const [manual, setManual] = useState({
    dimension: "symptoms",
    item: "",
    question: "",
    source: "operator",
    reverse: false,
  });

  const activeDim = DIMENSIONS.find((d) => d.id === activeDimension) || DIMENSIONS[0];

  const filteredQuestions = useMemo(() => {
    return questions.filter((question) => {
      const sameDim = question.dimension === activeDimension;
      const text = `${question.item} ${question.question}`.toLowerCase();
      const found = !search || text.includes(search.toLowerCase());
      return sameDim && found;
    });
  }, [questions, activeDimension, search]);

  const analytics = useMemo(() => {
    const dimRows = DIMENSIONS.map((dim) => {
      const rows = questions.filter((q) => q.dimension === dim.id);
      const risks = rows.map(riskScore).filter((n) => n > 0);
      const avg = risks.length ? Math.round(risks.reduce((a, b) => a + b, 0) / risks.length) : 0;
      return {
        ...dim,
        count: rows.length,
        answered: rows.filter((q) => Number(q.score) > 0).length,
        avg,
        label: riskLabel(avg),
      };
    });

    const allRisks = questions.map(riskScore).filter((n) => n > 0);
    const global = allRisks.length ? Math.round(allRisks.reduce((a, b) => a + b, 0) / allRisks.length) : 0;
    const completion = Math.round(
      (questions.filter((q) => Number(q.score) > 0).length / Math.max(1, questions.length)) * 100
    );

    return { dimRows, global, completion };
  }, [questions]);

  function updateQuestion(id, patch) {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...patch } : q))
    );
  }

  function addManualQuestion() {
    if (!manual.item.trim() || !manual.question.trim()) return;

    const newQuestion = {
      id: `manual_${Date.now()}`,
      dimension: manual.dimension,
      item: manual.item.trim(),
      question: manual.question.trim(),
      source: manual.source,
      reverse: manual.reverse,
      score: 0,
      evidence: "",
      action: "",
    };

    setQuestions((prev) => [newQuestion, ...prev]);
    setActiveDimension(manual.dimension);
    setManual({
      dimension: manual.dimension,
      item: "",
      question: "",
      source: manual.source,
      reverse: false,
    });
  }

  function resetScores() {
    setQuestions((prev) =>
      prev.map((q) => ({
        ...q,
        score: 0,
        evidence: "",
        action: "",
      }))
    );
  }

  function exportJson() {
    const payload = {
      generated_at: new Date().toISOString(),
      global_score: analytics.global,
      completion: analytics.completion,
      dimensions: analytics.dimRows,
      questions,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "questionnaire-scientifique-sbm.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="qas">
      <style>{`
        .qas {
          color: #172033;
          font-family: Inter, system-ui, sans-serif;
        }

        .qas-shell {
          display: grid;
          gap: 18px;
        }

        .qas-hero {
          position: relative;
          overflow: hidden;
          border-radius: 30px;
          padding: 24px;
          background:
            radial-gradient(circle at top left, rgba(205,222,255,.76), transparent 34%),
            linear-gradient(135deg, #f8f5ec 0%, #f3efe4 52%, #fbfaf6 100%);
          border: 1px solid rgba(23,32,51,.12);
          box-shadow: 0 24px 75px rgba(23,32,51,.12);
        }

        .qas-kicker {
          font-size: 11px;
          font-weight: 950;
          letter-spacing: .13em;
          text-transform: uppercase;
          color: #667085;
        }

        .qas-title {
          margin: 8px 0;
          color: #111827;
          font-size: clamp(28px, 4vw, 52px);
          line-height: .98;
          letter-spacing: -.055em;
        }

        .qas-lead {
          margin: 0;
          max-width: 1080px;
          color: #4b5563;
          line-height: 1.65;
        }

        .qas-kpis {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
        }

        .qas-kpi {
          padding: 16px;
          border-radius: 22px;
          background: rgba(255,255,255,.72);
          border: 1px solid rgba(23,32,51,.10);
          box-shadow: 0 14px 36px rgba(23,32,51,.08);
        }

        .qas-kpi span {
          display: block;
          font-size: 12px;
          color: #667085;
          margin-bottom: 8px;
        }

        .qas-kpi strong {
          color: #111827;
          font-size: 30px;
          letter-spacing: -.04em;
        }

        .qas-grid {
          display: grid;
          grid-template-columns: 320px minmax(0, 1fr);
          gap: 18px;
          align-items: start;
        }

        .qas-card {
          padding: 18px;
          border-radius: 26px;
          background: rgba(255,255,255,.72);
          border: 1px solid rgba(23,32,51,.10);
          box-shadow: 0 14px 36px rgba(23,32,51,.08);
        }

        .qas-card h3 {
          margin: 0 0 10px;
          color: #111827;
          letter-spacing: -.025em;
        }

        .qas-dim-list {
          display: grid;
          gap: 9px;
        }

        .qas-dim {
          text-align: left;
          border: 1px solid rgba(23,32,51,.10);
          background: rgba(248,245,236,.76);
          border-radius: 18px;
          padding: 12px;
          cursor: pointer;
          color: #172033;
        }

        .qas-dim.active {
          background: #172033;
          color: #fff;
          box-shadow: 0 14px 34px rgba(23,32,51,.18);
        }

        .qas-dim b {
          display: block;
          font-size: 13px;
          margin-bottom: 5px;
        }

        .qas-dim small {
          display: block;
          opacity: .72;
          line-height: 1.35;
        }

        .qas-bar {
          height: 8px;
          border-radius: 999px;
          background: rgba(23,32,51,.10);
          overflow: hidden;
          margin-top: 9px;
        }

        .qas-dim.active .qas-bar {
          background: rgba(255,255,255,.20);
        }

        .qas-bar i {
          display: block;
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #7c8da6, #172033);
        }

        .qas-toolbar {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto auto;
          gap: 10px;
          margin-bottom: 14px;
        }

        .qas-input,
        .qas-select,
        .qas-textarea {
          width: 100%;
          border: 1px solid rgba(23,32,51,.13);
          background: rgba(255,255,255,.86);
          color: #172033;
          border-radius: 16px;
          padding: 12px 13px;
          outline: none;
          font: inherit;
        }

        .qas-textarea {
          min-height: 82px;
          resize: vertical;
        }

        .qas-btn {
          border: 0;
          border-radius: 16px;
          padding: 11px 14px;
          cursor: pointer;
          font-weight: 900;
          color: #fff;
          background: #172033;
        }

        .qas-btn.secondary {
          color: #172033;
          background: rgba(255,255,255,.74);
          border: 1px solid rgba(23,32,51,.12);
        }

        .qas-active-head {
          padding: 16px;
          border-radius: 22px;
          background: rgba(248,245,236,.82);
          border: 1px solid rgba(23,32,51,.08);
          margin-bottom: 14px;
        }

        .qas-active-head h2 {
          margin: 0 0 6px;
          color: #111827;
          letter-spacing: -.035em;
        }

        .qas-active-head p {
          margin: 0;
          color: #4b5563;
          line-height: 1.55;
        }

        .qas-questions {
          display: grid;
          gap: 12px;
        }

        .qas-question {
          border-radius: 22px;
          border: 1px solid rgba(23,32,51,.10);
          background: rgba(255,255,255,.82);
          padding: 16px;
        }

        .qas-question-top {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 12px;
          align-items: start;
        }

        .qas-item {
          font-size: 12px;
          font-weight: 950;
          color: #667085;
          letter-spacing: .06em;
          text-transform: uppercase;
          margin-bottom: 5px;
        }

        .qas-question-title {
          color: #111827;
          font-size: 16px;
          line-height: 1.45;
          font-weight: 850;
        }

        .qas-tags {
          display: flex;
          gap: 7px;
          flex-wrap: wrap;
          margin-top: 9px;
        }

        .qas-tag {
          display: inline-flex;
          padding: 6px 9px;
          border-radius: 999px;
          background: rgba(23,32,51,.06);
          border: 1px solid rgba(23,32,51,.09);
          color: #4b5563;
          font-size: 11px;
          font-weight: 750;
        }

        .qas-risk {
          text-align: right;
          min-width: 105px;
        }

        .qas-risk strong {
          display: block;
          color: #111827;
          font-size: 22px;
        }

        .qas-risk span {
          display: block;
          color: #667085;
          font-size: 12px;
        }

        .qas-scale {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 7px;
          margin: 14px 0;
        }

        .qas-scale button {
          border: 1px solid rgba(23,32,51,.11);
          background: rgba(248,245,236,.80);
          color: #172033;
          border-radius: 14px;
          padding: 10px 6px;
          cursor: pointer;
          font-weight: 900;
        }

        .qas-scale button.active {
          background: #172033;
          color: #fff;
        }

        .qas-q-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        .qas-manual {
          display: grid;
          gap: 10px;
        }

        .qas-manual-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        .qas-check {
          display: flex;
          gap: 8px;
          align-items: center;
          color: #4b5563;
          font-size: 13px;
        }

        @media (max-width: 1100px) {
          .qas-grid,
          .qas-q-grid,
          .qas-manual-grid,
          .qas-toolbar,
          .qas-kpis {
            grid-template-columns: 1fr;
          }

          .qas-scale {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }

          .qas-question-top {
            grid-template-columns: 1fr;
          }

          .qas-risk {
            text-align: left;
          }
        }
      `}</style>

      <div className="qas-shell">
        <section className="qas-hero">
          <div className="qas-kicker">Questionnaire actuel · version scientifique fonctionnelle</div>
          <h1 className="qas-title">Questionnaire terrain dynamique</h1>
          <p className="qas-lead">
            Cette version organise les questions par dimensions scientifiques, relie chaque item à un modèle,
            permet de coter de 0 à 5, d’ajouter les preuves terrain, de définir une action corrective et
            d’ajouter manuellement de nouvelles questions sans modifier le code.
          </p>
        </section>

        <section className="qas-kpis">
          <div className="qas-kpi">
            <span>Score global</span>
            <strong>{analytics.global}/100</strong>
          </div>
          <div className="qas-kpi">
            <span>Niveau global</span>
            <strong>{riskLabel(analytics.global)}</strong>
          </div>
          <div className="qas-kpi">
            <span>Complétude</span>
            <strong>{analytics.completion}%</strong>
          </div>
        </section>

        <div className="qas-grid">
          <aside className="qas-card">
            <h3>Dimensions scientifiques</h3>
            <div className="qas-dim-list">
              {analytics.dimRows.map((dim) => (
                <button
                  type="button"
                  key={dim.id}
                  className={`qas-dim ${activeDimension === dim.id ? "active" : ""}`}
                  onClick={() => setActiveDimension(dim.id)}
                >
                  <b>{dim.label}</b>
                  <small>{dim.model}</small>
                  <small>{dim.answered}/{dim.count} réponses · {dim.label === "Non évalué" ? "non coté" : dim.label}</small>
                  <div className="qas-bar">
                    <i style={{ width: `${dim.avg}%` }} />
                  </div>
                </button>
              ))}
            </div>
          </aside>

          <main>
            <section className="qas-card" style={{ marginBottom: 18 }}>
              <h3>Ajouter une question manuellement</h3>
              <div className="qas-manual">
                <div className="qas-manual-grid">
                  <select
                    className="qas-select"
                    value={manual.dimension}
                    onChange={(e) => setManual((p) => ({ ...p, dimension: e.target.value }))}
                  >
                    {DIMENSIONS.map((dim) => (
                      <option key={dim.id} value={dim.id}>{dim.label}</option>
                    ))}
                  </select>

                  <select
                    className="qas-select"
                    value={manual.source}
                    onChange={(e) => setManual((p) => ({ ...p, source: e.target.value }))}
                  >
                    <option value="operator">Opérateur</option>
                    <option value="observation">Observation</option>
                    <option value="video">Vidéo</option>
                    <option value="measure">Mesure</option>
                    <option value="operation_sheet">Fiche opération</option>
                  </select>
                </div>

                <input
                  className="qas-input"
                  value={manual.item}
                  onChange={(e) => setManual((p) => ({ ...p, item: e.target.value }))}
                  placeholder="Nom de l’item : exemple · Autonomie de pause"
                />

                <textarea
                  className="qas-textarea"
                  value={manual.question}
                  onChange={(e) => setManual((p) => ({ ...p, question: e.target.value }))}
                  placeholder="Écrire ici la question à ajouter au questionnaire..."
                />

                <label className="qas-check">
                  <input
                    type="checkbox"
                    checked={manual.reverse}
                    onChange={(e) => setManual((p) => ({ ...p, reverse: e.target.checked }))}
                  />
                  Item inversé : une réponse élevée diminue le risque
                </label>

                <button type="button" className="qas-btn" onClick={addManualQuestion}>
                  Ajouter la question
                </button>
              </div>
            </section>

            <section className="qas-card">
              <div className="qas-active-head">
                <h2>{activeDim.label}</h2>
                <p>
                  <b>Modèle associé : </b>{activeDim.model}. {activeDim.purpose}
                </p>
              </div>

              <div className="qas-toolbar">
                <input
                  className="qas-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Rechercher une question ou un item..."
                />
                <button type="button" className="qas-btn secondary" onClick={resetScores}>
                  Réinitialiser
                </button>
                <button type="button" className="qas-btn" onClick={exportJson}>
                  Export JSON
                </button>
              </div>

              <div className="qas-questions">
                {filteredQuestions.map((question) => {
                  const risk = riskScore(question);
                  return (
                    <article className="qas-question" key={question.id}>
                      <div className="qas-question-top">
                        <div>
                          <div className="qas-item">{question.item}</div>
                          <div className="qas-question-title">{question.question}</div>
                          <div className="qas-tags">
                            <span className="qas-tag">{sourceLabel(question.source)}</span>
                            <span className="qas-tag">{question.reverse ? "Item inversé" : "Risque direct"}</span>
                            <span className="qas-tag">{activeDim.model}</span>
                          </div>
                        </div>

                        <div className="qas-risk">
                          <strong>{risk}/100</strong>
                          <span>{riskLabel(risk)}</span>
                        </div>
                      </div>

                      <div className="qas-scale">
                        {[0, 1, 2, 3, 4, 5].map((score) => (
                          <button
                            key={score}
                            type="button"
                            className={Number(question.score) === score ? "active" : ""}
                            onClick={() => updateQuestion(question.id, { score })}
                          >
                            {score}
                          </button>
                        ))}
                      </div>

                      <div className="qas-q-grid">
                        <textarea
                          className="qas-textarea"
                          value={question.evidence}
                          onChange={(e) => updateQuestion(question.id, { evidence: e.target.value })}
                          placeholder="Preuve terrain : observation, verbatim opérateur, timestamp vidéo, photo, mesure..."
                        />
                        <textarea
                          className="qas-textarea"
                          value={question.action}
                          onChange={(e) => updateQuestion(question.id, { action: e.target.value })}
                          placeholder="Action recommandée : ajustement poste, pause, rotation, outil, organisation..."
                        />
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </main>
        </div>
      </div>
    </section>
  );
}
