import React, { Suspense, lazy, useMemo, useState } from "react";

import PremiumOliveCockpit from "./PremiumOliveCockpit";
import TMSAnalysisLauncher from "./src/components/TMSAnalysisLauncher";

const ScientificWorkbenchModule = lazy(() => import("./src/modules/analysis/ScientificWorkbenchModule"));

const DARK_THEME = {
  bg: "#0b1117",
  paper: "#111a24",
  card: "#152231",
  ink: "#eef6fb",
  muted: "#9db3c3",
  border: "rgba(157, 179, 195, 0.20)",
  olive: "#7dd3fc",
  oliveSoft: "rgba(125, 211, 252, 0.12)",
  accent: "#5eead4",
  electric: "#67e8f9",
  royal: "#c4b5fd",
  amber: "#fbbf24",
  metal: "#cbd5e1",
  ok: "#34d399",
  warn: "#f59e0b",
  danger: "#fb7185",
  glass: "rgba(17, 26, 36, 0.72)",
  glassStrong: "rgba(17, 26, 36, 0.88)",
  bloom: "0 0 28px rgba(103, 232, 249, 0.12)",
  deepShadow: "0 28px 64px rgba(0, 0, 0, 0.42)",
  shadow: "0 24px 64px rgba(0, 0, 0, 0.34)",
  panelGlow: "0 0 24px rgba(103, 232, 249, 0.10)",
};

const LIGHT_THEME = {
  bg: "#edf4f8",
  paper: "#f7fbfd",
  card: "#ffffff",
  ink: "#102231",
  muted: "#607d92",
  border: "rgba(16, 34, 49, 0.10)",
  olive: "#0ea5e9",
  oliveSoft: "rgba(14, 165, 233, 0.10)",
  accent: "#14b8a6",
  electric: "#06b6d4",
  royal: "#8b5cf6",
  amber: "#f59e0b",
  metal: "#526779",
  ok: "#16a34a",
  warn: "#ca8a04",
  danger: "#e11d48",
  glass: "rgba(255, 255, 255, 0.78)",
  glassStrong: "rgba(255, 255, 255, 0.92)",
  bloom: "0 0 24px rgba(14, 165, 233, 0.10)",
  deepShadow: "0 24px 54px rgba(16, 34, 49, 0.12)",
  shadow: "0 18px 42px rgba(16, 34, 49, 0.10)",
  panelGlow: "0 0 18px rgba(14, 165, 233, 0.08)",
};

const SEGMENT_LABELS = {
  neck: "Cou",
  shoulders: "Epaules",
  shoulder: "Epaule",
  elbows: "Coudes",
  wrists: "Poignets",
  wrist_hand: "Poignet / main",
  trunk: "Tronc / dos",
  hips: "Hanches",
  knees: "Genoux",
};

const SEGMENT_ACTIONS = {
  neck: ["Revoir l'angle visuel et la hauteur du plan de travail.", "Reduire le maintien cervical prolonge par variation de tache."],
  shoulders: ["Rapprocher les prises et reduire l'elevation des bras.", "Ajuster la hauteur poste pour limiter l'abduction repetee."],
  shoulder: ["Rapprocher les prises et reduire l'elevation des bras.", "Ajuster la hauteur poste pour limiter l'abduction repetee."],
  elbows: ["Limiter les amplitudes inutiles et la repetition fine sans appui.", "Optimiser la sequence gestuelle pour fluidifier le cycle."],
  wrists: ["Limiter la deviation prolongee du poignet et rapprocher les outils.", "Ajouter des appuis ou une aide technique pour la precision repetitive."],
  wrist_hand: ["Limiter la deviation prolongee du poignet et rapprocher les outils.", "Ajouter des appuis ou une aide technique pour la precision repetitive."],
  trunk: ["Rapprocher la matiere pour reduire la flexion du tronc.", "Revoir implantation et hauteur de travail pour stabiliser le rachis."],
  hips: ["Reequilibrer les appuis et limiter les torsions du bassin.", "Securiser les zones d'appui et les zones de depot."],
  knees: ["Limiter les flexions repetitives et les positions basses.", "Revoir la hauteur des zones de stockage et de prise."],
};

