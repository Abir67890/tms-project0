"use client";

import React, { useMemo, useState } from "react";

const C = {
  bg: "#05070B",
  panel: "rgba(8,12,18,0.88)",
  soft: "rgba(255,255,255,0.055)",
  line: "rgba(255,255,255,0.14)",
  text: "#EEF5FF",
  muted: "#9FB0C7",
  accent: "#D7FF36",
  cyan: "#22D3EE",
  green: "#00FF88",
  yellow: "#FFD166",
  orange: "#FF8A3D",
  red: "#FF1744",
  violet: "#A78BFA",
  blue: "#60A5FA"
};

const qualityGovernanceModules = [
  {
    id: "stakeholders",
    title: "Stakeholder Balance Center",
    fr: "Centre d’équilibre des parties prenantes",
    objective:
      "Identifier les acteurs qui influencent la réussite qualité, ergonomie et prévention TMS.",
    score: 78,
    inputs: [
      "Pouvoir décisionnel",
      "Influence terrain",
      "Intérêt pour le projet",
      "Niveau de résistance",
      "Besoin d’information"
    ],
    outputs: [
      "Matrice pouvoir/intérêt",
      "Stratégie d’engagement",
      "Risque si acteur ignoré",
      "Plan de communication personnalisé"
    ]
  },
  {
    id: "communication",
    title: "Communication Command Plan",
    fr: "Plan de communication opérationnel",
    objective:
      "Transmettre la bonne information, au bon acteur, au bon moment, avec le bon niveau de détail.",
    score: 84,
    inputs: [
      "Public cible",
      "Message",
      "Canal",
      "Fréquence",
      "Responsable",
      "Feedback attendu"
    ],
    outputs: [
      "Score de qualité communication",
      "Calendrier de communication",
      "Alertes information manquante",
      "Traçabilité décisionnelle"
    ]
  },
  {
    id: "quality-system",
    title: "Quality Operating System",
    fr: "Système qualité opérationnel",
    objective:
      "Relier planification qualité, assurance qualité et contrôle qualité aux risques terrain.",
    score: 71,
    inputs: [
      "Critères produit",
      "Critères poste",
      "Critères ergonomiques",
      "Standards ISO",
      "Résultats contrôle"
    ],
    outputs: [
      "Plan qualité",
      "Audit processus",
      "Contrôle résultat",
      "Actions correctives"
    ]
  },
  {
    id: "change-control",
    title: "Change Control Board",
    fr: "Comité de maîtrise du changement",
    objective:
      "Évaluer chaque changement avant application selon impact coût, délai, qualité, TMS et opérateur.",
    score: 63,
    inputs: [
      "Demande de changement",
      "Cause",
      "Impact qualité",
      "Impact coût",
      "Impact délai",
      "Impact TMS"
    ],
    outputs: [
      "Décision CCB",
      "Test pilote",
      "Validation terrain",
      "Standardisation"
    ]
  },
  {
    id: "time-cost",
    title: "Time-Cost Decision Lab",
    fr: "Laboratoire décisionnel coût-délai",
    objective:
      "Choisir entre crashing, fast tracking ou approche hybride selon budget, risque et urgence.",
    score: 69,
    inputs: [
      "Urgence délai",
      "Budget disponible",
      "Risque qualité",
      "Risque TMS",
      "Risque rework"
    ],
    outputs: [
      "Stratégie recommandée",
      "Risque associé",
      "Conditions de réussite",
      "Plan de suivi"
    ]
  },
  {
    id: "evm",
    title: "Earned Value & Prevention ROI",
    fr: "Valeur acquise et ROI prévention",
    objective:
      "Suivre coût, délai, avancement et rentabilité des actions qualité/prévention.",
    score: 69,
    inputs: [
      "BAC",
      "PV",
      "EV",
      "AC",
      "Coût de non-qualité",
      "Coût de prévention"
    ],
    outputs: [
      "CPI",
      "SPI",
      "Coût non-qualité",
      "ROI prévention",
      "Alerte budget/délai"
    ]
  },
  {
    id: "critical-path",
    title: "Critical Path Intelligence",
    fr: "Intelligence du chemin critique",
    objective:
      "Identifier les tâches sans marge qui peuvent retarder tout le projet qualité/TMS.",
    score: 58,
    inputs: [
      "Activités",
      "Durées",
      "Dépendances",
      "Responsables",
      "Marge",
      "Risques"
    ],
    outputs: [
      "Chemin critique",
      "Tâches bloquantes",
      "Marge disponible",
      "Actions de rattrapage"
    ]
  }
];

const stakeholders = [
  {
    name: "Direction générale",
    role: "Arbitrage stratégique",
    power: 95,
    interest: 78,
    influence: 92,
    resistance: 28,
    authority: "Décision budget / priorités",
    risk: "Sans soutien direction, les actions restent locales et non standardisées.",
    strategy: "Synthèse ROI, coût non-qualité, risques TMS et gains attendus."
  },
  {
    name: "Responsable production",
    role: "Organisation des flux",
    power: 88,
    interest: 84,
    influence: 90,
    resistance: 42,
    authority: "Validation planning et cadence",
    risk: "Risque de refus si les actions semblent ralentir la production.",
    strategy: "Relier ergonomie, cadence soutenable, retouches et performance."
  },
  {
    name: "Responsable qualité",
    role: "Conformité produit",
    power: 82,
    interest: 88,
    influence: 85,
    resistance: 30,
    authority: "Standards qualité / contrôle",
    risk: "Qualité limitée au contrôle final sans prévention en amont.",
    strategy: "Relier défauts, reprises, causes terrain et poste de travail."
  },
  {
    name: "HSE / ergonomie",
    role: "Prévention TMS",
    power: 76,
    interest: 94,
    influence: 80,
    resistance: 20,
    authority: "Recommandations prévention",
    risk: "Analyse TMS non intégrée aux décisions de production.",
    strategy: "Scores TMS, observation réelle, suivi actions et validation terrain."
  },
  {
    name: "Chefs d’atelier",
    role: "Relais opérationnel",
    power: 72,
    interest: 86,
    influence: 88,
    resistance: 38,
    authority: "Application terrain",
    risk: "Les actions ne sont pas appliquées si elles ne sont pas praticables.",
    strategy: "Impliquer dès le diagnostic, tests pilotes et standardisation."
  },
  {
    name: "Opérateurs repassage",
    role: "Travail réel",
    power: 55,
    interest: 96,
    influence: 82,
    resistance: 48,
    authority: "Acceptation usage réel",
    risk: "Les recommandations seront rejetées ou contournées.",
    strategy: "Observation réelle + entretien + feedback avant validation."
  },
  {
    name: "Maintenance",
    role: "Réglages et aménagements",
    power: 68,
    interest: 70,
    influence: 72,
    resistance: 32,
    authority: "Réglages outils / machines",
    risk: "Retard d’aménagement, solutions non maintenables.",
    strategy: "Inclure dans CCB, définir délais, pièces, réglages et maintenance."
  },
  {
    name: "Clients stratégiques",
    role: "Exigences qualité / délais",
    power: 86,
    interest: 62,
    influence: 78,
    resistance: 22,
    authority: "Pression qualité/délai",
    risk: "Pression délai entraînant accélération non maîtrisée.",
    strategy: "Communiquer qualité durable, délais réalistes et prévention rework."
  }
];

