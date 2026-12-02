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
import * as poseDetection from "@tensorflow-models/pose-detection";
import "@tensorflow/tfjs-backend-webgl";
import * as tf from "@tensorflow/tfjs-core";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const C = {
  bg: "#05070B",
  panel: "rgba(15, 23, 42, 0.76)",
  panel2: "rgba(15, 23, 42, 0.52)",
  border: "rgba(148, 163, 184, 0.18)",
  text: "#EEF5FF",
  muted: "#94A3B8",
  cyan: "#38BDF8",
  green: "#22C55E",
  amber: "#F59E0B",
  orange: "#F97316",
  red: "#EF4444",
  violet: "#8B5CF6",
  pink: "#EC4899"
};

const SEGMENTS = [
  {
    id: "neck",
    label: "Nuque / cou",
    angleKey: "neck",
    standard: "ISO 11226",
    safeMax: 20,
    warningMax: 35,
    description:
      "Flexion cervicale liée à l'observation fine, au contrôle visuel ou au travail de précision."
  },
  {
    id: "shoulder",
    label: "Épaules",
    angleKey: "shoulder",
    standard: "RULA / REBA",
    safeMax: 45,
    warningMax: 80,
    description:
      "Élévation ou abduction des bras. Risque sur trapèzes, deltoïdes et coiffe des rotateurs."
  },
  {
    id: "elbow",
    label: "Coudes",
    angleKey: "elbow",
    standard: "RULA",
    safeMin: 60,
    safeMax: 110,
    warningMax: 140,
    description:
      "Flexion ou extension excessive du coude, contrainte sur avant-bras et gestes répétitifs."
  },
  {
    id: "wrist",
    label: "Poignets / mains",
    angleKey: "wristProxy",
    standard: "OCRA / RULA",
    safeMax: 20,
    warningMax: 35,
    description:
      "Estimation du risque main-poignet à partir du coude, du poignet et de l'orientation du segment distal. Pour une analyse fine doigts/tendons, ajouter MediaPipe Hands."
  },
  {
    id: "trunk",
    label: "Tronc / dos",
    angleKey: "trunk",
    standard: "REBA / ISO 11226",
    safeMax: 20,
    warningMax: 45,
    description:
      "Flexion ou inclinaison du tronc. Risque lombaire, surcharge discale, compensation musculaire et fatigue posturale."
  },
  {
    id: "knee",
    label: "Genoux / appuis",
    angleKey: "knee",
    standard: "REBA",
    safeMin: 150,
    safeMax: 180,
    warningMin: 110,
    description:
      "Flexion des genoux, appui instable ou posture debout contrainte."
  }
];

const LINKS = [
  ["left_shoulder", "right_shoulder"],
  ["left_shoulder", "left_elbow"],
  ["left_elbow", "left_wrist"],
  ["right_shoulder", "right_elbow"],
  ["right_elbow", "right_wrist"],
  ["left_shoulder", "left_hip"],
  ["right_shoulder", "right_hip"],
  ["left_hip", "right_hip"],
  ["left_hip", "left_knee"],
  ["left_knee", "left_ankle"],
  ["right_hip", "right_knee"],
  ["right_knee", "right_ankle"]
];

const RISK_SCALE = [
  { min: 0, max: 39, label: "Acceptable", action: "Maintien / prévention", color: C.green },
  { min: 40, max: 59, label: "Modéré", action: "Surveillance et amélioration", color: C.amber },
  { min: 60, max: 79, label: "Élevé", action: "Correction prioritaire", color: C.orange },
  { min: 80, max: 100, label: "Très critique", action: "Action immédiate", color: C.red }
];

const ROADMAP_MODULES = [
  {
    title: "Métrologie & Vision",
    color: C.cyan,
    items: ["MoveNet Thunder", "MediaPipe Hands à ajouter", "Kalman smoothing", "Calibration anthropométrique"]
  },
  {
    title: "Biomécanique",
    color: C.green,
    items: ["Angles articulaires", "Vitesse angulaire", "Dose cumulative", "Compression L5-S1 estimée"]
  },
  {
    title: "Normes & scores",
    color: C.amber,
    items: ["RULA", "REBA", "OCRA proxy", "ISO 11226 / EN 1005"]
  },
  {
    title: "Facteurs humains",
    color: C.violet,
    items: ["Borg", "Nordique", "Fatigue drift", "Variabilité gestuelle"]
  }
];

function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, v));
}

function riskColor(v) {
  if (v >= 75) return C.red;
  if (v >= 55) return C.orange;
  if (v >= 35) return C.amber;
  return C.green;
}

function riskLabel(v) {
  if (v >= 75) return "Critique";
  if (v >= 55) return "Élevé";
  if (v >= 35) return "Modéré";
  return "Acceptable";
}

function scientificBand(score) {
  if (score >= 80) return "Niveau 4 — Très critique — Action immédiate";
  if (score >= 60) return "Niveau 3 — Élevé — Correction prioritaire";
  if (score >= 40) return "Niveau 2 — Modéré — Surveillance";
  return "Niveau 1 — Acceptable — Prévention";
}

function temporalBand(score) {
  if (score >= 75) return "critical";
  if (score >= 55) return "high";
  if (score >= 35) return "moderate";
  return "low";
}

function temporalBandLabel(band) {
  if (band === "critical") return "Critique";
  if (band === "high") return "Élevé";
  if (band === "moderate") return "Modéré";
  return "Acceptable";
}

function formatMs(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return "0s";
  const totalSeconds = Math.round(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `${hours}h ${minutes}min ${seconds}s`;
  if (minutes > 0) return `${minutes}min ${seconds}s`;
  return `${seconds}s`;
}

function byName(keypoints) {
  const out = {};
  for (const p of keypoints || []) out[p.name] = p;
  return out;
}

function valid(p, minScore = 0.3) {
  return p && Number.isFinite(p.x) && Number.isFinite(p.y) && (p.score ?? 0) >= minScore;
}

function midpoint(a, b) {
  if (!valid(a) || !valid(b)) return null;
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    score: ((a.score || 0) + (b.score || 0)) / 2
  };
}

function angleABC(a, b, c) {
  if (!valid(a) || !valid(b) || !valid(c)) return null;
  const ab = { x: a.x - b.x, y: a.y - b.y };
  const cb = { x: c.x - b.x, y: c.y - b.y };
  const dot = ab.x * cb.x + ab.y * cb.y;
  const magAB = Math.sqrt(ab.x * ab.x + ab.y * ab.y);
  const magCB = Math.sqrt(cb.x * cb.x + cb.y * cb.y);
  if (!magAB || !magCB) return null;
  const cos = clamp(dot / (magAB * magCB), -1, 1);
  return Math.round((Math.acos(cos) * 180) / Math.PI);
}

function angleFromVertical(a, b) {
  if (!valid(a) || !valid(b)) return null;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.round(Math.atan2(Math.abs(dx), Math.abs(dy)) * (180 / Math.PI));
}

function angleFromHorizontal(a, b) {
  if (!valid(a) || !valid(b)) return null;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.round(Math.atan2(Math.abs(dy), Math.abs(dx)) * (180 / Math.PI));
}

function avg(...values) {
  const clean = values.filter((v) => Number.isFinite(v));
  if (!clean.length) return null;
  return Math.round(clean.reduce((a, b) => a + b, 0) / clean.length);
}

function computeAngles(points) {
  const leftShoulder = points.left_shoulder;
  const rightShoulder = points.right_shoulder;
  const leftElbow = points.left_elbow;
  const rightElbow = points.right_elbow;
  const leftWrist = points.left_wrist;
  const rightWrist = points.right_wrist;
  const leftHip = points.left_hip;
  const rightHip = points.right_hip;
  const leftKnee = points.left_knee;
  const rightKnee = points.right_knee;
  const leftAnkle = points.left_ankle;
  const rightAnkle = points.right_ankle;
  const nose = points.nose;

  const midShoulder = midpoint(leftShoulder, rightShoulder);
  const midHip = midpoint(leftHip, rightHip);

  const leftElbowAngle = angleABC(leftShoulder, leftElbow, leftWrist);
  const rightElbowAngle = angleABC(rightShoulder, rightElbow, rightWrist);
  const leftKneeAngle = angleABC(leftHip, leftKnee, leftAnkle);
  const rightKneeAngle = angleABC(rightHip, rightKnee, rightAnkle);

  const leftShoulderElevation = angleFromVertical(leftShoulder, leftElbow);
  const rightShoulderElevation = angleFromVertical(rightShoulder, rightElbow);

  const trunk = angleFromVertical(midShoulder, midHip);
  const neck = angleFromVertical(nose, midShoulder);

  const leftWristProxy = angleFromHorizontal(leftElbow, leftWrist);
  const rightWristProxy = angleFromHorizontal(rightElbow, rightWrist);

  return {
    neck: neck ?? 0,
    shoulder: avg(leftShoulderElevation, rightShoulderElevation) ?? 0,
    elbow: avg(leftElbowAngle, rightElbowAngle) ?? 0,
    wristProxy: avg(leftWristProxy, rightWristProxy) ?? 0,
    trunk: trunk ?? 0,
    knee: avg(leftKneeAngle, rightKneeAngle) ?? 180
  };
}

