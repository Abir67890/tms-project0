"use client";

export const SCIENTIFIC_CONTEXT_STORAGE_KEY = "ergo_scientific_shared_context";

export const LIVE_REPORT_STANDARDS = [
  ["ISO 6385", "Principes ergonomiques de conception des systemes de travail."],
  ["ISO 11226", "Postures statiques et contraintes posturales."],
  ["ISO 11228", "Manutention manuelle et efforts physiques."],
  ["RULA", "Evaluation des membres superieurs, du cou et du tronc."],
  ["REBA", "Evaluation posturale globale."],
  ["OCRA", "Exposition repetitive des membres superieurs."],
  ["NIOSH", "Aide a la lecture des efforts de manutention."],
  ["Nordic", "Suivi prudent des symptomes TMS declares."],
];

const SEGMENT_LABELS = {
  neck: "Cou / tete",
  head: "Cou / tete",
  cervical: "Cou / tete",
  trunk: "Tronc / dos",
  back: "Tronc / dos",
  lumbar: "Tronc / dos",
  shoulder: "Epaules",
  shoulders: "Epaules",
  elbow: "Coudes / poignets",
  elbows: "Coudes / poignets",
  wrist: "Coudes / poignets",
  wrists: "Coudes / poignets",
  hand: "Coudes / poignets",
  hands: "Coudes / poignets",
  hip: "Hanches / genoux",
  hips: "Hanches / genoux",
  pelvis: "Hanches / genoux",
  knee: "Hanches / genoux",
  knees: "Hanches / genoux",
  leg: "Hanches / genoux",
  legs: "Hanches / genoux",
};

function safeArray(value) {
  return Array.isArray(value) ? value.filter(Boolean) : [];
}

function clampPercent(value) {
  return Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
}

function avg(values) {
  const numbers = safeArray(values).map(Number).filter(Number.isFinite);
  if (!numbers.length) return 0;
  return Math.round(numbers.reduce((sum, entry) => sum + entry, 0) / numbers.length);
}

function uniq(values) {
  return [...new Set(safeArray(values).filter(Boolean))];
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString();
}

function humanizeSegment(raw) {
  const key = String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

  if (SEGMENT_LABELS[key]) return SEGMENT_LABELS[key];

  const compact = key.replace(/_/g, "");
  const alias = Object.entries(SEGMENT_LABELS).find(([name]) => compact.includes(name));
  if (alias) return alias[1];

  return key
    ? key
        .split("_")
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ")
    : "Signal global";
}

function severityFromScore(score) {
  const value = clampPercent(score);
  if (value >= 85) return 5;
  if (value >= 70) return 4;
  if (value >= 55) return 3;
  if (value >= 35) return 2;
  return 1;
}

function frequencyFromCadence(value, fallback = 1) {
  const cadence = Number(value);
  if (!Number.isFinite(cadence) || cadence <= 0) return fallback;
  if (cadence >= 30) return 5;
  if (cadence >= 22) return 4;
  if (cadence >= 15) return 3;
  if (cadence >= 8) return 2;
  return 1;
}

function priorityFromScore(score) {
  const value = clampPercent(score);
  if (value >= 80) return "P1";
  if (value >= 60) return "P2";
  return "P3";
}

const BLOCKED_ANALYSIS_MARKERS = ["proxy", "fallback", "synthetic", "unavailable", "estimated"];
const BLOCKED_MEASUREMENT_MARKERS = ["proxy", "synthetic", "unavailable", "estimated"];

function containsBlockedMarker(value, markers) {
  const normalized = String(value || "").trim().toLowerCase();
  return Boolean(normalized) && markers.some((marker) => normalized.includes(marker));
}

function hasTrustedPoseEvidence({ analysisMode, measurementOrigin, reliabilityScore, runtimeAvailable }) {
  if (containsBlockedMarker(analysisMode, BLOCKED_ANALYSIS_MARKERS)) return false;
  if (containsBlockedMarker(measurementOrigin, BLOCKED_MEASUREMENT_MARKERS)) return false;
  if (runtimeAvailable === false) return false;
  return clampPercent(reliabilityScore) >= 45;
}

function normalizeStationName(value, fallback = "Poste actif") {
  const text = String(value || "").trim();
  return text || fallback;
}

