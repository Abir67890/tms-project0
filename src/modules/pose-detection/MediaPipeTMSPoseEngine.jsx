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
import { useEffect, useMemo, useRef, useState } from "react";
import { FilesetResolver, PoseLandmarker } from "@mediapipe/tasks-vision";

const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task";

const WASM_URL =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm";

const POSE_CONNECTIONS = [
  [11, 12],
  [11, 13],
  [13, 15],
  [12, 14],
  [14, 16],
  [11, 23],
  [12, 24],
  [23, 24],
  [23, 25],
  [25, 27],
  [24, 26],
  [26, 28],
  [27, 31],
  [28, 32],
  [15, 17],
  [16, 18],
  [0, 11],
  [0, 12],
];

const LANDMARKS = {
  nose: 0,
  leftShoulder: 11,
  rightShoulder: 12,
  leftElbow: 13,
  rightElbow: 14,
  leftWrist: 15,
  rightWrist: 16,
  leftHip: 23,
  rightHip: 24,
  leftKnee: 25,
  rightKnee: 26,
  leftAnkle: 27,
  rightAnkle: 28,
};

function clamp(value, min = 0, max = 100) {
  const n = Number(value);
  return Math.max(min, Math.min(max, Number.isFinite(n) ? n : 0));
}

function angleBetween(a, b, c) {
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

function lineAngle(a, b) {
  if (!a || !b) return null;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.round(Math.abs((Math.atan2(dx, dy) * 180) / Math.PI));
}

function midpoint(a, b) {
  if (!a || !b) return null;
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    z: ((a.z || 0) + (b.z || 0)) / 2,
  };
}

function getAngles(lm) {
  if (!lm) {
    return {
      neck: null,
      trunk: null,
      shoulderLeft: null,
      shoulderRight: null,
      elbowLeft: null,
      elbowRight: null,
      hipLeft: null,
      hipRight: null,
      kneeLeft: null,
      kneeRight: null,
      asymmetry: null,
    };
  }

  const nose = lm[LANDMARKS.nose];
  const ls = lm[LANDMARKS.leftShoulder];
  const rs = lm[LANDMARKS.rightShoulder];
  const le = lm[LANDMARKS.leftElbow];
  const re = lm[LANDMARKS.rightElbow];
  const lw = lm[LANDMARKS.leftWrist];
  const rw = lm[LANDMARKS.rightWrist];
  const lh = lm[LANDMARKS.leftHip];
  const rh = lm[LANDMARKS.rightHip];
  const lk = lm[LANDMARKS.leftKnee];
  const rk = lm[LANDMARKS.rightKnee];
  const la = lm[LANDMARKS.leftAnkle];
  const ra = lm[LANDMARKS.rightAnkle];

  const shoulderMid = midpoint(ls, rs);
  const hipMid = midpoint(lh, rh);

  const trunk = lineAngle(shoulderMid, hipMid);
  const neck = angleBetween(hipMid, shoulderMid, nose);

  const shoulderLeft = angleBetween(lh, ls, le);
  const shoulderRight = angleBetween(rh, rs, re);

  const elbowLeft = angleBetween(ls, le, lw);
  const elbowRight = angleBetween(rs, re, rw);

  const hipLeft = angleBetween(ls, lh, lk);
  const hipRight = angleBetween(rs, rh, rk);

  const kneeLeft = angleBetween(lh, lk, la);
  const kneeRight = angleBetween(rh, rk, ra);

  const asymmetry =
    shoulderLeft != null && shoulderRight != null
      ? Math.round(Math.abs(shoulderLeft - shoulderRight))
      : null;

  return {
    neck,
    trunk,
    shoulderLeft,
    shoulderRight,
    elbowLeft,
    elbowRight,
    hipLeft,
    hipRight,
    kneeLeft,
    kneeRight,
    asymmetry,
  };
}

