export const ENHANCED_EVALUATION_SCALE = [
  {
    score: 0,
    level: "Non évalué",
    meaning: "Aucune réponse, aucune observation ou aucune preuve terrain disponible.",
    interpretation: "Ne pas conclure. Compléter par entretien, observation, vidéo ou mesure.",
    color: "rgba(148,163,184,.35)",
  },
  {
    score: 1,
    level: "Très faible",
    meaning: "Exposition rare, gêne très limitée, situation globalement acceptable.",
    interpretation: "Surveillance simple. Maintenir les bonnes pratiques.",
    color: "rgba(34,197,94,.35)",
  },
  {
    score: 2,
    level: "Faible",
    meaning: "Exposition présente mais encore maîtrisée.",
    interpretation: "Prévention légère : réglage, rappel, micro-amélioration.",
    color: "rgba(132,204,22,.38)",
  },
  {
    score: 3,
    level: "Modéré",
    meaning: "Exposition régulière, inconfort ou contrainte notable.",
    interpretation: "Action de prévention nécessaire : organisation, poste, méthode ou pause.",
    color: "rgba(245,158,11,.45)",
  },
  {
    score: 4,
    level: "Élevé",
    meaning: "Risque important, contrainte fréquente ou symptômes significatifs.",
    interpretation: "Action corrective prioritaire avec suivi court terme.",
    color: "rgba(249,115,22,.50)",
  },
  {
    score: 5,
    level: "Critique",
    meaning: "Situation critique : douleur, surcharge, fatigue ou contrainte très forte.",
    interpretation: "Intervention rapide : arrêt/ajustement, analyse approfondie, plan d’action.",
    color: "rgba(239,68,68,.58)",
  },
];

export const ENHANCED_QUESTIONNAIRE_MODELS = [
  {
    id: "karasek",
    icon: "🧠",
    title: "Karasek · Stress au travail",
    subtitle: "Demande psychologique × latitude décisionnelle × soutien social",
    color: "#f43f5e",
    appliesTo: ["stress", "mental_load", "autonomy", "social_support", "organization"],
    explanation:
      "Le modèle de Karasek explique le stress par l’équilibre entre la demande psychologique, la latitude décisionnelle et le soutien social. Le risque augmente lorsque les exigences sont élevées, l’autonomie faible et le soutien insuffisant.",
    diagnostic:
      "Situation de tension élevée si : demande forte + faible autonomie + faible soutien.",
    axes: ["Demande", "Autonomie", "Soutien"],
  },
  {
    id: "siegrist",
    icon: "⚖️",
    title: "Siegrist · Effort / Récompense",
    subtitle: "Déséquilibre entre les efforts fournis et la reconnaissance reçue",
    color: "#fb923c",
    appliesTo: ["satisfaction", "engagement", "recognition", "stress", "organization"],
    explanation:
      "Le modèle de Siegrist identifie le risque psychosocial lorsque les efforts demandés sont élevés mais que la récompense, la reconnaissance, la sécurité ou la justice organisationnelle sont faibles.",
    diagnostic:
      "Risque élevé si : effort élevé + reconnaissance faible + sentiment d’injustice.",
    axes: ["Effort", "Récompense", "Équilibre"],
  },
  {
    id: "maslach",
    icon: "🕯️",
    title: "Maslach · Burnout",
    subtitle: "Épuisement émotionnel × distance × efficacité professionnelle",
    color: "#ef4444",
    appliesTo: ["burnout", "fatigue", "stress", "engagement"],
    explanation:
      "Le modèle de Maslach lit le burnout à travers trois dimensions : épuisement émotionnel, distance/cynisme envers le travail et baisse du sentiment d’efficacité professionnelle.",
    diagnostic:
      "Alerte burnout si : fatigue durable + détachement + baisse de performance ressentie.",
    axes: ["Épuisement", "Distance", "Efficacité"],
  },
  {
    id: "nordic",
    icon: "🧍",
    title: "Questionnaire Nordique · Symptômes TMS",
    subtitle: "Localisation des douleurs par région corporelle",
    color: "#06b6d4",
    appliesTo: ["symptoms", "fatigue"],
    explanation:
      "Le questionnaire nordique permet de repérer les douleurs selon les régions corporelles : cou, épaules, coudes, poignets/mains, dos, lombaires, genoux et chevilles.",
    diagnostic:
      "Priorité si : douleur récente + gêne fonctionnelle + exposition répétée au poste.",
    axes: ["Zone", "Durée", "Gêne"],
  },
  {
    id: "rula_reba",
    icon: "🦴",
    title: "RULA / REBA · Exposition biomécanique",
    subtitle: "Posture × force × répétition × durée",
    color: "#8b5cf6",
    appliesTo: ["biomechanics", "fatigue", "symptoms"],
    explanation:
      "RULA et REBA évaluent la charge posturale liée au tronc, au cou, aux épaules, aux bras, aux poignets, aux jambes, à la force, à la répétitivité et à la durée.",
    diagnostic:
      "Action prioritaire si : posture contrainte + force + répétitivité + durée élevée.",
    axes: ["Posture", "Force", "Répétition"],
  },
  {
    id: "prescrit_reel",
    icon: "📏",
    title: "Analyse Prescrit / Réel",
    subtitle: "Fiche d’opération × activité réelle × écarts terrain",
    color: "#22c55e",
    appliesTo: ["prescrit_reel", "organization", "fatigue"],
    explanation:
      "L’analyse prescrit/réel compare le travail prévu dans la fiche d’opération avec l’activité réelle : ajustements, variabilité textile, cadence, micro-pauses et contraintes terrain.",
    diagnostic:
      "Écart critique si : le réel impose plus de gestes, plus de vitesse ou moins de récupération.",
    axes: ["Prescrit", "Réel", "Écart"],
  },
  {
    id: "physical_environment",
    icon: "🌡️",
    title: "Ambiances physiques",
    subtitle: "Éclairage × bruit × température × poussières textiles",
    color: "#a3e635",
    appliesTo: ["environment", "conditions", "fatigue"],
    explanation:
      "Les ambiances physiques influencent la fatigue, la précision, les erreurs, l’inconfort, les compensations posturales et la gêne respiratoire dans les ateliers textiles.",
    diagnostic:
      "Risque aggravé si : environnement inconfortable + baisse de précision + posture compensatoire.",
    axes: ["Mesure", "Confort", "Effet TMS"],
  },
];

