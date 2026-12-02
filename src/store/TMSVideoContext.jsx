"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  buildScientificSharedContext,
  writeSharedScientificContextToStorage,
} from "../utils/liveAnalysisTransforms";

const TMSVideoContext = createContext(null);
const VIDEO_STATE_STORAGE_KEY = "ergo_tms_shared_analysis_v2";

const EMPTY_ANALYSIS = {
  videoFile: null,
  videoName: "",
  videoUrl: "",
  source: "manual",
  uploadedAt: null,

  analysisStatus: "idle",
  analysisId: null,
  analysis: null,
  summary: null,
  scientificSummary: null,
  links: {},
  captures: [],
  limitations: [],
  poseEngine: null,
  analysisMode: "",
  measurementOrigin: "",
  dataReliability: "",
  error: "",

  events: [],
  timeline: [],
  operations: [],

  kpis: {
    durationSec: 0,
    detectedEvents: 0,
    globalRisk: 0,
    tmsRisk: 0,
    postureRisk: 0,
    fatigueDrift: 0,
    confidence: 0,
    rula: 0,
    reba: 0,
    ocra: 0,
    prescritReelGap: 0,
  },

  segmentRisks: {
    neck: 0,
    shoulder: 0,
    shoulders: 0,
    elbow: 0,
    elbows: 0,
    forearms: 0,
    wrist: 0,
    wrists: 0,
    hands: 0,
    fingers: 0,
    back: 0,
    trunk: 0,
    hips: 0,
    knee: 0,
    knees: 0,
    ankles: 0,
    feet: 0,
    asymmetry: 0,
  },

  prescritReel: [],
  recommendations: [],
  reportNotes: [],
};

function sanitizeVideoStateForStorage(state) {
  return {
    ...state,
    videoFile: null,
    videoUrl: "",
  };
}

function firstDefined(...values) {
  return values.find((value) => value !== undefined && value !== null);
}

function averageNumbers(values) {
  const numbers = values.map(Number).filter((value) => Number.isFinite(value));
  return numbers.length
    ? Math.round(numbers.reduce((sum, value) => sum + value, 0) / numbers.length)
    : 0;
}

const BLOCKED_ANALYSIS_MARKERS = ["proxy", "fallback", "synthetic", "unavailable", "estimated"];
const BLOCKED_MEASUREMENT_MARKERS = ["proxy", "synthetic", "unavailable", "estimated"];

function containsBlockedMarker(value, markers) {
  const normalized = String(value || "").trim().toLowerCase();
  return Boolean(normalized) && markers.some((marker) => normalized.includes(marker));
}

function isTrustedPoseMeasurement(state = {}) {
  const analysisMode =
    state.analysisMode ||
    state.analysis?.analysis_mode ||
    state.summary?.analysis_mode ||
    "";
  const measurementOrigin =
    state.measurementOrigin ||
    state.analysis?.measurement_origin ||
    state.summary?.measurement_origin ||
    "";
  const runtimeAvailable = state.poseEngine?.available;
  const dataReliability = String(state.dataReliability || state.summary?.data_quality?.data_reliability || "")
    .trim()
    .toLowerCase();

  if (containsBlockedMarker(analysisMode, BLOCKED_ANALYSIS_MARKERS)) return false;
  if (containsBlockedMarker(measurementOrigin, BLOCKED_MEASUREMENT_MARKERS)) return false;
  if (runtimeAvailable === false) return false;
  if (dataReliability === "low") return false;

  return true;
}

