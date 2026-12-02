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
import React, { useMemo, useRef, useState } from "react";
import { FilesetResolver, PoseLandmarker } from "@mediapipe/tasks-vision";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

const C = {
  bg: "#05070B",
  card: "rgba(9, 14, 26, .92)",
  card2: "rgba(13, 22, 38, .92)",
  text: "#EEF5FF",
  muted: "#9AAECC",
  line: "rgba(180,210,255,.18)",
  cyan: "#45E7FF",
  blue: "#6FA8FF",
  green: "#7CFFB2",
  yellow: "#F5D061",
  orange: "#FF9A62",
  red: "#FF5C7A",
  violet: "#A88BFF",
};

const LANDMARK = {
  nose: 0,
  leftShoulder: 11,
  rightShoulder: 12,
  leftElbow: 13,
  rightElbow: 14,
  leftWrist: 15,
  rightWrist: 16,
  leftIndex: 19,
  rightIndex: 20,
  leftHip: 23,
  rightHip: 24,
  leftKnee: 25,
  rightKnee: 26,
  leftAnkle: 27,
  rightAnkle: 28,
};

const BONES = [
  [11, 12, "Ligne épaules"],
  [11, 13, "Bras G"],
  [13, 15, "Avant-bras G"],
  [12, 14, "Bras D"],
  [14, 16, "Avant-bras D"],
  [11, 23, "Tronc G"],
  [12, 24, "Tronc D"],
  [23, 24, "Bassin"],
  [23, 25, "Cuisse G"],
  [25, 27, "Jambe G"],
  [24, 26, "Cuisse D"],
  [26, 28, "Jambe D"],
];

const SCALE = [
  {
    min: 0,
    max: 24,
    label: "Faible",
    color: C.green,
    action: "Surveillance",
    explanation:
      "Écart postural limité. Le segment reste proche d’une zone neutre ou l’exposition est courte.",
  },
  {
    min: 25,
    max: 49,
    label: "Modéré",
    color: C.yellow,
    action: "Correction souhaitable",
    explanation:
      "Déviation visible. Le risque devient significatif si la posture est répétée, maintenue ou associée à force/cadence.",
  },
  {
    min: 50,
    max: 74,
    label: "Élevé",
    color: C.orange,
    action: "Action prioritaire",
    explanation:
      "Déviation importante. Le poste, l’outil, la hauteur ou la distance de travail doivent être revus.",
  },
  {
    min: 75,
    max: 100,
    label: "Critique",
    color: C.red,
    action: "Action immédiate",
    explanation:
      "Contrainte posturale forte. Priorité à la réduction d’exposition et au redesign ergonomique.",
  },
];

const SEGMENTS = [
  {
    id: "neck",
    label: "Nuque / cervicales",
    points: [11, 12, 0],
    neutral: 165,
    coefficient: 2.0,
    weight: 1.2,
    riskWhy:
      "La flexion cervicale maintenue augmente la fatigue de la nuque et des trapèzes.",
    prevention:
      "Remonter la zone visuelle, rapprocher les informations utiles, éviter la tête penchée.",
  },
  {
    id: "leftShoulder",
    label: "Épaule gauche",
    points: [23, 11, 13],
    neutral: 45,
    coefficient: 1.45,
    weight: 1.25,
    riskWhy:
      "L’élévation ou l’abduction du bras augmente la charge statique sur l’épaule.",
    prevention:
      "Rapprocher l’objet, réduire la hauteur, placer l’outil dans la zone d’atteinte proche.",
  },
  {
    id: "rightShoulder",
    label: "Épaule droite",
    points: [24, 12, 14],
    neutral: 45,
    coefficient: 1.45,
    weight: 1.25,
    riskWhy:
      "Les gestes bras levés ou éloignés du tronc augmentent la contrainte musculaire.",
    prevention:
      "Réduire l’extension du bras, rapprocher la matière, adapter la hauteur de travail.",
  },
  {
    id: "leftElbow",
    label: "Coude gauche",
    points: [11, 13, 15],
    neutral: 100,
    coefficient: 1.25,
    weight: 0.9,
    riskWhy:
      "Le coude est optimal autour d’une zone fonctionnelle proche de 90° à 110°.",
    prevention:
      "Stabiliser l’avant-bras, éviter les amplitudes extrêmes répétées.",
  },
  {
    id: "rightElbow",
    label: "Coude droit",
    points: [12, 14, 16],
    neutral: 100,
    coefficient: 1.25,
    weight: 0.9,
    riskWhy:
      "Les postures extrêmes du coude augmentent la fatigue de l’avant-bras.",
    prevention:
      "Garder le coude proche du tronc, ajuster la hauteur du support.",
  },
  {
    id: "leftWrist",
    label: "Poignet gauche",
    points: [13, 15, 19],
    neutral: 175,
    coefficient: 2.15,
    weight: 1.45,
    riskWhy:
      "Le poignet est fortement pondéré car les flexions/extensions répétées favorisent tendinites et canal carpien.",
    prevention:
      "Poignet neutre, outil aligné avec l’avant-bras, réduction de la force de préhension.",
  },
  {
    id: "rightWrist",
    label: "Poignet droit",
    points: [14, 16, 20],
    neutral: 175,
    coefficient: 2.15,
    weight: 1.45,
    riskWhy:
      "Le poignet est sensible aux déviations répétées, surtout avec outil ou cadence élevée.",
    prevention:
      "Aligner main-outil-avant-bras, réduire torsion et effort de serrage.",
  },
  {
    id: "trunk",
    label: "Tronc / lombaires",
    points: [11, 23, 25],
    neutral: 175,
    coefficient: 2.25,
    weight: 1.65,
    riskWhy:
      "Le tronc est le plus pondéré car flexion et torsion augmentent la charge lombaire.",
    prevention:
      "Rapprocher la charge, adapter la hauteur, éviter flexion + torsion simultanées.",
  },
  {
    id: "leftKnee",
    label: "Genou gauche",
    points: [23, 25, 27],
    neutral: 170,
    coefficient: 1.45,
    weight: 0.8,
    riskWhy:
      "La flexion prolongée du genou devient problématique lors de postures basses ou instables.",
    prevention:
      "Éviter l’accroupissement prolongé, adapter hauteur et appuis.",
  },
  {
    id: "rightKnee",
    label: "Genou droit",
    points: [24, 26, 28],
    neutral: 170,
    coefficient: 1.45,
    weight: 0.8,
    riskWhy:
      "La flexion répétée du genou augmente la contrainte articulaire.",
    prevention:
      "Limiter les postures basses et stabiliser la position de travail.",
  },
];

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, Number.isFinite(n) ? n : 0));
}