function scoreSegment(segment, angle, repetition, force, staticLoad) {
  if (!Number.isFinite(angle)) return 0;

  let postureScore = 0;

  if (segment.id === "knee") {
    if (angle >= 150) postureScore = 18;
    else if (angle >= 110) postureScore = 45 + ((150 - angle) / 40) * 25;
    else postureScore = 75 + ((110 - angle) / 70) * 25;
  } else if (segment.id === "elbow") {
    if (angle >= 60 && angle <= 110) postureScore = 20;
    else if (angle <= 140) postureScore = 45;
    else postureScore = 75;
  } else {
    if (angle <= segment.safeMax) postureScore = 18 + (angle / Math.max(1, segment.safeMax)) * 12;
    else if (angle <= segment.warningMax) {
      postureScore =
        38 + ((angle - segment.safeMax) / Math.max(1, segment.warningMax - segment.safeMax)) * 26;
    } else {
      postureScore =
        70 + ((angle - segment.warningMax) / Math.max(1, 90 - segment.warningMax)) * 30;
    }
  }

  const exposure = repetition * 0.16 + force * 0.16 + staticLoad * 0.12;
  return clamp(Math.round(postureScore + exposure), 0, 100);
}

function computeConfidence(keypoints) {
  const relevant = [
    "nose",
    "left_shoulder",
    "right_shoulder",
    "left_elbow",
    "right_elbow",
    "left_wrist",
    "right_wrist",
    "left_hip",
    "right_hip",
    "left_knee",
    "right_knee",
    "left_ankle",
    "right_ankle"
  ];

  const map = byName(keypoints);
  const scores = relevant.map((name) => map[name]?.score || 0);
  const visible = scores.filter((s) => s >= 0.3).length;
  const avgScore = scores.reduce((a, b) => a + b, 0) / relevant.length;

  return clamp(Math.round(avgScore * 72 + (visible / relevant.length) * 28), 0, 100);
}

function mapPointToCanvas(p, video, canvas) {
  const rect = canvas.getBoundingClientRect();
  const vw = video.videoWidth || rect.width;
  const vh = video.videoHeight || rect.height;

  const scale = Math.max(rect.width / vw, rect.height / vh);
  const displayedW = vw * scale;
  const displayedH = vh * scale;
  const offsetX = (rect.width - displayedW) / 2;
  const offsetY = (rect.height - displayedH) / 2;

  return {
    x: rect.width - (p.x * scale + offsetX),
    y: p.y * scale + offsetY,
    score: p.score,
    name: p.name
  };
}

function draw(ctx, video, canvas, keypoints, risks, selectedId, exposureSummary) {
  const rect = canvas.getBoundingClientRect();
  ctx.clearRect(0, 0, rect.width, rect.height);
  ctx.save();

  ctx.fillStyle = "rgba(2, 6, 23, 0.14)";
  ctx.fillRect(0, 0, rect.width, rect.height);

  ctx.strokeStyle = "rgba(56, 189, 248, 0.11)";
  ctx.lineWidth = 1;

  for (let x = 0; x < rect.width; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, rect.height);
    ctx.stroke();
  }

  for (let y = 0; y < rect.height; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(rect.width, y);
    ctx.stroke();
  }

  const mapped = {};
  for (const p of keypoints || []) {
    if (valid(p, 0.2)) mapped[p.name] = mapPointToCanvas(p, video, canvas);
  }

  for (const [a, b] of LINKS) {
    const p1 = mapped[a];
    const p2 = mapped[b];
    if (!valid(p1, 0.2) || !valid(p2, 0.2)) continue;

    const alpha = clamp(((p1.score || 0) + (p2.score || 0)) / 2, 0.25, 1);

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.strokeStyle = `rgba(238, 245, 255, ${alpha * 0.76})`;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineWidth = 2;
    ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
    ctx.stroke();
  }

  Object.values(mapped).forEach((p) => {
    const isWrist = p.name.includes("wrist");
    const isShoulder = p.name.includes("shoulder");
    const radius = isWrist ? 11 : isShoulder ? 9 : 7;

    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = isWrist ? C.amber : C.bg;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = isWrist ? C.orange : C.cyan;
    ctx.stroke();
  });

  const riskById = {};
  for (const r of risks) riskById[r.id] = r;

  const hotspots = [
    { id: "neck", point: mapped.nose || mapped.left_shoulder, risk: riskById.neck },
    { id: "shoulder", point: mapped.right_shoulder || mapped.left_shoulder, risk: riskById.shoulder },
    { id: "elbow", point: mapped.right_elbow || mapped.left_elbow, risk: riskById.elbow },
    { id: "wrist", point: mapped.right_wrist || mapped.left_wrist, risk: riskById.wrist },
    { id: "trunk", point: mapped.right_hip || mapped.left_hip, risk: riskById.trunk },
    { id: "knee", point: mapped.right_knee || mapped.left_knee, risk: riskById.knee }
  ];

  for (const h of hotspots) {
    if (!h.point || !h.risk) continue;

    const selected = h.id === selectedId;
    const color = h.risk.color;
    const radius = selected ? 44 : 30;

    ctx.beginPath();
    ctx.arc(h.point.x, h.point.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = `${color}24`;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(h.point.x, h.point.y, radius, 0, Math.PI * 2);
    ctx.lineWidth = selected ? 4 : 2;
    ctx.strokeStyle = color;
    ctx.setLineDash([7, 7]);
    ctx.stroke();
    ctx.setLineDash([]);

    const label = `${h.risk.label}: ${h.risk.score}/100`;
    const boxW = Math.max(142, label.length * 7.4);
    const x = clamp(h.point.x + 18, 10, rect.width - boxW - 10);
    const y = clamp(h.point.y - 42, 10, rect.height - 40);

    ctx.fillStyle = "rgba(2, 6, 23, 0.84)";
    ctx.strokeStyle = `${color}99`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, boxW, 31, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.font = "800 12px Inter, system-ui";
    ctx.fillText(label, x + 10, y + 20);
  }

  ctx.fillStyle = "rgba(2, 6, 23, 0.76)";
  ctx.beginPath();
  ctx.roundRect(18, 18, 360, 72, 16);
  ctx.fill();

  ctx.fillStyle = C.green;
  ctx.font = "900 13px Inter, system-ui";
  ctx.fillText("CAMÉRA LIVE · DÉTECTION RÉELLE", 34, 44);

  ctx.fillStyle = C.cyan;
  ctx.font = "800 12px Inter, system-ui";
  ctx.fillText(`Session ${formatMs(exposureSummary?.totalMs || 0)} · Pic ${exposureSummary?.globalMaxScore || 0}/100`, 34, 68);

  ctx.restore();
}

function createTemporalExposureModel() {
  const segments = {};

  SEGMENTS.forEach((s) => {
    segments[s.id] = {
      id: s.id,
      label: s.label,
      totalMs: 0,
      lowMs: 0,
      moderateMs: 0,
      highMs: 0,
      criticalMs: 0,
      samples: 0,
      scoreSum: 0,
      angleSum: 0,
      maxScore: 0,
      maxAngle: 0,
      currentBand: "low",
      currentEpisodeStartMs: null,
      currentEpisodePeak: 0,
      currentEpisodeAngle: 0,
      events: []
    };
  });

  return {
    sessionStartMs: null,
    lastFrameMs: null,
    lastUiUpdateMs: 0,
    totalMs: 0,
    frameCount: 0,
    globalMaxScore: 0,
    globalScoreSum: 0,
    globalEvents: [],
    segments
  };
}

