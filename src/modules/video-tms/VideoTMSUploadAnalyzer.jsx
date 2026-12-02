"use client";



async function safeVideoPlay(videoEl, stream) {
  if (!videoEl) return;

  try {
    videoEl.muted = true;
    videoEl.playsInline = true;
    videoEl.autoplay = true;

    if (stream && videoEl.srcObject !== stream) {
      videoEl.srcObject = stream;
    }

    if (videoEl.readyState < 1) {
      await new Promise((resolve) => {
        const done = () => {
          videoEl.removeEventListener("loadedmetadata", done);
          resolve();
        };
        videoEl.addEventListener("loadedmetadata", done, { once: true });
      });
    }

    const playPromise = safeVideoPlay(videoEl);

    if (playPromise && typeof playPromise.then === "function") {
      await playPromise;
    }
  } catch (err) {
    const msg = String(err?.message || err || "");

    if (
      err?.name === "AbortError" ||
      msg.includes("interrupted by a new load request") ||
      msg.includes("play() request was interrupted")
    ) {
      console.warn("Safe video play: interrupted play() ignored.");
      return;
    }

    console.error("Safe video play failed:", err);
  }
}
/*
  ErgoAI_TMS · VideoTMSUploadAnalyzer SAFE FULL
  Correction build error:
  - JSX final reconstruit avec une seule arborescence valide
  - Aucun double export default
  - Aucun import au milieu du fichier
  - Caméra robuste: fallback 640x480 / 320x240
  - Vidéo locale, webcam, Iriun/DroidCam/OBS Virtual Camera, HLS/IP compatible navigateur
  - MediaPipe PoseLandmarker CPU
  - Overlay squelette + scores segments + exposition temporelle
  - Exports JSON / CSV / Excel HTML / PDF via print
*/

import React, { useMemo, useRef, useState } from "react";
import { FilesetResolver, PoseLandmarker, DrawingUtils } from "@mediapipe/tasks-vision";

const C = {
  bg: "#05070B",
  panel: "rgba(10,16,28,.94)",
  panel2: "rgba(16,25,43,.90)",
  text: "#EEF5FF",
  muted: "#92A4C5",
  line: "rgba(176,205,255,.16)",
  cyan: "#45E7FF",
  blue: "#70A7FF",
  green: "#7CFFB2",
  yellow: "#F5D061",
  orange: "#FF9A62",
  red: "#FF5C7A",
  violet: "#A88BFF",
};

const CONNECTIONS = [
  [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
  [11, 23], [12, 24], [23, 24], [23, 25], [25, 27],
  [24, 26], [26, 28], [15, 17], [16, 18], [27, 31], [28, 32],
];

const SEGMENT_MAP = [
  {
    name: "Nuque / cervicales",
    short: "Nuque",
    points: [11, 12, 0],
    type: "neck",
    basis: "Flexion cervicale approximée par l’alignement épaules-tête.",
  },
  {
    name: "Épaule gauche",
    short: "Ép. G",
    points: [23, 11, 13],
    type: "shoulder",
    basis: "Élévation du bras gauche par rapport au tronc.",
  },
  {
    name: "Épaule droite",
    short: "Ép. D",
    points: [24, 12, 14],
    type: "shoulder",
    basis: "Élévation du bras droit par rapport au tronc.",
  },
  {
    name: "Coude gauche",
    short: "Coude G",
    points: [11, 13, 15],
    type: "elbow",
    basis: "Angle coude gauche, zone fonctionnelle visée proche de 60°–100°.",
  },
  {
    name: "Coude droit",
    short: "Coude D",
    points: [12, 14, 16],
    type: "elbow",
    basis: "Angle coude droit, zone fonctionnelle visée proche de 60°–100°.",
  },
  {
    name: "Poignet gauche",
    short: "Poignet G",
    points: [13, 15, 19],
    type: "wrist",
    basis: "Déviation poignet gauche estimée par avant-bras-main.",
  },
  {
    name: "Poignet droit",
    short: "Poignet D",
    points: [14, 16, 20],
    type: "wrist",
    basis: "Déviation poignet droit estimée par avant-bras-main.",
  },
  {
    name: "Tronc / dos lombaire",
    short: "Tronc",
    points: [11, 23, 25],
    type: "trunk",
    basis: "Inclinaison tronc-hanche-cuisse, indicateur lombaire.",
  },
  {
    name: "Genou gauche",
    short: "Genou G",
    points: [23, 25, 27],
    type: "knee",
    basis: "Flexion genou gauche, risque si accroupissement maintenu.",
  },
  {
    name: "Genou droit",
    short: "Genou D",
    points: [24, 26, 28],
    type: "knee",
    basis: "Flexion genou droit, risque si accroupissement maintenu.",
  },
];

const RISK_LEVELS = [
  { key: "low", min: 0, max: 39, label: "Faible", color: C.green, action: "Surveillance normale." },
  { key: "moderate", min: 40, max: 59, label: "Modéré", color: C.yellow, action: "Amélioration ciblée recommandée." },
  { key: "high", min: 60, max: 79, label: "Élevé", color: C.orange, action: "Plan de prévention prioritaire." },
  { key: "critical", min: 80, max: 100, label: "Critique", color: C.red, action: "Action corrective immédiate." },
];

const METHOD_NOTE =
  "Les scores RULA/REBA ici sont des estimations instrumentées par vision 2D. Ils servent à prioriser les segments et ne remplacent pas une cotation ergonomique complète avec observation terrain, charge, prise, répétitivité réelle, latéralité et contexte opératoire.";

function clamp(n, min = 0, max = 100) {
  const value = Number(n);
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : 0));
}

function average(values) {
  const valid = values.filter((v) => Number.isFinite(v));
  if (!valid.length) return 0;
  return Math.round(valid.reduce((a, b) => a + b, 0) / valid.length);
}

function median(values) {
  const valid = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  if (!valid.length) return 0;
  const mid = Math.floor(valid.length / 2);
  return valid.length % 2 ? valid[mid] : Math.round((valid[mid - 1] + valid[mid]) / 2);
}

function percentile(values, p = 90) {
  const valid = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  if (!valid.length) return 0;
  const index = clamp(Math.ceil((p / 100) * valid.length) - 1, 0, valid.length - 1);
  return valid[index];
}

function riskColor(score) {
  if (score >= 80) return C.red;
  if (score >= 60) return C.orange;
  if (score >= 40) return C.yellow;
  return C.green;
}

function riskLabel(score) {
  if (score >= 80) return "Critique";
  if (score >= 60) return "Élevé";
  if (score >= 40) return "Modéré";
  return "Faible";
}

function riskAction(score) {
  const level = RISK_LEVELS.find((r) => score >= r.min && score <= r.max);
  return level?.action || "Surveillance.";
}

function safeBaseName(name = "rapport_video_tms") {
  return name
    .replace(/\.[^/.]+$/, "")
    .replace(/[^\w\-]+/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 70);
}