function normalizeSegment(segment, index = 0) {
  const label =
    segment?.label_fr ||
    segment?.label ||
    segment?.name ||
    humanizeSegment(segment?.segment || segment?.key || segment?.part);
  const segmentKey =
    String(segment?.segment || segment?.key || label || `segment-${index + 1}`)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || `segment_${index + 1}`;
  const score = clampPercent(
    segment?.segment_score ??
      segment?.score ??
      segment?.risk_score ??
      segment?.risk ??
      segment?.value ??
      segment?.percentage ??
      0
  );

  return {
    segment: segmentKey,
    label_fr: label || `Segment ${index + 1}`,
    segment_score: score,
    priority: priorityFromScore(score),
  };
}

function extractTopSegments(source = {}) {
  const candidates = [
    source.topSegments,
    source.segment_diagnostic?.segments,
    source.screening?.segments,
    source.result?.segment_diagnostic?.segments,
    source.result?.screening?.segments,
    source.analysis?.segment_diagnostic?.segments,
    source.analysis?.screening?.segments,
    source.summary?.segment_diagnostic?.segments,
    source.summary?.screening?.segments,
  ];

  for (const candidate of candidates) {
    const list = safeArray(candidate);
    if (list.length) {
      return list.map(normalizeSegment).sort((left, right) => right.segment_score - left.segment_score);
    }
  }

  const segmentRiskMap = source.segmentRisks || source.segment_risks || source.kpis?.segmentRisks || null;
  if (segmentRiskMap && typeof segmentRiskMap === "object") {
    return Object.entries(segmentRiskMap)
      .map(([segment, score], index) =>
        normalizeSegment(
          {
            segment,
            label_fr: humanizeSegment(segment),
            segment_score: score,
          },
          index
        )
      )
      .sort((left, right) => right.segment_score - left.segment_score);
  }

  return [];
}

function defaultActionFromSegment(segmentLabel) {
  const text = String(segmentLabel || "").toLowerCase();

  if (text.includes("dos") || text.includes("tronc")) {
    return "Reduire les flexions du tronc, rapprocher les prises et ajuster la hauteur de travail.";
  }
  if (text.includes("epaul")) {
    return "Abaisser les amplitudes d'elevation des bras et rapprocher les zones de prehension.";
  }
  if (text.includes("poignet") || text.includes("coude")) {
    return "Stabiliser les appuis avant-bras et lisser les gestes repetitifs fins.";
  }
  if (text.includes("cou") || text.includes("tete")) {
    return "Relever le plan visuel, ameliorer l'alignement regard-poste et limiter les postures figees.";
  }
  if (text.includes("hanche") || text.includes("genou")) {
    return "Securiser les appuis, limiter les rotations et reequilibrer les transferts de charge.";
  }

  return "Confirmer le signal sur le terrain et traiter le poste avec un amenagement cible.";
}

function normalizeAction(action, index = 0, station = "Poste actif", fallbackPriority = "P2") {
  if (!action) return null;

  if (typeof action === "string") {
    const text = action.trim();
    if (!text) return null;
    return {
      priority: fallbackPriority,
      station,
      action: text,
      impact: "Action derivee du signal video partage.",
      owner: "A confirmer terrain",
      delay: fallbackPriority === "P1" ? "Immediat a 2 semaines" : "2 a 6 semaines",
    };
  }

  const label =
    action.action ||
    action.title ||
    action.label ||
    action.recommendation ||
    action.description ||
    action.name;

  if (!label) return null;

  const priority =
    action.p ||
    action.priority ||
    action.level ||
    fallbackPriority;

  return {
    priority,
    station: action.station || action.workstation || station,
    action: String(label).trim(),
    impact:
      action.impact ||
      action.reason ||
      action.expected_impact ||
      action.objective ||
      "Impact a confirmer avec le terrain apres validation.",
    owner: action.owner || action.team || "A confirmer terrain",
    delay:
      action.delay ||
      action.timeline ||
      (priority === "P1" ? "Immediat a 2 semaines" : "2 a 6 semaines"),
  };
}

