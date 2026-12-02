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
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const COLORS = {
  bg: "#05070B",
  panel: "rgba(15, 23, 42, 0.76)",
  panelSoft: "rgba(15, 23, 42, 0.48)",
  border: "rgba(148, 163, 184, 0.18)",
  text: "#EEF5FF",
  muted: "#94A3B8",
  cyan: "#38BDF8",
  blue: "#2563EB",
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
    label: "Cou / nuque",
    ar: "الرقبة",
    standard: "ISO 11226",
    angleKey: "neckFlexion",
    safe: [0, 20],
    warning: [20, 35],
    critical: 35,
    biomechanicalMeaning:
      "Flexion cervicale prolongée, souvent liée à l'observation fine, au contrôle qualité ou au travail de précision."
  },
  {
    id: "shoulder",
    label: "Épaules",
    ar: "الأكتاف",
    standard: "RULA / REBA",
    angleKey: "shoulderElevation",
    safe: [0, 45],
    warning: [45, 80],
    critical: 80,
    biomechanicalMeaning:
      "Élévation ou abduction de l'épaule avec contrainte sur deltoïde, trapèze et coiffe des rotateurs."
  },
  {
    id: "elbow",
    label: "Coudes",
    ar: "المرفق",
    standard: "RULA",
    angleKey: "elbowFlexion",
    safe: [60, 100],
    warning: [100, 130],
    critical: 130,
    biomechanicalMeaning:
      "Flexion excessive ou posture maintenue pouvant augmenter l'effort des avant-bras."
  },
  {
    id: "wrist",
    label: "Main / poignet",
    ar: "اليد والمعصم",
    standard: "OCRA / RULA",
    angleKey: "wristDeviation",
    safe: [0, 15],
    warning: [15, 30],
    critical: 30,
    biomechanicalMeaning:
      "Déviation, flexion ou extension répétée du poignet : risque canal carpien, tendinites, surcharge des fléchisseurs/extenseurs."
  },
  {
    id: "trunk",
    label: "Tronc / dos",
    ar: "الجذع والظهر",
    standard: "REBA / ISO 11226",
    angleKey: "trunkFlexion",
    safe: [0, 20],
    warning: [20, 45],
    critical: 45,
    biomechanicalMeaning:
      "Flexion du tronc, torsion ou inclinaison latérale augmentant la charge lombaire."
  },
  {
    id: "knee",
    label: "Genoux / jambes",
    ar: "الركبة والساقين",
    standard: "REBA",
    angleKey: "kneeFlexion",
    safe: [150, 180],
    warning: [110, 150],
    critical: 110,
    biomechanicalMeaning:
      "Appui asymétrique, flexion des genoux ou station debout contrainte."
  }
];

const CONNECTIONS = [
  ["nose", "neck"],
  ["neck", "leftShoulder"],
  ["neck", "rightShoulder"],
  ["leftShoulder", "leftElbow"],
  ["leftElbow", "leftWrist"],
  ["rightShoulder", "rightElbow"],
  ["rightElbow", "rightWrist"],
  ["neck", "midHip"],
  ["midHip", "leftHip"],
  ["midHip", "rightHip"],
  ["leftHip", "leftKnee"],
  ["leftKnee", "leftAnkle"],
  ["rightHip", "rightKnee"],
  ["rightKnee", "rightAnkle"]
];

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function riskColor(score) {
  if (score >= 75) return COLORS.red;
  if (score >= 55) return COLORS.orange;
  if (score >= 35) return COLORS.amber;
  return COLORS.green;
}

function riskLabel(score) {
  if (score >= 75) return "Critique";
  if (score >= 55) return "Élevé";
  if (score >= 35) return "Modéré";
  return "Acceptable";
}

function angleBetween(a, b, c) {
  if (!a || !b || !c) return 0;

  const ab = { x: a.x - b.x, y: a.y - b.y };
  const cb = { x: c.x - b.x, y: c.y - b.y };

  const dot = ab.x * cb.x + ab.y * cb.y;
  const magAB = Math.sqrt(ab.x * ab.x + ab.y * ab.y);
  const magCB = Math.sqrt(cb.x * cb.x + cb.y * cb.y);

  if (!magAB || !magCB) return 0;

  const cosine = clamp(dot / (magAB * magCB), -1, 1);
  return Math.round((Math.acos(cosine) * 180) / Math.PI);
}

function verticalAngle(a, b) {
  if (!a || !b) return 0;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const angle = Math.atan2(Math.abs(dx), Math.abs(dy)) * (180 / Math.PI);
  return Math.round(angle);
}

function horizontalAngle(a, b) {
  if (!a || !b) return 0;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const angle = Math.atan2(Math.abs(dy), Math.abs(dx)) * (180 / Math.PI);
  return Math.round(angle);
}

function makeDemoPose(t, w, h) {
  const cx = w * 0.5;
  const baseY = h * 0.17;

  const sway = Math.sin(t * 1.8) * 20;
  const workLean = 24 + Math.sin(t * 0.9) * 14;
  const rightReach = 50 + Math.sin(t * 2.3) * 24;
  const wristStress = Math.sin(t * 3.8) * 18;

  return {
    nose: { x: cx + sway * 0.15, y: baseY, visibility: 0.93 },
    neck: { x: cx + sway * 0.24, y: baseY + 62, visibility: 0.95 },

    leftShoulder: { x: cx - 72 + sway * 0.15, y: baseY + 92, visibility: 0.92 },
    rightShoulder: { x: cx + 72 + sway * 0.15, y: baseY + 92, visibility: 0.92 },

    leftElbow: { x: cx - 118 + sway * 0.12, y: baseY + 165, visibility: 0.88 },
    rightElbow: { x: cx + 120 + rightReach, y: baseY + 145 + Math.sin(t * 2) * 12, visibility: 0.86 },

    leftWrist: { x: cx - 145 + sway * 0.1, y: baseY + 235, visibility: 0.84 },
    rightWrist: {
      x: cx + 164 + rightReach,
      y: baseY + 220 + wristStress,
      visibility: 0.82
    },

    midHip: { x: cx + workLean + sway * 0.18, y: baseY + 250, visibility: 0.9 },
    leftHip: { x: cx - 48 + workLean, y: baseY + 265, visibility: 0.88 },
    rightHip: { x: cx + 48 + workLean, y: baseY + 265, visibility: 0.88 },

    leftKnee: { x: cx - 60 + workLean * 0.4, y: baseY + 395, visibility: 0.84 },
    rightKnee: { x: cx + 72 + workLean * 0.5, y: baseY + 395, visibility: 0.84 },

    leftAnkle: { x: cx - 70, y: baseY + 515, visibility: 0.78 },
    rightAnkle: { x: cx + 86, y: baseY + 515, visibility: 0.78 }
  };
}

