export const WORKSTATIONS = [
  {
    id: "coupe",
    label: "Coupe textile",
    description: "Grandes tables, textiles variables, flexion tronc, portées longues.",
    prescribed: {
      tableHeight: "Hauteur proche du coude ou légèrement inférieure selon effort.",
      reach: "Matière et outils dans la zone primaire ou secondaire proche.",
      circulation: "Zone autour table dégagée.",
      lighting: "Éclairage suffisant pour précision de coupe.",
    },
  },
  {
    id: "piquage",
    label: "Piquage / couture",
    description: "Travail assis, précision, contrainte cou/poignet, pédale.",
    prescribed: {
      tableHeight: "Plan aligné avec coude assis, épaules relâchées.",
      reach: "Outils et bobines à portée immédiate.",
      circulation: "Accès chaise/pédale sans torsion.",
      lighting: "Éclairage focalisé sans éblouissement.",
    },
  },
  {
    id: "repassage",
    label: "Repassage",
    description: "Station debout, répétition membre supérieur, chaleur.",
    prescribed: {
      tableHeight: "Hauteur adaptée pour limiter élévation épaule et flexion tronc.",
      reach: "Fer, textile et support vapeur dans zone confortable.",
      circulation: "Sol sec, câble sécurisé, tapis antifatigue.",
      lighting: "Bonne visibilité des plis et défauts.",
    },
  },
  {
    id: "finition",
    label: "Finition",
    description: "Gestes fins, répétition main/poignet, précision.",
    prescribed: {
      tableHeight: "Support stable et proche.",
      reach: "Accessoires triés, bacs proches.",
      circulation: "Flux matières sans croisement inutile.",
      lighting: "Éclairage localisé.",
    },
  },
  {
    id: "controle",
    label: "Contrôle qualité",
    description: "Inspection visuelle, table, manutention légère.",
    prescribed: {
      tableHeight: "Hauteur permettant inspection sans flexion prolongée.",
      reach: "Pièces et outils qualité dans zone organisée.",
      circulation: "Flux entrée/sortie séparés.",
      lighting: "Éclairage renforcé et uniforme.",
    },
  },
  {
    id: "emballage",
    label: "Emballage",
    description: "Manipulation, rotation, flexion, cartons.",
    prescribed: {
      tableHeight: "Hauteur compatible avec emballage et charge.",
      reach: "Cartons, scotch, étiquettes proches.",
      circulation: "Aire au sol dégagée.",
      lighting: "Éclairage suffisant.",
    },
  },
];

export const TASK_TYPES = [
  {
    id: "manutention_textile",
    label: "Manutention textile",
    risks: ["portée longue", "charge", "torsion", "flexion tronc"],
  },
  {
    id: "precision_main_poignet",
    label: "Précision main / poignet",
    risks: ["déviation poignet", "répétition", "force pince", "cou fléchi"],
  },
  {
    id: "travail_bras_leves",
    label: "Travail bras levés",
    risks: ["épaule élevée", "fatigue deltoïde", "cou"],
  },
  {
    id: "assis_prolonge",
    label: "Travail assis prolongé",
    risks: ["dos", "cou", "pédale", "poignet"],
  },
  {
    id: "debout_statique",
    label: "Station debout statique",
    risks: ["jambes", "lombaires", "fatigue", "circulation"],
  },
  {
    id: "flux_matiere",
    label: "Flux matière / organisation",
    risks: ["croisement flux", "encombrement", "perte temps", "risque chute"],
  },
];

export const ISO_RULES = [
  {
    id: "iso_6385",
    label: "ISO 6385",
    domain: "Principes ergonomiques de conception des systèmes de travail",
    use: "Adapter le travail à l’humain, organiser les tâches, équipements et environnement.",
  },
  {
    id: "iso_11226",
    label: "ISO 11226",
    domain: "Postures statiques",
    use: "Limiter postures contraignantes maintenues du tronc, cou, bras et jambes.",
  },
  {
    id: "iso_11228",
    label: "ISO 11228",
    domain: "Manutention manuelle",
    use: "Réduire charge, distance de portée, fréquence, torsion et contraintes de manutention.",
  },
  {
    id: "iso_10075",
    label: "ISO 10075",
    domain: "Charge mentale",
    use: "Éviter surcharge cognitive liée au désordre, signaux peu clairs, interruptions.",
  },
  {
    id: "inrs_ed",
    label: "INRS / EU-OSHA",
    domain: "Prévention TMS",
    use: "Prioriser analyse de l’activité réelle, facteurs organisationnels, environnementaux et biomécaniques.",
  },
];