function extractActions(source = {}, station = "Poste actif", fallbackPriority = "P2") {
  const candidates = [
    source.recommendations,
    source.actions,
    source.roadmap?.actions,
    source.report_sections?.recommendations,
    source.analysis?.recommendations,
    source.analysis?.actions,
    source.analysis?.roadmap?.actions,
    source.summary?.recommendations,
  ];

  const list = [];
  candidates.forEach((candidate) => {
    safeArray(candidate).forEach((entry, index) => {
      const normalized = normalizeAction(entry, index, station, fallbackPriority);
      if (normalized) list.push(normalized);
    });
  });

  const unique = [];
  const seen = new Set();
  list.forEach((entry) => {
    const key = `${entry.station}::${entry.action}`.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    unique.push(entry);
  });

  return unique;
}

function buildQualityNarrative(context) {
  const parts = [];

  if (context.topSegment) {
    parts.push(`Segment dominant: ${context.topSegment}.`);
  }

  if (context.riskLabel) {
    parts.push(`Risque consolide: ${context.riskLabel}.`);
  }

  if (context.gapSeverityLabel) {
    parts.push(`Ecart prescrit / reel: ${context.gapSeverityLabel}.`);
  }

  if (context.reliabilityScore) {
    parts.push(`Fiabilite partagee: ${context.reliabilityScore}/100.`);
  }

  return parts.join(" ");
}

function deriveQualitySignal(context) {
  const gapText =
    context.gapScore != null
      ? `Ecart ${context.gapScore}/100`
      : context.gapSeverityLabel || "Ecart non quantifie";
  const reliabilityText = context.reliabilityScore
    ? `fiabilite ${context.reliabilityScore}/100`
    : "fiabilite a consolider";

  return `${gapText}, ${reliabilityText}, ${context.topSegment || "segment principal non documente"}.`;
}

function rpnFromRow(row) {
  return Number(row?.s || 0) * Number(row?.o || 0) * Number(row?.d || 0);
}

