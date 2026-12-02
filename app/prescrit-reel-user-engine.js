export const EMPTY_PRESCRIT_FORM = {
  operationName: "",
  station: "",
  operator: "",
  taskSheetCode: "",
  expectedCycleSec: "",
  expectedCadencePerMin: "",
  prescribedPosture: "",
  expectedReach: "",
  expectedStepsText: "",
  qualityStandard: "",
  tools: "",
  notes: "",
};

function toNumber(value) {
  const n = Number(String(value ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function round2(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.round(n * 100) / 100;
}

export function parsePrescritText(rawText = "") {
  const text = String(rawText || "");

  const findNumber = (patterns) => {
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match?.[1] != null) return toNumber(match[1]);
    }
    return null;
  };

  const findText = (patterns) => {
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match?.[1]) return match[1].trim();
    }
    return "";
  };

  const expectedCycleSec = findNumber([
    /cycle\s*(?:attendu|standard|prescrit|th[eé]orique)?\s*[:=]\s*([\d.,]+)/i,
    /temps\s*(?:standard|prescrit|th[eé]orique|cycle)?\s*[:=]\s*([\d.,]+)/i,
    /([\d.,]+)\s*(?:s|sec|secondes?)\s*(?:par\s*cycle|\/cycle)/i,
  ]);

  const expectedCadencePerMin = findNumber([
    /cadence\s*(?:attendue|prescrite|cible)?\s*[:=]\s*([\d.,]+)/i,
    /rythme\s*(?:cible|attendu)?\s*[:=]\s*([\d.,]+)/i,
    /([\d.,]+)\s*(?:\/min|par\s*minute)/i,
  ]);

  const operationName = findText([
    /(?:op[eé]ration|t[aâ]che|poste)\s*[:=]\s*(.+)/i,
    /(?:operation|task|station)\s*[:=]\s*(.+)/i,
  ]);

  const prescribedPosture = findText([
    /posture\s*(?:prescrite|attendue|standard)?\s*[:=]\s*(.+)/i,
  ]);

  const expectedReach = findText([
    /(?:reach|port[eé]e|zone\s*d['’]atteinte|distance)\s*(?:attendu|prescrit|standard)?\s*[:=]\s*(.+)/i,
  ]);

  const qualityStandard = findText([
    /(?:qualit[eé]|standard\s*qualit[eé]|contr[oô]le)\s*[:=]\s*(.+)/i,
  ]);

  return {
    operationName,
    expectedCycleSec: expectedCycleSec ?? "",
    expectedCadencePerMin: expectedCadencePerMin ?? "",
    prescribedPosture,
    expectedReach,
    qualityStandard,
    expectedStepsText: text,
    notes: "Import texte brut depuis fiche opératoire.",
  };
}

export async function readPrescritFile(file) {
  if (!file) return "";

  const name = file.name.toLowerCase();

  if (
    name.endsWith(".txt") ||
    name.endsWith(".csv") ||
    name.endsWith(".json") ||
    name.endsWith(".md")
  ) {
    return await file.text();
  }

  if (name.endsWith(".pdf") || name.endsWith(".doc") || name.endsWith(".docx")) {
    return [
      `Fichier chargé : ${file.name}`,
      "",
      "Extraction automatique du contenu PDF/DOCX non disponible côté navigateur dans cette version.",
      "Copie-colle le contenu de la fiche dans la zone texte, ou ajoute manuellement les champs prescrits.",
    ].join("\n");
  }

  return await file.text();
}

export function buildPrescritFromForm(form = {}) {
  const expectedCycleSec = toNumber(form.expectedCycleSec);
  const expectedCadencePerMin = toNumber(form.expectedCadencePerMin);

  const steps = String(form.expectedStepsText || "")
    .split(/\n|;|•|-/)
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    source: "USER_PRESCRIT",
    operationName: form.operationName || "Opération non nommée",
    station: form.station || "",
    operator: form.operator || "",
    taskSheetCode: form.taskSheetCode || "",
    cycle_time_sec: expectedCycleSec,
    cadence_per_min: expectedCadencePerMin,
    posture: form.prescribedPosture || "",
    reach: form.expectedReach || "",
    steps,
    qualityStandard: form.qualityStandard || "",
    tools: form.tools || "",
    notes: form.notes || "",
  };
}