const communicationPlan = [
  {
    audience: "Direction",
    need: "Décision",
    message: "ROI, coût non-qualité, risques TMS, priorités",
    channel: "Dashboard + PDF exécutif",
    frequency: "Mensuel / alerte critique",
    owner: "Qualité + HSE",
    feedback: "Validation budget / arbitrage",
    risk: "Décisions retardées"
  },
  {
    audience: "Production",
    need: "Organisation",
    message: "Impact cadence, flux, ressources, planning",
    channel: "Réunion qualité-production",
    frequency: "Hebdomadaire",
    owner: "Responsable production",
    feedback: "Plan d’action terrain",
    risk: "Actions non applicables"
  },
  {
    audience: "Qualité",
    need: "Contrôle causes",
    message: "Défauts, reprises, causes, actions correctives",
    channel: "QRQC + cockpit",
    frequency: "Quotidien / hebdomadaire",
    owner: "Responsable qualité",
    feedback: "Clôture NC / suivi défauts",
    risk: "Rework non maîtrisé"
  },
  {
    audience: "HSE / ergonomie",
    need: "Prévention",
    message: "Scores TMS, exposition, fatigue, posture",
    channel: "Rapport ergonomique + vidéo",
    frequency: "Après observation",
    owner: "Ergonome / HSE",
    feedback: "Validation recommandations",
    risk: "Actions TMS ignorées"
  },
  {
    audience: "Opérateurs",
    need: "Action simple",
    message: "Consignes visuelles, gestes sûrs, micro-pauses",
    channel: "Brief atelier + fiche poste",
    frequency: "Quotidien / après changement",
    owner: "Chef d’atelier",
    feedback: "Retour usage réel",
    risk: "Contournement des standards"
  },
  {
    audience: "Maintenance",
    need: "Réglages",
    message: "Hauteurs, outils, supports, état machines",
    channel: "Ticket maintenance + CCB",
    frequency: "Selon action",
    owner: "Maintenance",
    feedback: "Réalisation + date",
    risk: "Blocage aménagement"
  }
];

const qualitySystem = [
  {
    level: "Plan Quality",
    question: "Qu’est-ce qu’on veut garantir avant de commencer ?",
    items: [
      "Critères ergonomiques du poste",
      "Standards qualité produit",
      "Critères sécurité",
      "Cadence réaliste",
      "Confort opérateur",
      "Exigences client",
      "Seuils TMS acceptables",
      "Protocole observation vidéo"
    ],
    example:
      "Plan qualité coupe : tissu correctement positionné, zone de portée réduite, table dégagée, flexion tronc limitée, outil accessible, contrôle dimensionnel intégré."
  },
  {
    level: "Quality Assurance",
    question: "Est-ce que le processus permet réellement d’atteindre la qualité ?",
    items: [
      "Audit terrain",
      "Observation réelle",
      "Conformité au standard",
      "Formation opérateur",
      "Disponibilité outils",
      "Clarté consigne",
      "Cohérence prescrit/réel",
      "Prévention avant défaut"
    ],
    example:
      "Si l’opérateur doit se pencher pour atteindre la matière, ce n’est pas seulement postural : c’est une non-qualité de conception du poste."
  },
  {
    level: "Quality Control",
    question: "Est-ce que le résultat final est conforme ?",
    items: [
      "Défaut produit",
      "Défaut dimensionnel",
      "Reprise",
      "Retard",
      "TMS signalé",
      "Fatigue élevée",
      "Écart cadence",
      "Écart posture"
    ],
    example:
      "La qualité ne doit pas être seulement contrôlée à la fin. Elle doit être conçue dès le poste de travail."
  }
];

const changeWorkflow = [
  "Demande de changement",
  "Description du problème terrain",
  "Cause probable",
  "Impact qualité",
  "Impact TMS",
  "Impact coût",
  "Impact délai",
  "Impact opérateur",
  "Décision CCB",
  "Test pilote",
  "Validation terrain",
  "Standardisation"
];

const changeRequests = [
  {
    change: "Changement hauteur table",
    quality: "Réduit défauts de coupe",
    cost: "Investissement poste",
    delay: "Achat / installation",
    tms: "Réduit flexion tronc",
    operator: "Améliore confort",
    decision: "Approved with pilot test",
    owner: "Maintenance + HSE",
    deadline: "14 jours"
  },
  {
    change: "Augmenter cadence sans pause",
    quality: "Risque erreurs",
    cost: "Gain court terme",
    delay: "Réduit délai apparent",
    tms: "Augmente risque TMS",
    operator: "Fatigue élevée",
    decision: "Rejected",
    owner: "Production",
    deadline: "Immédiat"
  },
  {
    change: "Contrôle visuel ajouté couture",
    quality: "Améliore détection défaut",
    cost: "Temps cycle augmenté",
    delay: "Risque retard",
    tms: "Cou fléchi plus longtemps",
    operator: "Charge mentale",
    decision: "Need more data",
    owner: "Qualité",
    deadline: "7 jours"
  },
  {
    change: "Support textile latéral",
    quality: "Moins plis / retouches",
    cost: "Faible à moyen",
    delay: "Installation rapide",
    tms: "Réduit portée et épaule",
    operator: "Meilleure stabilité",
    decision: "Approved",
    owner: "Méthodes",
    deadline: "10 jours"
  }
];

