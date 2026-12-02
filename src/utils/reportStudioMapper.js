const FALLBACK_TEXT = "Active derived evidence";

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function text(value, fallback = FALLBACK_TEXT) {
  if (value === null || value === undefined || value === "") return fallback;
  return String(value);
}

function numberOrNull(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function mapExecutiveSummary(raw) {
  const item = asObject(raw);
  return {
    title: text(item.title, "Report unavailable"),
    subtitle: text(item.subtitle),
    narrative: text(item.narrative),
    riskLevel: text(item.risk_level),
    confidenceScore: numberOrNull(item.confidence_score),
    topRisks: asArray(item.top_risks),
    urgentActions: asArray(item.urgent_actions),
    heroImage: asArray(item.hero_image),
  };
}

export function mapWorkstationIdentity(raw) {
  const item = asObject(raw);
  return {
    reportId: text(item.report_id, ""),
    analysisId: item.analysis_id ?? null,
    operator: text(item.operator),
    station: text(item.station),
    scenario: text(item.scenario),
    textileType: text(item.textile_type),
    videoPath: text(item.video_path),
    createdAt: text(item.created_at, ""),
    notes: text(item.notes),
  };
}

export function mapPrescribedVsReal(raw) {
  const item = asObject(raw);
  return {
    headline: text(item.headline),
    narrative: text(item.narrative),
    expected: asObject(item.expected),
    observed: asObject(item.observed),
    delta: asObject(item.delta),
    riskBadge: text(item.risk_badge),
    evidenceNotes: asArray(item.evidence_notes),
    matrix: asArray(item.matrix),
  };
}

export function mapBodyHeatmap(raw) {
  const item = asObject(raw);
  return {
    status: text(item.status, "unavailable"),
    reason: item.reason ? text(item.reason) : "",
    matrix: asArray(item.matrix).map((row) => ({
      segment: text(row?.segment, ""),
      label: text(row?.label, text(row?.segment, "")),
      score: numberOrNull(row?.score),
      severity: text(row?.severity),
      confidence: numberOrNull(row?.confidence),
      beforeScore: numberOrNull(row?.before_score),
      afterProjection: numberOrNull(row?.after_projection),
    })),
    views: asObject(item.views),
    maxScore: numberOrNull(item.max_score),
    confidenceScore: numberOrNull(item.confidence_score),
  };
}

export function mapBiomechanics(raw) {
  const item = asObject(raw);
  return {
    headline: text(item.headline),
    narrative: text(item.narrative),
    topSegments: asArray(item.top_segments),
    segmentCards: asArray(item.segment_cards),
    bodyHeatmap: mapBodyHeatmap(item.body_heatmap),
    timelineReference: asArray(item.timeline_reference),
    confidence: numberOrNull(item.confidence),
  };
}

export function mapTimeline(raw) {
  const source = asArray(raw?.timeline || raw);
  return source.map((row, index) => ({
    id: row?.bucket_index ?? index,
    phase: text(row?.phase, `bucket_${index + 1}`),
    start: row?.timestamp_start ?? null,
    end: row?.timestamp_end ?? null,
    riskScore: numberOrNull(row?.risk_score),
    severity: text(row?.severity),
    activeSegments: asArray(row?.active_segments),
    fatigue: row?.fatigue ?? null,
    confidence: numberOrNull(row?.confidence),
    sourceStatus: text(row?.source_status, "derived"),
    microPauseDetected: row?.micro_pause_detected ?? null,
  }));
}

export function mapFrameGallery(raw) {
  const source = asArray(raw?.frames || raw);
  return source.map((row, index) => ({
    id: text(row?.frame_id, `frame-${index + 1}`),
    title: text(row?.title, `Evidence frame ${index + 1}`),
    timestamp: row?.timestamp ?? null,
    segment: text(row?.segment),
    score: numberOrNull(row?.score),
    confidence: numberOrNull(row?.confidence),
    annotation: text(row?.annotation),
    sourcePath: text(row?.source_path, ""),
    overlay: asObject(row?.overlay),
  }));
}

export function mapRecommendations(raw) {
  return asArray(raw).map((row, index) => ({
    id: text(row?.id, `action-${index + 1}`),
    title: text(row?.title, "Action corrective"),
    priority: text(row?.priority),
    type: text(row?.type),
    segment: text(row?.segment),
    justification: text(row?.justification),
    impact: text(row?.impact),
    feasibility: text(row?.feasibility),
    owner: text(row?.owner),
  }));
}

export function mapRoiCards(raw) {
  const item = asObject(raw?.roi || raw);
  return {
    status: text(item.status, "unavailable"),
    costOfInaction: numberOrNull(item.cost_of_inaction),
    absenteeismSavings: numberOrNull(item.absenteeism_savings),
    productivityGain: numberOrNull(item.productivity_gain),
    defectReduction: numberOrNull(item.defect_reduction),
    cycleTimeImprovement: numberOrNull(item.cycle_time_improvement),
    paybackMonths: numberOrNull(item.capex_payback_months),
    riskReductionDelta: numberOrNull(item.workstation_risk_reduction_delta),
    projections: asArray(item.projections),
    assumptions: asObject(item.assumptions),
  };
}

export function mapAppendix(raw) {
  const item = asObject(raw);
  return {
    figureCatalog: asArray(item.figure_catalog),
    tableCatalog: asArray(item.table_catalog),
    references: asArray(item.references),
    frames: mapFrameGallery(item.frames),
    reportSections: asArray(item.report_sections),
    confidenceNotes: asObject(item.confidence_notes),
  };
}

export function mapMetadata(raw) {
  const item = asObject(raw);
  return {
    reportId: text(item.report_id, ""),
    analysisId: item.analysis_id ?? null,
    generatedAt: text(item.generated_at, ""),
    version: item.version ?? 1,
    status: text(item.status, "unavailable"),
    confidenceScore: numberOrNull(item.confidence_score),
    riskBand: text(item.risk_band),
    exportMode: text(item.export_mode),
    warnings: asArray(item.warnings),
    chapterOrder: asArray(item.chapter_order),
  };
}

export function mapReportHistory(raw) {
  const payload = asObject(raw);
  return {
    items: asArray(payload.items).map((item) => ({
      reportId: text(item?.report_id, ""),
      analysisId: item?.analysis_id ?? null,
      title: text(item?.title, "Report"),
      subtitle: text(item?.subtitle),
      operator: text(item?.operator),
      station: text(item?.station),
      status: text(item?.status),
      confidenceScore: numberOrNull(item?.confidence_score),
      riskLevel: text(item?.risk_level),
      createdAt: text(item?.created_at, ""),
      updatedAt: text(item?.updated_at, ""),
      version: item?.version ?? 1,
    })),
    count: payload.count ?? 0,
  };
}

export function mapReportStudioReport(raw) {
  const payload = asObject(raw);
  return {
    executiveSummary: mapExecutiveSummary(payload.executive_summary),
    workstationIdentity: mapWorkstationIdentity(payload.workstation_identity),
    prescribedVsReal: mapPrescribedVsReal(payload.prescribed_vs_real),
    biomechanics: mapBiomechanics(payload.biomechanics),
    healthProjection: asObject(payload.health_projection),
    rootCause5M: asObject(payload.root_cause_5m),
    recommendations: mapRecommendations(payload.recommendations),
    roi: mapRoiCards(payload.roi),
    timeline: mapTimeline(payload.timeline),
    criticalFrames: mapFrameGallery(payload.critical_frames),
    appendix: mapAppendix(payload.appendix),
    metadata: mapMetadata(payload.metadata),
    aiSummary: asObject(payload.ai_summary),
    reportLibraryCard: asObject(payload.report_library_card),
  };
}

export function emptyReportStudioState() {
  return mapReportStudioReport({});
}