export const ENHANCED_QUESTIONNAIRE_DIMENSIONS = [
  {
    id: "symptoms",
    icon: "🧍",
    label: "Symptômes TMS",
    model: "Questionnaire Nordique",
    color: "#ff4d6d",
  },
  {
    id: "biomechanics",
    icon: "🦴",
    label: "Exposition biomécanique",
    model: "RULA / REBA",
    color: "#8b5cf6",
  },
  {
    id: "prescrit_reel",
    icon: "📏",
    label: "Prescrit / Réel",
    model: "Analyse de l’activité",
    color: "#06b6d4",
  },
  {
    id: "organization",
    icon: "🏭",
    label: "Organisation du travail",
    model: "Karasek + activité réelle",
    color: "#f59e0b",
  },
  {
    id: "conditions",
    icon: "🧰",
    label: "Conditions de travail",
    model: "Ergonomie de conception",
    color: "#38bdf8",
  },
  {
    id: "environment",
    icon: "🌡️",
    label: "Ambiances physiques",
    model: "Mesures environnementales",
    color: "#22c55e",
  },
  {
    id: "satisfaction",
    icon: "😊",
    label: "Satisfaction",
    model: "Siegrist",
    color: "#a3e635",
  },
  {
    id: "engagement",
    icon: "🔥",
    label: "Engagement",
    model: "Engagement au travail",
    color: "#fb923c",
  },
  {
    id: "stress",
    icon: "⚡",
    label: "Stress",
    model: "Karasek",
    color: "#f43f5e",
  },
  {
    id: "burnout",
    icon: "🕯️",
    label: "Burnout / Épuisement",
    model: "Maslach",
    color: "#ef4444",
  },
  {
    id: "mental_load",
    icon: "🧠",
    label: "Charge mentale",
    model: "Karasek + charge cognitive",
    color: "#ec4899",
  },
  {
    id: "autonomy",
    icon: "🧭",
    label: "Autonomie",
    model: "Karasek",
    color: "#14b8a6",
  },
  {
    id: "social_support",
    icon: "🤝",
    label: "Soutien social",
    model: "Karasek",
    color: "#7c3aed",
  },
  {
    id: "recognition",
    icon: "🏅",
    label: "Reconnaissance",
    model: "Siegrist",
    color: "#eab308",
  },
  {
    id: "fatigue",
    icon: "⏱️",
    label: "Fatigue",
    model: "Fatigue drift",
    color: "#fb7185",
  },
  {
    id: "prevention",
    icon: "🛡️",
    label: "Prévention",
    model: "Hiérarchie de prévention",
    color: "#84cc16",
  },
];