function average(arr) {
  const valid = arr.filter(Number.isFinite);
  if (!valid.length) return 0;
  return Math.round(valid.reduce((a, b) => a + b, 0) / valid.length);
}

function percentile(arr, p) {
  const valid = arr.filter(Number.isFinite).sort((a, b) => a - b);
  if (!valid.length) return 0;
  const index = Math.ceil((p / 100) * valid.length) - 1;
  return Math.round(valid[clamp(index, 0, valid.length - 1)]);
}

function scale(score) {
  return SCALE.find((s) => score >= s.min && score <= s.max) || SCALE[0];
}

function angle3(a, b, c) {
  if (!a || !b || !c) return null;
  const ab = { x: a.x - b.x, y: a.y - b.y };
  const cb = { x: c.x - b.x, y: c.y - b.y };
  const dot = ab.x * cb.x + ab.y * cb.y;
  const magA = Math.hypot(ab.x, ab.y);
  const magC = Math.hypot(cb.x, cb.y);
  if (!magA || !magC) return null;
  return Math.round((Math.acos(clamp(dot / (magA * magC), -1, 1)) * 180) / Math.PI);
}

function segmentInclination(a, b) {
  if (!a || !b) return null;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const angleFromHorizontal = Math.atan2(dy, dx) * 180 / Math.PI;
  return Math.round(Math.abs(90 - Math.abs(angleFromHorizontal)));
}

function drawRoundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawLabel(ctx, text, x, y, color, size = 12) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return;
  ctx.save();
  ctx.font = `900 ${size}px Inter, Arial`;
  const width = ctx.measureText(text).width + 18;
  const height = size + 14;
  drawRoundRect(ctx, x - width / 2, y - height / 2, width, height, 9);
  ctx.fillStyle = "rgba(5,7,11,.88)";
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}

function drawLine(ctx, a, b, color, width = 7) {
  if (!a || !b) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  ctx.restore();
}

