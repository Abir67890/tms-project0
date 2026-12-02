"use client";

import React, { useState } from "react";
import useSharedLiveAnalysis from "../../hooks/useSharedLiveAnalysis";
import { useTMSVideo } from "../../store/TMSVideoContext";

const PRESETS = {
  pose: {
    eyebrow: "ERGOAI TMS · MMPOSE POSE",
    title: "Detection posturale MMPose wholebody",
    description:
      "Cette vue utilise un modele MMPose wholebody pour distinguer le corps global, les avant-bras, les poignets, les mains et les doigts dans une seule analyse video partagee.",
    station: "Pose detection",
    scenario: "mmpose-wholebody-pose-detection",
    success:
      "Analyse wholebody terminee. Les segments fins et la chronologie ont ete synchronises dans le cockpit.",
  },
  scientific: {
    eyebrow: "ERGOAI TMS · MMPOSE SCIENTIFIC",
    title: "Analyse scientifique wholebody",
    description:
      "Le moteur wholebody suit les segments corporels dominants et ajoute une lecture distale plus fine pour les poignets, les mains, les doigts, les chevilles et les pieds.",
    station: "Video scientific",
    scenario: "mmpose-wholebody-scientific-motion",
    success:
      "Analyse scientifique wholebody terminee. Les syntheses qualite et reporting lisent la meme base detaillee.",
  },
  environment: {
    eyebrow: "ERGOAI TMS · MMPOSE ENV",
    title: "Cartographie environnement + wholebody",
    description:
      "La video partagee alimente la cartographie des ambiances et l'analyse wholebody: posture globale, distal upper limb, stance et recommandations d'amenagement.",
    station: "Env risk cartography",
    scenario: "mmpose-wholebody-env-cartography",
    success:
      "Cartographie wholebody mise a jour. Les signaux environnement et posture utilisent la meme analyse video.",
  },
};

const SEGMENT_LABELS = {
  neck: "Cou / tete",
  shoulders: "Epaules",
  elbows: "Coudes",
  forearms: "Avant-bras",
  wrists: "Poignets",
  hands: "Mains",
  fingers: "Doigts",
  trunk: "Tronc / dos",
  hips: "Hanches",
  knees: "Genoux",
  ankles: "Chevilles",
  feet: "Pieds",
  asymmetry: "Asymetrie",
};

const DETAIL_LABELS = {
  wrists: "Detail poignets",
  hands: "Detail mains",
  fingers: "Detail doigts",
  forearms: "Detail avant-bras",
  ankles: "Detail chevilles",
  posture_geometry: "Geometrie posturale",
};

const COLORS = {
  panel: "rgba(8, 22, 34, 0.88)",
  border: "rgba(125, 189, 214, 0.22)",
  text: "#EAF7FF",
  muted: "#95B3C6",
  accent: "#45D7B6",
  accentSoft: "rgba(69, 215, 182, 0.16)",
  yellow: "#FFD166",
  orange: "#FF8A3D",
  red: "#FF5D73",
  blue: "#5CB4FF",
  inputBg: "#0A1B28",
};

function clamp(value, min = 0, max = 100) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.max(min, Math.min(max, number));
}

function scoreColor(score) {
  if (score >= 80) return COLORS.red;
  if (score >= 60) return COLORS.orange;
  if (score >= 40) return COLORS.yellow;
  return COLORS.accent;
}

function formatScore(score, suffix = "/100") {
  const value = Number(score);
  if (!Number.isFinite(value)) return `0${suffix}`;
  return `${Math.round(value)}${suffix}`;
}

function formatMetric(value, decimals = 1, suffix = "") {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "—";
  return `${numeric.toFixed(decimals)}${suffix}`;
}

function formatTimestamp(value) {
  const seconds = Number(value);
  if (!Number.isFinite(seconds) || seconds < 0) return "0.0 s";
  return `${seconds.toFixed(1)} s`;
}

function toAbsoluteApiUrl(path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(String(path))) return String(path);
  const base = String(process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");
  return `${base}${String(path).startsWith("/") ? path : `/${path}`}`;
}

function humanizeSegment(segment) {
  return SEGMENT_LABELS[segment] || String(segment || "segment");
}