const timeCostRules = [
  {
    condition: "Budget disponible + urgence délai élevée",
    strategy: "Crashing",
    interpretation:
      "Ajouter ressources : opérateur finition, table contrôle, support textile, maintenance rapide."
  },
  {
    condition: "Budget limité + risques acceptables",
    strategy: "Fast Tracking",
    interpretation:
      "Réaliser en parallèle : contrôle pendant production, préparation matière pendant réglage, formation pendant pilote."
  },
  {
    condition: "Qualité critique + incertitude élevée",
    strategy: "Éviter Fast Tracking",
    interpretation:
      "Risque de rework, confusion, erreurs et surcharge opérateur."
  },
  {
    condition: "TMS élevé + cadence élevée",
    strategy: "Ne pas accélérer sans réaménagement",
    interpretation:
      "Prioriser correction poste avant accélération."
  }
];

const evmData = {
  BAC: 32000,
  PV: 18000,
  EV: 15500,
  AC: 20500,
  preventionInvestment: 8500,
  avoidedCost: 17400,
  reworkCost: 6200,
  delayCost: 4800,
  absenteeismRiskCost: 6400
};

const criticalPathTasks = [
  {
    task: "Observation terrain",
    dependency: "Démarrage",
    duration: 3,
    float: 0,
    owner: "Ergonome",
    risk: "Disponibilité atelier",
    action: "Planifier créneaux production"
  },
  {
    task: "Analyse risques TMS",
    dependency: "Observation terrain",
    duration: 4,
    float: 0,
    owner: "HSE / ergonomie",
    risk: "Vidéo insuffisante",
    action: "Prévoir capture complémentaire"
  },
  {
    task: "Validation recommandations",
    dependency: "Analyse risques TMS",
    duration: 3,
    float: 0,
    owner: "Production + Qualité",
    risk: "Désaccord coût/délai",
    action: "CCB court avec ROI"
  },
  {
    task: "Achat tables réglables",
    dependency: "Validation recommandations",
    duration: 14,
    float: 0,
    owner: "Achats + direction",
    risk: "Retard fournisseur",
    action: "Solution temporaire support réglable"
  },
  {
    task: "Modification poste",
    dependency: "Achat tables réglables",
    duration: 4,
    float: 0,
    owner: "Maintenance",
    risk: "Indisponibilité machine",
    action: "Intervention hors cadence critique"
  },
  {
    task: "Test pilote",
    dependency: "Modification poste",
    duration: 5,
    float: 0,
    owner: "Chef atelier + opérateur référent",
    risk: "Refus usage réel",
    action: "Feedback opérateur avant standardisation"
  },
  {
    task: "Formation opérateurs",
    dependency: "Test pilote",
    duration: 2,
    float: 1,
    owner: "Production + HSE",
    risk: "Compréhension faible",
    action: "Fiche visuelle poste"
  },
  {
    task: "Standardisation",
    dependency: "Formation opérateurs",
    duration: 2,
    float: 0,
    owner: "Qualité",
    risk: "Retour ancien standard",
    action: "Audit terrain après 2 semaines"
  }
];