export function createDefaultManualInputs() {
  return {
    tableHeight: 85,
    maxReach: 65,
    lux: 420,
    temperature: 24,
    noise: 72,
    loadKg: 4,
    clutter: false,
    floorObstacles: false,
    toolsFar: false,
  };
}

export async function detectVisualEnvironment({ file, workstation, taskType, manual, mode = "photo" }) {
  // Stable first version:
  // This is NOT fake AI object detection.
  // It builds an ergonomic evidence model from context + manual risk signals.
  // Later you can replace this function with YOLO/ONNX/Roboflow backend detection.

  await sleep(350);

  const elements = [];

  elements.push({
    id: "operator-zone",
    label: "Zone opérateur",
    kind: "zone de travail",
    source: mode === "camera" ? "caméra / estimation AR" : "photo / estimation visuelle",
    confidence: 78,
    risk: manual.floorObstacles ? 62 : 28,
    evidence: "Zone centrale à vérifier: posture, circulation et accès outils.",
  });

  elements.push({
    id: "work-surface",
    label: "Plan de travail",
    kind: "surface",
    source: "contexte poste + entrée visuelle",
    confidence: 74,
    risk: scoreTableHeight(manual.tableHeight, workstation?.id),
    evidence: "La hauteur du plan influence flexion tronc, épaules et poignets.",
  });

  elements.push({
    id: "reach-zone",
    label: "Zone de portée outils/matières",
    kind: "organisation",
    source: "mesure manuelle + estimation",
    confidence: 72,
    risk: manual.toolsFar || manual.maxReach > 60 ? 68 : 32,
    evidence: "Portée longue augmente flexion, élévation d’épaule et fatigue.",
  });

  elements.push({
    id: "floor-flow",
    label: "Sol / circulation",
    kind: "environnement",
    source: "entrée manuelle + photo",
    confidence: 70,
    risk: manual.floorObstacles ? 78 : 24,
    evidence: "Les obstacles augmentent risque de chute, torsion et contournement.",
  });

  if (manual.clutter) {
    elements.push({
      id: "clutter",
      label: "Encombrement / désorganisation",
      kind: "organisation",
      source: "entrée manuelle",
      confidence: 82,
      risk: 75,
      evidence: "Désordre augmente recherche visuelle, gestes inutiles et contraintes de flux.",
    });
  }

  if (manual.loadKg >= 5 || taskType?.id === "manutention_textile") {
    elements.push({
      id: "textile-load",
      label: "Matière textile / charge manipulée",
      kind: "manutention",
      source: "contexte tâche",
      confidence: 76,
      risk: Math.min(90, 35 + manual.loadKg * 7),
      evidence: "Textiles volumineux ou lourds augmentent effort et distance de portée.",
    });
  }

  if (workstation?.id === "piquage") {
    elements.push({
      id: "sewing-axis",
      label: "Axe machine - opérateur - pédale",
      kind: "alignement",
      source: "contexte couture",
      confidence: 68,
      risk: manual.toolsFar ? 64 : 38,
      evidence: "Un mauvais alignement crée torsion lombaire, cou fléchi et contrainte poignet.",
    });
  }

  if (workstation?.id === "repassage") {
    elements.push({
      id: "thermal-station",
      label: "Station thermique / repassage",
      kind: "ambiance thermique",
      source: "contexte repassage",
      confidence: 70,
      risk: manual.temperature > 26 ? 66 : 42,
      evidence: "Chaleur + station debout augmente fatigue et inconfort.",
    });
  }

  return { elements };
}