function isProxyLikeMeasurement(value) {
  return /proxy|synthetic|unavailable|estimated/i.test(String(value || ""));
}

function buildSegments(videoState, sharedContext) {
  const heatmap =
    videoState?.analysis?.heatmap ||
    videoState?.summary?.heatmap ||
    {};

  const detailedEntries = Object.entries(heatmap)
    .filter(([key, value]) => SEGMENT_LABELS[key] && Number(value) > 0)
    .map(([segment, value]) => ({
      segment,
      label_fr: humanizeSegment(segment),
      segment_score: clamp(value),
      priority: Number(value) >= 70 ? "P1" : Number(value) >= 50 ? "P2" : "P3",
    }))
    .sort((left, right) => right.segment_score - left.segment_score);

  if (detailedEntries.length) {
    return detailedEntries;
  }

  if (Array.isArray(sharedContext?.topSegments) && sharedContext.topSegments.length) {
    return sharedContext.topSegments;
  }

  const map = videoState?.segmentRisks || {};
  return Object.entries(map)
    .filter(([key, value]) => SEGMENT_LABELS[key] && Number(value) > 0)
    .map(([segment, value]) => ({
      segment,
      label_fr: humanizeSegment(segment),
      segment_score: clamp(value),
      priority: Number(value) >= 70 ? "P1" : Number(value) >= 50 ? "P2" : "P3",
    }))
    .sort((left, right) => right.segment_score - left.segment_score);
}

function buildDetailedRows(videoState) {
  const details = videoState?.analysis?.detailed_segments || {};
  return Object.entries(details)
    .filter(([, value]) => value && typeof value === "object")
    .map(([key, value]) => {
      const helpers = [];

      if (value.left_score != null || value.right_score != null) {
        helpers.push(`gauche ${formatMetric(value.left_score, 1)}`);
        helpers.push(`droite ${formatMetric(value.right_score, 1)}`);
      }

      if (value.left_angle != null || value.right_angle != null) {
        helpers.push(`angle G ${formatMetric(value.left_angle, 1, "°")}`);
        helpers.push(`angle D ${formatMetric(value.right_angle, 1, "°")}`);
      }

      if (value.left_pinch_ratio != null || value.right_pinch_ratio != null) {
        helpers.push(`pince G ${formatMetric(value.left_pinch_ratio, 2)}`);
        helpers.push(`pince D ${formatMetric(value.right_pinch_ratio, 2)}`);
      }

      if (value.hand_keypoint_confidence != null) {
        helpers.push(`confiance main ${formatMetric(value.hand_keypoint_confidence * 100, 0, "%")}`);
      }

      if (value.trunk_angle != null) {
        helpers.push(`tronc ${formatMetric(value.trunk_angle, 1, "°")}`);
      }

      return {
        id: key,
        label: DETAIL_LABELS[key] || key,
        score: clamp(value.score || 0),
        helper: helpers.filter((entry) => !entry.includes("—")).join(" · "),
      };
    })
    .filter((entry) => entry.score > 0 || entry.helper)
    .sort((left, right) => right.score - left.score);
}

function fallbackRecommendations(sharedContext, segments) {
  if (Array.isArray(sharedContext?.recommendations) && sharedContext.recommendations.length) {
    return sharedContext.recommendations;
  }

  return segments.slice(0, 4).map((segment) => ({
    priority: segment.priority || "P2",
    action: `Reduire l'exposition dominante sur ${String(segment.label_fr || "le segment").toLowerCase()}.`,
    impact: "Action derivee du signal wholebody partage.",
    station: sharedContext?.station || "Poste actif",
  }));
}

function buildTimeline(videoState) {
  const rawTimeline =
    videoState?.timeline ||
    videoState?.analysis?.timeline ||
    videoState?.summary?.timeline ||
    [];

  if (!Array.isArray(rawTimeline)) return [];

  return rawTimeline.slice(0, 10).map((entry, index) => ({
    id: `${entry?.frame_index ?? index}-${entry?.timestamp ?? index}`,
    timestamp: formatTimestamp(entry?.timestamp ?? entry?.time ?? entry?.startSec ?? entry?.start ?? 0),
    risk: Math.round(
      Number(
        entry?.global_risk ??
          entry?.risk ??
          entry?.riskScore ??
          entry?.segment_score ??
          entry?.value ??
          0
      ) || 0
    ),
    label:
      humanizeSegment(entry?.top_segment || entry?.segment) ||
      entry?.label ||
      entry?.event ||
      "Signal video",
  }));
}

