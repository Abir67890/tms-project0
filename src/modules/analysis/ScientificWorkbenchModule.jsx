"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";
import { useEffect, useMemo, useState } from "react";

import CardShell from "../../components/common/CardShell";
import { DiagnosisRealtimeWorkspace } from "../../components/dashboard/DesktopVisualWorkspaces";
import VideoEvidenceDashboard from "../../components/dashboard/VideoEvidenceDashboard";
import OperationSheetEditor from "../../components/gap-analysis/OperationSheetEditor";
import ExecutiveSummaryPanel from "../../components/reports/ExecutiveSummaryPanel";
import useAnalysisRunner from "../../hooks/useAnalysisRunner";
import useHistoryFilters from "../../hooks/useHistoryFilters";
import useVideoDashboard from "../../hooks/useVideoDashboard";
import { resolveApiBase } from "../../config/apiConfig";
import { createAnalysisService } from "../../services/analysisService";
import FutureEvidenceModule from "../future/FutureEvidenceModule";
import FiveDimensionsModule from "./FiveDimensionsModule";
import GapAnalysisModule from "../gap-analysis/GapAnalysisModule";
import FatigueDriftModule from "../fatigue-drift/FatigueDriftModule";
import IndustrialAutonomousNervousSystemModule from "../governance/IndustrialAutonomousNervousSystemModule";
import MediaIntelligenceModule from "../media/MediaIntelligenceModule";
import PowerBiModule from "../powerbi/PowerBiModule";
import PsychosocialOverlayModule from "../psychosocial/PsychosocialOverlayModule";
import RoiModule from "../roi/RoiModule";
import ScientificBundleModule from "../reporting/ScientificBundleModule";
import TmsDiagnosticModule from "../tms-diagnosis/TmsDiagnosticModule";

const DEFAULT_OPERATION_SHEET = {
  sheet_id: "",
  task_name: "",
  station: "",
  sheet_reference: "",
  cycle_time_sec: null,
  cadence_per_min: null,
  prescribed_posture: "",
  reach_envelope: "",
  force_pattern: "",
  micro_pauses_per_hour: null,
  gesture_sequence: [],
  tools: [],
  expected_segments: [],
  quality_constraints: "",
  environmental_conditions: "",
  difficulty_level: "",
  required_training: "",
  safety_instructions: "",
};

const DEFAULT_PSYCHOSOCIAL = {
  transcript: "",
  operator_comments: [],
  emotional_fatigue: null,
  workload_pressure: null,
  pace_pressure: null,
  interruptions: null,
  uncertainty: null,
  role_ambiguity: null,
  temporal_stress: null,
  perceived_physical_strain: null,
};

function asDelimitedText(value) {
  if (Array.isArray(value)) {
    return value.join(", ");
  }
  return value ? String(value) : "";
}

function cleanText(value) {
  const text = String(value ?? "").trim();
  return text || null;
}

function toNullableNumber(value) {
  if (value === "" || value === null || value === undefined) {
    return null;
  }
  const numeric = Number(String(value).replace(",", "."));
  return Number.isFinite(numeric) ? numeric : null;
}

function formatAppliedAt(value) {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toLocaleString("fr-FR");
}