const pmbok8QualityLayer = {
  title: "PMBOK 8 Value Governance",
  subtitle: "Du livrable à la valeur mesurable pour SBM Tunisie.",
  definition: {
    oldProject:
      "Ancienne logique : le projet est un effort temporaire pour créer un produit, service ou résultat.",
    newProject:
      "Nouvelle logique : le projet est un effort temporaire pour créer de la valeur.",
    valueChain: [
      {
        level: "Output",
        label: "Livrable produit",
        example: "Dashboard TMS, rapport qualité, module vidéo, questionnaire."
      },
      {
        level: "Outcome",
        label: "Résultat d’usage",
        example:
          "Décisions plus rapides, risques visibles, postes mieux organisés, communication claire."
      },
      {
        level: "Value",
        label: "Valeur entreprise",
        example:
          "Réduction TMS, baisse des reprises, meilleure qualité, performance durable."
      }
    ]
  },
  domains: [
    {
      id: "governance",
      label: "Governance",
      fr: "Gouvernance",
      description:
        "Décisions, arbitrages, responsabilités et validation des changements qualité/TMS.",
      score: 74
    },
    {
      id: "scope",
      label: "Scope",
      fr: "Périmètre",
      description:
        "Définition claire de ce qui est analysé : poste, activité, vidéo, environnement, questionnaire.",
      score: 69
    },
    {
      id: "schedule",
      label: "Schedule",
      fr: "Planning",
      description:
        "Organisation des observations, analyses, tests, formations et validations.",
      score: 58
    },
    {
      id: "finance",
      label: "Finance",
      fr: "Finances",
      description:
        "Budget prévention, coût de non-qualité, ROI, CPI/SPI et investissement durable.",
      score: 63
    },
    {
      id: "stakeholders",
      label: "Stakeholders",
      fr: "Parties prenantes",
      description:
        "Direction, production, qualité, HSE, opérateurs, maintenance, clients et fournisseurs.",
      score: 81
    },
    {
      id: "resources",
      label: "Resources",
      fr: "Ressources",
      description:
        "Machines, outils, capteurs, temps terrain, logiciels, ergonomiste et opérateurs.",
      score: 66
    },
    {
      id: "risk",
      label: "Risk",
      fr: "Risques",
      description:
        "Risques TMS, qualité, délai, résistance au changement, sécurité et fatigue.",
      score: 77
    }
  ],
  principles: [
    {
      id: "holistic",
      label: "Holistic View",
      fr: "Vision systémique",
      description:
        "Analyser le système complet : poste, activité, matière, cadence, qualité, organisation et opérateur."
    },
    {
      id: "value",
      label: "Focus on Value",
      fr: "Orientation valeur",
      description:
        "Chaque action doit créer une valeur mesurable : prévention, qualité, performance ou santé."
    },
    {
      id: "quality",
      label: "Embed Quality",
      fr: "Qualité intégrée",
      description:
        "La qualité doit être conçue dès le poste de travail, pas seulement contrôlée à la fin."
    },
    {
      id: "leader",
      label: "Accountable Leader",
      fr: "Responsabilité claire",
      description:
        "Chaque décision et chaque action doivent avoir un responsable identifié."
    },
    {
      id: "sustainability",
      label: "Sustainability",
      fr: "Durabilité",
      description:
        "Les solutions doivent réduire durablement fatigue, gaspillage, reprises et risques TMS."
    },
    {
      id: "culture",
      label: "Empowered Culture",
      fr: "Culture participative",
      description:
        "Les opérateurs participent à l’observation, au diagnostic, au test et à la validation."
    }
  ],
  processGroups: [
    {
      id: "initiating",
      label: "Initiating",
      fr: "Démarrage",
      count: 3,
      actions: [
        "Identifier le problème qualité/TMS",
        "Identifier les parties prenantes",
        "Définir la valeur attendue"
      ]
    },
    {
      id: "planning",
      label: "Planning",
      fr: "Planification",
      count: 15,
      actions: [
        "Définir le périmètre poste/activité",
        "Planifier les observations terrain",
        "Définir les critères qualité",
        "Définir les critères ergonomiques",
        "Planifier la communication",
        "Planifier les ressources",
        "Planifier les coûts",
        "Planifier les délais",
        "Identifier les risques",
        "Définir les seuils d’alerte",
        "Définir les livrables",
        "Planifier les formations",
        "Préparer les questionnaires",
        "Préparer le contrôle qualité",
        "Préparer la validation terrain"
      ]
    },
    {
      id: "executing",
      label: "Executing",
      fr: "Exécution",
      count: 12,
      actions: [
        "Observer l’activité réelle",
        "Collecter vidéos, photos et documents",
        "Réaliser les entretiens opérateurs",
        "Analyser les postures",
        "Analyser l’environnement",
        "Analyser la qualité produit",
        "Tester les recommandations",
        "Réorganiser le poste",
        "Former les opérateurs",
        "Communiquer les décisions",
        "Appliquer les changements validés",
        "Mettre à jour les standards"
      ]
    },
    {
      id: "monitoring",
      label: "Monitoring & Controlling",
      fr: "Surveillance et maîtrise",
      count: 8,
      actions: [
        "Suivre le score TMS",
        "Suivre le score qualité",
        "Suivre CPI/SPI",
        "Suivre les retards",
        "Suivre les résistances terrain",
        "Suivre les écarts prescrit/réel",
        "Suivre les changements non validés",
        "Suivre les actions correctives"
      ]
    },
    {
      id: "closing",
      label: "Closing",
      fr: "Clôture",
      count: 2,
      actions: ["Valider les résultats", "Capitaliser les leçons apprises"]
    }
  ],
  additions: [
    {
      id: "ai",
      label: "Artificial Intelligence",
      fr: "Intelligence artificielle",
      description:
        "Utiliser l’IA pour analyser vidéos, photos, documents, risques, recommandations et tendances."
    },
    {
      id: "sustainability",
      label: "Sustainability",
      fr: "Durabilité",
      description:
        "Mesurer l’impact durable : santé, énergie, gaspillage, absentéisme, qualité et performance."
    },
    {
      id: "pmo",
      label: "PMO",
      fr: "Bureau de pilotage",
      description:
        "Structurer la gouvernance, les décisions, les standards, les indicateurs et la capitalisation."
    }
  ]
};

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(value) || 0));
}

function scoreColor(score) {
  if (score >= 81) return C.red;
  if (score >= 61) return C.orange;
  if (score >= 41) return C.yellow;
  return C.green;
}

function scoreLabel(score) {
  if (score >= 81) return "Critique";
  if (score >= 61) return "Élevé";
  if (score >= 41) return "Significatif";
  if (score >= 21) return "Modéré";
  return "Faible";
}

function average(values) {
  if (!values.length) return 0;
  return Math.round(values.reduce((sum, v) => sum + v, 0) / values.length);
}

function computeCommunicationScore() {
  const clarity = 84;
  const recipient = 88;
  const channel = 76;
  const timing = 72;
  const feedback = 68;
  return average([clarity, recipient, channel, timing, feedback]);
}

function computeEvm(data) {
  const CPI = data.AC ? data.EV / data.AC : 0;
  const SPI = data.PV ? data.EV / data.PV : 0;
  const preventionROI = data.preventionInvestment
    ? data.avoidedCost / data.preventionInvestment
    : 0;

  return {
    CPI,
    SPI,
    preventionROI,
    qualityCost:
      data.reworkCost + data.delayCost + data.absenteeismRiskCost,
    status:
      CPI < 1 && SPI < 1
        ? "Surcoût + retard"
        : CPI < 1
          ? "Surcoût"
          : SPI < 1
            ? "Retard"
            : "Conforme"
  };
}

function exportJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json"
  });

  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();

  URL.revokeObjectURL(a.href);
}