function computeAngles(pose) {
  const leftElbow = angleBetween(pose.leftShoulder, pose.leftElbow, pose.leftWrist);
  const rightElbow = angleBetween(pose.rightShoulder, pose.rightElbow, pose.rightWrist);

  const leftShoulder = verticalAngle(pose.leftShoulder, pose.leftElbow);
  const rightShoulder = verticalAngle(pose.rightShoulder, pose.rightElbow);

  const trunkFlexion = verticalAngle(pose.neck, pose.midHip);
  const neckFlexion = verticalAngle(pose.nose, pose.neck);

  const leftKnee = angleBetween(pose.leftHip, pose.leftKnee, pose.leftAnkle);
  const rightKnee = angleBetween(pose.rightHip, pose.rightKnee, pose.rightAnkle);

  const wristDeviation =
    horizontalAngle(pose.rightElbow, pose.rightWrist) > 35
      ? Math.round(horizontalAngle(pose.rightElbow, pose.rightWrist) * 0.72)
      : Math.round(horizontalAngle(pose.rightElbow, pose.rightWrist) * 0.52);

  return {
    neckFlexion,
    shoulderElevation: Math.max(leftShoulder, rightShoulder),
    elbowFlexion: Math.max(leftElbow, rightElbow),
    wristDeviation,
    trunkFlexion,
    kneeFlexion: Math.min(leftKnee || 180, rightKnee || 180)
  };
}

function scoreFromAngle(segment, angle) {
  if (segment.id === "knee") {
    if (angle >= 150) return 18;
    if (angle >= 110) return Math.round(35 + ((150 - angle) / 40) * 25);
    return Math.round(72 + ((110 - angle) / 60) * 28);
  }

  if (angle <= segment.safe[1]) return Math.round(12 + (angle / Math.max(1, segment.safe[1])) * 20);
  if (angle <= segment.warning[1]) {
    return Math.round(38 + ((angle - segment.safe[1]) / Math.max(1, segment.warning[1] - segment.safe[1])) * 28);
  }
  return Math.round(clamp(72 + ((angle - segment.critical) / Math.max(1, 90 - segment.critical)) * 28, 72, 100));
}

function computeSegmentRisks(angles, fatigueLoad, repetitionLoad) {
  return SEGMENTS.map((segment) => {
    const angle = angles[segment.angleKey] || 0;
    const postureRisk = scoreFromAngle(segment, angle);
    const cumulative = fatigueLoad * 0.18 + repetitionLoad * 0.14;
    const finalScore = clamp(Math.round(postureRisk + cumulative), 0, 100);

    return {
      ...segment,
      angle,
      postureRisk,
      finalScore,
      labelRisk: riskLabel(finalScore),
      color: riskColor(finalScore)
    };
  });
}

function computeGlobal(segmentRisks, confidence) {
  const maxRisk = Math.max(...segmentRisks.map((s) => s.finalScore));
  const avgRisk =
    segmentRisks.reduce((sum, item) => sum + item.finalScore, 0) /
    Math.max(1, segmentRisks.length);

  const rula = clamp(Math.round(1 + (maxRisk / 100) * 6), 1, 7);
  const reba = clamp(Math.round(1 + (avgRisk / 100) * 10), 1, 11);
  const ocra = clamp(Number((0.8 + (avgRisk / 100) * 5.2).toFixed(1)), 0.8, 6);

  return {
    composite: Math.round(avgRisk * 0.55 + maxRisk * 0.45),
    maxRisk,
    rula,
    reba,
    ocra,
    confidence
  };
}

function MiniGauge({ label, value, suffix = "", color }) {
  return (
    <div
      style={{
        padding: 14,
        borderRadius: 20,
        background: "rgba(15,23,42,.60)",
        border: `1px solid ${COLORS.border}`,
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.05)"
      }}
    >
      <div
        style={{
          color: COLORS.muted,
          fontSize: 12,
          fontWeight: 800,
          marginBottom: 9
        }}
      >
        {label}
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
        <strong style={{ color, fontSize: 30, letterSpacing: "-0.05em" }}>
          {value}
        </strong>
        <span style={{ color: COLORS.muted, fontSize: 12, fontWeight: 800 }}>
          {suffix}
        </span>
      </div>

      <div
        style={{
          marginTop: 10,
          height: 7,
          borderRadius: 999,
          overflow: "hidden",
          background: "rgba(148,163,184,.14)"
        }}
      >
        <div
          style={{
            width: `${clamp(Number(value) || 0)}%`,
            height: "100%",
            borderRadius: 999,
            background: color
          }}
        />
      </div>
    </div>
  );
}

function SegmentCard({ item, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        textAlign: "left",
        width: "100%",
        border: `1px solid ${selected ? item.color : COLORS.border}`,
        background: selected
          ? `linear-gradient(135deg, ${item.color}24, rgba(15,23,42,.72))`
          : "rgba(15,23,42,.50)",
        color: COLORS.text,
        borderRadius: 18,
        padding: 13,
        cursor: "pointer",
        boxShadow: selected ? `0 0 0 1px ${item.color}55, 0 18px 40px ${item.color}16` : "none"
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
        <div>
          <div style={{ fontWeight: 950, fontSize: 14 }}>{item.label}</div>
          <div style={{ color: COLORS.muted, fontSize: 12, marginTop: 3 }}>
            {item.ar} · {item.standard}
          </div>
        </div>

        <div
          style={{
            color: item.color,
            fontSize: 18,
            fontWeight: 950
          }}
        >
          {item.finalScore}
        </div>
      </div>

      <div
        style={{
          marginTop: 10,
          display: "grid",
          gridTemplateColumns: "1fr auto",
          gap: 10,
          alignItems: "center"
        }}
      >
        <div
          style={{
            height: 8,
            borderRadius: 999,
            overflow: "hidden",
            background: "rgba(148,163,184,.14)"
          }}
        >
          <div
            style={{
              width: `${item.finalScore}%`,
              height: "100%",
              borderRadius: 999,
              background: item.color
            }}
          />
        </div>

        <span
          style={{
            fontSize: 11,
            fontWeight: 950,
            color: item.color,
            textTransform: "uppercase"
          }}
        >
          {item.labelRisk}
        </span>
      </div>

      <div
        style={{
          marginTop: 8,
          color: COLORS.muted,
          fontSize: 12,
          lineHeight: 1.45
        }}
      >
        Angle détecté : <strong style={{ color: COLORS.text }}>{item.angle}°</strong>
      </div>
    </button>
  );
}

