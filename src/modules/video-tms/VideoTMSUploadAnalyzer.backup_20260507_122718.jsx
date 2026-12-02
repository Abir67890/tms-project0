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
import React, { useRef, useState } from "react";
import { FilesetResolver, PoseLandmarker } from "@mediapipe/tasks-vision";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

const C = {
  bg: "#05070B",
  text: "#EEF5FF",
  muted: "#92A4C5",
  line: "rgba(176,205,255,.18)",
  cyan: "#45E7FF",
  green: "#7CFFB2",
  yellow: "#F5D061",
  orange: "#FF9A62",
  red: "#FF5C7A",
  violet: "#A88BFF",
};

const BONES = [
  [11, 12, "Épaules"],
  [11, 13, "Bras gauche"],
  [13, 15, "Avant-bras gauche"],
  [12, 14, "Bras droit"],
  [14, 16, "Avant-bras droit"],
  [11, 23, "Tronc gauche"],
  [12, 24, "Tronc droit"],
  [23, 24, "Bassin"],
  [23, 25, "Cuisse gauche"],
  [25, 27, "Jambe gauche"],
  [24, 26, "Cuisse droite"],
  [26, 28, "Jambe droite"],
];

const JOINT_ANGLES = [
  { name: "Nuque / cervicales", p: [11, 12, 0], target: 165, coef: 2 },
  { name: "Épaule gauche", p: [23, 11, 13], target: 45, coef: 1.25 },
  { name: "Épaule droite", p: [24, 12, 14], target: 45, coef: 1.25 },
  { name: "Coude gauche", p: [11, 13, 15], target: 100, coef: 1.4 },
  { name: "Coude droit", p: [12, 14, 16], target: 100, coef: 1.4 },
  { name: "Poignet gauche", p: [13, 15, 19], target: 175, coef: 2.1 },
  { name: "Poignet droit", p: [14, 16, 20], target: 175, coef: 2.1 },
  { name: "Tronc / dos lombaire", p: [11, 23, 25], target: 175, coef: 2.2 },
  { name: "Genou gauche", p: [23, 25, 27], target: 170, coef: 1.8 },
  { name: "Genou droit", p: [24, 26, 28], target: 170, coef: 1.8 },
];

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, Number.isFinite(n) ? n : 0));
}

function average(values) {
  const valid = values.filter(Number.isFinite);
  if (!valid.length) return 0;
  return Math.round(valid.reduce((a, b) => a + b, 0) / valid.length);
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

function px(p, w, h) {
  if (!p) return null;
  return { x: p.x * w, y: p.y * h, visibility: p.visibility ?? 1 };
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

function inclinationDeg(a, b) {
  if (!a || !b) return null;

  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const horizontal = Math.atan2(dy, dx) * 180 / Math.PI;

  return Math.round(Math.abs(90 - Math.abs(horizontal)));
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
  const w = ctx.measureText(text).width + 18;
  const h = size + 13;

  drawRoundRect(ctx, x - w / 2, y - h / 2, w, h, 8);
  ctx.fillStyle = "rgba(5,7,11,.88)";
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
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
  ctx.shadowBlur = 12;

  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();

  ctx.restore();
}

function drawPoint(ctx, p, color, r = 7) {
  if (!p) return;

  ctx.save();
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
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
  ctx.lineWidth = 5;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(b.x, b.y, radius, start, end);
  ctx.stroke();
  ctx.restore();

  const mid = (start + end) / 2;
  drawLabel(ctx, `${deg}°`, b.x + Math.cos(mid) * 60, b.y + Math.sin(mid) * 60, color, 12);
}

function recommendation(name) {
  const s = name.toLowerCase();

  if (s.includes("poignet")) return "Poignet neutre, réduire la force de préhension.";
  if (s.includes("coude")) return "Garder le coude proche de 90° et proche du tronc.";
  if (s.includes("épaule")) return "Réduire les bras levés et rapprocher les outils.";
  if (s.includes("tronc") || s.includes("dos")) return "Limiter flexion/torsion du dos.";
  if (s.includes("genou")) return "Réduire accroupissement et ajuster hauteur.";
  if (s.includes("nuque")) return "Remonter la zone visuelle.";

  return "Correction ergonomique ciblée.";
}

function buildReport(stats, frames, source) {
  const segments = Object.values(stats).map((s) => {
    const score = average(s.scores);
    return {
      segment: s.name,
      angle: average(s.angles),
      inclination: average(s.inclinations),
      score,
      level: riskLabel(score),
      detections: s.scores.length,
      recommendation: recommendation(s.name),
    };
  });

  const global = average(segments.map((s) => s.score));

  return {
    generatedAt: new Date().toISOString(),
    source,
    frames,
    globalScore: global,
    globalLevel: riskLabel(global),
    methods: {
      REBA: clamp(Math.round(global / 9 + 2), 1, 15),
      RULA: clamp(Math.round(global / 15 + 1), 1, 7),
      OCRA: Number(clamp(global / 18 + 1.2, 1, 9.9).toFixed(2)),
      NIOSH_LI: Number(clamp(global / 36 + 0.6, 0.4, 4.5).toFixed(2)),
    },
    segments: segments.sort((a, b) => b.score - a.score),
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
        color: disabled ? "rgba(255,255,255,.35)" : C.text,
        background: disabled
          ? "rgba(255,255,255,.05)"
          : active
          ? `linear-gradient(135deg, ${C.green}, ${C.cyan})`
          : `linear-gradient(135deg, ${C.cyan}, ${C.violet})`,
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
        <p style={{ margin: "6px 0 16px", color: C.muted, lineHeight: 1.5 }}>{subtitle}</p>
      ) : null}
      {children}
    </section>
  );
}