function buildScientificPalette(P) {
  return {
    bgPrimary: P.bg,
    bgSecondary: P.paper,
    bgCard: P.card,
    bgCardHover: P.paper,
    borderGlow: P.border,
    borderBright: P.olive,
    accentCyan: P.electric,
    accentTeal: P.accent,
    accentOrange: P.amber,
    accentRed: P.danger,
    accentYellow: P.warn,
    accentGreen: P.ok,
    accentPurple: P.royal,
    textPrimary: P.ink,
    textSecondary: P.muted,
    textMuted: P.muted,
    shadow: P.shadow,
    panelShadow: P.panelGlow,
  };
}

function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function cleanText(value, fallback = "") {
  const text = String(value ?? "").trim();
  return text || fallback;
}

function firstMeaningfulText(values, fallback = "") {
  for (const value of values) {
    const text = cleanText(value);
    if (text) return text;
  }
  return fallback;
}

function firstFiniteNumber(values, fallback = 0) {
  let zeroCandidate = null;

  for (const value of values) {
    const number = Number(value);
    if (Number.isFinite(number) && number !== 0) return number;
    if (value === 0 || number === 0) zeroCandidate = 0;
  }

  return zeroCandidate ?? fallback;
}

function riskLabelFromScore(score) {
  const numeric = Number(score) || 0;
  if (numeric >= 80) return "CRITICAL";
  if (numeric >= 60) return "HIGH";
  if (numeric >= 35) return "MEDIUM";
  if (numeric > 0) return "LOW";
  return "LOW";
}

function normalizeVideoUrl(apiBase, value) {
  const base = String(apiBase || "http://127.0.0.1:8000").replace(/\/+$/, "");
  const raw = cleanText(value);

  if (!raw) return "";
  if (raw.startsWith("blob:")) return raw;
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  if (raw.startsWith("/")) return `${base}${raw}`;

  const normalized = raw.replaceAll("\\", "/");
  const folders = ["/uploads/", "/static/", "/media/", "/videos/", "/reference-media/"];

  for (const folder of folders) {
    const index = normalized.toLowerCase().lastIndexOf(folder);
    if (index >= 0) {
      return `${base}${normalized.slice(index)}`;
    }
  }

  return `${base}/${normalized.replace(/^\/+/, "")}`;
}

function buildHeatmapFromTopSegments(topSegments = []) {
  return topSegments.reduce((accumulator, segment) => {
    const key = cleanText(segment?.segment || segment?.label_fr).toLowerCase();
    const score = Number(segment?.segment_score ?? segment?.score ?? segment?.exposure_index ?? 0);

    if (key && Number.isFinite(score) && score > 0) {
      accumulator[key] = score;
    }

    return accumulator;
  }, {});
}

function normalizeRecommendations(value) {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.actions)) return value.actions;
  return [];
}

