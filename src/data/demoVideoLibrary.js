function getHeatmap(analysis) {
  const candidate = analysis?.result || analysis || {};
  return candidate?.heatmap && typeof candidate.heatmap === "object"
    ? candidate.heatmap
    : {};
}

function mean(values) {
  const safeValues = values.filter((value) => Number.isFinite(value));
  if (!safeValues.length) return 0;
  return safeValues.reduce((sum, value) => sum + value, 0) / safeValues.length;
}

function resolveVideoUrl({ analysis, videoUrl }) {
  return (
    videoUrl ||
    analysis?.video_url ||
    analysis?.video_path ||
    analysis?.result?.video_url ||
    analysis?.result?.video_path ||
    ""
  );
}

function resolveFocusSegments({ heatmap, segmentDiagnostic }) {
  const diagnosticSegments = Array.isArray(segmentDiagnostic?.top_segments)
    ? segmentDiagnostic.top_segments
        .map((segment) => segment?.segment)
        .filter(Boolean)
    : [];

  if (diagnosticSegments.length) {
    return diagnosticSegments.slice(0, 4);
  }

  return Object.entries(heatmap)
    .filter(([, value]) => Number(value) > 0)
    .sort((left, right) => Number(right?.[1] || 0) - Number(left?.[1] || 0))
    .map(([segment]) => segment)
    .slice(0, 4);
}

function severityFromRisk(relatedRisk) {
  if (!Number.isFinite(relatedRisk) || relatedRisk <= 0) return "Not measured";
  if (relatedRisk >= 75) return "Tres eleve";
  if (relatedRisk >= 55) return "Eleve";
  if (relatedRisk >= 35) return "Modere";
  return "Surveillance";
}

export function buildDemoVideoLibrary({
  analysis,
  operationGap,
  segmentDiagnostic,
  videoUrl,
  videoName,
} = {}) {
  const resolvedVideoUrl = resolveVideoUrl({ analysis, videoUrl });
  if (!resolvedVideoUrl) return [];

  const heatmap = getHeatmap(analysis);
  const focusSegments = resolveFocusSegments({ heatmap, segmentDiagnostic });
  const relatedRisk = focusSegments.length
    ? Math.round(
        mean(focusSegments.map((segment) => Number(heatmap?.[segment] || 0)))
      )
    : null;
  const gapDeltaRaw = Math.abs(
    Number(operationGap?.deltas?.cycle_time_delta_pct || 0)
  );
  const confidence =
    Number(segmentDiagnostic?.global_summary?.confidence_index) ||
    Number(segmentDiagnostic?.summary?.confidence_index) ||
    null;

  return [
    {
      id:
        analysis?.analysis_id ||
        analysis?.id ||
        analysis?.result?.analysis_id ||
        "live-uploaded-video",
      order: 0,
      title: videoName || analysis?.filename || "Uploaded measured video",
      subtitle:
        "Cette section reste strictement liée à la vidéo analysée et à ses mesures extraites.",
      videoSrc: resolvedVideoUrl,
      sourceUrl: resolvedVideoUrl,
      sourceLabel: "Uploaded video evidence",
      poster: "",
      severityTone: severityFromRisk(relatedRisk),
      relatedRisk,
      gapDelta: gapDeltaRaw ? `${gapDeltaRaw.toFixed(1)}%` : null,
      confidence,
      insight:
        relatedRisk && relatedRisk > 0
          ? "Lecture reliée aux segments réellement mesurés dans la vidéo analysée."
          : "Vidéo chargée. Les indicateurs apparaîtront après extraction des mesures biomécaniques.",
      focusSegments,
      riskSignals: Array.isArray(segmentDiagnostic?.top_segments)
        ? segmentDiagnostic.top_segments
            .slice(0, 4)
            .map((segment) => segment?.label_fr || segment?.segment)
            .filter(Boolean)
        : [],
      operationalUse:
        "Preuve vidéo principale utilisée pour alimenter les autres sections du cockpit.",
    },
  ];
}

const EMPTY_VIDEO_LIBRARY = [];

export default EMPTY_VIDEO_LIBRARY;