function updateTemporalExposure(model, risks, nowMs) {
  if (!model.sessionStartMs) {
    model.sessionStartMs = nowMs;
    model.lastFrameMs = nowMs;
    return model;
  }

  const deltaMs = Math.max(0, Math.min(600, nowMs - model.lastFrameMs));
  model.lastFrameMs = nowMs;
  model.totalMs = nowMs - model.sessionStartMs;
  model.frameCount += 1;

  const globalScore = risks.length
    ? Math.round(risks.reduce((sum, r) => sum + r.score, 0) / risks.length)
    : 0;

  model.globalMaxScore = Math.max(model.globalMaxScore, globalScore);
  model.globalScoreSum += globalScore;

  risks.forEach((risk) => {
    const seg = model.segments[risk.id];
    if (!seg) return;

    const band = temporalBand(risk.score);
    const previousBand = seg.currentBand;
    const previousWasRisk = previousBand === "high" || previousBand === "critical";
    const currentIsRisk = band === "high" || band === "critical";

    seg.totalMs += deltaMs;
    seg[`${band}Ms`] += deltaMs;
    seg.samples += 1;
    seg.scoreSum += risk.score;
    seg.angleSum += risk.angle || 0;
    seg.maxScore = Math.max(seg.maxScore, risk.score);
    seg.maxAngle = Math.max(seg.maxAngle, risk.angle || 0);

    if (!previousWasRisk && currentIsRisk) {
      seg.currentEpisodeStartMs = nowMs;
      seg.currentEpisodePeak = risk.score;
      seg.currentEpisodeAngle = risk.angle || 0;
      seg.currentBand = band;
    } else if (previousWasRisk && currentIsRisk) {
      seg.currentEpisodePeak = Math.max(seg.currentEpisodePeak, risk.score);
      seg.currentEpisodeAngle = Math.max(seg.currentEpisodeAngle, risk.angle || 0);
      seg.currentBand = band;
    } else if (previousWasRisk && !currentIsRisk) {
      const start = seg.currentEpisodeStartMs || nowMs;
      const duration = nowMs - start;

      if (duration >= 700) {
        const event = {
          id: `${risk.id}-${nowMs}`,
          segmentId: risk.id,
          segment: risk.label,
          startMs: start - model.sessionStartMs,
          endMs: nowMs - model.sessionStartMs,
          durationMs: duration,
          peak: seg.currentEpisodePeak,
          angle: seg.currentEpisodeAngle,
          level: temporalBandLabel(previousBand)
        };

        seg.events.unshift(event);
        seg.events = seg.events.slice(0, 30);

        model.globalEvents.unshift(event);
        model.globalEvents = model.globalEvents
          .sort((a, b) => b.peak - a.peak || b.durationMs - a.durationMs)
          .slice(0, 80);
      }

      seg.currentEpisodeStartMs = null;
      seg.currentEpisodePeak = 0;
      seg.currentEpisodeAngle = 0;
      seg.currentBand = band;
    } else {
      seg.currentBand = band;
    }
  });

  return model;
}

function summarizeTemporalExposure(model) {
  const totalMs = model.totalMs || 0;

  const segmentRows = Object.values(model.segments).map((seg) => {
    const avgScore = seg.samples ? Math.round(seg.scoreSum / seg.samples) : 0;
    const avgAngle = seg.samples ? Math.round(seg.angleSum / seg.samples) : 0;
    const riskyMs = seg.moderateMs + seg.highMs + seg.criticalMs;
    const severeMs = seg.highMs + seg.criticalMs;
    const frequencyPerMinute =
      totalMs > 0 ? Number(((seg.events.length / (totalMs / 60000)) || 0).toFixed(2)) : 0;

    const exposureIndex = clamp(
      Math.round(
        avgScore * 0.3 +
          seg.maxScore * 0.22 +
          (riskyMs / Math.max(1, totalMs)) * 20 +
          (severeMs / Math.max(1, totalMs)) * 30 +
          frequencyPerMinute * 5
      ),
      0,
      100
    );

    return {
      id: seg.id,
      label: seg.label,
      totalMs: seg.totalMs,
      lowMs: seg.lowMs,
      moderateMs: seg.moderateMs,
      highMs: seg.highMs,
      criticalMs: seg.criticalMs,
      riskyMs,
      severeMs,
      avgScore,
      avgAngle,
      maxScore: seg.maxScore,
      maxAngle: seg.maxAngle,
      eventsCount: seg.events.length,
      frequencyPerMinute,
      exposureIndex,
      events: seg.events
    };
  });

  return {
    totalMs,
    frameCount: model.frameCount,
    globalAverage: model.frameCount
      ? Math.round(model.globalScoreSum / Math.max(1, model.frameCount))
      : 0,
    globalMaxScore: model.globalMaxScore,
    segmentRows: segmentRows.sort((a, b) => b.exposureIndex - a.exposureIndex),
    globalEvents: model.globalEvents
  };
}

function segmentRecommendation(id) {
  if (id === "neck") return "Réduire la flexion cervicale, ajuster hauteur de vision, alterner les tâches visuelles et prévoir micro-pauses cervicales.";
  if (id === "shoulder") return "Réduire bras levés, rapprocher outils et matières, organiser les prises entre coude et épaule.";
  if (id === "elbow") return "Éviter amplitudes extrêmes, adapter hauteur poste, réduire gestes répétitifs et efforts de traction.";
  if (id === "wrist") return "Favoriser poignet neutre, réduire force de préhension, adapter outils, ajouter MediaPipe Hands pour analyse fine.";
  if (id === "trunk") return "Réduire flexion/torsion, rapprocher matière, ajuster hauteur table, organiser rotation et micro-pauses lombaires.";
  if (id === "knee") return "Stabiliser appuis, limiter flexion prolongée, prévoir tapis antifatigue et alternance assis-debout.";
  return "Valider avec observation ergonomique terrain.";
}