export function extractObservedRealFromVideo(input = {}) {
  const root = input || {};
  const analysis = root.analysis || root.result || root.upload || root || {};
  const summary = analysis.scientific_summary || root.scientific_summary || {};
  const result = analysis.result || root.result || analysis || {};

  const cycle =
    toNumber(result.cycle_time_sec) ??
    toNumber(result.observed_cycle_sec) ??
    toNumber(result.avg_cycle_sec) ??
    toNumber(summary.cycle_time_sec) ??
    toNumber(summary.observed_cycle_sec);

  const cadence =
    toNumber(result.cadence_per_min) ??
    toNumber(result.frequency_per_min) ??
    toNumber(summary.cadence_per_min) ??
    toNumber(summary.frequency_per_min);

  const heatmap = summary.heatmap || result.heatmap || root.heatmap || {};
  const topSegments = Array.isArray(summary.top_segments)
    ? summary.top_segments
    : Array.isArray(result.top_segments)
      ? result.top_segments
      : [];

  let dominantSegment = "";

  if (topSegments.length) {
    dominantSegment =
      topSegments[0]?.segment ||
      topSegments[0]?.name ||
      topSegments[0]?.label ||
      String(topSegments[0]);
  }

  if (!dominantSegment && heatmap && typeof heatmap === "object") {
    const entries = Object.entries(heatmap)
      .map(([k, v]) => [k, Number(v)])
      .filter(([, v]) => Number.isFinite(v))
      .sort((a, b) => b[1] - a[1]);

    dominantSegment = entries[0]?.[0] || "";
  }

  return {
    source: "VIDEO_ANALYSIS",
    cycle_time_sec: cycle,
    cadence_per_min: cadence,
    posture: dominantSegment
      ? `Contraintes dominantes sur ${dominantSegment}`
      : "Posture réelle non documentée",
    reach:
      result.reach_observed ||
      summary.reach_observed ||
      root.reach_observed ||
      "non documenté",
    dominant_segment: dominantSegment || "non documenté",
    heatmap,
  };
}

export function compareUserPrescritWithVideoReal({ prescritForm = {}, videoAnalysis = {} } = {}) {
  const expected = buildPrescritFromForm(prescritForm);
  const observed = extractObservedRealFromVideo(videoAnalysis);

  const expectedCycle = expected.cycle_time_sec;
  const observedCycle = observed.cycle_time_sec;

  const expectedCadence = expected.cadence_per_min;
  const observedCadence = observed.cadence_per_min;

  const deltaCycle =
    expectedCycle != null && observedCycle != null
      ? round2(observedCycle - expectedCycle)
      : null;

  const deltaCyclePercent =
    expectedCycle && observedCycle != null
      ? round2(((observedCycle - expectedCycle) / expectedCycle) * 100)
      : null;

  const deltaCadence =
    expectedCadence != null && observedCadence != null
      ? round2(observedCadence - expectedCadence)
      : null;

  const deltaCadencePercent =
    expectedCadence && observedCadence != null
      ? round2(((observedCadence - expectedCadence) / expectedCadence) * 100)
      : null;

  let deviationScore = 0;

  if (deltaCyclePercent != null) {
    deviationScore += Math.min(45, Math.abs(deltaCyclePercent) * 0.75);
  }

  if (deltaCadencePercent != null) {
    deviationScore += Math.min(35, Math.abs(deltaCadencePercent) * 0.35);
  }

  if (
    observed.dominant_segment &&
    observed.dominant_segment !== "non documenté"
  ) {
    deviationScore += 15;
  }

  deviationScore = Math.round(Math.min(100, deviationScore));

  let deviationSeverity = "INSUFFICIENT_EVIDENCE";

  if (expectedCycle != null || expectedCadence != null) {
    deviationSeverity = "LOW";
    if (deviationScore >= 75) deviationSeverity = "CRITICAL";
    else if (deviationScore >= 55) deviationSeverity = "HIGH";
    else if (deviationScore >= 30) deviationSeverity = "MODERATE";
  }

  const possibleCauses = [];

  if (expectedCycle == null && expectedCadence == null) {
    possibleCauses.push(
      "La fiche prescrite est présente mais le cycle attendu et la cadence attendue ne sont pas encore renseignés."
    );
  }

  if (deltaCycle != null && deltaCycle > 0) {
    possibleCauses.push(
      `Cycle réel plus long que le prescrit de ${deltaCycle}s : reprises, réajustements, contrôle qualité ou variabilité matière possibles.`
    );
  }

  if (deltaCycle != null && deltaCycle < 0) {
    possibleCauses.push(
      `Cycle réel plus court que le prescrit de ${Math.abs(deltaCycle)}s : accélération, pression temporelle ou simplification opératoire possible.`
    );
  }

  if (deltaCadencePercent != null && deltaCadencePercent > 20) {
    possibleCauses.push(
      "Cadence réelle supérieure à la cadence prescrite : intensification probable du rythme et répétitivité accrue."
    );
  }

  if (observed.dominant_segment && observed.dominant_segment !== "non documenté") {
    possibleCauses.push(
      `La vidéo indique une contrainte dominante sur ${observed.dominant_segment}, à confronter avec l’observation terrain.`
    );
  }

  return {
    expected,
    observed,
    delta: {
      cycle_time_sec: deltaCycle,
      cycle_percent: deltaCyclePercent,
      cadence_per_min: deltaCadence,
      cadence_percent: deltaCadencePercent,
      micro_pause_gap: "à mesurer par annotation vidéo",
    },
    deviation_score: deviationScore,
    deviation_severity: deviationSeverity,
    conformity_score: Math.max(0, 100 - deviationScore),
    possible_causes: possibleCauses,
    evidence_status: "USER_PRESCRIT_PLUS_VIDEO_REAL",
  };
}