export function buildScientificSharedContext(payload = {}) {
  const source = payload && typeof payload === "object" ? payload : {};
  const analysis =
    source.analysis && (source.analysisId || source.gapAnalysis || source.topSegments || source.reliabilityScore != null)
      ? source.analysis
      : source;
  const summary = source.summary || analysis.summary || {};
  const gapAnalysis =
    source.gapAnalysis ||
    source.gap_analysis ||
    analysis.gap_analysis ||
    summary.gap_analysis ||
    {};
  const station = normalizeStationName(
    source.station ||
      analysis.station ||
      analysis.workstation ||
      analysis.metadata?.station ||
      source.operationName
  );
  const explicitSegments = safeArray(source.topSegments).map(normalizeSegment);
  const topSegments = explicitSegments.length ? explicitSegments : extractTopSegments(analysis);
  const inferredRisk = avg(topSegments.map((segment) => segment.segment_score));
  const globalRisk = clampPercent(
    source.globalRisk ??
      summary.global_risk_score ??
      summary.risk_score ??
      summary.globalRisk ??
      analysis.global_risk ??
      analysis.globalRisk ??
      analysis.risk_score ??
      analysis.result?.risk ??
      analysis.kpis?.globalRisk ??
      inferredRisk
  );
  const reliabilityScore = clampPercent(
    source.reliabilityScore ??
      source.kpis?.confidence ??
      summary.data_quality?.confidence_index ??
      summary.data_quality?.reliability_score ??
      analysis.segment_diagnostic?.confidence?.confidence_index ??
      analysis.screening?.confidence?.confidence_index ??
      analysis.kpis?.confidence ??
      0
  );
  const riskLabel =
    source.riskLabel ||
    source.risk ||
    summary.risk_band ||
    summary.risk ||
    analysis.risk_band ||
    analysis.risk ||
    "";
  const durationSeconds = Math.round(
    Number(
      source.durationSeconds ??
        summary.duration_sec ??
        summary.duration_seconds ??
        analysis.duration_sec ??
        analysis.duration_seconds ??
        analysis.video_duration ??
        analysis.result?.duration_sec ??
        0
    ) || 0
  );
  const observedCadencePerMin = Number(
    source.observedCadencePerMin ??
      gapAnalysis.observed?.cadence_per_min ??
      analysis.result?.frequency_per_min ??
      summary.frequency_per_min ??
      analysis.frequency_per_min ??
      0
  ) || 0;
  const expectedCadencePerMin = Number(
    source.expectedCadencePerMin ??
      gapAnalysis.expected?.cadence_per_min ??
      0
  ) || 0;
  const recommendations =
    extractActions(
      source.recommendations || source.actions ? source : analysis,
      station,
      priorityFromScore(globalRisk)
    );
  const createdAt = formatDate(
    source.createdAt ||
      source.created_at ||
      analysis.created_at ||
      analysis.createdAt
  );
  const gapScoreRaw =
    source.gapScore ??
    gapAnalysis.deviation_score ??
    gapAnalysis.deviationScore ??
    gapAnalysis.delta?.score ??
    null;
  const gapScore =
    gapScoreRaw === null || gapScoreRaw === undefined ? null : clampPercent(gapScoreRaw);
  const topSegment = source.topSegment || topSegments[0]?.label_fr || "";
  const measurementOrigin =
    source.measurementOrigin ||
    source.measurement_origin ||
    analysis.measurement_origin ||
    summary.measurement_origin ||
    "";
  const analysisMode =
    source.analysisMode ||
    source.analysis_mode ||
    analysis.analysis_mode ||
    summary.analysis_mode ||
    "";
  const operatorName =
    source.operatorName ||
    analysis.operator ||
    analysis.operator_name ||
    analysis.metadata?.operator ||
    "";
  const analysisId =
    source.analysisId ||
    source.id ||
    analysis.analysis_id ||
    analysis.id ||
    null;
  const runtimeAvailable =
    source.runtimeAvailable ??
    source.poseEngine?.available ??
    analysis.pose_engine?.available ??
    analysis.poseEngine?.available ??
    null;
  const trustedVideoEvidence = hasTrustedPoseEvidence({
    analysisMode,
    measurementOrigin,
    reliabilityScore,
    runtimeAvailable,
  });

  const scientificContext = {
    analysisId,
    analysis,
    summary,
    gapAnalysis,
    filename: source.filename || analysis.filename || "",
    operatorName,
    station,
    operationName: source.operationName || analysis.task || analysis.scenario || "",
    sheetReference: source.sheetReference || source.operationSheet?.sheet_reference || "",
    risk: source.risk || riskLabel,
    riskLabel,
    globalRisk,
    confidence: source.confidence || `${reliabilityScore}/100`,
    fatigue: Number(source.fatigue || analysis.fatigue || summary.fatigue || 0) || 0,
    psychosocial: Number(source.psychosocial || analysis.psychosocial || 0) || 0,
    cadencePerMinute:
      Number(source.cadencePerMinute || 0) ||
      observedCadencePerMin ||
      expectedCadencePerMin ||
      0,
    observedCadencePerMin: observedCadencePerMin || null,
    expectedCadencePerMin: expectedCadencePerMin || null,
    durationSeconds,
    topSegment,
    measurementOrigin,
    expectedCycleSec:
      Number(source.expectedCycleSec ?? gapAnalysis.expected?.cycle_time_sec ?? 0) || null,
    observedCycleSec:
      Number(
        source.observedCycleSec ??
          gapAnalysis.observed?.cycle_time_sec ??
          analysis.result?.cycle_time_sec ??
          summary.cycle_time_sec ??
          0
      ) || null,
    gapScore,
    gapSeverityLabel:
      source.gapSeverityLabel ||
      gapAnalysis.deviation_severity ||
      gapAnalysis.deviationSeverity ||
      gapAnalysis.comparison_status ||
      "",
    operationSheetCoverage: Number(source.operationSheetCoverage || 0) || 0,
    reliabilityScore,
    reliabilityLabel:
      source.reliabilityLabel ||
      summary.data_quality?.data_reliability ||
      analysis.data_quality?.data_reliability ||
      "",
    analysisMode,
    runtimeAvailable,
    trustedVideoEvidence,
    statusNote: source.statusNote || buildQualityNarrative({
      topSegment,
      riskLabel,
      gapSeverityLabel:
        source.gapSeverityLabel ||
        gapAnalysis.deviation_severity ||
        gapAnalysis.comparison_status ||
        "",
      reliabilityScore,
    }),
    methodologyNote: source.methodologyNote || "",
    timelineSource: source.timelineSource || summary.timeline_source || "",
    operationSheetSyncLabel: source.operationSheetSyncLabel || "",
    state: source.state || (globalRisk ? "Analyse scientifique connectee" : ""),
    roi: source.roi || analysis.roi || summary.roi || {},
    topSegments,
    recommendations,
    createdAt,
    hasData: Boolean(
      trustedVideoEvidence &&
        (analysisId ||
          station ||
          globalRisk ||
          durationSeconds ||
          topSegments.length ||
          recommendations.length)
    ),
  };

  return scientificContext;
}

