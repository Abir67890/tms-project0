const DEFAULT_OPERATION_SHEETS = {
  textile_coupe: {
    id: "textile_coupe",
    label: "Coupe textile",
    expectedCycleSec: 42,
    expectedCadencePerMin: 1.43,
    prescribedPosture: "Tronc neutre, épaules basses, poignets proches du neutre, flexions limitées.",
    expectedReach: "Zone de préhension principale < 40 cm, éviter les extensions répétées.",
    expectedSteps: [
      "Préparer le tissu",
      "Aligner selon repères",
      "Stabiliser la matière",
      "Couper selon patron",
      "Contrôler bord",
      "Évacuer pièce",
    ],
  },

  textile_repassage: {
    id: "textile_repassage",
    label: "Repassage textile",
    expectedCycleSec: 35,
    expectedCadencePerMin: 1.71,
    prescribedPosture: "Station debout stable, alternance appuis, épaules relâchées, poignet non cassé.",
    expectedReach: "Fer utilisé dans une zone proche du corps, éviter les poussées longues bras tendu.",
    expectedSteps: [
      "Positionner tissu",
      "Lisser la zone",
      "Passer le fer",
      "Contrôler pli",
      "Réajuster si nécessaire",
      "Transférer pièce",
    ],
  },

  textile_assemblage: {
    id: "textile_assemblage",
    label: "Assemblage / piquage",
    expectedCycleSec: 28,
    expectedCadencePerMin: 2.14,
    prescribedPosture: "Assise stable, dos soutenu, épaules détendues, poignets alignés avec l’avant-bras.",
    expectedReach: "Commandes et tissu dans la zone proche, éviter élévation prolongée des coudes.",
    expectedSteps: [
      "Positionner les pièces",
      "Aligner bord",
      "Guider sous aiguille",
      "Piquer",
      "Contrôler couture",
      "Évacuer pièce",
    ],
  },

  textile_controle: {
    id: "textile_controle",
    label: "Contrôle qualité",
    expectedCycleSec: 30,
    expectedCadencePerMin: 2,
    prescribedPosture: "Cou neutre autant que possible, alternance regard proche/loin, tronc non fléchi durablement.",
    expectedReach: "Pièce inspectée dans zone centrale, éviter torsions répétées.",
    expectedSteps: [
      "Recevoir pièce",
      "Déplier",
      "Inspecter couture",
      "Identifier défaut",
      "Classer conformité",
      "Transmettre pièce",
    ],
  },

  textile_emballage: {
    id: "textile_emballage",
    label: "Emballage",
    expectedCycleSec: 38,
    expectedCadencePerMin: 1.58,
    prescribedPosture: "Tronc droit, charge proche du corps, flexion limitée, rotation évitée.",
    expectedReach: "Matériel d’emballage à portée directe, éviter rotations et prises éloignées.",
    expectedSteps: [
      "Recevoir produit",
      "Plier",
      "Insérer dans emballage",
      "Fermer",
      "Étiqueter",
      "Déposer",
    ],
  },
};

function safeNumber(value, fallback = null) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function round2(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.round(n * 100) / 100;
}