function scoreAngles(a) {
  const neck = a.neck == null ? 0 : clamp(Math.abs(a.neck - 170) * 1.4);
  const trunk = a.trunk == null ? 0 : clamp(a.trunk * 2.2);

  const shoulders =
    a.shoulderLeft == null || a.shoulderRight == null
      ? 0
      : clamp(
          (Math.max(0, 90 - a.shoulderLeft) +
            Math.max(0, 90 - a.shoulderRight) +
            Math.max(0, a.shoulderLeft - 115) +
            Math.max(0, a.shoulderRight - 115)) *
            0.9
        );

  const elbows =
    a.elbowLeft == null || a.elbowRight == null
      ? 0
      : clamp(
          (Math.abs(a.elbowLeft - 100) + Math.abs(a.elbowRight - 100)) * 0.55
        );

  const hips =
    a.hipLeft == null || a.hipRight == null
      ? 0
      : clamp((Math.abs(a.hipLeft - 170) + Math.abs(a.hipRight - 170)) * 0.55);

  const knees =
    a.kneeLeft == null || a.kneeRight == null
      ? 0
      : clamp(
          (Math.abs(a.kneeLeft - 170) + Math.abs(a.kneeRight - 170)) * 0.55
        );

  const asymmetry = a.asymmetry == null ? 0 : clamp(a.asymmetry * 2.2);

  const global = Math.round(
    neck * 0.13 +
      trunk * 0.24 +
      shoulders * 0.18 +
      elbows * 0.14 +
      hips * 0.12 +
      knees * 0.09 +
      asymmetry * 0.1
  );

  return {
    neck: Math.round(neck),
    trunk: Math.round(trunk),
    shoulders: Math.round(shoulders),
    elbows: Math.round(elbows),
    hips: Math.round(hips),
    knees: Math.round(knees),
    asymmetry: Math.round(asymmetry),
    global,
  };
}

function riskColor(score) {
  if (score >= 75) return "#ef4444";
  if (score >= 55) return "#f97316";
  if (score >= 35) return "#facc15";
  return "#22c55e";
}

