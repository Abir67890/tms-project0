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

const C = {
  bg: "#05070b",
  card: "rgba(10,16,30,.94)",
  card2: "rgba(14,24,44,.92)",
  text: "#eef5ff",
  muted: "#9badc9",
  line: "rgba(180,210,255,.18)",
  cyan: "#45e7ff",
  green: "#7cffb2",
  yellow: "#f5d061",
  orange: "#ff9a62",
  red: "#ff5c7a",
  violet: "#a88bff",
};

const L = {
  nose: 0,
  leftEyeInner: 1,
  leftEye: 2,
  leftEyeOuter: 3,
  rightEyeInner: 4,
  rightEye: 5,
  rightEyeOuter: 6,
  leftEar: 7,
  rightEar: 8,
  mouthLeft: 9,
  mouthRight: 10,
  leftShoulder: 11,
  rightShoulder: 12,
  leftElbow: 13,
  rightElbow: 14,
  leftWrist: 15,
  rightWrist: 16,
  leftPinky: 17,
  rightPinky: 18,
  leftIndex: 19,
  rightIndex: 20,
  leftThumb: 21,
  rightThumb: 22,
  leftHip: 23,
  rightHip: 24,
  leftKnee: 25,
  rightKnee: 26,
  leftAnkle: 27,
  rightAnkle: 28,
  leftHeel: 29,
  rightHeel: 30,
  leftFootIndex: 31,
  rightFootIndex: 32,
};

const BONES = [
  [L.leftShoulder, L.rightShoulder, "ligne épaules"],
  [L.leftShoulder, L.leftElbow, "bras gauche"],
  [L.leftElbow, L.leftWrist, "avant-bras gauche"],
  [L.rightShoulder, L.rightElbow, "bras droit"],
  [L.rightElbow, L.rightWrist, "avant-bras droit"],
  [L.leftShoulder, L.leftHip, "tronc gauche"],
  [L.rightShoulder, L.rightHip, "tronc droit"],
  [L.leftHip, L.rightHip, "bassin"],
  [L.leftHip, L.leftKnee, "cuisse gauche"],
  [L.leftKnee, L.leftAnkle, "jambe gauche"],
  [L.rightHip, L.rightKnee, "cuisse droite"],
  [L.rightKnee, L.rightAnkle, "jambe droite"],
];

