import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Card,
  KPI,
  Metric,
  NavChip,
  SeverityBadge,
  SmallButton,
  clamp,
  getRiskColor,
  getRiskRank,
  layerStyle,
  monoMetricStyle,
  scoreColor,
  IconBody,
  IconBolt,
  IconChart,
  IconCopy,
  IconDownload,
  IconFile,
  IconImage,
  IconLayers,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconTarget,
} from "./PremiumOlivePrimitives";
import { DataExplorer, ImageMeasureModal, MeasuresPanel, useLocalStorageState } from "./PremiumDataTools";
import { DeepTechBackground, FactorBreakdownChart, FullscreenPanel, LineChart, RadarHeatmap, RealImageGallery, RiskMatrix } from "./PremiumOliveCharts";
import { DiagnosticSummaryMini, SegmentDiagnosticPanel } from "./PremiumOliveDiagnostics";
import { DNASpiralHistory, HolographicHeader, QuantumTwinPanel, SimulationRoadmap, StressMannequins } from "./PremiumOlivePanels";
import { buildDemoVideoLibrary } from "./src/data/demoVideoLibrary";
import TmsDemoVideoGallery from "./src/components/media/TmsDemoVideoGallery";

async function _readJsonOrText(res, url = "unknown-url") {
  const text = await res.text();
  const trimmed = String(text || "").trim();
  const contentType = res.headers.get("content-type") || "";

  if (!trimmed) {
    return { json: null, text: "" };
  }

  if (trimmed.startsWith("<!DOCTYPE") || trimmed.startsWith("<html")) {
    return {
      json: null,
      text: `Réponse HTML reçue au lieu de JSON depuis ${url}. Début réponse: ${trimmed.slice(0, 160)}`,
    };
  }

  if (contentType.includes("application/json")) {
    try {
      return { json: JSON.parse(trimmed), text };
    } catch {
      return {
        json: null,
        text: `JSON invalide reçu depuis ${url}. Début réponse: ${trimmed.slice(0, 160)}`,
      };
    }
  }

  try {
    return { json: JSON.parse(trimmed), text };
  } catch {
    return { json: null, text };
  }
}

async function fetchJson(url, options = {}, timeoutMs = 30000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const { json, text } = await _readJsonOrText(res, url);
    if (!res.ok) {
      const detail = json?.detail || json?.error || text || res.statusText || "Request failed";
      throw new Error(`${res.status} ${res.statusText}: ${detail}`);
    }
    return json ?? (text ? { raw: text } : null);
  } catch (err) {
    if (err?.name === "AbortError") throw new Error("Request timed out");
    throw err;
  } finally {
    clearTimeout(id);
  }
}

function joinUrl(base, path) {
  const b = String(base || "").replace(/\/+$/, "");
  const p = String(path || "").startsWith("/") ? String(path || "") : `/${path || ""}`;
  return `${b}${p}`;
}

function normalizeBackendVideoUrl(apiBase, value) {
  const API = String(apiBase || "http://127.0.0.1:8000").replace(/\/+$/, "");
  const raw = String(value || "").trim();

  if (!raw) return "";

  if (raw.startsWith("blob:")) return raw;

  if (raw.startsWith("http://") || raw.startsWith("https://")) {
    return raw;
  }

  if (raw.startsWith("/")) {
    return joinUrl(API, raw);
  }

  const normalized = raw.replaceAll("\\", "/");
  const lower = normalized.toLowerCase();

  const knownFolders = ["/uploads/", "/static/", "/media/", "/videos/", "/reference-media/"];

  for (const folder of knownFolders) {
    const index = lower.lastIndexOf(folder);
    if (index >= 0) {
      return joinUrl(API, normalized.slice(index));
    }
  }

  return joinUrl(API, `/${normalized}`);
}

function UploadedVideoViewer({ P, videoUrl, filename }) {
  if (!videoUrl) {
    return (
      <div
        style={{
          padding: 18,
          borderRadius: 22,
          border: `1px dashed ${P.border}`,
          background: P.paper,
          color: P.muted,
          lineHeight: 1.6,
        }}
      >
        Aucune vidéo analysée disponible pour le moment. Choisis une vidéo, lance
        Upload & Analyse, puis la vidéo téléchargée apparaîtra ici.
      </div>
    );
  }

  return (
    <div
      style={{
        display: "grid",
        gap: 14,
        padding: 16,
        borderRadius: 24,
        border: `1px solid ${P.border}`,
        background: `linear-gradient(180deg, ${P.card}, ${P.paper})`,
        boxShadow: P.shadow,
      }}
    >
      <div>
        <div
          style={{
            fontSize: 11,
            color: P.muted,
            textTransform: "uppercase",
            letterSpacing: "0.14em",
            fontWeight: 900,
          }}
        >
          Vidéo téléchargée / analysée
        </div>

        <div
          style={{
            marginTop: 8,
            fontSize: 18,
            fontWeight: 900,
            color: P.ink,
            wordBreak: "break-word",
          }}
        >
          {filename || "Vidéo analysée"}
        </div>

        <div
          style={{
            marginTop: 6,
            fontSize: 12,
            color: P.muted,
            wordBreak: "break-word",
          }}
        >
          {videoUrl}
        </div>
      </div>

      <div
        style={{
          borderRadius: 20,
          overflow: "hidden",
          border: `1px solid ${P.border}`,
          background: "#05020A",
        }}
      >
        <video
          key={videoUrl}
          src={videoUrl}
          controls
          muted
          playsInline
          preload="metadata"
          style={{
            display: "block",
            width: "100%",
            minHeight: 280,
            maxHeight: 520,
            objectFit: "contain",
            background: "#05020A",
          }}
          onLoadedMetadata={() => {
            console.log("Uploaded video metadata loaded:", videoUrl);
          }}
          onCanPlay={() => {
            console.log("Uploaded video can play:", videoUrl);
          }}
          onError={(event) => {
            console.error("Uploaded video failed:", event.currentTarget.currentSrc);
          }}
        >
          Votre navigateur ne peut pas lire cette vidéo.
        </video>
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <a
          href={videoUrl}
          target="_blank"
          rel="noreferrer"
          style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "9px 13px",
            borderRadius: 999,
            border: `1px solid ${P.border}`,
            color: P.ink,
            background: "rgba(255,255,255,0.05)",
            textDecoration: "none",
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          Ouvrir dans un nouvel onglet
        </a>
      </div>
    </div>
  );
}

