"use client";

import {
  ENHANCED_EVALUATION_SCALE,
  ENHANCED_QUESTIONNAIRE_MODELS,
  ENHANCED_QUESTIONNAIRE_DIMENSIONS,
} from "./questionnaireEnhancedCore";

export default function EnhancedQuestionnaireTheoryPanel({
  title = "Modèles théoriques & schémas d’évaluation",
  compact = false,
}) {
  return (
    <section
      style={{
        display: "grid",
        gap: 18,
        margin: compact ? "12px 0" : "22px 0",
        color: "#ecfeff",
      }}
    >
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          padding: compact ? 18 : 26,
          borderRadius: 32,
          border: "1px solid rgba(34,211,238,.30)",
          background:
            "radial-gradient(circle at top left, rgba(34,211,238,.20), transparent 38%), radial-gradient(circle at bottom right, rgba(163,230,53,.14), transparent 36%), linear-gradient(135deg, rgba(6,16,25,.96), rgba(15,23,42,.90))",
          boxShadow: "0 26px 90px rgba(0,0,0,.36)",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            padding: "8px 13px",
            borderRadius: 999,
            border: "1px solid rgba(163,230,53,.34)",
            background: "rgba(163,230,53,.10)",
            color: "#d9f99d",
            fontWeight: 950,
            fontSize: 12,
            letterSpacing: ".08em",
            textTransform: "uppercase",
          }}
        >
          Référentiel scientifique questionnaire
        </div>

        <h2
          style={{
            margin: "14px 0 10px",
            fontSize: compact ? 28 : "clamp(30px, 4vw, 52px)",
            lineHeight: 0.96,
            letterSpacing: "-.055em",
          }}
        >
          {title}
        </h2>

        <p
          style={{
            margin: 0,
            maxWidth: 1080,
            color: "rgba(236,254,255,.76)",
            lineHeight: 1.65,
          }}
        >
          Ce module transforme le questionnaire en outil d’analyse scientifique.
          Chaque item est relié à un modèle : Karasek pour le stress, Siegrist
          pour l’effort/récompense, Maslach pour le burnout, Questionnaire
          Nordique pour les symptômes TMS, RULA/REBA pour les postures,
          Prescrit/Réel pour les écarts d’activité et Ambiances physiques pour
          les contraintes environnementales.
        </p>
      </div>

      <EvaluationScale />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: 12,
        }}
      >
        {ENHANCED_QUESTIONNAIRE_DIMENSIONS.map((dim) => (
          <div
            key={dim.id}
            style={{
              padding: 14,
              borderRadius: 22,
              border: "1px solid rgba(255,255,255,.13)",
              background: "rgba(255,255,255,.06)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <b>
                {dim.icon} {dim.label}
              </b>
              <span style={{ color: dim.color, fontWeight: 950 }}>●</span>
            </div>
            <div
              style={{
                marginTop: 8,
                color: "rgba(236,254,255,.68)",
                fontSize: 13,
                lineHeight: 1.45,
              }}
            >
              Modèle associé : <b>{dim.model}</b>
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(330px, 1fr))",
          gap: 16,
        }}
      >
        {ENHANCED_QUESTIONNAIRE_MODELS.map((model) => (
          <ModelCard key={model.id} model={model} />
        ))}
      </div>
    </section>
  );
}