const ANALYTIC_SEGMENTS = [
  {
    id: "neck",
    label: "Nuque / cervicales",
    points: [L.leftShoulder, L.rightShoulder, L.nose],
    neutral: 165,
    coefficient: 2.0,
    weight: 1.2,
    reference: "Angle tête-épaules proche de l’alignement.",
    interpretation:
      "Une flexion cervicale prolongée augmente la fatigue de la nuque et des trapèzes.",
    action:
      "Remonter la zone visuelle, rapprocher l’écran ou la pièce observée, éviter la tête penchée.",
  },
  {
    id: "leftShoulder",
    label: "Épaule gauche",
    points: [L.leftHip, L.leftShoulder, L.leftElbow],
    neutral: 45,
    coefficient: 1.45,
    weight: 1.25,
    reference: "Bras proche du tronc et élévation limitée.",
    interpretation:
      "L’élévation ou l’abduction du bras augmente la charge statique sur l’épaule.",
    action:
      "Rapprocher la matière, baisser ou ajuster la hauteur, réduire les gestes bras levés.",
  },
  {
    id: "rightShoulder",
    label: "Épaule droite",
    points: [L.rightHip, L.rightShoulder, L.rightElbow],
    neutral: 45,
    coefficient: 1.45,
    weight: 1.25,
    reference: "Bras proche du tronc et élévation limitée.",
    interpretation:
      "Un bras éloigné du tronc augmente les contraintes sur l’épaule et le trapèze.",
    action:
      "Rapprocher l’outil, réduire la distance d’atteinte, éviter l’extension prolongée.",
  },
  {
    id: "leftElbow",
    label: "Coude gauche",
    points: [L.leftShoulder, L.leftElbow, L.leftWrist],
    neutral: 100,
    coefficient: 1.25,
    weight: 0.9,
    reference: "Zone fonctionnelle proche de 90° à 110°.",
    interpretation:
      "Les amplitudes extrêmes répétées fatiguent l’avant-bras et peuvent modifier la posture de l’épaule.",
    action:
      "Stabiliser l’avant-bras, régler la hauteur de travail, éviter l’extension excessive.",
  },
  {
    id: "rightElbow",
    label: "Coude droit",
    points: [L.rightShoulder, L.rightElbow, L.rightWrist],
    neutral: 100,
    coefficient: 1.25,
    weight: 0.9,
    reference: "Zone fonctionnelle proche de 90° à 110°.",
    interpretation:
      "Un coude trop fermé ou trop ouvert augmente l’effort de compensation sur le membre supérieur.",
    action:
      "Garder le coude proche du tronc, rapprocher les objets manipulés.",
  },
  {
    id: "leftWrist",
    label: "Poignet gauche",
    points: [L.leftElbow, L.leftWrist, L.leftIndex],
    neutral: 175,
    coefficient: 2.2,
    weight: 1.45,
    reference: "Poignet proche de l’axe avant-bras-main.",
    interpretation:
      "Flexion, extension ou déviation répétée du poignet favorise tendinites et canal carpien.",
    action:
      "Aligner main-outil-avant-bras, réduire la force de préhension, garder le poignet neutre.",
  },
  {
    id: "rightWrist",
    label: "Poignet droit",
    points: [L.rightElbow, L.rightWrist, L.rightIndex],
    neutral: 175,
    coefficient: 2.2,
    weight: 1.45,
    reference: "Poignet proche de l’axe avant-bras-main.",
    interpretation:
      "Les déviations répétées du poignet sont critiques dans les tâches fines et rapides.",
    action:
      "Changer l’orientation de l’outil, réduire la torsion et la force de serrage.",
  },
  {
    id: "trunk",
    label: "Tronc / lombaires",
    points: [L.leftShoulder, L.leftHip, L.leftKnee],
    neutral: 175,
    coefficient: 2.3,
    weight: 1.65,
    reference: "Tronc proche de la verticale, sans flexion lombaire forte.",
    interpretation:
      "La flexion du tronc augmente la charge lombaire, surtout si elle est maintenue ou répétée.",
    action:
      "Rapprocher la charge, ajuster la hauteur, éviter flexion + torsion simultanées.",
  },
  {
    id: "leftKnee",
    label: "Genou gauche",
    points: [L.leftHip, L.leftKnee, L.leftAnkle],
    neutral: 170,
    coefficient: 1.45,
    weight: 0.8,
    reference: "Genou proche de l’extension fonctionnelle debout.",
    interpretation:
      "La flexion prolongée du genou est problématique dans les postures basses ou instables.",
    action:
      "Éviter l’accroupissement prolongé, adapter la hauteur et les appuis.",
  },
  {
    id: "rightKnee",
    label: "Genou droit",
    points: [L.rightHip, L.rightKnee, L.rightAnkle],
    neutral: 170,
    coefficient: 1.45,
    weight: 0.8,
    reference: "Genou proche de l’extension fonctionnelle debout.",
    interpretation:
      "La flexion répétée ou maintenue augmente la contrainte articulaire.",
    action:
      "Stabiliser les appuis, réduire les postures basses, alterner les positions.",
  },
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : 0));
}

function mean(values) {
  const v = values.filter(Number.isFinite);
  if (!v.length) return 0;
  return Math.round(v.reduce((a, b) => a + b, 0) / v.length);
}