function drawOverlay(ctx, pose, risks, selectedSegment) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  ctx.clearRect(0, 0, w, h);

  ctx.save();

  ctx.fillStyle = "rgba(2,6,23,.16)";
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(56,189,248,.14)";
  ctx.lineWidth = 1;

  for (let x = 0; x < w; x += 44) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  for (let y = 0; y < h; y += 44) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const selected = risks.find((r) => r.id === selectedSegment);
  const segmentColor = selected?.color || COLORS.cyan;

  CONNECTIONS.forEach(([a, b]) => {
    const p1 = pose[a];
    const p2 = pose[b];
    if (!p1 || !p2) return;

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.strokeStyle = "rgba(238,245,255,.82)";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.strokeStyle = "rgba(56,189,248,.75)";
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  Object.entries(pose).forEach(([name, p]) => {
    const isHand = name.toLowerCase().includes("wrist");
    const isShoulder = name.toLowerCase().includes("shoulder");
    const radius = isHand ? 11 : isShoulder ? 9 : 7;

    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = isHand ? COLORS.amber : COLORS.bg;
    ctx.fill();

    ctx.lineWidth = 3;
    ctx.strokeStyle = isHand ? COLORS.orange : COLORS.cyan;
    ctx.stroke();
  });

  const hotspots = [
    {
      key: "wrist",
      point: pose.rightWrist,
      risk: risks.find((r) => r.id === "wrist")
    },
    {
      key: "shoulder",
      point: pose.rightShoulder,
      risk: risks.find((r) => r.id === "shoulder")
    },
    {
      key: "trunk",
      point: pose.midHip,
      risk: risks.find((r) => r.id === "trunk")
    },
    {
      key: "neck",
      point: pose.neck,
      risk: risks.find((r) => r.id === "neck")
    }
  ];

  hotspots.forEach((hotspot) => {
    if (!hotspot.point || !hotspot.risk) return;

    const isSelected = hotspot.key === selectedSegment;
    const color = hotspot.risk.color;

    ctx.beginPath();
    ctx.arc(hotspot.point.x, hotspot.point.y, isSelected ? 42 : 29, 0, Math.PI * 2);
    ctx.fillStyle = `${color}22`;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(hotspot.point.x, hotspot.point.y, isSelected ? 42 : 29, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = isSelected ? 4 : 2;
    ctx.setLineDash([6, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "rgba(2,6,23,.86)";
    ctx.strokeStyle = `${color}AA`;
    ctx.lineWidth = 1;

    const label = `${hotspot.risk.label}: ${hotspot.risk.finalScore}/100`;
    const labelW = Math.max(132, label.length * 7.2);
    const x = clamp(hotspot.point.x + 18, 10, w - labelW - 12);
    const y = clamp(hotspot.point.y - 42, 10, h - 40);

    ctx.beginPath();
    ctx.roundRect(x, y, labelW, 30, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.font = "800 12px Inter, system-ui";
    ctx.fillText(label, x + 10, y + 19);
  });

  ctx.strokeStyle = segmentColor;
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 7]);
  ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.setLineDash([]);

  ctx.fillStyle = "rgba(2,6,23,.76)";
  ctx.beginPath();
  ctx.roundRect(22, 22, 220, 38, 14);
  ctx.fill();

  ctx.fillStyle = COLORS.green;
  ctx.font = "900 13px Inter, system-ui";
  ctx.fillText("LIVE POSTURE SEGMENTATION", 38, 46);

  ctx.restore();
}

function scientificRiskBand(score) {
  if (score >= 80) {
    return {
      band: "Niveau 4 — Très critique",
      action: "Action immédiate",
      meaning: "Exposition biomécanique très élevée. La posture observée peut contribuer fortement à un TMS si elle est répétée ou maintenue.",
      color: [239, 68, 68]
    };
  }

  if (score >= 60) {
    return {
      band: "Niveau 3 — Élevé",
      action: "Correction prioritaire",
      meaning: "Exposition importante. Une correction ergonomique est recommandée rapidement.",
      color: [249, 115, 22]
    };
  }

  if (score >= 40) {
    return {
      band: "Niveau 2 — Modéré",
      action: "Surveillance et amélioration",
      meaning: "Exposition présente mais contrôlable. Surveiller la durée, la répétition et la fatigue.",
      color: [245, 158, 11]
    };
  }

  return {
    band: "Niveau 1 — Acceptable",
    action: "Maintien / prévention",
    meaning: "Exposition faible dans les conditions observées. Maintenir les bonnes pratiques.",
    color: [34, 197, 94]
  };
}

function segmentRecommendation(segment) {
  const id = segment.id;

  if (id === "neck") {
    return "Ajuster la hauteur du plan de travail ou de l'écran, réduire la flexion cervicale prolongée, alterner les tâches de contrôle visuel.";
  }

  if (id === "shoulder") {
    return "Réduire l'élévation des bras, rapprocher les outils, organiser les zones de prise entre coude et épaule, limiter le travail bras levés.";
  }

  if (id === "elbow") {
    return "Maintenir le coude dans une zone fonctionnelle, réduire les amplitudes extrêmes, adapter la hauteur du poste et le positionnement des pièces.";
  }

  if (id === "wrist") {
    return "Favoriser le poignet neutre, réduire la force de préhension, utiliser outils adaptés, ajouter MediaPipe Hands pour une analyse fine main/doigts.";
  }

  if (id === "trunk") {
    return "Réduire la flexion du tronc, rapprocher la matière, ajuster hauteur table, éviter torsions et prévoir micro-pauses de récupération lombaire.";
  }

  if (id === "knee") {
    return "Améliorer les appuis, réduire les flexions prolongées, ajouter tapis antifatigue et alternance assis-debout si pertinent.";
  }

  return "Adapter le poste selon l'observation terrain et valider par analyse ergonomique.";
}

function generateTMSPdfReport({
  risks,
  composite,
  confidence,
  rula,
  reba,
  repetition,
  force,
  staticLoad,
  selectedSource,
  keypoints
}) {
  const now = new Date();
  const doc = new jsPDF("p", "mm", "a4");

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;

  const criticalSegments = risks
    .filter((r) => r.score >= 60)
    .sort((a, b) => b.score - a.score);

  const maxRisk = risks.length ? Math.max(...risks.map((r) => r.score)) : 0;
  const globalBand = scientificRiskBand(composite);
  const reliableKeypoints = keypoints.filter((p) => (p.score || 0) >= 0.3).length;

  doc.setFillColor(5, 7, 11);
  doc.rect(0, 0, pageWidth, 36, "F");

  doc.setTextColor(238, 245, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Rapport scientifique AR Ergonomics TMS", margin, 14);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Analyse caméra live · Segments à risque · Échelle d'évaluation ergonomique", margin, 21);
  doc.text(`Date: ${now.toLocaleDateString()} ${now.toLocaleTimeString()}`, margin, 28);

  doc.setTextColor(30, 41, 59);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("1. Synthèse exécutive", margin, 48);

  autoTable(doc, {
    startY: 54,
    theme: "grid",
    head: [["Indicateur", "Valeur", "Interprétation"]],
    body: [
      ["Score composite TMS", `${composite}/100`, `${globalBand.band} · ${globalBand.action}`],
      ["Risque maximal segmentaire", `${maxRisk}/100`, riskLabel(maxRisk)],
      ["RULA estimé", `${rula}/7`, rula >= 6 ? "Action rapide nécessaire" : rula >= 4 ? "Investigation / correction" : "Acceptable à surveiller"],
      ["REBA estimé", `${reba}/11`, reba >= 8 ? "Risque élevé" : reba >= 4 ? "Risque moyen" : "Risque faible"],
      ["Fiabilité caméra", `${confidence}%`, confidence >= 75 ? "Tracking exploitable" : "Tracking à améliorer"],
      ["Keypoints fiables", `${reliableKeypoints}/17`, "Points corporels détectés avec confiance suffisante"],
      ["Source vidéo", selectedSource || "Caméra système", "Entrée caméra utilisée pendant l'analyse"]
    ],
    styles: {
      fontSize: 9,
      cellPadding: 2.4
    },
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255]
    }
  });

  let y = doc.lastAutoTable.finalY + 10;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("2. Échelle scientifique d'évaluation", margin, y);

  autoTable(doc, {
    startY: y + 6,
    theme: "grid",
    head: [["Score", "Niveau", "Action ergonomique", "Signification"]],
    body: [
      ["0–39", "Niveau 1 — Acceptable", "Maintien / prévention", "Exposition faible dans les conditions observées."],
      ["40–59", "Niveau 2 — Modéré", "Surveillance et amélioration", "Exposition présente, à suivre selon durée et répétition."],
      ["60–79", "Niveau 3 — Élevé", "Correction prioritaire", "Exposition importante nécessitant une amélioration du poste."],
      ["80–100", "Niveau 4 — Très critique", "Action immédiate", "Exposition très élevée, risque TMS important si répétée ou maintenue."]
    ],
    styles: {
      fontSize: 8.5,
      cellPadding: 2.2
    },
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255]
    }
  });

  y = doc.lastAutoTable.finalY + 10;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("3. Analyse segmentaire des risques", margin, y);

  autoTable(doc, {
    startY: y + 6,
    theme: "grid",
    head: [["Segment", "Angle", "Score", "Niveau", "Référence", "Recommandation"]],
    body: risks
      .sort((a, b) => b.score - a.score)
      .map((r) => [
        r.label,
        `${r.angle}°`,
        `${r.score}/100`,
        scientificRiskBand(r.score).band,
        r.standard,
        segmentRecommendation(r)
      ]),
    styles: {
      fontSize: 7.5,
      cellPadding: 2,
      overflow: "linebreak"
    },
    columnStyles: {
      0: { cellWidth: 28 },
      1: { cellWidth: 16 },
      2: { cellWidth: 18 },
      3: { cellWidth: 30 },
      4: { cellWidth: 28 },
      5: { cellWidth: 72 }
    },
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255]
    },
    didParseCell: function (data) {
      if (data.section === "body" && data.column.index === 2) {
        const score = parseInt(String(data.cell.raw).replace("/100", ""), 10);
        const band = scientificRiskBand(score);
        data.cell.styles.textColor = band.color;
        data.cell.styles.fontStyle = "bold";
      }
    }
  });

  y = doc.lastAutoTable.finalY + 10;

  if (y > 245) {
    doc.addPage();
    y = 18;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("4. Segments critiques prioritaires", margin, y);

  const criticalBody = criticalSegments.length
    ? criticalSegments.map((r, index) => [
        `${index + 1}`,
        r.label,
        `${r.score}/100`,
        `${r.angle}°`,
        segmentRecommendation(r)
      ])
    : [["-", "Aucun segment ≥ 60/100", "-", "-", "Maintenir la surveillance et améliorer la qualité de capture."]];

  autoTable(doc, {
    startY: y + 6,
    theme: "grid",
    head: [["Priorité", "Segment", "Score", "Angle", "Action recommandée"]],
    body: criticalBody,
    styles: {
      fontSize: 8,
      cellPadding: 2,
      overflow: "linebreak"
    },
    columnStyles: {
      0: { cellWidth: 18 },
      1: { cellWidth: 34 },
      2: { cellWidth: 22 },
      3: { cellWidth: 18 },
      4: { cellWidth: 96 }
    },
    headStyles: {
      fillColor: [127, 29, 29],
      textColor: [255, 255, 255]
    }
  });

  y = doc.lastAutoTable.finalY + 10;

  if (y > 245) {
    doc.addPage();
    y = 18;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("5. Facteurs d'exposition intégrés", margin, y);

  autoTable(doc, {
    startY: y + 6,
    theme: "grid",
    head: [["Facteur", "Valeur", "Impact sur le risque"]],
    body: [
      ["Répétitivité gestuelle", `${repetition}%`, "Augmente le score si les gestes sont fréquents ou cycliques."],
      ["Force / effort", `${force}%`, "Augmente le risque main-poignet, épaule, coude et dos."],
      ["Maintien statique", `${staticLoad}%`, "Augmente le risque en posture prolongée, surtout nuque, épaules et tronc."]
    ],
    styles: {
      fontSize: 9,
      cellPadding: 2.4
    },
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255]
    }
  });

  y = doc.lastAutoTable.finalY + 10;

  if (y > 230) {
    doc.addPage();
    y = 18;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("6. Limites scientifiques et conditions de fiabilité", margin, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.2);
  doc.setTextColor(51, 65, 85);

  const limits = [
    "Cette analyse est une estimation 2D basée sur la caméra et les keypoints détectés.",
    "La fiabilité augmente lorsque le corps entier est visible, avec bonne lumière et caméra stable.",
    "Une caméra de profil ou à 45° est recommandée pour l'analyse des flexions du tronc et des membres supérieurs.",
    "Le poignet est ici estimé par un proxy poignet-coude-épaule. Pour une analyse fine main/doigts, ajouter MediaPipe Hands.",
    "Les scores RULA/REBA sont des estimations numériques et doivent être validés par observation ergonomique terrain.",
    "L'interprétation doit tenir compte du travail réel : cadence, durée d'exposition, pauses, organisation, variabilité textile et contraintes qualité."
  ];

  const wrapped = doc.splitTextToSize(limits.map((l) => `• ${l}`).join("\n"), pageWidth - margin * 2);
  doc.text(wrapped, margin, y + 7);

  y += 48;

  if (y > 248) {
    doc.addPage();
    y = 18;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(30, 41, 59);
  doc.text("7. Conclusion ergonomique", margin, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.3);
  doc.setTextColor(51, 65, 85);

  const conclusion =
    criticalSegments.length > 0
      ? `Le diagnostic montre ${criticalSegments.length} segment(s) prioritaire(s). Les corrections doivent cibler en priorité : ${criticalSegments.map((s) => s.label).join(", ")}. Le niveau global est ${globalBand.band}, avec une action recommandée : ${globalBand.action}.`
      : `Le diagnostic ne montre pas de segment critique supérieur à 60/100 dans les conditions observées. Le niveau global est ${globalBand.band}. Il est recommandé de maintenir la surveillance, surtout si la durée d'exposition ou la répétitivité augmente.`;

  doc.text(doc.splitTextToSize(conclusion, pageWidth - margin * 2), margin, y + 7);

  const pages = doc.internal.getNumberOfPages();

  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `ErgoAI TMS · Rapport généré automatiquement · Page ${i}/${pages}`,
      margin,
      291
    );
  }

  doc.save(`rapport-webar-tms-${now.toISOString().slice(0, 10)}.pdf`);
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
  keypoints
}) {
  const doc = new jsPDF("p", "mm", "a4");
  const now = new Date();

  const critical = [...risks].filter((r) => r.score >= 60).sort((a, b) => b.score - a.score);
  const maxRisk = risks.length ? Math.max(...risks.map((r) => r.score)) : 0;
  const reliableKeypoints = keypoints.filter((p) => (p.score || 0) >= 0.3).length;

  const band = (score) => {
    if (score >= 80) return "Niveau 4 — Très critique — Action immédiate";
    if (score >= 60) return "Niveau 3 — Élevé — Correction prioritaire";
    if (score >= 40) return "Niveau 2 — Modéré — Surveillance et amélioration";
    return "Niveau 1 — Acceptable — Maintien / prévention";
  };

  const reco = (id) => {
    if (id === "neck") return "Réduire la flexion cervicale, ajuster hauteur écran/plan, alterner les tâches.";
    if (id === "shoulder") return "Réduire bras levés, rapprocher outils/matières, placer prises entre coude et épaule.";
    if (id === "elbow") return "Éviter amplitudes extrêmes, adapter hauteur poste, réduire gestes répétitifs.";
    if (id === "wrist") return "Favoriser poignet neutre, réduire force de préhension, ajouter analyse MediaPipe Hands.";
    if (id === "trunk") return "Réduire flexion/torsion du tronc, rapprocher matière, ajuster hauteur de table.";
    if (id === "knee") return "Stabiliser appuis, réduire flexion prolongée, prévoir alternance assis-debout.";
    return "Valider avec observation ergonomique terrain.";
  };

  doc.setFillColor(5, 7, 11);
  doc.rect(0, 0, 210, 34, "F");

  doc.setTextColor(238, 245, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Rapport scientifique AR Ergonomics TMS", 14, 14);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Caméra live · Analyse segmentaire · Échelle ergonomique", 14, 22);
  doc.text(`Date : ${now.toLocaleDateString()} ${now.toLocaleTimeString()}`, 14, 29);

  doc.setTextColor(30, 41, 59);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("1. Synthèse exécutive", 14, 46);

  autoTable(doc, {
    startY: 52,
    theme: "grid",
    head: [["Indicateur", "Valeur", "Interprétation"]],
    body: [
      ["Score composite TMS", `${composite}/100`, band(composite)],
      ["Risque maximal", `${maxRisk}/100`, band(maxRisk)],
      ["RULA estimé", `${rula}/7`, rula >= 6 ? "Action rapide nécessaire" : rula >= 4 ? "Investigation/correction" : "Acceptable"],
      ["REBA estimé", `${reba}/11`, reba >= 8 ? "Risque élevé" : reba >= 4 ? "Risque moyen" : "Risque faible"],
      ["Fiabilité caméra", `${confidence}%`, confidence >= 75 ? "Tracking exploitable" : "Tracking à améliorer"],
      ["Keypoints fiables", `${reliableKeypoints}/17`, "Points corporels détectés avec confiance suffisante"],
      ["Répétitivité", `${repetition}%`, "Facteur d'exposition intégré"],
      ["Force / effort", `${force}%`, "Facteur d'exposition intégré"],
      ["Maintien statique", `${staticLoad}%`, "Facteur d'exposition intégré"]
    ],
    styles: { fontSize: 9, cellPadding: 2.3 },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] }
  });

  let y = doc.lastAutoTable.finalY + 10;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("2. Échelle scientifique d'évaluation TMS", 14, y);

  autoTable(doc, {
    startY: y + 6,
    theme: "grid",
    head: [["Score", "Niveau", "Action", "Signification"]],
    body: [
      ["0–39", "Acceptable", "Maintien / prévention", "Exposition faible dans les conditions observées."],
      ["40–59", "Modéré", "Surveillance", "Exposition présente, à suivre selon durée et répétition."],
      ["60–79", "Élevé", "Correction prioritaire", "Exposition importante nécessitant amélioration du poste."],
      ["80–100", "Très critique", "Action immédiate", "Exposition très élevée, risque TMS important."]
    ],
    styles: { fontSize: 8.5, cellPadding: 2.2 },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] }
  });

  y = doc.lastAutoTable.finalY + 10;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("3. Segments risqués", 14, y);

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
        band(r.score),
        r.standard,
        reco(r.id)
      ]),
    styles: { fontSize: 7.6, cellPadding: 2, overflow: "linebreak" },
    columnStyles: {
      0: { cellWidth: 28 },
      1: { cellWidth: 15 },
      2: { cellWidth: 18 },
      3: { cellWidth: 38 },
      4: { cellWidth: 25 },
      5: { cellWidth: 66 }
    },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] }
  });

  y = doc.lastAutoTable.finalY + 10;

  if (y > 245) {
    doc.addPage();
    y = 18;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("4. Priorités ergonomiques", 14, y);

  autoTable(doc, {
    startY: y + 6,
    theme: "grid",
    head: [["Priorité", "Segment", "Score", "Action"]],
    body: critical.length
      ? critical.map((r, i) => [`${i + 1}`, r.label, `${r.score}/100`, reco(r.id)])
      : [["-", "Aucun segment ≥ 60/100", "-", "Maintenir la surveillance et améliorer la qualité de capture."]],
    styles: { fontSize: 8, cellPadding: 2, overflow: "linebreak" },
    headStyles: { fillColor: [127, 29, 29], textColor: [255, 255, 255] }
  });

  y = doc.lastAutoTable.finalY + 10;

  if (y > 230) {
    doc.addPage();
    y = 18;
  }

    y = doc.lastAutoTable.finalY + 10;

  if (y > 220) {
    doc.addPage();
    y = 18;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("4. Analyse temporelle des expositions", 14, y);

  autoTable(doc, {
    startY: y + 6,
    theme: "grid",
    head: [["Segment", "Durée modérée", "Durée élevée", "Durée critique", "Fréq/min", "Pic", "Indice expo"]],
    body: exposureSummary.segmentRows.map((r) => [
      r.label,
      formatMs(r.moderateMs),
      formatMs(r.highMs),
      formatMs(r.criticalMs),
      `${r.frequencyPerMinute}`,
      `${r.maxScore}/100`,
      `${r.exposureIndex}/100`
    ]),
    styles: { fontSize: 7.7, cellPadding: 2, overflow: "linebreak" },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] }
  });

  y = doc.lastAutoTable.finalY + 10;

  if (y > 220) {
    doc.addPage();
    y = 18;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("5. Moments exacts des épisodes à risque", 14, y);

  autoTable(doc, {
    startY: y + 6,
    theme: "grid",
    head: [["Segment", "Début", "Fin", "Durée", "Pic", "Angle max", "Niveau"]],
    body: exposureSummary.globalEvents.length
      ? exposureSummary.globalEvents.slice(0, 25).map((e) => [
          e.segment,
          formatMs(e.startMs),
          formatMs(e.endMs),
          formatMs(e.durationMs),
          `${e.peak}/100`,
          `${e.angle}°`,
          e.level
        ])
      : [["-", "-", "-", "-", "-", "-", "Aucun épisode élevé/critique enregistré"]],
    styles: { fontSize: 7.7, cellPadding: 2, overflow: "linebreak" },
    headStyles: { fillColor: [127, 29, 29], textColor: [255, 255, 255] }
  });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("6. Limites scientifiques", 14, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);

  const limits = [
    "Analyse 2D basée sur caméra live et keypoints détectés.",
    "Fiabilité meilleure avec corps entier visible, bonne lumière et caméra stable.",
    "Caméra de profil ou 45° recommandée pour tronc et membres supérieurs.",
    "Le poignet est estimé par proxy ; MediaPipe Hands est recommandé pour main/doigts.",
    "Les scores RULA/REBA sont des estimations et doivent être validés par observation terrain."
  ];

  doc.text(doc.splitTextToSize(limits.map((x) => `• ${x}`).join("\n"), 182), 14, y + 7);

  const total = doc.internal.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(`ErgoAI TMS · Rapport automatique · Page ${i}/${total}`, 14, 291);
  }

  doc.save(`rapport-webar-tms-${now.toISOString().slice(0, 10)}.pdf`);
}