function exportScientificTMSReport({
  risks,
  composite,
  confidence,
  rula,
  reba,
  repetition,
  force,
  staticLoad,
  keypoints,
  selectedSource,
  exposureSummary,
  operatorProfile,
  environmentProfile,
  subjectiveProfile
}) {
  const doc = new jsPDF("p", "mm", "a4");
  const now = new Date();
  const reliableKeypoints = keypoints.filter((p) => (p.score || 0) >= 0.3).length;
  const maxRisk = risks.length ? Math.max(...risks.map((r) => r.score)) : 0;
  const critical = [...risks].filter((r) => r.score >= 60).sort((a, b) => b.score - a.score);

  doc.setFillColor(5, 7, 11);
  doc.rect(0, 0, 210, 36, "F");
  doc.setTextColor(238, 245, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Rapport scientifique AR Ergonomics TMS", 14, 14);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Caméra live · Segments risqués · Durées d'exposition · Fréquence · Recommandations", 14, 22);
  doc.text(`Date : ${now.toLocaleDateString()} ${now.toLocaleTimeString()}`, 14, 29);

  doc.setTextColor(30, 41, 59);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("1. Synthèse exécutive", 14, 48);

  autoTable(doc, {
    startY: 54,
    theme: "grid",
    head: [["Indicateur", "Valeur", "Interprétation"]],
    body: [
      ["Score composite TMS", `${composite}/100`, scientificBand(composite)],
      ["Risque maximal instantané", `${maxRisk}/100`, scientificBand(maxRisk)],
      ["Score moyen temporel", `${exposureSummary.globalAverage}/100`, scientificBand(exposureSummary.globalAverage)],
      ["Pic global temporel", `${exposureSummary.globalMaxScore}/100`, scientificBand(exposureSummary.globalMaxScore)],
      ["Durée totale session", formatMs(exposureSummary.totalMs), "Durée d'observation exploitable"],
      ["RULA estimé", `${rula}/7`, rula >= 6 ? "Action rapide nécessaire" : rula >= 4 ? "Investigation / correction" : "Acceptable"],
      ["REBA estimé", `${reba}/11`, reba >= 8 ? "Risque élevé" : reba >= 4 ? "Risque moyen" : "Risque faible"],
      ["Fiabilité caméra", `${confidence}%`, confidence >= 75 ? "Tracking exploitable" : "Tracking à améliorer"],
      ["Keypoints fiables", `${reliableKeypoints}/17`, "Points corporels avec confiance suffisante"],
      ["Source vidéo", selectedSource || "Caméra système", "Entrée utilisée pendant l'analyse"]
    ],
    styles: { fontSize: 8.4, cellPadding: 2.1 },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] }
  });

  let y = doc.lastAutoTable.finalY + 9;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("2. Profil opérateur, poste et contexte", 14, y);

  autoTable(doc, {
    startY: y + 6,
    theme: "grid",
    head: [["Variable", "Valeur"]],
    body: [
      ["Opérateur / code anonymisé", operatorProfile.operatorCode || "Non renseigné"],
      ["Poste / activité", operatorProfile.workstation || "Non renseigné"],
      ["Taille opérateur", operatorProfile.heightCm ? `${operatorProfile.heightCm} cm` : "Non renseigné"],
      ["Charge manipulée", operatorProfile.loadKg ? `${operatorProfile.loadKg} kg` : "Non renseigné"],
      ["Luminosité", environmentProfile.lux ? `${environmentProfile.lux} lux` : "Non renseigné"],
      ["Température", environmentProfile.temperature ? `${environmentProfile.temperature} °C` : "Non renseigné"],
      ["Borg effort perçu", subjectiveProfile.borg ? `${subjectiveProfile.borg}/20` : "Non renseigné"],
      ["Douleurs déclarées", subjectiveProfile.nordic || "Non renseigné"],
      ["Répétitivité", `${repetition}%`],
      ["Force / effort", `${force}%`],
      ["Maintien statique", `${staticLoad}%`]
    ],
    styles: { fontSize: 8.2, cellPadding: 2 },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] }
  });

  y = doc.lastAutoTable.finalY + 9;

  if (y > 235) {
    doc.addPage();
    y = 18;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("3. Échelle scientifique d'évaluation TMS", 14, y);

  autoTable(doc, {
    startY: y + 6,
    theme: "grid",
    head: [["Score", "Niveau", "Action", "Signification"]],
    body: [
      ["0–39", "Acceptable", "Maintien / prévention", "Exposition faible dans les conditions observées."],
      ["40–59", "Modéré", "Surveillance", "Exposition présente, à suivre selon durée, force et répétition."],
      ["60–79", "Élevé", "Correction prioritaire", "Exposition importante nécessitant amélioration du poste."],
      ["80–100", "Très critique", "Action immédiate", "Exposition très élevée, risque TMS important si répétée ou maintenue."]
    ],
    styles: { fontSize: 8.2, cellPadding: 2 },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] }
  });

  y = doc.lastAutoTable.finalY + 9;

  if (y > 235) {
    doc.addPage();
    y = 18;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("4. Analyse segmentaire instantanée", 14, y);

  autoTable(doc, {
    startY: y + 6,
    theme: "grid",
    head: [["Segment", "Angle", "Score", "Niveau", "Référence", "Recommandation"]],
    body: [...risks]
      .sort((a, b) => b.score - a.score)
      .map((r) => [
        r.label,
        `${r.angle}°`,
        `${r.score}/100`,
        scientificBand(r.score),
        r.standard,
        segmentRecommendation(r.id)
      ]),
    styles: { fontSize: 7.1, cellPadding: 1.7, overflow: "linebreak" },
    columnStyles: {
      0: { cellWidth: 25 },
      1: { cellWidth: 14 },
      2: { cellWidth: 17 },
      3: { cellWidth: 38 },
      4: { cellWidth: 24 },
      5: { cellWidth: 72 }
    },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] }
  });

  y = doc.lastAutoTable.finalY + 9;

  if (y > 225) {
    doc.addPage();
    y = 18;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("5. Analyse temporelle des expositions", 14, y);

  autoTable(doc, {
    startY: y + 6,
    theme: "grid",
    head: [["Segment", "Moy.", "Pic", "Modéré", "Élevé", "Critique", "Fréq/min", "Indice expo"]],
    body: exposureSummary.segmentRows.map((r) => [
      r.label,
      `${r.avgScore}/100`,
      `${r.maxScore}/100`,
      formatMs(r.moderateMs),
      formatMs(r.highMs),
      formatMs(r.criticalMs),
      `${r.frequencyPerMinute}`,
      `${r.exposureIndex}/100`
    ]),
    styles: { fontSize: 7.4, cellPadding: 1.8 },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] }
  });

  y = doc.lastAutoTable.finalY + 9;

  if (y > 225) {
    doc.addPage();
    y = 18;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("6. Moments exacts des épisodes à risque", 14, y);

  autoTable(doc, {
    startY: y + 6,
    theme: "grid",
    head: [["Segment", "Début", "Fin", "Durée", "Pic", "Angle max", "Niveau"]],
    body: exposureSummary.globalEvents.length
      ? exposureSummary.globalEvents.slice(0, 35).map((e) => [
          e.segment,
          formatMs(e.startMs),
          formatMs(e.endMs),
          formatMs(e.durationMs),
          `${e.peak}/100`,
          `${e.angle}°`,
          e.level
        ])
      : [["-", "-", "-", "-", "-", "-", "Aucun épisode élevé/critique enregistré"]],
    styles: { fontSize: 7.4, cellPadding: 1.8 },
    headStyles: { fillColor: [127, 29, 29], textColor: [255, 255, 255] }
  });

  y = doc.lastAutoTable.finalY + 9;

  if (y > 225) {
    doc.addPage();
    y = 18;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("7. Priorités ergonomiques", 14, y);

  autoTable(doc, {
    startY: y + 6,
    theme: "grid",
    head: [["Priorité", "Segment", "Indice exposition", "Score max", "Action recommandée"]],
    body: exposureSummary.segmentRows.slice(0, 6).map((r, i) => [
      `${i + 1}`,
      r.label,
      `${r.exposureIndex}/100`,
      `${r.maxScore}/100`,
      segmentRecommendation(r.id)
    ]),
    styles: { fontSize: 7.6, cellPadding: 1.8, overflow: "linebreak" },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] }
  });

  y = doc.lastAutoTable.finalY + 9;

  if (y > 230) {
    doc.addPage();
    y = 18;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("8. Limites scientifiques et validation", 14, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.8);
  doc.setTextColor(51, 65, 85);

  const limits = [
    "Analyse 2D basée sur caméra live et keypoints détectés ; elle doit être validée par observation terrain.",
    "Fiabilité meilleure avec corps entier visible, bonne lumière, caméra stable et angle de vue de profil ou à 45°.",
    "Le poignet est estimé par proxy ; MediaPipe Hands est recommandé pour doigts, préhension et déviation fine.",
    "Les scores RULA/REBA sont des estimations numériques et non un diagnostic médical.",
    "Les durées et fréquences dépendent de la qualité de capture et de la durée réelle de la session.",
    "Les facteurs force, répétitivité, maintien statique, Borg et Nordique doivent être renseignés au plus près du travail réel."
  ];

  doc.text(doc.splitTextToSize(limits.map((x) => `• ${x}`).join("\n"), 182), 14, y + 7);

  const pages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(`ErgoAI TMS · Rapport automatique · Page ${i}/${pages}`, 14, 291);
  }

  doc.save(`rapport-webar-tms-avance-${now.toISOString().slice(0, 10)}.pdf`);
}

function Kpi({ label, value, suffix = "", color }) {
  return (
    <div
      style={{
        padding: 14,
        borderRadius: 20,
        background: C.panel2,
        border: `1px solid ${C.border}`
      }}
    >
      <div style={{ color: C.muted, fontSize: 12, fontWeight: 800 }}>{label}</div>
      <div style={{ marginTop: 7, display: "flex", alignItems: "baseline", gap: 5 }}>
        <strong style={{ color, fontSize: 30, letterSpacing: "-0.05em" }}>
          {value}
        </strong>
        <span style={{ color: C.muted, fontSize: 12, fontWeight: 800 }}>{suffix}</span>
      </div>
    </div>
  );
}

function FieldLabel({ children }) {
  return <span style={{ color: C.muted, fontSize: 12, fontWeight: 900 }}>{children}</span>;
}

function TextInput({ value, onChange, placeholder, type = "text" }) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        width: "100%",
        padding: "11px 12px",
        borderRadius: 14,
        border: `1px solid ${C.border}`,
        background: "rgba(2,6,23,.64)",
        color: C.text,
        fontWeight: 800
      }}
    />
  );
}