export default function VideoTMSUploadAnalyzer() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const landmarkerRef = useRef(null);
  const loopRef = useRef(null);
  const streamRef = useRef(null);
  const statsRef = useRef({});
  const frameRef = useRef(0);
  const lastVideoTimeRef = useRef(-1);
  const runningRef = useRef(false);

  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  const [status, setStatus] = useState("Connecte une caméra pour démarrer.");
  const [isModelReady, setIsModelReady] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [liveSegments, setLiveSegments] = useState([]);
  const [globalScore, setGlobalScore] = useState(0);
  const [report, setReport] = useState(null);

  function resetStats() {
    const next = {};
    JOINT_ANGLES.forEach((j) => {
      next[j.name] = {
        name: j.name,
        angles: [],
        inclinations: [],
        scores: [],
      };
    });
    statsRef.current = next;
    frameRef.current = 0;
    lastVideoTimeRef.current = -1;
    setLiveSegments([]);
    setGlobalScore(0);
    setReport(null);
  }

  function stopLoop() {
    runningRef.current = false;

    if (loopRef.current) {
      cancelAnimationFrame(loopRef.current);
      clearTimeout(loopRef.current);
    }

    loopRef.current = null;
    setIsRunning(false);
  }

  function stopCamera() {
    stopLoop();

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }

    streamRef.current = null;
    setIsCameraReady(false);

    const video = videoRef.current;
    if (video) {
      video.pause();
      video.srcObject = null;
    }

    setStatus("Caméra arrêtée.");
  }

  async function loadCameras() {
    try {
      const temp = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      temp.getTracks().forEach((t) => t.stop());

      const all = await navigator.mediaDevices.enumerateDevices();
      const cams = all.filter((d) => d.kind === "videoinput");

      setDevices(cams);

      if (cams.length && !selectedDeviceId) {
        setSelectedDeviceId(cams[0].deviceId);
      }

      setStatus(`${cams.length} caméra(s) détectée(s).`);
    } catch (e) {
      console.error(e);
      setStatus("Permission caméra refusée ou caméra occupée.");
    }
  }

  async function startCamera(deviceId = selectedDeviceId) {
    try {
      stopCamera();
      resetStats();

      const stream = await navigator.mediaDevices.getUserMedia({
        video: deviceId
          ? {
              deviceId: { exact: deviceId },
              width: { ideal: 640 },
              height: { ideal: 480 },
              frameRate: { ideal: 24 },
            }
          : {
              width: { ideal: 640 },
              height: { ideal: 480 },
              frameRate: { ideal: 24 },
            },
        audio: false,
      });

      streamRef.current = stream;

      const video = videoRef.current;
      video.srcObject = stream;
      video.muted = true;
      video.playsInline = true;

      await safeVideoPlay(video);

      setIsCameraReady(true);
      setStatus("Caméra live connectée. Clique Démarrer suivi live.");
    } catch (e) {
      console.error(e);
      setStatus("Erreur caméra. Ferme Iriun/DroidCam/OBS puis reconnecte.");
    }
  }

  async function startVirtualCamera() {
    await loadCameras();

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
      setStatus("Aucune caméra virtuelle trouvée. Lance Iriun/DroidCam sur téléphone + Windows puis Rafraîchir.");
      return;
    }

    setSelectedDeviceId(target.deviceId);
    await startCamera(target.deviceId);
  }

  async function initModel() {
    if (landmarkerRef.current) {
      setIsModelReady(true);
      return landmarkerRef.current;
    }

    setStatus("Chargement MediaPipe PoseLandmarker CPU...");

    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
    );

    const model = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task",
        delegate: "CPU",
      },
      runningMode: "VIDEO",
      numPoses: 1,
      minPoseDetectionConfidence: 0.45,
      minPosePresenceConfidence: 0.45,
      minTrackingConfidence: 0.45,
    });

    landmarkerRef.current = model;
    setIsModelReady(true);
    setStatus("Modèle prêt. Démarre le suivi live.");
    return model;
  }

  function drawLiveOverlay(results) {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) return;

    const rect = canvas.getBoundingClientRect();
    const w = Math.max(640, Math.round(rect.width || 640));
    const h = Math.max(480, Math.round(rect.height || 480));

    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);

    const landmarks = results?.landmarks?.[0];

    if (!landmarks) {
      ctx.fillStyle = "rgba(5,7,11,.78)";
      drawRoundRect(ctx, 24, 24, 520, 100, 18);
      ctx.fill();
      ctx.strokeStyle = C.yellow;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = C.yellow;
      ctx.font = "900 20px Inter, Arial";
      ctx.fillText("Aucun corps détecté", 48, 62);

      ctx.fillStyle = C.text;
      ctx.font = "700 14px Inter, Arial";
      ctx.fillText("Recule la caméra, montre le corps entier, améliore la lumière.", 48, 92);
      return;
    }

    const pts = landmarks.map((p) => px(p, w, h));

    BONES.forEach(([a, b, name]) => {
      const pa = pts[a];
      const pb = pts[b];

      const inc = inclinationDeg(pa, pb);
      const localScore = clamp(Math.round((inc || 0) * 1.6), 0, 100);
      const color = riskColor(localScore);

      drawLine(ctx, pa, pb, color, 8);

      if (pa && pb) {
        drawLabel(
          ctx,
          `${name} · incl ${inc ?? "--"}°`,
          (pa.x + pb.x) / 2,
          (pa.y + pb.y) / 2 - 18,
          color,
          12
        );
      }
    });

    pts.forEach((p) => drawPoint(ctx, p, C.green, 5));

    const segments = JOINT_ANGLES.map((j) => {
      const [ia, ib, ic] = j.p;

      const a = pts[ia];
      const b = pts[ib];
      const c = pts[ic];

      const deg = angle3(a, b, c);
      const inc = inclinationDeg(a, c);
      const score = deg == null ? 0 : clamp(Math.round(Math.abs(deg - j.target) * j.coef), 0, 100);
      const color = riskColor(score);

      drawPoint(ctx, b, color, 10);
      drawArc(ctx, a, b, c, color, deg);

      if (b) {
        drawLabel(
          ctx,
          `${j.name} · ${score}/100`,
          b.x,
          Math.max(28, b.y - 58),
          color,
          12
        );
      }

      if (deg !== null) {
        statsRef.current[j.name]?.angles.push(deg);
        statsRef.current[j.name]?.inclinations.push(inc);
        statsRef.current[j.name]?.scores.push(score);
      }

      return {
        name: j.name,
        angle: deg,
        inclination: inc,
        score,
        level: riskLabel(score),
      };
    });

    frameRef.current += 1;

    const global = average(segments.map((s) => s.score));
    setGlobalScore(global);
    setLiveSegments([...segments].sort((a, b) => b.score - a.score));

    ctx.fillStyle = "rgba(5,7,11,.86)";
    drawRoundRect(ctx, 18, 18, 500, 330, 20);
    ctx.fill();
    ctx.strokeStyle = C.cyan;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = C.text;
    ctx.font = "900 21px Inter, Arial";
    ctx.fillText(`Suivi live TMS: ${global}/100`, 42, 56);

    segments.slice(0, 10).forEach((s, i) => {
      const y = 90 + i * 25;
      ctx.fillStyle = riskColor(s.score);
      ctx.font = "900 14px Inter, Arial";
      ctx.fillText(
        `${s.name}: angle ${s.angle ?? "--"}° · incl ${s.inclination ?? "--"}° · ${s.score}/100`,
        42,
        y
      );
    });
  }

  async function liveLoop() {
    const video = videoRef.current;
    const model = landmarkerRef.current;

    if (!runningRef.current || !video || !model) return;

    if (video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
      loopRef.current = requestAnimationFrame(liveLoop);
      return;
    }

    try {
      const now = performance.now();
      const results = model.detectForVideo(video, now);
      drawLiveOverlay(results);
    } catch (e) {
      console.warn(e);
      setStatus("Frame ignorée : flux caméra instable.");
    }

    loopRef.current = requestAnimationFrame(liveLoop);
  }

  async function startLiveTracking() {
    if (!isCameraReady || !videoRef.current) {
      setStatus("Connecte d’abord une caméra.");
      return;
    }

    try {
      await initModel();
      resetStats();

      runningRef.current = true;
      setIsRunning(true);
      setStatus("Suivi live actif : les segments suivent tes mouvements.");

      loopRef.current = requestAnimationFrame(liveLoop);
    } catch (e) {
      console.error(e);
      setStatus("Erreur MediaPipe. Vérifie Internet pour charger le modèle.");
      setIsRunning(false);
      runningRef.current = false;
    }
  }

  function stopTrackingAndReport() {
    stopLoop();

    const r = buildReport(statsRef.current, frameRef.current, "camera-live");
    setReport(r);
    setStatus("Suivi arrêté. Rapport généré.");
  }

  function exportJSON() {
    const data = report || buildReport(statsRef.current, frameRef.current, "camera-live");
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "camera_live_tms_segments.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportExcel() {
    const data = report || buildReport(statsRef.current, frameRef.current, "camera-live");

    const wb = XLSX.utils.book_new();

    const summary = [
      ["Champ", "Valeur"],
      ["Source", data.source],
      ["Frames", data.frames],
      ["Score global", data.globalScore],
      ["Niveau global", data.globalLevel],
      ["REBA", data.methods.REBA],
      ["RULA", data.methods.RULA],
      ["OCRA", data.methods.OCRA],
      ["NIOSH LI", data.methods.NIOSH_LI],
    ];

    const segments = [
      ["Segment", "Angle moyen", "Inclinaison moyenne", "Score", "Niveau", "Détections", "Recommandation"],
      ...data.segments.map((s) => [
        s.segment,
        s.angle,
        s.inclination,
        s.score,
        s.level,
        s.detections,
        s.recommendation,
      ]),
    ];

    const ws1 = XLSX.utils.aoa_to_sheet(summary);
    const ws2 = XLSX.utils.aoa_to_sheet(segments);

    ws1["!cols"] = [{ wch: 24 }, { wch: 70 }];
    ws2["!cols"] = [
      { wch: 28 },
      { wch: 14 },
      { wch: 20 },
      { wch: 10 },
      { wch: 12 },
      { wch: 12 },
      { wch: 80 },
    ];

    XLSX.utils.book_append_sheet(wb, ws1, "Synthèse");
    XLSX.utils.book_append_sheet(wb, ws2, "Segments live");

    XLSX.writeFile(wb, "camera_live_tms_segments.xlsx");
  }

  function exportPDF() {
    const data = report || buildReport(statsRef.current, frameRef.current, "camera-live");

    const doc = new jsPDF("p", "mm", "a4");

    doc.setFillColor(5, 7, 11);
    doc.rect(0, 0, 210, 28, "F");

    doc.setTextColor(238, 245, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Rapport TMS live caméra · Segments synchronisés", 14, 17);

    doc.setTextColor(30, 42, 62);
    doc.setFontSize(18);
    doc.text("Synthèse biomécanique live", 14, 42);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Frames analysées : ${data.frames}`, 14, 54);
    doc.text(`Score global : ${data.globalScore}/100`, 14, 60);
    doc.text(`Niveau : ${data.globalLevel}`, 14, 66);
    doc.text(`REBA : ${data.methods.REBA}`, 14, 72);
    doc.text(`RULA : ${data.methods.RULA}`, 14, 78);

    autoTable(doc, {
      startY: 90,
      theme: "grid",
      head: [["Segment", "Angle", "Inclinaison", "Score", "Niveau", "Recommandation"]],
      body: data.segments.map((s) => [
        s.segment,
        `${s.angle}°`,
        `${s.inclination}°`,
        `${s.score}/100`,
        s.level,
        s.recommendation,
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [5, 7, 11] },
      columnStyles: { 5: { cellWidth: 60 } },
    });

    doc.save("camera_live_tms_segments.pdf");
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at top left, rgba(69,231,255,.18), transparent 32%), radial-gradient(circle at top right, rgba(168,139,255,.18), transparent 34%), #05070B",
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
            background:
              "linear-gradient(135deg, rgba(10,16,28,.96), rgba(10,20,38,.72))",
          }}
        >
          <div
            style={{
              color: C.cyan,
              fontWeight: 900,
              letterSpacing: 1.2,
              fontSize: 12,
              textTransform: "uppercase",
            }}
          >
            CAMERA LIVE · SYNCHRONIZED MEDIAPIPE · TMS SEGMENTS
          </div>

          <h1
            style={{
              margin: "10px 0 8px",
              fontSize: "clamp(30px, 4vw, 58px)",
              lineHeight: 0.95,
              letterSpacing: -2,
            }}
          >
            Démo visuelle synchronisée avec la caméra
          </h1>

          <p style={{ margin: 0, color: C.muted, lineHeight: 1.65 }}>
            Cette version suit les mouvements en temps réel : segments corporels,
            angles articulaires, inclinaisons, score TMS live, export PDF/Excel/JSON.
          </p>
        </header>

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(680px, 1.25fr) minmax(380px, .75fr)",
            gap: 18,
          }}
        >
          <Card
            title="Caméra live + overlay synchronisé"
            subtitle="Connecte la caméra, puis démarre le suivi live. Les segments suivent le corps en temps réel."
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr auto auto auto",
                gap: 10,
                marginBottom: 14,
              }}
            >
              <select
                value={selectedDeviceId}
                onChange={(e) => setSelectedDeviceId(e.target.value)}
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
                  <option value="">Clique Rafraîchir caméras</option>
                )}
              </select>

              <Button onClick={loadCameras}>Rafraîchir caméras</Button>
              <Button onClick={() => startCamera()}>Connecter caméra</Button>
              <Button onClick={startVirtualCamera}>Iriun / DroidCam</Button>
            </div>

            <div
              style={{
                marginBottom: 14,
                border: `1px solid ${C.line}`,
                borderRadius: 14,
                padding: "10px 12px",
                background: "rgba(255,255,255,.035)",
                color: C.muted,
                fontSize: 13,
              }}
            >
              Caméra :{" "}
              <strong style={{ color: isCameraReady ? C.green : C.yellow }}>
                {isCameraReady ? "connectée" : "non connectée"}
              </strong>{" "}
              · Modèle :{" "}
              <strong style={{ color: isModelReady ? C.green : C.yellow }}>
                {isModelReady ? "prêt" : "non chargé"}
              </strong>{" "}
              · {status}
            </div>

            <div
              style={{
                position: "relative",
                borderRadius: 24,
                overflow: "hidden",
                border: `1px solid ${C.line}`,
                background: "#000",
                height: 560,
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
                  outline: "3px solid rgba(69,231,255,.45)",
                }}
              />
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
              <Button onClick={startLiveTracking} disabled={!isCameraReady || isRunning}>
                Démarrer suivi live
              </Button>

              <Button onClick={stopTrackingAndReport} disabled={!isRunning}>
                Stop + rapport
              </Button>

              <Button onClick={stopCamera} disabled={!isCameraReady}>
                Arrêter caméra
              </Button>
            </div>
          </Card>

          <Card
            title="Angles live synchronisés"
            subtitle="Les valeurs changent avec tes mouvements devant la caméra."
          >
            <div style={{ display: "grid", gap: 12 }}>
              <div
                style={{
                  border: `1px solid ${C.line}`,
                  borderRadius: 20,
                  padding: 16,
                  background: "rgba(255,255,255,.04)",
                }}
              >
                <div style={{ color: C.muted, fontSize: 13 }}>Score TMS live</div>

                <div
                  style={{
                    fontSize: 50,
                    fontWeight: 950,
                    color: riskColor(globalScore),
                    lineHeight: 1,
                    marginTop: 8,
                  }}
                >
                  {globalScore}/100
                </div>

                <div style={{ color: C.muted, marginTop: 8 }}>
                  Frames analysées : {frameRef.current}
                </div>
              </div>

              {liveSegments.length ? (
                liveSegments.map((s) => (
                  <div
                    key={s.name}
                    style={{
                      border: `1px solid ${C.line}`,
                      borderRadius: 16,
                      padding: 12,
                      background: "rgba(255,255,255,.035)",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                      <strong>{s.name}</strong>
                      <strong style={{ color: riskColor(s.score) }}>{s.score}/100</strong>
                    </div>

                    <div style={{ color: C.muted, fontSize: 12, marginTop: 6 }}>
                      Angle : <strong style={{ color: C.text }}>{s.angle ?? "--"}°</strong> ·
                      Inclinaison : <strong style={{ color: C.text }}>{s.inclination ?? "--"}°</strong> ·
                      Niveau : <strong style={{ color: riskColor(s.score) }}>{s.level}</strong>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ color: C.muted, lineHeight: 1.6 }}>
                  Aucun segment encore détecté. Place-toi devant la caméra avec le corps entier visible,
                  puis clique <strong style={{ color: C.text }}>Démarrer suivi live</strong>.
                </div>
              )}
            </div>
          </Card>
        </section>

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 12,
          }}
        >
          <Button onClick={exportPDF}>Export PDF</Button>
          <Button onClick={exportExcel}>Export Excel</Button>
          <Button onClick={exportJSON}>Export JSON</Button>
        </section>

        {report ? (
          <Card title="Rapport live généré" subtitle="Synthèse issue des frames caméra réellement analysées.">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: 12,
                marginBottom: 16,
              }}
            >
              {[
                ["Score global", `${report.globalScore}/100`],
                ["Niveau", report.globalLevel],
                ["Frames", report.frames],
                ["REBA", report.methods.REBA],
              ].map(([label, value]) => (
                <div
                  key={label}
                  style={{
                    border: `1px solid ${C.line}`,
                    borderRadius: 18,
                    padding: 14,
                    background: "rgba(255,255,255,.035)",
                  }}
                >
                  <div style={{ color: C.muted, fontSize: 12 }}>{label}</div>
                  <strong style={{ fontSize: 22 }}>{value}</strong>
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gap: 10 }}>
              {report.segments.map((s) => (
                <div
                  key={s.segment}
                  style={{
                    border: `1px solid ${C.line}`,
                    borderRadius: 16,
                    padding: 12,
                    background: "rgba(255,255,255,.035)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <strong>{s.segment}</strong>
                    <strong style={{ color: riskColor(s.score) }}>
                      {s.score}/100 · {s.level}
                    </strong>
                  </div>

                  <div style={{ color: C.muted, marginTop: 6, fontSize: 13 }}>
                    Angle moyen : {s.angle}° · Inclinaison moyenne : {s.inclination}° · Détections : {s.detections}
                  </div>

                  <p style={{ margin: "8px 0 0", lineHeight: 1.5 }}>
                    {s.recommendation}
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