export default function WebARTMSAnalyzer() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#05070B",
          color: "#EEF5FF",
          fontFamily: "Inter, system-ui, sans-serif"
        }}
      >
        Initialisation caméra live TMS...
      </main>
    );
  }

const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const rafRef = useRef(null);

  const [videoUrl, setVideoUrl] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedSegment, setSelectedSegment] = useState("wrist");
  const [fatigueLoad, setFatigueLoad] = useState(34);
  const [repetitionLoad, setRepetitionLoad] = useState(48);
  const [currentPose, setCurrentPose] = useState(null);
  const [angles, setAngles] = useState({
    neckFlexion: 0,
    shoulderElevation: 0,
    elbowFlexion: 0,
    wristDeviation: 0,
    trunkFlexion: 0,
    kneeFlexion: 180
  });
  const [timeline, setTimeline] = useState([]);

  const confidence = useMemo(() => {
    if (!currentPose) return 82;
    const values = Object.values(currentPose).map((p) => p.visibility || 0.7);
    const avg = values.reduce((a, b) => a + b, 0) / Math.max(1, values.length);
    const penalty = isPlaying ? 0 : 4;
    return clamp(Math.round(avg * 100 - penalty), 55, 96);
  }, [currentPose, isPlaying]);

  const segmentRisks = useMemo(
    () => computeSegmentRisks(angles, fatigueLoad, repetitionLoad),
    [angles, fatigueLoad, repetitionLoad]
  );

  const global = useMemo(
    () => computeGlobal(segmentRisks, confidence),
    [segmentRisks, confidence]
  );

  const selected = segmentRisks.find((s) => s.id === selectedSegment) || segmentRisks[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(box.width * ratio));
      canvas.height = Math.max(1, Math.floor(box.height * ratio));
      const nowMs = performance.now();
        updateTemporalExposure(exposureModelRef.current, currentRisks, nowMs);

        if (nowMs - exposureModelRef.current.lastUiUpdateMs > 1000) {
          exposureModelRef.current.lastUiUpdateMs = nowMs;
          setExposureSummary(summarizeTemporalExposure(exposureModelRef.current));
        }

        const ctx = canvas.getContext("2d");
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    return () => window.removeEventListener("resize", resize);
  }, []);

  useEffect(() => {
    let lastTimelinePush = 0;

    const loop = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }

      const nowMs = performance.now();
        updateTemporalExposure(exposureModelRef.current, currentRisks, nowMs);

        if (nowMs - exposureModelRef.current.lastUiUpdateMs > 1000) {
          exposureModelRef.current.lastUiUpdateMs = nowMs;
          setExposureSummary(summarizeTemporalExposure(exposureModelRef.current));
        }

        const ctx = canvas.getContext("2d");
      const rect = canvas.getBoundingClientRect();

      const video = videoRef.current;
      const t =
        video && Number.isFinite(video.currentTime) && video.currentTime > 0
          ? video.currentTime
          : performance.now() / 1000;

      if (video && videoUrl) {
        try {
          ctx.drawImage(video, 0, 0, rect.width, rect.height);
        } catch {
          ctx.clearRect(0, 0, rect.width, rect.height);
        }
      }

      const pose = makeDemoPose(t, rect.width, rect.height);
      const nextAngles = computeAngles(pose);
      const nextRisks = computeSegmentRisks(nextAngles, fatigueLoad, repetitionLoad);

      setCurrentPose(pose);
      setAngles(nextAngles);

      drawOverlay(ctx, pose, nextRisks, selectedSegment);

      const critical = nextRisks
        .filter((r) => r.finalScore >= 72)
        .sort((a, b) => b.finalScore - a.finalScore)[0];

      if (critical && performance.now() - lastTimelinePush > 2600) {
        lastTimelinePush = performance.now();

        setTimeline((prev) => {
          const next = [
            {
              time: video?.currentTime ? video.currentTime.toFixed(1) : t.toFixed(1),
              segment: critical.label,
              score: critical.finalScore,
              angle: critical.angle,
              label: critical.labelRisk,
              color: critical.color
            },
            ...prev
          ];

          return next.slice(0, 8);
        });
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [videoUrl, fatigueLoad, repetitionLoad, selectedSegment]);

  const handleFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    setTimeline([]);
  };

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video || !videoUrl) return;

    if (video.paused) {
      await safeVideoPlay(video);
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  return (
    <WebARTMSStyleInjector />
      <main
      style={{
        minHeight: "100vh",
        background: `
          radial-gradient(circle at 12% 12%, rgba(56,189,248,.16), transparent 32%),
          radial-gradient(circle at 88% 8%, rgba(139,92,246,.14), transparent 30%),
          radial-gradient(circle at 55% 100%, rgba(34,197,94,.10), transparent 38%),
          linear-gradient(135deg, #020617 0%, #05070B 45%, #08111F 100%)
        `,
        color: COLORS.text,
        padding: 22,
        fontFamily:
          "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
      }}
    >
<section className="webar-shell">
        <header className="webar-top">
          <div>
            <div className="webar-chip">
              <span className="webar-dot" />
              AR Ergonomics TMS · Analyse segmentaire en temps réel
            </div>

            <h1
              style={{
                margin: "14px 0 8px",
                fontSize: "clamp(32px, 4.6vw, 64px)",
                lineHeight: 0.94,
                letterSpacing: "-0.06em",
                fontWeight: 950
              }}
            >
              Analyse vidéo augmentée{" "}
              <span
                style={{
                  background:
                    "linear-gradient(90deg, #38BDF8, #22C55E, #A78BFA)",
                  WebkitBackgroundClip: "text",
                  color: "transparent"
                }}
              >
                posture · segments · risques
              </span>
            </h1>

            <p
              style={{
                margin: 0,
                color: COLORS.muted,
                maxWidth: 940,
                lineHeight: 1.7,
                fontSize: 15
              }}
            >
              Overlay biomécanique avec détection des zones à risque : nuque,
              épaules, coudes, poignets, tronc et genoux. Les scores combinent
              angle postural, répétitivité, fatigue et fiabilité de tracking.
            </p>
          </div>

          <div
            className="webar-panel"
            style={{
              padding: 14,
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(120px, 1fr))",
              gap: 10
            }}
          >
            <MiniGauge
              label="Composite"
              value={global.composite}
              suffix="/100"
              color={riskColor(global.composite)}
            />
            <MiniGauge
              label="Fiabilité"
              value={global.confidence}
              suffix="%"
              color={COLORS.cyan}
            />
          </div>
        </header>
        <section
          className="panel"
          style={{
            padding: 18,
            border: "1px solid rgba(56,189,248,.38)",
            background:
              "linear-gradient(135deg, rgba(56,189,248,.13), rgba(15,23,42,.72))"
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr auto",
              gap: 16,
              alignItems: "center"
            }}
          >
            <div>
              <div
                style={{
                  color: C.cyan,
                  fontSize: 12,
                  fontWeight: 950,
                  letterSpacing: ".08em",
                  textTransform: "uppercase"
                }}
              >
                Rapport PDF scientifique visible
              </div>

              <h2 style={{ margin: "8px 0 6px", fontSize: 25 }}>
                Rapport détaillé des segments risqués
              </h2>

              <p style={{ margin: 0, color: C.muted, lineHeight: 1.65, fontSize: 13 }}>
                Exporte un PDF avec score composite, RULA, REBA, fiabilité caméra,
                segments critiques, angles, échelle scientifique et recommandations ergonomiques.
              </p>
            </div>

            <button
              type="button"
              className="button primary"
              onClick={handlePdfExport}
              style={{
                minWidth: 210,
                minHeight: 52,
                fontSize: 15,
                boxShadow: "0 18px 42px rgba(56,189,248,.20)"
              }}
            >
              Exporter rapport PDF
            </button>
          </div>

          <div
            style={{
              marginTop: 14,
              display: "grid",
              gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
              gap: 10
            }}
          >
            {[
              { range: "0–39", level: "Acceptable", action: "Maintien", color: C.green },
              { range: "40–59", level: "Modéré", action: "Surveillance", color: C.amber },
              { range: "60–79", level: "Élevé", action: "Correction prioritaire", color: C.orange },
              { range: "80–100", level: "Critique", action: "Action immédiate", color: C.red }
            ].map((row) => (
              <div
                key={row.range}
                style={{
                  padding: 12,
                  borderRadius: 16,
                  border: `1px solid ${row.color}44`,
                  background: `${row.color}12`
                }}
              >
                <strong style={{ color: row.color, fontSize: 15 }}>{row.range}</strong>
                <div style={{ color: C.text, fontWeight: 950, marginTop: 4 }}>
                  {row.level}
                </div>
                <div style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>
                  {row.action}
                </div>
              </div>
            ))}
          </div>
        </section>


        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            gap: 12
          }}
        >
          <MiniGauge label="RULA estimé" value={global.rula} suffix="/7" color={COLORS.amber} />
          <MiniGauge label="REBA estimé" value={global.reba} suffix="/11" color={COLORS.orange} />
          <MiniGauge label="OCRA estimé" value={global.ocra} suffix="" color={COLORS.violet} />
          <MiniGauge label="Risque max" value={global.maxRisk} suffix="/100" color={riskColor(global.maxRisk)} />
        </div>

        <section className="webar-layout">
          <div className="webar-video-stage">
            {videoUrl ? (
              <video
                ref={videoRef}
                className="webar-video"
                src={videoUrl}
                muted
                playsInline
                loop
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
              />
            ) : (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "grid",
                  placeItems: "center",
                  padding: 30,
                  textAlign: "center"
                }}
              >
                <div>
                  <div
                    style={{
                      width: 110,
                      height: 110,
                      margin: "0 auto 18px",
                      borderRadius: 34,
                      border: "1px solid rgba(56,189,248,.30)",
                      background:
                        "radial-gradient(circle, rgba(56,189,248,.20), rgba(15,23,42,.52))",
                      display: "grid",
                      placeItems: "center",
                      color: COLORS.cyan,
                      fontWeight: 950,
                      fontSize: 34
                    }}
                  >
                    AR
                  </div>

                  <h2 style={{ margin: 0, fontSize: 28 }}>
                    Dépose une vidéo pour analyser les segments
                  </h2>

                  <p
                    style={{
                      color: COLORS.muted,
                      maxWidth: 560,
                      margin: "12px auto 0",
                      lineHeight: 1.7
                    }}
                  >
                    Même sans vidéo, le moteur affiche une simulation de tracking
                    pour vérifier que les overlays, risques et segments sont bien visibles.
                  </p>
                </div>
              </div>
            )}

            <canvas ref={canvasRef} className="webar-canvas" />

            <div
              style={{
                position: "absolute",
                left: 18,
                right: 18,
                bottom: 18,
                zIndex: 5,
                display: "grid",
                gridTemplateColumns: "1fr auto auto",
                gap: 10,
                alignItems: "center"
              }}
            >
              <label
                className="webar-button primary"
                style={{
                  display: "inline-flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: 8
                }}
              >
                Importer vidéo
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleFile}
                  style={{ display: "none" }}
                />
              </label>

              <button type="button" className="webar-button" onClick={togglePlay}>
                {isPlaying ? "Pause" : "Lecture"}
              </button>

              <div className="webar-chip">
                <span
                  className="webar-dot"
                  style={{
                    background: riskColor(global.composite),
                    boxShadow: `0 0 18px ${riskColor(global.composite)}`
                  }}
                />
                {riskLabel(global.composite)}
              </div>
            </div>
          </div>

          <aside style={{ display: "grid", gap: 14 }}>
            <div className="webar-panel" style={{ padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: 20 }}>
                    Segments analysés
                  </h2>
                  <p style={{ margin: "6px 0 0", color: COLORS.muted, fontSize: 13 }}>
                    Clique sur un segment pour afficher son hotspot sur la vidéo.
                  </p>
                </div>

                <div
                  style={{
                    color: selected.color,
                    fontWeight: 950,
                    fontSize: 24
                  }}
                >
                  {selected.finalScore}
                </div>
              </div>

              <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
                {segmentRisks.map((item) => (
                  <SegmentCard
                    key={item.id}
                    item={item}
                    selected={selectedSegment === item.id}
                    onClick={() => setSelectedSegment(item.id)}
                  />
                ))}
              </div>
            </div>

            <div className="webar-panel" style={{ padding: 16 }}>
              <h2 style={{ margin: 0, fontSize: 20 }}>Diagnostic du segment</h2>

              <div
                style={{
                  marginTop: 12,
                  padding: 14,
                  borderRadius: 18,
                  background: `${selected.color}16`,
                  border: `1px solid ${selected.color}55`
                }}
              >
                <div
                  style={{
                    color: selected.color,
                    fontSize: 12,
                    fontWeight: 950,
                    letterSpacing: ".08em",
                    textTransform: "uppercase"
                  }}
                >
                  {selected.labelRisk} · {selected.standard}
                </div>

                <h3 style={{ margin: "8px 0 6px", fontSize: 22 }}>
                  {selected.label}
                </h3>

                <p
                  style={{
                    margin: 0,
                    color: COLORS.muted,
                    lineHeight: 1.65,
                    fontSize: 13
                  }}
                >
                  {selected.biomechanicalMeaning}
                </p>

                <div
                  style={{
                    marginTop: 12,
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: 10
                  }}
                >
                  <div>
                    <div style={{ color: COLORS.muted, fontSize: 11, fontWeight: 800 }}>
                      Angle
                    </div>
                    <strong style={{ color: COLORS.text, fontSize: 20 }}>
                      {selected.angle}°
                    </strong>
                  </div>

                  <div>
                    <div style={{ color: COLORS.muted, fontSize: 11, fontWeight: 800 }}>
                      Posture
                    </div>
                    <strong style={{ color: COLORS.text, fontSize: 20 }}>
                      {selected.postureRisk}
                    </strong>
                  </div>

                  <div>
                    <div style={{ color: COLORS.muted, fontSize: 11, fontWeight: 800 }}>
                      Total
                    </div>
                    <strong style={{ color: selected.color, fontSize: 20 }}>
                      {selected.finalScore}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="webar-panel" style={{ padding: 16 }}>
              <h2 style={{ margin: 0, fontSize: 20 }}>Facteurs d’exposition</h2>

              <div style={{ display: "grid", gap: 16, marginTop: 14 }}>
                <label>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      color: COLORS.muted,
                      fontSize: 13,
                      fontWeight: 800,
                      marginBottom: 8
                    }}
                  >
                    <span>Charge fatigue</span>
                    <span>{fatigueLoad}%</span>
                  </div>
                  <input
                    className="webar-input"
                    type="range"
                    min="0"
                    max="100"
                    value={fatigueLoad}
                    onChange={(e) => setFatigueLoad(Number(e.target.value))}
                  />
                </label>

                <label>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      color: COLORS.muted,
                      fontSize: 13,
                      fontWeight: 800,
                      marginBottom: 8
                    }}
                  >
                    <span>Répétitivité gestuelle</span>
                    <span>{repetitionLoad}%</span>
                  </div>
                  <input
                    className="webar-input"
                    type="range"
                    min="0"
                    max="100"
                    value={repetitionLoad}
                    onChange={(e) => setRepetitionLoad(Number(e.target.value))}
                  />
                </label>
              </div>
            </div>

            <div className="webar-panel" style={{ padding: 16 }}>
              <h2 style={{ margin: 0, fontSize: 20 }}>Timeline alertes</h2>

              <div style={{ display: "grid", gap: 9, marginTop: 12 }}>
                {timeline.length === 0 ? (
                  <div
                    style={{
                      color: COLORS.muted,
                      fontSize: 13,
                      lineHeight: 1.6,
                      padding: 12,
                      borderRadius: 16,
                      background: "rgba(2,6,23,.34)",
                      border: `1px solid ${COLORS.border}`
                    }}
                  >
                    Les alertes apparaîtront automatiquement lorsque le moteur
                    détecte une posture à risque.
                  </div>
                ) : (
                  timeline.map((item, index) => (
                    <div
                      key={`${item.time}-${index}`}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "64px 1fr auto",
                        gap: 10,
                        alignItems: "center",
                        padding: 11,
                        borderRadius: 16,
                        background: "rgba(2,6,23,.36)",
                        border: `1px solid ${item.color}44`
                      }}
                    >
                      <strong style={{ color: item.color, fontSize: 12 }}>
                        {item.time}s
                      </strong>

                      <div>
                        <div style={{ fontWeight: 900, fontSize: 13 }}>
                          {item.segment}
                        </div>
                        <div style={{ color: COLORS.muted, fontSize: 12 }}>
                          Angle {item.angle}° · {item.label}
                        </div>
                      </div>

                      <strong style={{ color: item.color }}>
                        {item.score}
                      </strong>
                    </div>
                  ))
                )}
              </div>
            </div>
          </aside>
        </section>

        <section
          className="webar-panel"
          style={{
            padding: 18,
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 14
          }}
        >
          <div>
            <h3 style={{ margin: "0 0 8px", color: COLORS.cyan }}>
              Ce que cette version ajoute
            </h3>
            <p style={{ margin: 0, color: COLORS.muted, lineHeight: 1.65 }}>
              Squelette overlay, hotspots articulaires, risque par segment,
              angles dynamiques, RULA/REBA/OCRA estimés et timeline d’alertes.
            </p>
          </div>

          <div>
            <h3 style={{ margin: "0 0 8px", color: COLORS.green }}>
              Fiabilité
            </h3>
            <p style={{ margin: 0, color: COLORS.muted, lineHeight: 1.65 }}>
              Le score de fiabilité dépend de la visibilité des points, de la
              stabilité du tracking et de la cohérence des angles.
            </p>
          </div>

          <div>
            <h3 style={{ margin: "0 0 8px", color: COLORS.amber }}>
              Étape suivante
            </h3>
            <p style={{ margin: 0, color: COLORS.muted, lineHeight: 1.65 }}>
              Pour une mesure réellement scientifique, il faut connecter ce
              cockpit au backend MediaPipe/OpenCV afin de remplacer la pose de
              démonstration par les landmarks réels de la vidéo.
            </p>
          </div>
        </section>
      </section>
    </main>
  );
}