function SelectInput({ value, onChange, children }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        width: "100%",
        padding: "11px 12px",
        borderRadius: 14,
        border: `1px solid ${C.border}`,
        background: "rgba(2,6,23,.64)",
        color: C.text,
        fontWeight: 800
      }}
    >
      {children}
    </select>
  );
}

function GlobalStyleInjector() {
  useEffect(() => {
    const id = "webar-tms-ultra-style";
    if (document.getElementById(id)) return;

    const style = document.createElement("style");
    style.id = id;
    style.textContent = `
      * { box-sizing: border-box; }

      .panel {
        border: 1px solid rgba(148, 163, 184, 0.18);
        background: rgba(15, 23, 42, 0.62);
        border-radius: 26px;
        box-shadow: 0 24px 70px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.05);
        backdrop-filter: blur(18px);
      }

      .stage {
        position: relative;
        min-height: 720px;
        overflow: hidden;
        border-radius: 30px;
        border: 1px solid rgba(148, 163, 184, 0.22);
        background:
          linear-gradient(rgba(56, 189, 248, 0.08) 1px, transparent 1px),
          linear-gradient(90deg, rgba(56, 189, 248, 0.08) 1px, transparent 1px),
          rgba(2, 6, 23, 0.78);
        background-size: 44px 44px;
      }

      .video,
      .canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .video {
        transform: scaleX(-1);
        opacity: 0.72;
        filter: contrast(1.08) saturate(1.05);
      }

      .canvas { z-index: 2; }

      .button {
        border: 1px solid rgba(148, 163, 184, 0.24);
        color: #eef5ff;
        background: rgba(15, 23, 42, 0.78);
        padding: 12px 15px;
        border-radius: 15px;
        font-weight: 950;
        cursor: pointer;
      }

      .button.primary {
        background: linear-gradient(135deg, rgba(56, 189, 248, 0.34), rgba(37, 99, 235, 0.36));
        border-color: rgba(56, 189, 248, 0.44);
      }

      .button.stop {
        background: linear-gradient(135deg, rgba(239, 68, 68, 0.24), rgba(249, 115, 22, 0.24));
        border-color: rgba(239, 68, 68, 0.42);
      }

      .chip {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        width: fit-content;
        padding: 8px 11px;
        border-radius: 999px;
        border: 1px solid rgba(148, 163, 184, 0.18);
        background: rgba(2, 6, 23, 0.5);
        color: #94a3b8;
        font-size: 12px;
        font-weight: 900;
      }

      .dot {
        width: 8px;
        height: 8px;
        border-radius: 999px;
        background: #22c55e;
        box-shadow: 0 0 18px rgba(34, 197, 94, 0.8);
      }

      @media (max-width: 1180px) {
        .responsive-grid,
        .main-layout,
        .top-layout {
          grid-template-columns: 1fr !important;
        }

        .stage {
          min-height: 560px;
        }
      }
    `;
    document.head.appendChild(style);
    return () => {
      const node = document.getElementById(id);
      if (node) node.remove();
    };
  }, []);

  return null;
}

