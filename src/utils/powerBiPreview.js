const SEGMENT_LABELS = {
  neck: "Cou",
  shoulders: "Epaules",
  elbows: "Coudes",
  wrists: "Poignets",
  trunk: "Tronc",
  hips: "Hanches",
  knees: "Genoux",
};

const BLOCKED_ANALYSIS_MARKERS = ["proxy", "fallback", "synthetic", "unavailable", "estimated"];
const BLOCKED_MEASUREMENT_MARKERS = ["proxy", "synthetic", "unavailable", "estimated"];
const TRUSTED_TIMELINE_SOURCES = new Set(["observed_timeline"]);

function safeNumber(value, fallback = 0) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

function numericOrNull(value) {
  if (value === null || value === undefined || value === "") return null;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

function asArray(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (value === null || value === undefined || value === "") return [];
  return [value];
}

function riskValue(value) {
  if (value && typeof value === "object") {
    return value.value === undefined || value.value === null || value.value === ""
      ? null
      : safeNumber(value.value, 0);
  }
  return value === null || value === undefined || value === ""
    ? null
    : safeNumber(value, 0);
}

function gainValue(value) {
  if (value && typeof value === "object") {
    return value.score_points === undefined ||
      value.score_points === null ||
      value.score_points === ""
      ? null
      : safeNumber(value.score_points, 0);
  }
  return value === null || value === undefined || value === ""
    ? null
    : safeNumber(value, 0);
}

function normalizeSummary(summary, observed) {
  const current = summary && typeof summary === "object" ? summary : {};
  const source = observed && typeof observed === "object" ? observed : {};
  return {
    global_risk_score:
      current?.global_risk_score ??
      numericOrNull(source?.global_risk_score ?? source?.strain_index),
    confidence_index:
      current?.confidence_index ?? numericOrNull(source?.confidence_index),
    fatigue_index: current?.fatigue_index ?? numericOrNull(source?.fatigue_index),
    duration_sec: current?.duration_sec ?? numericOrNull(source?.duration_sec),
    rula_score: current?.rula_score ?? numericOrNull(source?.rula_score),
    reba_score: current?.reba_score ?? numericOrNull(source?.reba_score),
    ocra_score: current?.ocra_score ?? numericOrNull(source?.ocra_score),
    owas_score: current?.owas_score ?? numericOrNull(source?.owas_score),
    niosh_score: current?.niosh_score ?? numericOrNull(source?.niosh_score),
    frequency_per_min:
      current?.frequency_per_min ?? numericOrNull(source?.frequency_per_min),
    analysis_mode: current?.analysis_mode ?? source?.analysis_mode,
    measurement_origin:
      current?.measurement_origin ?? source?.measurement_origin,
    data_reliability: current?.data_reliability ?? source?.data_reliability,
    video_analysis_available:
      current?.video_analysis_available ?? source?.video_analysis_available,
    data_quality: current?.data_quality ?? source?.data_quality ?? {},
  };
}

function hasTrustedVideoEvidence(summary) {
  const analysisMode = String(summary?.analysis_mode || "").trim().toLowerCase();
  const measurementOrigin = String(summary?.measurement_origin || "")
    .trim()
    .toLowerCase();
  const reliability = String(summary?.data_reliability || "")
    .trim()
    .toLowerCase();
  const videoAnalysisAvailable = Boolean(summary?.video_analysis_available);
  return (
    videoAnalysisAvailable &&
    !BLOCKED_ANALYSIS_MARKERS.some((marker) => analysisMode.includes(marker)) &&
    !BLOCKED_MEASUREMENT_MARKERS.some((marker) => measurementOrigin.includes(marker)) &&
    reliability !== "low"
  );
}

function hasOperationSheet(gapAnalysis) {
  const expected = gapAnalysis?.expected || {};
  return [
    "task_name",
    "cycle_time_sec",
    "cadence_per_min",
    "prescribed_posture",
    "gesture_sequence",
    "reach_envelope",
  ].some((field) => {
    const value = expected?.[field];
    return !(
      value === null ||
      value === undefined ||
      value === "" ||
      (Array.isArray(value) && !value.length)
    );
  });
}

function buildTimelineRows({
  analysisId,
  fatigueDrift,
  screening,
  observed,
  summary,
}) {
  const rawTimeline = Array.isArray(observed?.timeline) ? observed.timeline : [];
  const timelineSource = String(
    fatigueDrift?.timeline_source || summary?.data_quality?.timeline_source || ""
  );
  if (!TRUSTED_TIMELINE_SOURCES.has(timelineSource)) {
    return [];
  }

  const segmentRows = screening?.by_segment || {};
  return rawTimeline
    .map((point) => {
      const sourcePoint =
        point && typeof point === "object" ? point : { value: point };
      const timeBucket =
        sourcePoint?.timestamp ?? sourcePoint?.label ?? sourcePoint?.phase ?? null;
      if (timeBucket === null || timeBucket === undefined || timeBucket === "") {
        return null;
      }

      const driftScore = numericOrNull(sourcePoint?.value);
      if (driftScore === null) return null;
      const row = {
        analysis_id: analysisId,
        time_bucket: timeBucket,
        pace: null,
        pauses: null,
        drift_score: driftScore,
        fatigue_drift: driftScore,
      };

      Object.keys(SEGMENT_LABELS).forEach((segment) => {
        const baseScore = numericOrNull(segmentRows?.[segment]?.score);
        row[segment] =
          baseScore === null
            ? null
            : Math.round(
                baseScore *
                  Math.max(0.35, Math.min(1.2, driftScore / 100 || 0.35))
              );
      });

      return row;
    })
    .filter(Boolean);
}

function buildGapRows({ analysisId, gapAnalysis }) {
  if (!gapAnalysis || !hasOperationSheet(gapAnalysis)) {
    return [];
  }

  return [
    {
      analysis_id: analysisId,
      phase: "global_cycle",
      gap_type: "cycle_time",
      expected: gapAnalysis?.expected?.cycle_time_sec,
      observed: gapAnalysis?.observed?.cycle_time_sec,
      delta: gapAnalysis?.delta?.cycle_time_sec,
      severity: gapAnalysis?.deviation_severity,
      possible_causes: asArray(gapAnalysis?.possible_causes).join(" | "),
      root_cause: asArray(gapAnalysis?.possible_causes)[0] || "",
      ergonomic_explanation: gapAnalysis?.ergonomic_explanation,
      production_explanation: gapAnalysis?.production_explanation,
      explanation: gapAnalysis?.ergonomic_explanation,
      redesign_proposal: asArray(
        gapAnalysis?.corrective_redesign_proposal
      ).join(" | "),
      redesign_action:
        asArray(gapAnalysis?.corrective_redesign_proposal)[0] || "",
    },
    {
      analysis_id: analysisId,
      phase: "postural_profile",
      gap_type: "posture",
      expected: gapAnalysis?.expected?.prescribed_posture,
      observed: gapAnalysis?.observed?.observed_posture,
      delta: gapAnalysis?.delta?.posture,
      severity: gapAnalysis?.deviation_severity,
      possible_causes: asArray(gapAnalysis?.possible_causes).join(" | "),
      root_cause:
        asArray(gapAnalysis?.possible_causes)[1] ||
        asArray(gapAnalysis?.possible_causes)[0] ||
        "",
      ergonomic_explanation: gapAnalysis?.ergonomic_explanation,
      production_explanation: gapAnalysis?.production_explanation,
      explanation: gapAnalysis?.ergonomic_explanation,
      redesign_proposal: asArray(
        gapAnalysis?.corrective_redesign_proposal
      ).join(" | "),
      redesign_action:
        asArray(gapAnalysis?.corrective_redesign_proposal)[1] ||
        asArray(gapAnalysis?.corrective_redesign_proposal)[0] ||
        "",
    },
  ];
}

function buildDaxMeasures() {
  return [
    {
      name: "Global Risk Avg",
      expression: "Global Risk Avg = AVERAGE(Analyses[global_risk])",
      description: "Moyenne du risque global sur les analyses chargees.",
    },
    {
      name: "Critical Segment Count",
      expression:
        'Critical Segment Count = COUNTROWS(FILTER(Segments, Segments[severity] IN {"VERY HIGH", "CRITICAL"}))',
      description: "Nombre de segments a vigilance elevee.",
    },
    {
      name: "Conformity Score Avg",
      expression: "Conformity Score Avg = AVERAGE(Analyses[conformity_score])",
      description: "Indicateur moyen de conformite prescrit/reel.",
    },
    {
      name: "Fatigue Drift Avg",
      expression: "Fatigue Drift Avg = AVERAGE(Timeline[fatigue_drift])",
      description: "Derive moyenne de fatigue sur les buckets temporels.",
    },
    {
      name: "Priority Action Count",
      expression:
        'Priority Action Count = COUNTROWS(FILTER(Actions, Actions[level] = "priority" || Actions[status] = "priority"))',
      description: "Nombre d'actions prioritaires.",
    },
    {
      name: "Total Critical Time",
      expression:
        "Total Critical Time = COUNTROWS(FILTER(Timeline, Timeline[fatigue_drift] >= 70))",
      description: "Nombre de buckets reels en criticite elevee.",
    },
    {
      name: "Avg Confidence",
      expression: "Avg Confidence = AVERAGE(Analyses[confidence])",
      description: "Confiance moyenne des analyses video chargees.",
    },
    {
      name: "Top Risky Segment",
      expression:
        'Top Risky Segment = MAXX(TOPN(1, SUMMARIZE(Segments, Segments[segment], "avg_score", AVERAGE(Segments[score])), [avg_score], DESC), Segments[segment])',
      description: "Segment au score moyen le plus eleve.",
    },
    {
      name: "Fatigue Trend",
      expression:
        "Fatigue Trend = AVERAGE(Timeline[fatigue_drift]) - MIN(Timeline[fatigue_drift])",
      description: "Amplitude de derive de fatigue sur la timeline observee.",
    },
    {
      name: "Risk Reduction After Correction",
      expression:
        "Risk Reduction After Correction = AVERAGEX(BeforeAfter, BeforeAfter[before_score] - BeforeAfter[after_score])",
      description:
        "Reduction moyenne du score avant/apres lorsqu'une preuve existe.",
    },
  ];
}

function buildDashboardSpecs() {
  return {
    executive: [
      "Risque global",
      "Top segments",
      "Top postes",
      "Cout de l'inaction",
      "ROI prevention",
      "Top recommandations",
    ],
    five_dimensions: [
      "Vue 5D",
      "Alertes temps reel",
      "Comparaison avant/apres",
      "Actions correctives",
    ],
    ergonomie_expert: [
      "Scores multi-methodes",
      "Body segments",
      "Ecarts prescrit/reel",
      "Fatigue drift",
      "Galerie de frames critiques",
    ],
    production_hse: [
      "Postes prioritaires",
      "Evolution avant/apres",
      "Conformite operationnelle",
      "Suivi des actions",
    ],
    psychosocial_biomecanique: [
      "Charge combinee",
      "Amplificateurs",
      "Croisement cadence / fatigue / contrainte",
    ],
  };
}

function emptyTables() {
  return {
    analyses: [],
    segments: [],
    scores_methods: [],
    gaps: [],
    timeline: [],
    recommendations: [],
    frames: [],
    media: [],
    actions: [],
    before_after: [],
    fact_analysis: [],
    fact_timeline: [],
    fact_frames: [],
    fact_gaps: [],
    fact_actions: [],
    dim_segment: [],
    dim_phase: [],
    dim_station: [],
    dim_operator: [],
  };
}

export function buildPowerBiPreview({
  analysisId,
  suite,
  observed,
  mediaBundle,
  operatorName,
  stationMode,
  scenarioMode,
}) {
  const summary = normalizeSummary(suite?.bundle?.summary || suite?.summary, observed);
  const screening = suite?.screening || suite?.bundle?.screening || {};
  const gapAnalysis = suite?.gapAnalysis || suite?.gap_analysis || {};
  const fatigueDrift = suite?.fatigueDrift || suite?.fatigue_drift || {};
  const psychosocial =
    suite?.psychosocialOverlay || suite?.psychosocial_overlay || {};
  const roi = suite?.roi || suite?.bundle?.roi || {};
  const roadmap = suite?.roadmap || suite?.bundle?.roadmap || {};
  const fiveDimensions =
    suite?.fiveDimensions || suite?.bundle?.five_dimensions || {};
  const alerts = suite?.alerts || suite?.bundle?.real_time_alerts || {};
  const trusted = hasTrustedVideoEvidence(summary);
  const analysisKey =
    analysisId ||
    observed?.analysis_id ||
    observed?.id ||
    (trusted ? "live-session" : null);
  const conformityDeviation = numericOrNull(gapAnalysis?.deviation_score);
  const daxMeasures = buildDaxMeasures();
  const dashboardSpecs = buildDashboardSpecs();

  if (!trusted || !analysisKey) {
    return {
      analysis_id: analysisKey,
      mode: "waiting_for_measured_evidence",
      status: "waiting_for_measured_evidence",
      generated_at: new Date().toISOString(),
      hierarchy: ["site", "atelier", "poste", "operateur", "analyse"],
      relations: [],
      tables: emptyTables(),
      dax_measures: daxMeasures,
      suggested_kpis: [
        "Risque global",
        "Conformite prescrit/reel",
        "Fatigue drift",
        "Charge psychosociale",
        "ROI prevention",
        "Alertes critiques",
        "Top actions",
      ],
      alert_snapshot: alerts,
      five_dimension_summary: fiveDimensions,
      dashboard_specs: dashboardSpecs,
      note: "No trusted measured video evidence is available yet. Power BI tables remain empty until a real analysis is produced from the uploaded video and linked operation sheet.",
    };
  }

  const analysesTable = [
    {
      analysis_id: analysisKey,
      operator: operatorName || null,
      station: stationMode || null,
      task: gapAnalysis?.expected?.task_name || null,
      line: null,
      workshop: null,
      site: null,
      date: new Date().toISOString(),
      scenario: scenarioMode || null,
      duration: summary?.duration_sec,
      global_risk: summary?.global_risk_score,
      confidence: summary?.confidence_index,
      fatigue_index: summary?.fatigue_index,
      conformity_score:
        hasOperationSheet(gapAnalysis) && conformityDeviation !== null
          ? Math.max(0, 100 - conformityDeviation)
          : null,
      psychosocial_score: psychosocial?.overlay_score ?? null,
      roi_prevention:
        roi?.prevention_roi !== undefined ? roi.prevention_roi : null,
      evidence_status: "ready",
      evidence_reason: null,
    },
  ];

  const segmentsTable = asArray(screening?.segments).map((item) => ({
    analysis_id: analysisKey,
    segment: item?.segment,
    segment_label_fr:
      item?.label_fr || SEGMENT_LABELS[item?.segment] || item?.segment,
    score: item?.score,
    severity: item?.severity,
    frequency: item?.repetition_frequency_per_min,
    duration: item?.exposure_duration_sec,
    posture_deviation: item?.posture_deviation,
    force_contribution: item?.force_contribution,
    confidence: item?.confidence_index,
    priority_level: item?.urgency_level,
    probable_tms: item?.probable_tms_disorder,
    probable_disorder: item?.probable_disorder,
    estimated_risk: riskValue(item?.estimated_risk),
    expected_gain: gainValue(item?.expected_improvement_gain),
    corrective_priority: item?.urgency_level,
  }));

  const scoresMethods = [
    {
      analysis_id: analysisKey,
      rula: summary?.rula_score,
      reba: summary?.reba_score,
      ocra: summary?.ocra_score,
      owas: summary?.owas_score,
      niosh: summary?.niosh_score,
      fatigue_drift: fatigueDrift?.fatigue_drift_score,
      psychosocial_load: psychosocial?.overlay_score,
      prevention_priority: roadmap?.roadmap_score,
    },
  ].filter((row) =>
    [
      row.rula,
      row.reba,
      row.ocra,
      row.owas,
      row.niosh,
      row.fatigue_drift,
      row.psychosocial_load,
      row.prevention_priority,
    ].some((value) => value !== null && value !== undefined)
  );

  const recommendations = asArray(roadmap?.actions).map((action, index) => ({
    analysis_id: analysisKey,
    recommendation_id: `rec-${index + 1}`,
    category: "roadmap",
    level: index < 3 ? "priority" : "planned",
    target_segment: screening?.top_segments?.[0]?.segment || null,
    action_type: null,
    expected_impact: null,
    feasibility: null,
    priority: index + 1,
    action,
  }));

  const actions = asArray(fiveDimensions?.corrective_actions).map(
    (action, index) => ({
      analysis_id: analysisKey,
      action_id: action?.action_id || `action-${index + 1}`,
      action_type: action?.type || null,
      target_segment:
        action?.target_segment || screening?.top_segments?.[0]?.segment || null,
      cost: gainValue(action?.cost),
      expected_impact:
        gainValue(action?.expected_gain) ?? action?.expected_gain ?? null,
      feasibility: action?.feasibility ?? null,
      roi: roi?.prevention_roi ?? null,
      status: action?.status ?? null,
      validation_before_after: action?.validation_before_after ?? null,
    })
  );

  const frames = asArray(mediaBundle?.captures)
    .filter((item) => item?.image_path)
    .map((item, index) => ({
      analysis_id: analysisKey,
      frame_id: item?.frame_id || item?.id || `frame-${index + 1}`,
      timestamp: item?.timestamp || null,
      image_path: item?.image_path,
      segment: item?.segment || null,
      annotation: item?.annotation || item?.note || null,
      linked_risk_score:
        item?.linked_risk_score ?? item?.priority_score ?? null,
    }));

  const gaps = buildGapRows({ analysisId: analysisKey, gapAnalysis });
  const timeline = buildTimelineRows({
    analysisId: analysisKey,
    fatigueDrift,
    screening,
    observed,
    summary,
  });
  const beforeAfter = Array.isArray(suite?.beforeAfter?.rows)
    ? suite.beforeAfter.rows
    : [];

  const dimSegment = Object.keys(SEGMENT_LABELS).map((segment, index) => ({
    segment_key: segment,
    segment_label_fr: SEGMENT_LABELS[segment],
    segment_order: index + 1,
  }));

  const dimPhase = [...new Set(timeline.map((row) => row?.time_bucket).filter(Boolean))].map(
    (phase, index) => ({
      phase_key: `phase_${index + 1}`,
      phase_label: phase,
      phase_order: index + 1,
    })
  );

  const dimStation = stationMode || analysisKey
    ? [
        {
          station_key: String(stationMode || analysisKey),
          station: stationMode || null,
          line: null,
          workshop: null,
          site: null,
        },
      ]
    : [];

  const dimOperator = operatorName || analysisKey
    ? [
        {
          operator_key: String(operatorName || analysisKey),
          operator: operatorName || null,
          station: stationMode || null,
          analysis_id: analysisKey,
        },
      ]
    : [];

  return {
    analysis_id: analysisKey,
    mode: analysisId ? "live-preview" : "live-session",
    status: "ready",
    generated_at: new Date().toISOString(),
    hierarchy: ["site", "atelier", "poste", "operateur", "analyse"],
    relations: [
      { from: "Analyses[analysis_id]", to: "Segments[analysis_id]" },
      { from: "Analyses[analysis_id]", to: "ScoresMethods[analysis_id]" },
      { from: "Analyses[analysis_id]", to: "Gaps[analysis_id]" },
      { from: "Analyses[analysis_id]", to: "Timeline[analysis_id]" },
      { from: "Analyses[analysis_id]", to: "Frames[analysis_id]" },
      { from: "Analyses[analysis_id]", to: "Recommendations[analysis_id]" },
      { from: "Analyses[analysis_id]", to: "Actions[analysis_id]" },
      { from: "Analyses[analysis_id]", to: "BeforeAfter[analysis_id]" },
      { from: "FactAnalysis[analysis_id]", to: "DimOperator[analysis_id]" },
      { from: "FactAnalysis[station]", to: "DimStation[station]" },
      { from: "FactTimeline[time_bucket]", to: "DimPhase[phase_label]" },
      { from: "Segments[segment]", to: "DimSegment[segment_key]" },
    ],
    tables: {
      analyses: analysesTable,
      segments: segmentsTable,
      scores_methods: scoresMethods,
      gaps,
      timeline,
      recommendations,
      frames,
      media: frames,
      actions,
      before_after: beforeAfter,
      fact_analysis: analysesTable,
      fact_timeline: timeline,
      fact_frames: frames,
      fact_gaps: gaps,
      fact_actions: actions,
      dim_segment: dimSegment,
      dim_phase: dimPhase,
      dim_station: dimStation,
      dim_operator: dimOperator,
    },
    dax_measures: daxMeasures,
    suggested_kpis: [
      "Risque global",
      "Conformite prescrit/reel",
      "Fatigue drift",
      "Charge psychosociale",
      "ROI prevention",
      "Alertes critiques",
      "Top actions",
    ],
    alert_snapshot: alerts,
    five_dimension_summary: fiveDimensions,
    dashboard_specs: dashboardSpecs,
    note: "Measured Power BI preview generated only from the uploaded video evidence, linked operation sheet, and real scientific outputs currently available.",
  };
}