function buildSegmentRiskMap(payload = {}, resultPayload = {}) {
  const normalizeNumericMap = (source) =>
    Object.fromEntries(
      Object.entries(source || {}).map(([key, value]) => [
        key,
        Math.min(100, Math.max(0, Math.round(Number(value) || 0))),
      ])
    );

  const explicit = normalizeNumericMap({
    ...(payload.segmentRisks || {}),
    ...(payload.segment_risks || {}),
    ...(resultPayload.segmentRisks || {}),
    ...(resultPayload.segment_risks || {}),
  });
  const heatmap = normalizeNumericMap(resultPayload.heatmap || payload.heatmap || {});
  const detailed = {
    ...heatmap,
    ...explicit,
  };

  return {
    ...detailed,
    neck: Math.min(100, Math.round(Number(firstDefined(explicit.neck, heatmap.neck, heatmap.head, 0)) || 0)),
    shoulders: Math.min(
      100,
      Math.round(Number(firstDefined(explicit.shoulders, heatmap.shoulders, heatmap.shoulder, 0)) || 0)
    ),
    shoulder: Math.min(
      100,
      Math.round(Number(firstDefined(explicit.shoulder, explicit.shoulders, heatmap.shoulders, heatmap.shoulder, 0)) || 0)
    ),
    elbows: Math.min(
      100,
      Math.round(Number(firstDefined(explicit.elbows, heatmap.elbows, heatmap.elbow, 0)) || 0)
    ),
    elbow: Math.min(
      100,
      Math.round(Number(firstDefined(explicit.elbow, explicit.elbows, heatmap.elbows, heatmap.elbow, 0)) || 0)
    ),
    forearms: Math.min(
      100,
      Math.round(Number(firstDefined(explicit.forearms, heatmap.forearms, 0)) || 0)
    ),
    wrists: Math.min(
      100,
      Math.round(Number(firstDefined(explicit.wrists, heatmap.wrists, heatmap.wrist, 0)) || 0)
    ),
    wrist: Math.min(
      100,
      Math.round(Number(firstDefined(explicit.wrist, explicit.wrists, heatmap.wrists, heatmap.wrist, 0)) || 0)
    ),
    hands: Math.min(
      100,
      Math.round(Number(firstDefined(explicit.hands, heatmap.hands, 0)) || 0)
    ),
    fingers: Math.min(
      100,
      Math.round(Number(firstDefined(explicit.fingers, heatmap.fingers, 0)) || 0)
    ),
    back: Math.min(
      100,
      Math.round(Number(firstDefined(explicit.back, explicit.trunk, heatmap.trunk, heatmap.back, 0)) || 0)
    ),
    trunk: Math.min(
      100,
      Math.round(Number(firstDefined(explicit.trunk, heatmap.trunk, heatmap.back, 0)) || 0)
    ),
    hips: Math.min(
      100,
      Math.round(Number(firstDefined(explicit.hips, heatmap.hips, heatmap.hip, 0)) || 0)
    ),
    knees: Math.min(
      100,
      Math.round(Number(firstDefined(explicit.knees, heatmap.knees, heatmap.knee, 0)) || 0)
    ),
    knee: Math.min(
      100,
      Math.round(Number(firstDefined(explicit.knee, explicit.knees, heatmap.knees, heatmap.knee, 0)) || 0)
    ),
    ankles: Math.min(
      100,
      Math.round(Number(firstDefined(explicit.ankles, heatmap.ankles, heatmap.ankle, 0)) || 0)
    ),
    feet: Math.min(
      100,
      Math.round(Number(firstDefined(explicit.feet, heatmap.feet, heatmap.foot, 0)) || 0)
    ),
    asymmetry: Math.min(
      100,
      Math.round(Number(firstDefined(explicit.asymmetry, heatmap.asymmetry, 0)) || 0)
    ),
  };
}