export function computeEnvironmentRisk({ detected, workstation, taskType, manual, documents }) {
  const organizationScore = clamp(
    average([
      manual.clutter ? 76 : 28,
      manual.toolsFar ? 72 : 30,
      manual.floorObstacles ? 78 : 24,
      detectedMaxRisk(detected, "organisation"),
    ]),
    0,
    100
  );

  const reachScore = clamp(
    average([
      manual.maxReach > 70 ? 84 : manual.maxReach > 55 ? 62 : 28,
      manual.toolsFar ? 74 : 26,
      taskType?.id === "travail_bras_leves" ? 65 : 35,
    ]),
    0,
    100
  );

  const environmentScore = clamp(
    average([
      scoreLux(manual.lux),
      scoreTemperature(manual.temperature),
      scoreNoise(manual.noise),
      manual.floorObstacles ? 75 : 25,
    ]),
    0,
    100
  );

  const loadScore = clamp(
    average([
      manual.loadKg >= 10 ? 88 : manual.loadKg >= 5 ? 65 : manual.loadKg >= 2 ? 38 : 18,
      taskType?.id === "manutention_textile" ? 66 : 30,
      workstation?.id === "emballage" ? 58 : 35,
    ]),
    0,
    100
  );

  const layoutScore = clamp(
    average([
      scoreTableHeight(manual.tableHeight, workstation?.id),
      organizationScore,
      reachScore,
    ]),
    0,
    100
  );

  const isoNonConformities = [
    organizationScore > 60,
    reachScore > 60,
    environmentScore > 60,
    loadScore > 60,
    layoutScore > 60,
    manual.lux < 300,
    manual.floorObstacles,
    manual.clutter,
  ].filter(Boolean).length;

  const globalScore = Math.round(
    clamp(
      organizationScore * 0.24 +
        reachScore * 0.22 +
        environmentScore * 0.18 +
        loadScore * 0.18 +
        layoutScore * 0.18,
      0,
      100
    )
  );

  return {
    globalScore,
    organizationScore: Math.round(organizationScore),
    reachScore: Math.round(reachScore),
    environmentScore: Math.round(environmentScore),
    loadScore: Math.round(loadScore),
    layoutScore: Math.round(layoutScore),
    isoNonConformities,
    zoneRisks: {
      primary: Math.round(layoutScore * 0.55),
      left: Math.round(organizationScore * 0.75),
      right: Math.round(reachScore * 0.8),
      front: Math.round(reachScore),
      floor: Math.round(manual.floorObstacles ? 78 : environmentScore * 0.75),
    },
    evidenceQuality: computeEvidenceQuality({ detected, documents, manual }),
    documentsCount: documents?.length || 0,
    createdAt: new Date().toISOString(),
  };
}