function EvaluationScale() {
  return (
    <div
      style={{
        padding: 20,
        borderRadius: 28,
        border: "1px solid rgba(255,255,255,.14)",
        background:
          "linear-gradient(135deg, rgba(255,255,255,.075), rgba(255,255,255,.04))",
        boxShadow: "0 18px 60px rgba(0,0,0,.24)",
      }}
    >
      <h3 style={{ margin: "0 0 8px", fontSize: 23 }}>
        Échelle d’évaluation commune 0–5
      </h3>
      <p
        style={{
          margin: "0 0 14px",
          color: "rgba(236,254,255,.72)",
          lineHeight: 1.55,
        }}
      >
        Chaque question est cotée de 0 à 5. Le score traduit l’intensité du
        risque, de la contrainte ou du désaccord ergonomique. Pour les items
        inversés, une bonne réponse réduit automatiquement le risque.
      </p>

      <div style={{ display: "grid", gap: 8 }}>
        {ENHANCED_EVALUATION_SCALE.map((row) => (
          <div
            key={row.score}
            style={{
              display: "grid",
              gridTemplateColumns: "44px 125px minmax(0,1fr)",
              gap: 10,
              alignItems: "center",
              padding: 11,
              borderRadius: 16,
              border: "1px solid rgba(255,255,255,.11)",
              background: row.color,
            }}
          >
            <strong style={{ fontSize: 21 }}>{row.score}</strong>
            <b>{row.level}</b>
            <span style={{ color: "rgba(255,255,255,.84)", fontSize: 13 }}>
              {row.meaning} <br />
              <span style={{ color: "rgba(255,255,255,.70)" }}>
                {row.interpretation}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ModelCard({ model }) {
  return (
    <article
      style={{
        position: "relative",
        overflow: "hidden",
        padding: 18,
        borderRadius: 30,
        border: "1px solid rgba(255,255,255,.14)",
        background:
          "linear-gradient(180deg, rgba(255,255,255,.09), rgba(255,255,255,.045))",
        boxShadow: "0 20px 70px rgba(0,0,0,.28)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -80,
          background: `radial-gradient(circle at top left, ${model.color}44, transparent 40%)`,
          pointerEvents: "none",
        }}
      />

      <div style={{ position: "relative" }}>
        <div style={{ fontSize: 34, marginBottom: 8 }}>{model.icon}</div>

        <h3
          style={{
            margin: 0,
            fontSize: 22,
            lineHeight: 1.1,
            letterSpacing: "-.03em",
          }}
        >
          {model.title}
        </h3>

        <p
          style={{
            margin: "8px 0 0",
            color: "rgba(236,254,255,.66)",
            fontSize: 13,
          }}
        >
          {model.subtitle}
        </p>

        <p
          style={{
            color: "rgba(236,254,255,.76)",
            lineHeight: 1.55,
            margin: "14px 0",
          }}
        >
          {model.explanation}
        </p>

        <TheorySvg model={model} />

        <div
          style={{
            marginTop: 14,
            padding: 12,
            borderRadius: 18,
            background: `${model.color}18`,
            border: `1px solid ${model.color}55`,
            color: "rgba(255,255,255,.86)",
            fontSize: 13,
            lineHeight: 1.5,
          }}
        >
          <b>Lecture diagnostique : </b>
          {model.diagnostic}
        </div>
      </div>
    </article>
  );
}

function TheorySvg({ model }) {
  const id = `enhanced-${model.id}`;

  return (
    <svg viewBox="0 0 640 210" style={{ width: "100%", display: "block" }}>
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0%" stopColor={model.color} stopOpacity="0.94" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.94" />
        </linearGradient>
        <filter id={`${id}-glow`}>
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect
        x="12"
        y="20"
        width="616"
        height="170"
        rx="34"
        fill="rgba(2,6,23,.34)"
        stroke="rgba(255,255,255,.14)"
      />

      <circle
        cx="125"
        cy="105"
        r="46"
        fill={model.color}
        opacity=".33"
        stroke={model.color}
        strokeWidth="2"
      />
      <text x="125" y="110" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="900">
        {model.axes[0]}
      </text>

      <path
        d="M174 105 C215 60, 250 60, 291 105"
        stroke={`url(#${id})`}
        strokeWidth="8"
        fill="none"
        strokeLinecap="round"
        filter={`url(#${id}-glow)`}
      />

      <circle
        cx="325"
        cy="105"
        r="50"
        fill="rgba(34,211,238,.25)"
        stroke="#22d3ee"
        strokeWidth="2"
      />
      <text x="325" y="110" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="900">
        {model.axes[1]}
      </text>

      <path
        d="M377 105 C418 150, 453 150, 494 105"
        stroke={`url(#${id})`}
        strokeWidth="8"
        fill="none"
        strokeLinecap="round"
        filter={`url(#${id}-glow)`}
      />

      <circle
        cx="525"
        cy="105"
        r="46"
        fill="rgba(163,230,53,.24)"
        stroke="#a3e635"
        strokeWidth="2"
      />
      <text x="525" y="110" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="900">
        {model.axes[2]}
      </text>
    </svg>
  );
}