function normalizeAnalysisPayload(payload = {}) {
  const resultPayload = payload.result || payload.analysis || {};
  const summaryPayload =
    payload.summary ||
    payload.scientific_summary ||
    resultPayload.summary ||
    {};
  const events =
    payload.events ||
    payload.timeline ||
    payload.activities ||
    resultPayload.events ||
    resultPayload.timeline ||
    resultPayload.activities ||
    summaryPayload.timeline ||
    payload.analysis?.events ||
    payload.analysis?.timeline ||
    payload.data?.events ||
    [];

  const durationSec =
    payload.durationSec ||
    payload.duration_seconds ||
    payload.video_duration ||
    summaryPayload.duration_sec ||
    summaryPayload.duration_seconds ||
    resultPayload.duration_sec ||
    resultPayload.duration_seconds ||
    resultPayload.video_duration ||
    payload.analysis?.durationSec ||
    events.reduce((max, entry) => {
      const end = Number(entry.endSec ?? entry.end ?? entry.end_seconds ?? 0);
      return Math.max(max, end);
    }, 0);

  const segmentRisks = buildSegmentRiskMap(payload, resultPayload);
  const postureRisk = averageNumbers(
    events.map((entry) => entry.postureRisk ?? entry.posture_risk ?? entry.risk ?? entry.riskScore)
  ) || averageNumbers(Object.values(segmentRisks));
  const confidence =
    averageNumbers(
    events.map((entry) => entry.confidence ?? entry.ai_confidence ?? entry.score_confidence)
    ) ||
    Math.round(
      Number(
        firstDefined(
          payload.confidence_index,
          payload.confidence,
          summaryPayload.confidence_index,
          summaryPayload.data_quality?.confidence_index,
          resultPayload.confidence_index
        ) || 0
      )
    );
  const rula =
    averageNumbers(events.map((entry) => entry.rula ?? entry.RULA)) ||
    Math.round(Number(firstDefined(payload.rula, summaryPayload.rula_score, resultPayload.rula_score, 0)) || 0);
  const reba =
    averageNumbers(events.map((entry) => entry.reba ?? entry.REBA)) ||
    Math.round(Number(firstDefined(payload.reba, summaryPayload.reba_score, resultPayload.reba_score, 0)) || 0);

  const globalRisk =
    payload.globalRisk ||
    payload.global_risk ||
    summaryPayload.global_risk_score ||
    summaryPayload.risk_score ||
    resultPayload.global_risk ||
    resultPayload.risk_score ||
    payload.compositeRisk ||
    payload.composite_risk ||
    payload.kpis?.globalRisk ||
    Math.round(postureRisk * 0.55 + reba * 6 + rula * 4);

  const fatigueDrift =
    payload.fatigueDrift ||
    payload.fatigue_drift ||
    payload.kpis?.fatigueDrift ||
    Math.round(globalRisk * 0.62 + postureRisk * 0.38);

  return {
    ...EMPTY_ANALYSIS,
    ...payload,

    events,
    timeline: events,
    operations: payload.operations || events,

    kpis: {
      ...EMPTY_ANALYSIS.kpis,
      ...(payload.kpis || {}),
      durationSec: Math.round(Number(durationSec) || 0),
      detectedEvents: events.length,
      globalRisk: Math.min(100, Math.round(Number(globalRisk) || 0)),
      tmsRisk: Math.min(
        100,
        Math.round(Number(payload.tmsRisk || payload.tms_risk || globalRisk) || 0)
      ),
      postureRisk: Math.min(100, postureRisk),
      fatigueDrift: Math.min(100, Math.round(Number(fatigueDrift) || 0)),
      confidence: Math.min(100, confidence),
      rula,
      reba,
      ocra: Number(payload.ocra || payload.OCRA || payload.kpis?.ocra || 0),
      prescritReelGap: Number(
        payload.prescritReelGap ||
          payload.prescrit_reel_gap ||
          payload.kpis?.prescritReelGap ||
          0
      ),
    },

    segmentRisks: {
      ...EMPTY_ANALYSIS.segmentRisks,
      ...segmentRisks,
    },

    analysis: resultPayload,
    summary: summaryPayload,
    scientificSummary: summaryPayload,
    links: payload.links || resultPayload.links || {},
    captures: payload.captures || resultPayload.captures || [],
    limitations:
      payload.limitations ||
      resultPayload.limitations ||
      summaryPayload.limitations ||
      [],
    poseEngine: payload.pose_engine || resultPayload.pose_engine || null,
    analysisMode:
      payload.analysis_mode ||
      resultPayload.analysis_mode ||
      summaryPayload.analysis_mode ||
      "",
    measurementOrigin:
      payload.measurement_origin ||
      resultPayload.measurement_origin ||
      "",
    dataReliability:
      payload.data_reliability ||
      resultPayload.data_reliability ||
      summaryPayload.data_quality?.data_reliability ||
      "",
    prescritReel:
      payload.prescritReel ||
      payload.prescrit_reel ||
      summaryPayload.prescrit_reel ||
      [],
    recommendations:
      payload.recommendations ||
      payload.actions ||
      summaryPayload.recommendations ||
      resultPayload.recommendations ||
      [],
    reportNotes:
      payload.reportNotes ||
      payload.notes ||
      summaryPayload.notes ||
      resultPayload.limitations ||
      [],
  };
}

function readPersistedVideoState() {
  if (typeof window === "undefined") return EMPTY_ANALYSIS;

  try {
    const raw = window.localStorage.getItem(VIDEO_STATE_STORAGE_KEY);
    if (!raw) return EMPTY_ANALYSIS;
    return normalizeAnalysisPayload(JSON.parse(raw));
  } catch {
    return EMPTY_ANALYSIS;
  }
}