function drawPose(canvas, video, landmarks, scores) {
  const ctx = canvas.getContext("2d");
  if (!ctx || !video) return;

  const width = canvas.width;
  const height = canvas.height;

  ctx.clearRect(0, 0, width, height);

  if (!landmarks) return;

  ctx.lineWidth = 5;
  ctx.strokeStyle = riskColor(scores.global);
  ctx.shadowColor = riskColor(scores.global);
  ctx.shadowBlur = 12;

  POSE_CONNECTIONS.forEach(([a, b]) => {
    const p1 = landmarks[a];
    const p2 = landmarks[b];

    if (!p1 || !p2) return;
    if ((p1.visibility ?? 1) < 0.35 || (p2.visibility ?? 1) < 0.35) return;

    ctx.beginPath();
    ctx.moveTo(p1.x * width, p1.y * height);
    ctx.lineTo(p2.x * width, p2.y * height);
    ctx.stroke();
  });

  ctx.shadowBlur = 0;

  landmarks.forEach((p, index) => {
    if (!p) return;
    if ((p.visibility ?? 1) < 0.35) return;

    const x = p.x * width;
    const y = p.y * height;

    ctx.beginPath();
    ctx.arc(x, y, index === 0 ? 7 : 5, 0, Math.PI * 2);
    ctx.fillStyle = "#e0f2fe";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, index === 0 ? 10 : 8, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(14,165,233,.75)";
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  ctx.fillStyle = "rgba(2,6,23,.72)";
  ctx.fillRect(16, 16, 300, 74);
  ctx.strokeStyle = "rgba(125,211,252,.35)";
  ctx.strokeRect(16, 16, 300, 74);

  ctx.fillStyle = "#e0f2fe";
  ctx.font = "bold 18px Inter, Arial";
  ctx.fillText("ERGOAI TMS · Pose Detection", 30, 44);

  ctx.fillStyle = riskColor(scores.global);
  ctx.font = "bold 22px Inter, Arial";
  ctx.fillText(`Risque global: ${scores.global}/100`, 30, 74);
}

function Metric({ label, value, unit = "", score }) {
  const s = clamp(score ?? 0);

  return (
    <div style={S.metric}>
      <div style={S.metricTop}>
        <span>{label}</span>
        <strong>
          {value}
          {unit && <small> {unit}</small>}
        </strong>
      </div>
      <div style={S.bar}>
        <span
          style={{
            ...S.barFill,
            width: `${s}%`,
            background: riskColor(s),
          }}
        />
      </div>
    </div>
  );
}

export default function MediaPipeTMSPoseEngine() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const landmarkerRef = useRef(null);
  const rafRef = useRef(null);
  const lastVideoTimeRef = useRef(-1);

  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  const [engineReady, setEngineReady] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [trackingOn, setTrackingOn] = useState(false);
  const [message, setMessage] = useState("Initialise le moteur, puis démarre DroidCam.");
  const [angles, setAngles] = useState(getAngles(null));
  const scores = useMemo(() => scoreAngles(angles), [angles]);

  async function initEngine() {
    try {
      setMessage("Chargement MediaPipe Pose Landmarker...");

      const vision = await FilesetResolver.forVisionTasks(WASM_URL);

      const landmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: MODEL_URL,
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        numPoses: 1,
        minPoseDetectionConfidence: 0.45,
        minPosePresenceConfidence: 0.45,
        minTrackingConfidence: 0.45,
      });

      landmarkerRef.current = landmarker;
      setEngineReady(true);
      setMessage("Moteur MediaPipe prêt. Démarre la caméra.");
    } catch (error) {
      console.error(error);
      setMessage("Erreur MediaPipe: " + error.message);
    }
  }

  async function scanCameras() {
    try {
      const permission = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });
      permission.getTracks().forEach((t) => t.stop());

      const list = await navigator.mediaDevices.enumerateDevices();
      const cameras = list.filter((d) => d.kind === "videoinput");

      setDevices(cameras);

      const preferred =
        cameras.find((d) => String(d.label || "").toLowerCase().includes("droid")) ||
        cameras.find((d) => String(d.label || "").toLowerCase().includes("iriun")) ||
        cameras[0];

      if (preferred) {
        setSelectedDeviceId(preferred.deviceId);
        setMessage("Caméra détectée: " + (preferred.label || "Caméra"));
      } else {
        setMessage("Aucune caméra détectée.");
      }
    } catch (error) {
      setMessage("Permission caméra refusée ou caméra indisponible: " + error.message);
    }
  }

  async function startCamera() {
    try {
      if (!engineReady) {
        await initEngine();
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("getUserMedia non disponible. Utilise Chrome/Edge avec localhost.");
      }

      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          deviceId: selectedDeviceId ? { exact: selectedDeviceId } : undefined,
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 },
        },
        audio: false,
      });

      videoRef.current.srcObject = stream;

      await new Promise((resolve) => {
        videoRef.current.onloadedmetadata = () => resolve();
      });

      const video = videoRef.current;
      const canvas = canvasRef.current;

      canvas.width = video.videoWidth || 1280;
      canvas.height = video.videoHeight || 720;

      setCameraOn(true);
      setTrackingOn(true);
      setMessage("Caméra active. Détection squelette en cours...");
      detectLoop();
    } catch (error) {
      console.error(error);
      setMessage("Erreur caméra: " + error.message);
    }
  }

  function stopCamera() {
    setTrackingOn(false);

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);

    setCameraOn(false);
    setMessage("Caméra arrêtée.");
  }

  function detectLoop() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const landmarker = landmarkerRef.current;

    if (!video || !canvas || !landmarker) {
      rafRef.current = requestAnimationFrame(detectLoop);
      return;
    }

    if (video.readyState >= 2 && video.currentTime !== lastVideoTimeRef.current) {
      lastVideoTimeRef.current = video.currentTime;

      const now = performance.now();
      const result = landmarker.detectForVideo(video, now);
      const landmarks = result?.landmarks?.[0];

      if (landmarks) {
        const nextAngles = getAngles(landmarks);
        const nextScores = scoreAngles(nextAngles);

        setAngles(nextAngles);
        drawPose(canvas, video, landmarks, nextScores);
      }
    }

    rafRef.current = requestAnimationFrame(detectLoop);
  }

  useEffect(() => {
    scanCameras();

    return () => {
      stopCamera();
      try {
        landmarkerRef.current?.close?.();
      } catch {}
    };
  }, []);

  return (
    <main style={S.page}>
      <section style={S.hero}>
        <div>
          <p style={S.kicker}>ERGOAI TMS · REAL BODY SEGMENT DETECTION</p>
          <h1 style={S.title}>Détection segments corporels + angles TMS</h1>
          <p style={S.subtitle}>
            Utilise DroidCam, Iriun ou caméra PC pour afficher le squelette corporel,
            calculer les angles articulaires et estimer les risques TMS en temps réel.
          </p>
        </div>

        <div style={S.scoreCard}>
          <span>Risque global</span>
          <strong style={{ color: riskColor(scores.global) }}>{scores.global}/100</strong>
        </div>
      </section>

      <section style={S.grid}>
        <div style={S.videoPanel}>
          <div style={S.toolbar}>
            <select
              value={selectedDeviceId}
              onChange={(e) => setSelectedDeviceId(e.target.value)}
              style={S.select}
            >
              {devices.map((device, index) => (
                <option key={device.deviceId} value={device.deviceId}>
                  {device.label || `Caméra ${index + 1}`}
                </option>
              ))}
            </select>

            <button type="button" onClick={scanCameras} style={S.secondary}>
              Scanner caméras
            </button>

            <button type="button" onClick={initEngine} style={S.secondary}>
              Initialiser MediaPipe
            </button>

            <button type="button" onClick={startCamera} style={S.primary}>
              Démarrer détection
            </button>

            <button type="button" onClick={stopCamera} style={S.danger}>
              Arrêter
            </button>
          </div>

          <div style={S.stage}>
            <video ref={videoRef} autoPlay muted playsInline style={S.video} />
            <canvas ref={canvasRef} style={S.canvas} />

            <div style={S.liveBadge}>
              {cameraOn ? "LIVE POSE TRACKING" : "CAMERA OFF"}
            </div>
          </div>

          <p style={S.message}>{message}</p>
        </div>

        <aside style={S.sidePanel}>
          <h2 style={S.h2}>Angles articulaires</h2>

          <div style={S.metricList}>
            <Metric label="Cou" value={angles.neck ?? "—"} unit={angles.neck == null ? "" : "°"} score={scores.neck} />
            <Metric label="Tronc" value={angles.trunk ?? "—"} unit={angles.trunk == null ? "" : "°"} score={scores.trunk} />
            <Metric label="Épaule gauche" value={angles.shoulderLeft ?? "—"} unit={angles.shoulderLeft == null ? "" : "°"} score={scores.shoulders} />
            <Metric label="Épaule droite" value={angles.shoulderRight ?? "—"} unit={angles.shoulderRight == null ? "" : "°"} score={scores.shoulders} />
            <Metric label="Coude gauche" value={angles.elbowLeft ?? "—"} unit={angles.elbowLeft == null ? "" : "°"} score={scores.elbows} />
            <Metric label="Coude droit" value={angles.elbowRight ?? "—"} unit={angles.elbowRight == null ? "" : "°"} score={scores.elbows} />
            <Metric label="Hanche gauche" value={angles.hipLeft ?? "—"} unit={angles.hipLeft == null ? "" : "°"} score={scores.hips} />
            <Metric label="Hanche droite" value={angles.hipRight ?? "—"} unit={angles.hipRight == null ? "" : "°"} score={scores.hips} />
            <Metric label="Genou gauche" value={angles.kneeLeft ?? "—"} unit={angles.kneeLeft == null ? "" : "°"} score={scores.knees} />
            <Metric label="Genou droit" value={angles.kneeRight ?? "—"} unit={angles.kneeRight == null ? "" : "°"} score={scores.knees} />
            <Metric label="Asymétrie épaules" value={angles.asymmetry ?? "—"} unit={angles.asymmetry == null ? "" : "°"} score={scores.asymmetry} />
          </div>
        </aside>
      </section>

      <section style={S.bottomGrid}>
        <div style={S.card}>
          <h3>Scores segmentaires TMS</h3>
          <Metric label="Cou / tête" value={scores.neck} unit="/100" score={scores.neck} />
          <Metric label="Tronc / dos" value={scores.trunk} unit="/100" score={scores.trunk} />
          <Metric label="Épaules" value={scores.shoulders} unit="/100" score={scores.shoulders} />
          <Metric label="Coudes / poignets" value={scores.elbows} unit="/100" score={scores.elbows} />
        </div>

        <div style={S.card}>
          <h3>Membres inférieurs</h3>
          <Metric label="Hanches" value={scores.hips} unit="/100" score={scores.hips} />
          <Metric label="Genoux" value={scores.knees} unit="/100" score={scores.knees} />
          <Metric label="Asymétrie" value={scores.asymmetry} unit="/100" score={scores.asymmetry} />
          <Metric label="Composite TMS" value={scores.global} unit="/100" score={scores.global} />
        </div>

        <div style={S.card}>
          <h3>Interprétation ergonomique</h3>
          <p style={S.text}>
            Cette détection estime les angles à partir de la caméra. Pour une analyse scientifique complète,
            garde une vue latérale ou trois-quarts, place le corps entier dans le cadre, évite les vêtements
            très amples et assure un bon éclairage.
          </p>
          <p style={S.text}>
            Les scores élevés indiquent une priorité d’observation terrain : flexion du tronc, élévation
            des épaules, asymétrie, coudes hors zone neutre ou genoux fléchis.
          </p>
        </div>
      </section>
    </main>
  );
}