function buildEvidence(videoState) {
  const captures =
    videoState?.captures ||
    videoState?.analysis?.captures ||
    [];

  if (!Array.isArray(captures)) return [];

  return captures.slice(0, 6).map((capture, index) => ({
    id: `${capture?.frame_index ?? index}-${capture?.timestamp ?? index}`,
    frame: capture?.frame_index ?? "-",
    timestamp: formatTimestamp(capture?.timestamp ?? capture?.time ?? 0),
    path: capture?.image_path || capture?.path || "",
    segment: humanizeSegment(capture?.segment),
  }));
}

function buildCartography(sharedContext, segments, videoState) {
  const lead = segments[0];
  const secondary = segments[1];
  const distal = segments.find((segment) => ["wrists", "hands", "fingers", "forearms"].includes(segment.segment));
  const reliability = clamp(sharedContext?.reliabilityScore || videoState?.kpis?.confidence || 0);

  return [
    {
      title: "Zone dominante",
      score: clamp(sharedContext?.globalRisk || lead?.segment_score || 0),
      note: lead
        ? `${lead.label_fr} reste la zone prioritaire a traiter.`
        : "Aucun segment dominant valide pour l'instant.",
    },
    {
      title: "Zone distale",
      score: clamp(distal?.segment_score || 0),
      note: distal
        ? `${distal.label_fr} ressort dans le detail wholebody pour la precision manuelle.`
        : "Aucun signal distal exploitable sur cette sequence.",
    },
    {
      title: "Zone secondaire",
      score: clamp(secondary?.segment_score || sharedContext?.gapScore || 0),
      note: secondary
        ? `${secondary.label_fr} complete la lecture biomecanique.`
        : "Aucun second foyer fiable n'a encore ete detecte.",
    },
    {
      title: "Fiabilite du relevé",
      score: reliability,
      note:
        isProxyLikeMeasurement(videoState?.measurementOrigin)
          ? "Le serveur est revenu sur un proxy. Pour les poignets et les doigts, il faut un runtime MMPose wholebody disponible."
          : "Les segments distaux viennent du modele wholebody. Les capteurs physiques restent necessaires pour lux, dB et WBGT.",
    },
  ];
}

