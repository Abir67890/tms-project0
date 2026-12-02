"use client";

export default function ScientificTheoryModelsPanel() {
  const models = [
    {
      icon: "🧠",
      title: "Karasek · Stress au travail",
      subtitle: "Demande psychologique × latitude décisionnelle × soutien social",
      color: "#f43f5e",
      explanation:
        "Le stress augmente lorsque la demande psychologique est élevée, que l’autonomie est faible et que le soutien social est insuffisant.",
      items: ["Stress", "Charge mentale", "Autonomie", "Soutien social", "Organisation"],
      a: "Demande",
      b: "Autonomie",
      c: "Soutien",
    },
    {
      icon: "⚖️",
      title: "Siegrist · Effort / Récompense",
      subtitle: "Déséquilibre entre efforts fournis et reconnaissance reçue",
      color: "#fb923c",
      explanation:
        "Le risque psychosocial augmente quand les efforts sont élevés mais que la reconnaissance, la sécurité ou la récompense sont faibles.",
      items: ["Satisfaction", "Engagement", "Reconnaissance", "Pression qualité"],
      a: "Effort",
      b: "Récompense",
      c: "Équilibre",
    },
    {
      icon: "🕯️",
      title: "Maslach · Burnout",
      subtitle: "Épuisement émotionnel × distance × efficacité professionnelle",
      color: "#ef4444",
      explanation:
        "Le burnout se lit par l’épuisement émotionnel, la distance/cynisme et la baisse du sentiment d’efficacité professionnelle.",
      items: ["Burnout", "Épuisement", "Fatigue", "Démotivation"],
      a: "Épuisement",
      b: "Distance",
      c: "Efficacité",
    },
    {
      icon: "🧍",
      title: "Questionnaire Nordique · Symptômes TMS",
      subtitle: "Repérage des douleurs par zones corporelles",
      color: "#06b6d4",
      explanation:
        "Il localise les douleurs : cou, épaules, coudes, poignets, mains, dos, lombaires, genoux et chevilles.",
      items: ["Cou", "Épaules", "Poignets", "Mains", "Lombaires"],
      a: "Zone",
      b: "Durée",
      c: "Gêne",
    },
    {
      icon: "🦴",
      title: "RULA / REBA · Exposition biomécanique",
      subtitle: "Posture × force × répétition",
      color: "#8b5cf6",
      explanation:
        "Ces méthodes priorisent les actions ergonomiques selon les postures, la force, la répétitivité et les segments exposés.",
      items: ["Tronc", "Cou", "Épaules", "Poignets", "Répétitivité"],
      a: "Posture",
      b: "Force",
      c: "Répétition",
    },
    {
      icon: "📏",
      title: "Prescrit / Réel · Écart d’activité",
      subtitle: "Fiche d’opération × activité réelle × contraintes terrain",
      color: "#22c55e",
      explanation:
        "L’analyse compare le travail prévu avec les ajustements réels imposés par la variabilité textile, la cadence et les contraintes de production.",
      items: ["Fiche", "Cadence", "Ajustements", "Micro-pauses", "Écarts"],
      a: "Prescrit",
      b: "Réel",
      c: "Écart",
    },
    {
      icon: "🌡️",
      title: "Ambiances physiques · Contraintes environnementales",
      subtitle: "Éclairage × bruit × température × poussières",
      color: "#a3e635",
      explanation:
        "Les ambiances physiques peuvent augmenter la fatigue, les erreurs, l’inconfort, les compensations posturales et la gêne respiratoire.",
      items: ["Éclairage", "Bruit", "Température", "Poussières", "Zones d’ombre"],
      a: "Mesure",
      b: "Confort",
      c: "Effet TMS",
    },
  ];

  const scale = [
    ["0", "Non évalué", "Aucune réponse ou preuve terrain disponible.", "rgba(148,163,184,.35)"],
    ["1", "Très faible", "Exposition rare, gêne très limitée.", "rgba(34,197,94,.34)"],
    ["2", "Faible", "Exposition présente mais maîtrisée.", "rgba(132,204,22,.36)"],
    ["3", "Modéré", "Exposition régulière nécessitant une prévention.", "rgba(245,158,11,.42)"],
    ["4", "Élevé", "Risque important, action corrective prioritaire.", "rgba(249,115,22,.46)"],
    ["5", "Critique", "Situation critique, intervention rapide nécessaire.", "rgba(239,68,68,.56)"],
  ];

  return (
    <section style={{ display: "grid", gap: 18, marginTop: 18 }}>
      <div
        style={{
          padding: 24,
          borderRadius: 30,
          border: "1px solid rgba(34,211,238,.28)",
          background:
            "radial-gradient(circle at top left, rgba(34,211,238,.18), transparent 36%), linear-gradient(135deg, rgba(6,16,25,.92), rgba(15,23,42,.86))",
          boxShadow: "0 24px 80px rgba(0,0,0,.36)",
          color: "#ecfeff",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            padding: "7px 12px",
            borderRadius: 999,
            border: "1px solid rgba(163,230,53,.32)",
            background: "rgba(163,230,53,.10)",
            color: "#d9f99d",
            fontWeight: 900,
            fontSize: 12,
            letterSpacing: ".08em",
            textTransform: "uppercase",
          }}
        >
          Cadre scientifique d’interprétation
        </div>

        <h2
          style={{
            margin: "14px 0 8px",
            fontSize: "clamp(26px, 3vw, 44px)",
            letterSpacing: "-.045em",
            lineHeight: 1,
          }}
        >
          Modèles théoriques & schémas d’évaluation
        </h2>

        <p
          style={{
            margin: 0,
            maxWidth: 980,
            color: "rgba(236,254,255,.74)",
            lineHeight: 1.65,
          }}
        >
          Chaque item du questionnaire est rattaché à un modèle scientifique :
          Karasek pour le stress, Siegrist pour l’effort/récompense, Maslach
          pour le burnout, Questionnaire Nordique pour les symptômes TMS,
          RULA/REBA pour l’exposition posturale, Prescrit/Réel pour les écarts
          d’activité et Ambiances physiques pour les contraintes environnementales.
        </p>
      </div>

      <div
        style={{
          padding: 20,
          borderRadius: 28,
          border: "1px solid rgba(255,255,255,.14)",
          background: "rgba(255,255,255,.06)",
          color: "#ecfeff",
        }}
      >
        <h3 style={{ margin: "0 0 8px", fontSize: 22 }}>
          Échelle d’évaluation des items
        </h3>
        <p
          style={{
            margin: "0 0 14px",
            color: "rgba(236,254,255,.72)",
            lineHeight: 1.55,
          }}
        >
          Chaque item est coté de 0 à 5. Le score indique l’intensité du risque,
          de l’exposition ou du désaccord ergonomique. Pour les items positifs
          inversés, une bonne réponse diminue le risque.
        </p>

        <div style={{ display: "grid", gap: 8 }}>
          {scale.map(([score, level, meaning, color]) => (
            <div
              key={score}
              style={{
                display: "grid",
                gridTemplateColumns: "44px 130px minmax(0,1fr)",
                gap: 10,
                alignItems: "center",
                padding: 11,
                borderRadius: 16,
                border: "1px solid rgba(255,255,255,.11)",
                background: color,
              }}
            >
              <strong style={{ fontSize: 20 }}>{score}</strong>
              <b>{level}</b>
              <span style={{ color: "rgba(255,255,255,.84)", fontSize: 13 }}>
                {meaning}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: 16,
        }}
      >
        {models.map((model) => (
          <article
            key={model.title}
            style={{
              position: "relative",
              overflow: "hidden",
              padding: 18,
              borderRadius: 28,
              border: "1px solid rgba(255,255,255,.14)",
              background:
                "linear-gradient(180deg, rgba(255,255,255,.085), rgba(255,255,255,.045))",
              boxShadow: "0 18px 60px rgba(0,0,0,.28)",
              color: "#ecfeff",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: -80,
                background: `radial-gradient(circle at top left, ${model.color}44, transparent 38%)`,
                pointerEvents: "none",
              }}
            />

            <div style={{ position: "relative" }}>
              <div style={{ fontSize: 34, marginBottom: 8 }}>{model.icon}</div>
              <h3
                style={{
                  margin: 0,
                  fontSize: 21,
                  lineHeight: 1.12,
                  letterSpacing: "-.025em",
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

              <svg viewBox="0 0 620 190" style={{ width: "100%", display: "block" }}>
                <defs>
                  <linearGradient id={`grad-${model.title}`} x1="0" x2="1">
                    <stop offset="0%" stopColor={model.color} stopOpacity="0.92" />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.92" />
                  </linearGradient>
                </defs>

                <rect
                  x="12"
                  y="18"
                  width="596"
                  height="154"
                  rx="30"
                  fill="rgba(2,6,23,.35)"
                  stroke="rgba(255,255,255,.14)"
                />

                <circle cx="120" cy="95" r="42" fill={model.color} opacity=".32" stroke={model.color} strokeWidth="2" />
                <text x="120" y="100" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="900">
                  {model.a}
                </text>

                <path d="M166 95 C205 60, 235 60, 274 95" stroke={`url(#grad-${model.title})`} strokeWidth="7" fill="none" strokeLinecap="round" />

                <circle cx="310" cy="95" r="46" fill="rgba(34,211,238,.25)" stroke="#22d3ee" strokeWidth="2" />
                <text x="310" y="100" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="900">
                  {model.b}
                </text>

                <path d="M358 95 C397 130, 427 130, 466 95" stroke={`url(#grad-${model.title})`} strokeWidth="7" fill="none" strokeLinecap="round" />

                <circle cx="500" cy="95" r="42" fill="rgba(163,230,53,.24)" stroke="#a3e635" strokeWidth="2" />
                <text x="500" y="100" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="900">
                  {model.c}
                </text>
              </svg>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
                {model.items.map((item) => (
                  <span
                    key={item}
                    style={{
                      display: "inline-flex",
                      padding: "7px 10px",
                      borderRadius: 999,
                      background: "rgba(255,255,255,.075)",
                      border: "1px solid rgba(255,255,255,.12)",
                      color: "rgba(236,254,255,.78)",
                      fontSize: 12,
                    }}
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
