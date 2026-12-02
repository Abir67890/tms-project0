"use client";

import React from "react";

const C = {
  bg: "#05070B",
  panel: "rgba(15, 23, 42, 0.68)",
  panel2: "rgba(2, 6, 23, 0.48)",
  border: "rgba(148, 163, 184, 0.18)",
  text: "#EEF5FF",
  muted: "#94A3B8",
  cyan: "#38BDF8",
  green: "#22C55E",
  amber: "#F59E0B",
  orange: "#F97316",
  red: "#EF4444",
  violet: "#8B5CF6"
};

const modules = [
  {
    id: "vision",
    title: "1. Métrologie et Vision par Ordinateur",
    subtitle: "Le moteur de mesure spatiale",
    color: C.cyan,
    maturity: "Priorité très haute",
    objective:
      "Passer d'une simple détection de points à une mesure biomécanique spatialement robuste.",
    items: [
      {
        name: "Hybrid Pose : MoveNet + MediaPipe Hands",
        status: "À intégrer",
        detail:
          "MoveNet Thunder détecte le squelette global. MediaPipe Hands s'active sur les zones main/poignet pour analyser 21 points par main, l'écartement des doigts et la déviation fine du poignet."
      },
      {
        name: "Estimation de profondeur monoculaire",
        status: "Recherche avancée",
        detail:
          "Utiliser MiDaS ou ZoeDepth pour approximer une carte de profondeur et corriger les erreurs de perspective dans les angles bras/tronc."
      },
      {
        name: "Filtre de Kalman",
        status: "À coder rapidement",
        detail:
          "Lissage cinématique des keypoints pour réduire le jitter et stabiliser les scores RULA/REBA/OCRA."
      },
      {
        name: "Calibration anthropométrique",
        status: "Très utile terrain",
        detail:
          "Saisie taille opérateur ou objet de référence A4 pour convertir pixels en centimètres et mesurer les distances de portée."
      }
    ]
  },
  {
    id: "biomechanics",
    title: "2. Analyse Biomécanique et Physique",
    subtitle: "Le cœur scientifique",
    color: C.green,
    maturity: "Recherche + industrialisation",
    objective:
      "Transformer les angles détectés en indicateurs biomécaniques utiles pour la prévention.",
    items: [
      {
        name: "Compression L5-S1",
        status: "Module expert",
        detail:
          "À partir de l'angle du tronc, de la distance de charge et du poids manipulé, estimer la compression lombaire selon une logique inspirée des modèles biomécaniques de Chaffin."
      },
      {
        name: "Vitesse et accélération angulaire",
        status: "À intégrer",
        detail:
          "Calculer dθ/dt et d²θ/dt² pour détecter les mouvements rapides, saccadés ou répétitifs même quand l'amplitude reste faible."
      },
      {
        name: "Centre de gravité dynamique",
        status: "Avancé",
        detail:
          "Estimer le barycentre corporel et vérifier s'il sort de la base de sustentation pour détecter risque de chute ou compensation excessive."
      }
    ]
  },
  {
    id: "standards",
    title: "3. Protocoles et Normes Internationales",
    subtitle: "La validité HSE / ergonomie",
    color: C.amber,
    maturity: "Obligatoire pour crédibilité",
    objective:
      "Produire des scores compréhensibles par un ergonome, un HSE, un médecin du travail ou un jury académique.",
    items: [
      {
        name: "RULA / REBA automatisés",
        status: "Déjà amorcé",
        detail:
          "Évaluation posture globale et membres supérieurs selon angles, asymétrie, répétition, maintien et charge."
      },
      {
        name: "Strain Index Moore-Garg",
        status: "À ajouter",
        detail:
          "Score spécialisé membre supérieur : force, durée de l'effort, efforts/minute, posture main/poignet, vitesse de travail, durée journalière."
      },
      {
        name: "Checklist OCRA",
        status: "À ajouter",
        detail:
          "Analyse des mouvements répétitifs : fréquence, force, récupération, posture, facteurs complémentaires."
      },
      {
        name: "ISO 11226 / EN 1005-4",
        status: "À intégrer dans seuils",
        detail:
          "Seuils pour postures statiques, mouvements répétés, angles articulaires et contraintes machine."
      },
      {
        name: "Dose cumulative ACGIH",
        status: "Très important",
        detail:
          "Calculer l'exposition cumulée sur 15 min, 1 h ou une journée, au lieu d'un simple score instantané."
      }
    ]
  },
  {
    id: "human",
    title: "4. Facteurs Humains et Cognitifs",
    subtitle: "La psychologie du travail",
    color: C.violet,
    maturity: "Différenciation forte",
    objective:
      "Croiser les données caméra avec le vécu subjectif, l'environnement et la fatigue.",
    items: [
      {
        name: "Échelle de Borg",
        status: "À intégrer formulaire",
        detail:
          "Auto-évaluation de l'effort perçu de 6 à 20 après la séquence observée."
      },
      {
        name: "Questionnaire Nordique",
        status: "À intégrer",
        detail:
          "Localisation des douleurs existantes pour croiser symptômes déclarés et segments objectivement exposés."
      },
      {
        name: "Analyse environnementale",
        status: "Avancé",
        detail:
          "Détecter éclairage insuffisant via capteurs ou analyse d'image, car il favorise les postures compensatoires."
      },
      {
        name: "Fatigue neuromusculaire",
        status: "Très pertinent",
        detail:
          "Observer l'augmentation de variabilité spatiale, la baisse de précision et la dérive posturale au cours du temps."
      }
    ]
  },
  {
    id: "reporting",
    title: "5. Reporting et Aide à la Décision",
    subtitle: "Le produit final exploitable",
    color: C.orange,
    maturity: "Industriel",
    objective:
      "Ne pas seulement dire qu'il y a un risque, mais proposer quoi changer, quand et pourquoi.",
    items: [
      {
        name: "Tableau de bord de remédiation",
        status: "À renforcer",
        detail:
          "Exemple : angle cou > 20°. Recommandation : rehausser écran ou plan de contrôle de 15 cm."
      },
      {
        name: "Heatmap 4D",
        status: "Avancé",
        detail:
          "Avatar qui change de couleur selon les zones sollicitées et selon la chronologie de l'exposition."
      },
      {
        name: "Avant / Après",
        status: "Très important ROI",
        detail:
          "Comparer deux analyses pour prouver l'effet d'une formation, d'un changement de mobilier ou d'une réorganisation."
      },
      {
        name: "Anonymisation RGPD",
        status: "Obligatoire industrie",
        detail:
          "Remplacer la vidéo réelle par un squelette ou mannequin anonyme pour protéger les salariés."
      }
    ]
  },
  {
    id: "architecture",
    title: "6. Architecture Technique Cible",
    subtitle: "Stack recommandée",
    color: C.red,
    maturity: "Architecture produit",
    objective:
      "Structurer le système pour recherche, démonstration et exploitation industrielle.",
    items: [
      {
        name: "Frontend",
        status: "Next.js / React",
        detail:
          "Cockpit interactif, analyse caméra, visualisation des scores, exports et tableaux de bord."
      },
      {
        name: "Moteur IA local",
        status: "TensorFlow.js WebGL",
        detail:
          "Traitement local rapide dans le navigateur, utile pour confidentialité et fluidité."
      },
      {
        name: "Visualisation 3D",
        status: "Three.js",
        detail:
          "Avatar 3D, vecteurs de force, heatmap corporelle et visualisation anonymisée."
      },
      {
        name: "Backend scientifique",
        status: "FastAPI + OpenCV",
        detail:
          "Proxy flux IP/RTSP, stockage, calcul lourd, PDF avancé, historiques opérateurs et analyses comparatives."
      },
      {
        name: "Stockage",
        status: "PostgreSQL",
        detail:
          "Historique des analyses, tendances, sessions, opérateurs anonymisés, postes, événements temporels."
      },
      {
        name: "Export",
        status: "jsPDF / ReportLab",
        detail:
          "PDF scientifique structuré avec tableaux, graphiques, segments critiques, durées et recommandations."
      }
    ]
  }
];