function fmtSeconds(seconds = 0) {
  const s = Math.max(0, Math.round(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (m <= 0) return `${r}s`;
  return `${m}m ${String(r).padStart(2, "0")}s`;
}

function angle3Points(a, b, c) {
  if (!a || !b || !c) return null;
  const ab = { x: a.x - b.x, y: a.y - b.y };
  const cb = { x: c.x - b.x, y: c.y - b.y };
  const dot = ab.x * cb.x + ab.y * cb.y;
  const magAB = Math.sqrt(ab.x * ab.x + ab.y * ab.y);
  const magCB = Math.sqrt(cb.x * cb.x + cb.y * cb.y);
  if (!magAB || !magCB) return null;
  const cosine = clamp(dot / (magAB * magCB), -1, 1);
  return Math.round((Math.acos(cosine) * 180) / Math.PI);
}

function distance2d(a, b) {
  if (!a || !b) return 0;
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function scoreFromAngle(type, angle) {
  if (angle == null) return 0;

  if (type === "elbow") {
    if (angle >= 70 && angle <= 120) return 20;
    return clamp(Math.round(Math.abs(angle - 95) * 1.25), 0, 100);
  }

  if (type === "knee") {
    if (angle >= 155) return 15;
    return clamp(Math.round((155 - angle) * 2.05), 0, 100);
  }

  if (type === "shoulder") {
    if (angle <= 35) return 18;
    if (angle <= 65) return 38;
    if (angle <= 100) return 65;
    return 88;
  }

  if (type === "wrist") {
    return clamp(Math.round(Math.abs(angle - 175) * 2.1), 0, 100);
  }

  if (type === "trunk") {
    if (angle >= 170) return 15;
    if (angle >= 150) return 42;
    if (angle >= 120) return 68;
    return 92;
  }

  if (type === "neck") {
    if (angle >= 170) return 15;
    if (angle >= 160) return 42;
    if (angle >= 145) return 67;
    return 88;
  }

  return clamp(Math.round(Math.abs(angle - 160) * 1.4), 0, 100);
}

function rulaSegmentScore(type, angle) {
  if (angle == null) return 1;

  if (type === "neck") {
    if (angle >= 170) return 1;
    if (angle >= 160) return 2;
    if (angle >= 145) return 3;
    return 4;
  }

  if (type === "trunk") {
    if (angle >= 170) return 1;
    if (angle >= 150) return 2;
    if (angle >= 120) return 3;
    return 4;
  }

  if (type === "shoulder") {
    if (angle <= 35) return 1;
    if (angle <= 65) return 2;
    if (angle <= 100) return 3;
    return 4;
  }

  if (type === "elbow") {
    if (angle >= 60 && angle <= 100) return 1;
    if (angle >= 45 && angle <= 120) return 2;
    return 3;
  }

  if (type === "wrist") {
    if (angle >= 165 && angle <= 185) return 1;
    if (angle >= 150 && angle <= 200) return 2;
    return 3;
  }

  if (type === "knee") {
    if (angle >= 160) return 1;
    if (angle >= 130) return 2;
    if (angle >= 100) return 3;
    return 4;
  }

  return 1;
}

function rulaActionLevel(score) {
  if (score <= 2) return "Acceptable si non maintenu";
  if (score <= 4) return "Investigation et amélioration";
  if (score <= 6) return "Modification rapide recommandée";
  return "Modification immédiate";
}

function rebaActionLevel(score) {
  if (score <= 1) return "Négligeable";
  if (score <= 3) return "Faible, changement peut être nécessaire";
  if (score <= 7) return "Moyen, action nécessaire";
  if (score <= 10) return "Élevé, action bientôt nécessaire";
  return "Très élevé, action immédiate";
}

function recommendation(segment, riskSeconds = 0) {
  const s = String(segment || "").toLowerCase();
  const durationNote =
    riskSeconds >= 60
      ? " La posture est maintenue longtemps: intégrer micro-pauses, rotation ou modification de poste."
      : riskSeconds >= 15
      ? " La durée d’exposition devient significative: corriger avant accumulation de fatigue."
      : "";

  if (s.includes("poignet")) return "Maintenir le poignet en position neutre, réduire force de préhension et surveiller répétitivité." + durationNote;
  if (s.includes("coude")) return "Ajuster la hauteur du plan de travail pour garder les coudes proches du tronc." + durationNote;
  if (s.includes("épaule")) return "Réduire l’élévation des bras, rapprocher les pièces et éviter les bras tendus." + durationNote;
  if (s.includes("tronc") || s.includes("dos")) return "Limiter flexion du dos, rapprocher la charge et réduire les torsions." + durationNote;
  if (s.includes("genou")) return "Limiter accroupissement prolongé, ajuster hauteurs et prévoir appuis." + durationNote;
  if (s.includes("nuque")) return "Réduire flexion cervicale, remonter la zone visuelle et éviter le regard prolongé vers le bas." + durationNote;
  return "Prévoir une correction ergonomique ciblée.";
}

function downloadBlob(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function makeInitialStats() {
  const next = {};
  SEGMENT_MAP.forEach((segment) => {
    next[segment.name] = {
      name: segment.name,
      short: segment.short,
      type: segment.type,
      basis: segment.basis,
      angles: [],
      scores: [],
      rula: [],
      detections: 0,
      timeLow: 0,
      timeModerate: 0,
      timeHigh: 0,
      timeCritical: 0,
      timeRisk: 0,
      longestCriticalStreak: 0,
      currentCriticalStreak: 0,
      transitionsToHigh: 0,
      lastWasHigh: false,
    };
  });
  return next;
}

function buildSegmentRows(segmentStats, totalDuration = 0) {
  return Object.values(segmentStats).map((s) => {
    const score = average(s.scores);
    const p90 = percentile(s.scores, 90);
    const angle = average(s.angles);
    const rulaMean = clamp(Math.round(average(s.rula)), 1, 7);
    const exposurePct = totalDuration > 0 ? Math.round((s.timeRisk / totalDuration) * 100) : 0;
    const criticalPct = totalDuration > 0 ? Math.round((s.timeCritical / totalDuration) * 100) : 0;
    const staticPenalty = s.longestCriticalStreak >= 60 ? 15 : s.longestCriticalStreak >= 15 ? 8 : 0;
    const repeatedPenalty = s.transitionsToHigh >= 12 ? 10 : s.transitionsToHigh >= 6 ? 5 : 0;
    const integratedScore = clamp(Math.round(score * 0.65 + p90 * 0.2 + exposurePct * 0.15 + staticPenalty + repeatedPenalty), 0, 100);

    return {
      segment: s.name,
      short: s.short,
      type: s.type,
      basis: s.basis,
      angle,
      medianAngle: median(s.angles),
      score,
      p90Score: p90,
      integratedScore,
      level: riskLabel(integratedScore),
      detections: s.detections,
      rulaScore: rulaMean,
      rulaAction: rulaActionLevel(rulaMean),
      timeLow: Math.round(s.timeLow),
      timeModerate: Math.round(s.timeModerate),
      timeHigh: Math.round(s.timeHigh),
      timeCritical: Math.round(s.timeCritical),
      timeRisk: Math.round(s.timeRisk),
      exposurePct,
      criticalPct,
      longestCriticalStreak: Math.round(s.longestCriticalStreak),
      transitionsToHigh: s.transitionsToHigh,
      recommendation: recommendation(s.name, s.timeRisk),
    };
  });
}

function buildReport({ frameCount, segmentStats, fileName, sourceMode, startedAt, finishedAt, fpsEstimate, velocityStats }) {
  const totalDuration = startedAt && finishedAt ? Math.max(0, (finishedAt - startedAt) / 1000) : frameCount / 10;
  const segments = buildSegmentRows(segmentStats, totalDuration).sort((a, b) => b.integratedScore - a.integratedScore);
  const globalScore = average(segments.map((s) => s.integratedScore));
  const worst = segments[0];

  const upperLimb = segments.filter((s) =>
    s.segment.includes("Épaule") ||
    s.segment.includes("Coude") ||
    s.segment.includes("Poignet") ||
    s.segment.includes("Nuque") ||
    s.segment.includes("Tronc")
  );

  const estimatedRula = clamp(
    Math.round(average(upperLimb.map((s) => s.rulaScore)) + (globalScore >= 60 ? 1 : 0) + (globalScore >= 80 ? 1 : 0)),
    1,
    7
  );

  const estimatedReba = clamp(Math.round(globalScore / 8.4 + 1 + (worst?.exposurePct >= 50 ? 1 : 0)), 1, 15);
  const ocraProxy = Number(clamp(1 + globalScore / 18 + average(segments.map((s) => s.transitionsToHigh)) / 18, 1, 12).toFixed(2));
  const nioshProxy = Number(clamp(0.5 + globalScore / 35, 0.4, 5).toFixed(2));

  return {
    generatedAt: new Date().toISOString(),
    sourceMode,
    fileName: fileName || sourceMode,
    frameCount,
    durationSeconds: Math.round(totalDuration),
    fpsEstimate,
    globalScore,
    globalLevel: riskLabel(globalScore),
    confidence: clamp(65 + Math.round(frameCount / 20), 65, 96),
    worstSegment: worst?.segment || "Non détecté",
    methods: {
      RULA_proxy: estimatedRula,
      RULA_action: rulaActionLevel(estimatedRula),
      REBA_proxy: estimatedReba,
      REBA_action: rebaActionLevel(estimatedReba),
      OCRA_proxy: ocraProxy,
      NIOSH_LI_proxy: nioshProxy,
    },
    velocity: velocityStats,
    decision:
      globalScore >= 80
        ? "Action corrective immédiate: posture critique, exposition temporelle ou segment prioritaire élevé."
        : globalScore >= 60
        ? "Plan de prévention prioritaire: réduire durée d’exposition, amplitudes articulaires et répétitivité."
        : globalScore >= 40
        ? "Surveillance ergonomique: améliorer les segments dominants et suivre l’évolution."
        : "Risque faible: maintenir la surveillance et documenter les conditions de travail.",
    scaleExplanation:
      "Échelle intégrée 0–100 = 65% score angulaire moyen + 20% pic P90 + 15% temps d’exposition, avec pénalités si posture critique prolongée ou transitions fréquentes vers risque élevé.",
    methodNote: METHOD_NOTE,
    segments,
  };
}

function Card({ title, subtitle, children, right }) {
  return (
    <section
      style={{
        border: `1px solid ${C.line}`,
        borderRadius: 24,
        padding: 18,
        background: "linear-gradient(145deg, rgba(13,22,38,.94), rgba(7,11,20,.90))",
        boxShadow: "0 24px 80px rgba(0,0,0,.35)",
        minWidth: 0,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 18, letterSpacing: -0.2 }}>{title}</h2>
          {subtitle ? <p style={{ margin: "6px 0 16px", color: C.muted, lineHeight: 1.5 }}>{subtitle}</p> : null}
        </div>
        {right}
      </div>
      {children}
    </section>
  );
}

function Button({ children, onClick, disabled, active, danger }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        border: `1px solid ${danger ? "rgba(255,92,122,.45)" : active ? "rgba(124,255,178,.45)" : C.line}`,
        borderRadius: 14,
        padding: "11px 14px",
        color: disabled ? "rgba(255,255,255,.35)" : C.text,
        background: disabled
          ? "rgba(255,255,255,.05)"
          : danger
          ? "linear-gradient(135deg, rgba(255,92,122,.26), rgba(255,154,98,.16))"
          : active
          ? "linear-gradient(135deg, rgba(124,255,178,.38), rgba(69,231,255,.20))"
          : "linear-gradient(135deg, rgba(69,231,255,.20), rgba(168,139,255,.18))",
        fontWeight: 900,
        cursor: disabled ? "not-allowed" : "pointer",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </button>
  );
}

function MetricBox({ label, value, tone = C.cyan, sub }) {
  return (
    <div
      style={{
        border: `1px solid ${C.line}`,
        borderRadius: 18,
        padding: 14,
        background: "rgba(255,255,255,.035)",
        minWidth: 0,
      }}
    >
      <div
        style={{
          color: C.muted,
          fontSize: 11,
          textTransform: "uppercase",
          letterSpacing: 0.8,
          fontWeight: 900,
        }}
      >
        {label}
      </div>
      <div style={{ color: tone, fontSize: 26, fontWeight: 950, marginTop: 4 }}>{value}</div>
      {sub ? <div style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>{sub}</div> : null}
    </div>
  );
}

function Bar({ value, color, height = 8 }) {
  const v = clamp(value, 0, 100);
  return (
    <div style={{ height, borderRadius: 999, background: "rgba(255,255,255,.08)", overflow: "hidden" }}>
      <div
        style={{
          width: `${v}%`,
          height: "100%",
          borderRadius: 999,
          background: color || riskColor(v),
          boxShadow: `0 0 24px ${color || riskColor(v)}`,
        }}
      />
    </div>
  );
}

function SegmentTable({ rows }) {
  if (!rows?.length) {
    return <p style={{ color: C.muted, margin: 0 }}>Aucune détection encore. Lance la vidéo puis l’analyse MediaPipe.</p>;
  }

  return (
    <div style={{ display: "grid", gap: 10 }}>
      {rows.slice(0, 10).map((s) => (
        <div
          key={s.segment}
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(130px, 1.2fr) 80px 80px 90px 1fr",
            gap: 10,
            alignItems: "center",
            padding: "10px 12px",
            border: `1px solid ${C.line}`,
            borderRadius: 16,
            background: "rgba(255,255,255,.035)",
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 900, overflow: "hidden", textOverflow: "ellipsis" }}>{s.short || s.segment}</div>
            <div style={{ color: C.muted, fontSize: 11 }}>{s.angle ?? "--"}° moyen</div>
          </div>
          <div style={{ color: riskColor(s.integratedScore), fontWeight: 950 }}>{s.integratedScore}/100</div>
          <div style={{ color: C.muted, fontSize: 12 }}>RULA {s.rulaScore}</div>
          <div style={{ color: C.muted, fontSize: 12 }}>{fmtSeconds(s.timeRisk)}</div>
          <Bar value={s.integratedScore} color={riskColor(s.integratedScore)} />
        </div>
      ))}
    </div>
  );
}

function roundRect(ctx, x, y, w, h, r, fill, stroke) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
  if (fill) ctx.fill();
  if (stroke) ctx.stroke();
}