const S = {
  page: {
    minHeight: "100vh",
    padding: 24,
    background:
      "radial-gradient(circle at 12% 8%, rgba(14,165,233,.20), transparent 32%), radial-gradient(circle at 82% 12%, rgba(34,197,94,.14), transparent 26%), linear-gradient(135deg,#020617,#0f172a,#111827)",
    color: "#f8fafc",
    fontFamily: "Inter, system-ui, Segoe UI, sans-serif",
  },
  hero: {
    display: "flex",
    justifyContent: "space-between",
    gap: 24,
    padding: 24,
    borderRadius: 30,
    background: "rgba(15,23,42,.76)",
    border: "1px solid rgba(148,163,184,.22)",
    boxShadow: "0 24px 80px rgba(0,0,0,.32)",
    marginBottom: 18,
  },
  kicker: {
    margin: 0,
    color: "#67e8f9",
    fontSize: 12,
    fontWeight: 950,
    letterSpacing: ".14em",
  },
  title: {
    margin: "8px 0",
    fontSize: "clamp(30px,4vw,56px)",
    lineHeight: 1,
    fontWeight: 950,
  },
  subtitle: {
    margin: 0,
    maxWidth: 940,
    color: "rgba(226,232,240,.72)",
    lineHeight: 1.7,
  },
  scoreCard: {
    minWidth: 160,
    padding: 18,
    borderRadius: 24,
    background: "rgba(2,6,23,.44)",
    border: "1px solid rgba(148,163,184,.18)",
    display: "grid",
    gap: 7,
    height: "fit-content",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "minmax(0,1fr) 380px",
    gap: 18,
    alignItems: "start",
  },
  videoPanel: {
    padding: 18,
    borderRadius: 28,
    background: "rgba(15,23,42,.76)",
    border: "1px solid rgba(148,163,184,.20)",
    boxShadow: "0 20px 70px rgba(0,0,0,.24)",
  },
  toolbar: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
    marginBottom: 14,
  },
  select: {
    minWidth: 240,
    flex: "1 1 240px",
    padding: "12px 14px",
    borderRadius: 14,
    border: "1px solid rgba(148,163,184,.28)",
    background: "rgba(2,6,23,.52)",
    color: "white",
    outline: "none",
  },
  primary: {
    padding: "12px 15px",
    border: 0,
    borderRadius: 14,
    background: "linear-gradient(135deg,#06b6d4,#2563eb)",
    color: "white",
    fontWeight: 950,
    cursor: "pointer",
  },
  secondary: {
    padding: "12px 15px",
    borderRadius: 14,
    border: "1px solid rgba(148,163,184,.28)",
    background: "rgba(2,6,23,.46)",
    color: "#e2e8f0",
    fontWeight: 900,
    cursor: "pointer",
  },
  danger: {
    padding: "12px 15px",
    border: 0,
    borderRadius: 14,
    background: "linear-gradient(135deg,#ef4444,#b91c1c)",
    color: "white",
    fontWeight: 950,
    cursor: "pointer",
  },
  stage: {
    position: "relative",
    minHeight: 540,
    aspectRatio: "16 / 9",
    overflow: "hidden",
    borderRadius: 24,
    background: "#000",
    border: "1px solid rgba(148,163,184,.18)",
  },
  video: {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    transform: "scaleX(-1)",
  },
  canvas: {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    transform: "scaleX(-1)",
  },
  liveBadge: {
    position: "absolute",
    top: 14,
    left: 14,
    padding: "8px 12px",
    borderRadius: 999,
    background: "rgba(239,68,68,.18)",
    border: "1px solid rgba(248,113,113,.42)",
    color: "#fecaca",
    fontSize: 12,
    fontWeight: 950,
    letterSpacing: ".1em",
  },
  message: {
    marginTop: 14,
    padding: 12,
    borderRadius: 16,
    background: "rgba(2,6,23,.38)",
    border: "1px solid rgba(148,163,184,.12)",
    color: "rgba(226,232,240,.78)",
    lineHeight: 1.6,
  },
  sidePanel: {
    padding: 18,
    borderRadius: 28,
    background: "rgba(15,23,42,.76)",
    border: "1px solid rgba(148,163,184,.20)",
    boxShadow: "0 20px 70px rgba(0,0,0,.24)",
  },
  h2: {
    margin: "0 0 14px",
    fontSize: 22,
    fontWeight: 950,
  },
  metricList: {
    display: "grid",
    gap: 10,
  },
  metric: {
    padding: 11,
    borderRadius: 16,
    background: "rgba(2,6,23,.38)",
    border: "1px solid rgba(148,163,184,.12)",
    display: "grid",
    gap: 8,
  },
  metricTop: {
    display: "flex",
    justifyContent: "space-between",
    gap: 10,
    color: "rgba(226,232,240,.78)",
  },
  bar: {
    height: 7,
    borderRadius: 999,
    overflow: "hidden",
    background: "rgba(148,163,184,.16)",
  },
  barFill: {
    display: "block",
    height: "100%",
    borderRadius: 999,
  },
  bottomGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3,minmax(0,1fr))",
    gap: 18,
    marginTop: 18,
  },
  card: {
    padding: 18,
    borderRadius: 24,
    background: "rgba(15,23,42,.76)",
    border: "1px solid rgba(148,163,184,.20)",
  },
  text: {
    color: "rgba(226,232,240,.74)",
    lineHeight: 1.7,
  },
};