function loadLatestAnalysisFromHistory(history, setSelectedHistoryId, selectHistoryItem, setError, setSuccessMsg) {
  if (!Array.isArray(history) || !history.length) {
    setError("No analysis found in backend history.");
    return;
  }

  const latest = history[0];
  setSelectedHistoryId(latest.id || null);
  selectHistoryItem(latest);
  setSuccessMsg(`Latest analysis loaded: #${latest.id || "-"}.`);
}

function openSelectedAnalysisFromHistory(history, selectedHistoryId, selectHistoryItem, setError, setSuccessMsg) {
  if (!selectedHistoryId) {
    setError("Choose an analysis from history first.");
    return;
  }

  const match = Array.isArray(history)
    ? history.find((item) => Number(item.id) === Number(selectedHistoryId))
    : null;

  if (!match) {
    setError("Selected analysis not found in history.");
    return;
  }

  selectHistoryItem(match);
  setSuccessMsg(`Analysis #${selectedHistoryId} opened from history.`);
}

function hasMeaningfulValue(value) {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "object") return Object.keys(value).length > 0;
  return true;
}

function mergeDefinedValues(current, incoming) {
  const base = current && typeof current === "object" ? current : {};
  const next = incoming && typeof incoming === "object" ? incoming : {};
  const merged = { ...base };

  Object.entries(next).forEach(([key, value]) => {
    if (hasMeaningfulValue(value)) {
      merged[key] = value;
    }
  });

  return merged;
}

function historyIdentity(item) {
  return String(
    item?.id ??
      item?.analysis_id ??
      item?.result?.id ??
      item?.result?.analysis_id ??
      item?.filename ??
      Math.random()
  );
}

function mergeHistoryCollections(primary, secondary) {
  const merged = [];
  const seen = new Set();

  [...(Array.isArray(primary) ? primary : []), ...(Array.isArray(secondary) ? secondary : [])].forEach((item) => {
    if (!item) return;
    const key = historyIdentity(item);
    if (seen.has(key)) return;
    seen.add(key);
    merged.push(item);
  });

  return merged;
}

function normalizeCockpitAnalysis(value) {
  if (!value || typeof value !== "object") return null;
  return {
    ...value,
    heatmap: value.heatmap || value.result?.heatmap || {},
    recommendations: Array.isArray(value.recommendations)
      ? value.recommendations
      : Array.isArray(value.roadmap?.actions)
        ? value.roadmap.actions
        : [],
  };
}