export function TMSVideoProvider({ children }) {
  const [videoState, setVideoState] = useState(readPersistedVideoState);
  const serializedVideoState = JSON.stringify(sanitizeVideoStateForStorage(videoState));

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      window.localStorage.setItem(VIDEO_STATE_STORAGE_KEY, serializedVideoState);
    } catch {
      // ignore persistence failures
    }
  }, [serializedVideoState]);

  useEffect(() => {
    const scientificContext = buildScientificSharedContext(videoState);
    if (!scientificContext.hasData) return;
    writeSharedScientificContextToStorage(scientificContext);
  }, [serializedVideoState]);

  const setVideoFile = useCallback((file) => {
    if (!file) return;

    const url = URL.createObjectURL(file);

    setVideoState((old) => ({
      ...old,
      videoFile: file,
      videoName: file.name,
      videoUrl: url,
      uploadedAt: new Date().toISOString(),
      analysisStatus: "uploaded",
      source: "local-video",
    }));
  }, []);

  const setVideoAnalysis = useCallback((payload) => {
    setVideoState((old) => {
      const normalized = normalizeAnalysisPayload(payload);

      return {
        ...old,
        ...normalized,
        videoFile: old.videoFile,
        videoName: normalized.videoName || old.videoName,
        videoUrl: normalized.videoUrl || old.videoUrl,
        uploadedAt: old.uploadedAt || new Date().toISOString(),
        analysisStatus: "analyzed",
      };
    });
  }, []);

  const resetVideoAnalysis = useCallback(() => {
    setVideoState(EMPTY_ANALYSIS);

    if (typeof window === "undefined") return;

    try {
      window.localStorage.removeItem(VIDEO_STATE_STORAGE_KEY);
    } catch {
      // ignore cleanup failures
    }
  }, []);

  const uploadAndAnalyzeVideo = useCallback(
    async (file, metadata = {}) => {
      if (!file) return null;

      setVideoFile(file);

      const base = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

      setVideoState((old) => ({
        ...old,
        analysisStatus: "uploading",
      }));

      try {
        const form = new FormData();
        form.append("file", file);
        form.append("operator", metadata.operator || "SBM operator");
        form.append("station", metadata.station || "Cockpit TMS complet");
        form.append("scenario", metadata.scenario || "video-shared-analysis");

        const uploadResponse = await fetch(base + "/api/v1/upload", {
          method: "POST",
          body: form,
        });

        if (!uploadResponse.ok) {
          throw new Error("Upload API " + uploadResponse.status);
        }

        const uploadData = await uploadResponse.json();

        setVideoState((old) => ({
          ...old,
          analysisStatus: "analyzing",
        }));

        const videoPath =
          uploadData.video_path ||
          uploadData.path ||
          uploadData.file_path ||
          uploadData.filename ||
          uploadData.url;

        const analysisResponse = await fetch(base + "/api/v1/analysis/run", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            video_path: videoPath,
            operator: metadata.operator || "SBM operator",
            station: metadata.station || "Cockpit TMS complet",
            scenario: metadata.scenario || "video-shared-analysis",
          }),
        });

        if (!analysisResponse.ok) {
          throw new Error("Analysis API " + analysisResponse.status);
        }

        const analysisData = await analysisResponse.json();

        setVideoAnalysis({
          ...analysisData,
          analysisId: analysisData.analysis_id || analysisData.id,
          videoName: file.name,
        });

        return analysisData;
      } catch (error) {
        setVideoState((old) => ({
          ...old,
          analysisStatus: "error",
          error: error.message,
        }));

        return null;
      }
    },
    [setVideoFile, setVideoAnalysis]
  );

  const value = useMemo(
    () => ({
      videoState,
      hasVideo: Boolean(videoState.videoUrl || videoState.videoName),
      hasAnalysis:
        videoState.analysisStatus === "analyzed" &&
        isTrustedPoseMeasurement(videoState),
      setVideoFile,
      setVideoAnalysis,
      resetVideoAnalysis,
      uploadAndAnalyzeVideo,
    }),
    [videoState, setVideoFile, setVideoAnalysis, resetVideoAnalysis, uploadAndAnalyzeVideo]
  );

  return <TMSVideoContext.Provider value={value}>{children}</TMSVideoContext.Provider>;
}

export function useTMSVideo() {
  const ctx = useContext(TMSVideoContext);

  if (!ctx) {
    return {
      videoState: EMPTY_ANALYSIS,
      hasVideo: false,
      hasAnalysis: false,
      setVideoFile: () => {},
      setVideoAnalysis: () => {},
      resetVideoAnalysis: () => {},
      uploadAndAnalyzeVideo: async () => null,
    };
  }

  return ctx;
}