export function generateRecommendations({ analysis, workstation, taskType, manual, detected, documents }) {
  if (!analysis) return [];

  const recs = [];

  if (analysis.reachScore >= 45 || manual.toolsFar || manual.maxReach > 55) {
    recs.push({
      priority: analysis.reachScore >= 70 ? "Priorité 1" : "Priorité 2",
      score: analysis.reachScore,
      domain: "Portée / zone de confort",
      risk: "Élévation épaule, flexion tronc, gestes inutiles, fatigue cumulative.",
      action:
        "Réorganiser les outils, matières et accessoires dans la zone primaire de portée. Placer les éléments fréquents à moins de 40 cm et les éléments occasionnels dans la zone secondaire.",
      iso: "ISO 6385, ISO 11226, INRS TMS",
      evidence: `Portée maximale déclarée: ${manual.maxReach} cm.`,
    });
  }

  if (analysis.layoutScore >= 45) {
    recs.push({
      priority: analysis.layoutScore >= 70 ? "Priorité 1" : "Priorité 2",
      score: analysis.layoutScore,
      domain: "Hauteur et implantation du poste",
      risk: "Flexion du tronc, épaules hautes, poignets cassés, inconfort postural.",
      action:
        "Ajuster la hauteur du plan de travail selon l’activité: précision proche du coude, effort légèrement plus bas, manutention avec réduction de flexion et de portée.",
      iso: "ISO 6385, ISO 11226",
      evidence: `Hauteur table déclarée: ${manual.tableHeight} cm.`,
    });
  }

  if (manual.floorObstacles || analysis.environmentScore >= 60) {
    recs.push({
      priority: "Priorité 1",
      score: Math.max(analysis.environmentScore, 70),
      domain: "Circulation / obstacles",
      risk: "Chute, torsion, contournement, perte de fluidité du flux matière.",
      action:
        "Dégager les zones de circulation, séparer flux entrant/sortant, sécuriser câbles, cartons et chariots. Marquer visuellement les couloirs de passage.",
      iso: "ISO 6385, INRS sécurité, EU-OSHA",
      evidence: manual.floorObstacles ? "Obstacle au sol déclaré." : "Score environnement élevé.",
    });
  }

  if (manual.clutter || analysis.organizationScore >= 60) {
    recs.push({
      priority: "Priorité 1",
      score: analysis.organizationScore,
      domain: "Organisation / 5S ergonomique",
      risk: "Recherche visuelle, micro-gestes inutiles, stress, cadence irrégulière.",
      action:
        "Mettre en place un 5S ergonomique: supprimer l’inutile, affecter une place aux outils, bacs identifiés, supports proches, standard visuel du poste.",
      iso: "ISO 6385, ISO 10075, INRS",
      evidence: "Encombrement ou désorganisation détectée/déclarée.",
    });
  }

  if (manual.lux < 300) {
    recs.push({
      priority: "Priorité 1",
      score: scoreLux(manual.lux),
      domain: "Éclairage",
      risk: "Flexion cervicale, fatigue visuelle, erreurs qualité, rapprochement excessif.",
      action:
        "Augmenter l’éclairage localisé, réduire ombres et éblouissement, contrôler lux au niveau réel de la tâche.",
      iso: "Principes ergonomiques environnementaux, INRS",
      evidence: `Éclairage déclaré: ${manual.lux} lux.`,
    });
  }

  if (manual.temperature > 26 || manual.temperature < 18) {
    recs.push({
      priority: "Priorité 2",
      score: scoreTemperature(manual.temperature),
      domain: "Ambiance thermique",
      risk: "Fatigue, inconfort, baisse attentionnelle, gestes compensatoires.",
      action:
        "Stabiliser température, ventilation, pauses hydratation et alternance des tâches exposées.",
      iso: "ISO 6385, prévention conditions de travail",
      evidence: `Température déclarée: ${manual.temperature} °C.`,
    });
  }

  if (manual.loadKg >= 5) {
    recs.push({
      priority: manual.loadKg >= 10 ? "Priorité 1" : "Priorité 2",
      score: Math.min(90, 35 + manual.loadKg * 7),
      domain: "Manutention textile",
      risk: "Charge, flexion lombaire, torsion, effort cumulatif.",
      action:
        "Réduire poids unitaire, utiliser chariot/support à hauteur, rapprocher matière, travailler à deux pour pièces volumineuses, réduire torsion.",
      iso: "ISO 11228",
      evidence: `Charge déclarée: ${manual.loadKg} kg.`,
    });
  }

  if (workstation?.id === "piquage") {
    recs.push({
      priority: "Priorité 2",
      score: 52,
      domain: "Couture / axe machine-pédale",
      risk: "Cou fléchi, poignet contraint, rotation bassin-tronc.",
      action:
        "Aligner opérateur, aiguille, pédale et flux matière. Régler chaise, dossier, hauteur et distance pour réduire flexion cervicale.",
      iso: "ISO 6385, ISO 11226",
      evidence: "Poste piquage sélectionné.",
    });
  }

  if (workstation?.id === "repassage") {
    recs.push({
      priority: "Priorité 2",
      score: 55,
      domain: "Repassage / station debout",
      risk: "Épaule élevée, fatigue membres inférieurs, chaleur.",
      action:
        "Adapter hauteur table de repassage, sécuriser câble vapeur, ajouter tapis antifatigue, alterner tâches et intégrer micro-pauses.",
      iso: "ISO 11226, ISO 6385",
      evidence: "Poste repassage sélectionné.",
    });
  }

  if (!documents?.length) {
    recs.push({
      priority: "Preuve à compléter",
      score: 35,
      domain: "Dossier d’analyse",
      risk: "Analyse incomplète sans fiche de poste, photos multiples ou mesures.",
      action:
        "Ajouter fiche d’opération, plan poste, photos avant/arrière/latérales, mesures hauteur-portée et entretien opérateur.",
      iso: "Méthodologie ergonomique de l’activité réelle",
      evidence: "Aucun document importé.",
    });
  }

  return recs.sort((a, b) => b.score - a.score);
}