export default function PremiumOliveCockpit({
  apiBase,
  themeMode,
  setThemeMode,
  onExit,
  P,
  scientificContext,
  seedAnalysis,
  seedAnalysisId,
  seedHistory,
  seedOperationTask,
  seedOperatorProfile,
  seedVideoUrl,
  seedVideoName,
  seedSegmentDiagnostic,
}) {
  const API = String(apiBase || "http://127.0.0.1:8000").replace(/\/+$/, "");
  const fileInputRef = useRef(null);

  const [activeNav, setActiveNav] = useState("executive");
  const [activeSegment, setActiveSegment] = useState("trunk");
  const [fullscreenKey, setFullscreenKey] = useState("");

  const sectionRefs = {
    executive: useRef(null),
    upload: useRef(null),
    reels: useRef(null),
    models: useRef(null),
    diagnostic: useRef(null),
    history: useRef(null),
    images: useRef(null),
    data: useRef(null),
  };

  const navItems = [
    { key: "executive", label: "Executive", icon: <IconTarget /> },
    { key: "upload", label: "Upload", icon: <IconFile /> },
    { key: "reels", label: "Reels", icon: <IconImage /> },
    { key: "models", label: "Models", icon: <IconLayers /> },
    { key: "diagnostic", label: "Diagnostic", icon: <IconBody /> },
    { key: "history", label: "History", icon: <IconSearch /> },
    { key: "images", label: "Images", icon: <IconImage /> },
    { key: "data", label: "Data", icon: <IconChart /> },
  ];

  const [selectedHistoryId, setSelectedHistoryId] = useState(null);
const [comparisonBeforeId, setComparisonBeforeId] = useState(null);
const [comparisonAfterId, setComparisonAfterId] = useState(null);
const [scientificSuiteResult, setScientificSuiteResult] = useState(null);
const [beforeAfterResult, setBeforeAfterResult] = useState(null);

  const [health, setHealth] = useState(null);
  const [history, setHistory] = useState(() => (Array.isArray(seedHistory) ? seedHistory : []));
  const [analysis, setAnalysis] = useState(() => normalizeCockpitAnalysis(seedAnalysis));
const [analysisId, setAnalysisId] = useState(() => seedAnalysisId || null);
const [uploadedVideoUrl, setUploadedVideoUrl] = useState(() => seedVideoUrl || "");
const [uploadedVideoName, setUploadedVideoName] = useState(() => seedVideoName || "");
const [segmentDiagnostic, setSegmentDiagnostic] = useState(() => seedSegmentDiagnostic || null);
  const [enterpriseDiagnostic, setEnterpriseDiagnostic] = useState(null);
  const [operationGap, setOperationGap] = useState(null);

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const [operatorProfile, setOperatorProfile] = useLocalStorageState("tms_premium_operator_profile", {
    operator_id: "",
    first_name: "",
    last_name: "",
    age: null,
    sex: "",
    height_cm: null,
    weight_kg: null,
    bmi: null,
    years_of_service: null,
    position_title: "",
    department: "",
    shift_type: "",
    dominant_hand: "",
    previous_tms_incidents: 0,
    medical_notes: "",
    experience_level: "",
  });

  const [operationTask, setOperationTask] = useLocalStorageState("tms_premium_operation_task", {
  task_id: "",
  task_name: "",
  station: "",
  description: "",
  cycle_time_sec: null,
  expected_cycle_time_sec: null,
  target_cycle_time_sec: null,
  prescribed_cycle_time_sec: null,
  repetitions_per_hour: null,
  expected_repetitions_per_hour: null,
  target_repetitions_per_hour: null,
  prescribed_repetitions_per_hour: null,
  expected_cadence_per_min: null,
  target_cadence_per_min: null,
  prescribed_posture: "",
  expected_posture: "",
  posture_standard: "",
  expected_reach: "",
  prescribed_reach: "",
  reach_standard: "",
  main_movements: [],
  equipment_used: [],
  safety_requirements: "",
  environmental_conditions: "",
  difficulty_level: "",
  required_training_hours: null,
  known_risks: [],
  control_measures: [],
});

  const [measures, setMeasures] = useLocalStorageState("tms_premium_measures", []);
  const [measureOpen, setMeasureOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const seedHydrationKey = useMemo(
    () =>
      JSON.stringify({
        analysisId: seedAnalysisId || null,
        video: seedVideoName || "",
        history: Array.isArray(seedHistory)
          ? seedHistory.map((item) => historyIdentity(item))
          : [],
      }),
    [seedAnalysisId, seedHistory, seedVideoName]
  );

  useEffect(() => {
    const noSeedEvidence =
      !seedAnalysisId &&
      !seedVideoUrl &&
      !seedVideoName &&
      !seedAnalysis &&
      !(Array.isArray(seedHistory) && seedHistory.length);

    const legacyOperator =
      operatorProfile?.operator_id === "OP001" &&
      operatorProfile?.first_name === "Abir" &&
      operatorProfile?.last_name === "Jouida";
    const legacyTask =
      operationTask?.task_id === "TSK001" &&
      operationTask?.task_name === "Découpe Textile";

    if (noSeedEvidence && legacyOperator) {
      setOperatorProfile({
        operator_id: "",
        first_name: "",
        last_name: "",
        age: null,
        sex: "",
        height_cm: null,
        weight_kg: null,
        bmi: null,
        years_of_service: null,
        position_title: "",
        department: "",
        shift_type: "",
        dominant_hand: "",
        previous_tms_incidents: 0,
        medical_notes: "",
        experience_level: "",
      });
    }

    if (noSeedEvidence && legacyTask) {
      setOperationTask({
        task_id: "",
        task_name: "",
        station: "",
        description: "",
        cycle_time_sec: null,
        expected_cycle_time_sec: null,
        target_cycle_time_sec: null,
        prescribed_cycle_time_sec: null,
        repetitions_per_hour: null,
        expected_repetitions_per_hour: null,
        target_repetitions_per_hour: null,
        prescribed_repetitions_per_hour: null,
        expected_cadence_per_min: null,
        target_cadence_per_min: null,
        prescribed_posture: "",
        expected_posture: "",
        posture_standard: "",
        expected_reach: "",
        prescribed_reach: "",
        reach_standard: "",
        main_movements: [],
        equipment_used: [],
        safety_requirements: "",
        environmental_conditions: "",
        difficulty_level: "",
        required_training_hours: null,
        known_risks: [],
        control_measures: [],
      });
    }
  }, [
    operationTask,
    operatorProfile,
    seedAnalysis,
    seedAnalysisId,
    seedHistory,
    seedVideoName,
    seedVideoUrl,
    setOperationTask,
    setOperatorProfile,
  ]);

  function goToSection(key) {
    setActiveNav(key);
    sectionRefs[key]?.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }

  async function refreshAll({ silent = false } = {}) {
    try {
      const [healthRes, historyRes] = await Promise.all([
        fetchJson(joinUrl(API, "/health"), {}, 6500).catch(() => null),
        fetchJson(joinUrl(API, "/analysis-history/enriched?limit=30&offset=0"), {}, 10000).catch(() => ({ items: [] })),
      ]);
      setHealth(healthRes);
      setHistory(mergeHistoryCollections(historyRes?.items || [], seedHistory || []));
      setLastUpdated(new Date().toLocaleString());
      if (!silent) {
        setError("");
        setSuccessMsg("Dashboard refreshed.");
      }
    } catch (e) {
      if (!silent) {
        setSuccessMsg("");
        setError(String(e?.message || "Refresh failed"));
      }
    }
  }

  async function fetchSegmentDiagnostic(id) {
    if (!id) return;
    try {
      const payload = await fetchJson(joinUrl(API, `/analysis/${id}/segment-diagnostic`), {}, 12000);
      setSegmentDiagnostic(payload || seedSegmentDiagnostic || null);
    } catch (e) {
      setSegmentDiagnostic(seedSegmentDiagnostic || null);
    }
  }

  async function fetchOperationGap(id) {
    if (!id) return;
    try {
      const payload = await fetchJson(
        joinUrl(API, `/analysis/${id}/operation-gap`),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ operation_task: operationTask, operator_profile: operatorProfile, language: "fr" }),
        },
        20000
      );
      setOperationGap(payload?.gap || null);
    } catch {
      setOperationGap(null);
    }
  }

  async function fetchEnterpriseDiagnostic(id) {
    if (!id) return;
    try {
      const payload = await fetchJson(
        joinUrl(API, `/analysis/${id}/enterprise-diagnostic`),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ operation_task: operationTask, operator_profile: operatorProfile, language: "fr" }),
        },
        20000
      );
      setEnterpriseDiagnostic(payload?.report || null);
    } catch {
      setEnterpriseDiagnostic(null);
    }
  }

  function selectHistoryItem(item) {
    const result = item?.result || null;
    if (!result) return;
    const normalizedResult = normalizeCockpitAnalysis(result);
    setAnalysis(normalizedResult);
    setAnalysisId(item?.id || item?.analysis_id || null);
    setSelectedHistoryId(item?.id || item?.analysis_id || null);
    setUploadedVideoName(item?.filename || normalizedResult?.filename || seedVideoName || "");
    if (item?.video_url || item?.video_path || normalizedResult?.video_url || normalizedResult?.video_path) {
      setUploadedVideoUrl(
        normalizeBackendVideoUrl(
          API,
          item?.video_url || item?.video_path || normalizedResult?.video_url || normalizedResult?.video_path
        )
      );
    }
    setSuccessMsg(`History item #${item?.id} loaded.`);
    fetchSegmentDiagnostic(item?.id || item?.analysis_id);
    fetchOperationGap(item?.id || item?.analysis_id);
    fetchEnterpriseDiagnostic(item?.id || item?.analysis_id);
    goToSection("executive");
  }

  useEffect(() => {
    if (!seedHydrationKey) return;

    if (Array.isArray(seedHistory) && seedHistory.length) {
      setHistory((current) => mergeHistoryCollections(seedHistory, current));
    }

    if (seedAnalysis && Object.keys(seedAnalysis || {}).length) {
      setAnalysis(normalizeCockpitAnalysis(seedAnalysis));
    }

    if (seedAnalysisId) {
      setAnalysisId(seedAnalysisId);
      setSelectedHistoryId(seedAnalysisId);
    }

    if (seedVideoUrl) {
      setUploadedVideoUrl(normalizeBackendVideoUrl(API, seedVideoUrl));
    }

    if (seedVideoName) {
      setUploadedVideoName(seedVideoName);
    }

    if (seedSegmentDiagnostic) {
      setSegmentDiagnostic(seedSegmentDiagnostic);
    }

    if (seedOperatorProfile && Object.keys(seedOperatorProfile || {}).length) {
      setOperatorProfile((current) => mergeDefinedValues(current, seedOperatorProfile));
    }

    if (seedOperationTask && Object.keys(seedOperationTask || {}).length) {
      setOperationTask((current) => mergeDefinedValues(current, seedOperationTask));
    }
  }, [
    API,
    seedAnalysis,
    seedAnalysisId,
    seedHistory,
    seedHydrationKey,
    seedOperationTask,
    seedOperatorProfile,
    seedSegmentDiagnostic,
    seedVideoName,
    seedVideoUrl,
    setOperationTask,
    setOperatorProfile,
  ]);

  useEffect(() => {
    refreshAll({ silent: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [API]);

  useEffect(() => {
    if (!analysisId && Array.isArray(history) && history.length) selectHistoryItem(history[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history]);

  useEffect(() => {
    if (!analysisId) return;
    fetchSegmentDiagnostic(analysisId);
    fetchOperationGap(analysisId);
    fetchEnterpriseDiagnostic(analysisId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analysisId, operationTask, operatorProfile]);

function handleFileSelect(nextFile) {
  if (!nextFile) return;

  setFile(nextFile);
  setUploadedVideoName(nextFile.name);

  const localPreviewUrl = URL.createObjectURL(nextFile);
  setUploadedVideoUrl(localPreviewUrl);

  setError("");
  setSuccessMsg(`Video selected: ${nextFile.name}`);
}

async function uploadVideo() {
  if (!file) {
    setError("Choose a video first.");
    return;
  }

  setLoading(true);
  setError("");
  setSuccessMsg("");

  try {
    const form = new FormData();
    form.append("file", file);

    const uploadUrl = joinUrl(API, "/upload-video");
    const res = await fetch(uploadUrl, {
      method: "POST",
      body: form,
    });

    const payload = await _readJsonOrText(res, uploadUrl);

    if (!res.ok) {
      throw new Error(
        (payload && payload.text) || `Upload failed with status ${res.status}`
      );
    }

    if (!payload || !payload.json) {
      throw new Error(payload?.text || `Réponse non JSON depuis ${uploadUrl}`);
    }

    const data = payload.json;

    setAnalysis(normalizeCockpitAnalysis(data.result || data));
    setAnalysisId(data.analysis_id || null);
    setSelectedHistoryId(data.analysis_id || null);

    const backendVideoPath =
      data.video_url ||
      data.video_path ||
      data.uploaded_video_url ||
      data.file_url ||
      data.result?.video_url ||
      data.result?.video_path ||
      "";

    if (backendVideoPath) {
      setUploadedVideoUrl(normalizeBackendVideoUrl(API, backendVideoPath));
    }

    setUploadedVideoName(
      data.filename ||
        data.original_filename ||
        file?.name ||
        `analysis_${data.analysis_id || ""}.mp4`
    );

    setSuccessMsg(`Upload and analysis completed. Analysis #${data.analysis_id || "-"}`);

    await refreshAll({ silent: true });

    if (data.analysis_id) {
      fetchSegmentDiagnostic(data.analysis_id);
      fetchOperationGap(data.analysis_id);
      fetchEnterpriseDiagnostic(data.analysis_id);
    }

    goToSection("upload");
  } catch (e) {
    setError(String((e && e.message) || "Upload or analysis failed."));
  } finally {
    setLoading(false);
  }
}

async function downloadDetailedReport() {
  if (!analysisId) {
    setError("No analysis selected.");
    return;
  }

  try {
    setLoading(true);
    setError("");

    const payload = {
      analysis_id: analysisId,
      operator_profile: operatorProfile || {},
      operation_task: operationTask || {},
      include_diagrams: true,
      include_heatmap: true,
      include_recommendations: true,
      include_regulatory_info: true,
      language: "fr",
      report_format: "pdf",
    };

    const response = await fetch(joinUrl(API, "/download-detailed-report"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(errText || "Backend PDF route failed");
    }

    const blob = await response.blob();
    const fileUrl = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = fileUrl;
    a.download = `rapport_ergonomique_${analysisId}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(fileUrl);

    setSuccessMsg("PDF downloaded successfully.");
  } catch (e) {
    setError(String((e && e.message) || "Erreur téléchargement PDF"));
  } finally {
    setLoading(false);
  }
}

  function copySummary() {
    if (!analysis) {
      setError("No analysis to copy.");
      return;
    }
    const text = [
      `Analysis ID: ${analysisId ?? "-"}`,
      `Risk: ${analysis?.risk ?? "-"}`,
      `Fatigue: ${analysis?.fatigue_index ?? "-"}`,
      `RULA: ${analysis?.rula_score ?? "-"}`,
      `REBA: ${analysis?.reba_score ?? "-"}`,
      `Duration: ${analysis?.duration_sec ?? "-"}`,
      `Frequency/min: ${analysis?.frequency_per_min ?? "-"}`,
    ].join("\n");
    navigator.clipboard
      .writeText(text)
      .then(() => setSuccessMsg("Summary copied."))
      .catch(() => setError("Copy failed."));
  }

  const heatmap = analysis?.heatmap || {};
  const riskColor = useMemo(() => getRiskColor(P, analysis?.risk || "LOW"), [analysis, P]);

  const compositeScore = useMemo(() => {
    const fatigue = clamp(analysis?.fatigue_index, 0, 100);
    const rula = clamp((analysis?.rula_score || 0) * 14, 0, 100);
    const reba = clamp((analysis?.reba_score || 0) * 12, 0, 100);
    const frequency = clamp((analysis?.frequency_per_min || 0) * 2.5, 0, 100);
    const duration = clamp((analysis?.duration_sec || 0) / 2, 0, 100);
    const riskBoost = getRiskRank(analysis?.risk || "LOW") * 12;
    return Math.round((fatigue + rula + reba + frequency + duration + riskBoost) / 6);
  }, [analysis]);

  const heatAvg = useMemo(() => {
    const vals = Object.values(heatmap || {})
      .map((v) => Number(v))
      .filter((v) => Number.isFinite(v));
    if (!vals.length) return 0;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  }, [heatmap]);

  const globalDeepRisk = useMemo(() => Math.round((compositeScore + heatAvg) / 2), [compositeScore, heatAvg]);

  const trendValues = useMemo(() => (Array.isArray(history) ? history.slice(0, 10).reverse().map((item) => Number(item?.result?.fatigue_index || 0)) : []), [history]);
  const trendLabels = useMemo(() => (Array.isArray(history) ? history.slice(0, 10).reverse().map((item) => `#${item?.id || "-"}`) : []), [history]);

  const factorBreakdown = useMemo(
    () => [
      { label: "RULA", value: (analysis?.rula_score || 0) * 10 },
      { label: "REBA", value: (analysis?.reba_score || 0) * 10 },
      { label: "OCRA", value: analysis?.ocra_score || 0 },
      { label: "NIOSH", value: analysis?.niosh_score || 0 },
      { label: "OWAS", value: analysis?.owas_score || 0 },
      { label: "Fatigue", value: analysis?.fatigue_index || 0 },
    ],
    [analysis]
  );

  const smartActions = useMemo(() => {
    const actions = [];
    const rula = Number(analysis?.rula_score || 0);
    const reba = Number(analysis?.reba_score || 0);
    const fatigue = Number(analysis?.fatigue_index || 0);
    if (rula >= 6) actions.push({ title: "Upper-limb redesign", action: "Réduire déviation poignet/élévation épaules; ajouter support et ajuster reach." });
    if (reba >= 8) actions.push({ title: "Whole-body correction", action: "Corriger flexion tronc, améliorer appuis, réduire portée." });
    if (fatigue >= 70) actions.push({ title: "Fatigue prevention", action: "Micro-pauses + rotation tâches + planification récupération." });
    return actions;
  }, [analysis]);

  const aggravatingVisuals = useMemo(() => {
    const fromDiagnostic = Array.isArray(segmentDiagnostic?.top_segments)
      ? segmentDiagnostic.top_segments.map((segment) => ({
          label: segment?.label_fr || segment?.segment || "Segment prioritaire",
          value: Math.round(Number(segment?.exposure_index ?? segment?.score ?? 0) || 0),
        }))
      : [];

    if (fromDiagnostic.length) {
      return fromDiagnostic.slice(0, 4);
    }

    const fromHeatmap = Object.entries(heatmap || {})
      .map(([segment, value]) => ({
        label: segment,
        value: Math.round(Number(value) || 0),
      }))
      .filter((segment) => segment.value > 0)
      .sort((a, b) => b.value - a.value)
      .slice(0, 4);

    if (fromHeatmap.length) {
      return fromHeatmap;
    }

    return [];
  }, [heatmap, segmentDiagnostic]);

  const realImages = useMemo(() => {
    const mediaBundle =
      scientificContext?.videoDashboard?.media_bundle ||
      scientificContext?.videoDashboard?.bundle?.media_bundle ||
      null;
    const references = Array.isArray(mediaBundle?.reference_media)
      ? mediaBundle.reference_media.map((item, index) => ({
          id: item?.id || item?.frame_id || `reference-${index + 1}`,
          src: item?.src || item?.image_url || item?.image_path,
          label: item?.label || item?.title || `Evidence visual ${index + 1}`,
          note: item?.note || item?.annotation || "Measured visual evidence linked to the active analysis.",
          segmentLabel:
            item?.segmentLabel || item?.segment_label || item?.segment || "Evidence",
          sourceLabel: item?.sourceLabel || item?.source_label || "Measured evidence",
        }))
      : [];
    const captures = Array.isArray(mediaBundle?.captures)
      ? mediaBundle.captures
          .filter((item) => item?.image_path)
          .map((item, index) => ({
            id: item?.id || item?.frame_id || `capture-${index + 1}`,
            src: item.image_path,
            label:
              item?.segment_label ||
              item?.title ||
              `Analysis capture ${index + 1}`,
            note:
              item?.annotation ||
              item?.note ||
              "Measured capture extracted from the active video analysis.",
            segmentLabel: item?.segment_label || item?.segment || "Capture",
            sourceLabel: item?.timestamp || "Measured capture",
          }))
      : [];
    return [...references, ...captures].filter((item) => item?.src).slice(0, 12);
  }, [scientificContext]);
  const demoVideoLibrary = useMemo(
    () =>
      buildDemoVideoLibrary({
        analysis,
        operationGap,
        segmentDiagnostic,
        videoUrl: uploadedVideoUrl,
        videoName: uploadedVideoName,
      }),
    [analysis, operationGap, segmentDiagnostic, uploadedVideoName, uploadedVideoUrl]
  );

  return (
    <div
      style={{
        minHeight: "100vh",
    width: "100vw",
    maxWidth: "100vw",
    overflowX: "hidden",
        backgroundImage: `
          radial-gradient(circle at 16% 18%, rgba(255,255,255,0.52), transparent 20%),
          radial-gradient(circle at 82% 14%, rgba(131,231,255,0.12), transparent 22%),
          linear-gradient(180deg, ${P.bg} 0%, ${P.paper} 100%),
          url('/reference-media/dashboard-premium-reference.jpg')
        `,
        backgroundSize: "auto, auto, auto, min(760px, 78vw) auto",
        backgroundRepeat: "no-repeat, no-repeat, no-repeat, no-repeat",
        backgroundPosition: "0 0, 0 0, 0 0, center 24px",
        color: P.ink,
        position: "relative",
      }}
    >
      <DeepTechBackground P={P} />

      <div style={{ position: "relative", zIndex: 1, padding: 24 }}>
        <div style={{ maxWidth: 1540, margin: "0 auto" }}>
          {error ? (
            <div style={{ marginBottom: 12, padding: 14, borderRadius: 16, background: `${P.danger}18`, border: `1px solid ${P.danger}55`, color: P.danger }}>{error}</div>
          ) : null}
          {successMsg ? (
            <div style={{ marginBottom: 12, padding: 14, borderRadius: 16, background: `${P.ok}18`, border: `1px solid ${P.ok}55`, color: P.ok }}>{successMsg}</div>
          ) : null}

          <FullscreenPanel P={P} open={fullscreenKey === "stats"} title="Fullscreen Statistics" onClose={() => setFullscreenKey("")}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              <Card P={P} title="Trend" subtitle="Fatigue trend across history" icon={<IconChart />}>
                <LineChart P={P} values={trendValues} labels={trendLabels} />
              </Card>
              <Card P={P} title="Breakdown" subtitle="Cross-method factor structure" icon={<IconLayers />}>
                <FactorBreakdownChart P={P} values={factorBreakdown} />
              </Card>
              <Card P={P} title="Risk Matrix" subtitle="Composite risk positioning" icon={<IconTarget />}>
                <RiskMatrix P={P} value={globalDeepRisk} />
              </Card>
              <Card P={P} title="Segment Radar" subtitle="Heatmap body distribution" icon={<IconBody />}>
                <RadarHeatmap P={P} heatmap={heatmap} />
              </Card>
            </div>
          </FullscreenPanel>

          <HolographicHeader P={P} globalDeepRisk={globalDeepRisk} themeMode={themeMode} setThemeMode={setThemeMode} setFullscreenKey={setFullscreenKey} onExit={onExit} />

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 18 }}>
            {navItems.map((item) => (
              <NavChip key={item.key} P={P} active={activeNav === item.key} onClick={() => goToSection(item.key)} icon={item.icon} label={item.label} />
            ))}
          </div>

          <section ref={sectionRefs.executive} style={{ marginBottom: 20 }}>
            <Card
              P={P}
              title="Executive Metrics"
              subtitle="Instant snapshot + exports"
              icon={<IconBolt />}
              style={{ ...layerStyle(P, 1, `${P.electric}20`) }}
              right={
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <SmallButton P={P} onClick={() => refreshAll()} icon={<IconRefresh />}>
                    Refresh
                  </SmallButton>
                  <SmallButton P={P} onClick={copySummary} icon={<IconCopy />}>
                    Copy
                  </SmallButton>
                  <SmallButton P={P} onClick={downloadDetailedReport} icon={<IconDownload />} tone="primary" disabled={loading}>
                    PDF détaillé
                  </SmallButton>
                </div>
              }
            >
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 14 }}>
                <KPI P={P} title="Composite" value={compositeScore} color={scoreColor(P, compositeScore)} helper="Synthèse postures + cadence" />
                <KPI P={P} title="Deep Risk" value={globalDeepRisk} color={riskColor} helper="Composite + heatmap" />
                <KPI P={P} title="Health API" value={health?.status || "-"} color={health?.status === "healthy" ? P.ok : P.warn} helper={`Updated: ${lastUpdated || "-"}`} />
                <KPI P={P} title="Risk label" value={analysis?.risk || "-"} color={riskColor} helper="Classification globale" />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginTop: 16 }}>
                <div style={{ padding: 16, borderRadius: 20, border: `1px solid ${P.border}`, background: P.paper }}>
                  <div style={{ color: P.muted, marginBottom: 8 }}>Current classification</div>
                  <SeverityBadge P={P} risk={analysis?.risk || "LOW"} />
                  <div style={{ marginTop: 12 }}>
                    <Metric P={P} label="Analysis ID" value={analysisId ?? "-"} />
                    <Metric P={P} label="Frames" value={analysis?.frames ?? "-"} />
                    <Metric P={P} label="Duration" value={analysis?.duration_sec ?? "-"} />
                  </div>
                </div>

                <div style={{ padding: 16, borderRadius: 20, border: `1px solid ${P.border}`, background: P.paper }}>
                  <div style={{ color: P.muted, marginBottom: 8 }}>Primary method scores</div>
                  <Metric P={P} label="RULA" value={analysis?.rula_score ?? 0} accent={scoreColor(P, (analysis?.rula_score || 0) * 10)} />
                  <Metric P={P} label="REBA" value={analysis?.reba_score ?? 0} accent={scoreColor(P, (analysis?.reba_score || 0) * 10)} />
                  <Metric P={P} label="OCRA" value={analysis?.ocra_score ?? 0} accent={scoreColor(P, analysis?.ocra_score || 0)} />
                </div>

                <div style={{ padding: 16, borderRadius: 20, border: `1px solid ${P.border}`, background: P.paper }}>
                  <div style={{ color: P.muted, marginBottom: 8 }}>Écart fiche vs vidéo</div>
                  <div style={{ color: P.muted, fontSize: 12 }}>Cadence + hotspots (screening).</div>
                  <div style={{ marginTop: 12, display: "grid", gap: 8 }}>
                    <div style={{ ...monoMetricStyle(P, P.metal), fontSize: 12 }}>Hotspots: {(operationGap?.observed?.hotspots || []).join(", ") || "-"}</div>
                    <div style={{ ...monoMetricStyle(P, P.metal), fontSize: 12 }}>Δ reps/h: {operationGap?.deltas?.repetitions_per_hour_delta_pct ?? "-"}%</div>
                    <div style={{ ...monoMetricStyle(P, P.metal), fontSize: 12 }}>Δ cycle: {operationGap?.deltas?.cycle_time_delta_pct ?? "-"}%</div>
                  </div>
                </div>
              </div>
            </Card>
          </section>

<section ref={sectionRefs.upload} style={{ marginBottom: 20 }}>
  <Card
    P={P}
    title="Video Upload & Run"
    subtitle="Drop a video, preview it directly in the app, then run backend analysis"
    icon={<IconFile />}
    style={{ ...layerStyle(P, 2, `${P.royal}18`) }}
  >
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        handleFileSelect(e.dataTransfer.files?.[0]);
      }}
      style={{
        border: `2px dashed ${P.border}`,
        background: P.paper,
        borderRadius: 22,
        padding: 28,
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 18, color: P.ink, fontWeight: 700 }}>
        Drag and drop a video here
      </div>

      <div style={{ color: P.muted, marginTop: 8 }}>
        or choose a file manually
      </div>

      <div
        style={{
          marginTop: 16,
          display: "flex",
          justifyContent: "center",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <SmallButton
          P={P}
          onClick={() => fileInputRef.current?.click()}
          icon={<IconPlus />}
        >
          Choose file
        </SmallButton>

        <SmallButton
          P={P}
          onClick={uploadVideo}
          disabled={!file || loading}
          tone="primary"
          icon={<IconBolt />}
        >
          {loading ? "Running..." : "Upload & Analyse"}
        </SmallButton>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        style={{ display: "none" }}
        onChange={(e) => handleFileSelect(e.target.files?.[0])}
      />

      <div style={{ marginTop: 12, color: P.muted }}>
        {file ? `Selected: ${file.name}` : "No file selected."}
      </div>
    </div>

    <div style={{ marginTop: 16 }}>
      <UploadedVideoViewer
        P={P}
        videoUrl={uploadedVideoUrl}
        filename={uploadedVideoName}
      />
    </div>
  </Card>
</section>

          <section ref={sectionRefs.reels} style={{ marginBottom: 20 }}>
            <Card
              P={P}
              title="Measured Video Evidence"
              subtitle="Only the uploaded video and its measured outputs are shown in this section"
              icon={<IconImage />}
              style={{ ...layerStyle(P, 1, `${P.royal}22`) }}
            >
              <TmsDemoVideoGallery P={P} items={demoVideoLibrary} />
            </Card>
          </section>

          <section ref={sectionRefs.models} style={{ marginBottom: 20 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1.15fr 0.85fr", gap: 18 }}>
              <QuantumTwinPanel P={P} heatmap={heatmap} risk={analysis?.risk || "LOW"} analysis={analysis} activeBodySegment={activeSegment} setActiveBodySegment={setActiveSegment} />
              <DiagnosticSummaryMini P={P} diagnostic={segmentDiagnostic} />
            </div>
            <div style={{ marginTop: 18 }}>
              <StressMannequins P={P} visuals={aggravatingVisuals} />
            </div>
            <div style={{ marginTop: 18 }}>
              <SimulationRoadmap P={P} actions={smartActions} />
            </div>
          </section>

          <section ref={sectionRefs.diagnostic} style={{ marginBottom: 20 }}>
            <SegmentDiagnosticPanel
              P={P}
              diagnostic={segmentDiagnostic}
              activeSegment={activeSegment}
              onSelectSegment={(seg) => setActiveSegment(seg)}
              onRefresh={() => analysisId && fetchSegmentDiagnostic(analysisId)}
            />
          </section>

          <section ref={sectionRefs.history} style={{ marginBottom: 20 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1.05fr 0.95fr", gap: 18 }}>
              <DNASpiralHistory P={P} history={history || []} onSelect={selectHistoryItem} />
              <Card P={P} title="History Browser" subtitle="Load sessions" icon={<IconSearch />} style={{ ...layerStyle(P, 1, `${P.electric}18`) }}>
                <div style={{ display: "grid", gap: 10, maxHeight: 520, overflow: "auto" }}>
                  {Array.isArray(history) && history.length ? (
                    history.map((item) => (
                      <div key={item.id} style={{ padding: 14, borderRadius: 16, border: `1px solid ${P.border}`, background: P.paper }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "start" }}>
                          <div>
                            <div style={{ fontWeight: 900, color: P.ink }}>#{item.id} — {item.filename || "Unnamed analysis"}</div>
                            <div style={{ color: P.muted, marginTop: 6 }}>Fatigue: {item?.result?.fatigue_index ?? "-"} • RULA: {item?.result?.rula_score ?? "-"} • REBA: {item?.result?.reba_score ?? "-"}</div>
                            <div style={{ marginTop: 8 }}>
                              <SeverityBadge P={P} risk={item?.result?.risk || "LOW"} />
                            </div>
                          </div>
                          <SmallButton P={P} onClick={() => selectHistoryItem(item)}>
                            Load
                          </SmallButton>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ color: P.muted }}>No history available.</div>
                  )}
                </div>
              </Card>
            </div>
          </section>

          <section ref={sectionRefs.images} style={{ marginBottom: 20 }}>
            <Card P={P} title="Measured Image Evidence" subtitle="Frames, captures, and linked visuals from the active analysis" icon={<IconImage />} style={{ ...layerStyle(P, 1, `${P.amber}18`) }}>
              <RealImageGallery
                P={P}
                images={realImages}
                onOpen={(img) => {
                  setSelectedImage(img);
                  setMeasureOpen(true);
                }}
              />
              <MeasuresPanel P={P} measures={measures} />
            </Card>
          </section>

          <section ref={sectionRefs.data} style={{ marginBottom: 20 }}>
            <DataExplorer
              P={P}
              title="Data Explorer"
              data={{
                analysis_id: analysisId,
                analysis,
                segment_diagnostic: segmentDiagnostic,
                operation_gap: operationGap,
                enterprise_diagnostic: enterpriseDiagnostic,
                operation_task: operationTask,
                operator_profile: operatorProfile,
              }}
              onToast={(msg) => setSuccessMsg(msg)}
            />
          </section>

          <div style={{ border: `1px dashed ${P.border}`, borderRadius: 18, padding: 24 }}>
            Premium cockpit UI (charts, data explorer, images, measurements, PDF, etc.) will be expanded here without removing any element.
          </div>
        </div>
      </div>

      <ImageMeasureModal
        P={P}
        open={measureOpen}
        image={selectedImage}
        onClose={() => setMeasureOpen(false)}
        onSave={(m) => {
          setMeasures((prev) => [
            { id: `${Date.now()}-${Math.random()}`, created_at: new Date().toLocaleString(), ...m },
            ...(Array.isArray(prev) ? prev : []),
          ]);
          setMeasureOpen(false);
          setSuccessMsg("Measure saved.");
        }}
      />
    </div>
  );
}