function risk(score) {
  if (score >= 75) return { label: "Critique", color: C.red, action: "Action immédiate" };
  if (score >= 50) return { label: "Élevé", color: C.orange, action: "Correction prioritaire" };
  if (score >= 25) return { label: "Modéré", color: C.yellow, action: "Correction souhaitable" };
  return { label: "Faible", color: C.green, action: "Surveillance" };
}

function angle3(a, b, c) {
  if (!a || !b || !c) return null;
  const ab = { x: a.x - b.x, y: a.y - b.y };
  const cb = { x: c.x - b.x, y: c.y - b.y };
  const dot = ab.x * cb.x + ab.y * cb.y;
  const magA = Math.hypot(ab.x, ab.y);
  const magC = Math.hypot(cb.x, cb.y);
  if (!magA || !magC) return null;
  const cos = clamp(dot / (magA * magC), -1, 1);
  return Math.round((Math.acos(cos) * 180) / Math.PI);
}

function inclination(a, b) {
  if (!a || !b) return null;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const angleFromHorizontal = (Math.atan2(dy, dx) * 180) / Math.PI;
  return Math.round(Math.abs(90 - Math.abs(angleFromHorizontal)));
}

function distance(a, b) {
  if (!a || !b) return 0;
  return Math.round(Math.hypot(a.x - b.x, a.y - b.y));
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

function drawLabel(ctx, text, x, y, color) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return;
  ctx.save();
  ctx.font = "900 12px Inter, Arial";
  const width = ctx.measureText(text).width + 18;
  drawRoundRect(ctx, x - width / 2, y - 14, width, 28, 8);
  ctx.fillStyle = "rgba(5,7,11,.88)";
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
  ctx.restore();
}

function scoreSegment(segment, angleValue, inclinationValue) {
  if (angleValue === null) return 0;
  const deviation = Math.abs(angleValue - segment.neutral);
  const anglePenalty = deviation * segment.coefficient;
  const inclinationPenalty =
    inclinationValue === null ? 0 : clamp((inclinationValue - 12) * 0.45, 0, 22);
  return clamp(Math.round(anglePenalty + inclinationPenalty), 0, 100);
}

function createStats() {
  const stats = {};
  ANALYTIC_SEGMENTS.forEach((s) => {
    stats[s.id] = {
      angles: [],
      inclinations: [],
      scores: [],
      visibility: [],
    };
  });
  return stats;
}

function mapPoint(lm, video, canvas) {
  const cw = canvas.width;
  const ch = canvas.height;
  const vw = video.videoWidth || cw;
  const vh = video.videoHeight || ch;

  const scale = Math.min(cw / vw, ch / vh);
  const drawW = vw * scale;
  const drawH = vh * scale;
  const ox = (cw - drawW) / 2;
  const oy = (ch - drawH) / 2;

  return {
    x: ox + lm.x * drawW,
    y: oy + lm.y * drawH,
    z: lm.z || 0,
    visibility: Math.round((lm.visibility ?? lm.presence ?? 1) * 100),
  };
}

function Button({ children, onClick, disabled, active }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        border: `1px solid ${C.line}`,
        borderRadius: 14,
        padding: "11px 14px",
        color: disabled ? "rgba(255,255,255,.35)" : active ? "#061015" : C.text,
        background: disabled
          ? "rgba(255,255,255,.05)"
          : active
          ? `linear-gradient(135deg, ${C.green}, ${C.cyan})`
          : "linear-gradient(135deg, rgba(69,231,255,.20), rgba(168,139,255,.18))",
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
        background: "linear-gradient(145deg, rgba(13,22,38,.96), rgba(7,11,20,.92))",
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
    <div style={{ height: 8, borderRadius: 99, background: "rgba(255,255,255,.08)", overflow: "hidden", marginTop: 8 }}>
      <div style={{ width: `${clamp(value, 0, 100)}%`, height: "100%", borderRadius: 99, background: color }} />
    </div>
  );
}