export default function WebARTMSAnalyzer() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const detectorRef = useRef(null);
  const rafRef = useRef(null);
  const streamRef = useRef(null);
  const exposureModelRef = useRef(createTemporalExposureModel());

  const [mounted, setMounted] = useState(false);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [isLive, setIsLive] = useState(false);
  const [selectedId, setSelectedId] = useState("wrist");
  const [keypoints, setKeypoints] = useState([]);
  const [angles, setAngles] = useState({
    neck: 0,
    shoulder: 0,
    elbow: 0,
    wristProxy: 0,
    trunk: 0,
    knee: 180
  });

  const [repetition, setRepetition] = useState(45);
  const [force, setForce] = useState(25);
  const [staticLoad, setStaticLoad] = useState(35);

  const [videoSourceType, setVideoSourceType] = useState("system");
  const [availableCameras, setAvailableCameras] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  const [ipCameraUrl, setIpCameraUrl] = useState("");
  const [sourceDiagnostic, setSourceDiagnostic] = useState("Aucune source activée.");

  const [operatorProfile, setOperatorProfile] = useState({
    operatorCode: "OP-ANON",
    workstation: "Poste textile / TMS",
    heightCm: "",
    loadKg: ""
  });

  const [environmentProfile, setEnvironmentProfile] = useState({
    lux: "",
    temperature: ""
  });

  const [subjectiveProfile, setSubjectiveProfile] = useState({
    borg: "",
    nordic: ""
  });

  const [exposureSummary, setExposureSummary] = useState(() =>
    summarizeTemporalExposure(createTemporalExposureModel())
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  const confidence = useMemo(() => computeConfidence(keypoints), [keypoints]);

  const risks = useMemo(() => {
    return SEGMENTS.map((s) => {
      const angle = angles[s.angleKey];
      const score = scoreSegment(s, angle, repetition, force, staticLoad);
      return {
        ...s,
        angle,
        score,
        color: riskColor(score),
        level: riskLabel(score)
      };
    });
  }, [angles, repetition, force, staticLoad]);

  const composite = useMemo(() => {
    if (!risks.length) return 0;
    const avgRisk = risks.reduce((a, b) => a + b.score, 0) / risks.length;
    const maxRisk = Math.max(...risks.map((r) => r.score));
    return Math.round(avgRisk * 0.55 + maxRisk * 0.45);
  }, [risks]);

  const selected = risks.find((r) => r.id === selectedId) || risks[0];
  const rula = clamp(Math.round(1 + (Math.max(...risks.map((r) => r.score)) / 100) * 6), 1, 7);
  const reba = clamp(Math.round(1 + (composite / 100) * 10), 1, 11);

  const selectedSource =
    videoSourceType === "ip"
      ? ipCameraUrl || "Caméra IP / Wi-Fi"
      : availableCameras.find((camera) => camera.deviceId === selectedDeviceId)?.label ||
        videoSourceType ||
        "Caméra système";

  const refreshCameraDevices = async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) {
        setSourceDiagnostic("enumerateDevices non supporté par ce navigateur.");
        return;
      }

      const devices = await navigator.mediaDevices.enumerateDevices();
      const cameras = devices.filter((device) => device.kind === "videoinput");
      setAvailableCameras(cameras);

      if (!selectedDeviceId && cameras[0]?.deviceId) {
        setSelectedDeviceId(cameras[0].deviceId);
      }

      const names = cameras.map((c) => c.label || "Caméra sans nom").join(" · ");
      setSourceDiagnostic(
        cameras.length
          ? `Caméras détectées : ${names}`
          : "Aucune caméra détectée. Vérifie les permissions Windows/navigateur."
      );
    } catch (err) {
      console.error(err);
      setSourceDiagnostic("Impossible de lister les caméras. Autorise la caméra dans le navigateur.");
    }
  };

  useEffect(() => {
    if (!mounted) return;
    refreshCameraDevices();

    if (navigator.mediaDevices?.addEventListener) {
      navigator.mediaDevices.addEventListener("devicechange", refreshCameraDevices);
      return () => navigator.mediaDevices.removeEventListener("devicechange", refreshCameraDevices);
    }
  }, [mounted]);

  useEffect(() => {
    if (!mounted) return;

    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;

      canvas.width = Math.floor(rect.width * ratio);
      canvas.height = Math.floor(rect.height * ratio);

      const ctx = canvas.getContext("2d");
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [mounted]);

  const resetExposure = () => {
    exposureModelRef.current = createTemporalExposureModel();
    setExposureSummary(summarizeTemporalExposure(exposureModelRef.current));
  };

  const stopCamera = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }

    streamRef.current = null;
    setIsLive(false);
    setStatus("idle");
  };

  const startCamera = async () => {
    try {
      setError("");
      setStatus("loading");

      if (videoSourceType === "ip") {
        throw new Error(
          "Caméra IP/RTSP non lisible directement par getUserMedia. Utilise DroidCam/Iriun comme caméra virtuelle Windows, ou ajoute un proxy backend FastAPI/OpenCV MJPEG/RTSP."
        );
      }

      if (videoSourceType === "bluetooth") {
        throw new Error(
          "Une caméra Bluetooth doit être exposée par Windows comme webcam système pour être lisible par le navigateur."
        );
      }

      await tf.setBackend("webgl");
      await tf.ready();

      if (!detectorRef.current) {
        detectorRef.current = await poseDetection.createDetector(
          poseDetection.SupportedModels.MoveNet,
          {
            modelType: poseDetection.movenet.modelType.SINGLEPOSE_THUNDER,
            enableSmoothing: true
          }
        );
      }

      const videoConstraints = selectedDeviceId
        ? {
            deviceId: { exact: selectedDeviceId },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        : {
            facingMode: "user",
            width: { ideal: 1280 },
            height: { ideal: 720 }
          };

      const stream = await navigator.mediaDevices.getUserMedia({
        video: videoConstraints,
        audio: false
      });

      streamRef.current = stream;

      const video = videoRef.current;
      video.srcObject = stream;
      await safeVideoPlay(video);

      await refreshCameraDevices();
      resetExposure();

      setIsLive(true);
      setStatus("running");

      const loop = async () => {
        const detector = detectorRef.current;
        const canvas = canvasRef.current;
        const videoEl = videoRef.current;

        if (!detector || !canvas || !videoEl || videoEl.readyState < 2) {
          rafRef.current = requestAnimationFrame(loop);
          return;
        }

        const poses = await detector.estimatePoses(videoEl, {
          maxPoses: 1,
          flipHorizontal: false
        });

        const pose = poses?.[0];
        const nextKeypoints = pose?.keypoints || [];
        setKeypoints(nextKeypoints);

        const points = byName(nextKeypoints);
        const nextAngles = computeAngles(points);
        setAngles(nextAngles);

        const currentRisks = SEGMENTS.map((s) => {
          const angle = nextAngles[s.angleKey];
          const score = scoreSegment(s, angle, repetition, force, staticLoad);
          return {
            ...s,
            angle,
            score,
            color: riskColor(score),
            level: riskLabel(score)
          };
        });

        const nowMs = performance.now();
        updateTemporalExposure(exposureModelRef.current, currentRisks, nowMs);

        let currentSummary = exposureSummary;
        if (nowMs - exposureModelRef.current.lastUiUpdateMs > 1000) {
          exposureModelRef.current.lastUiUpdateMs = nowMs;
          currentSummary = summarizeTemporalExposure(exposureModelRef.current);
          setExposureSummary(currentSummary);
        }

        const ctx = canvas.getContext("2d");
        draw(ctx, videoEl, canvas, nextKeypoints, currentRisks, selectedId, currentSummary);

        rafRef.current = requestAnimationFrame(loop);
      };

      loop();
    } catch (err) {
      console.error(err);
      setError(
        err?.message ||
          "Impossible d'activer la caméra. Vérifie l'autorisation caméra du navigateur et que la page tourne sur localhost ou HTTPS."
      );
      setStatus("error");
      setIsLive(false);
    }
  };

  const handlePdfExport = () => {
    exportScientificTMSReport({
      risks,
      composite,
      confidence,
      rula,
      reba,
      repetition,
      force,
      staticLoad,
      keypoints,
      selectedSource,
      exposureSummary,
      operatorProfile,
      environmentProfile,
      subjectiveProfile
    });
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  if (!mounted) {
    return (
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: C.bg,
          color: C.text,
          fontFamily: "Inter, system-ui, sans-serif"
        }}
      >
        Initialisation caméra live TMS...
      </main>
    );
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: 22,
        background:
          "radial-gradient(circle at 12% 12%, rgba(56,189,248,.16), transparent 32%), radial-gradient(circle at 88% 8%, rgba(139,92,246,.16), transparent 30%), linear-gradient(135deg, #020617 0%, #05070B 52%, #08111F 100%)",
        color: C.text,
        fontFamily:
          "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
      }}
    >
      <GlobalStyleInjector />

      <section style={{ maxWidth: 1640, margin: "0 auto", display: "grid", gap: 18 }}>
        <header className="top-layout" style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 16, alignItems: "center" }}>
          <div>
            <div className="chip">
              <span className="dot" />
              Caméra live · MoveNet · Sources multiples · Durées · Fréquences · PDF avancé
            </div>

            <h1
              style={{
                margin: "14px 0 8px",
                fontSize: "clamp(32px, 4.7vw, 66px)",
                lineHeight: 0.94,
                letterSpacing: "-0.06em",
                fontWeight: 950
              }}
            >
              AR Ergonomics TMS{" "}
              <span
                style={{
                  background: "linear-gradient(90deg, #38BDF8, #22C55E, #A78BFA)",
                  WebkitBackgroundClip: "text",
                  color: "transparent"
                }}
              >
                Ultra Scientific
              </span>
            </h1>

            <p style={{ margin: 0, color: C.muted, maxWidth: 1040, lineHeight: 1.7, fontSize: 15 }}>
              Détection réelle par caméra live : skeleton, angles, segments risqués,
              durées d'exposition, fréquence des épisodes, moments exacts, facteurs humains,
              échelle scientifique et rapport PDF détaillé.
            </p>
          </div>

          <div className="panel" style={{ padding: 14, display: "grid", gridTemplateColumns: "repeat(4, minmax(110px, 1fr))", gap: 10 }}>
            <Kpi label="Composite" value={composite} suffix="/100" color={riskColor(composite)} />
            <Kpi label="Fiabilité" value={confidence} suffix="%" color={C.cyan} />
            <Kpi label="RULA" value={rula} suffix="/7" color={C.amber} />
            <Kpi label="REBA" value={reba} suffix="/11" color={C.orange} />
          </div>
        </header>

        <section
          className="panel"
          style={{
            padding: 18,
            border: "1px solid rgba(56,189,248,.38)",
            background: "linear-gradient(135deg, rgba(56,189,248,.13), rgba(15,23,42,.72))"
          }}
        >
          <div className="responsive-grid" style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 16, alignItems: "center" }}>
            <div>
              <div style={{ color: C.cyan, fontSize: 12, fontWeight: 950, letterSpacing: ".08em", textTransform: "uppercase" }}>
                Rapport PDF scientifique avancé
              </div>

              <h2 style={{ margin: "8px 0 6px", fontSize: 25 }}>
                Rapport détaillé : segments, durées, fréquences et moments exacts
              </h2>

              <p style={{ margin: 0, color: C.muted, lineHeight: 1.65, fontSize: 13 }}>
                Le PDF inclut synthèse, scores, profil opérateur, facteurs humains, analyse segmentaire,
                exposition temporelle, épisodes à risque, fréquence/minute et recommandations ergonomiques.
              </p>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button type="button" className="button" onClick={resetExposure}>
                Réinitialiser exposition
              </button>
              <button type="button" className="button primary" onClick={handlePdfExport} style={{ minWidth: 220, minHeight: 52, fontSize: 15 }}>
                Exporter rapport PDF
              </button>
            </div>
          </div>

          <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 10 }}>
            {RISK_SCALE.map((row) => (
              <div key={row.label} style={{ padding: 12, borderRadius: 16, border: `1px solid ${row.color}44`, background: `${row.color}12` }}>
                <strong style={{ color: row.color, fontSize: 15 }}>{row.min}–{row.max}</strong>
                <div style={{ color: C.text, fontWeight: 950, marginTop: 4 }}>{row.label}</div>
                <div style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>{row.action}</div>
              </div>
            ))}
          </div>
        </section>

        {error ? (
          <div className="panel" style={{ padding: 16, color: C.red, borderColor: "rgba(239,68,68,.38)" }}>
            {error}
          </div>
        ) : null}

        <section className="main-layout" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.55fr) minmax(420px, .95fr)", gap: 18, alignItems: "start" }}>
          <div className="stage">
            <video ref={videoRef} className="video" muted playsInline />
            <canvas ref={canvasRef} className="canvas" />

            {!isLive ? (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  zIndex: 4,
                  display: "grid",
                  placeItems: "center",
                  padding: 30,
                  textAlign: "center",
                  background: "radial-gradient(circle at center, rgba(56,189,248,.14), rgba(2,6,23,.76))"
                }}
              >
                <div>
                  <div
                    style={{
                      width: 116,
                      height: 116,
                      margin: "0 auto 18px",
                      borderRadius: 34,
                      border: "1px solid rgba(56,189,248,.36)",
                      background: "rgba(15,23,42,.64)",
                      display: "grid",
                      placeItems: "center",
                      color: C.cyan,
                      fontSize: 34,
                      fontWeight: 950
                    }}
                  >
                    LIVE
                  </div>

                  <h2 style={{ margin: 0, fontSize: 30 }}>Active la caméra pour commencer</h2>
                  <p style={{ margin: "12px auto 0", maxWidth: 680, color: C.muted, lineHeight: 1.7 }}>
                    Utilise webcam PC, USB, DroidCam ou Iriun comme caméra virtuelle Windows.
                    L'analyse temporelle commence à l'activation de la caméra.
                  </p>
                </div>
              </div>
            ) : null}

            <div style={{ position: "absolute", zIndex: 6, left: 18, right: 18, bottom: 18, display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
              {!isLive ? (
                <button type="button" className="button primary" onClick={startCamera}>
                  Activer caméra live
                </button>
              ) : (
                <button type="button" className="button stop" onClick={stopCamera}>
                  Arrêter caméra
                </button>
              )}

              <div className="chip">
                <span className="dot" style={{ background: riskColor(composite), boxShadow: `0 0 18px ${riskColor(composite)}` }} />
                {status === "loading" ? "Chargement IA..." : isLive ? `Risque ${riskLabel(composite)}` : "En attente caméra"}
              </div>

              <div className="chip">Session : {formatMs(exposureSummary.totalMs)}</div>
              <div className="chip">Keypoints fiables : {keypoints.filter((p) => (p.score || 0) >= 0.3).length}/17</div>
            </div>
          </div>

          <aside style={{ display: "grid", gap: 14 }}>
            <div className="panel" style={{ padding: 16 }}>
              <h2 style={{ margin: 0, fontSize: 21 }}>Sources vidéo</h2>
              <p style={{ margin: "7px 0 0", color: C.muted, fontSize: 13, lineHeight: 1.6 }}>
                DroidCam et Iriun apparaissent ici si leurs drivers Windows sont installés.
              </p>

              <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
                <label style={{ display: "grid", gap: 7 }}>
                  <FieldLabel>Type de source</FieldLabel>
                  <SelectInput value={videoSourceType} onChange={setVideoSourceType}>
                    <option value="system">Webcam système / USB / intégrée</option>
                    <option value="droidcam">DroidCam virtuelle</option>
                    <option value="iriun">Iriun Webcam virtuelle</option>
                    <option value="ip">Caméra Wi-Fi / IP / RTSP</option>
                    <option value="bluetooth">Bluetooth via webcam Windows</option>
                  </SelectInput>
                </label>

                {(videoSourceType === "system" || videoSourceType === "droidcam" || videoSourceType === "iriun") && (
                  <label style={{ display: "grid", gap: 7 }}>
                    <FieldLabel>Caméra détectée</FieldLabel>
                    <SelectInput value={selectedDeviceId} onChange={setSelectedDeviceId}>
                      <option value="">Auto / première caméra disponible</option>
                      {availableCameras.map((camera, index) => (
                        <option key={camera.deviceId || index} value={camera.deviceId}>
                          {camera.label || `Caméra ${index + 1}`}
                        </option>
                      ))}
                    </SelectInput>
                  </label>
                )}

                {videoSourceType === "ip" && (
                  <label style={{ display: "grid", gap: 7 }}>
                    <FieldLabel>URL caméra Wi-Fi / IP</FieldLabel>
                    <TextInput value={ipCameraUrl} onChange={setIpCameraUrl} placeholder="Exemple : http://192.168.1.20:4747/video" />
                    <div style={{ color: C.amber, fontSize: 12, lineHeight: 1.55 }}>
                      Les flux IP, RTSP ou MJPEG ne sont pas toujours lisibles directement par le navigateur
                      à cause des codecs, du CORS et des limites de getUserMedia. Le plus fiable est DroidCam/Iriun
                      comme caméra virtuelle Windows. Pour une caméra IP/RTSP avancée, ajoute un proxy backend FastAPI/OpenCV.
                    </div>
                  </label>
                )}

                {videoSourceType === "bluetooth" && (
                  <div style={{ padding: 12, borderRadius: 16, border: "1px solid rgba(245,158,11,.35)", background: "rgba(245,158,11,.10)", color: C.amber, fontSize: 13, lineHeight: 1.6 }}>
                    Les caméras Bluetooth ne sont pas accessibles directement par le navigateur.
                    Connecte-les d'abord à Windows comme périphérique webcam, puis clique sur « Rafraîchir caméras ».
                  </div>
                )}

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button type="button" className="button" onClick={refreshCameraDevices}>Rafraîchir caméras</button>
                  <button type="button" className="button primary" onClick={startCamera}>Tester cette source</button>
                </div>

                <div style={{ padding: 12, borderRadius: 16, border: `1px solid ${C.border}`, background: "rgba(2,6,23,.36)", color: C.muted, fontSize: 12, lineHeight: 1.55 }}>
                  {sourceDiagnostic}
                </div>
              </div>
            </div>

            <div className="panel" style={{ padding: 16 }}>
              <h2 style={{ margin: 0, fontSize: 21 }}>Profil opérateur / contexte</h2>
              <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
                <label style={{ display: "grid", gap: 6 }}>
                  <FieldLabel>Code opérateur anonymisé</FieldLabel>
                  <TextInput value={operatorProfile.operatorCode} onChange={(v) => setOperatorProfile((p) => ({ ...p, operatorCode: v }))} placeholder="OP-ANON" />
                </label>
                <label style={{ display: "grid", gap: 6 }}>
                  <FieldLabel>Poste / activité</FieldLabel>
                  <TextInput value={operatorProfile.workstation} onChange={(v) => setOperatorProfile((p) => ({ ...p, workstation: v }))} placeholder="Poste de coupe / repassage / assemblage..." />
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <label style={{ display: "grid", gap: 6 }}>
                    <FieldLabel>Taille cm</FieldLabel>
                    <TextInput type="number" value={operatorProfile.heightCm} onChange={(v) => setOperatorProfile((p) => ({ ...p, heightCm: v }))} placeholder="165" />
                  </label>
                  <label style={{ display: "grid", gap: 6 }}>
                    <FieldLabel>Charge kg</FieldLabel>
                    <TextInput type="number" value={operatorProfile.loadKg} onChange={(v) => setOperatorProfile((p) => ({ ...p, loadKg: v }))} placeholder="5" />
                  </label>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <label style={{ display: "grid", gap: 6 }}>
                    <FieldLabel>Lux</FieldLabel>
                    <TextInput type="number" value={environmentProfile.lux} onChange={(v) => setEnvironmentProfile((p) => ({ ...p, lux: v }))} placeholder="350" />
                  </label>
                  <label style={{ display: "grid", gap: 6 }}>
                    <FieldLabel>Température °C</FieldLabel>
                    <TextInput type="number" value={environmentProfile.temperature} onChange={(v) => setEnvironmentProfile((p) => ({ ...p, temperature: v }))} placeholder="22" />
                  </label>
                </div>
                <label style={{ display: "grid", gap: 6 }}>
                  <FieldLabel>Borg 6–20</FieldLabel>
                  <TextInput type="number" value={subjectiveProfile.borg} onChange={(v) => setSubjectiveProfile((p) => ({ ...p, borg: v }))} placeholder="13" />
                </label>
                <label style={{ display: "grid", gap: 6 }}>
                  <FieldLabel>Questionnaire nordique / douleurs</FieldLabel>
                  <TextInput value={subjectiveProfile.nordic} onChange={(v) => setSubjectiveProfile((p) => ({ ...p, nordic: v }))} placeholder="Nuque, épaule droite, lombaires..." />
                </label>
              </div>
            </div>

            <div className="panel" style={{ padding: 16 }}>
              <h2 style={{ margin: 0, fontSize: 21 }}>Risques par segment réel</h2>
              <p style={{ margin: "7px 0 0", color: C.muted, fontSize: 13, lineHeight: 1.6 }}>
                Les scores sont recalculés depuis les points détectés par la caméra.
              </p>

              <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
                {risks.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedId(r.id)}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      border: `1px solid ${selectedId === r.id ? r.color : C.border}`,
                      background: selectedId === r.id ? `linear-gradient(135deg, ${r.color}22, rgba(15,23,42,.72))` : "rgba(15,23,42,.46)",
                      color: C.text,
                      borderRadius: 18,
                      padding: 13,
                      cursor: "pointer"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                      <div>
                        <strong style={{ fontSize: 14 }}>{r.label}</strong>
                        <div style={{ marginTop: 4, color: C.muted, fontSize: 12 }}>{r.standard} · angle {r.angle}°</div>
                      </div>
                      <strong style={{ color: r.color, fontSize: 20 }}>{r.score}</strong>
                    </div>
                    <div style={{ marginTop: 10, height: 8, borderRadius: 999, background: "rgba(148,163,184,.15)", overflow: "hidden" }}>
                      <div style={{ width: `${r.score}%`, height: "100%", background: r.color, borderRadius: 999 }} />
                    </div>
                    <div style={{ marginTop: 7, color: r.color, fontSize: 11, fontWeight: 950, textTransform: "uppercase" }}>{r.level}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="panel" style={{ padding: 16 }}>
              <h2 style={{ margin: 0, fontSize: 21 }}>Diagnostic sélectionné</h2>

              <div style={{ marginTop: 13, padding: 15, borderRadius: 20, border: `1px solid ${selected.color}55`, background: `${selected.color}16` }}>
                <div style={{ color: selected.color, fontWeight: 950, fontSize: 12, textTransform: "uppercase", letterSpacing: ".08em" }}>
                  {selected.level} · {selected.standard}
                </div>
                <h3 style={{ margin: "8px 0 8px", fontSize: 23 }}>{selected.label}</h3>
                <p style={{ margin: 0, color: C.muted, lineHeight: 1.65, fontSize: 13 }}>{selected.description}</p>
                <p style={{ margin: "10px 0 0", color: C.text, lineHeight: 1.55, fontSize: 13 }}>
                  <strong>Recommandation :</strong> {segmentRecommendation(selected.id)}
                </p>
                <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
                  <Kpi label="Angle" value={selected.angle} suffix="°" color={C.text} />
                  <Kpi label="Score" value={selected.score} suffix="/100" color={selected.color} />
                  <Kpi label="Fiabilité" value={confidence} suffix="%" color={C.cyan} />
                </div>
              </div>
            </div>

            <div className="panel" style={{ padding: 16 }}>
              <h2 style={{ margin: 0, fontSize: 21 }}>Facteurs ergonomiques</h2>
              <p style={{ margin: "7px 0 0", color: C.muted, fontSize: 13, lineHeight: 1.6 }}>
                Ces paramètres corrigent le risque postural selon l’exposition réelle du poste.
              </p>

              <div style={{ display: "grid", gap: 15, marginTop: 15 }}>
                {[
                  ["Répétitivité", repetition, setRepetition],
                  ["Force / effort", force, setForce],
                  ["Maintien statique", staticLoad, setStaticLoad]
                ].map(([label, value, setter]) => (
                  <label key={label}>
                    <div style={{ display: "flex", justifyContent: "space-between", color: C.muted, fontSize: 13 }}>
                      <strong>{label}</strong>
                      <strong>{value}%</strong>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={value}
                      onChange={(e) => setter(Number(e.target.value))}
                      style={{ width: "100%", accentColor: C.cyan }}
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="panel" style={{ padding: 16 }}>
              <h2 style={{ margin: 0, fontSize: 21 }}>Analyse temporelle avancée</h2>
              <p style={{ margin: "7px 0 0", color: C.muted, fontSize: 13, lineHeight: 1.6 }}>
                Durées d’exposition, fréquence des épisodes, pics de risque et moments exacts détectés.
              </p>

              <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
                <Kpi label="Durée session" value={formatMs(exposureSummary.totalMs)} color={C.cyan} />
                <Kpi label="Score moyen" value={exposureSummary.globalAverage} suffix="/100" color={riskColor(exposureSummary.globalAverage)} />
                <Kpi label="Pic global" value={exposureSummary.globalMaxScore} suffix="/100" color={riskColor(exposureSummary.globalMaxScore)} />
              </div>

              <div style={{ display: "grid", gap: 9, marginTop: 14 }}>
                {exposureSummary.segmentRows.slice(0, 6).map((row) => (
                  <div
                    key={row.id}
                    style={{
                      padding: 12,
                      borderRadius: 16,
                      border: `1px solid ${riskColor(row.exposureIndex)}44`,
                      background: `${riskColor(row.exposureIndex)}12`
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                      <strong style={{ color: C.text }}>{row.label}</strong>
                      <strong style={{ color: riskColor(row.exposureIndex) }}>Expo {row.exposureIndex}/100</strong>
                    </div>
                    <div style={{ marginTop: 8, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, color: C.muted, fontSize: 11, lineHeight: 1.4 }}>
                      <div>Modéré<br /><strong style={{ color: C.amber }}>{formatMs(row.moderateMs)}</strong></div>
                      <div>Élevé<br /><strong style={{ color: C.orange }}>{formatMs(row.highMs)}</strong></div>
                      <div>Critique<br /><strong style={{ color: C.red }}>{formatMs(row.criticalMs)}</strong></div>
                      <div>Fréq/min<br /><strong style={{ color: C.cyan }}>{row.frequencyPerMinute}</strong></div>
                    </div>
                  </div>
                ))}
              </div>

              <h3 style={{ margin: "16px 0 8px", fontSize: 16 }}>Moments récents / pics</h3>
              <div style={{ display: "grid", gap: 8 }}>
                {exposureSummary.globalEvents.length ? (
                  exposureSummary.globalEvents.slice(0, 6).map((event) => (
                    <div
                      key={event.id}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "70px 1fr auto",
                        gap: 10,
                        alignItems: "center",
                        padding: 10,
                        borderRadius: 14,
                        border: `1px solid ${riskColor(event.peak)}44`,
                        background: "rgba(2,6,23,.34)"
                      }}
                    >
                      <strong style={{ color: riskColor(event.peak), fontSize: 12 }}>{formatMs(event.startMs)}</strong>
                      <div>
                        <div style={{ color: C.text, fontWeight: 900, fontSize: 13 }}>{event.segment}</div>
                        <div style={{ color: C.muted, fontSize: 11 }}>durée {formatMs(event.durationMs)} · angle {event.angle}°</div>
                      </div>
                      <strong style={{ color: riskColor(event.peak) }}>{event.peak}</strong>
                    </div>
                  ))
                ) : (
                  <div style={{ color: C.muted, fontSize: 13, lineHeight: 1.6 }}>
                    Aucun épisode élevé/critique enregistré pour l’instant. Lance la caméra et garde la session active.
                  </div>
                )}
              </div>
            </div>

            <div className="panel" style={{ padding: 16 }}>
              <h2 style={{ margin: 0, fontSize: 21 }}>Roadmap scientifique intégrée</h2>
              <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
                {ROADMAP_MODULES.map((m) => (
                  <div key={m.title} style={{ padding: 12, borderRadius: 16, border: `1px solid ${m.color}44`, background: `${m.color}10` }}>
                    <strong style={{ color: m.color }}>{m.title}</strong>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                      {m.items.map((it) => (
                        <span key={it} style={{ padding: "5px 8px", borderRadius: 999, background: "rgba(2,6,23,.42)", color: C.muted, fontSize: 11, fontWeight: 800 }}>
                          {it}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel" style={{ padding: 16 }}>
              <h2 style={{ margin: 0, fontSize: 21 }}>Fiabilité scientifique</h2>
              <p style={{ margin: "9px 0 0", color: C.muted, lineHeight: 1.65, fontSize: 13 }}>
                Cette version est réelle car elle utilise la caméra et les keypoints détectés.
                Elle reste une estimation 2D : la validation terrain reste nécessaire.
              </p>
              <ul style={{ margin: "10px 0 0", paddingLeft: 18, color: C.muted, lineHeight: 1.7, fontSize: 13 }}>
                <li>placer la caméra de profil ou à 45° selon le poste ;</li>
                <li>garder tout le corps visible ;</li>
                <li>ajouter MediaPipe Hands pour main, doigts et poignet fin ;</li>
                <li>ajouter calibration distance / hauteur / plan de travail ;</li>
                <li>ajouter proxy FastAPI/OpenCV pour flux IP/RTSP ;</li>
                <li>valider avec observation ergonomique terrain.</li>
              </ul>
            </div>
          </aside>
        </section>
      </section>
    </main>
  );
}