function normalizeStationName(value = "") {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function inferOperationSheetKey({ station, scenario, task, filename } = {}) {
  const text = normalizeStationName([station, scenario, task, filename].filter(Boolean).join(" "));

  if (text.includes("coupe") || text.includes("cut")) return "textile_coupe";
  if (text.includes("repass") || text.includes("iron")) return "textile_repassage";
  if (
    text.includes("assembl") ||
    text.includes("piqu") ||
    text.includes("couture") ||
    text.includes("sewing") ||
    text.includes("ourlet")
  ) {
    return "textile_assemblage";
  }
  if (text.includes("control") || text.includes("controle") || text.includes("quality")) {
    return "textile_controle";
  }
  if (text.includes("emball") || text.includes("pack")) return "textile_emballage";

  return "textile_assemblage";
}

export function getDefaultOperationSheet(key) {
  return DEFAULT_OPERATION_SHEETS[key] || DEFAULT_OPERATION_SHEETS.textile_assemblage;
}

export function extractObservedFromVideoAnalysis(input = {}) {
  const root = input || {};
  const analysis = root.analysis || root.result || root.upload || root || {};
  const summary = analysis.scientific_summary || root.scientific_summary || {};
  const result = analysis.result || root.result || analysis || {};

  const observedCycleSec =
    safeNumber(result.cycle_time_sec) ??
    safeNumber(result.observed_cycle_sec) ??
    safeNumber(result.avg_cycle_sec) ??
    safeNumber(summary.cycle_time_sec) ??
    safeNumber(summary.observed_cycle_sec) ??
    safeNumber(root.cycle_time_sec);

  const observedCadencePerMin =
    safeNumber(result.cadence_per_min) ??
    safeNumber(result.frequency_per_min) ??
    safeNumber(summary.cadence_per_min) ??
    safeNumber(summary.frequency_per_min) ??
    safeNumber(root.cadence_per_min);

  const heatmap = summary.heatmap || result.heatmap || root.heatmap || {};
  const topSegments = Array.isArray(summary.top_segments)
    ? summary.top_segments
    : Array.isArray(result.top_segments)
      ? result.top_segments
      : [];

  let dominantSegment = "non documenté";

  if (topSegments.length) {
    dominantSegment =
      topSegments[0]?.segment ||
      topSegments[0]?.name ||
      topSegments[0]?.label ||
      String(topSegments[0]);
  } else if (heatmap && typeof heatmap === "object") {
    const entries = Object.entries(heatmap)
      .map(([key, value]) => [key, Number(value)])
      .filter(([, value]) => Number.isFinite(value))
      .sort((a, b) => b[1] - a[1]);

    if (entries.length) dominantSegment = entries[0][0];
  }

  return {
    observedCycleSec,
    observedCadencePerMin,
    observedPosture:
      dominantSegment && dominantSegment !== "non documenté"
        ? `Contraintes dominantes sur ${dominantSegment}`
        : "Posture observée non documentée",
    observedReach:
      result.reach_observed ||
      summary.reach_observed ||
      root.reach_observed ||
      "non documenté",
    dominantSegment,
    heatmap,
  };
}

export function computePrescritReelComparison({
  analysis = {},
  operationSheet = null,
  station = "",
  scenario = "",
  task = "",
  filename = "",
} = {}) {
  const sheet =
    operationSheet ||
    getDefaultOperationSheet(
      inferOperationSheetKey({
        station,
        scenario,
        task,
        filename,
      })
    );

  const observed = extractObservedFromVideoAnalysis(analysis);

  const expectedCycleSec = safeNumber(sheet.expectedCycleSec);
  const expectedCadencePerMin = safeNumber(sheet.expectedCadencePerMin);
  const observedCycleSec = safeNumber(observed.observedCycleSec);
  const observedCadencePerMin = safeNumber(observed.observedCadencePerMin);

  const deltaCycleSec =
    expectedCycleSec != null && observedCycleSec != null
      ? round2(observedCycleSec - expectedCycleSec)
      : null;

  const deltaCyclePercent =
    expectedCycleSec && observedCycleSec != null
      ? round2(((observedCycleSec - expectedCycleSec) / expectedCycleSec) * 100)
      : null;

  const deltaCadencePerMin =
    expectedCadencePerMin != null && observedCadencePerMin != null
      ? round2(observedCadencePerMin - expectedCadencePerMin)
      : null;

  const deltaCadencePercent =
    expectedCadencePerMin && observedCadencePerMin != null
      ? round2(((observedCadencePerMin - expectedCadencePerMin) / expectedCadencePerMin) * 100)
      : null;

  let deviationScore = 0;

  if (deltaCyclePercent != null) deviationScore += Math.min(45, Math.abs(deltaCyclePercent) * 0.8);
  if (deltaCadencePercent != null) deviationScore += Math.min(35, Math.abs(deltaCadencePercent) * 0.35);

  if (
    observed.dominantSegment &&
    observed.dominantSegment !== "non documenté" &&
    ["elbows", "wrists", "shoulders", "trunk", "neck"].includes(String(observed.dominantSegment).toLowerCase())
  ) {
    deviationScore += 15;
  }

  deviationScore = Math.round(Math.min(100, deviationScore));

  let deviationSeverity = "LOW";
  if (deviationScore >= 75) deviationSeverity = "CRITICAL";
  else if (deviationScore >= 55) deviationSeverity = "HIGH";
  else if (deviationScore >= 30) deviationSeverity = "MODERATE";

  const conformityScore = Math.max(0, 100 - deviationScore);

  const possibleCauses = [];

  if (deltaCycleSec != null && deltaCycleSec > 0) {
    possibleCauses.push(
      `Cycle réel plus long que le prescrit de ${deltaCycleSec}s : reprises, ajustements matière, contrôle qualité ou micro-régulations probables.`
    );
  }

  if (deltaCycleSec != null && deltaCycleSec < 0) {
    possibleCauses.push(
      `Cycle réel plus court que le prescrit de ${Math.abs(deltaCycleSec)}s : accélération, pression de cadence ou simplification opératoire possible.`
    );
  }

  if (deltaCadencePercent != null && deltaCadencePercent > 20) {
    possibleCauses.push(
      `Cadence observée très supérieure à la cadence attendue : intensification du rythme et risque de répétitivité accrue.`
    );
  }

  if (observed.dominantSegment && observed.dominantSegment !== "non documenté") {
    possibleCauses.push(
      `La vidéo indique une contrainte dominante sur ${observed.dominantSegment}, à vérifier par observation ergonomique et entretien opératrice.`
    );
  }

  if (!possibleCauses.length) {
    possibleCauses.push(
      "Comparaison active, mais les écarts restent faibles ou insuffisamment caractérisés par les champs disponibles."
    );
  }

  return {
    expected: {
      sheetId: sheet.id,
      sheetLabel: sheet.label,
      cycle_time_sec: expectedCycleSec,
      cadence_per_min: expectedCadencePerMin,
      posture: sheet.prescribedPosture,
      reach: sheet.expectedReach,
      steps: sheet.expectedSteps,
    },
    observed: {
      cycle_time_sec: observedCycleSec,
      cadence_per_min: observedCadencePerMin,
      posture: observed.observedPosture,
      reach: observed.observedReach,
      dominant_segment: observed.dominantSegment,
    },
    delta: {
      cycle_time_sec: deltaCycleSec,
      cycle_percent: deltaCyclePercent,
      cadence_per_min: deltaCadencePerMin,
      cadence_percent: deltaCadencePercent,
      micro_pause_gap: "à mesurer par annotation vidéo",
    },
    deviation_score: deviationScore,
    deviation_severity: deviationSeverity,
    conformity_score: conformityScore,
    possible_causes: possibleCauses,
    evidence_status: "ACTIVE_LOCAL_SHEET_PLUS_VIDEO",
  };
}
