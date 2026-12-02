export function toNumber(value) {
const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function round2(value) {
return Math.round((toNumber(value) + Number.EPSILON) * 100) / 100;
}

export function computeAverage(values = []) {
const valid = values
    .map((v) => Number(v))
    .filter((v) => Number.isFinite(v) && v > 0);

  if (!valid.length) return 0;

  const total = valid.reduce((sum, current) => sum + current, 0);
  return round2(total / valid.length);
}

export function computeAverageReal(values = []) {
return computeAverage(values);
}

export function computeGap(prescribed, realAvg) {
const p = toNumber(prescribed);
  const r = toNumber(realAvg);
  return round2(r - p);
}

export function computeGapSec(prescribedTimeSec, averageRealSec) {
return computeGap(prescribedTimeSec, averageRealSec);
}

export function computePerformance(prescribed, realAvg) {
const p = toNumber(prescribed);
  const r = toNumber(realAvg);

  if (p <= 0 || r <= 0) return 0;

  return round2((p / r) * 100);
}

export function computePerformancePct(prescribedTimeSec, averageRealSec) {
return computePerformance(prescribedTimeSec, averageRealSec);
}

export function interpretPerformance(perf) {
const value = toNumber(perf);

  if (value >= 95 && value <= 105) {
    return {
      code: "conforme",
      label: "Conforme au prescrit",
      severity: "low",
      color: "#16a34a",
    };
  }

  if (value >= 85) {
    return {
      code: "leger_ecart",
      label: "Légèrement en dessous du prescrit",
      severity: "moderate",
      color: "#ca8a04",
    };
  }

  if (value >= 70) {
    return {
      code: "ecart_modere",
      label: "Écart modéré",
      severity: "significant",
      color: "#ea580c",
    };
  }

  if (value >= 50) {
    return {
      code: "ecart_important",
      label: "Écart important",
      severity: "high",
      color: "#dc2626",
    };
  }

  return {
    code: "ecart_tres_important",
    label: "Écart très important",
    severity: "critical",
    color: "#7f1d1d",
  };
}

export function normalizeCycleValues(task = {}) {
return [
    task.reel_1,
    task.reel_2,
    task.reel_3,
    task.reel_4,
    task.reel_5,
  ]
    .map((value) => Number(value))
    .filter((value) => Number.isFinite(value) && value > 0);
}

export function computeVariabilityIndex(values = []) {
const valid = values.map(Number).filter((v) => Number.isFinite(v) && v > 0);
  if (valid.length < 2) return 0;

  const mean = valid.reduce((a, b) => a + b, 0) / valid.length;
  const variance =
    valid.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / valid.length;
  const stdDev = Math.sqrt(variance);

  if (mean === 0) return 0;
  return round2(stdDev / mean);
}

export function computeStabilityIndex(values = []) {
const variability = computeVariabilityIndex(values);
  return round2(Math.max(0, 1 - variability));
}

export function computeDriftIndex(values = []) {
const valid = values.map(Number).filter((v) => Number.isFinite(v) && v > 0);
  if (valid.length < 2) return 0;

  const first = valid[0];
  const last = valid[valid.length - 1];
  if (first <= 0) return 0;

  return round2((last - first) / first);
}

export function computeCriticalityScore(task = {}) {
const gap = Math.max(0, toNumber(task.ecart_sec ?? task.gapSec));
  const variability = toNumber(task.variabilite ?? task.variabilityIndex);
  const drift = Math.max(0, toNumber(task.derive ?? task.driftIndex));
  const weight = toNumber(task.criticalityWeight || 1);

  return Math.round(
    ((gap * 0.5) + (variability * 100 * 0.25) + (drift * 100 * 0.25)) * weight
  );
}

export function enrichTask(task = {}) {
const prescribed = toNumber(task.temps_prescrit);
  const cycleValues = normalizeCycleValues(task);
  const moyenne_reelle = computeAverage(cycleValues);
  const ecart_sec = computeGap(prescribed, moyenne_reelle);
  const performance_pct = computePerformance(prescribed, moyenne_reelle);
  const interpretation = interpretPerformance(performance_pct);
  const variabilite = computeVariabilityIndex(cycleValues);
  const stabilite = computeStabilityIndex(cycleValues);
  const derive = computeDriftIndex(cycleValues);

  const enrichedTask = {
    ...task,
    temps_prescrit: prescribed,
    reel_1: toNumber(task.reel_1),
    reel_2: toNumber(task.reel_2),
    reel_3: toNumber(task.reel_3),
    reel_4: toNumber(task.reel_4),
    reel_5: toNumber(task.reel_5),
    moyenne_reelle,
    ecart_sec,
    performance_pct,
    niveau_ecart: interpretation.code,
    niveau_ecart_label: interpretation.label,
    severity: interpretation.severity,
    severityColor: interpretation.color,
    cycles_observes: cycleValues.length,
    variabilite,
    stabilite,
    derive,
    causes_probables: Array.isArray(task.causes_probables)
      ? task.causes_probables
      : [],
    commentaire_ergo: task.commentaire_ergo || "",
  };

  return {
    ...enrichedTask,
    criticite: computeCriticalityScore(enrichedTask),
  };
}

export function computeGlobalMetrics(tasks = []) {
const enriched = tasks.map(enrichTask);

  const totalPrescrit = round2(
    enriched.reduce((sum, task) => sum + toNumber(task.temps_prescrit), 0)
  );

  const totalReel = round2(
    enriched.reduce((sum, task) => sum + toNumber(task.moyenne_reelle), 0)
  );

  const ecartGlobal = computeGap(totalPrescrit, totalReel);
  const performanceGlobale = computePerformance(totalPrescrit, totalReel);

  const criticalTasks = enriched
    .filter((task) =>
      ["ecart_important", "ecart_tres_important"].includes(task.niveau_ecart)
    )
    .sort((a, b) => b.ecart_sec - a.ecart_sec);

  return {
    tasks: enriched,
    totals: {
      totalPrescrit,
      totalReel,
      ecartGlobal,
      performanceGlobale,
      interpretation: interpretPerformance(performanceGlobale),
      nombreSousTaches: enriched.length,
      nombreSousTachesCritiques: criticalTasks.length,
      variabiliteMoyenne: round2(
        enriched.reduce((sum, task) => sum + toNumber(task.variabilite), 0) /
          (enriched.length || 1)
      ),
      deriveMoyenne: round2(
        enriched.reduce((sum, task) => sum + toNumber(task.derive), 0) /
          (enriched.length || 1)
      ),
    },
    criticalTasks,
  };
}

export function buildEmptyObservationRow(overrides = {}) {
return {
    id:
      overrides.id ||
      `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    phase: overrides.phase || "Préparation",
    ordre: overrides.ordre || 1,
    nom_sous_tache: overrides.nom_sous_tache || "",
    temps_prescrit: overrides.temps_prescrit || 0,
    criticalityWeight: overrides.criticalityWeight || 1,
    reel_1: overrides.reel_1 || 0,
    reel_2: overrides.reel_2 || 0,
    reel_3: overrides.reel_3 || 0,
    reel_4: overrides.reel_4 || 0,
    reel_5: overrides.reel_5 || 0,
    causes_probables: overrides.causes_probables || [],
    commentaire_ergo: overrides.commentaire_ergo || "",
    video_timestamp_start: overrides.video_timestamp_start || "",
    video_timestamp_end: overrides.video_timestamp_end || "",
  };
}