export default function QualityGovernanceIntelligencePage() {
  const [activeModuleId, setActiveModuleId] = useState("stakeholders");

  const activeModule = useMemo(() => {
    return (
      qualityGovernanceModules.find((module) => module.id === activeModuleId) ||
      qualityGovernanceModules[0]
    );
  }, [activeModuleId]);

  const governanceScore = useMemo(() => {
    return average(qualityGovernanceModules.map((module) => module.score));
  }, []);

  const communicationScore = computeCommunicationScore();
  const evm = computeEvm(evmData);

  const report = useMemo(() => {
    return {
      generatedAt: new Date().toISOString(),
      title: "Quality Governance Intelligence Center",
      positioning:
        "De la qualité produit à la qualité du travail réel.",
      subtitle:
        "Pilotage qualité, parties prenantes, communication, changements, coûts, délais et prévention TMS.",
      governanceScore,
      communicationScore,
      qualityGovernanceModules,
      stakeholders,
      communicationPlan,
      qualitySystem,
      changeWorkflow,
      changeRequests,
      timeCostRules,
      evm: {
        input: evmData,
        result: evm
      },
      criticalPathTasks,
      pmbok8QualityLayer
    };
  }, [governanceScore, communicationScore, evm]);

  function handleExportJson() {
    exportJson("quality_governance_intelligence_center.json", report);
  }

  function handlePrintPdf() {
    window.print();
  }

  return (
    <main style={styles.page}>
      <style>{`
        @media print {
          body {
            background: white !important;
          }

          .no-print {
            display: none !important;
          }

          .print-card {
            break-inside: avoid;
            background: white !important;
            color: #111 !important;
            border: 1px solid #999 !important;
            box-shadow: none !important;
          }

          .print-text {
            color: #111 !important;
          }
        }
      `}</style>

      <section style={styles.hero} className="print-card">
        <div>
          <div style={styles.kicker}>QUALITY GOVERNANCE INTELLIGENCE CENTER</div>
          <h1 style={styles.heroTitle}>
            De la qualité produit à la qualité du travail réel
          </h1>
          <p style={styles.heroText}>
            Pilotage qualité, parties prenantes, communication, changements,
            coûts, délais, valeur PMBOK 8 et prévention TMS. Cette section
            transforme la qualité en système de pilotage vivant : exigences
            client, risques terrain, décisions projet, coûts de non-qualité,
            changements d’organisation et actions de prévention ergonomique.
          </p>
        </div>

        <div style={styles.heroScore}>
          <span style={styles.kpiLabel}>Governance Score</span>
          <strong style={{ color: scoreColor(governanceScore), fontSize: 64 }}>
            {governanceScore}%
          </strong>
          <p style={styles.muted}>
            {scoreLabel(governanceScore)} · qualité gouvernée dès la décision,
            construite dans le processus, vérifiée dans le travail réel.
          </p>
        </div>
      </section>

      <section style={styles.topActions} className="no-print">
        <button style={styles.button} type="button" onClick={handleExportJson}>
          Export JSON
        </button>
        <button style={styles.button} type="button" onClick={handlePrintPdf}>
          Export PDF
        </button>
      </section>

      <section style={styles.grid6}>
        {qualityGovernanceModules.slice(0, 6).map((module) => (
          <article key={module.id} style={styles.card} className="print-card">
            <div>
              <h3 style={styles.cardTitle}>{module.title}</h3>
              <p style={styles.muted}>{module.fr}</p>
              <p style={styles.cardText}>{module.objective}</p>
            </div>
            <div style={styles.metricBlock}>
              <strong style={{ color: scoreColor(module.score), fontSize: 34 }}>
                {module.score}%
              </strong>
              <span style={styles.muted}>maturité / discipline</span>
            </div>
          </article>
        ))}
      </section>

      <section style={styles.twoCol}>
        <article style={styles.card} className="print-card">
          <h2 style={styles.sectionTitle}>1. Architecture générale</h2>
          <Tree />
        </article>

        <article style={styles.card} className="print-card">
          <h2 style={styles.sectionTitle}>2. Module actif</h2>

          <div style={styles.tabGrid} className="no-print">
            {qualityGovernanceModules.map((module) => (
              <button
                key={module.id}
                type="button"
                onClick={() => setActiveModuleId(module.id)}
                style={{
                  ...styles.tabButton,
                  border:
                    activeModuleId === module.id
                      ? `2px solid ${C.accent}`
                      : `1px solid ${C.line}`,
                  background:
                    activeModuleId === module.id
                      ? "rgba(215,255,54,0.12)"
                      : C.soft
                }}
              >
                {module.title}
              </button>
            ))}
          </div>

          <div style={styles.moduleFocus}>
            <div style={styles.kicker}>{activeModule.title}</div>
            <h3 style={styles.focusTitle}>{activeModule.fr}</h3>
            <p style={styles.cardText}>{activeModule.objective}</p>

            <div style={styles.twoColMini}>
              <ListBlock title="Inputs" items={activeModule.inputs} />
              <ListBlock title="Outputs" items={activeModule.outputs} />
            </div>
          </div>
        </article>
      </section>

      <section style={styles.card} className="print-card">
        <h2 style={styles.sectionTitle}>3. Stakeholder Balance Center</h2>
        <p style={styles.cardText}>
          Identifier qui influence la réussite du projet qualité/TMS, qui doit
          être informé, qui doit décider, et qui peut bloquer la mise en œuvre.
        </p>

        <div style={styles.matrixWrap}>
          <StakeholderMatrix />
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  {[
                    "Stakeholder",
                    "Rôle",
                    "Power",
                    "Interest",
                    "Resistance",
                    "Authority",
                    "Risk if ignored",
                    "Engagement strategy"
                  ].map((h) => (
                    <th key={h} style={styles.th}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stakeholders.map((s) => (
                  <tr key={s.name}>
                    <td style={styles.tdStrong}>{s.name}</td>
                    <td style={styles.td}>{s.role}</td>
                    <td style={styles.td}>{s.power}</td>
                    <td style={styles.td}>{s.interest}</td>
                    <td style={styles.td}>{s.resistance}</td>
                    <td style={styles.td}>{s.authority}</td>
                    <td style={styles.td}>{s.risk}</td>
                    <td style={styles.td}>{s.strategy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section style={styles.card} className="print-card">
        <h2 style={styles.sectionTitle}>4. Communication Command Plan</h2>
        <p style={styles.cardText}>
          Assurer que la bonne information arrive à la bonne personne, au bon
          moment, avec le bon niveau de détail.
        </p>

        <div style={styles.kpiGrid}>
          <Kpi label="Communication Quality Score" value={`${communicationScore}%`} color={scoreColor(communicationScore)} />
          <Kpi label="Canaux actifs" value="9" color={C.cyan} />
          <Kpi label="Feedback attendu" value="6 audiences" color={C.violet} />
          <Kpi label="Risque information manquante" value="maîtrisé" color={C.accent} />
        </div>

        <Table
          headers={[
            "Audience",
            "Need",
            "Message",
            "Channel",
            "Frequency",
            "Owner",
            "Feedback",
            "Risk if missing"
          ]}
          rows={communicationPlan.map((r) => [
            r.audience,
            r.need,
            r.message,
            r.channel,
            r.frequency,
            r.owner,
            r.feedback,
            r.risk
          ])}
        />
      </section>

      <section style={styles.card} className="print-card">
        <h2 style={styles.sectionTitle}>5. Quality Operating System</h2>
        <p style={styles.cardText}>
          La qualité ne doit pas être seulement contrôlée à la fin. Elle doit
          être planifiée, assurée et contrôlée dans le travail réel.
        </p>

        <div style={styles.threeCol}>
          {qualitySystem.map((item) => (
            <article key={item.level} style={styles.innerCard}>
              <div style={styles.kicker}>{item.level}</div>
              <h3 style={styles.cardTitle}>{item.question}</h3>
              <ul style={styles.ul}>
                {item.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
              <p style={styles.example}>{item.example}</p>
            </article>
          ))}
        </div>
      </section>

      <section style={styles.card} className="print-card">
        <h2 style={styles.sectionTitle}>6. Change Control Board</h2>
        <p style={styles.cardText}>
          Tout changement sur poste, méthode, cadence, outil, planning, matière
          ou organisation doit être évalué avant application. Scope creep
          ergonomique = petits changements successifs qui augmentent la charge
          réelle sans décision officielle.
        </p>

        <Flow steps={changeWorkflow} />

        <Table
          headers={[
            "Change request",
            "Quality impact",
            "Cost impact",
            "Delay impact",
            "TMS impact",
            "Operator impact",
            "Decision",
            "Owner",
            "Deadline"
          ]}
          rows={changeRequests.map((r) => [
            r.change,
            r.quality,
            r.cost,
            r.delay,
            r.tms,
            r.operator,
            r.decision,
            r.owner,
            r.deadline
          ])}
        />
      </section>

      <section style={styles.twoCol}>
        <article style={styles.card} className="print-card">
          <h2 style={styles.sectionTitle}>7. Time–Cost Decision Lab</h2>
          <p style={styles.cardText}>
            Choisir Crashing, Fast Tracking ou approche prudente selon budget,
            risque qualité, risque TMS, urgence délai et rework.
          </p>

          <div style={{ display: "grid", gap: 10 }}>
            {timeCostRules.map((rule) => (
              <article key={rule.condition} style={styles.innerCard}>
                <div style={styles.kicker}>{rule.strategy}</div>
                <strong>{rule.condition}</strong>
                <p style={styles.muted}>{rule.interpretation}</p>
              </article>
            ))}
          </div>
        </article>

        <article style={styles.card} className="print-card">
          <h2 style={styles.sectionTitle}>8. Earned Value & Budget Control</h2>

          <div style={styles.kpiGrid}>
            <Kpi label="BAC" value={`${evmData.BAC} DT`} color={C.cyan} />
            <Kpi label="CPI = EV / AC" value={evm.CPI.toFixed(2)} color={evm.CPI < 1 ? C.red : C.green} />
            <Kpi label="SPI = EV / PV" value={evm.SPI.toFixed(2)} color={evm.SPI < 1 ? C.orange : C.green} />
            <Kpi label="Prevention ROI" value={evm.preventionROI.toFixed(2)} color={evm.preventionROI >= 1 ? C.green : C.red} />
            <Kpi label="Cost of Poor Quality" value={`${evm.qualityCost} DT`} color={C.orange} />
            <Kpi label="Status" value={evm.status} color={C.accent} />
          </div>

          <p style={styles.cardText}>
            Une table réglable ou un support textile ne doit pas être traité
            comme une simple dépense : c’est un investissement qualité,
            prévention, cadence soutenable et réduction des reprises.
          </p>
        </article>
      </section>

      <section style={styles.card} className="print-card">
        <h2 style={styles.sectionTitle}>9. Critical Path & Delay Intelligence</h2>
        <p style={styles.cardText}>
          Identifier les tâches qui bloquent réellement le délai qualité et
          prévention. Si une tâche critique est en retard, le projet entier
          prend du retard.
        </p>

        <CriticalPathTimeline />

        <Table
          headers={[
            "Task",
            "Dependency",
            "Duration",
            "Float",
            "Owner",
            "Risk",
            "Corrective action"
          ]}
          rows={criticalPathTasks.map((task) => [
            task.task,
            task.dependency,
            `${task.duration} jours`,
            task.float,
            task.owner,
            task.risk,
            task.action
          ])}
        />
      </section>

      <PMBOK8QualityLayer data={pmbok8QualityLayer} />

      <section style={styles.card} className="print-card">
        <h2 style={styles.sectionTitle}>10. Executive Quality Actions</h2>
        <p style={styles.bigStatement}>
          La qualité durable ne se contrôle pas seulement à la sortie.
          Elle se gouverne dès la décision, se construit dans le processus,
          et se vérifie dans le travail réel.
        </p>

        <div style={styles.threeCol}>
          <ExecutiveDecision
            title="Décision P1"
            subtitle="Tester supports textiles et table réglable sur poste coupe/repassage."
            metric="14 jours"
          />
          <ExecutiveDecision
            title="Décision P2"
            subtitle="Installer CCB terrain pour tout changement cadence, méthode ou contrôle."
            metric="CCB"
          />
          <ExecutiveDecision
            title="Décision P3"
            subtitle="Lier défauts qualité, TMS, retouches, coût et ROI prévention."
            metric="ROI"
          />
        </div>
      </section>
    </main>
  );
}

function Tree() {
  const nodes = [
    "1. Stakeholder Balance Center",
    "2. Communication Command Plan",
    "3. Quality Operating System",
    "4. Change Control Board",
    "5. Time–Cost Decision Lab",
    "6. Earned Value & Budget Control",
    "7. Critical Path & Delay Intelligence",
    "8. Executive Quality Actions"
  ];

  return (
    <div style={styles.tree}>
      <strong>SBM Quality Governance Intelligence</strong>
      {nodes.map((node) => (
        <div key={node} style={styles.treeNode}>
          {node}
        </div>
      ))}
    </div>
  );
}

function ListBlock({ title, items }) {
  return (
    <div style={styles.innerCard}>
      <div style={styles.kicker}>{title}</div>
      <ul style={styles.ul}>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function StakeholderMatrix() {
  const quadrants = [
    {
      title: "Manage Closely",
      subtitle: "Forte influence + fort intérêt",
      examples: "Direction, production, qualité, HSE",
      color: C.red
    },
    {
      title: "Keep Satisfied",
      subtitle: "Forte influence + faible intérêt",
      examples: "Finance, clients stratégiques",
      color: C.orange
    },
    {
      title: "Keep Informed",
      subtitle: "Faible influence + fort intérêt",
      examples: "Opérateurs, représentants du personnel",
      color: C.cyan
    },
    {
      title: "Monitor",
      subtitle: "Faible influence + faible intérêt",
      examples: "Acteurs indirects",
      color: C.muted
    }
  ];

  return (
    <div style={styles.matrix}>
      {quadrants.map((q) => (
        <article key={q.title} style={{ ...styles.matrixCell, borderColor: q.color }}>
          <strong style={{ color: q.color }}>{q.title}</strong>
          <span>{q.subtitle}</span>
          <p>{q.examples}</p>
        </article>
      ))}
    </div>
  );
}

function Flow({ steps }) {
  return (
    <div style={styles.flowWrap}>
      {steps.map((step, index) => (
        <div key={step} style={styles.flowStep}>
          <span>{index + 1}</span>
          <strong>{step}</strong>
        </div>
      ))}
    </div>
  );
}

function Table({ headers, rows }) {
  return (
    <div style={styles.tableWrap}>
      <table style={styles.table}>
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header} style={styles.th}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {row.map((cell, i) => (
                <td key={i} style={i === 0 ? styles.tdStrong : styles.td}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Kpi({ label, value, color }) {
  return (
    <div style={styles.kpi}>
      <span style={styles.kpiLabel}>{label}</span>
      <strong style={{ color }}>{value}</strong>
    </div>
  );
}

function CriticalPathTimeline() {
  return (
    <div style={styles.timeline}>
      {criticalPathTasks.map((task, index) => (
        <div key={task.task} style={styles.timelineItem}>
          <div style={styles.timelineDot}>{index + 1}</div>
          <div>
            <strong>{task.task}</strong>
            <p style={styles.muted}>
              {task.duration} jours · Float {task.float} · {task.owner}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

function PMBOK8QualityLayer({ data }) {
  return (
    <section style={styles.card} className="print-card">
      <div style={styles.kicker}>PMBOK 8 · VALUE GOVERNANCE</div>
      <h2 style={styles.heroTitle}>Du livrable à la valeur mesurable</h2>
      <p style={styles.cardText}>
        Cette couche transforme la qualité en système de gouvernance : elle
        relie valeur, domaines de performance, principes, processus, IA,
        durabilité et pilotage PMO.
      </p>

      <div style={styles.valueChain}>
        {data.definition.valueChain.map((item) => (
          <article key={item.level} style={styles.innerCard}>
            <div style={styles.kicker}>{item.level}</div>
            <h3 style={styles.cardTitle}>{item.label}</h3>
            <p style={styles.muted}>{item.example}</p>
          </article>
        ))}
      </div>

      <h3 style={styles.sectionSubtitle}>7 domaines PMBOK 8 adaptés à SBM</h3>
      <div style={styles.domainGrid}>
        {data.domains.map((domain) => (
          <article key={domain.id} style={styles.domainCard}>
            <div>
              <span style={styles.kicker}>{domain.label}</span>
              <h3 style={styles.cardTitle}>{domain.fr}</h3>
              <p style={styles.muted}>{domain.description}</p>
            </div>
            <strong style={{ color: scoreColor(domain.score), fontSize: 32 }}>
              {domain.score}%
            </strong>
          </article>
        ))}
      </div>

      <h3 style={styles.sectionSubtitle}>6 principes de gouvernance</h3>
      <div style={styles.threeCol}>
        {data.principles.map((principle) => (
          <article key={principle.id} style={styles.innerCard}>
            <div style={{ ...styles.kicker, color: C.violet }}>{principle.label}</div>
            <h3 style={styles.cardTitle}>{principle.fr}</h3>
            <p style={styles.muted}>{principle.description}</p>
          </article>
        ))}
      </div>

      <h3 style={styles.sectionSubtitle}>40 Quality Governance Actions</h3>
      <div style={styles.processGrid}>
        {data.processGroups.map((group) => (
          <article key={group.id} style={styles.innerCard}>
            <div style={styles.processCount}>{group.count}</div>
            <h3 style={styles.cardTitle}>{group.label}</h3>
            <p style={styles.muted}>{group.fr}</p>
            <ul style={styles.ul}>
              {group.actions.map((action) => (
                <li key={action}>{action}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <h3 style={styles.sectionSubtitle}>Focus Areas · IA · Sustainability · PMO</h3>
      <div style={styles.threeCol}>
        {data.additions.map((item) => (
          <article key={item.id} style={styles.innerCard}>
            <div style={styles.kicker}>{item.label}</div>
            <h3 style={styles.cardTitle}>{item.fr}</h3>
            <p style={styles.muted}>{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function ExecutiveDecision({ title, subtitle, metric }) {
  return (
    <article style={styles.innerCard}>
      <div style={styles.kicker}>{title}</div>
      <p style={styles.cardText}>{subtitle}</p>
      <strong style={{ color: C.accent, fontSize: 34 }}>{metric}</strong>
    </article>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    padding: 22,
    color: C.text,
    fontFamily: "Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
    background:
      "radial-gradient(circle at top left, rgba(215,255,54,.12), transparent 32%), radial-gradient(circle at top right, rgba(34,211,238,.13), transparent 30%), linear-gradient(135deg,#05070B,#0A1020 50%,#05070B)"
  },
  hero: {
    border: `1px solid ${C.line}`,
    borderRadius: 34,
    background:
      "radial-gradient(circle at 20% 0%, rgba(215,255,54,.12), transparent 34%), radial-gradient(circle at 90% 10%, rgba(34,211,238,.14), transparent 30%), linear-gradient(145deg, rgba(15,23,42,.96), rgba(2,6,23,.96))",
    boxShadow: "0 30px 100px rgba(0,0,0,.42)",
    padding: 28,
    display: "grid",
    gridTemplateColumns: "1.2fr .8fr",
    gap: 22,
    alignItems: "center"
  },
  kicker: {
    display: "inline-flex",
    padding: "7px 10px",
    borderRadius: 999,
    color: C.accent,
    background: "rgba(215,255,54,.10)",
    border: "1px solid rgba(215,255,54,.28)",
    fontSize: 11,
    fontWeight: 950,
    letterSpacing: "0.08em",
    textTransform: "uppercase"
  },
  heroTitle: {
    margin: "14px 0 8px",
    color: C.text,
    fontSize: "clamp(34px, 5vw, 68px)",
    lineHeight: 0.96,
    letterSpacing: "-0.06em"
  },
  heroText: {
    margin: 0,
    color: C.muted,
    lineHeight: 1.75,
    maxWidth: 1050
  },
  heroScore: {
    border: `1px solid ${C.line}`,
    borderRadius: 28,
    background: C.soft,
    padding: 18
  },
  topActions: {
    marginTop: 14,
    display: "flex",
    gap: 10,
    justifyContent: "flex-end"
  },
  button: {
    border: "1px solid rgba(215,255,54,.45)",
    borderRadius: 14,
    background: "rgba(215,255,54,.12)",
    color: C.text,
    padding: "10px 14px",
    fontWeight: 900,
    cursor: "pointer"
  },
  grid6: {
    marginTop: 18,
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 14
  },
  twoCol: {
    marginTop: 18,
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 18
  },
  threeCol: {
    marginTop: 14,
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 14
  },
  twoColMini: {
    marginTop: 14,
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 12
  },
  card: {
    marginTop: 18,
    border: `1px solid ${C.line}`,
    borderRadius: 30,
    background:
      "linear-gradient(145deg, rgba(255,255,255,.075), rgba(255,255,255,.025))",
    boxShadow: "0 24px 80px rgba(0,0,0,.36)",
    padding: 22
  },
  innerCard: {
    border: `1px solid ${C.line}`,
    borderRadius: 22,
    background: C.soft,
    padding: 16
  },
  cardTitle: {
    margin: "8px 0",
    fontSize: 18,
    color: C.text
  },
  cardText: {
    color: C.muted,
    lineHeight: 1.65,
    fontSize: 14
  },
  muted: {
    color: C.muted,
    lineHeight: 1.55,
    fontSize: 13
  },
  metricBlock: {
    marginTop: 14,
    paddingTop: 12,
    borderTop: `1px solid ${C.line}`
  },
  sectionTitle: {
    margin: "0 0 10px",
    fontSize: 26,
    letterSpacing: "-0.03em"
  },
  sectionSubtitle: {
    margin: "24px 0 10px",
    fontSize: 20
  },
  tree: {
    display: "grid",
    gap: 8,
    color: C.text
  },
  treeNode: {
    marginLeft: 18,
    padding: "10px 12px",
    border: `1px solid ${C.line}`,
    borderRadius: 14,
    background: C.soft,
    color: C.muted
  },
  tabGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 8,
    marginBottom: 14
  },
  tabButton: {
    color: C.text,
    borderRadius: 14,
    padding: 10,
    textAlign: "left",
    fontWeight: 850,
    cursor: "pointer"
  },
  moduleFocus: {
    border: `1px solid ${C.line}`,
    borderRadius: 24,
    background: "rgba(0,0,0,.16)",
    padding: 16
  },
  focusTitle: {
    fontSize: 24,
    margin: "10px 0 8px"
  },
  ul: {
    margin: "10px 0 0",
    paddingLeft: 18,
    color: C.muted,
    lineHeight: 1.55,
    fontSize: 13
  },
  example: {
    marginTop: 14,
    color: C.accent,
    lineHeight: 1.55,
    fontSize: 13
  },
  matrixWrap: {
    display: "grid",
    gridTemplateColumns: "minmax(280px,.45fr) minmax(0,1fr)",
    gap: 16,
    marginTop: 16
  },
  matrix: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 10
  },
  matrixCell: {
    border: `1px solid ${C.line}`,
    borderRadius: 20,
    padding: 14,
    background: C.soft,
    minHeight: 150
  },
  tableWrap: {
    overflowX: "auto",
    marginTop: 14
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: 900
  },
  th: {
    textAlign: "left",
    padding: "10px 9px",
    borderBottom: `1px solid ${C.line}`,
    color: C.accent,
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: ".08em"
  },
  td: {
    padding: "11px 9px",
    borderBottom: `1px solid ${C.line}`,
    color: C.muted,
    fontSize: 12,
    lineHeight: 1.45,
    verticalAlign: "top"
  },
  tdStrong: {
    padding: "11px 9px",
    borderBottom: `1px solid ${C.line}`,
    color: C.text,
    fontSize: 12,
    fontWeight: 850,
    verticalAlign: "top"
  },
  kpiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 10,
    marginTop: 14,
    marginBottom: 14
  },
  kpi: {
    border: `1px solid ${C.line}`,
    borderRadius: 18,
    background: C.soft,
    padding: 14
  },
  kpiLabel: {
    display: "block",
    color: C.muted,
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: ".08em",
    marginBottom: 6
  },
  flowWrap: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(160px,1fr))",
    gap: 10,
    marginTop: 16,
    marginBottom: 16
  },
  flowStep: {
    border: `1px solid ${C.line}`,
    borderRadius: 18,
    background: C.soft,
    padding: 12,
    minHeight: 88
  },
  timeline: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(190px,1fr))",
    gap: 10,
    marginTop: 16,
    marginBottom: 16
  },
  timelineItem: {
    border: `1px solid ${C.line}`,
    borderRadius: 18,
    background: C.soft,
    padding: 12,
    display: "flex",
    gap: 10
  },
  timelineDot: {
    width: 34,
    height: 34,
    borderRadius: 12,
    background: "rgba(215,255,54,.12)",
    border: "1px solid rgba(215,255,54,.34)",
    color: C.accent,
    display: "grid",
    placeItems: "center",
    fontWeight: 950,
    flex: "0 0 auto"
  },
  valueChain: {
    marginTop: 18,
    display: "grid",
    gridTemplateColumns: "repeat(3,minmax(0,1fr))",
    gap: 14
  },
  domainGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(7, minmax(160px, 1fr))",
    gap: 12,
    overflowX: "auto"
  },
  domainCard: {
    border: `1px solid ${C.line}`,
    borderRadius: 22,
    background: C.soft,
    padding: 16,
    minHeight: 230,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between"
  },
  processGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(5, minmax(210px,1fr))",
    gap: 14,
    overflowX: "auto"
  },
  processCount: {
    width: 54,
    height: 54,
    borderRadius: 18,
    display: "grid",
    placeItems: "center",
    background: "rgba(215,255,54,.12)",
    border: "1px solid rgba(215,255,54,.34)",
    color: C.accent,
    fontSize: 26,
    fontWeight: 950
  },
  bigStatement: {
    color: C.text,
    fontSize: "clamp(24px, 3vw, 42px)",
    lineHeight: 1.1,
    letterSpacing: "-0.04em",
    maxWidth: 1100
  }
};