function parseDelimitedText(value) {
  return String(value || "")
    .split(/[,\n;]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function createOperationSheet(stationMode) {
  return {
    ...DEFAULT_OPERATION_SHEET,
    station: stationMode || "",
  };
}

function createOperationSheetDraft(sheet) {
  return {
    ...sheet,
    cycle_time_sec: sheet?.cycle_time_sec ?? "",
    cadence_per_min: sheet?.cadence_per_min ?? "",
    micro_pauses_per_hour: sheet?.micro_pauses_per_hour ?? "",
    gesture_sequence_text: asDelimitedText(sheet?.gesture_sequence),
    tools_text: asDelimitedText(sheet?.tools),
    expected_segments_text: asDelimitedText(sheet?.expected_segments),
  };
}

function normalizeOperationSheetDraft(draft) {
  return {
    sheet_id: cleanText(draft?.sheet_id),
    task_name: cleanText(draft?.task_name),
    station: cleanText(draft?.station),
    sheet_reference: cleanText(draft?.sheet_reference),
    cycle_time_sec: toNullableNumber(draft?.cycle_time_sec),
    cadence_per_min: toNullableNumber(draft?.cadence_per_min),
    prescribed_posture: cleanText(draft?.prescribed_posture),
    reach_envelope: cleanText(draft?.reach_envelope),
    force_pattern: cleanText(draft?.force_pattern),
    micro_pauses_per_hour: toNullableNumber(draft?.micro_pauses_per_hour),
    gesture_sequence: parseDelimitedText(draft?.gesture_sequence_text),
    tools: parseDelimitedText(draft?.tools_text),
    expected_segments: parseDelimitedText(draft?.expected_segments_text),
    quality_constraints: cleanText(draft?.quality_constraints),
    environmental_conditions: cleanText(draft?.environmental_conditions),
    difficulty_level: cleanText(draft?.difficulty_level),
    required_training: cleanText(draft?.required_training),
    safety_instructions: cleanText(draft?.safety_instructions),
  };
}

export default function ScientificWorkbenchModule({
  apiBase,
  P,
  analysisId,
  result,
  summary,
  history,
  operatorName,
  stationMode,
  scenarioMode,
  initialOperationSheet,
  pushToast,
}) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const { loading, error, suite, run } = useAnalysisRunner(apiBase);
  const { bundle: videoDashboardBundle, loading: videoDashboardLoading, error: videoDashboardError } = useVideoDashboard(apiBase, analysisId);
  const [activeSegment, setActiveSegment] = useState("wrists");
  const [annotatedMedia, setAnnotatedMedia] = useState(null);
  const [powerBiExport, setPowerBiExport] = useState(null);
  const [operationSheet, setOperationSheet] = useState(() => initialOperationSheet && Object.keys(initialOperationSheet || {}).length ? initialOperationSheet : createOperationSheet(stationMode));
  const [operationSheetDraft, setOperationSheetDraft] = useState(() => createOperationSheetDraft(initialOperationSheet && Object.keys(initialOperationSheet || {}).length ? initialOperationSheet : createOperationSheet(stationMode)));
  const [operationSheetStatus, setOperationSheetStatus] = useState({ status: "draft", reason: "Aucune fiche operatoire appliquee." });
  const [operationSheetSaving, setOperationSheetSaving] = useState(false);
  const [lastAppliedAt, setLastAppliedAt] = useState(null);
  const [psychosocial] = useState(DEFAULT_PSYCHOSOCIAL);
  const { query, setQuery, filteredHistory } = useHistoryFilters(history);

  const analysisService = useMemo(() => createAnalysisService(apiBase), [apiBase]);
  const resolvedApiBase = useMemo(() => resolveApiBase(apiBase), [apiBase]);
  const observed = useMemo(() => result?.result || result || {}, [result]);
  const liveAnalysis = useMemo(
    () => ({
      id: analysisId || result?.id || null,
      filename: result?.filename || result?.file_name || null,
      operator: operatorName || result?.operator || null,
      station: stationMode || result?.station || null,
      scenario: scenarioMode || result?.scenario || null,
    }),
    [analysisId, operatorName, result, scenarioMode, stationMode]
  );
  const scopeLabel = `${operatorName || "Operator"} - ${stationMode || "station"} - ${scenarioMode || "scenario"}`;
  const hasObservableData = Boolean(analysisId || Object.keys(observed || {}).length);
  const effectiveMediaBundle = annotatedMedia || suite?.bundle?.media_bundle || null;
  const videoSrc = analysisId ? `${resolvedApiBase}/analysis/${analysisId}/video-file` : null;

  const applyOperationSheet = async () => {
    const normalized = normalizeOperationSheetDraft(operationSheetDraft);
    setOperationSheetSaving(true);

    try {
      const savedRecord = await analysisService.saveOperationSheet({
        ...normalized,
        analysis_id: analysisId || undefined,
        author: "desktop-user",
      });

      const activeVersion = savedRecord?.active_version || {};
      const savedContent = activeVersion?.content || normalized;

      if (analysisId && savedRecord?.sheet_id) {
        const appliedRecord = await analysisService.applyOperationSheet(analysisId, {
          sheet_id: savedRecord.sheet_id,
          version: activeVersion?.version,
          context: {
            operator: operatorName || null,
            station: stationMode || null,
            scenario: scenarioMode || null,
          },
        });

        const appliedContent = appliedRecord?.content || savedContent;
        setOperationSheet(appliedContent);
        setOperationSheetDraft(createOperationSheetDraft(appliedContent));
        setOperationSheetStatus({
          status: appliedRecord?.status || savedRecord?.status || "documented",
          reason: appliedRecord?.reason || null,
          sheetId: appliedRecord?.sheet_id || savedRecord?.sheet_id,
          version: appliedRecord?.version || activeVersion?.version || null,
        });
        setLastAppliedAt(formatAppliedAt(appliedRecord?.applied_at) || new Date().toLocaleString("fr-FR"));
      } else {
        setOperationSheet(savedContent);
        setOperationSheetDraft(createOperationSheetDraft(savedContent));
        setOperationSheetStatus({
          status: savedRecord?.status || "draft",
          reason: analysisId ? null : "Fiche sauvegardee. Elle sera appliquee a la premiere analyse chargee.",
          sheetId: savedRecord?.sheet_id,
          version: activeVersion?.version || null,
        });
        setLastAppliedAt(new Date().toLocaleString("fr-FR"));
      }

      pushToast?.("Fiche operation", "Fiche theorique enregistree et appliquee sans valeur inventee.", "info");
    } catch (nextError) {
      pushToast?.("Fiche operation", String(nextError?.message || nextError), "error");
    } finally {
      setOperationSheetSaving(false);
    }
  };

  const resetOperationSheet = () => {
    const nextSheet = createOperationSheet(stationMode);
    setOperationSheetDraft(createOperationSheetDraft(nextSheet));
    pushToast?.("Fiche operation", "Le brouillon a ete vide. La comparaison active reste inchangee tant que tu ne reappliques pas la fiche.", "info");
  };

  useEffect(() => {
    let cancelled = false;

    if (!analysisId) {
      const emptySheet = initialOperationSheet && Object.keys(initialOperationSheet || {}).length
        ? initialOperationSheet
        : createOperationSheet(stationMode);
      setOperationSheet(emptySheet);
      setOperationSheetDraft(createOperationSheetDraft(emptySheet));
      setOperationSheetStatus({ status: "draft", reason: "Aucune analyse active: la fiche reste editable localement." });
      setLastAppliedAt(null);
      return () => {
        cancelled = true;
      };
    }

    analysisService
      .fetchAppliedOperationSheet(analysisId)
      .then((record) => {
        if (cancelled) return;

        if (record?.content && Object.keys(record.content || {}).length) {
          setOperationSheet(record.content);
          setOperationSheetDraft(createOperationSheetDraft(record.content));
          setOperationSheetStatus({
            status: record?.status || "documented",
            reason: record?.reason || null,
            sheetId: record?.sheet_id || null,
            version: record?.version || null,
          });
          setLastAppliedAt(formatAppliedAt(record?.applied_at));
          return;
        }

        const emptySheet = initialOperationSheet && Object.keys(initialOperationSheet || {}).length
          ? initialOperationSheet
          : createOperationSheet(stationMode);
        setOperationSheet(emptySheet);
        setOperationSheetDraft(createOperationSheetDraft(emptySheet));
        setOperationSheetStatus({
          status: record?.status || "derived",
          reason: record?.reason || "Aucune fiche operatoire appliquee a cette analyse.",
        });
        setLastAppliedAt(null);
      })
      .catch((nextError) => {
        if (cancelled) return;
        const emptySheet = initialOperationSheet && Object.keys(initialOperationSheet || {}).length
          ? initialOperationSheet
          : createOperationSheet(stationMode);
        setOperationSheet(emptySheet);
        setOperationSheetDraft(createOperationSheetDraft(emptySheet));
        setOperationSheetStatus({
          status: "unavailable",
          reason: String(nextError?.message || nextError || "Impossible de charger la fiche operatoire."),
        });
        setLastAppliedAt(null);
      });

    return () => {
      cancelled = true;
    };
  }, [analysisId, analysisService, initialOperationSheet, stationMode]);

  useEffect(() => {
    if (!analysisId && !Object.keys(observed || {}).length) return;
    run({
      analysis_id: analysisId,
      observed,
      operation_sheet: operationSheet,
      psychosocial,
    }).catch((nextError) => {
      pushToast?.("Scientific suite", String(nextError?.message || nextError), "error");
    });
  }, [analysisId, observed, operationSheet, psychosocial, run]);

  useEffect(() => {
    let cancelled = false;

    if (!analysisId) {
      setAnnotatedMedia(null);
      setPowerBiExport(null);
      return () => {
        cancelled = true;
      };
    }

    Promise.all([analysisService.fetchAnnotatedMedia(analysisId), analysisService.fetchPowerBiExport(analysisId)])
      .then(([mediaPayload, powerBiPayload]) => {
        if (cancelled) return;
        setAnnotatedMedia(mediaPayload);
        setPowerBiExport(powerBiPayload);
      })
      .catch((nextError) => {
        if (cancelled) return;
        pushToast?.("Scientific visuals", String(nextError?.message || nextError), "error");
      });

    return () => {
      cancelled = true;
    };
  }, [analysisId, analysisService]);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <CardShell
        P={P}
        title="Biomechanical Intelligence Cockpit"
        subtitle={`Expert mode, operator mode, ROI and prevention roadmap for ${scopeLabel}`}
        accent={P.accentCyan}
        right={
          <button
            type="button"
            disabled={!hasObservableData}
            onClick={() =>
              run({
                analysis_id: analysisId,
                observed,
                operation_sheet: operationSheet,
                psychosocial,
              })
                .then(() => pushToast?.("Scientific suite", "Scientific modules refreshed.", "info"))
                .catch((nextError) => pushToast?.("Scientific suite", String(nextError?.message || nextError), "error"))
            }
            style={{
              padding: "8px 10px",
              borderRadius: 10,
              border: `1px solid ${P.borderGlow}`,
              background: `${P.accentCyan}14`,
              color: hasObservableData ? P.accentCyan : P.textMuted,
              cursor: hasObservableData ? "pointer" : "not-allowed",
              fontWeight: 700,
              opacity: hasObservableData ? 1 : 0.6,
            }}
          >
            {loading ? "Refreshing..." : "Refresh suite"}
          </button>
        }
      >
        <div style={{ display: "grid", gap: 10 }}>
          <ExecutiveSummaryPanel
            P={P}
            summary={suite?.bundle?.summary || summary}
            screening={suite?.screening}
            fatigue={suite?.fatigueDrift}
            psychosocial={suite?.psychosocialOverlay}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 12, alignItems: "center" }}>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter analysis history..."
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 12,
                border: `1px solid ${P.borderGlow}`,
                background: `${P.bgSecondary}88`,
                color: P.textPrimary,
                outline: "none",
              }}
            />
            <div style={{ fontSize: 11, color: P.textSecondary }}>{filteredHistory.length} matched sessions</div>
          </div>
          {error ? <div style={{ fontSize: 11, color: P.accentRed }}>{error}</div> : null}
        </div>
      </CardShell>

      {videoDashboardError ? <div style={{ fontSize: 11, color: P.accentOrange }}>{videoDashboardError}</div> : null}
      {videoDashboardBundle ? (
        <DiagnosisRealtimeWorkspace
          analysis={liveAnalysis}
          bundle={suite?.bundle || videoDashboardBundle}
          dashboard={videoDashboardBundle}
          videoSrc={videoSrc}
          uploadState={null}
          onPickVideo={() => pushToast?.("Upload video", "Utilise le module Upload Video pour charger une nouvelle video dans le cockpit.", "info")}
          onOpenCockpit={() => pushToast?.("Cockpit expert", "Les modules scientifiques detailles restent disponibles juste en dessous.", "info")}
          onRouteChange={(route) => pushToast?.("Navigation evidence", `Vue synchronisee: ${route}.`, "info")}
        />
      ) : videoDashboardLoading ? (
        <div style={{ fontSize: 11, color: P.textSecondary }}>Chargement du dashboard video evidence...</div>
      ) : null}
      {videoDashboardBundle ? (
        <VideoEvidenceDashboard
          bundle={videoDashboardBundle}
          onInfo={(message) => pushToast?.("Video evidence", message, "info")}
          onRouteChange={(route) => pushToast?.("Navigation dashboard", `Vue demandee: ${route}.`, "info")}
        />
      ) : null}

      <OperationSheetEditor
        P={P}
        draft={operationSheetDraft}
        onDraftChange={setOperationSheetDraft}
        onApply={applyOperationSheet}
        onReset={resetOperationSheet}
        lastAppliedAt={lastAppliedAt}
        status={operationSheetStatus}
        isSaving={operationSheetSaving}
      />

      <FiveDimensionsModule P={P} fiveDimensions={suite?.fiveDimensions} alertsBundle={suite?.alerts} />

      <div style={{ display: "grid", gridTemplateColumns: "1.15fr 0.85fr", gap: 12 }}>
        <TmsDiagnosticModule
          P={P}
          screening={suite?.screening || videoDashboardBundle?.screening}
          activeSegment={activeSegment}
          setActiveSegment={setActiveSegment}
          evidenceItems={effectiveMediaBundle?.reference_media || effectiveMediaBundle?.captures || []}
        />
        <FatigueDriftModule P={P} fatigueDrift={suite?.fatigueDrift} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: 12 }}>
        <GapAnalysisModule
          P={P}
          gapAnalysis={suite?.gapAnalysis || videoDashboardBundle?.gap_analysis}
          comparison={suite?.comparison || videoDashboardBundle?.gap_analysis}
          analysisId={analysisId}
          apiBase={apiBase}
          pushToast={pushToast}
        />
        <PsychosocialOverlayModule
          P={P}
          overlay={suite?.psychosocialOverlay}
          analysis={observed}
          evidenceItems={effectiveMediaBundle?.reference_media || effectiveMediaBundle?.captures || []}
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "0.95fr 1.05fr", gap: 12 }}>
        <RoiModule P={P} roi={suite?.roi} roadmap={suite?.roadmap} />
        <ScientificBundleModule
          P={P}
          apiBase={apiBase}
          bundle={suite?.bundle}
          analysisId={analysisId}
          operationSheet={operationSheet}
          mediaBundle={effectiveMediaBundle}
          analysis={observed}
          operatorName={operatorName}
          stationMode={stationMode}
          scenarioMode={scenarioMode}
          pushToast={pushToast}
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.05fr 0.95fr", gap: 12 }}>
        <MediaIntelligenceModule P={P} mediaBundle={effectiveMediaBundle} screening={suite?.screening || videoDashboardBundle?.screening} analysis={observed} dashboardBundle={videoDashboardBundle} />
        <PowerBiModule
          P={P}
          exportBundle={powerBiExport}
          analysisId={analysisId}
          suite={suite}
          observed={observed}
          mediaBundle={effectiveMediaBundle}
          operatorName={operatorName}
          stationMode={stationMode}
          scenarioMode={scenarioMode}
        />
      </div>

      <IndustrialAutonomousNervousSystemModule
        P={P}
        apiBase={apiBase}
        analysisId={analysisId}
        nervousSystem={suite?.bundle?.nervous_system}
      />

      <FutureEvidenceModule apiBase={apiBase} analysisId={analysisId} bundle={videoDashboardBundle} onInfo={pushToast} onRouteChange={() => {}} />
    </div>
  );
}