function drawPoint(ctx, p, color, radius = 6) {
  if (!p) return;
  ctx.save();
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawArc(ctx, a, b, c, color, deg) {
  if (!a || !b || !c || deg == null) return;
  const radius = 38;
  const start = Math.atan2(a.y - b.y, a.x - b.x);
  const end = Math.atan2(c.y - b.y, c.x - b.x);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.shadowColor = color;
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.arc(b.x, b.y, radius, start, end);
  ctx.stroke();
  ctx.restore();

  const mid = (start + end) / 2;
  drawLabel(ctx, `${deg}°`, b.x + Math.cos(mid) * 58, b.y + Math.sin(mid) * 58, color, 12);
}

function getFit(video, canvas) {
  const cw = canvas.width;
  const ch = canvas.height;
  const vw = video.videoWidth || cw;
  const vh = video.videoHeight || ch;
  const scaleValue = Math.min(cw / vw, ch / vh);
  const drawW = vw * scaleValue;
  const drawH = vh * scaleValue;
  const offsetX = (cw - drawW) / 2;
  const offsetY = (ch - drawH) / 2;
  return { offsetX, offsetY, drawW, drawH };
}

function mapLandmark(lm, fit) {
  if (!lm) return null;
  return {
    x: fit.offsetX + lm.x * fit.drawW,
    y: fit.offsetY + lm.y * fit.drawH,
    visibility: lm.visibility ?? lm.presence ?? 1,
  };
}

function computeScore(segment, angle, inclination) {
  if (angle == null) return 0;

  const deviation = Math.abs(angle - segment.neutral);
  const anglePenalty = deviation * segment.coefficient;

  const inclinationPenalty =
    inclination == null ? 0 : clamp((inclination - 12) * 0.45, 0, 20);

  return clamp(Math.round(anglePenalty + inclinationPenalty), 0, 100);
}

function createEmptyStats() {
  const next = {};
  SEGMENTS.forEach((s) => {
    next[s.id] = {
      angles: [],
      inclinations: [],
      scores: [],
      confidences: [],
    };
  });
  return next;
}

function buildReport(stats, frameCount, fps) {
  const segmentRows = SEGMENTS.map((segment) => {
    const bucket = stats[segment.id] || {
      angles: [],
      inclinations: [],
      scores: [],
      confidences: [],
    };

    const score = average(bucket.scores);
    const p90 = percentile(bucket.scores, 90);
    const highExposure = bucket.scores.length
      ? Math.round((bucket.scores.filter((x) => x >= 50).length / bucket.scores.length) * 100)
      : 0;

    const confidence = average(bucket.confidences);

    return {
      id: segment.id,
      segment: segment.label,
      angleMean: average(bucket.angles),
      inclinationMean: average(bucket.inclinations),
      score,
      p90,
      level: scale(score).label,
      action: scale(score).action,
      highExposure,
      confidence,
      detections: bucket.scores.length,
      why: segment.riskWhy,
      prevention: segment.prevention,
      interpretation:
        `${scale(score).label} (${score}/100). ` +
        `${scale(score).explanation} ` +
        `Le P90 à ${p90}/100 montre les pics de contrainte. ` +
        `L’exposition élevée représente ${highExposure}% des frames détectées.`,
      weight: segment.weight,
    };
  }).sort((a, b) => b.score - a.score);

  const weightedScore = Math.round(
    segmentRows.reduce((sum, s) => sum + s.score * s.weight, 0) /
      SEGMENTS.reduce((sum, s) => sum + s.weight, 0)
  );

  return {
    generatedAt: new Date().toISOString(),
    frames: frameCount,
    fps,
    globalScore: weightedScore,
    globalLevel: scale(weightedScore).label,
    globalAction: scale(weightedScore).action,
    globalExplanation:
      "Le score global est pondéré : tronc, poignets et épaules comptent davantage car ils sont plus associés aux contraintes TMS dans les gestes répétitifs, postures maintenues et travail avec outil.",
    scale: SCALE,
    segments: segmentRows,
  };
}

function Button({ children, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        border: `1px solid ${C.line}`,
        borderRadius: 14,
        padding: "11px 14px",
        color: disabled ? "rgba(255,255,255,.35)" : C.text,
        background: disabled
          ? "rgba(255,255,255,.05)"
          : "linear-gradient(135deg, rgba(69,231,255,.24), rgba(168,139,255,.22))",
        fontWeight: 900,
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {children}
    </button>
  );
}

function Card({ title, subtitle, children }) {
  return (
    <section
      style={{
        border: `1px solid ${C.line}`,
        borderRadius: 24,
        padding: 18,
        background: "linear-gradient(145deg, rgba(13,22,38,.94), rgba(7,11,20,.90))",
        boxShadow: "0 24px 80px rgba(0,0,0,.35)",
      }}
    >
      <h2 style={{ margin: 0, fontSize: 18 }}>{title}</h2>
      {subtitle ? (
        <p style={{ margin: "6px 0 16px", color: C.muted, lineHeight: 1.55 }}>{subtitle}</p>
      ) : null}
      {children}
    </section>
  );
}

function Bar({ value, color }) {
  return (
    <div
      style={{
        height: 8,
        borderRadius: 999,
        background: "rgba(255,255,255,.08)",
        overflow: "hidden",
        marginTop: 8,
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${clamp(value, 0, 100)}%`,
          background: color,
          borderRadius: 999,
        }}
      />
    </div>
  );
}

export default function MediaPipeScientificMotionEngine() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const landmarkerRef = useRef(null);
  const loopRef = useRef(null);
  const streamRef = useRef(null);
  const statsRef = useRef(createEmptyStats());
  const frameRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  const fpsRef = useRef(0);
  const runningRef = useRef(false);

  const [devices, setDevices] = useState([]);
  const [deviceId, setDeviceId] = useState("");
  const [status, setStatus] = useState("Prêt. Clique Rafraîchir caméras.");
  const [diagnostic, setDiagnostic] = useState({
    wasm: "non testé",
    model: "non testé",
    camera: "non connectée",
    pose: "aucune",
    landmarks: 0,
    fps: 0,
  });
  const [cameraReady, setCameraReady] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [running, setRunning] = useState(false);
  const [liveRows, setLiveRows] = useState([]);
  const [global, setGlobal] = useState(0);
  const [report, setReport] = useState(null);

  const globalScale = useMemo(() => scale(global), [global]);

  function reset() {
    statsRef.current = createEmptyStats();
    frameRef.current = 0;
    fpsRef.current = 0;
    setLiveRows([]);
    setGlobal(0);
    setReport(null);
  }

  async function loadDevices() {
    try {
      const temp = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      temp.getTracks().forEach((t) => t.stop());

      const all = await navigator.mediaDevices.enumerateDevices();
      const cams = all.filter((d) => d.kind === "videoinput");
      setDevices(cams);
      if (cams[0] && !deviceId) setDeviceId(cams[0].deviceId);

      setDiagnostic((d) => ({ ...d, camera: `${cams.length} caméra(s) détectée(s)` }));
      setStatus(`${cams.length} caméra(s) détectée(s).`);
    } catch (err) {
      console.error(err);
      setStatus("Caméra refusée ou occupée. Autorise la caméra dans le navigateur.");
      setDiagnostic((d) => ({ ...d, camera: "erreur permission/occupation" }));
    }
  }

  async function startCamera(selected = deviceId) {
    try {
      stopCamera();
      reset();

      const stream = await navigator.mediaDevices.getUserMedia({
        video: selected
          ? {
              deviceId: { exact: selected },
              width: { ideal: 960 },
              height: { ideal: 720 },
              frameRate: { ideal: 30 },
            }
          : {
              width: { ideal: 960 },
              height: { ideal: 720 },
              frameRate: { ideal: 30 },
            },
        audio: false,
      });

      streamRef.current = stream;

      const video = videoRef.current;
      video.srcObject = stream;
      video.muted = true;
      video.playsInline = true;
      await safeVideoPlay(video);

      setCameraReady(true);
      setStatus("Caméra connectée. Clique Initialiser MediaPipe.");
      setDiagnostic((d) => ({ ...d, camera: "connectée" }));
    } catch (err) {
      console.error(err);
      setStatus("Erreur caméra. Essaie une autre caméra ou ferme DroidCam/Iriun/OBS.");
      setDiagnostic((d) => ({ ...d, camera: "erreur ouverture" }));
    }
  }

  async function startVirtualCamera() {
    await loadDevices();
    const all = await navigator.mediaDevices.enumerateDevices();
    const cams = all.filter((d) => d.kind === "videoinput");
    const target = cams.find((d) => {
      const label = (d.label || "").toLowerCase();
      return (
        label.includes("iriun") ||
        label.includes("droidcam") ||
        label.includes("obs") ||
        label.includes("virtual") ||
        label.includes("webcam")
      );
    });

    if (!target) {
      setStatus("Aucune caméra virtuelle détectée. Lance Iriun/DroidCam puis clique Rafraîchir.");
      return;
    }

    setDeviceId(target.deviceId);
    await startCamera(target.deviceId);
  }

  async function initModel() {
    try {
      setStatus("Initialisation MediaPipe local...");
      const vision = await FilesetResolver.forVisionTasks("/mediapipe/wasm");
      setDiagnostic((d) => ({ ...d, wasm: "OK local" }));

      const landmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: "/mediapipe/models/pose_landmarker_lite.task",
          delegate: "CPU",
        },
        runningMode: "VIDEO",
        numPoses: 1,
        minPoseDetectionConfidence: 0.35,
        minPosePresenceConfidence: 0.35,
        minTrackingConfidence: 0.35,
      });

      landmarkerRef.current = landmarker;
      setModelReady(true);
      setStatus("MediaPipe prêt. Clique Démarrer suivi.");
      setDiagnostic((d) => ({ ...d, model: "OK local" }));
    } catch (err) {
      console.error(err);
      setStatus("MediaPipe ne charge pas. Vérifie public/mediapipe/wasm et le fichier pose_landmarker_lite.task.");
      setDiagnostic((d) => ({ ...d, wasm: "erreur", model: "erreur" }));
    }
  }

  function stopLoop() {
    runningRef.current = false;
    if (loopRef.current) cancelAnimationFrame(loopRef.current);
    loopRef.current = null;
    setRunning(false);
  }

  function stopCamera() {
    stopLoop();
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    streamRef.current = null;

    const video = videoRef.current;
    if (video) {
      video.pause();
      video.srcObject = null;
    }

    setCameraReady(false);
    setDiagnostic((d) => ({ ...d, camera: "arrêtée", pose: "aucune", landmarks: 0 }));
  }

  function drawNoPose(ctx) {
    ctx.fillStyle = "rgba(5,7,11,.86)";
    drawRoundRect(ctx, 24, 24, 560, 110, 18);
    ctx.fill();
    ctx.strokeStyle = C.yellow;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = C.yellow;
    ctx.font = "900 21px Inter, Arial";
    ctx.fillText("Aucun corps détecté", 48, 64);

    ctx.fillStyle = C.text;
    ctx.font = "700 14px Inter, Arial";
    ctx.fillText("Montre le corps entier, améliore la lumière, recule la caméra.", 48, 96);
  }

  function analyzeAndDraw(results) {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(720, Math.round(rect.width));
    canvas.height = Math.max(520, Math.round(rect.height));

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const landmarks = results?.landmarks?.[0];

    if (!landmarks || !landmarks.length) {
      drawNoPose(ctx);
      setDiagnostic((d) => ({ ...d, pose: "non détectée", landmarks: 0 }));
      return;
    }

    const now = performance.now();
    const dt = now - lastTimeRef.current;
    lastTimeRef.current = now;
    fpsRef.current = dt > 0 ? Math.round(1000 / dt) : fpsRef.current;

    const fit = getFit(video, canvas);
    const points = landmarks.map((lm) => mapLandmark(lm, fit));

    BONES.forEach(([a, b, label]) => {
      const pa = points[a];
      const pb = points[b];
      const inc = segmentInclination(pa, pb);
      const localScore = clamp(Math.round((inc || 0) * 1.4), 0, 100);
      const color = scale(localScore).color;
      drawLine(ctx, pa, pb, color, 8);

      if (pa && pb) {
        drawLabel(
          ctx,
          `${label} · ${inc ?? "--"}°`,
          (pa.x + pb.x) / 2,
          (pa.y + pb.y) / 2 - 16,
          color,
          11
        );
      }
    });

    points.forEach((p) => drawPoint(ctx, p, C.green, 4));

    const rows = SEGMENTS.map((segment) => {
      const [ia, ib, ic] = segment.points;
      const a = points[ia];
      const b = points[ib];
      const c = points[ic];

      const angle = angle3(a, b, c);
      const inclination = segmentInclination(a, c);
      const score = computeScore(segment, angle, inclination);
      const confidence = Math.round(
        average([a?.visibility ?? 0, b?.visibility ?? 0, c?.visibility ?? 0]) * 100
      );

      const color = scale(score).color;

      drawPoint(ctx, b, color, 10);
      drawArc(ctx, a, b, c, color, angle);

      if (b) {
        drawLabel(ctx, `${segment.label} · ${score}/100`, b.x, Math.max(28, b.y - 60), color, 12);
      }

      if (angle !== null) {
        statsRef.current[segment.id].angles.push(angle);
        statsRef.current[segment.id].inclinations.push(inclination);
        statsRef.current[segment.id].scores.push(score);
        statsRef.current[segment.id].confidences.push(confidence);
      }

      return {
        ...segment,
        angle,
        inclination,
        score,
        confidence,
        level: scale(score).label,
        action: scale(score).action,
      };
    });

    frameRef.current += 1;

    const weighted = Math.round(
      rows.reduce((sum, r) => sum + r.score * r.weight, 0) /
        rows.reduce((sum, r) => sum + r.weight, 0)
    );

    setGlobal(weighted);
    setLiveRows([...rows].sort((a, b) => b.score - a.score));

    setDiagnostic((d) => ({
      ...d,
      pose: "détectée",
      landmarks: landmarks.length,
      fps: fpsRef.current,
    }));

    ctx.fillStyle = "rgba(5,7,11,.88)";
    drawRoundRect(ctx, 18, 18, 580, 350, 20);
    ctx.fill();
    ctx.strokeStyle = scale(weighted).color;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = C.text;
    ctx.font = "900 22px Inter, Arial";
    ctx.fillText(`Score TMS pondéré : ${weighted}/100`, 42, 58);

    ctx.fillStyle = scale(weighted).color;
    ctx.font = "900 15px Inter, Arial";
    ctx.fillText(`${scale(weighted).label} · ${scale(weighted).action}`, 42, 86);

    ctx.fillStyle = C.muted;
    ctx.font = "700 13px Inter, Arial";
    ctx.fillText(`FPS ${fpsRef.current} · Landmarks ${landmarks.length} · Frames ${frameRef.current}`, 42, 112);

    rows.slice(0, 9).forEach((r, i) => {
      const y = 145 + i * 24;
      ctx.fillStyle = scale(r.score).color;
      ctx.font = "900 13px Inter, Arial";
      ctx.fillText(
        `${r.label}: angle ${r.angle ?? "--"}° · incl ${r.inclination ?? "--"}° · ${r.score}/100`,
        42,
        y
      );
    });
  }

  function loop() {
    const video = videoRef.current;
    const landmarker = landmarkerRef.current;

    if (!runningRef.current || !video || !landmarker) return;

    try {
      if (video.readyState >= 2 && video.videoWidth && video.videoHeight) {
        const results = landmarker.detectForVideo(video, performance.now());
        analyzeAndDraw(results);
      }
    } catch (err) {
      console.warn(err);
      setStatus("Erreur frame MediaPipe. Suivi continue.");
    }

    loopRef.current = requestAnimationFrame(loop);
  }

  async function startTracking() {
    if (!cameraReady) {
      setStatus("Connecte d’abord la caméra.");
      return;
    }

    if (!landmarkerRef.current) {
      await initModel();
    }

    if (!landmarkerRef.current) {
      setStatus("MediaPipe non prêt. Impossible de démarrer.");
      return;
    }

    reset();
    runningRef.current = true;
    setRunning(true);
    setStatus("Suivi actif : mouvements, segments, angles et inclinaisons en temps réel.");
    loopRef.current = requestAnimationFrame(loop);
  }

  function stopAndReport() {
    stopLoop();
    const data = buildReport(statsRef.current, frameRef.current, fpsRef.current);
    setReport(data);
    setStatus("Analyse arrêtée. Rapport interprétatif généré.");
  }

  function getCurrentReport() {
    return report || buildReport(statsRef.current, frameRef.current, fpsRef.current);
  }

  function exportJSON() {
    const data = getCurrentReport();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tms_mediapipe_scientific_report.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportExcel() {
    const data = getCurrentReport();
    const wb = XLSX.utils.book_new();

    const summary = [
      ["Champ", "Valeur"],
      ["Frames", data.frames],
      ["FPS", data.fps],
      ["Score global", data.globalScore],
      ["Niveau global", data.globalLevel],
      ["Action globale", data.globalAction],
      ["Explication", data.globalExplanation],
    ];

    const scaleSheet = [
      ["Min", "Max", "Niveau", "Action", "Explication"],
      ...data.scale.map((s) => [s.min, s.max, s.label, s.action, s.explanation]),
    ];

    const segmentSheet = [
      [
        "Segment",
        "Angle moyen",
        "Inclinaison moyenne",
        "Score",
        "P90",
        "Niveau",
        "Action",
        "Exposition élevée",
        "Confiance",
        "Détections",
        "Pourquoi ce choix",
        "Prévention",
        "Interprétation",
      ],
      ...data.segments.map((s) => [
        s.segment,
        s.angleMean,
        s.inclinationMean,
        s.score,
        s.p90,
        s.level,
        s.action,
        `${s.highExposure}%`,
        `${s.confidence}%`,
        s.detections,
        s.why,
        s.prevention,
        s.interpretation,
      ]),
    ];

    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(summary), "Synthèse");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(scaleSheet), "Échelle");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(segmentSheet), "Segments");

    XLSX.writeFile(wb, "tms_mediapipe_scientific_report.xlsx");
  }

  function exportPDF() {
    const data = getCurrentReport();
    const doc = new jsPDF("p", "mm", "a4");

    doc.setFillColor(5, 7, 11);
    doc.rect(0, 0, 210, 30, "F");
    doc.setTextColor(238, 245, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Rapport TMS MediaPipe scientifique", 14, 18);

    doc.setTextColor(25, 35, 55);
    doc.setFontSize(16);
    doc.text("Synthèse", 14, 44);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Score global : ${data.globalScore}/100`, 14, 56);
    doc.text(`Niveau : ${data.globalLevel}`, 14, 62);
    doc.text(`Action : ${data.globalAction}`, 14, 68);
    doc.text(`Frames : ${data.frames}`, 14, 74);
    doc.text(`FPS : ${data.fps}`, 14, 80);

    autoTable(doc, {
      startY: 92,
      theme: "grid",
      head: [["Échelle", "Niveau", "Action", "Explication"]],
      body: data.scale.map((s) => [`${s.min}-${s.max}`, s.label, s.action, s.explanation]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [5, 7, 11] },
      columnStyles: { 3: { cellWidth: 82 } },
    });

    doc.addPage();

    autoTable(doc, {
      startY: 16,
      theme: "grid",
      head: [["Segment", "Angle", "Incl.", "Score", "P90", "Exposition", "Action"]],
      body: data.segments.map((s) => [
        s.segment,
        `${s.angleMean}°`,
        `${s.inclinationMean}°`,
        `${s.score}/100`,
        `${s.p90}/100`,
        `${s.highExposure}%`,
        s.action,
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [5, 7, 11] },
    });

    doc.save("tms_mediapipe_scientific_report.pdf");
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at 10% 0%, rgba(69,231,255,.17), transparent 32%), radial-gradient(circle at 90% 0%, rgba(168,139,255,.17), transparent 32%), #05070B",
        color: C.text,
        fontFamily: "Inter, system-ui, Segoe UI, sans-serif",
        padding: 24,
      }}
    >
      <div style={{ maxWidth: 1540, margin: "0 auto", display: "grid", gap: 18 }}>
        <header
          style={{
            border: `1px solid ${C.line}`,
            borderRadius: 30,
            padding: 24,
            background: "linear-gradient(135deg, rgba(12,20,36,.96), rgba(8,13,24,.86))",
          }}
        >
          <div
            style={{
              color: C.cyan,
              fontWeight: 950,
              fontSize: 12,
              letterSpacing: 1.2,
              textTransform: "uppercase",
            }}
          >
            MediaPipe local · suivi mouvement · segments · inclinaisons · interprétation
          </div>
          <h1
            style={{
              margin: "10px 0 8px",
              fontSize: "clamp(30px, 4.4vw, 62px)",
              lineHeight: 0.95,
              letterSpacing: -2,
            }}
          >
            Analyse TMS réelle par caméra
          </h1>
          <p style={{ margin: 0, color: C.muted, lineHeight: 1.65 }}>
            Cette page est additive. Elle ne supprime pas ton module existant. Elle teste MediaPipe localement,
            suit le corps, calcule angles, inclinaisons, score segmentaire, P90, exposition élevée et recommandations.
          </p>
        </header>

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(720px, 1.3fr) minmax(390px, .7fr)",
            gap: 18,
          }}
        >
          <Card
            title="Caméra + squelette synchronisé"
            subtitle="Le canvas corrige le ratio vidéo pour que les segments suivent réellement le corps affiché."
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr auto auto auto auto",
                gap: 10,
                marginBottom: 14,
              }}
            >
              <select
                value={deviceId}
                onChange={(e) => setDeviceId(e.target.value)}
                style={{
                  border: `1px solid ${C.line}`,
                  borderRadius: 14,
                  padding: "11px 12px",
                  color: C.text,
                  background: "rgba(5,7,11,.9)",
                  outline: "none",
                }}
              >
                {devices.length ? (
                  devices.map((d, i) => (
                    <option key={d.deviceId} value={d.deviceId}>
                      {d.label || `Caméra ${i + 1}`}
                    </option>
                  ))
                ) : (
                  <option value="">Aucune caméra listée</option>
                )}
              </select>

              <Button onClick={loadDevices}>Rafraîchir</Button>
              <Button onClick={() => startCamera()}>Connecter</Button>
              <Button onClick={startVirtualCamera}>Iriun/DroidCam</Button>
              <Button onClick={initModel}>Initialiser MediaPipe</Button>
            </div>

            <div
              style={{
                border: `1px solid ${C.line}`,
                borderRadius: 16,
                padding: 12,
                background: "rgba(255,255,255,.04)",
                color: C.muted,
                marginBottom: 14,
                lineHeight: 1.6,
                fontSize: 13,
              }}
            >
              {status}
            </div>

            <div
              style={{
                position: "relative",
                height: 590,
                borderRadius: 24,
                overflow: "hidden",
                border: `1px solid ${C.line}`,
                background: "#000",
              }}
            >
              <video
                ref={videoRef}
                muted
                playsInline
                autoPlay
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  background: "#000",
                  zIndex: 1,
                }}
              />
              <canvas
                ref={canvasRef}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  pointerEvents: "none",
                  zIndex: 5,
                }}
              />
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
              <Button onClick={startTracking} disabled={!cameraReady}>
                Démarrer suivi
              </Button>
              <Button onClick={stopAndReport} disabled={!running}>
                Stop + rapport
              </Button>
              <Button onClick={stopCamera} disabled={!cameraReady}>
                Arrêter caméra
              </Button>
            </div>
          </Card>

          <div style={{ display: "grid", gap: 18 }}>
            <Card title="Diagnostic MediaPipe" subtitle="Cette zone montre pourquoi le suivi marche ou ne marche pas.">
              <div style={{ display: "grid", gap: 10 }}>
                {[
                  ["WASM", diagnostic.wasm],
                  ["Modèle", diagnostic.model],
                  ["Caméra", diagnostic.camera],
                  ["Pose", diagnostic.pose],
                  ["Landmarks", diagnostic.landmarks],
                  ["FPS", diagnostic.fps],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    style={{
                      border: `1px solid ${C.line}`,
                      borderRadius: 14,
                      padding: 10,
                      background: "rgba(255,255,255,.035)",
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                    }}
                  >
                    <span style={{ color: C.muted }}>{k}</span>
                    <strong>{String(v)}</strong>
                  </div>
                ))}
              </div>
            </Card>

            <Card title="Score live" subtitle="Pondéré : tronc, poignets et épaules comptent plus.">
              <div
                style={{
                  fontSize: 54,
                  fontWeight: 950,
                  lineHeight: 1,
                  color: globalScale.color,
                }}
              >
                {global}/100
              </div>
              <Bar value={global} color={globalScale.color} />
              <p style={{ color: C.muted, lineHeight: 1.55 }}>
                Niveau : <strong style={{ color: globalScale.color }}>{globalScale.label}</strong>
                <br />
                Action : <strong style={{ color: C.text }}>{globalScale.action}</strong>
              </p>
            </Card>
          </div>
        </section>

        <Card
          title="Échelle scientifique claire"
          subtitle="Choix de l’échelle : 0–100 permet de comparer les segments, prioriser l’action terrain, exporter vers Excel/BI, et interpréter rapidement le niveau de contrainte. Le score utilise l’écart à une posture de référence + l’inclinaison + une pondération biomécanique."
        >
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
            {SCALE.map((s) => (
              <div
                key={s.label}
                style={{
                  border: `1px solid ${s.color}`,
                  borderRadius: 18,
                  padding: 14,
                  background: "rgba(255,255,255,.035)",
                }}
              >
                <div style={{ color: s.color, fontWeight: 950, fontSize: 22 }}>
                  {s.min}-{s.max}
                </div>
                <strong>{s.label}</strong>
                <p style={{ color: C.muted, lineHeight: 1.55, fontSize: 13 }}>
                  {s.action}
                  <br />
                  {s.explanation}
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Segments, angles et inclinaisons live" subtitle="Les valeurs doivent changer immédiatement quand tu bouges.">
          {liveRows.length ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
              {liveRows.map((r) => (
                <div
                  key={r.id}
                  style={{
                    border: `1px solid ${C.line}`,
                    borderRadius: 18,
                    padding: 14,
                    background: "rgba(255,255,255,.035)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <strong>{r.label}</strong>
                    <strong style={{ color: scale(r.score).color }}>{r.score}/100</strong>
                  </div>
                  <Bar value={r.score} color={scale(r.score).color} />
                  <div style={{ color: C.muted, marginTop: 8, fontSize: 13, lineHeight: 1.55 }}>
                    Angle : <strong style={{ color: C.text }}>{r.angle ?? "--"}°</strong> ·
                    Inclinaison : <strong style={{ color: C.text }}>{r.inclination ?? "--"}°</strong> ·
                    Confiance : <strong style={{ color: C.text }}>{r.confidence}%</strong>
                    <br />
                    Niveau : <strong style={{ color: scale(r.score).color }}>{r.level}</strong> · {r.action}
                  </div>
                  <p style={{ color: C.muted, lineHeight: 1.55, fontSize: 13 }}>
                    <strong style={{ color: C.text }}>Pourquoi : </strong>{r.riskWhy}
                    <br />
                    <strong style={{ color: C.text }}>Action : </strong>{r.prevention}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: C.muted, lineHeight: 1.6 }}>
              Aucun segment analysé pour l’instant. Connecte caméra, initialise MediaPipe puis démarre le suivi.
            </p>
          )}
        </Card>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          <Button onClick={exportPDF}>Export PDF</Button>
          <Button onClick={exportExcel}>Export Excel</Button>
          <Button onClick={exportJSON}>Export JSON</Button>
        </section>

        {report ? (
          <Card title="Rapport interprétatif" subtitle={report.globalExplanation}>
            <div style={{ display: "grid", gap: 12 }}>
              {report.segments.map((s) => (
                <div
                  key={s.id}
                  style={{
                    border: `1px solid ${C.line}`,
                    borderRadius: 18,
                    padding: 14,
                    background: "rgba(255,255,255,.035)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <strong>{s.segment}</strong>
                    <strong style={{ color: scale(s.score).color }}>{s.score}/100 · {s.level}</strong>
                  </div>
                  <Bar value={s.score} color={scale(s.score).color} />
                  <p style={{ color: C.muted, lineHeight: 1.6 }}>
                    Angle moyen : {s.angleMean}° · Inclinaison moyenne : {s.inclinationMean}° ·
                    P90 : {s.p90}/100 · Exposition élevée : {s.highExposure}% ·
                    Confiance : {s.confidence}% · Détections : {s.detections}
                  </p>
                  <p style={{ lineHeight: 1.6 }}>{s.interpretation}</p>
                  <p style={{ color: C.muted, lineHeight: 1.6 }}>
                    <strong style={{ color: C.text }}>Choix justifié : </strong>{s.why}
                    <br />
                    <strong style={{ color: C.text }}>Prévention : </strong>{s.prevention}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        ) : null}
      </div>
    </main>
  );
}

