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
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  Upload,
  FileText,
  Radar,
  AlertTriangle,
  CheckCircle2,
  Ruler,
  Map,
  Boxes,
  Lightbulb,
  Thermometer,
  Volume2,
  Download,
  RotateCcw,
  Play,
  Pause,
  Square,
  Eye,
  Layers,
  ClipboardList,
  ShieldCheck,
  Move3D,
  Settings,
  Target,
  Workflow,
  ScanLine,
  Image as ImageIcon,
} from "lucide-react";
import {
  WORKSTATIONS,
  TASK_TYPES,
  ISO_RULES,
  detectVisualEnvironment,
  computeEnvironmentRisk,
  generateRecommendations,
  buildPrescritReel,
  createDefaultManualInputs,
  exportJSON,
  exportCSV,
} from "./ar360Engine";

const C = {
  bg: "#070A12",
  panel: "rgba(14, 20, 34, 0.72)",
  panel2: "rgba(20, 29, 48, 0.84)",
  border: "rgba(148, 163, 184, 0.24)",
  text: "#EAF2FF",
  muted: "#9CAFCB",
  cyan: "#22D3EE",
  blue: "#60A5FA",
  green: "#34D399",
  yellow: "#FBBF24",
  orange: "#FB923C",
  red: "#F87171",
  purple: "#A78BFA",
  lime: "#D7FF36",
};

const riskColor = (score) => {
  if (score >= 80) return C.red;
  if (score >= 60) return C.orange;
  if (score >= 40) return C.yellow;
  if (score >= 20) return C.blue;
  return C.green;
};

const riskLabel = (score) => {
  if (score >= 80) return "Critique";
  if (score >= 60) return "Élevé";
  if (score >= 40) return "Significatif";
  if (score >= 20) return "Modéré";
  return "Faible";
};

function GlassCard({ children, style }) {
  return (
    <section
      style={{
        background: "linear-gradient(145deg, rgba(15,23,42,.82), rgba(2,6,23,.72))",
        border: `1px solid ${C.border}`,
        borderRadius: 24,
        boxShadow: "0 24px 70px rgba(0,0,0,.38)",
        backdropFilter: "blur(18px)",
        ...style,
      }}
    >
      {children}
    </section>
  );
}

function SmallButton({ children, onClick, active, danger, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        border: `1px solid ${
          danger ? "rgba(248,113,113,.55)" : active ? "rgba(34,211,238,.75)" : C.border
        }`,
        background: danger
          ? "rgba(127,29,29,.35)"
          : active
          ? "rgba(34,211,238,.14)"
          : "rgba(15,23,42,.72)",
        color: danger ? "#FECACA" : C.text,
        borderRadius: 14,
        padding: "10px 13px",
        fontSize: 13,
        fontWeight: 800,
        cursor: disabled ? "not-allowed" : "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        opacity: disabled ? 0.55 : 1,
      }}
    >
      {children}
    </button>
  );
}