export default function SkeletonMotionLab() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const landmarkerRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const statsRef = useRef(createStats());
  const frameRef = useRef(0);
  const lastTickRef = useRef(performance.now());
  const fpsRef = useRef(0);
  const runningRef = useRef(false);

  const [devices, setDevices] = useState([]);
  const [deviceId, setDeviceId] = useState("");
  const [status, setStatus] = useState("Clique Rafraîchir, puis Connecter caméra.");
  const [cameraReady, setCameraReady] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [running, setRunning] = useState(false);
  const [poseState, setPoseState] = useState({
    detected: false,
    landmarks: 0,
    fps: 0,
    frames: 0,
    video: "non connectée",
  });
  const [rows, setRows] = useState([]);
  const [globalScore, setGlobalScore] = useState(0);

  const globalRisk = useMemo(() => risk(globalScore), [globalScore]);

  function resetAnalysis() {
    statsRef.current = createStats();
    frameRef.current = 0;
    fpsRef.current = 0;
    setRows([]);
    setGlobalScore(0);
    setPoseState((p) => ({
      ...p,
      detected: false,
      landmarks: 0,
      fps: 0,
      frames: 0,
    }));
  }

  async function refreshCameras() {
    try {
      const temp = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      temp.getTracks().forEach((t) => t.stop());

      const all = await navigator.mediaDevices.enumerateDevices();
      const cams = all.filter((d) => d.kind === "videoinput");

      setDevices(cams);
      if (cams[0] && !deviceId) setDeviceId(cams[0].deviceId);

      setStatus(`${cams.length} caméra(s) détectée(s). Choisis la bonne caméra puis clique Connecter.`);
    } catch (e) {
      console.error(e);
      setStatus("Permission caméra refusée ou caméra occupée.");
    }
  }

  async function connectCamera(selected = deviceId) {
    try {
      stopTracking();

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }

      resetAnalysis();

      const stream = await navigator.mediaDevices.getUserMedia({
        video: selected
          ? {
              deviceId: { exact: selected },
              width: { ideal: 1280 },
              height: { ideal: 720 },
              frameRate: { ideal: 30 },
            }
          : {
              width: { ideal: 1280 },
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

      await new Promise((resolve) => {
        video.onloadedmetadata = resolve;
      });

      await safeVideoPlay(video);

      setCameraReady(true);
      setPoseState((p) => ({
        ...p,
        video: `${video.videoWidth} × ${video.videoHeight}`,
      }));
      setStatus("Caméra connectée. Clique Charger MediaPipe puis Démarrer analyse.");
    } catch (e) {
      console.error(e);
      setStatus("Erreur caméra. Essaie HP HD Camera ou Iriun/DroidCam.");
      setCameraReady(false);
    }
  }

  async function connectVirtualCamera() {
    await refreshCameras();
    const all = await navigator.mediaDevices.enumerateDevices();
    const cams = all.filter((d) => d.kind === "videoinput");

    const target = cams.find((d) => {
      const label = (d.label || "").toLowerCase();
      return (
        label.includes("iriun") ||
        label.includes("droidcam") ||
        label.includes("obs") ||
        label.includes("virtual")
      );
    });

    if (!target) {
      setStatus("Aucune caméra virtuelle trouvée. Lance Iriun/DroidCam puis réessaie.");
      return;
    }

    setDeviceId(target.deviceId);
    await connectCamera(target.deviceId);
  }

  async function loadMediaPipe() {
    try {
      setStatus("Chargement MediaPipe local CPU...");

      const vision = await FilesetResolver.forVisionTasks("/mediapipe/wasm");

      const model = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: "/mediapipe/models/pose_landmarker_lite.task",
          delegate: "CPU",
        },
        runningMode: "VIDEO",
        numPoses: 1,
        minPoseDetectionConfidence: 0.25,
        minPosePresenceConfidence: 0.25,
        minTrackingConfidence: 0.25,
      });

      landmarkerRef.current = model;
      setModelReady(true);
      setStatus("MediaPipe chargé. Clique Démarrer analyse.");
    } catch (e) {
      console.error(e);
      setModelReady(false);
      setStatus("MediaPipe ne charge pas. Vérifie public/mediapipe/wasm et public/mediapipe/models.");
    }
  }

  function stopTracking() {
    runningRef.current = false;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    setRunning(false);
  }

  function stopCamera() {
    stopTracking();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }
    streamRef.current = null;

    const video = videoRef.current;
    if (video) {
      video.pause();
      video.srcObject = null;
    }

    setCameraReady(false);
    setStatus("Caméra arrêtée.");
  }

  function drawNoPose(ctx, canvas) {
    ctx.fillStyle = "rgba(5,7,11,.86)";
    drawRoundRect(ctx, 24, 24, 560, 110, 18);
    ctx.fill();
    ctx.strokeStyle = C.yellow;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = C.yellow;
    ctx.font = "900 22px Inter, Arial";
    ctx.fillText("Aucun corps détecté", 48, 64);

    ctx.fillStyle = C.text;
    ctx.font = "700 14px Inter, Arial";
    ctx.fillText("Montre tête + épaules + tronc + bras. Recule et améliore la lumière.", 48, 96);

    ctx.fillStyle = "rgba(255,255,255,.08)";
    ctx.strokeStyle = "rgba(255,255,255,.20)";
    ctx.setLineDash([8, 8]);
    ctx.strokeRect(canvas.width * 0.28, canvas.height * 0.12, canvas.width * 0.44, canvas.height * 0.76);
    ctx.setLineDash([]);
  }

  function analyzeFrame(results) {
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
      drawNoPose(ctx, canvas);
      setPoseState((p) => ({
        ...p,
        detected: false,
        landmarks: 0,
        fps: fpsRef.current,
        frames: frameRef.current,
      }));
      return;
    }

    const pts = landmarks.map((lm) => mapPoint(lm, video, canvas));

    BONES.forEach(([aIndex, bIndex, label]) => {
      const a = pts[aIndex];
      const b = pts[bIndex];
      if (!a || !b) return;

      const inc = inclination(a, b) ?? 0;
      const localScore = clamp(Math.round(inc * 1.25), 0, 100);
      const localRisk = risk(localScore);

      ctx.save();
      ctx.strokeStyle = localRisk.color;
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.shadowColor = localRisk.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.restore();

      drawLabel(ctx, `${label} · ${inc}°`, (a.x + b.x) / 2, (a.y + b.y) / 2 - 18, localRisk.color);
    });

    pts.forEach((p) => {
      ctx.save();
      ctx.fillStyle = p.visibility >= 50 ? C.green : C.yellow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    const currentRows = ANALYTIC_SEGMENTS.map((segment) => {
      const [ia, ib, ic] = segment.points;
      const a = pts[ia];
      const b = pts[ib];
      const c = pts[ic];

      const angleValue = angle3(a, b, c);
      const inclinationValue = inclination(a, c);
      const lengthPx = distance(a, c);
      const score = scoreSegment(segment, angleValue, inclinationValue);
      const r = risk(score);
      const visibility = mean([a?.visibility ?? 0, b?.visibility ?? 0, c?.visibility ?? 0]);

      if (angleValue !== null) {
        statsRef.current[segment.id].angles.push(angleValue);
        statsRef.current[segment.id].inclinations.push(inclinationValue ?? 0);
        statsRef.current[segment.id].scores.push(score);
        statsRef.current[segment.id].visibility.push(visibility);
      }

      if (b) {
        ctx.save();
        ctx.fillStyle = r.color;
        ctx.shadowColor = r.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        drawLabel(ctx, `${segment.label}: ${angleValue ?? "--"}° · ${score}/100`, b.x, Math.max(30, b.y - 58), r.color);
      }

      return {
        ...segment,
        angle: angleValue,
        inclination: inclinationValue,
        lengthPx,
        score,
        riskLabel: r.label,
        riskAction: r.action,
        color: r.color,
        visibility,
      };
    });

    const weightedNumerator = currentRows.reduce((sum, row) => sum + row.score * row.weight, 0);
    const weightedDenominator = currentRows.reduce((sum, row) => sum + row.weight, 0);
    const global = Math.round(weightedNumerator / weightedDenominator);

    const now = performance.now();
    const dt = now - lastTickRef.current;
    if (dt >= 200) {
      fpsRef.current = Math.round(1000 / Math.max(1, dt));
      lastTickRef.current = now;
    }

    frameRef.current += 1;

    setRows([...currentRows].sort((a, b) => b.score - a.score));
    setGlobalScore(global);
    setPoseState((p) => ({
      ...p,
      detected: true,
      landmarks: landmarks.length,
      fps: fpsRef.current,
      frames: frameRef.current,
    }));

    const gr = risk(global);

    ctx.fillStyle = "rgba(5,7,11,.88)";
    drawRoundRect(ctx, 18, 18, 610, 348, 20);
    ctx.fill();
    ctx.strokeStyle = gr.color;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = C.text;
    ctx.font = "900 23px Inter, Arial";
    ctx.fillText(`Squelette détecté · Score TMS ${global}/100`, 42, 58);

    ctx.fillStyle = gr.color;
    ctx.font = "900 15px Inter, Arial";
    ctx.fillText(`${gr.label} · ${gr.action}`, 42, 86);

    ctx.fillStyle = C.muted;
    ctx.font = "700 13px Inter, Arial";
    ctx.fillText(`Landmarks: ${landmarks.length} · FPS: ${fpsRef.current} · Frames: ${frameRef.current}`, 42, 112);

    currentRows.slice(0, 9).forEach((row, i) => {
      const y = 146 + i * 24;
      ctx.fillStyle = row.color;
      ctx.font = "900 13px Inter, Arial";
      ctx.fillText(
        `${row.label}: angle ${row.angle ?? "--"}° · incl ${row.inclination ?? "--"}° · pos ${row.lengthPx}px · ${row.score}/100`,
        42,
        y
      );
    });
  }

  function loop() {
    if (!runningRef.current) return;

    const video = videoRef.current;
    const model = landmarkerRef.current;

    if (!video || !model) {
      stopTracking();
      return;
    }

    try {
      if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
        const results = model.detectForVideo(video, performance.now());
        analyzeFrame(results);
      }
    } catch (e) {
      console.warn(e);
      setStatus("Erreur frame MediaPipe. Le loop continue.");
    }

    rafRef.current = requestAnimationFrame(loop);
  }

  async function startAnalysis() {
    if (!cameraReady) {
      setStatus("Connecte la caméra avant de démarrer.");
      return;
    }

    if (!modelReady || !landmarkerRef.current) {
      await loadMediaPipe();
    }

    if (!landmarkerRef.current) {
      setStatus("MediaPipe n’est pas prêt.");
      return;
    }

    resetAnalysis();
    runningRef.current = true;
    setRunning(true);
    setStatus("Analyse active : bouge devant la caméra, les segments doivent changer.");
    rafRef.current = requestAnimationFrame(loop);
  }

  function exportJSON() {
    const payload = {
      generatedAt: new Date().toISOString(),
      frames: frameRef.current,
      fps: fpsRef.current,
      globalScore,
      globalRisk: globalRisk.label,
      scale: [
        { range: "0-24", level: "Faible", meaning: "posture proche du neutre" },
        { range: "25-49", level: "Modéré", meaning: "correction souhaitable" },
        { range: "50-74", level: "Élevé", meaning: "action prioritaire" },
        { range: "75-100", level: "Critique", meaning: "action immédiate" },
      ],
      segments: rows.map((r) => ({
        id: r.id,
        label: r.label,
        angle: r.angle,
        inclination: r.inclination,
        positionLengthPx: r.lengthPx,
        score: r.score,
        risk: r.riskLabel,
        action: r.riskAction,
        visibility: r.visibility,
        reference: r.reference,
        interpretation: r.interpretation,
        prevention: r.action,
      })),
      history: Object.fromEntries(
        Object.entries(statsRef.current).map(([id, s]) => [
          id,
          {
            angleMean: mean(s.angles),
            inclinationMean: mean(s.inclinations),
            scoreMean: mean(s.scores),
            visibilityMean: mean(s.visibility),
            samples: s.scores.length,
          },
        ])
      ),
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ergoai_skeleton_motion_analysis.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at 10% 0%, rgba(69,231,255,.16), transparent 32%), radial-gradient(circle at 90% 0%, rgba(168,139,255,.16), transparent 32%), #05070b",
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
              letterSpacing: 1.2,
              textTransform: "uppercase",
              fontSize: 12,
            }}
          >
            ErgoAI Skeleton Motion Lab · MediaPipe 2D CPU · sans WebGL
          </div>

          <h1
            style={{
              margin: "10px 0 8px",
              fontSize: "clamp(32px, 4.5vw, 64px)",
              lineHeight: 0.95,
              letterSpacing: -2,
            }}
          >
            Squelette analytique des mouvements
          </h1>

          <p style={{ margin: 0, color: C.muted, lineHeight: 1.65 }}>
            Workflow : caméra → 33 landmarks MediaPipe → squelette 2D → segments corporels →
            angles articulaires → inclinaisons → positions → score TMS et interprétation ergonomique.
          </p>
        </header>

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(720px, 1.25fr) minmax(390px, .75fr)",
            gap: 18,
          }}
        >
          <Card
            title="Caméra + squelette"
            subtitle="Le squelette doit apparaître directement sur la vidéo. Aucun WebGL, seulement canvas 2D."
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(240px, 1fr) auto auto auto auto",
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
                  background: "rgba(5,7,11,.92)",
                }}
              >
                {devices.length ? (
                  devices.map((d, i) => (
                    <option key={d.deviceId} value={d.deviceId}>
                      {d.label || `Caméra ${i + 1}`}
                    </option>
                  ))
                ) : (
                  <option value="">Rafraîchir caméras</option>
                )}
              </select>

              <Button onClick={refreshCameras}>Rafraîchir</Button>
              <Button onClick={() => connectCamera()}>Connecter</Button>
              <Button onClick={connectVirtualCamera}>Iriun/DroidCam</Button>
              <Button onClick={loadMediaPipe}>Charger MediaPipe</Button>
            </div>

            <div
              style={{
                border: `1px solid ${C.line}`,
                borderRadius: 16,
                padding: 12,
                background: "rgba(255,255,255,.04)",
                color: C.muted,
                marginBottom: 14,
                lineHeight: 1.55,
              }}
            >
              {status}
            </div>

            <div
              style={{
                position: "relative",
                height: 620,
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
              <Button onClick={startAnalysis} disabled={!cameraReady} active>
                Démarrer analyse squelette
              </Button>
              <Button onClick={stopTracking} disabled={!running}>
                Stop analyse
              </Button>
              <Button onClick={stopCamera} disabled={!cameraReady}>
                Arrêter caméra
              </Button>
              <Button onClick={exportJSON}>
                Export JSON
              </Button>
            </div>
          </Card>

          <div style={{ display: "grid", gap: 18 }}>
            <Card title="Diagnostic live" subtitle="Si Pose = détectée et Landmarks = 33, le suivi fonctionne.">
              <div style={{ display: "grid", gap: 10 }}>
                {[
                  ["Caméra", cameraReady ? "connectée" : "non connectée"],
                  ["Vidéo", poseState.video],
                  ["MediaPipe", modelReady ? "chargé" : "non chargé"],
                  ["Pose", poseState.detected ? "détectée" : "aucune"],
                  ["Landmarks", poseState.landmarks],
                  ["FPS", poseState.fps],
                  ["Frames", poseState.frames],
                ].map(([label, value]) => (
                  <div
                    key={label}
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
                    <span style={{ color: C.muted }}>{label}</span>
                    <strong>{String(value)}</strong>
                  </div>
                ))}
              </div>
            </Card>

            <Card title="Score TMS global" subtitle="Score pondéré : tronc, poignets et épaules ont plus de poids.">
              <div style={{ fontSize: 56, fontWeight: 950, lineHeight: 1, color: globalRisk.color }}>
                {globalScore}/100
              </div>
              <Bar value={globalScore} color={globalRisk.color} />
              <p style={{ color: C.muted, lineHeight: 1.55 }}>
                Niveau : <strong style={{ color: globalRisk.color }}>{globalRisk.label}</strong>
                <br />
                Action : <strong style={{ color: C.text }}>{globalRisk.action}</strong>
              </p>
            </Card>
          </div>
        </section>

        <Card
          title="Analyse segmentaire : angles, inclinaisons et positions"
          subtitle="Chaque ligne est calculée depuis les landmarks détectés par MediaPipe."
        >
          {rows.length ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
              {rows.map((row) => (
                <div
                  key={row.id}
                  style={{
                    border: `1px solid ${C.line}`,
                    borderRadius: 18,
                    padding: 14,
                    background: "rgba(255,255,255,.035)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <strong>{row.label}</strong>
                    <strong style={{ color: row.color }}>{row.score}/100</strong>
                  </div>

                  <Bar value={row.score} color={row.color} />

                  <div style={{ color: C.muted, marginTop: 8, fontSize: 13, lineHeight: 1.55 }}>
                    Angle : <strong style={{ color: C.text }}>{row.angle ?? "--"}°</strong> ·{" "}
                    Inclinaison : <strong style={{ color: C.text }}>{row.inclination ?? "--"}°</strong> ·{" "}
                    Position : <strong style={{ color: C.text }}>{row.lengthPx}px</strong> ·{" "}
                    Visibilité : <strong style={{ color: C.text }}>{row.visibility}%</strong>
                  </div>

                  <p style={{ color: C.muted, lineHeight: 1.55, margin: "10px 0 0" }}>
                    <strong style={{ color: C.text }}>Référence : </strong>
                    {row.reference}
                    <br />
                    <strong style={{ color: C.text }}>Interprétation : </strong>
                    {row.interpretation}
                    <br />
                    <strong style={{ color: C.text }}>Correction : </strong>
                    {row.action}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: C.muted, lineHeight: 1.6 }}>
              Aucun segment encore détecté. Clique : Rafraîchir → Connecter → Charger MediaPipe → Démarrer analyse.
              Mets-toi devant la caméra avec tête, épaules, bras et tronc visibles.
            </p>
          )}
        </Card>

        <Card
          title="Échelle utilisée"
          subtitle="L’échelle 0–100 est choisie parce qu’elle est lisible, comparable entre segments, exportable, et facile à prioriser sur le terrain."
        >
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
            {[
              ["0–24", "Faible", C.green, "Posture proche du neutre."],
              ["25–49", "Modéré", C.yellow, "Déviation visible, correction souhaitable."],
              ["50–74", "Élevé", C.orange, "Contrainte importante, action prioritaire."],
              ["75–100", "Critique", C.red, "Contrainte forte, action immédiate."],
            ].map(([range, label, color, desc]) => (
              <div
                key={range}
                style={{
                  border: `1px solid ${color}`,
                  borderRadius: 18,
                  padding: 14,
                  background: "rgba(255,255,255,.035)",
                }}
              >
                <div style={{ color, fontSize: 22, fontWeight: 950 }}>{range}</div>
                <strong>{label}</strong>
                <p style={{ color: C.muted, lineHeight: 1.55 }}>{desc}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </main>
  );
}