function normalizeWorkspaceAnalysis({ scientificContext, latestBundle, launcherPayload }) {
  const context = asObject(scientificContext);
  const bundle = asObject(latestBundle);
  const launcher = asObject(launcherPayload);
  const analysisSource = asObject(
    launcher.result ||
      launcher.analysis ||
      bundle.analysis ||
      bundle.result ||
      context.analysis
  );
  const summarySource = asObject(
    launcher.result?.scientific_summary ||
      launcher.result?.summary ||
      bundle.summary ||
      bundle.scientific_summary ||
      context.summary
  );
  const topSegments = Array.isArray(context.topSegments)
    ? context.topSegments
    : Array.isArray(bundle?.segment_diagnostic?.segments)
      ? bundle.segment_diagnostic.segments
      : [];
  const heatmap = asObject(
    analysisSource.heatmap ||
      summarySource.heatmap ||
      analysisSource.result?.heatmap
  );
  const derivedHeatmap = Object.keys(heatmap).length ? heatmap : buildHeatmapFromTopSegments(topSegments);
  const globalRisk = firstFiniteNumber(
    [
      analysisSource.global_risk_score,
      analysisSource.overall_risk_score,
      summarySource.global_risk_score,
      summarySource.overall_risk_score,
      context.globalRisk,
    ],
    0
  );
  const confidence = firstFiniteNumber(
    [
      analysisSource.confidence_index,
      summarySource.confidence_index,
      context.confidence,
    ],
    0
  );

  return {
    ...analysisSource,
    id: launcher.analysis_id || analysisSource.id || analysisSource.analysis_id || context.analysisId || null,
    analysis_id: launcher.analysis_id || analysisSource.analysis_id || analysisSource.id || context.analysisId || null,
    filename: firstMeaningfulText(
      [
        launcher.filename,
        analysisSource.filename,
        analysisSource.file_name,
        bundle.filename,
        context.filename,
      ],
      "Aucune video active"
    ),
    operator: firstMeaningfulText(
      [analysisSource.operator, analysisSource.operator_name, bundle.operator, context.operatorName],
      ""
    ),
    station: firstMeaningfulText(
      [analysisSource.station, analysisSource.workstation, bundle.station, context.station],
      ""
    ),
    scenario: firstMeaningfulText([analysisSource.scenario, bundle.scenario, context.analysisMode], "expert"),
    risk: firstMeaningfulText(
      [analysisSource.risk, summarySource.risk_band, summarySource.risk, context.riskLabel],
      riskLabelFromScore(globalRisk)
    ),
    global_risk_score: globalRisk,
    confidence_index: confidence,
    fatigue_index: firstFiniteNumber(
      [analysisSource.fatigue_index, summarySource.fatigue_index, bundle.fatigue_drift?.fatigue_drift_score, context.fatigue],
      0
    ),
    psychosocial_score: firstFiniteNumber(
      [analysisSource.psychosocial_score, summarySource.psychosocial_score, context.psychosocial],
      0
    ),
    frequency_per_min: firstFiniteNumber(
      [analysisSource.frequency_per_min, summarySource.frequency_per_min, context.observedCadencePerMin, context.cadencePerMinute],
      0
    ),
    duration_sec: firstFiniteNumber(
      [analysisSource.duration_sec, analysisSource.result?.duration_sec, summarySource.duration_sec, context.durationSeconds],
      0
    ),
    frames: firstFiniteNumber(
      [analysisSource.frames, analysisSource.usable_frames, analysisSource.result?.usable_frames, summarySource.usable_frames],
      0
    ),
    rula_score: firstFiniteNumber([analysisSource.rula_score, summarySource.rula_score], 0),
    reba_score: firstFiniteNumber([analysisSource.reba_score, summarySource.reba_score], 0),
    ocra_score: firstFiniteNumber([analysisSource.ocra_score, summarySource.ocra_score, summarySource.ocra_index], 0),
    niosh_score: firstFiniteNumber([analysisSource.niosh_score, summarySource.niosh_score, summarySource.niosh_li], 0),
    owas_score: firstFiniteNumber([analysisSource.owas_score, summarySource.owas_score], 0),
    heatmap: derivedHeatmap,
    recommendations: normalizeRecommendations(analysisSource.recommendations || bundle.roadmap),
    video_url: firstMeaningfulText(
      [
        launcher.video_url,
        launcher.video_path,
        launcher.uploaded_video_url,
        analysisSource.video_url,
        analysisSource.video_path,
        bundle.video_url,
        bundle.video_path,
      ],
      ""
    ),
    video_path: firstMeaningfulText(
      [
        launcher.video_path,
        analysisSource.video_path,
        analysisSource.video_url,
        bundle.video_path,
      ],
      ""
    ),
  };
}