function Metric({ label, value, sub, score }) {
  const color = typeof score === "number" ? riskColor(score) : C.cyan;
  return (
    <div
      style={{
        padding: 14,
        borderRadius: 18,
        border: `1px solid ${C.border}`,
        background: "rgba(15,23,42,.56)",
      }}
    >
      <div style={{ color: C.muted, fontSize: 12, fontWeight: 800 }}>{label}</div>
      <div style={{ color, fontSize: 28, fontWeight: 950, marginTop: 4 }}>{value}</div>
      {sub && <div style={{ color: C.muted, fontSize: 12, marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

function ProgressBar({ value }) {
  return (
    <div
      style={{
        height: 10,
        borderRadius: 999,
        overflow: "hidden",
        background: "rgba(148,163,184,.18)",
        border: `1px solid ${C.border}`,
      }}
    >
      <div
        style={{
          width: `${Math.max(0, Math.min(100, value))}%`,
          height: "100%",
          background: `linear-gradient(90deg, ${riskColor(value)}, rgba(255,255,255,.45))`,
        }}
      />
    </div>
  );
}

function ZoneMap({ analysis }) {
  const risks = analysis?.zoneRisks || {};
  const zone = (name, left, top, width, height, score, label) => (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width,
        height,
        borderRadius: 22,
        border: `2px solid ${riskColor(score)}`,
        background: `${riskColor(score)}22`,
        boxShadow: `0 0 30px ${riskColor(score)}33 inset`,
        display: "grid",
        placeItems: "center",
        color: C.text,
        fontWeight: 900,
        textAlign: "center",
        fontSize: 12,
      }}
    >
      {label}
      <br />
      {score}/100
    </div>
  );

  return (
    <div
      style={{
        position: "relative",
        minHeight: 310,
        borderRadius: 26,
        overflow: "hidden",
        background:
          "radial-gradient(circle at 50% 45%, rgba(34,211,238,.20), transparent 30%), linear-gradient(145deg, rgba(15,23,42,.95), rgba(2,6,23,.9))",
        border: `1px solid ${C.border}`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 18,
          border: "1px dashed rgba(148,163,184,.35)",
          borderRadius: 26,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 78,
          height: 78,
          transform: "translate(-50%,-50%)",
          borderRadius: "50%",
          background: "rgba(34,211,238,.16)",
          border: "2px solid rgba(34,211,238,.62)",
          display: "grid",
          placeItems: "center",
          fontWeight: 950,
          color: C.cyan,
        }}
      >
        OP
      </div>

      {zone("primary", "37%", "33%", "26%", "24%", risks.primary ?? 18, "Zone primaire")}
      {zone("left", "7%", "33%", "24%", "26%", risks.left ?? 52, "Latéral gauche")}
      {zone("right", "69%", "33%", "24%", "26%", risks.right ?? 56, "Latéral droit")}
      {zone("front", "33%", "7%", "34%", "20%", risks.front ?? 45, "Avant / portée")}
      {zone("floor", "31%", "68%", "38%", "20%", risks.floor ?? 61, "Sol / obstacles")}

      <div
        style={{
          position: "absolute",
          bottom: 16,
          left: 18,
          right: 18,
          color: C.muted,
          fontSize: 12,
          lineHeight: 1.5,
        }}
      >
        Carte AR 360 estimative : à valider avec mesures terrain, photos multiples ou scan 360°.
      </div>
    </div>
  );
}

export default function AR360WorkEnvironmentAnalyzer() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const docInputRef = useRef(null);

  const [mode, setMode] = useState("photo");
  const [cameraStatus, setCameraStatus] = useState("inactive");
  const [isScanning, setIsScanning] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [documentFiles, setDocumentFiles] = useState([]);
  const [detected, setDetected] = useState([]);
  const [manual, setManual] = useState(createDefaultManualInputs());
  const [workstation, setWorkstation] = useState("coupe");
  const [taskType, setTaskType] = useState("manutention_textile");
  const [analysis, setAnalysis] = useState(null);
  const [history, setHistory] = useState([]);
  const [overlayEnabled, setOverlayEnabled] = useState(true);
  const [status, setStatus] = useState("Ajoutez une photo, un document ou démarrez la caméra.");

  const selectedWorkstation = WORKSTATIONS.find((w) => w.id === workstation);
  const selectedTask = TASK_TYPES.find((t) => t.id === taskType);

  const finalRecommendations = useMemo(() => {
    if (!analysis) return [];
    return generateRecommendations({
      analysis,
      workstation: selectedWorkstation,
      taskType: selectedTask,
      manual,
      detected,
      documents: documentFiles,
    });
  }, [analysis, selectedWorkstation, selectedTask, manual, detected, documentFiles]);

  const prescritReel = useMemo(() => {
    if (!analysis) return [];
    return buildPrescritReel({
      analysis,
      workstation: selectedWorkstation,
      taskType: selectedTask,
      manual,
    });
  }, [analysis, selectedWorkstation, selectedTask, manual]);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      setMode("camera");
      setCameraStatus("requesting");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          frameRate: { ideal: 30 },
          facingMode: "environment",
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await safeVideoPlay(videoRef.current);
      }

      setCameraStatus("active");
      setStatus("Caméra active. Cadrez l’environnement complet autour de l’opérateur.");
      drawCameraOverlayLoop();
    } catch (error) {
      setCameraStatus("error");
      setStatus(`Erreur caméra: ${error?.message || "permission refusée"}`);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraStatus("inactive");
    setIsScanning(false);
  };

  const drawCameraOverlayLoop = () => {
    const draw = () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || cameraStatus === "error") return;

      const rect = video.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (overlayEnabled) {
        drawARGrid(ctx, canvas.width, canvas.height);
        drawGuideBoxes(ctx, canvas.width, canvas.height);
      }

      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  };

  const drawARGrid = (ctx, w, h) => {
    ctx.save();
    ctx.strokeStyle = "rgba(34,211,238,.16)";
    ctx.lineWidth = 1;

    for (let x = 0; x < w; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    for (let y = 0; y < h; y += 60) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    ctx.restore();
  };

  const drawGuideBoxes = (ctx, w, h) => {
    const zones = [
      { x: w * 0.32, y: h * 0.28, ww: w * 0.36, hh: h * 0.32, label: "Zone opérateur" },
      { x: w * 0.08, y: h * 0.58, ww: w * 0.84, hh: h * 0.26, label: "Sol / circulation / obstacles" },
      { x: w * 0.18, y: h * 0.12, ww: w * 0.64, hh: h * 0.16, label: "Plan de travail / outils" },
    ];

    zones.forEach((z) => {
      ctx.strokeStyle = "rgba(215,255,54,.65)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.strokeRect(z.x, z.y, z.ww, z.hh);
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(2,6,23,.72)";
      ctx.fillRect(z.x + 10, z.y + 10, 190, 28);
      ctx.fillStyle = "#D7FF36";
      ctx.font = "700 13px Inter, Arial";
      ctx.fillText(z.label, z.x + 18, z.y + 29);
    });
  };

  const handlePhotoUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setMode("photo");
    stopCamera();

    const url = URL.createObjectURL(file);
    setImagePreview(url);
    setStatus("Photo chargée. Analyse visuelle estimative en cours...");

    const result = await detectVisualEnvironment({
      file,
      workstation: selectedWorkstation,
      taskType: selectedTask,
      manual,
    });

    setDetected(result.elements);
    const computed = computeEnvironmentRisk({
      detected: result.elements,
      workstation: selectedWorkstation,
      taskType: selectedTask,
      manual,
      documents: documentFiles,
    });

    setAnalysis(computed);
    setHistory((h) => [
      {
        id: Date.now(),
        type: "photo",
        name: file.name,
        score: computed.globalScore,
        date: new Date().toISOString(),
      },
      ...h,
    ]);

    setStatus("Analyse photo terminée. Vérifiez les éléments détectés et complétez les mesures terrain.");
  };

  const handleDocUpload = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const docs = files.map((file) => ({
      id: `${file.name}-${file.size}-${Date.now()}`,
      name: file.name,
      type: file.type || "document",
      size: file.size,
      status: "importé",
      inferredUse: inferDocumentUse(file.name),
    }));

    const nextDocs = [...documentFiles, ...docs];
    setDocumentFiles(nextDocs);

    const computed = computeEnvironmentRisk({
      detected,
      workstation: selectedWorkstation,
      taskType: selectedTask,
      manual,
      documents: nextDocs,
    });

    setAnalysis(computed);
    setStatus("Documents ajoutés. Ils sont pris en compte comme preuves organisationnelles.");
  };

  const inferDocumentUse = (name) => {
    const lower = name.toLowerCase();
    if (lower.includes("fiche") || lower.includes("operation")) return "Fiche d’opération / prescrit";
    if (lower.includes("plan")) return "Plan d’implantation";
    if (lower.includes("photo")) return "Preuve visuelle";
    if (lower.includes("iso")) return "Référence normative";
    if (lower.includes("poste")) return "Description poste";
    return "Document de contexte";
  };

  const runManualAnalysis = () => {
    const computed = computeEnvironmentRisk({
      detected,
      workstation: selectedWorkstation,
      taskType: selectedTask,
      manual,
      documents: documentFiles,
    });

    setAnalysis(computed);
    setHistory((h) => [
      {
        id: Date.now(),
        type: "manual",
        name: selectedWorkstation?.label || "Poste",
        score: computed.globalScore,
        date: new Date().toISOString(),
      },
      ...h,
    ]);

    setStatus("Analyse organisationnelle recalculée avec les mesures et facteurs terrain.");
  };

  const runCameraScan = async () => {
    setIsScanning(true);
    setStatus("Scan AR 360 en cours : tournez lentement autour du poste et capturez les zones importantes.");

    const simulatedCameraDetection = await detectVisualEnvironment({
      file: null,
      workstation: selectedWorkstation,
      taskType: selectedTask,
      manual,
      mode: "camera",
    });

    setDetected(simulatedCameraDetection.elements);

    const computed = computeEnvironmentRisk({
      detected: simulatedCameraDetection.elements,
      workstation: selectedWorkstation,
      taskType: selectedTask,
      manual,
      documents: documentFiles,
    });

    setAnalysis(computed);
    setIsScanning(false);
    setStatus("Scan AR 360 terminé. Les résultats restent estimatifs sans vraie mesure 3D.");
  };

  const exportSessionJSON = () => {
    const payload = {
      sessionId: `ar360-${Date.now()}`,
      module: "AR360WorkEnvironmentAnalyzer",
      workstation: selectedWorkstation,
      taskType: selectedTask,
      manualInputs: manual,
      detectedElements: detected,
      documents: documentFiles,
      analysis,
      prescritReel,
      recommendations: finalRecommendations,
      createdAt: new Date().toISOString(),
      limits: [
        "Analyse visuelle 2D estimative.",
        "Les dimensions exactes nécessitent mesures terrain ou référence d’échelle.",
        "La détection automatique doit être validée par un ergonome.",
      ],
    };

    exportJSON(payload, `ar360-workenv-${Date.now()}.json`);
  };

  const exportEventsCSV = () => {
    const rows = finalRecommendations.map((r, i) => ({
      id: i + 1,
      priority: r.priority,
      domain: r.domain,
      risk: r.risk,
      recommendation: r.action,
      iso: r.iso,
      evidence: r.evidence,
    }));
    exportCSV(rows, `ar360-recommandations-${Date.now()}.csv`);
  };

  const reset = () => {
    stopCamera();
    setImagePreview(null);
    setDetected([]);
    setDocumentFiles([]);
    setAnalysis(null);
    setManual(createDefaultManualInputs());
    setStatus("Réinitialisé. Ajoutez une photo, un document ou démarrez la caméra.");
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at top left, rgba(34,211,238,.18), transparent 34%), radial-gradient(circle at top right, rgba(167,139,250,.16), transparent 30%), linear-gradient(135deg, #020617 0%, #07111F 48%, #020617 100%)",
        color: C.text,
        padding: 22,
        fontFamily:
          "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
      }}
    >
      <header
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto",
          gap: 18,
          alignItems: "center",
          marginBottom: 18,
        }}
      >
        <div>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 12px",
              borderRadius: 999,
              border: `1px solid ${C.border}`,
              background: "rgba(15,23,42,.62)",
              color: C.cyan,
              fontSize: 12,
              fontWeight: 900,
              letterSpacing: ".08em",
              textTransform: "uppercase",
            }}
          >
            <Move3D size={15} />
            AR 360 · Work Environment Intelligence
          </div>

          <h1
            style={{
              margin: "14px 0 6px",
              fontSize: "clamp(30px, 4vw, 54px)",
              lineHeight: 1,
              letterSpacing: "-.05em",
            }}
          >
            Analyse 360° de l’environnement de travail
          </h1>

          <p style={{ margin: 0, maxWidth: 980, color: C.muted, lineHeight: 1.65 }}>
            Détection visuelle, analyse organisationnelle, cartographie des zones de portée,
            risques environnementaux et recommandations ISO pour prévenir les TMS dans un contexte
            textile réel.
          </p>
        </div>

        <div
          style={{
            minWidth: 230,
            padding: 18,
            borderRadius: 24,
            border: `1px solid ${C.border}`,
            background: "rgba(2,6,23,.62)",
          }}
        >
          <div style={{ color: C.muted, fontSize: 12, fontWeight: 800 }}>Score global</div>
          <div
            style={{
              color: riskColor(analysis?.globalScore ?? 0),
              fontSize: 44,
              fontWeight: 950,
              lineHeight: 1,
              marginTop: 4,
            }}
          >
            {analysis ? analysis.globalScore : "--"}
          </div>
          <div style={{ color: C.muted, fontSize: 13, marginTop: 4 }}>
            {analysis ? riskLabel(analysis.globalScore) : "En attente d’analyse"}
          </div>
          <div style={{ marginTop: 12 }}>
            <ProgressBar value={analysis?.globalScore ?? 0} />
          </div>
        </div>
      </header>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.35fr) minmax(360px, .65fr)",
          gap: 18,
          alignItems: "start",
        }}
      >
        <div style={{ display: "grid", gap: 18 }}>
          <GlassCard style={{ padding: 16 }}>
            <div
              style={{
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <div>
                <h2 style={{ margin: 0, fontSize: 20 }}>Entrées multiples</h2>
                <p style={{ margin: "5px 0 0", color: C.muted, fontSize: 13 }}>
                  Caméra, photo, documents, mesures manuelles et scan 360° estimatif.
                </p>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <SmallButton onClick={startCamera} active={cameraStatus === "active"}>
                  <Camera size={16} /> Caméra
                </SmallButton>
                <SmallButton onClick={() => fileInputRef.current?.click()}>
                  <ImageIcon size={16} /> Photo
                </SmallButton>
                <SmallButton onClick={() => docInputRef.current?.click()}>
                  <FileText size={16} /> Documents
                </SmallButton>
                <SmallButton onClick={runCameraScan} active={isScanning} disabled={cameraStatus !== "active"}>
                  <ScanLine size={16} /> Scan AR 360
                </SmallButton>
                <SmallButton onClick={() => setOverlayEnabled((v) => !v)} active={overlayEnabled}>
                  <Eye size={16} /> Overlay
                </SmallButton>
                <SmallButton onClick={reset} danger>
                  <RotateCcw size={16} /> Reset
                </SmallButton>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handlePhotoUpload}
              />
              <input
                ref={docInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt,.csv,.xlsx,image/*"
                multiple
                style={{ display: "none" }}
                onChange={handleDocUpload}
              />
            </div>

            <div
              style={{
                position: "relative",
                minHeight: 490,
                borderRadius: 26,
                overflow: "hidden",
                border: `1px solid ${C.border}`,
                background:
                  "linear-gradient(145deg, rgba(2,6,23,.95), rgba(15,23,42,.9))",
              }}
            >
              {mode === "camera" && (
                <>
                  <video
                    ref={videoRef}
                    muted
                    playsInline
                    style={{
                      width: "100%",
                      height: 490,
                      objectFit: "cover",
                      display: "block",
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
                    }}
                  />
                </>
              )}

              {mode !== "camera" && imagePreview && (
                <div style={{ position: "relative" }}>
                  <img
                    src={imagePreview}
                    alt="Work environment"
                    style={{
                      width: "100%",
                      height: 490,
                      objectFit: "cover",
                      display: "block",
                      filter: "contrast(1.05) saturate(1.08)",
                    }}
                  />
                  {overlayEnabled && (
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background:
                          "linear-gradient(90deg, rgba(34,211,238,.08) 1px, transparent 1px), linear-gradient(0deg, rgba(34,211,238,.08) 1px, transparent 1px)",
                        backgroundSize: "58px 58px",
                      }}
                    />
                  )}
                </div>
              )}

              {!imagePreview && mode !== "camera" && (
                <div
                  style={{
                    minHeight: 490,
                    display: "grid",
                    placeItems: "center",
                    textAlign: "center",
                    padding: 28,
                  }}
                >
                  <div>
                    <Radar size={64} color={C.cyan} />
                    <h3 style={{ margin: "16px 0 8px", fontSize: 26 }}>
                      Ajoutez une photo ou démarrez la caméra
                    </h3>
                    <p style={{ margin: 0, color: C.muted, maxWidth: 680, lineHeight: 1.7 }}>
                      Pour une analyse plus fiable, prenez une photo large du poste avec l’opérateur,
                      la table, les outils, les matières, les zones de circulation et les obstacles.
                    </p>
                  </div>
                </div>
              )}

              <div
                style={{
                  position: "absolute",
                  left: 18,
                  top: 18,
                  display: "flex",
                  gap: 8,
                  flexWrap: "wrap",
                }}
              >
                <span
                  style={{
                    padding: "8px 10px",
                    borderRadius: 999,
                    background: "rgba(2,6,23,.72)",
                    border: `1px solid ${C.border}`,
                    color: cameraStatus === "active" ? C.green : C.muted,
                    fontSize: 12,
                    fontWeight: 900,
                  }}
                >
                  Caméra: {cameraStatus}
                </span>
                <span
                  style={{
                    padding: "8px 10px",
                    borderRadius: 999,
                    background: "rgba(2,6,23,.72)",
                    border: `1px solid ${C.border}`,
                    color: C.cyan,
                    fontSize: 12,
                    fontWeight: 900,
                  }}
                >
                  Mode: {mode}
                </span>
              </div>

              {analysis && (
                <div
                  style={{
                    position: "absolute",
                    right: 18,
                    top: 18,
                    padding: "10px 12px",
                    borderRadius: 18,
                    background: "rgba(2,6,23,.78)",
                    border: `1px solid ${riskColor(analysis.globalScore)}`,
                    color: riskColor(analysis.globalScore),
                    fontSize: 14,
                    fontWeight: 950,
                  }}
                >
                  {riskLabel(analysis.globalScore)} · {analysis.globalScore}/100
                </div>
              )}
            </div>

            <div
              style={{
                marginTop: 12,
                padding: "12px 14px",
                borderRadius: 18,
                border: `1px solid ${C.border}`,
                background: "rgba(15,23,42,.62)",
                color: C.muted,
                fontSize: 13,
                lineHeight: 1.6,
              }}
            >
              {status}
            </div>
          </GlassCard>

          <GlassCard style={{ padding: 18 }}>
            <h2 style={{ margin: "0 0 14px", fontSize: 20 }}>
              Cartographie AR 360 des zones de travail
            </h2>
            <ZoneMap analysis={analysis} />
          </GlassCard>

          <GlassCard style={{ padding: 18 }}>
            <h2 style={{ margin: "0 0 14px", fontSize: 20 }}>
              Analyse prescrit / réel environnement
            </h2>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 760 }}>
                <thead>
                  <tr>
                    {["Dimension", "Prescrit", "Réel estimé", "Écart", "Sévérité"].map((h) => (
                      <th
                        key={h}
                        style={{
                          textAlign: "left",
                          padding: 12,
                          color: C.muted,
                          fontSize: 12,
                          borderBottom: `1px solid ${C.border}`,
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(prescritReel.length ? prescritReel : []).map((row, i) => (
                    <tr key={i}>
                      <td style={{ padding: 12, borderBottom: `1px solid ${C.border}`, fontWeight: 850 }}>
                        {row.dimension}
                      </td>
                      <td style={{ padding: 12, borderBottom: `1px solid ${C.border}`, color: C.muted }}>
                        {row.prescrit}
                      </td>
                      <td style={{ padding: 12, borderBottom: `1px solid ${C.border}`, color: C.text }}>
                        {row.reel}
                      </td>
                      <td style={{ padding: 12, borderBottom: `1px solid ${C.border}`, color: C.muted }}>
                        {row.ecart}
                      </td>
                      <td
                        style={{
                          padding: 12,
                          borderBottom: `1px solid ${C.border}`,
                          color: riskColor(row.score),
                          fontWeight: 950,
                        }}
                      >
                        {row.score}/100
                      </td>
                    </tr>
                  ))}

                  {!prescritReel.length && (
                    <tr>
                      <td colSpan={5} style={{ padding: 18, color: C.muted }}>
                        Lancez une analyse pour générer la comparaison prescrit / réel.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </div>

        <aside style={{ display: "grid", gap: 18 }}>
          <GlassCard style={{ padding: 18 }}>
            <h2 style={{ margin: "0 0 14px", fontSize: 20 }}>Contexte poste</h2>

            <div style={{ display: "grid", gap: 12 }}>
              <label style={{ display: "grid", gap: 7 }}>
                <span style={{ color: C.muted, fontSize: 12, fontWeight: 850 }}>Poste</span>
                <select
                  value={workstation}
                  onChange={(e) => setWorkstation(e.target.value)}
                  style={selectStyle()}
                >
                  {WORKSTATIONS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.label}
                    </option>
                  ))}
                </select>
              </label>

              <label style={{ display: "grid", gap: 7 }}>
                <span style={{ color: C.muted, fontSize: 12, fontWeight: 850 }}>Activité</span>
                <select
                  value={taskType}
                  onChange={(e) => setTaskType(e.target.value)}
                  style={selectStyle()}
                >
                  {TASK_TYPES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <NumberInput
                  label="Hauteur table cm"
                  value={manual.tableHeight}
                  onChange={(v) => setManual((m) => ({ ...m, tableHeight: v }))}
                />
                <NumberInput
                  label="Portée max cm"
                  value={manual.maxReach}
                  onChange={(v) => setManual((m) => ({ ...m, maxReach: v }))}
                />
                <NumberInput
                  label="Éclairage lux"
                  value={manual.lux}
                  onChange={(v) => setManual((m) => ({ ...m, lux: v }))}
                />
                <NumberInput
                  label="Température °C"
                  value={manual.temperature}
                  onChange={(v) => setManual((m) => ({ ...m, temperature: v }))}
                />
                <NumberInput
                  label="Bruit dB"
                  value={manual.noise}
                  onChange={(v) => setManual((m) => ({ ...m, noise: v }))}
                />
                <NumberInput
                  label="Charge kg"
                  value={manual.loadKg}
                  onChange={(v) => setManual((m) => ({ ...m, loadKg: v }))}
                />
              </div>

              <label style={{ display: "flex", alignItems: "center", gap: 10, color: C.muted }}>
                <input
                  type="checkbox"
                  checked={manual.clutter}
                  onChange={(e) => setManual((m) => ({ ...m, clutter: e.target.checked }))}
                />
                Encombrement / désordre visible
              </label>

              <label style={{ display: "flex", alignItems: "center", gap: 10, color: C.muted }}>
                <input
                  type="checkbox"
                  checked={manual.floorObstacles}
                  onChange={(e) => setManual((m) => ({ ...m, floorObstacles: e.target.checked }))}
                />
                Obstacles au sol / circulation gênée
              </label>

              <label style={{ display: "flex", alignItems: "center", gap: 10, color: C.muted }}>
                <input
                  type="checkbox"
                  checked={manual.toolsFar}
                  onChange={(e) => setManual((m) => ({ ...m, toolsFar: e.target.checked }))}
                />
                Outils hors zone de confort
              </label>

              <SmallButton onClick={runManualAnalysis} active>
                <Workflow size={16} /> Recalculer analyse
              </SmallButton>
            </div>
          </GlassCard>

          <GlassCard style={{ padding: 18 }}>
            <h2 style={{ margin: "0 0 14px", fontSize: 20 }}>Indicateurs</h2>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Metric
                label="Organisation"
                value={analysis ? `${analysis.organizationScore}` : "--"}
                sub="Flux, rangement, accès"
                score={analysis?.organizationScore}
              />
              <Metric
                label="Portée"
                value={analysis ? `${analysis.reachScore}` : "--"}
                sub="Distance outils/matières"
                score={analysis?.reachScore}
              />
              <Metric
                label="Environnement"
                value={analysis ? `${analysis.environmentScore}` : "--"}
                sub="Lux, bruit, thermique"
                score={analysis?.environmentScore}
              />
              <Metric
                label="ISO conformité"
                value={analysis ? `${analysis.isoNonConformities}` : "--"}
                sub="Points à valider"
                score={(analysis?.isoNonConformities || 0) * 18}
              />
            </div>
          </GlassCard>

          <GlassCard style={{ padding: 18 }}>
            <h2 style={{ margin: "0 0 14px", fontSize: 20 }}>Éléments détectés / estimés</h2>

            <div style={{ display: "grid", gap: 10 }}>
              {detected.length ? (
                detected.map((el) => (
                  <div
                    key={el.id}
                    style={{
                      padding: 12,
                      borderRadius: 16,
                      border: `1px solid ${C.border}`,
                      background: "rgba(15,23,42,.58)",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                      <strong>{el.label}</strong>
                      <span style={{ color: riskColor(el.risk), fontWeight: 950 }}>
                        {el.risk}/100
                      </span>
                    </div>
                    <div style={{ color: C.muted, fontSize: 12, marginTop: 5 }}>
                      {el.kind} · confiance {el.confidence}% · {el.source}
                    </div>
                  </div>
                ))
              ) : (
                <p style={{ margin: 0, color: C.muted, lineHeight: 1.6 }}>
                  Aucun élément détecté. Ajoutez une photo ou lancez un scan.
                </p>
              )}
            </div>
          </GlassCard>

          <GlassCard style={{ padding: 18 }}>
            <h2 style={{ margin: "0 0 14px", fontSize: 20 }}>Documents analysés</h2>

            <div style={{ display: "grid", gap: 10 }}>
              {documentFiles.length ? (
                documentFiles.map((doc) => (
                  <div
                    key={doc.id}
                    style={{
                      padding: 12,
                      borderRadius: 16,
                      border: `1px solid ${C.border}`,
                      background: "rgba(15,23,42,.58)",
                    }}
                  >
                    <strong>{doc.name}</strong>
                    <div style={{ color: C.muted, fontSize: 12, marginTop: 5 }}>
                      {doc.inferredUse} · {Math.round(doc.size / 1024)} KB
                    </div>
                  </div>
                ))
              ) : (
                <p style={{ margin: 0, color: C.muted }}>
                  Ajoutez fiche de poste, fiche d’opération, plan d’implantation, photos ou relevés terrain.
                </p>
              )}
            </div>
          </GlassCard>

          <GlassCard style={{ padding: 18 }}>
            <h2 style={{ margin: "0 0 14px", fontSize: 20 }}>Recommandations prioritaires</h2>

            <div style={{ display: "grid", gap: 12 }}>
              {finalRecommendations.length ? (
                finalRecommendations.map((r, i) => (
                  <div
                    key={i}
                    style={{
                      padding: 14,
                      borderRadius: 18,
                      border: `1px solid ${riskColor(r.score)}`,
                      background: `${riskColor(r.score)}16`,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                      <strong style={{ color: C.text }}>{r.domain}</strong>
                      <span style={{ color: riskColor(r.score), fontWeight: 950 }}>
                        {r.priority}
                      </span>
                    </div>
                    <p style={{ margin: "8px 0", color: C.text, lineHeight: 1.55 }}>{r.action}</p>
                    <div style={{ color: C.muted, fontSize: 12, lineHeight: 1.5 }}>
                      Risque: {r.risk}
                      <br />
                      Référence: {r.iso}
                      <br />
                      Preuve: {r.evidence}
                    </div>
                  </div>
                ))
              ) : (
                <p style={{ margin: 0, color: C.muted }}>
                  Les recommandations apparaîtront après l’analyse.
                </p>
              )}
            </div>
          </GlassCard>

          <GlassCard style={{ padding: 18 }}>
            <h2 style={{ margin: "0 0 14px", fontSize: 20 }}>Export</h2>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <SmallButton onClick={exportSessionJSON} disabled={!analysis}>
                <Download size={16} /> JSON
              </SmallButton>
              <SmallButton onClick={exportEventsCSV} disabled={!analysis}>
                <Download size={16} /> CSV
              </SmallButton>
            </div>
          </GlassCard>

          <GlassCard style={{ padding: 18 }}>
            <h2 style={{ margin: "0 0 14px", fontSize: 20 }}>Limites scientifiques</h2>
            <ul style={{ margin: 0, paddingLeft: 18, color: C.muted, lineHeight: 1.7, fontSize: 13 }}>
              <li>L’analyse photo/caméra 2D ne remplace pas une mesure terrain.</li>
              <li>Les dimensions exactes nécessitent une référence d’échelle ou un relevé manuel.</li>
              <li>Les normes ISO guident l’évaluation mais ne produisent pas seules un diagnostic médical.</li>
              <li>La validation doit combiner observation, entretien opérateur, mesures et analyse de l’activité réelle.</li>
            </ul>
          </GlassCard>
        </aside>
      </div>
    </main>
  );
}

function NumberInput({ label, value, onChange }) {
  return (
    <label style={{ display: "grid", gap: 6 }}>
      <span style={{ color: C.muted, fontSize: 11, fontWeight: 850 }}>{label}</span>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          width: "100%",
          boxSizing: "border-box",
          borderRadius: 12,
          border: `1px solid ${C.border}`,
          background: "rgba(2,6,23,.72)",
          color: C.text,
          padding: "10px 11px",
          outline: "none",
          fontWeight: 800,
        }}
      />
    </label>
  );
}

function selectStyle() {
  return {
    width: "100%",
    borderRadius: 14,
    border: `1px solid ${C.border}`,
    background: "rgba(2,6,23,.82)",
    color: C.text,
    padding: "11px 12px",
    outline: "none",
    fontWeight: 800,
  };
}