function MetricCard({ label, value, tone, helper }) {
  return (
    <div
      style={{
        padding: 18,
        borderRadius: 18,
        border: `1px solid ${COLORS.border}`,
        background: COLORS.panel,
        minHeight: 120,
      }}
    >
      <div style={{ color: COLORS.muted, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.08em" }}>
        {label}
      </div>
      <div style={{ marginTop: 10, color: tone, fontSize: 30, fontWeight: 800 }}>{value}</div>
      <div style={{ marginTop: 8, color: COLORS.muted, fontSize: 13, lineHeight: 1.45 }}>{helper}</div>
    </div>
  );
}

export default function MMPoseAnalysisWorkbench({ variant = "scientific" }) {
  const preset = PRESETS[variant] || PRESETS.scientific;
  const { videoState, uploadAndAnalyzeVideo, resetVideoAnalysis } = useTMSVideo();
  const { sharedContext, loading } = useSharedLiveAnalysis();
  const [operator, setOperator] = useState("Operatrice SBM");
  const [station, setStation] = useState(preset.station);
  const [scenario, setScenario] = useState(preset.scenario);
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");

  const segments = buildSegments(videoState, sharedContext);
  const detailedRows = buildDetailedRows(videoState);
  const recommendations = fallbackRecommendations(sharedContext, segments);
  const timeline = buildTimeline(videoState);
  const evidence = buildEvidence(videoState);
  const cartography = buildCartography(sharedContext, segments, videoState);
  const reliabilityScore = clamp(sharedContext?.reliabilityScore || videoState?.kpis?.confidence || 0);
  const globalRisk = clamp(sharedContext?.globalRisk || videoState?.kpis?.globalRisk || 0);
  const topSegment = sharedContext?.topSegment || segments[0]?.label_fr || "En attente de signal";
  const pdfReportUrl = toAbsoluteApiUrl(videoState?.links?.pdf_report || videoState?.pdf_report);
  const isBusy =
    videoState.analysisStatus === "uploading" ||
    videoState.analysisStatus === "analyzing";
  const runtime = videoState.poseEngine || videoState.analysis?.pose_engine || null;
  const proxyLikeMeasurement = isProxyLikeMeasurement(videoState.measurementOrigin);
  const runtimeUnavailable = runtime?.available === false;
  const reliableWholebody =
    videoState.analysisStatus === "analyzed" &&
    !runtimeUnavailable &&
    !proxyLikeMeasurement;
  const limitations =
    videoState.limitations ||
    videoState.analysis?.limitations ||
    [];
  const keypointSchema = videoState?.analysis?.keypoint_schema || {};

  async function handleAnalyze() {
    if (!file) {
      setMessage("Choisissez une video reelle avant de lancer l'analyse wholebody.");
      return;
    }

    setMessage("Analyse wholebody en cours...");

    const response = await uploadAndAnalyzeVideo(file, {
      operator,
      station,
      scenario,
    });

    if (response) {
      const measurementOrigin =
        response.measurement_origin ||
        response.result?.measurement_origin ||
        "";
      const poseRuntimeAvailable =
        response.pose_engine?.available ??
        response.result?.pose_engine?.available;

      if (poseRuntimeAvailable === false || isProxyLikeMeasurement(measurementOrigin)) {
        setMessage("Analyse refusee comme reference TMS fiable. Le runtime MMPose reel n'est pas disponible ou la sortie reste un proxy.");
        return;
      }

      setMessage(preset.success);
      return;
    }

    setMessage("Le backend n'a pas renvoye d'analyse exploitable. Verifiez l'installation MMPose wholebody cote serveur.");
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at top left, rgba(69, 215, 182, 0.14), transparent 24%), linear-gradient(180deg, #05131B 0%, #030B10 100%)",
        color: COLORS.text,
        padding: "32px 20px 80px",
      }}
    >
      <div style={{ maxWidth: 1280, margin: "0 auto", display: "grid", gap: 24 }}>
        <section
          style={{
            borderRadius: 28,
            border: `1px solid ${COLORS.border}`,
            background: "linear-gradient(135deg, rgba(10, 27, 40, 0.96), rgba(5, 17, 25, 0.96))",
            padding: 28,
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.28)",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 12px",
              borderRadius: 999,
              background: COLORS.accentSoft,
              color: COLORS.accent,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              fontSize: 12,
            }}
          >
            {preset.eyebrow}
          </div>

          <div
            style={{
              marginTop: 18,
              display: "grid",
              gridTemplateColumns: "minmax(0, 1.55fr) minmax(300px, 0.9fr)",
              gap: 22,
            }}
          >
            <div>
              <h1 style={{ margin: 0, fontSize: "clamp(32px, 6vw, 52px)", lineHeight: 1.02 }}>
                {preset.title}
              </h1>
              <p style={{ margin: "14px 0 0", color: COLORS.muted, maxWidth: 780, fontSize: 16, lineHeight: 1.65 }}>
                {preset.description}
              </p>
            </div>

            <div
              style={{
                borderRadius: 20,
                border: `1px solid ${COLORS.border}`,
                background: "rgba(255,255,255,0.03)",
                padding: 18,
              }}
            >
              <div style={{ color: COLORS.muted, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                Source partagee
              </div>
              <div style={{ marginTop: 10, fontSize: 20, fontWeight: 700 }}>
                {sharedContext?.hasData ? sharedContext.station || "Analyse active" : "En attente de signal"}
              </div>
              <div style={{ marginTop: 8, color: COLORS.muted, fontSize: 14, lineHeight: 1.55 }}>
                {sharedContext?.hasData
                  ? `Top segment: ${sharedContext.topSegment || "non determine"} · fiabilite ${formatScore(reliabilityScore)}`
                  : loading
                    ? "Chargement de l'historique scientifique partage..."
                    : "Aucune analyse partagee disponible pour le moment."}
              </div>
            </div>
          </div>
        </section>

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.1fr) minmax(320px, 0.9fr)",
            gap: 22,
          }}
        >
          <div
            style={{
              borderRadius: 24,
              border: `1px solid ${COLORS.border}`,
              background: COLORS.panel,
              padding: 22,
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 700 }}>Video reelle a analyser</div>
            <p style={{ margin: "10px 0 18px", color: COLORS.muted, lineHeight: 1.6 }}>
              Chargez une video une seule fois. Le moteur wholebody alimente ensuite le cockpit avec une lecture plus fine des segments, notamment poignet-main-doigts.
            </p>

            <div style={{ display: "grid", gap: 14 }}>
              <input
                type="file"
                accept="video/*"
                onChange={(event) => setFile(event.target.files?.[0] || null)}
                style={{
                  borderRadius: 14,
                  border: `1px dashed ${COLORS.border}`,
                  background: "rgba(255,255,255,0.03)",
                  color: COLORS.text,
                  padding: 14,
                }}
              />

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
                <input
                  value={operator}
                  onChange={(event) => setOperator(event.target.value)}
                  placeholder="Operateur"
                  style={{
                    borderRadius: 14,
                    border: `1px solid ${COLORS.border}`,
                    background: COLORS.inputBg,
                    color: COLORS.text,
                    padding: "12px 14px",
                  }}
                />
                <input
                  value={station}
                  onChange={(event) => setStation(event.target.value)}
                  placeholder="Poste"
                  style={{
                    borderRadius: 14,
                    border: `1px solid ${COLORS.border}`,
                    background: COLORS.inputBg,
                    color: COLORS.text,
                    padding: "12px 14px",
                  }}
                />
                <input
                  value={scenario}
                  onChange={(event) => setScenario(event.target.value)}
                  placeholder="Scenario"
                  style={{
                    borderRadius: 14,
                    border: `1px solid ${COLORS.border}`,
                    background: COLORS.inputBg,
                    color: COLORS.text,
                    padding: "12px 14px",
                  }}
                />
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                <button
                  onClick={handleAnalyze}
                  disabled={isBusy}
                  style={{
                    border: "none",
                    borderRadius: 14,
                    background: COLORS.accent,
                    color: "#01221C",
                    padding: "12px 18px",
                    fontWeight: 800,
                    cursor: isBusy ? "not-allowed" : "pointer",
                    opacity: isBusy ? 0.7 : 1,
                  }}
                >
                  {isBusy ? "Analyse en cours..." : "Lancer wholebody"}
                </button>
                <button
                  onClick={resetVideoAnalysis}
                  style={{
                    borderRadius: 14,
                    border: `1px solid ${COLORS.border}`,
                    background: "transparent",
                    color: COLORS.text,
                    padding: "12px 18px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Reinitialiser
                </button>
                {pdfReportUrl ? (
                  <a
                    href={pdfReportUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      borderRadius: 14,
                      border: `1px solid ${COLORS.border}`,
                      color: COLORS.blue,
                      padding: "12px 18px",
                      fontWeight: 700,
                      textDecoration: "none",
                    }}
                  >
                    Rapport PDF
                  </a>
                ) : null}
              </div>

              <div style={{ color: message.includes("terminee") ? COLORS.accent : COLORS.muted, minHeight: 22 }}>
                {message || "Statut pret. Utilisez un modele MMPose wholebody pour exploiter les poignets et les doigts."}
              </div>
            </div>
          </div>

          <div
            style={{
              borderRadius: 24,
              border: `1px solid ${COLORS.border}`,
              background: COLORS.panel,
              padding: 22,
              display: "grid",
              gap: 14,
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 700 }}>Moteur et schema</div>
            {runtimeUnavailable || proxyLikeMeasurement ? (
              <div
                style={{
                  borderRadius: 18,
                  border: `1px solid ${COLORS.red}`,
                  background: "rgba(255,93,115,0.12)",
                  color: "#FFD7DE",
                  padding: 16,
                  lineHeight: 1.6,
                }}
              >
                Cette sortie n'est pas une mesure TMS fiable.
                {runtimeUnavailable
                  ? ` Runtime indisponible: ${runtime?.reason || "MMPose n'est pas charge cote serveur."}`
                  : " Le backend renvoie encore un proxy estime au lieu d'une vraie pose articulee."}
              </div>
            ) : null}
            <div style={{ color: COLORS.muted, lineHeight: 1.6 }}>
              {runtime?.available === false
                ? runtime.reason || "MMPose n'est pas disponible dans l'environnement serveur."
                : proxyLikeMeasurement
                  ? "Le serveur a bascule sur un proxy. Pour les poignets et les doigts, il faut un runtime wholebody reel."
                  : "Detection wholebody centralisee par MMPose, puis synchronisation vers les autres sections du cockpit."}
            </div>

            <div
              style={{
                borderRadius: 18,
                background: "rgba(255,255,255,0.03)",
                border: `1px solid ${COLORS.border}`,
                padding: 16,
                display: "grid",
                gap: 10,
              }}
            >
              <div><strong>Moteur:</strong> {videoState.analysis?.engine || "MMPose backend"}</div>
              <div><strong>Origine:</strong> {videoState.measurementOrigin || "mmpose"}</div>
              <div><strong>Fiabilite:</strong> {videoState.dataReliability || `${reliabilityScore}/100`}</div>
              <div><strong>Alias pose2d:</strong> {keypointSchema.pose2d_alias || "wholebody"}</div>
              <div><strong>Alias pose3d:</strong> {keypointSchema.pose3d_alias || "non configure"}</div>
              <div><strong>Dimensions detectees:</strong> {keypointSchema.pose_dimensions_detected || 2}D</div>
              <div><strong>Keypoints attendus:</strong> {keypointSchema.wholebody_keypoints_expected || 133}</div>
              <div><strong>Frames mains detectees:</strong> {keypointSchema.hand_frames_detected ?? "—"}</div>
            </div>

            {Array.isArray(limitations) && limitations.length ? (
              <div
                style={{
                  borderRadius: 18,
                  background: "rgba(255,255,255,0.03)",
                  border: `1px solid ${COLORS.border}`,
                  padding: 16,
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: 8 }}>Limites signalees</div>
                <div style={{ display: "grid", gap: 8, color: COLORS.muted, lineHeight: 1.55 }}>
                  {limitations.slice(0, 4).map((entry, index) => (
                    <div key={`${entry}-${index}`}>• {entry}</div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </section>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 18 }}>
          <MetricCard
            label="Risque global"
            value={reliableWholebody ? formatScore(globalRisk) : "Non fiable"}
            tone={reliableWholebody ? scoreColor(globalRisk) : COLORS.red}
            helper={reliableWholebody ? "Indicateur consolide du cycle complet." : "Bloque tant que le runtime articule reel n'est pas disponible."}
          />
          <MetricCard
            label="Fiabilite"
            value={reliableWholebody ? formatScore(reliabilityScore) : "Proxy / indisponible"}
            tone={scoreColor(reliabilityScore)}
            helper={reliableWholebody ? "Qualite exploitable pour la lecture biomecanique." : "Aucune conclusion biomecanique fine ne doit etre tiree de cette sortie."}
          />
          <MetricCard
            label="Segment dominant"
            value={reliableWholebody ? topSegment : "A confirmer"}
            tone={reliableWholebody ? COLORS.text : COLORS.red}
            helper={reliableWholebody ? "Zone principale a traiter en priorite." : "Le segment dominant reste invalide tant que la mesure reelle n'est pas retablie."}
          />
          <MetricCard
            label="Poignets"
            value={
              reliableWholebody
                ? formatScore(videoState?.analysis?.heatmap?.wrists || videoState?.segmentRisks?.wrists || videoState?.segmentRisks?.wrist || 0)
                : "Non mesure"
            }
            tone={
              reliableWholebody
                ? scoreColor(videoState?.analysis?.heatmap?.wrists || videoState?.segmentRisks?.wrists || videoState?.segmentRisks?.wrist || 0)
                : COLORS.red
            }
            helper={reliableWholebody ? "Signal distal global des poignets." : "Les poignets exigent un wholebody reel et, idealement, un enrichissement 3D ou hand-3D."}
          />
          <MetricCard
            label="Doigts"
            value={formatScore(videoState?.analysis?.heatmap?.fingers || videoState?.segmentRisks?.fingers || 0)}
            tone={scoreColor(videoState?.analysis?.heatmap?.fingers || videoState?.segmentRisks?.fingers || 0)}
            helper="Lecture fine de la precision et de la pince."
          />
          <MetricCard
            label="Cadence"
            value={`${Math.round(sharedContext?.cadencePerMinute || videoState?.analysis?.frequency_per_min || 0) || 0}/min`}
            tone={COLORS.text}
            helper="Cadence observee ou derivee du resultat partage."
          />
        </section>

        <section
          style={{
            borderRadius: 24,
            border: `1px solid ${COLORS.border}`,
            background: COLORS.panel,
            padding: 22,
            display: "grid",
            gap: 18,
          }}
        >
          <div style={{ fontSize: 22, fontWeight: 700 }}>Sequence active</div>
          {videoState.videoUrl ? (
            <video
              controls
              src={videoState.videoUrl}
              style={{
                width: "100%",
                borderRadius: 18,
                border: `1px solid ${COLORS.border}`,
                background: "#000000",
                maxHeight: 520,
              }}
            />
          ) : (
            <div
              style={{
                borderRadius: 18,
                border: `1px dashed ${COLORS.border}`,
                minHeight: 240,
                display: "grid",
                placeItems: "center",
                color: COLORS.muted,
                padding: 24,
                textAlign: "center",
                lineHeight: 1.6,
              }}
            >
              Chargez une video pour visualiser la sequence locale. Sans cela, la page peut encore relire la derniere analyse partagee depuis l'historique.
            </div>
          )}
        </section>

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
            gap: 22,
          }}
        >
          <div
            style={{
              borderRadius: 24,
              border: `1px solid ${COLORS.border}`,
              background: COLORS.panel,
              padding: 22,
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Segments corporels</div>
            <div style={{ display: "grid", gap: 12 }}>
              {segments.length ? (
                segments.slice(0, 12).map((segment, index) => {
                  const score = clamp(segment.segment_score || 0);
                  return (
                    <div
                      key={`${segment.label_fr || segment.segment}-${index}`}
                      style={{
                        borderRadius: 18,
                        border: `1px solid ${COLORS.border}`,
                        background: "rgba(255,255,255,0.03)",
                        padding: 16,
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
                        <div style={{ fontWeight: 700 }}>{segment.label_fr || humanizeSegment(segment.segment) || "Segment"}</div>
                        <div style={{ color: scoreColor(score), fontWeight: 800 }}>{formatScore(score)}</div>
                      </div>
                      <div
                        style={{
                          marginTop: 12,
                          height: 8,
                          borderRadius: 999,
                          background: "rgba(255,255,255,0.08)",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: `${score}%`,
                            height: "100%",
                            background: `linear-gradient(90deg, ${scoreColor(score)}, ${COLORS.blue})`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })
              ) : (
                <div style={{ color: COLORS.muted, lineHeight: 1.6 }}>
                  Aucun segment exploitable pour le moment. Le cockpit reste pret a synchroniser la prochaine analyse video.
                </div>
              )}
            </div>
          </div>

          <div
            style={{
              borderRadius: 24,
              border: `1px solid ${COLORS.border}`,
              background: COLORS.panel,
              padding: 22,
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Recommandations unifiees</div>
            <div style={{ display: "grid", gap: 12 }}>
              {recommendations.length ? (
                recommendations.slice(0, 5).map((entry, index) => (
                  <div
                    key={`${entry.action}-${index}`}
                    style={{
                      borderRadius: 18,
                      border: `1px solid ${COLORS.border}`,
                      background: "rgba(255,255,255,0.03)",
                      padding: 16,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
                      <div style={{ fontWeight: 700 }}>{entry.action}</div>
                      <div style={{ color: COLORS.accent, fontWeight: 800 }}>{entry.priority || "P2"}</div>
                    </div>
                    <div style={{ marginTop: 8, color: COLORS.muted, lineHeight: 1.55 }}>
                      {entry.impact || "Impact terrain a confirmer."}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ color: COLORS.muted, lineHeight: 1.6 }}>
                  Les recommandations apparaitront ici des qu'une analyse video fiable sera disponible.
                </div>
              )}
            </div>
          </div>
        </section>

        <section
          style={{
            borderRadius: 24,
            border: `1px solid ${COLORS.border}`,
            background: COLORS.panel,
            padding: 22,
          }}
        >
          <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Detail bilateral et distal</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
            {detailedRows.length ? (
              detailedRows.map((row) => (
                <div
                  key={row.id}
                  style={{
                    borderRadius: 18,
                    border: `1px solid ${COLORS.border}`,
                    background: "rgba(255,255,255,0.03)",
                    padding: 16,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <div style={{ fontWeight: 700 }}>{row.label}</div>
                    <div style={{ color: scoreColor(row.score), fontWeight: 800 }}>{formatScore(row.score)}</div>
                  </div>
                  <div style={{ marginTop: 10, color: COLORS.muted, lineHeight: 1.55 }}>
                    {row.helper || "Detail geometrique disponible des que le wholebody main est detecte sur assez de frames."}
                  </div>
                </div>
              ))
            ) : (
              <div style={{ color: COLORS.muted, lineHeight: 1.6 }}>
                Aucun detail distal n'est encore disponible. Lancez une analyse wholebody sur une sequence ou les mains sont visibles.
              </div>
            )}
          </div>
        </section>

        {variant === "environment" ? (
          <section
            style={{
              borderRadius: 24,
              border: `1px solid ${COLORS.border}`,
              background: COLORS.panel,
              padding: 22,
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Cartographie ambiance et amenagement</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
              {cartography.map((entry) => (
                <div
                  key={entry.title}
                  style={{
                    borderRadius: 20,
                    border: `1px solid ${COLORS.border}`,
                    background: "rgba(255,255,255,0.03)",
                    padding: 18,
                  }}
                >
                  <div style={{ color: COLORS.muted, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    {entry.title}
                  </div>
                  <div style={{ marginTop: 10, color: scoreColor(entry.score), fontSize: 30, fontWeight: 800 }}>
                    {formatScore(entry.score)}
                  </div>
                  <div style={{ marginTop: 10, color: COLORS.muted, lineHeight: 1.55 }}>{entry.note}</div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
            gap: 22,
          }}
        >
          <div
            style={{
              borderRadius: 24,
              border: `1px solid ${COLORS.border}`,
              background: COLORS.panel,
              padding: 22,
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Chronologie des signaux</div>
            <div style={{ display: "grid", gap: 10 }}>
              {timeline.length ? (
                timeline.map((entry) => (
                  <div
                    key={entry.id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "110px 1fr 90px",
                      gap: 12,
                      alignItems: "center",
                      borderRadius: 16,
                      border: `1px solid ${COLORS.border}`,
                      background: "rgba(255,255,255,0.03)",
                      padding: 14,
                    }}
                  >
                    <div style={{ color: COLORS.muted }}>{entry.timestamp}</div>
                    <div>{entry.label}</div>
                    <div style={{ color: scoreColor(entry.risk), fontWeight: 800, textAlign: "right" }}>
                      {formatScore(entry.risk)}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ color: COLORS.muted, lineHeight: 1.6 }}>
                  La chronologie apparaitra lorsque le backend retournera des frames exploitables et une timeline d'analyse.
                </div>
              )}
            </div>
          </div>

          <div
            style={{
              borderRadius: 24,
              border: `1px solid ${COLORS.border}`,
              background: COLORS.panel,
              padding: 22,
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Preuves et captures</div>
            <div style={{ display: "grid", gap: 10 }}>
              {evidence.length ? (
                evidence.map((entry) => (
                  <div
                    key={entry.id}
                    style={{
                      borderRadius: 16,
                      border: `1px solid ${COLORS.border}`,
                      background: "rgba(255,255,255,0.03)",
                      padding: 14,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
                      <div style={{ fontWeight: 700 }}>Frame {entry.frame}</div>
                      <div style={{ color: COLORS.muted }}>{entry.timestamp}</div>
                    </div>
                    <div style={{ marginTop: 8, color: COLORS.muted, fontSize: 13 }}>
                      Segment actif: {entry.segment || "Signal principal"}
                    </div>
                    <div style={{ marginTop: 6, color: COLORS.muted, wordBreak: "break-word", fontSize: 13 }}>
                      {entry.path || "Capture memorisee sans chemin expose au client."}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ color: COLORS.muted, lineHeight: 1.6 }}>
                  Les captures terrain du backend seront listees ici pour documenter l'analyse.
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