function buildWorkspaceOperatorProfile({ scientificContext, session }) {
  const context = asObject(scientificContext);
  const sessionUser = asObject(session?.user);
  const operatorName = firstMeaningfulText(
    [
      context.operatorName,
      [sessionUser.firstName, sessionUser.lastName].filter(Boolean).join(" "),
      sessionUser.username,
    ],
    "Operatrice"
  );
  const [firstName = "", ...rest] = operatorName.split(" ");
  const lastName = rest.join(" ");

  return {
    operator_id: cleanText(sessionUser.username, cleanText(context.analysisId, "OP-DESKTOP")),
    first_name: firstName || operatorName,
    last_name: lastName,
    age: null,
    sex: "",
    height_cm: null,
    weight_kg: null,
    bmi: null,
    years_of_service: null,
    position_title: "Operatrice",
    department: cleanText(context.station, "Production"),
    shift_type: "",
    dominant_hand: "",
    previous_tms_incidents: null,
    medical_notes: "",
    experience_level: "",
  };
}

function buildWorkspaceOperationTask({ scientificContext, latestBundle }) {
  const context = asObject(scientificContext);
  const bundle = asObject(latestBundle);
  const sheet = asObject(context.operationSheet);

  return {
    task_id: cleanText(sheet.sheet_id, cleanText(context.analysisId, "TASK-DESKTOP")),
    task_name: firstMeaningfulText([sheet.task_name, context.operationName, bundle.task], "Operation non nommee"),
    station: firstMeaningfulText([sheet.station, context.station, bundle.station], "station"),
    description: firstMeaningfulText([sheet.description, context.statusNote], "Operation importee depuis le cockpit desktop."),
    cycle_time_sec: firstFiniteNumber([sheet.cycle_time_sec, context.expectedCycleSec, context.observedCycleSec], null),
    expected_cycle_time_sec: firstFiniteNumber([sheet.cycle_time_sec, context.expectedCycleSec], null),
    target_cycle_time_sec: firstFiniteNumber([sheet.cycle_time_sec, context.expectedCycleSec], null),
    prescribed_cycle_time_sec: firstFiniteNumber([sheet.cycle_time_sec, context.expectedCycleSec], null),
    repetitions_per_hour: firstFiniteNumber([sheet.repetitions_per_hour], null),
    expected_repetitions_per_hour: firstFiniteNumber([sheet.repetitions_per_hour], null),
    target_repetitions_per_hour: firstFiniteNumber([sheet.repetitions_per_hour], null),
    prescribed_repetitions_per_hour: firstFiniteNumber([sheet.repetitions_per_hour], null),
    expected_cadence_per_min: firstFiniteNumber([sheet.cadence_per_min, context.expectedCadencePerMin], null),
    target_cadence_per_min: firstFiniteNumber([sheet.cadence_per_min, context.expectedCadencePerMin], null),
    prescribed_posture: cleanText(sheet.prescribed_posture || sheet.posture_standard),
    expected_posture: cleanText(sheet.expected_posture || sheet.prescribed_posture || sheet.posture_standard),
    posture_standard: cleanText(sheet.posture_standard || sheet.prescribed_posture),
    expected_reach: cleanText(sheet.expected_reach || sheet.reach_envelope || sheet.prescribed_reach),
    prescribed_reach: cleanText(sheet.prescribed_reach || sheet.reach_envelope || sheet.expected_reach),
    reach_standard: cleanText(sheet.reach_standard || sheet.reach_envelope),
    main_movements: Array.isArray(sheet.main_movements) ? sheet.main_movements : [],
    equipment_used: Array.isArray(sheet.tools) ? sheet.tools : [],
    safety_requirements: cleanText(sheet.safety_instructions),
    environmental_conditions: cleanText(sheet.environmental_conditions),
    difficulty_level: cleanText(sheet.difficulty_level),
    required_training_hours: firstFiniteNumber([sheet.required_training_hours], null),
    known_risks: Array.isArray(sheet.known_risks) ? sheet.known_risks : [],
    control_measures: Array.isArray(sheet.control_measures) ? sheet.control_measures : [],
  };
}