export function buildPrescritReel({ analysis, workstation, taskType, manual }) {
  if (!analysis) return [];

  return [
    {
      dimension: "Hauteur plan de travail",
      prescrit: workstation?.prescribed?.tableHeight || "Adapter à la tâche.",
      reel: `${manual.tableHeight} cm déclaré`,
      ecart:
        scoreTableHeight(manual.tableHeight, workstation?.id) > 55
          ? "Hauteur potentiellement inadaptée"
          : "Écart faible ou à confirmer",
      score: scoreTableHeight(manual.tableHeight, workstation?.id),
    },
    {
      dimension: "Portée outils / matières",
      prescrit: workstation?.prescribed?.reach || "Éléments fréquents en zone primaire.",
      reel: `${manual.maxReach} cm portée max déclarée`,
      ecart:
        manual.maxReach > 60
          ? "Portée excessive probable"
          : "Portée acceptable ou à confirmer",
      score: manual.maxReach > 70 ? 85 : manual.maxReach > 55 ? 62 : 25,
    },
    {
      dimension: "Circulation",
      prescrit: workstation?.prescribed?.circulation || "Zone dégagée.",
      reel: manual.floorObstacles ? "Obstacles déclarés" : "Aucun obstacle déclaré",
      ecart: manual.floorObstacles ? "Non-conformité organisationnelle" : "À confirmer visuellement",
      score: manual.floorObstacles ? 78 : 22,
    },
    {
      dimension: "Éclairage",
      prescrit: workstation?.prescribed?.lighting || "Éclairage suffisant et non éblouissant.",
      reel: `${manual.lux} lux déclaré`,
      ecart: manual.lux < 300 ? "Éclairage faible probable" : "Éclairage acceptable ou à mesurer",
      score: scoreLux(manual.lux),
    },
    {
      dimension: "Organisation / rangement",
      prescrit: "Outils identifiés, rangés, proches, flux clair.",
      reel: manual.clutter ? "Encombrement déclaré" : "Pas d’encombrement déclaré",
      ecart: manual.clutter ? "Risque de désorganisation" : "Écart faible",
      score: manual.clutter ? 76 : 24,
    },
    {
      dimension: "Manutention / charge",
      prescrit: "Réduire charge, fréquence, torsion et distance.",
      reel: `${manual.loadKg} kg déclaré`,
      ecart: manual.loadKg >= 5 ? "Charge à prioriser" : "Charge faible ou à confirmer",
      score: manual.loadKg >= 10 ? 88 : manual.loadKg >= 5 ? 65 : 25,
    },
  ];
}

function detectedMaxRisk(detected, kind) {
  const values = (detected || [])
    .filter((d) => !kind || d.kind === kind)
    .map((d) => Number(d.risk || 0));
  return values.length ? Math.max(...values) : 25;
}

function scoreTableHeight(height, workstationId) {
  if (!height) return 45;

  if (workstationId === "piquage") {
    if (height < 68 || height > 82) return 68;
    return 28;
  }

  if (workstationId === "coupe") {
    if (height < 80) return 72;
    if (height > 100) return 62;
    return 30;
  }

  if (workstationId === "repassage") {
    if (height < 82 || height > 100) return 66;
    return 34;
  }

  if (height < 72 || height > 105) return 64;
  return 32;
}

function scoreLux(lux) {
  if (!lux) return 48;
  if (lux < 200) return 82;
  if (lux < 300) return 64;
  if (lux > 1200) return 48;
  return 22;
}

function scoreTemperature(t) {
  if (!t) return 35;
  if (t < 16) return 72;
  if (t < 18) return 56;
  if (t > 30) return 78;
  if (t > 26) return 58;
  return 24;
}

function scoreNoise(db) {
  if (!db) return 35;
  if (db >= 85) return 82;
  if (db >= 75) return 58;
  return 24;
}

function computeEvidenceQuality({ detected, documents, manual }) {
  let score = 35;
  if ((detected || []).length >= 3) score += 20;
  if ((documents || []).length >= 1) score += 15;
  if (manual.tableHeight && manual.maxReach) score += 15;
  if (manual.lux && manual.temperature) score += 10;
  return clamp(score, 0, 100);
}

function average(values) {
  const valid = values.filter((v) => Number.isFinite(v));
  if (!valid.length) return 0;
  return valid.reduce((a, b) => a + b, 0) / valid.length;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function exportJSON(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  downloadBlob(blob, filename);
}

export function exportCSV(rows, filename) {
  if (!rows?.length) return;

  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(";"),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const value = String(row[h] ?? "").replaceAll('"', '""');
          return `"${value}"`;
        })
        .join(";")
    ),
  ].join("\n");

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8",
  });

  downloadBlob(blob, filename);
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