export function readSharedScientificContextFromStorage() {
  if (typeof window === "undefined") return null;

  try {
    const runtimeContext = window.__ERGO_SCIENTIFIC_CONTEXT__;
    if (runtimeContext && typeof runtimeContext === "object") {
      return runtimeContext;
    }

    const raw = window.localStorage.getItem(SCIENTIFIC_CONTEXT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeSharedScientificContextToStorage(payload) {
  if (typeof window === "undefined") return buildScientificSharedContext(payload);

  const normalized = buildScientificSharedContext(payload);

  try {
    window.localStorage.setItem(
      SCIENTIFIC_CONTEXT_STORAGE_KEY,
      JSON.stringify(normalized)
    );
    window.__ERGO_SCIENTIFIC_CONTEXT__ = normalized;
    window.dispatchEvent(
      new CustomEvent("ergo:scientific-context", {
        detail: normalized,
      })
    );
  } catch {
    // ignore storage sync failures
  }

  return normalized;
}

function buildStationSnapshots(pool) {
  const grouped = new Map();

  pool.forEach((context, index) => {
    const station = normalizeStationName(context.station, `Poste ${index + 1}`);
    const record =
      grouped.get(station) ||
      {
        name: station,
        durations: [],
        scores: [],
        reliabilities: [],
        gapScores: [],
        signalCounts: [],
        topSegments: [],
        qualitySignals: [],
        actions: [],
        analyses: 0,
      };

    record.analyses += 1;
    record.durations.push(context.durationSeconds || 0);
    record.scores.push(context.globalRisk || 0);
    record.reliabilities.push(context.reliabilityScore || 0);
    record.gapScores.push(context.gapScore ?? context.globalRisk ?? 0);
    record.signalCounts.push(context.topSegments.length || 1);
    record.topSegments.push(context.topSegment || context.topSegments[0]?.label_fr || "Signal global");
    record.qualitySignals.push(deriveQualitySignal(context));
    record.actions.push(
      context.recommendations[0]?.action ||
        defaultActionFromSegment(context.topSegment || context.topSegments[0]?.label_fr)
    );

    grouped.set(station, record);
  });

  return [...grouped.values()]
    .map((entry) => {
      const score = avg(entry.scores);
      const reliability = avg(entry.reliabilities);
      const env = clampPercent(avg(entry.gapScores));
      const durationSeconds = entry.durations.reduce((sum, value) => sum + value, 0);
      const signalCount = entry.signalCounts.reduce((sum, value) => sum + value, 0);
      const mainTopSegment = uniq(entry.topSegments)[0] || "Signal global";
      const recommendation =
        uniq(entry.actions)[0] || defaultActionFromSegment(mainTopSegment);

      return {
        name: entry.name,
        prod: Math.max(1, Math.round(durationSeconds / 20) || signalCount || entry.analyses),
        env,
        score,
        reliability,
        analyses: entry.analyses,
        signalCount,
        topSegment: mainTopSegment,
        issue: `Sur-sollicitation dominante sur ${mainTopSegment.toLowerCase()} avec risque moyen ${score}/100.`,
        quality: uniq(entry.qualitySignals)[0] || "Signal qualite a confirmer depuis la video active.",
        recommendation,
        priority: priorityFromScore(score),
        severity: severityFromScore(score),
        frequency: frequencyFromCadence(signalCount * 6, 1),
        org: `${entry.analyses} analyse${entry.analyses > 1 ? "s" : ""} · ${Math.round(durationSeconds)} s video`,
      };
    })
    .sort((left, right) => right.score - left.score);
}

function buildIncidentRows(pool) {
  const rows = new Map();

  pool.forEach((context, contextIndex) => {
    const station = normalizeStationName(context.station, `Poste ${contextIndex + 1}`);
    const segments = context.topSegments.length
      ? context.topSegments.slice(0, 3)
      : [
          {
            label_fr: context.topSegment || "Signal global",
            segment_score: context.globalRisk || 0,
          },
        ];

    segments.forEach((segment, segmentIndex) => {
      const key = `${station}::${segment.label_fr}`;
      const previous = rows.get(key) || {
        id: rows.size + 1,
        process: station,
        defect: `Sur-sollicitation ${String(segment.label_fr || "signal").toLowerCase()}`,
        qty: 0,
        s: severityFromScore(segment.segment_score || context.globalRisk || 0),
        o: 1,
        d: 1,
        source: context.gapSeverityLabel ? "Prescrit / reel" : "Activite reelle",
        gate:
          (context.gapSeverityLabel || "").toLowerCase().includes("critical") ||
          (context.gapSeverityLabel || "").toLowerCase().includes("eleve")
            ? "In-process / Final"
            : "In-process",
        evidence: "",
        action:
          context.recommendations[segmentIndex]?.action ||
          context.recommendations[0]?.action ||
          defaultActionFromSegment(segment.label_fr),
        status:
          clampPercent(segment.segment_score || context.globalRisk) >= 75
            ? "Ouvert"
            : clampPercent(segment.segment_score || context.globalRisk) >= 50
              ? "En cours"
              : "Sous controle",
      };

      previous.qty += 1;
      previous.s = Math.max(previous.s, severityFromScore(segment.segment_score || context.globalRisk || 0));
      previous.o = Math.max(
        previous.o,
        frequencyFromCadence(
          context.observedCadencePerMin || context.cadencePerMinute || context.topSegments.length * 8 || 8,
          1
        )
      );
      previous.d = Math.max(
        previous.d,
        Math.min(5, Math.max(1, 6 - Math.round((context.reliabilityScore || 0) / 20)))
      );
      previous.evidence = uniq([
        previous.evidence,
        `${context.analysisId ? `Analyse #${context.analysisId}` : "Analyse active"} · ${segment.label_fr} ${clampPercent(
          segment.segment_score || context.globalRisk
        )}/100${context.statusNote ? ` · ${context.statusNote}` : ""}`,
      ]).join(" | ");

      rows.set(key, previous);
    });
  });

  return [...rows.values()]
    .sort((left, right) => rpnFromRow(right) - rpnFromRow(left))
    .slice(0, 12);
}

function buildActionCards(context, workstations) {
  const sourceActions = context.recommendations.length
    ? context.recommendations
    : workstations.slice(0, 4).map((item) => ({
        priority: item.priority,
        station: item.name,
        action: item.recommendation,
        impact: item.quality,
        owner: "A confirmer terrain",
        delay: item.priority === "P1" ? "Immediat a 2 semaines" : "2 a 6 semaines",
      }));

  return sourceActions.slice(0, 8).map((item, index) => ({
    p: item.priority || item.p || priorityFromScore(context.globalRisk || 0),
    action: item.action,
    impact: item.impact || "Impact a confirmer sur le terrain.",
    owner: item.owner || "A confirmer terrain",
    delay:
      item.delay ||
      (String(item.priority || item.p || "").toUpperCase() === "P1"
        ? "Immediat a 2 semaines"
        : "2 a 6 semaines"),
    station: item.station || workstations[index]?.name || context.station || "Poste actif",
  }));
}

function buildPrescritReelRows(context) {
  if (!context.hasData) return [];

  const expected = context.gapAnalysis?.expected || {};
  const observed = context.gapAnalysis?.observed || {};
  const delta = context.gapAnalysis?.delta || {};
  const rows = [];

  if (expected.cycle_time_sec || observed.cycle_time_sec || context.expectedCycleSec || context.observedCycleSec) {
    rows.push({
      dimension: "Cycle operatoire",
      prescrit: expected.cycle_time_sec || context.expectedCycleSec ? `${Math.round(expected.cycle_time_sec || context.expectedCycleSec)} s` : "Non documente",
      reel: observed.cycle_time_sec || context.observedCycleSec ? `${Math.round(observed.cycle_time_sec || context.observedCycleSec)} s` : "Non mesure",
      impact:
        delta.cycle_time_sec != null
          ? `Ecart ${Math.round(Number(delta.cycle_time_sec) || 0)} s`
          : context.gapSeverityLabel || "Ecart a confirmer",
    });
  }

  if (expected.cadence_per_min || observed.cadence_per_min || context.expectedCadencePerMin || context.observedCadencePerMin) {
    rows.push({
      dimension: "Cadence",
      prescrit: expected.cadence_per_min || context.expectedCadencePerMin ? `${Math.round(expected.cadence_per_min || context.expectedCadencePerMin)}/min` : "Non documente",
      reel: observed.cadence_per_min || context.observedCadencePerMin ? `${Math.round(observed.cadence_per_min || context.observedCadencePerMin)}/min` : "Non mesure",
      impact:
        delta.cadence_per_min != null
          ? `Delta ${Math.round(Number(delta.cadence_per_min) || 0)}/min`
          : context.timelineSource || "Lecture video active",
    });
  }

  rows.push({
    dimension: "Segment dominant",
    prescrit: context.operationName || context.station || "Poste observe",
    reel: context.topSegment ? `${context.topSegment} · ${context.globalRisk}/100` : `${context.globalRisk}/100`,
    impact: context.riskLabel || context.statusNote || "Signal dominant issu de la video analysee.",
  });

  rows.push({
    dimension: "Fiabilite analytique",
    prescrit: "Cible >= 80/100",
    reel: `${context.reliabilityScore || 0}/100`,
    impact: context.reliabilityLabel || "Depend de la qualite de capture et de la couverture.",
  });

  if (context.gapScore != null) {
    rows.push({
      dimension: "Conformite prescrit / reel",
      prescrit: "Deviation <= 20/100",
      reel: `${context.gapScore}/100`,
      impact: context.gapSeverityLabel || "Mesure video partagee.",
    });
  }

  return rows.slice(0, 5);
}

function buildMeasureRows(context, workstations, pool) {
  const topWorkstation = workstations[0];
  const analysesCount = pool.length;

  return [
    [
      "Risque global consolide",
      `${context.globalRisk || avg(workstations.map((item) => item.score))}/100`,
      "<= 40/100",
      context.riskLabel || "Lecture terrain issue de la video active",
    ],
    [
      "Fiabilite des donnees",
      `${context.reliabilityScore || avg(workstations.map((item) => item.reliability))}/100`,
      ">= 80/100",
      context.reliabilityLabel || `${analysesCount} analyse(s) partagee(s)`,
    ],
    [
      "Ecart prescrit / reel",
      context.gapScore != null ? `${context.gapScore}/100` : "Non calcule",
      "<= 20/100",
      context.gapSeverityLabel || "A consolider avec la fiche operatoire",
    ],
    [
      "Cadence observee",
      context.observedCadencePerMin ? `${Math.round(context.observedCadencePerMin)}/min` : "Non mesuree",
      context.expectedCadencePerMin ? `${Math.round(context.expectedCadencePerMin)}/min` : "A definir",
      context.timelineSource || "Video active",
    ],
    [
      "Poste principal",
      topWorkstation?.name || context.station || "Non documente",
      "Traitement prioritaire P1/P2",
      topWorkstation?.recommendation || "Verifier les recommandations terrain",
    ],
    [
      "Volume analyse",
      context.durationSeconds ? `${context.durationSeconds} s` : `${analysesCount} analyse(s)`,
      "Tendance hebdomadaire",
      context.filename || "Historique partage",
    ],
  ];
}

function buildRoadmap(actions, context, workstations, pool) {
  const topAction = actions[0]?.action || "Confirmer le premier traitement terrain";
  const secondAction = actions[1]?.action || "Stabiliser la methode de travail observee";
  const mainWorkstation = workstations[0]?.name || context.station || "poste actif";

  return [
    [
      "Phase 1",
      "Validation du signal video",
      `${pool.length || 1} analyse(s) consolidee(s) sur ${mainWorkstation} avec fiabilite ${context.reliabilityScore || avg(workstations.map((item) => item.reliability))}/100.`,
    ],
    [
      "Phase 2",
      "Traitement des priorites",
      topAction,
    ],
    [
      "Phase 3",
      "Reduction des ecarts prescrit / reel",
      context.gapScore != null
        ? `Score actuel ${context.gapScore}/100, severite ${context.gapSeverityLabel || "a confirmer"}.`
        : secondAction,
    ],
    [
      "Phase 4",
      "Pilotage et preuve",
      `Suivre le risque consolide, la fiabilite partagee et les segments dominants (${context.topSegment || "non documente"}).`,
    ],
  ];
}

export function buildQualityLiveDataset({ context, historyItems = [] } = {}) {
  const sharedContext = buildScientificSharedContext(context);
  const normalizedHistory = safeArray(historyItems)
    .map((item) => buildScientificSharedContext(item))
    .filter((item) => item.hasData);
  const pool = normalizedHistory.length
    ? normalizedHistory
    : sharedContext.hasData
      ? [sharedContext]
      : [];
  const workstations = buildStationSnapshots(pool);
  const rows = buildIncidentRows(pool);
  const actions = buildActionCards(sharedContext, workstations);
  const prescritReel = buildPrescritReelRows(sharedContext);
  const roadmap = buildRoadmap(actions, sharedContext, workstations, pool);
  const measures = buildMeasureRows(sharedContext, workstations, pool);
  const averageScore = avg(workstations.map((item) => item.score));
  const p1Count = workstations.filter((item) => item.priority === "P1").length;
  const reliabilityScore =
    sharedContext.reliabilityScore || avg(workstations.map((item) => item.reliability));
  const meta = {
    hasData: Boolean(pool.length),
    analysesCount: pool.length,
    analysisId: sharedContext.analysisId || normalizedHistory[0]?.analysisId || null,
    sourceLabel: sharedContext.analysisId
      ? `Analyse #${sharedContext.analysisId}`
      : normalizedHistory[0]?.analysisId
        ? `Historique #${normalizedHistory[0].analysisId}`
        : "Flux partage",
    station: sharedContext.station || workstations[0]?.name || "",
    operatorName: sharedContext.operatorName || "",
    reliabilityScore,
    globalRisk: sharedContext.globalRisk || averageScore,
    topSegment: sharedContext.topSegment || workstations[0]?.topSegment || "",
    statusNote:
      sharedContext.statusNote ||
      "Aucune note de statut disponible.",
    updatedAt: sharedContext.createdAt || normalizedHistory[0]?.createdAt || "",
    sharedContext,
  };

  const posts = workstations.map((item) => ({
    name: item.name,
    people: item.org,
    score: item.score,
    priority: item.priority,
    issue: item.issue,
    quality: item.quality,
    recommendation: item.recommendation,
  }));

  const executiveKpis = [
    [
      "Score composite",
      `${meta.globalRisk || averageScore}/100`,
      sharedContext.riskLabel || "Risque consolide depuis la video active",
      meta.globalRisk >= 75 ? "#EA580C" : meta.globalRisk >= 55 ? "#CA8A04" : "#16A34A",
    ],
    [
      "Postes critiques",
      `${p1Count} P1`,
      workstations.slice(0, 2).map((item) => item.name).join(" + ") || "Aucun poste critique prioritaire",
      p1Count ? "#DC2626" : "#16A34A",
    ],
    [
      "Actions prioritaires",
      `${actions.length}`,
      "Plan derive des segments critiques et des ecarts observes",
      "#0891B2",
    ],
    [
      "Fiabilite live",
      `${reliabilityScore}/100`,
      sharedContext.reliabilityLabel || "Cohesion de la source partagee",
      "#16A34A",
    ],
  ];

  const kpiSystem = [
    ["Score composite qualite x terrain", `${meta.globalRisk || averageScore}/100`, sharedContext.riskLabel || "Indice consolide du systeme"],
    ["Postes critiques P1", `${p1Count}`, workstations.slice(0, 2).map((item) => item.name).join(" + ") || "Aucun poste prioritaire"],
    ["Actions prioritaires", `${actions.length}`, "Actions derivees de la video et des ecarts constates"],
    ["Fiabilite du pilotage", `${reliabilityScore}/100`, sharedContext.reliabilityLabel || "Partage des donnees cross-pages"],
  ];

  const recommendationsMatrix = actions.map((item) => [
    item.p,
    item.station || meta.station || "Poste actif",
    item.action,
    item.impact,
  ]);

  return {
    meta,
    rows,
    stations: workstations,
    workstations: workstations.map((item) => ({
      name: item.name,
      org: item.org,
      score: item.score,
      severity: item.severity,
      frequency: item.frequency,
      risk: item.issue,
      quality: item.quality,
      action: item.recommendation,
      priority: item.priority,
      reliability: item.reliability,
    })),
    posts,
    executiveKpis,
    kpiSystem,
    actions,
    roadmap,
    prescritReel,
    measures,
    recommendationsMatrix,
    standards: LIVE_REPORT_STANDARDS,
  };
}