export const ENHANCED_QUESTION_BANK = [
  {
    id: "sym_neck_7d",
    dimension: "symptoms",
    model: "nordic",
    source: "opérateur",
    type: "scale",
    weight: 1.2,
    text: "Douleurs cervicales au cours des 7 derniers jours",
    theory:
      "Item rattaché au Questionnaire Nordique : localisation et gêne des symptômes cervicaux.",
  },
  {
    id: "sym_shoulders_7d",
    dimension: "symptoms",
    model: "nordic",
    source: "opérateur",
    type: "scale",
    weight: 1.3,
    text: "Douleurs aux épaules au cours des 7 derniers jours",
    theory:
      "Les douleurs d’épaules peuvent être liées à l’élévation des bras, à la précision visuelle ou à la manutention textile.",
  },
  {
    id: "sym_wrists_hands",
    dimension: "symptoms",
    model: "nordic",
    source: "opérateur",
    type: "scale",
    weight: 1.5,
    text: "Douleurs aux poignets, mains ou doigts",
    theory:
      "Item critique pour le textile : répétitivité, préhension, torsion du poignet et précision manuelle.",
  },
  {
    id: "bio_trunk_flexion",
    dimension: "biomechanics",
    model: "rula_reba",
    source: "observation",
    type: "scale",
    weight: 1.5,
    text: "Tronc souvent penché vers l’avant pendant le travail",
    theory:
      "RULA/REBA : la flexion du tronc augmente la charge lombaire et la fatigue posturale.",
  },
  {
    id: "bio_wrist_deviation",
    dimension: "biomechanics",
    model: "rula_reba",
    source: "observation",
    type: "scale",
    weight: 1.6,
    text: "Poignets souvent pliés, déviés ou en torsion",
    theory:
      "Déviation du poignet : facteur de risque pour tendinites, canal carpien et surcharge main-poignet.",
  },
  {
    id: "bio_repetition",
    dimension: "biomechanics",
    model: "rula_reba",
    source: "observation",
    type: "scale",
    weight: 1.5,
    text: "Gestes répétitifs avec les mains ou les doigts",
    theory:
      "La répétitivité augmente la charge cumulative et réduit le temps de récupération musculaire.",
  },
  {
    id: "pr_match_operation_sheet",
    dimension: "prescrit_reel",
    model: "prescrit_reel",
    source: "fiche opération",
    type: "scale_reverse",
    weight: 1.4,
    text: "Le travail réel correspond à la fiche d’opération prescrite",
    theory:
      "Item inversé : plus la correspondance est forte, plus le risque d’écart prescrit/réel diminue.",
  },
  {
    id: "pr_unplanned_adjustments",
    dimension: "prescrit_reel",
    model: "prescrit_reel",
    source: "observation",
    type: "scale",
    weight: 1.5,
    text: "Ajustements non prévus fréquents pendant l’activité",
    theory:
      "Les ajustements non prévus révèlent une variabilité réelle non couverte par le prescrit.",
  },
  {
    id: "org_workload_time",
    dimension: "organization",
    model: "karasek",
    source: "opérateur",
    type: "scale_reverse",
    weight: 1.3,
    text: "Le volume de production est compatible avec le temps disponible",
    theory:
      "Item inversé lié à la demande psychologique : si le volume dépasse le temps disponible, le stress augmente.",
  },
  {
    id: "stress_fast_work",
    dimension: "stress",
    model: "karasek",
    source: "opérateur",
    type: "scale",
    weight: 1.4,
    text: "Je dois travailler très vite",
    theory:
      "Karasek : indicateur direct de demande psychologique élevée.",
  },
  {
    id: "auto_method",
    dimension: "autonomy",
    model: "karasek",
    source: "opérateur",
    type: "scale_reverse",
    weight: 1.2,
    text: "Je peux choisir la meilleure façon d’organiser ma tâche",
    theory:
      "Karasek : la latitude décisionnelle protège contre le stress lorsque la demande est élevée.",
  },
  {
    id: "support_colleagues",
    dimension: "social_support",
    model: "karasek",
    source: "opérateur",
    type: "scale_reverse",
    weight: 1.2,
    text: "Je reçois une aide suffisante de mes collègues",
    theory:
      "Karasek : le soutien social réduit l’effet délétère d’une forte demande.",
  },
  {
    id: "sat_recognition",
    dimension: "recognition",
    model: "siegrist",
    source: "opérateur",
    type: "scale_reverse",
    weight: 1.2,
    text: "Je me sens reconnu(e) pour la qualité de mon travail",
    theory:
      "Siegrist : la reconnaissance est une récompense symbolique qui équilibre l’effort.",
  },
  {
    id: "burn_emotional_exhaustion",
    dimension: "burnout",
    model: "maslach",
    source: "opérateur",
    type: "scale",
    weight: 1.5,
    text: "Je me sens émotionnellement vidé(e) par mon travail",
    theory:
      "Maslach : l’épuisement émotionnel est une dimension centrale du burnout.",
  },
  {
    id: "burn_physical_exhaustion",
    dimension: "burnout",
    model: "maslach",
    source: "opérateur",
    type: "scale",
    weight: 1.5,
    text: "Je me sens physiquement épuisé(e) en fin de journée",
    theory:
      "Burnout et fatigue : fatigue persistante, récupération insuffisante et surcharge durable.",
  },
  {
    id: "env_lighting",
    dimension: "environment",
    model: "physical_environment",
    source: "mesure environnementale",
    type: "scale_reverse",
    weight: 1.3,
    text: "L’éclairage est suffisant pour les tâches de précision",
    theory:
      "Item inversé : un éclairage suffisant réduit la fatigue visuelle et les postures compensatoires.",
  },
  {
    id: "env_noise",
    dimension: "environment",
    model: "physical_environment",
    source: "mesure environnementale",
    type: "scale",
    weight: 1.1,
    text: "Le bruit gêne la concentration ou la communication",
    theory:
      "Le bruit augmente la charge cognitive, les erreurs et la tension.",
  },
  {
    id: "env_dust_fibers",
    dimension: "environment",
    model: "physical_environment",
    source: "opérateur",
    type: "scale",
    weight: 1.3,
    text: "La poussière textile ou les fibres provoquent une gêne respiratoire",
    theory:
      "Dans le textile, la gêne respiratoire peut augmenter inconfort, stress et compensation posturale.",
  },
  {
    id: "fat_posture_drift",
    dimension: "fatigue",
    model: "maslach",
    source: "observation",
    type: "scale",
    weight: 1.4,
    text: "La posture se dégrade en fin de poste",
    theory:
      "Fatigue drift : la posture se dégrade quand les capacités de maintien diminuent dans le temps.",
  },
  {
    id: "prev_microbreaks",
    dimension: "prevention",
    model: "prescrit_reel",
    source: "interprétation ergonomique",
    type: "scale",
    weight: 1.2,
    text: "Des micro-pauses mieux organisées réduiraient la fatigue",
    theory:
      "Prévention : la récupération courte diminue la charge cumulative et la fatigue musculaire.",
  },
];

export function enhancedRiskFromScore(score, type = "scale") {
  const value = Number(score || 0);
  if (!value) return 0;
  if (type === "scale_reverse") return Math.max(0, (5 - value) * 25);
  return Math.min(100, value * 20);
}

export function enhancedRiskLabel(score) {
  if (score >= 80) return "Critique";
  if (score >= 60) return "Élevé";
  if (score >= 40) return "Modéré";
  if (score > 0) return "Faible";
  return "Non évalué";
}