export default function VideoTMSUploadAnalyzer() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const inputRef = useRef(null);

  const landmarkerRef = useRef(null);
  const loopRef = useRef(null);
  const processingRef = useRef(false);
  const segmentStatsRef = useRef(makeInitialStats());
  const frameCountRef = useRef(0);
  const lastVideoTimeRef = useRef(-1);
  const lastFrameWallTimeRef = useRef(0);
  const startedAtRef = useRef(null);
  const finishedAtRef = useRef(null);
  const prevLandmarksRef = useRef(null);
  const velocityRef = useRef({ wristLeft: [], wristRight: [], head: [] });

  const [file, setFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [sourceMode, setSourceMode] = useState("file");
  const [videoDevices, setVideoDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  const [cameraStream, setCameraStream] = useState(null);
  const [ipCameraUrl, setIpCameraUrl] = useState("");

  const [isRunning, setIsRunning] = useState(false);
  const [isModelReady, setIsModelReady] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState("Aucune source active");
  const [liveSegments, setLiveSegments] = useState([]);
  const [lastGlobalScore, setLastGlobalScore] = useState(0);
  const [report, setReport] = useState(null);
  const [showScale, setShowScale] = useState(true);

  const baseName = useMemo(() => safeBaseName(file?.name || `rapport_${sourceMode}_tms`), [file, sourceMode]);
  const hasSource = Boolean(videoUrl || cameraStream);

  const liveRows = useMemo(() => {
    const now = Date.now();
    const total = startedAtRef.current && now > startedAtRef.current ? (now - startedAtRef.current) / 1000 : 0;
    return buildSegmentRows(segmentStatsRef.current, total).sort((a, b) => b.integratedScore - a.integratedScore);
  }, [liveSegments, lastGlobalScore]);

  const worstLive = liveRows[0];
  const criticalCount = liveRows.filter((s) => s.integratedScore >= 80).length;
  const highCount = liveRows.filter((s) => s.integratedScore >= 60).length;

  function resetStats() {
    segmentStatsRef.current = makeInitialStats();
    frameCountRef.current = 0;
    lastVideoTimeRef.current = -1;
    lastFrameWallTimeRef.current = 0;
    startedAtRef.current = null;
    finishedAtRef.current = null;
    prevLandmarksRef.current = null;
    velocityRef.current = { wristLeft: [], wristRight: [], head: [] };
    setLiveSegments([]);
    setLastGlobalScore(0);
    setReport(null);

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function stopLoop() {
    if (loopRef.current) {
      clearTimeout(loopRef.current);
      cancelAnimationFrame(loopRef.current);
    }
    loopRef.current = null;
    processingRef.current = false;
  }

  function stopCameraStream() {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
    }
    setCameraStream(null);
  }

  function clearVideoObject() {
    const video = videoRef.current;
    if (!video) return;
    try {
      video.pause();
      video.srcObject = null;
      video.removeAttribute("src");
      // video.load(); // disabled: prevents play() interrupted by new load request
    } catch {}
  }

  async function waitForVideoFrame(video, timeoutMs = 7000) {
    if (!video) throw new Error("Élément vidéo introuvable.");

    const start = performance.now();

    while (performance.now() - start < timeoutMs) {
      if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
        return {
          width: video.videoWidth,
          height: video.videoHeight,
          readyState: video.readyState,
        };
      }
      await new Promise((resolve) => setTimeout(resolve, 120));
    }

    throw new Error(
      `Caméra connectée mais aucune image exploitable: videoWidth=${video.videoWidth}, videoHeight=${video.videoHeight}, readyState=${video.readyState}`
    );
  }

  function onPickFile(e) {
    const picked = e.target.files?.[0];
    if (!picked) return;

    stopLoop();
    stopCameraStream();
    resetStats();
    clearVideoObject();

    if (videoUrl && videoUrl.startsWith("blob:")) {
      URL.revokeObjectURL(videoUrl);
    }

    const objectUrl = URL.createObjectURL(picked);
    setFile(picked);
    setVideoUrl(objectUrl);
    setSourceMode("file");

    const video = videoRef.current;
    if (video) {
      video.srcObject = null;
      video.src = objectUrl;
      // video.load(); // disabled: prevents play() interrupted by new load request
    }

    setConnectionStatus("Vidéo locale chargée. Lance l’analyse pour détecter le squelette.");
  }

  function explainCameraError(error) {
    const name = error?.name || "";
    const msg = error?.message || "";

    if (name === "NotAllowedError" || name === "PermissionDeniedError") {
      return "Permission caméra refusée. Autorise la caméra dans Chrome et Paramètres Windows > Confidentialité > Caméra.";
    }
    if (name === "NotFoundError" || name === "DevicesNotFoundError") {
      return "Aucune caméra trouvée. Branche la webcam ou lance Iriun/DroidCam avant de rafraîchir.";
    }
    if (name === "NotReadableError" || name === "TrackStartError") {
      return "Caméra occupée par une autre application. Ferme Camera Windows, OBS, Zoom, Iriun/DroidCam Client puis réessaie.";
    }
    if (name === "OverconstrainedError" || name === "ConstraintNotSatisfiedError") {
      return "Contraintes vidéo trop strictes. Nouvelle tentative en mode compatibilité.";
    }
    if (name === "SecurityError") {
      return "Accès caméra bloqué: utilise http://localhost:3000 ou HTTPS.";
    }
    return `Erreur caméra: ${name || "inconnue"} ${msg ? "· " + msg : ""}`;
  }

  async function getCameraDevicesWithPermission() {
    if (!navigator.mediaDevices?.getUserMedia || !navigator.mediaDevices?.enumerateDevices) {
      throw new Error("navigator.mediaDevices non disponible. Utilise Chrome/Edge sur localhost ou HTTPS.");
    }

    let tempStream = null;
    try {
      tempStream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24 } },
        audio: false,
      });
    } finally {
      if (tempStream) tempStream.getTracks().forEach((track) => track.stop());
    }

    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.filter((d) => d.kind === "videoinput");
  }

  async function getStreamWithFallback(deviceId) {
    const tries = [];

    if (deviceId) {
      tries.push({
        video: { deviceId: { exact: deviceId }, width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24, max: 24 } },
        audio: false,
      });

      tries.push({
        video: { deviceId: { exact: deviceId }, width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 15, max: 15 } },
        audio: false,
      });
    }

    tries.push({
      video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24, max: 24 } },
      audio: false,
    });

    tries.push({
      video: { width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 15, max: 15 } },
      audio: false,
    });

    tries.push({ video: true, audio: false });

    let lastError = null;

    for (const constraints of tries) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        const track = stream.getVideoTracks()[0];
        console.log("Camera stream OK:", { label: track?.label, settings: track?.getSettings?.(), constraints });
        return stream;
      } catch (error) {
        console.warn("Camera try failed:", constraints, error);
        lastError = error;
      }
    }

    throw lastError || new Error("Impossible d’ouvrir la caméra.");
  }

  async function attachStreamToVideo(stream) {
    const video = videoRef.current;
    if (!video) throw new Error("Élément videoRef introuvable.");

    try {
      video.pause();
    } catch {}

    video.srcObject = null;
    video.removeAttribute("src");
    // video.load(); // disabled: prevents play() interrupted by new load request

    video.muted = true;
    video.playsInline = true;
    video.autoplay = true;
    video.controls = true;

    video.style.display = "block";
    video.style.visibility = "visible";
    video.style.opacity = "1";
    video.style.background = "#000";
    video.style.width = "100%";
    video.style.height = "100%";
    video.style.objectFit = "contain";
    video.style.position = "relative";
    video.style.zIndex = "2";

    video.srcObject = stream;

    await new Promise((resolve) => setTimeout(resolve, 250));

    try {
      await safeVideoPlay(video);
    } catch {
      await new Promise((resolve) => {
        const onCanPlay = async () => {
          video.removeEventListener("canplay", onCanPlay);
          try {
            await safeVideoPlay(video);
          } catch {}
          resolve();
        };
        video.addEventListener("canplay", onCanPlay, { once: true });
        setTimeout(resolve, 1800);
      });
    }

    return await waitForVideoFrame(video, 7000);
  }

  async function loadVideoDevices() {
    try {
      setConnectionStatus("Demande permission caméra + détection des périphériques...");
      const cameras = await getCameraDevicesWithPermission();
      setVideoDevices(cameras);

      if (cameras.length && !selectedDeviceId) {
        setSelectedDeviceId(cameras[0].deviceId);
      }

      const labels = cameras.map((c, i) => c.label || `Caméra ${i + 1}`).join(" · ");
      setConnectionStatus(cameras.length ? `${cameras.length} caméra(s) détectée(s): ${labels}` : "Aucune caméra détectée.");
    } catch (error) {
      console.error(error);
      setVideoDevices([]);
      setConnectionStatus(explainCameraError(error));
    }
  }

  async function startSelectedCamera(deviceId = selectedDeviceId) {
    try {
      stopLoop();
      stopCameraStream();
      resetStats();
      clearVideoObject();

      setConnectionStatus("Ouverture caméra en mode compatibilité basse résolution...");
      const stream = await getStreamWithFallback(deviceId);

      setCameraStream(stream);
      setFile(null);
      setVideoUrl("");
      setSourceMode("camera");

      const frameInfo = await attachStreamToVideo(stream);
      const track = stream.getVideoTracks()[0];
      const settings = track?.getSettings?.() || {};

      setConnectionStatus(
        `Caméra visible OK: ${track?.label || "source vidéo"} · ${frameInfo.width}x${frameInfo.height} · ${settings.frameRate || "?"} fps · readyState=${frameInfo.readyState}`
      );
    } catch (error) {
      console.error(error);
      setCameraStream(null);
      setConnectionStatus(
        explainCameraError(error) +
          " Si l’écran reste noir: ferme Camera Windows/OBS/Zoom/Iriun, relance Iriun sur téléphone + PC, puis teste en 640x480."
      );
    }
  }

  async function startVirtualCamera() {
    try {
      stopLoop();
      stopCameraStream();
      resetStats();
      clearVideoObject();

      setConnectionStatus("Recherche Iriun / DroidCam / OBS Virtual Camera...");
      const cameras = await getCameraDevicesWithPermission();
      setVideoDevices(cameras);

      const target = cameras.find((device) => {
        const label = (device.label || "").toLowerCase();
        return label.includes("iriun") || label.includes("droidcam") || label.includes("droid") || label.includes("obs") || label.includes("virtual") || label.includes("vcam") || label.includes("webcam");
      });

      if (!target) {
        const labels = cameras.map((c, i) => c.label || `Caméra ${i + 1}`).join(" · ");
        setConnectionStatus(`Aucune caméra virtuelle trouvée. Caméras visibles: ${labels || "aucune"}.`);
        return;
      }

      setSelectedDeviceId(target.deviceId);
      setSourceMode("camera");
      setConnectionStatus(`Caméra virtuelle détectée: ${target.label}`);
      await startSelectedCamera(target.deviceId);
    } catch (error) {
      console.error(error);
      setConnectionStatus(explainCameraError(error));
    }
  }

  async function forceOpenCameraVisible() {
    try {
      stopLoop();
      stopCameraStream();
      resetStats();
      clearVideoObject();

      setSourceMode("camera");
      setConnectionStatus("Test caméra forcé en basse résolution...");

      if (!navigator.mediaDevices?.getUserMedia) {
        setConnectionStatus("navigator.mediaDevices indisponible. Utilise Chrome/Edge sur http://localhost:3000.");
        return;
      }

      const stream = await getStreamWithFallback(selectedDeviceId);

      setCameraStream(stream);
      setFile(null);
      setVideoUrl("");

      const frameInfo = await attachStreamToVideo(stream);
      const track = stream.getVideoTracks()[0];
      const settings = track?.getSettings?.() || {};

      setConnectionStatus(`Caméra visible OK: ${track?.label || "caméra"} · ${frameInfo.width}x${frameInfo.height} · ${settings.frameRate || "?"} fps`);
    } catch (error) {
      console.error(error);
      setConnectionStatus(`Erreur caméra forcée: ${error?.name || "inconnue"} · ${error?.message || ""}`);
    }
  }

  function looksLikeRtsp(url) {
    return /^rtsp:\/\//i.test(url);
  }

  function looksLikeHls(url) {
    return /\.m3u8($|\?)/i.test(url);
  }

  function looksLikeMjpeg(url) {
    return /\/video($|\?)|mjpeg|mjpg/i.test(url);
  }

  async function attachIpVideoUrl(url) {
    const video = videoRef.current;
    if (!video) return;

    if (looksLikeRtsp(url)) {
      throw new Error("RTSP non lisible directement par Chrome. Convertis avec FFmpeg vers HLS/WebRTC.");
    }

    if (looksLikeMjpeg(url)) {
      throw new Error("Flux MJPEG détecté. <video> ne peut pas l’analyser correctement. Utilise une caméra virtuelle ou convertis vers HLS/WebRTC.");
    }

    video.pause();
    video.srcObject = null;
    video.crossOrigin = "anonymous";
    video.muted = true;
    video.playsInline = true;
    video.autoplay = true;
    video.controls = true;
    video.src = url;

    await safeVideoPlay(video);
    await waitForVideoFrame(video, 8000);
  }

  async function connectIpCamera() {
    try {
      stopLoop();
      stopCameraStream();
      resetStats();
      clearVideoObject();

      const url = ipCameraUrl.trim();
      if (!url) {
        setConnectionStatus("Ajoute une URL IP lisible: MP4/WebM/HLS .m3u8. RTSP et MJPEG nécessitent conversion.");
        return;
      }

      setSourceMode("ip");
      setVideoUrl(url);
      setFile(null);
      setConnectionStatus("Test du flux IP dans le navigateur...");

      await attachIpVideoUrl(url);

      setConnectionStatus("Flux IP actif. Tu peux lancer l’analyse si l’image est visible.");
    } catch (error) {
      console.error(error);
      setConnectionStatus(error?.message || "Impossible de charger la caméra IP.");
    }
  }

  async function initLandmarker() {
    if (landmarkerRef.current) {
      setIsModelReady(true);
      return landmarkerRef.current;
    }

    setConnectionStatus("Chargement du modèle MediaPipe PoseLandmarker en CPU...");

    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
    );

    const landmarker = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task",
        delegate: "CPU",
      },
      runningMode: "VIDEO",
      numPoses: 1,
      minPoseDetectionConfidence: 0.55,
      minPosePresenceConfidence: 0.55,
      minTrackingConfidence: 0.55,
    });

    landmarkerRef.current = landmarker;
    setIsModelReady(true);
    setConnectionStatus("Modèle MediaPipe CPU prêt. Aucun WebGL requis.");
    return landmarker;
  }

  function drawManualConnectors(ctx, landmarks, width, height, score = 0) {
    ctx.lineWidth = 4;
    ctx.strokeStyle = riskColor(score);

    CONNECTIONS.forEach(([a, b]) => {
      const p1 = landmarks[a];
      const p2 = landmarks[b];
      if (!p1 || !p2) return;
      ctx.beginPath();
      ctx.moveTo(p1.x * width, p1.y * height);
      ctx.lineTo(p2.x * width, p2.y * height);
      ctx.stroke();
    });

    landmarks.forEach((p) => {
      ctx.beginPath();
      ctx.fillStyle = C.green;
      ctx.arc(p.x * width, p.y * height, 4, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function updateVelocity(landmarks, deltaSeconds) {
    if (!prevLandmarksRef.current || !deltaSeconds) {
      prevLandmarksRef.current = landmarks;
      return { wristLeft: 0, wristRight: 0, head: 0 };
    }

    const prev = prevLandmarksRef.current;
    const wristLeft = distance2d(prev[15], landmarks[15]) / deltaSeconds;
    const wristRight = distance2d(prev[16], landmarks[16]) / deltaSeconds;
    const head = distance2d(prev[0], landmarks[0]) / deltaSeconds;

    velocityRef.current.wristLeft.push(wristLeft);
    velocityRef.current.wristRight.push(wristRight);
    velocityRef.current.head.push(head);

    if (velocityRef.current.wristLeft.length > 1000) {
      velocityRef.current.wristLeft.shift();
      velocityRef.current.wristRight.shift();
      velocityRef.current.head.shift();
    }

    prevLandmarksRef.current = landmarks;
    return { wristLeft, wristRight, head };
  }

  function drawSegmentGlow(ctx, landmarks, segments, width, height) {
    segments.forEach((segment) => {
      if (segment.score < 60) return;
      const joint = landmarks[segment.points[1]];
      if (!joint) return;

      const x = joint.x * width;
      const y = joint.y * height;
      const radius = segment.score >= 80 ? 24 : 16;

      ctx.save();
      ctx.shadowBlur = 22;
      ctx.shadowColor = riskColor(segment.score);
      ctx.fillStyle = segment.score >= 80 ? "rgba(255,92,122,.32)" : "rgba(255,154,98,.25)";
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const stat = segmentStatsRef.current[segment.name];
      if (stat?.timeRisk >= 3) {
        ctx.save();
        ctx.fillStyle = "rgba(5,7,11,.82)";
        ctx.strokeStyle = "rgba(255,255,255,.16)";
        ctx.lineWidth = 1;
        roundRect(ctx, x + 10, y - 28, 130, 28, 10, true, true);
        ctx.fillStyle = riskColor(segment.score);
        ctx.font = "bold 12px Inter, Arial";
        ctx.fillText(`${segment.short}: ${fmtSeconds(stat.timeRisk)}`, x + 20, y - 10);
        ctx.restore();
      }
    });
  }

  function drawHUD(ctx, width, height, globalScore, segments, velocity) {
    const panelW = Math.min(520, width - 20);

    ctx.save();
    ctx.fillStyle = "rgba(5,7,11,.78)";
    ctx.strokeStyle = "rgba(176,205,255,.22)";
    ctx.lineWidth = 1;
    roundRect(ctx, 10, 10, panelW, 300, 18, true, true);

    ctx.fillStyle = "#EEF5FF";
    ctx.font = "bold 19px Inter, Arial";
    ctx.fillText(`Score TMS intégré : ${globalScore}/100`, 24, 42);

    ctx.fillStyle = riskColor(globalScore);
    ctx.font = "bold 13px Inter, Arial";
    ctx.fillText(`${riskLabel(globalScore)} · ${riskAction(globalScore)}`, 24, 64);

    const barX = 24;
    const barY = 78;
    const barW = panelW - 48;

    ctx.fillStyle = "rgba(255,255,255,.10)";
    roundRect(ctx, barX, barY, barW, 10, 99, true, false);

    const grad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    grad.addColorStop(0, C.green);
    grad.addColorStop(0.45, C.yellow);
    grad.addColorStop(0.7, C.orange);
    grad.addColorStop(1, C.red);

    ctx.fillStyle = grad;
    roundRect(ctx, barX, barY, (globalScore / 100) * barW, 10, 99, true, false);

    segments.slice(0, 7).forEach((segment, index) => {
      const y = 116 + index * 25;
      ctx.fillStyle = riskColor(segment.score);
      ctx.font = "bold 13px Inter, Arial";
      ctx.fillText(`${segment.short}: ${segment.angle ?? "--"}° · ${segment.score}/100 · RULA ${segment.rulaScore}`, 24, y);
    });

    ctx.fillStyle = C.muted;
    ctx.font = "12px Inter, Arial";
    ctx.fillText(`Vitesse poignets relative: G ${velocity.wristLeft.toFixed(3)} · D ${velocity.wristRight.toFixed(3)}`, 24, 294);

    if (globalScore >= 80) {
      ctx.strokeStyle = "rgba(255,92,122,.76)";
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, width - 8, height - 8);
      ctx.fillStyle = "rgba(255,92,122,.92)";
      ctx.font = "bold 18px Inter, Arial";
      ctx.fillText("ALERTE · POSTURE CRITIQUE", 24, height - 26);
    }

    ctx.restore();
  }

  function updateSegmentStats(segments, deltaSeconds) {
    segments.forEach((segment) => {
      const stat = segmentStatsRef.current[segment.name];
      if (!stat || segment.angle == null) return;

      stat.angles.push(segment.angle);
      stat.scores.push(segment.score);
      stat.rula.push(segment.rulaScore);
      stat.detections += 1;

      if (segment.score >= 80) {
        stat.timeCritical += deltaSeconds;
        stat.timeRisk += deltaSeconds;
        stat.currentCriticalStreak += deltaSeconds;
      } else {
        stat.currentCriticalStreak = 0;
      }

      if (segment.score >= 60 && segment.score < 80) {
        stat.timeHigh += deltaSeconds;
        stat.timeRisk += deltaSeconds;
      } else if (segment.score >= 40 && segment.score < 60) {
        stat.timeModerate += deltaSeconds;
      } else if (segment.score < 40) {
        stat.timeLow += deltaSeconds;
      }

      if (stat.currentCriticalStreak > stat.longestCriticalStreak) {
        stat.longestCriticalStreak = stat.currentCriticalStreak;
      }

      const isHighNow = segment.score >= 60;
      if (isHighNow && !stat.lastWasHigh) stat.transitionsToHigh += 1;
      stat.lastWasHigh = isHighNow;

      if (stat.scores.length > 1800) {
        stat.angles.shift();
        stat.scores.shift();
        stat.rula.shift();
      }
    });
  }

  function drawResults(video, results) {
    const canvas = canvasRef.current;
    if (!canvas || !video) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    const sourceWidth = video.videoWidth || 640;
    const sourceHeight = video.videoHeight || 480;
    const maxWidth = 920;
    const scale = Math.min(1, maxWidth / sourceWidth);
    const width = Math.max(320, Math.round(sourceWidth * scale));
    const height = Math.max(240, Math.round(sourceHeight * scale));

    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);

    try {
      ctx.drawImage(video, 0, 0, width, height);
    } catch {
      return;
    }

    const landmarks = results?.landmarks?.[0];

    if (!landmarks) {
      ctx.fillStyle = "rgba(5,7,11,.76)";
      roundRect(ctx, 14, 14, 430, 58, 14, true, false);
      ctx.fillStyle = C.yellow;
      ctx.font = "bold 15px Inter, Arial";
      ctx.fillText("Aucun corps détecté dans cette frame", 28, 48);
      return;
    }

    const now = performance.now();
    const deltaSeconds = lastFrameWallTimeRef.current > 0 ? clamp((now - lastFrameWallTimeRef.current) / 1000, 0.03, 0.35) : 0.1;
    lastFrameWallTimeRef.current = now;

    const rawSegments = SEGMENT_MAP.map((segment) => {
      const [aIndex, bIndex, cIndex] = segment.points;
      const angle = angle3Points(landmarks[aIndex], landmarks[bIndex], landmarks[cIndex]);
      const score = scoreFromAngle(segment.type, angle);
      const rulaScore = rulaSegmentScore(segment.type, angle);
      return { ...segment, angle, score, rulaScore, level: riskLabel(score) };
    });

    updateSegmentStats(rawSegments, deltaSeconds);
    const velocity = updateVelocity(landmarks, deltaSeconds);

    frameCountRef.current += 1;

    const currentRows = buildSegmentRows(segmentStatsRef.current, startedAtRef.current ? (Date.now() - startedAtRef.current) / 1000 : 0);

    const globalScore = average(currentRows.map((s) => s.integratedScore));
    setLastGlobalScore(globalScore);
    setLiveSegments([...currentRows].sort((a, b) => b.integratedScore - a.integratedScore));

    try {
      const drawingUtils = new DrawingUtils(ctx);
      if (PoseLandmarker.POSE_CONNECTIONS) {
        drawingUtils.drawConnectors(landmarks, PoseLandmarker.POSE_CONNECTIONS, {
          color: riskColor(globalScore),
          lineWidth: 4,
        });
        drawingUtils.drawLandmarks(landmarks, {
          color: C.green,
          lineWidth: 2,
          radius: 3,
        });
      } else {
        drawManualConnectors(ctx, landmarks, width, height, globalScore);
      }
    } catch {
      drawManualConnectors(ctx, landmarks, width, height, globalScore);
    }

    drawSegmentGlow(ctx, landmarks, rawSegments, width, height);
    drawHUD(ctx, width, height, globalScore, rawSegments, velocity);
  }

  async function processFrame() {
    const video = videoRef.current;
    const landmarker = landmarkerRef.current;

    if (!video || !landmarker || video.paused || video.ended) {
      setIsRunning(false);
      processingRef.current = false;
      return;
    }

    if (processingRef.current) {
      loopRef.current = setTimeout(processFrame, 70);
      return;
    }

    if (video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
      loopRef.current = setTimeout(processFrame, 120);
      return;
    }

    const currentTime = video.currentTime;
    if (sourceMode !== "camera" && currentTime === lastVideoTimeRef.current) {
      loopRef.current = setTimeout(processFrame, 90);
      return;
    }

    lastVideoTimeRef.current = currentTime;
    processingRef.current = true;

    try {
      const results = landmarker.detectForVideo(video, performance.now());
      drawResults(video, results);
    } catch (error) {
      console.warn("MediaPipe frame skipped:", error);
      setConnectionStatus("Frame ignorée: flux instable ou vidéo non prête.");
    } finally {
      processingRef.current = false;
    }

    loopRef.current = setTimeout(processFrame, 85);
  }

  async function startMediaPipeAnalysis() {
    const video = videoRef.current;

    if (!video || !hasSource) {
      setConnectionStatus("Aucune source vidéo active.");
      return;
    }

    try {
      await initLandmarker();

      if (sourceMode === "file") {
        video.currentTime = 0;
      }

      await safeVideoPlay(video);

      let guard = 0;
      while ((video.readyState < 2 || !video.videoWidth || !video.videoHeight) && guard < 30) {
        await new Promise((resolve) => setTimeout(resolve, 100));
        guard += 1;
      }

      if (video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
        setConnectionStatus("Vidéo non prête. Recharge la source puis relance.");
        return;
      }

      resetStats();
      startedAtRef.current = Date.now();
      finishedAtRef.current = null;
      setIsRunning(true);
      setConnectionStatus("Analyse TMS scientifique en cours: angles + exposition temporelle + RULA/REBA proxy.");
      loopRef.current = setTimeout(processFrame, 120);
    } catch (error) {
      console.error(error);
      setConnectionStatus("Erreur MediaPipe CPU. Vérifie Internet pour charger le modèle.");
      setIsRunning(false);
    }
  }

  function getVelocityStats() {
    return {
      wristLeftMean: Number((average(velocityRef.current.wristLeft) || 0).toFixed(3)),
      wristRightMean: Number((average(velocityRef.current.wristRight) || 0).toFixed(3)),
      headMean: Number((average(velocityRef.current.head) || 0).toFixed(3)),
      wristLeftP90: Number((percentile(velocityRef.current.wristLeft, 90) || 0).toFixed(3)),
      wristRightP90: Number((percentile(velocityRef.current.wristRight, 90) || 0).toFixed(3)),
    };
  }

  function makeReport() {
    finishedAtRef.current = Date.now();
    const duration = startedAtRef.current && finishedAtRef.current ? (finishedAtRef.current - startedAtRef.current) / 1000 : 0;
    const fpsEstimate = duration > 0 ? Number((frameCountRef.current / duration).toFixed(1)) : 0;

    return buildReport({
      frameCount: frameCountRef.current,
      segmentStats: segmentStatsRef.current,
      fileName: file?.name,
      sourceMode,
      startedAt: startedAtRef.current,
      finishedAt: finishedAtRef.current,
      fpsEstimate,
      velocityStats: getVelocityStats(),
    });
  }

  function stopAnalysis() {
    stopLoop();
    if (sourceMode === "file" || sourceMode === "ip") videoRef.current?.pause();
    setIsRunning(false);
    const finalReport = makeReport();
    setReport(finalReport);
    setConnectionStatus("Analyse arrêtée. Rapport scientifique généré.");
  }

  function generateReportNow() {
    const finalReport = makeReport();
    setReport(finalReport);
    setConnectionStatus("Rapport généré à partir des mesures actuelles.");
  }

  function exportJSON() {
    const data = report || makeReport();
    downloadBlob(JSON.stringify(data, null, 2), `${baseName}_tms_scientific.json`, "application/json;charset=utf-8");
  }

  function exportCSV() {
    const data = report || makeReport();
    const header = [
      "Segment",
      "Angle moyen",
      "Score intégré",
      "Niveau",
      "RULA proxy",
      "Temps risque",
      "Temps critique",
      "Exposition %",
      "Transitions haut risque",
      "Recommandation",
    ];

    const lines = [
      header.join(";"),
      ...data.segments.map((s) =>
        [
          s.segment,
          s.angle,
          s.integratedScore,
          s.level,
          s.rulaScore,
          s.timeRisk,
          s.timeCritical,
          s.exposurePct,
          s.transitionsToHigh,
          `"${String(s.recommendation).replace(/"/g, '""')}"`,
        ].join(";")
      ),
    ];

    downloadBlob(lines.join("\n"), `${baseName}_tms_segments.csv`, "text/csv;charset=utf-8");
  }

  function exportExcelHtml() {
    const data = report || makeReport();

    const rows = data.segments
      .map(
        (s) => `
          <tr>
            <td>${s.segment}</td>
            <td>${s.angle}</td>
            <td>${s.integratedScore}</td>
            <td>${s.level}</td>
            <td>${s.rulaScore}</td>
            <td>${s.timeRisk}</td>
            <td>${s.exposurePct}%</td>
            <td>${s.recommendation}</td>
          </tr>`
      )
      .join("");

    const html = `
      <html>
        <head><meta charset="utf-8" /></head>
        <body>
          <h1>ErgoAI TMS · Rapport Excel HTML</h1>
          <p>Score global: ${data.globalScore}/100 · ${data.globalLevel}</p>
          <p>${data.decision}</p>
          <table border="1">
            <thead>
              <tr>
                <th>Segment</th><th>Angle</th><th>Score</th><th>Niveau</th>
                <th>RULA</th><th>Temps risque</th><th>Exposition</th><th>Recommandation</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </body>
      </html>
    `;

    downloadBlob(html, `${baseName}_tms_scientific.xls`, "application/vnd.ms-excel;charset=utf-8");
  }

  function exportPDFPrint() {
    const data = report || makeReport();
    const win = window.open("", "_blank");
    if (!win) return;

    win.document.write(`
      <html>
        <head>
          <title>ErgoAI TMS Rapport</title>
          <meta charset="utf-8" />
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #111; }
            h1 { margin-bottom: 4px; }
            table { width: 100%; border-collapse: collapse; margin-top: 18px; font-size: 12px; }
            th, td { border: 1px solid #999; padding: 7px; vertical-align: top; }
            th { background: #111827; color: white; }
            .kpi { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 18px 0; }
            .box { border: 1px solid #999; padding: 12px; border-radius: 10px; }
            .muted { color: #555; }
          </style>
        </head>
        <body>
          <h1>ErgoAI_TMS · Rapport vidéo scientifique TMS</h1>
          <p class="muted">PoseLandmarker CPU · Angles · Exposition temporelle · RULA/REBA proxy</p>
          <div class="kpi">
            <div class="box"><b>Score</b><br/>${data.globalScore}/100</div>
            <div class="box"><b>Niveau</b><br/>${data.globalLevel}</div>
            <div class="box"><b>Segment prioritaire</b><br/>${data.worstSegment}</div>
            <div class="box"><b>Frames</b><br/>${data.frameCount}</div>
          </div>
          <p><b>Décision:</b> ${data.decision}</p>
          <p><b>Échelle:</b> ${data.scaleExplanation}</p>
          <p><b>Note:</b> ${data.methodNote}</p>
          <table>
            <thead>
              <tr>
                <th>Segment</th><th>Angle</th><th>Score</th><th>Niveau</th>
                <th>RULA</th><th>Temps risque</th><th>Critique</th><th>Exposition</th><th>Recommandation</th>
              </tr>
            </thead>
            <tbody>
              ${data.segments
                .map(
                  (s) => `
                    <tr>
                      <td>${s.segment}</td>
                      <td>${s.angle}°</td>
                      <td>${s.integratedScore}/100</td>
                      <td>${s.level}</td>
                      <td>${s.rulaScore}</td>
                      <td>${fmtSeconds(s.timeRisk)}</td>
                      <td>${fmtSeconds(s.timeCritical)}</td>
                      <td>${s.exposurePct}%</td>
                      <td>${s.recommendation}</td>
                    </tr>`
                )
                .join("")}
            </tbody>
          </table>
          <script>
            window.onload = function() { window.print(); };
          </script>
        </body>
      </html>
    `);

    win.document.close();
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at top left, rgba(69,231,255,.18), transparent 32%), radial-gradient(circle at top right, rgba(168,139,255,.18), transparent 34%), radial-gradient(circle at bottom, rgba(124,255,178,.08), transparent 38%), #05070B",
        color: C.text,
        fontFamily: "Inter, system-ui, Segoe UI, sans-serif",
        padding: 24,
      }}
    >
      <div style={{ maxWidth: 1480, margin: "0 auto", display: "grid", gap: 18 }}>
        <header
          style={{
            border: `1px solid ${C.line}`,
            borderRadius: 30,
            padding: 24,
            background: "linear-gradient(135deg, rgba(10,16,28,.97), rgba(10,20,38,.74))",
            boxShadow: "0 30px 90px rgba(0,0,0,.36)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
            <div>
              <div style={{ color: C.cyan, fontWeight: 950, letterSpacing: 1.2, fontSize: 12, textTransform: "uppercase" }}>
                MediaPipe CPU · Squelette · Angles · RULA/REBA proxy · Exposition temporelle
              </div>

              <h1
                style={{
                  margin: "10px 0 8px",
                  fontSize: "clamp(30px, 4vw, 56px)",
                  lineHeight: 0.95,
                  letterSpacing: -2,
                }}
              >
                Analyse vidéo TMS scientifique et mesurable
              </h1>

              <p style={{ margin: 0, color: C.muted, lineHeight: 1.65, maxWidth: 980 }}>
                Version SAFE FULL: JSX reconstruit, caméra robuste, mesures articulaires, exposition temporelle, RULA/REBA proxy et exports.
              </p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(110px, 1fr))", gap: 10, minWidth: 280 }}>
              <MetricBox label="Score live" value={`${lastGlobalScore}/100`} tone={riskColor(lastGlobalScore)} sub={riskLabel(lastGlobalScore)} />
              <MetricBox label="Frames" value={frameCountRef.current} tone={C.cyan} sub={isRunning ? "analyse active" : "arrêt"} />
            </div>
          </div>
        </header>

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(560px, 1.16fr) minmax(380px, .84fr)",
            gap: 18,
            alignItems: "start",
          }}
        >
          <Card
            title="Source vidéo + overlay squelette"
            subtitle="Vidéo locale, webcam PC/USB, Iriun, DroidCam, OBS Virtual Camera ou flux IP/HLS compatible navigateur."
          >
            <input ref={inputRef} type="file" accept="video/*" onChange={onPickFile} style={{ display: "none" }} />

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 10, marginBottom: 14 }}>
              <Button onClick={() => inputRef.current?.click()}>Charger vidéo</Button>
              <Button onClick={loadVideoDevices}>Rafraîchir caméras</Button>
              <Button onClick={() => startSelectedCamera(selectedDeviceId)}>Ouvrir caméra</Button>
              <Button onClick={forceOpenCameraVisible}>Test caméra forcé</Button>
              <Button onClick={startVirtualCamera}>Iriun / DroidCam</Button>
              <Button onClick={connectIpCamera}>Flux IP / HLS</Button>
              <Button onClick={startMediaPipeAnalysis} disabled={!hasSource || isRunning}>Lancer analyse</Button>
              <Button onClick={stopAnalysis} disabled={!isRunning} danger>Arrêter + rapport</Button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(220px, .42fr)", gap: 10, marginBottom: 14 }}>
              <select
                value={selectedDeviceId}
                onChange={(e) => setSelectedDeviceId(e.target.value)}
                style={{
                  width: "100%",
                  border: `1px solid ${C.line}`,
                  borderRadius: 14,
                  padding: "11px 12px",
                  background: "#111827",
                  color: C.text,
                  outline: "none",
                }}
              >
                <option value="">Caméra par défaut</option>
                {videoDevices.map((device, index) => (
                  <option key={device.deviceId || index} value={device.deviceId}>
                    {device.label || `Caméra ${index + 1}`}
                  </option>
                ))}
              </select>

              <input
                value={ipCameraUrl}
                onChange={(e) => setIpCameraUrl(e.target.value)}
                placeholder="URL HLS .m3u8 / MP4 / WebM"
                style={{
                  width: "100%",
                  border: `1px solid ${C.line}`,
                  borderRadius: 14,
                  padding: "11px 12px",
                  background: "rgba(255,255,255,.06)",
                  color: C.text,
                  outline: "none",
                }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 12 }}>
              <video
                ref={videoRef}
                controls
                muted
                playsInline
                autoPlay
                style={{
                  width: "100%",
                  minHeight: 360,
                  display: "block",
                  visibility: "visible",
                  opacity: 1,
                  objectFit: "contain",
                  background: "#000",
                  borderRadius: 18,
                  border: `1px solid ${C.line}`,
                  position: "relative",
                  zIndex: 2,
                }}
              />

              <canvas
                ref={canvasRef}
                style={{
                  width: "100%",
                  maxWidth: "100%",
                  minHeight: 360,
                  borderRadius: 18,
                  background: "rgba(0,0,0,.35)",
                  border: `1px solid ${C.line}`,
                  display: "block",
                }}
              />
            </div>

            <div
              style={{
                marginTop: 12,
                padding: 12,
                borderRadius: 16,
                border: `1px solid ${C.line}`,
                background: "rgba(255,255,255,.04)",
                color: C.muted,
                lineHeight: 1.55,
              }}
            >
              <strong style={{ color: C.text }}>Statut : </strong>
              {connectionStatus}
              {isModelReady ? <span style={{ color: C.green }}> · Modèle prêt</span> : null}
            </div>
          </Card>

          <div style={{ display: "grid", gap: 18 }}>
            <Card
              title="Interprétation live"
              subtitle="Priorisation dynamique selon angle, pic P90, durée d’exposition et maintien critique."
            >
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, marginBottom: 14 }}>
                <MetricBox label="Niveau global" value={riskLabel(lastGlobalScore)} tone={riskColor(lastGlobalScore)} sub={riskAction(lastGlobalScore)} />
                <MetricBox
                  label="Segment prioritaire"
                  value={worstLive?.short || "--"}
                  tone={worstLive ? riskColor(worstLive.integratedScore) : C.cyan}
                  sub={worstLive ? `${worstLive.integratedScore}/100` : "aucune détection"}
                />
                <MetricBox label="Segments élevés" value={highCount} tone={C.orange} sub="score ≥ 60" />
                <MetricBox label="Segments critiques" value={criticalCount} tone={C.red} sub="score ≥ 80" />
              </div>

              <SegmentTable rows={liveRows} />
            </Card>

            <Card title="Rapport et exports" subtitle="Génère un rapport exploitable après ou pendant l’analyse.">
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
                <Button onClick={generateReportNow}>Générer rapport</Button>
                <Button onClick={exportPDFPrint}>Export PDF</Button>
                <Button onClick={exportExcelHtml}>Export Excel</Button>
                <Button onClick={exportJSON}>Export JSON</Button>
                <Button onClick={exportCSV}>Export CSV</Button>
                <Button onClick={resetStats} danger>Réinitialiser</Button>
              </div>

              {report ? (
                <div style={{ marginTop: 14, display: "grid", gap: 10 }}>
                  <MetricBox label="Score rapport" value={`${report.globalScore}/100`} tone={riskColor(report.globalScore)} sub={report.globalLevel} />
                  <p style={{ color: C.muted, lineHeight: 1.6, margin: 0 }}>{report.decision}</p>
                </div>
              ) : (
                <p style={{ color: C.muted, lineHeight: 1.6 }}>
                  Aucun rapport généré pour l’instant. Lance l’analyse ou clique sur “Générer rapport”.
                </p>
              )}
            </Card>
          </div>
        </section>

        <Card
          title="Échelle scientifique utilisée"
          subtitle="Lecture transparente du score intégré 0–100."
          right={
            <Button onClick={() => setShowScale(!showScale)} active={showScale}>
              {showScale ? "Masquer" : "Afficher"}
            </Button>
          }
        >
          {showScale ? (
            <div style={{ display: "grid", gap: 12 }}>
              <p style={{ color: C.muted, lineHeight: 1.65, margin: 0 }}>{METHOD_NOTE}</p>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 10 }}>
                {RISK_LEVELS.map((level) => (
                  <div
                    key={level.key}
                    style={{
                      border: `1px solid ${C.line}`,
                      borderRadius: 18,
                      padding: 14,
                      background: "rgba(255,255,255,.035)",
                    }}
                  >
                    <div style={{ color: level.color, fontWeight: 950 }}>{level.label}</div>
                    <div style={{ color: C.text, fontWeight: 900, marginTop: 4 }}>{level.min}–{level.max}/100</div>
                    <p style={{ color: C.muted, lineHeight: 1.5, marginBottom: 0 }}>{level.action}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </Card>

        <Card
          title="Cartographie corporelle scientifique"
          subtitle="Segments priorisés par score intégré, temps de risque et niveau RULA proxy."
        >
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 10 }}>
            {liveRows.slice(0, 10).map((s) => (
              <div
                key={s.segment}
                style={{
                  border: `1px solid ${C.line}`,
                  borderRadius: 18,
                  padding: 14,
                  background: "rgba(255,255,255,.035)",
                }}
              >
                <div style={{ color: riskColor(s.integratedScore), fontWeight: 950 }}>{s.short}</div>
                <div style={{ fontSize: 24, fontWeight: 950, marginTop: 4 }}>{s.integratedScore}/100</div>
                <div style={{ color: C.muted, fontSize: 12 }}>Angle {s.angle}° · RULA {s.rulaScore}</div>
                <Bar value={s.integratedScore} color={riskColor(s.integratedScore)} />
                <p style={{ color: C.muted, fontSize: 12, lineHeight: 1.45 }}>{s.basis}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </main>
  );
}