function buildWorkspaceOperationSheet({ scientificContext, operationTask }) {
  const context = asObject(scientificContext);
  const sheet = asObject(context.operationSheet);

  if (Object.keys(sheet).length) {
    return sheet;
  }

  return {
    sheet_id: cleanText(operationTask.task_id),
    task_name: cleanText(operationTask.task_name),
    station: cleanText(operationTask.station),
    sheet_reference: cleanText(context.sheetReference),
    cycle_time_sec: operationTask.expected_cycle_time_sec ?? operationTask.cycle_time_sec ?? null,
    cadence_per_min: operationTask.expected_cadence_per_min ?? null,
    prescribed_posture: cleanText(operationTask.prescribed_posture),
    reach_envelope: cleanText(operationTask.prescribed_reach || operationTask.expected_reach),
    force_pattern: "",
    micro_pauses_per_hour: null,
    gesture_sequence: Array.isArray(operationTask.main_movements) ? operationTask.main_movements : [],
    tools: Array.isArray(operationTask.equipment_used) ? operationTask.equipment_used : [],
    expected_segments: [],
    quality_constraints: cleanText(operationTask.quality_constraints),
    environmental_conditions: cleanText(operationTask.environmental_conditions),
    difficulty_level: cleanText(operationTask.difficulty_level),
    required_training: operationTask.required_training_hours ?? null,
    safety_instructions: cleanText(operationTask.safety_requirements),
  };
}

function buildWorkspaceHistory({ analysisHistory, analysis, scientificContext, videoUrl }) {
  const history = Array.isArray(analysisHistory) ? [...analysisHistory] : [];
  const context = asObject(scientificContext);

  if (!analysis || !Object.keys(analysis).length) {
    return history;
  }

  const syntheticId =
    analysis.analysis_id || analysis.id || context.analysisId || "live-session";
  const syntheticItem = {
    id: syntheticId,
    analysis_id: syntheticId,
    filename: analysis.filename || context.filename || "Analyse en cours",
    created_at: new Date().toISOString(),
    video_url: videoUrl || analysis.video_url || analysis.video_path || "",
    result: analysis,
  };

  const existingIndex = history.findIndex((item) => String(item?.id || item?.analysis_id) === String(syntheticId));

  if (existingIndex >= 0) {
    history[existingIndex] = {
      ...history[existingIndex],
      ...syntheticItem,
      result: {
        ...history[existingIndex]?.result,
        ...analysis,
      },
    };
    return history;
  }

  return [syntheticItem, ...history];
}

function buildSegmentDiagnosticFallback({ analysis, scientificContext }) {
  const context = asObject(scientificContext);
  const heatmap = asObject(analysis?.heatmap);
  const confidence = firstFiniteNumber([analysis?.confidence_index, context.confidence], 0);
  const topSegments = Array.isArray(context.topSegments) ? context.topSegments : [];
  const mergedSegments = Object.entries(heatmap).length
    ? Object.entries(heatmap).map(([segment, value]) => ({ segment, score: value }))
    : topSegments.map((segment) => ({
        segment: segment?.segment || segment?.label_fr,
        score: segment?.segment_score ?? segment?.score ?? segment?.exposure_index ?? 0,
      }));

  const segments = mergedSegments
    .map((segment) => {
      const key = cleanText(segment.segment).toLowerCase();
      const score = Number(segment.score) || 0;

      if (!key || score <= 0) return null;

      return {
        segment: key,
        label_fr: SEGMENT_LABELS[key] || cleanText(segment.segment, key),
        severity: riskLabelFromScore(score),
        exposure_index: score,
        estimated_frequency_per_min: firstFiniteNumber([analysis?.frequency_per_min, context.observedCadencePerMin, context.cadencePerMinute], 0),
        confidence_index: Math.round(confidence),
        possible_tms: [
          {
            label: `Contrainte dominante ${SEGMENT_LABELS[key] || key}`,
            why: `Le segment presente un niveau d'exposition de ${Math.round(score)}/100 dans la lecture courante.`,
            symptoms: "A confirmer par observation terrain et retour operateur.",
          },
        ],
        recommended_actions: SEGMENT_ACTIONS[key] || ["Documenter plus finement ce segment via une analyse video complete."],
      };
    })
    .filter(Boolean)
    .sort((a, b) => Number(b.exposure_index || 0) - Number(a.exposure_index || 0));

  if (!segments.length) return null;

  return {
    segments,
    top_segments: segments.slice(0, 3),
  };
}