function statusColor(status) {
  if (status.includes("Déjà")) return C.green;
  if (status.includes("Obligatoire")) return C.red;
  if (status.includes("Très")) return C.orange;
  if (status.includes("Avancé")) return C.violet;
  return C.cyan;
}

export default function UltraTMSScientificRoadmap() {
  return (
    <section
      style={{
        display: "grid",
        gap: 18,
        padding: 18,
        borderRadius: 30,
        border: `1px solid ${C.border}`,
        background:
          "radial-gradient(circle at top left, rgba(56,189,248,.12), transparent 32%), rgba(15,23,42,.52)",
        boxShadow: "0 24px 70px rgba(0,0,0,.32)"
      }}
    >
      <div>
        <div
          style={{
            color: C.cyan,
            fontSize: 12,
            fontWeight: 950,
            letterSpacing: ".11em",
            textTransform: "uppercase"
          }}
        >
          Ultra TMS Scientific Intelligence
        </div>

        <h2
          style={{
            margin: "8px 0 8px",
            fontSize: "clamp(26px, 3vw, 44px)",
            lineHeight: 1,
            letterSpacing: "-.04em",
            color: C.text
          }}
        >
          Architecture scientifique pour une ergonomie digitale de référence
        </h2>

        <p
          style={{
            margin: 0,
            color: C.muted,
            maxWidth: 1080,
            lineHeight: 1.7,
            fontSize: 14
          }}
        >
          Cette feuille de route transforme ErgoAI TMS en plateforme de recherche
          et d'exploitation industrielle : vision par ordinateur, biomécanique,
          normes internationales, facteurs humains, reporting scientifique et
          architecture produit.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: 14
        }}
      >
        {modules.map((module) => (
          <article
            key={module.id}
            style={{
              padding: 16,
              borderRadius: 24,
              border: `1px solid ${module.color}44`,
              background: `linear-gradient(135deg, ${module.color}14, rgba(2,6,23,.44))`,
              minHeight: 310
            }}
          >
            <div
              style={{
                color: module.color,
                fontSize: 11,
                fontWeight: 950,
                textTransform: "uppercase",
                letterSpacing: ".08em"
              }}
            >
              {module.maturity}
            </div>

            <h3
              style={{
                margin: "8px 0 4px",
                color: C.text,
                fontSize: 19,
                lineHeight: 1.15
              }}
            >
              {module.title}
            </h3>

            <div
              style={{
                color: C.muted,
                fontSize: 12,
                fontWeight: 800,
                marginBottom: 10
              }}
            >
              {module.subtitle}
            </div>

            <p
              style={{
                margin: "0 0 13px",
                color: C.muted,
                lineHeight: 1.55,
                fontSize: 12.5
              }}
            >
              {module.objective}
            </p>

            <div style={{ display: "grid", gap: 9 }}>
              {module.items.map((item) => (
                <div
                  key={item.name}
                  style={{
                    padding: 10,
                    borderRadius: 16,
                    border: `1px solid ${C.border}`,
                    background: "rgba(2,6,23,.38)"
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 8,
                      alignItems: "start"
                    }}
                  >
                    <strong
                      style={{
                        color: C.text,
                        fontSize: 12.5,
                        lineHeight: 1.3
                      }}
                    >
                      {item.name}
                    </strong>

                    <span
                      style={{
                        color: statusColor(item.status),
                        fontSize: 10,
                        fontWeight: 950,
                        whiteSpace: "nowrap"
                      }}
                    >
                      {item.status}
                    </span>
                  </div>

                  <p
                    style={{
                      margin: "6px 0 0",
                      color: C.muted,
                      fontSize: 11.5,
                      lineHeight: 1.45
                    }}
                  >
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}