export default function PremiumHome({
  apiBase,
  onExit,
  scientificContext,
  latestBundle,
  analysisHistory,
  videoDashboard,
  videoImport,
  session,
}) {
  const [themeMode, setThemeMode] = useState("light");
  const [launcherPayload, setLauncherPayload] = useState(null);
  const P = useMemo(() => (themeMode === "dark" ? DARK_THEME : LIGHT_THEME), [themeMode]);
  const scientificPalette = useMemo(() => buildScientificPalette(P), [P]);

  const workspaceAnalysis = useMemo(
    () =>
      normalizeWorkspaceAnalysis({
        scientificContext,
        latestBundle,
        launcherPayload,
      }),
    [launcherPayload, latestBundle, scientificContext]
  );
  const workspaceSummary = useMemo(
    () =>
      asObject(
        launcherPayload?.result?.scientific_summary ||
          launcherPayload?.result?.summary ||
          latestBundle?.summary ||
          scientificContext?.summary ||
          workspaceAnalysis
      ),
    [launcherPayload, latestBundle, scientificContext, workspaceAnalysis]
  );
  const workspaceVideoUrl = useMemo(
    () =>
      normalizeVideoUrl(
        apiBase,
        launcherPayload?.video_url ||
          launcherPayload?.video_path ||
          launcherPayload?.uploaded_video_url ||
          videoImport?.uploaded?.video_path ||
          workspaceAnalysis.video_url ||
          workspaceAnalysis.video_path ||
          videoDashboard?.video_url ||
          videoDashboard?.video_path
      ),
    [apiBase, launcherPayload, videoDashboard, videoImport, workspaceAnalysis.video_path, workspaceAnalysis.video_url]
  );
  const workspaceVideoName = useMemo(
    () =>
      firstMeaningfulText(
        [
          launcherPayload?.filename,
          launcherPayload?.original_filename,
          videoImport?.file?.name,
          workspaceAnalysis.filename,
        ],
        "Video active"
      ),
    [launcherPayload, videoImport, workspaceAnalysis.filename]
  );
  const workspaceOperatorProfile = useMemo(
    () => buildWorkspaceOperatorProfile({ scientificContext, session }),
    [scientificContext, session]
  );
  const workspaceOperationTask = useMemo(
    () => buildWorkspaceOperationTask({ scientificContext, latestBundle }),
    [latestBundle, scientificContext]
  );
  const workspaceOperationSheet = useMemo(
    () => buildWorkspaceOperationSheet({ scientificContext, operationTask: workspaceOperationTask }),
    [scientificContext, workspaceOperationTask]
  );
  const workspaceHistory = useMemo(
    () =>
      buildWorkspaceHistory({
        analysisHistory,
        analysis: workspaceAnalysis,
        scientificContext,
        videoUrl: workspaceVideoUrl,
      }),
    [analysisHistory, scientificContext, workspaceAnalysis, workspaceVideoUrl]
  );
  const workspaceAnalysisId = workspaceAnalysis.analysis_id || workspaceAnalysis.id || scientificContext?.analysisId || null;
  const workspaceOperatorName = firstMeaningfulText(
    [
      workspaceAnalysis.operator,
      scientificContext?.operatorName,
      [session?.user?.firstName, session?.user?.lastName].filter(Boolean).join(" "),
      session?.user?.username,
    ],
    "Premium mode"
  );
  const workspaceStationMode = firstMeaningfulText(
    [workspaceAnalysis.station, scientificContext?.station, workspaceOperationTask.station],
    "premium"
  );
  const workspaceScenarioMode = firstMeaningfulText(
    [workspaceAnalysis.scenario, scientificContext?.analysisMode, scientificContext?.state],
    "expert"
  );
  const workspaceSegmentDiagnostic = useMemo(
    () => buildSegmentDiagnosticFallback({ analysis: workspaceAnalysis, scientificContext }),
    [scientificContext, workspaceAnalysis]
  );
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          borderRadius: 20,
          padding: 14,
          background: `linear-gradient(180deg, ${P.card}, ${P.paper})`,
          border: `1px solid ${P.border}`,
          boxShadow: P.shadow,
        }}
      >
        <div>
          <div style={{ color: P.ink, fontWeight: 800, fontSize: 16 }}>Premium Home</div>
          <div style={{ color: P.muted, fontSize: 12, marginTop: 4 }}>
            The full cockpit and the new SQLAlchemy Data Hub are available in the standard workspace.
          </div>
        </div>
        <button
          type="button"
          onClick={onExit}
          style={{
            border: `1px solid ${P.olive}`,
            background: P.oliveSoft,
            color: P.olive,
            borderRadius: 999,
            padding: "10px 16px",
            fontWeight: 800,
            cursor: "pointer",
          }}
        >
          Open Full Cockpit
        </button>
      </div>

      <div
        style={{
          borderRadius: 24,
          padding: 16,
          background: `linear-gradient(180deg, ${P.card}, ${P.paper})`,
          border: `1px solid ${P.border}`,
          boxShadow: P.shadow,
        }}
      >
        <TMSAnalysisLauncher
          apiBase={apiBase}
          theme={{
            border: P.border,
            card: P.card,
            ink: P.ink,
            muted: P.muted,
            accent: P.olive,
            success: P.ok,
            danger: P.danger,
          }}
          operatorName={workspaceOperatorName}
          stationName={workspaceStationMode}
          scenarioName={workspaceScenarioMode}
          initialVideoPath={workspaceVideoUrl}
          onResult={setLauncherPayload}
        />
      </div>

      <PremiumOliveCockpit
        apiBase={apiBase}
        themeMode={themeMode}
        setThemeMode={setThemeMode}
        onExit={onExit}
        P={P}
        scientificContext={scientificContext}
        seedAnalysis={workspaceAnalysis}
        seedAnalysisId={workspaceAnalysisId}
        seedHistory={workspaceHistory}
        seedOperationTask={workspaceOperationTask}
        seedOperatorProfile={workspaceOperatorProfile}
        seedVideoUrl={workspaceVideoUrl}
        seedVideoName={workspaceVideoName}
        seedSegmentDiagnostic={workspaceSegmentDiagnostic}
      />

      <Suspense
        fallback={
          <div
            style={{
              border: `1px solid ${P.border}`,
              borderRadius: 24,
              padding: 24,
              background: `linear-gradient(180deg, ${P.card}, ${P.paper})`,
              color: P.muted,
              boxShadow: P.shadow,
            }}
          >
            Loading premium scientific suite...
          </div>
        }
      >
        <ScientificWorkbenchModule
          apiBase={apiBase}
          P={scientificPalette}
          analysisId={workspaceAnalysisId}
          result={workspaceAnalysis}
          summary={workspaceSummary}
          history={workspaceHistory}
          operatorName={workspaceOperatorName}
          stationMode={workspaceStationMode}
          scenarioMode={workspaceScenarioMode}
          initialOperationSheet={workspaceOperationSheet}
          pushToast={() => {}}
        />
      </Suspense>
    </div>
  );
}
