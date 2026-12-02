"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

/**
 * ErgoAI TMS · Professional Prescrit/Réel Analyzer
 * Version fiable/mesurable :
 * - poste sélectionné -> opérations prescrites spécifiques
 * - vidéo upload OU caméra live
 * - chronométrage réel depuis currentTime vidéo ou horloge live caméra
 * - événements vidéo mesurables : start/end/observation
 * - calcul automatique : temps réel, écart, conformité, posture, RULA, REBA, risque prédictif
 * - recommandations conditionnelles selon poste + données mesurées
 * - fiabilité : sépare mesuré / estimé / déclaré / simulé
 * - export PDF/Word/Excel/HTML/CSV/JSON
 *
 * À placer par exemple dans :
 * src/modules/report-studio-a4-sbm/ProfessionalReportActions.jsx
 * ou remplacer ton composant actuel si c'est le même fichier.
 */

const LOGO_SRC = "/brand/sbm.logo.png.jpg";

const C = {
  bg: "#07110f",
  panel: "rgba(10, 18, 16, .94)",
  panel2: "rgba(17, 29, 25, .94)",
  text: "#eef8ee",
  muted: "#9fb4a7",
  line: "rgba(214,255,64,.22)",
  accent: "#d6ff40",
  green: "#2ecc71",
  yellow: "#f1c40f",
  orange: "#e67e22",
  red: "#e74c3c",
  blue: "#4da3ff",
  cyan: "#56e6ff"
};

const POSTE_MODELS = {
  "Coupe textile": {
    family: "Manutention · découpe · grande portée",
    primaryRisks: ["Flexion tronc", "Grande portée", "Manutention textile", "Rotation lombaire"],
    expectedPosture: "Tronc < 20°, matière proche, prise dans zone A, rotation limitée.",
    baseReliabilityHint: "Caméra latérale ou oblique recommandée pour flexion tronc.",
    operations: [
      {
        id: "coupe-01",
        name: "Préparer tissu / rouleau",
        prescribedSec: 95,
        tolerancePct: 15,
        ergonomicWeight: 1.25,
        expectedPosture: "Tissu proche, dos neutre, prise à deux mains si tissu lourd.",
        defaultRula: 5,
        defaultReba: 6
      },
      {
        id: "coupe-02",
        name: "Positionner et aligner",
        prescribedSec: 80,
        tolerancePct: 12,
        ergonomicWeight: 1.15,
        expectedPosture: "Éviter portée longue et torsion ; alignement à hauteur de coude.",
        defaultRula: 5,
        defaultReba: 5
      },
      {
        id: "coupe-03",
        name: "Couper / suivre le patron",
        prescribedSec: 120,
        tolerancePct: 12,
        ergonomicWeight: 1.35,
        expectedPosture: "Épaules basses, poignet neutre, tronc proche de la table.",
        defaultRula: 6,
        defaultReba: 7
      },
      {
        id: "coupe-04",
        name: "Évacuer pièces découpées",
        prescribedSec: 60,
        tolerancePct: 15,
        ergonomicWeight: 1.2,
        expectedPosture: "Évacuation frontale, sans rotation brusque ni port éloigné.",
        defaultRula: 5,
        defaultReba: 6
      }
    ]
  },

  "Piquage / couture": {
    family: "Assis prolongé · poignet · précision visuelle",
    primaryRisks: ["Poignet", "Nuque", "Épaules", "Fatigue visuelle"],
    expectedPosture: "Poignet neutre, appui avant-bras, regard stable, épaules relâchées.",
    baseReliabilityHint: "Caméra 3/4 avant recommandée pour main, poignet et cou.",
    operations: [
      {
        id: "piquage-01",
        name: "Pré-positionner les pièces",
        prescribedSec: 55,
        tolerancePct: 12,
        ergonomicWeight: 1.0,
        expectedPosture: "Matière proche, avant-bras soutenu, faible élévation épaule.",
        defaultRula: 4,
        defaultReba: 4
      },
      {
        id: "piquage-02",
        name: "Coudre ligne principale",
        prescribedSec: 150,
        tolerancePct: 10,
        ergonomicWeight: 1.3,
        expectedPosture: "Poignet neutre, cou non fléchi, cadence régulière.",
        defaultRula: 6,
        defaultReba: 5
      },
      {
        id: "piquage-03",
        name: "Corriger / reprise locale",
        prescribedSec: 70,
        tolerancePct: 20,
        ergonomicWeight: 1.25,
        expectedPosture: "Éviter pincement fort, réduire micro-mouvements répétitifs.",
        defaultRula: 6,
        defaultReba: 5
      }
    ]
  },

  "Repassage": {
    family: "Chaleur · station debout · épaule sollicitée",
    primaryRisks: ["WBGT/chaleur", "Épaule", "Station debout", "Poignet"],
    expectedPosture: "Table à hauteur du coude, alternance appuis, ventilation utile.",
    baseReliabilityHint: "Ajouter température/WBGT terrain pour interprétation fiable.",
    operations: [
      {
        id: "repassage-01",
        name: "Installer linge/tissu",
        prescribedSec: 50,
        tolerancePct: 15,
        ergonomicWeight: 1.0,
        expectedPosture: "Éviter portée et flexion ; linge positionné devant opérateur.",
        defaultRula: 4,
        defaultReba: 5
      },
      {
        id: "repassage-02",
        name: "Repasser zone principale",
        prescribedSec: 140,
        tolerancePct: 12,
        ergonomicWeight: 1.35,
        expectedPosture: "Épaule basse, coude proche, pression limitée, pauses thermiques.",
        defaultRula: 6,
        defaultReba: 6
      },
      {
        id: "repassage-03",
        name: "Retourner / repositionner",
        prescribedSec: 45,
        tolerancePct: 18,
        ergonomicWeight: 1.15,
        expectedPosture: "Rotation avec les pieds, éviter torsion lombaire.",
        defaultRula: 5,
        defaultReba: 6
      }
    ]
  },

  "Contrôle qualité": {
    family: "Fatigue visuelle · attention · défauts",
    primaryRisks: ["Vision", "Nuque", "Charge mentale", "Éclairage"],
    expectedPosture: "Plan dans l’axe, 750–1000 lux selon précision, IRC ≥ 80/90, UGR réduit.",
    baseReliabilityHint: "Mesurer lux/CRI/UGR sur le plan exact de contrôle.",
    operations: [
      {
        id: "controle-01",
        name: "Inspection visuelle initiale",
        prescribedSec: 90,
        tolerancePct: 15,
        ergonomicWeight: 1.15,
        expectedPosture: "Regard dans l’axe, éclairage homogène, faible éblouissement.",
        defaultRula: 4,
        defaultReba: 4
      },
      {
        id: "controle-02",
        name: "Recherche défauts / retouches",
        prescribedSec: 130,
        tolerancePct: 20,
        ergonomicWeight: 1.3,
        expectedPosture: "Éviter flexion cervicale prolongée ; contraste suffisant.",
        defaultRula: 5,
        defaultReba: 4
      },
      {
        id: "controle-03",
        name: "Validation finale",
        prescribedSec: 60,
        tolerancePct: 15,
        ergonomicWeight: 1.0,
        expectedPosture: "Plan stable, rotation minimale, attention soutenable.",
        defaultRula: 4,
        defaultReba: 3
      }
    ]
  },

  "Emballage": {
    family: "Port manuel · rotation tronc · encombrement",
    primaryRisks: ["Port charge", "Rotation tronc", "Sol/encombrement", "Reach zone C"],
    expectedPosture: "Charge proche du corps, cartons en face, circulation libre, rotation limitée.",
    baseReliabilityHint: "Mesurer poids réel et distance de prise pour fiabilité forte.",
    operations: [
      {
        id: "emballage-01",
        name: "Former carton / préparer emballage",
        prescribedSec: 65,
        tolerancePct: 15,
        ergonomicWeight: 1.0,
        expectedPosture: "Plan dégagé, pas de flexion profonde, carton à hauteur confortable.",
        defaultRula: 4,
        defaultReba: 5
      },
      {
        id: "emballage-02",
        name: "Insérer produit / port manuel",
        prescribedSec: 95,
        tolerancePct: 15,
        ergonomicWeight: 1.35,
        expectedPosture: "Port proche du corps, éviter torsion et prise éloignée.",
        defaultRula: 5,
        defaultReba: 7
      },
      {
        id: "emballage-03",
        name: "Fermer et évacuer carton",
        prescribedSec: 70,
        tolerancePct: 15,
        ergonomicWeight: 1.25,
        expectedPosture: "Évacuation frontale, chemin libre, effort symétrique.",
        defaultRula: 5,
        defaultReba: 6
      }
    ]
  },

  "Finition": {
    family: "Gestes fins · répétitivité · contrôle",
    primaryRisks: ["Poignet", "Répétitivité", "Vision", "Micro-pauses"],
    expectedPosture: "Gestes courts, matière proche, appui avant-bras, pauses courtes.",
    baseReliabilityHint: "Caméra proche mains/poignets utile pour répétitivité réelle.",
    operations: [
      {
        id: "finition-01",
        name: "Ébavurage / retrait fils",
        prescribedSec: 80,
        tolerancePct: 18,
        ergonomicWeight: 1.2,
        expectedPosture: "Poignet neutre, pincement réduit, outil adapté.",
        defaultRula: 5,
        defaultReba: 4
      },
      {
        id: "finition-02",
        name: "Contrôle finition",
        prescribedSec: 85,
        tolerancePct: 15,
        ergonomicWeight: 1.1,
        expectedPosture: "Éclairage local, cou non fléchi, matière proche.",
        defaultRula: 4,
        defaultReba: 4
      },
      {
        id: "finition-03",
        name: "Petite retouche",
        prescribedSec: 90,
        tolerancePct: 20,
        ergonomicWeight: 1.3,
        expectedPosture: "Alternance tâches, appui avant-bras, micro-pauses.",
        defaultRula: 6,
        defaultReba: 5
      }
    ]
  }
};

const DEFAULT_FIELD = {
  operator: "Opératrice 01",
  productFamily: "Rideaux / textile sur-mesure",
  textileType: "Rideau occultant lourd",
  loadKg: 2.5,
  cadenceHour: 42,
  exposureHours: 6,
  microPausesHour: 3,
  lux: 420,
  cri: 72,
  ugr: 24,
  temperature: 26,
  noiseDb: 70,
  borg: 6,
  stress: 4,
  cognitiveLoad: 5,
  viewQuality: 70,
  cameraConfidence: 0
};

function clamp(value, min = 0, max = 100) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function round(value, decimals = 1) {
  return Number.parseFloat((Number(value) || 0).toFixed(decimals));
}

function safe(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function fmtSec(sec) {
  const value = Math.max(0, Math.round(Number(sec) || 0));
  const m = Math.floor(value / 60);
  const s = value % 60;
  return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}

function signedSec(sec) {
  const n = Math.round(Number(sec) || 0);
  return `${n >= 0 ? "+" : "-"}${fmtSec(Math.abs(n))}`;
}

function riskColor(score) {
  const s = Number(score) || 0;
  if (s >= 80) return C.red;
  if (s >= 65) return C.orange;
  if (s >= 45) return C.yellow;
  return C.green;
}

function riskLabel(score) {
  const s = Number(score) || 0;
  if (s >= 80) return "Critique";
  if (s >= 65) return "Élevé";
  if (s >= 45) return "Modéré";
  return "Maîtrisé";
}

function priority(score) {
  const s = Number(score) || 0;
  if (s >= 80) return "P1 immédiat";
  if (s >= 65) return "P1 rapide";
  if (s >= 45) return "P2 planifié";
  return "P3 surveillance";
}

function downloadBlob(filename, content, type) {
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

function nowIso() {
  return new Date().toISOString();
}

function computeEnvironmentRisk(field) {
  const luxRisk = field.lux < 300 ? 32 : field.lux < 500 ? 18 : field.lux > 1200 ? 12 : 0;
  const criRisk = field.cri < 70 ? 24 : field.cri < 80 ? 14 : field.cri < 90 ? 6 : 0;
  const ugrRisk = field.ugr >= 28 ? 28 : field.ugr >= 22 ? 18 : field.ugr >= 19 ? 9 : 0;
  const tempRisk = field.temperature > 32 ? 30 : field.temperature > 29 ? 22 : field.temperature > 26 ? 12 : field.temperature < 16 ? 20 : 0;
  const noiseRisk = field.noiseDb >= 85 ? 30 : field.noiseDb >= 75 ? 18 : field.noiseDb >= 70 ? 9 : 0;
  const cognitiveRisk = field.cognitiveLoad * 4 + field.stress * 3;
  return clamp(luxRisk + criRisk + ugrRisk + tempRisk + noiseRisk + cognitiveRisk * 0.35);
}

function computeCameraFrameMetrics(source, previousGrayRef) {
  if (!source) return null;
  const canvas = document.createElement("canvas");
  const width = 192;
  const height = 108;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  try {
    ctx.drawImage(source, 0, 0, width, height);
  } catch {
    return null;
  }

  const data = ctx.getImageData(0, 0, width, height).data;
  const gray = new Uint8Array(width * height);

  let sum = 0;
  let sumSq = 0;
  let bright = 0;

  for (let i = 0, j = 0; i < data.length; i += 4, j++) {
    const y = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    gray[j] = y;
    sum += y;
    sumSq += y * y;
    if (y > 232) bright++;
  }

  const n = width * height;
  const brightness = sum / n;
  const contrast = Math.sqrt(Math.max(0, sumSq / n - brightness * brightness));

  let sharpness = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const lap = gray[idx - 1] + gray[idx + 1] + gray[idx - width] + gray[idx + width] - 4 * gray[idx];
      sharpness += Math.abs(lap);
    }
  }
  sharpness = sharpness / n;

  let motion = 0;
  if (previousGrayRef.current) {
    let diff = 0;
    for (let i = 0; i < gray.length; i++) diff += Math.abs(gray[i] - previousGrayRef.current[i]);
    motion = diff / gray.length;
  }
  previousGrayRef.current = gray;

  const blur = clamp(10 - sharpness, 0, 10);
  const glarePercent = (bright / n) * 100;
  const imageQuality = clamp(
    100 -
      Math.abs(brightness - 135) * 0.25 -
      Math.max(0, 38 - contrast) * 1.2 -
      blur * 7 -
      glarePercent * 1.4
  );

  return {
    brightness: Math.round(brightness),
    contrast: Math.round(contrast),
    sharpness: round(sharpness, 1),
    blur: round(blur, 1),
    glarePercent: round(glarePercent, 1),
    motion: round(motion, 1),
    imageQuality: Math.round(imageQuality)
  };
}

function operationPostureRisk(op, manual = {}) {
  const rula = Number(manual.rula ?? op.defaultRula ?? 4);
  const reba = Number(manual.reba ?? op.defaultReba ?? 4);
  const posture = Number(manual.postureRisk ?? 0);

  const rulaRisk = clamp((rula - 1) * 14.5);
  const rebaRisk = clamp((reba - 1) * 10.5);
  const manualRisk = posture > 0 ? posture : (rulaRisk * 0.52 + rebaRisk * 0.48);

  return clamp(manualRisk);
}

function computeOperationRow(op, event, field, stationName, cameraMetrics) {
  const realSec = Number(event?.durationSec || 0);
  const prescribedSec = Number(op.prescribedSec || 0);
  const deltaSec = realSec - prescribedSec;
  const deltaPct = prescribedSec > 0 ? (deltaSec / prescribedSec) * 100 : 0;
  const tolerance = Number(op.tolerancePct || 15);

  const status =
    !event?.finished
      ? "Non mesuré"
      : Math.abs(deltaPct) <= tolerance
      ? "Conforme"
      : deltaPct > tolerance
      ? "Dépassement"
      : "Plus rapide";

  const postureRisk = operationPostureRisk(op, event);
  const envRisk = computeEnvironmentRisk(field);

  const loadRisk = clamp(Number(field.loadKg || 0) * 7);
  const cadenceRisk = clamp((Number(field.cadenceHour || 0) - 35) * 0.9, 0, 30);
  const exposureRisk = clamp((Number(field.exposureHours || 0) / 8) * 25);
  const recoveryPenalty = clamp((8 - Number(field.microPausesHour || 0)) * 3, 0, 24);
  const borgRisk = clamp(Number(field.borg || 0) * 8);
  const timeRisk = clamp(Math.abs(deltaPct) * 1.25);

  const stationCoef =
    stationName === "Coupe textile" ? 1.12 :
    stationName === "Piquage / couture" ? 1.08 :
    stationName === "Repassage" ? 1.12 :
    stationName === "Contrôle qualité" ? 1.06 :
    stationName === "Emballage" ? 1.12 :
    1.05;

  const predictiveRisk = clamp(
    (
      postureRisk * 0.32 +
      timeRisk * 0.18 +
      envRisk * 0.14 +
      loadRisk * 0.09 +
      cadenceRisk * 0.07 +
      exposureRisk * 0.07 +
      recoveryPenalty * 0.06 +
      borgRisk * 0.07
    ) * Number(op.ergonomicWeight || 1) * stationCoef
  );

  const confidence = clamp(
    35 +
      (event?.finished ? 18 : 0) +
      (cameraMetrics ? 14 : 0) +
      (cameraMetrics?.imageQuality || 0) * 0.15 +
      (event?.source === "camera-live" ? 8 : 0) +
      (event?.source === "video-upload" ? 10 : 0) -
      (cameraMetrics?.blur || 0) * 2.2
  );

  return {
    id: op.id,
    operation: op.name,
    expectedPosture: op.expectedPosture,
    prescribedSec,
    realSec,
    deltaSec,
    deltaPct: round(deltaPct, 1),
    tolerancePct: tolerance,
    status,
    postureRisk: Math.round(postureRisk),
    rula: Number(event?.rula ?? op.defaultRula ?? 4),
    reba: Number(event?.reba ?? op.defaultReba ?? 4),
    predictiveRisk: Math.round(predictiveRisk),
    confidence: Math.round(confidence),
    source: event?.source || "manual-unmeasured",
    note: event?.note || buildOperationNote(stationName, op.name, predictiveRisk, postureRisk, deltaPct),
    startSec: event?.startSec ?? null,
    endSec: event?.endSec ?? null,
    measuredAt: event?.measuredAt || null
  };
}

function buildOperationNote(stationName, operationName, risk, postureRisk, deltaPct) {
  const parts = [];
  if (risk >= 80) parts.push("Risque critique : action immédiate.");
  else if (risk >= 65) parts.push("Risque élevé : correction rapide.");
  else if (risk >= 45) parts.push("Risque modéré : suivre et corriger.");
  else parts.push("Situation maîtrisée sous réserve de validation multi-cycles.");

  if (postureRisk >= 65) parts.push("Posture défavorable observée/déclarée.");
  if (Math.abs(deltaPct) > 15) parts.push("Écart temps prescrit/réel significatif.");

  if (stationName === "Coupe textile") parts.push("Vérifier flexion tronc, portée et manutention textile.");
  if (stationName === "Piquage / couture") parts.push("Vérifier poignet, cou, avant-bras et cadence fine.");
  if (stationName === "Contrôle qualité") parts.push("Vérifier lux, IRC, UGR, contraste et posture cervicale.");
  if (stationName === "Repassage") parts.push("Vérifier chaleur, épaule, pauses thermiques et hauteur table.");
  if (stationName === "Emballage") parts.push("Vérifier port proche, rotation et circulation.");
  if (stationName === "Finition") parts.push("Vérifier répétitivité, poignet et micro-pauses.");

  return parts.join(" ");
}

function computeSummary(rows, events, field, stationName, cameraMetrics) {
  const finished = rows.filter((r) => r.status !== "Non mesuré");
  const totalPrescribedSec = rows.reduce((s, r) => s + r.prescribedSec, 0);
  const totalRealSec = finished.reduce((s, r) => s + r.realSec, 0);
  const totalReferenceForMeasured = finished.reduce((s, r) => s + r.prescribedSec, 0);

  const conformity = finished.length
    ? clamp(100 - Math.abs(((totalRealSec - totalReferenceForMeasured) / Math.max(1, totalReferenceForMeasured)) * 100))
    : 0;

  const globalPredictiveRisk = finished.length
    ? Math.round(finished.reduce((s, r) => s + r.predictiveRisk, 0) / finished.length)
    : Math.round(rows.reduce((s, r) => s + r.predictiveRisk, 0) / Math.max(1, rows.length));

  const avgPosture = Math.round(rows.reduce((s, r) => s + r.postureRisk, 0) / Math.max(1, rows.length));
  const avgConfidence = Math.round(rows.reduce((s, r) => s + r.confidence, 0) / Math.max(1, rows.length));

  const fatigueDrift = clamp(
    globalPredictiveRisk * 0.55 +
      avgPosture * 0.18 +
      Number(field.exposureHours || 0) * 3 +
      Math.max(0, 8 - Number(field.microPausesHour || 0)) * 2.5 +
      Number(field.borg || 0) * 3.5
  );

  const bottleneck =
    rows.slice().sort((a, b) => b.predictiveRisk - a.predictiveRisk)[0]?.operation || "Non déterminé";

  const evidenceScore = clamp(
    25 +
      (finished.length / Math.max(1, rows.length)) * 28 +
      (cameraMetrics ? 18 : 0) +
      (cameraMetrics?.imageQuality || 0) * 0.12 +
      (field.lux ? 5 : 0) +
      (field.borg ? 5 : 0) +
      (field.loadKg ? 5 : 0) -
      (cameraMetrics?.blur || 0) * 1.3
  );

  return {
    stationName,
    operator: field.operator,
    productFamily: field.productFamily,
    textileType: field.textileType,
    totalPrescribedSec,
    totalRealSec,
    totalDeltaSec: totalRealSec - totalReferenceForMeasured,
    measuredOperations: finished.length,
    totalOperations: rows.length,
    conformity: Math.round(conformity),
    globalPredictiveRisk,
    fatigueDrift: Math.round(fatigueDrift),
    bottleneck,
    avgPosture,
    avgConfidence,
    evidenceScore: Math.round(evidenceScore),
    evidenceLevel:
      evidenceScore >= 80 ? "Fort" :
      evidenceScore >= 60 ? "Correct" :
      evidenceScore >= 40 ? "Moyen" :
      "Faible",
    cameraMetrics,
    eventCount: events.length,
    environmentRisk: Math.round(computeEnvironmentRisk(field))
  };
}

function buildStationRecommendations(stationName, rows, summary, field) {
  const recs = [];
  const maxRow = rows.slice().sort((a, b) => b.predictiveRisk - a.predictiveRisk)[0];

  if (summary.globalPredictiveRisk >= 80) {
    recs.push({
      priority: "P1",
      title: `Intervention immédiate sur ${stationName}`,
      detail: `Risque global ${summary.globalPredictiveRisk}/100. Réduire exposition, cadence ou facteur dominant avant extension à d'autres postes.`,
      proof: `Opération dominante : ${maxRow?.operation || "non déterminée"}`
    });
  }

  if (maxRow?.deltaPct > maxRow?.tolerancePct) {
    recs.push({
      priority: "P1",
      title: "Écart prescrit/réel en dépassement",
      detail: `L'opération "${maxRow.operation}" dépasse le prescrit de ${round(maxRow.deltaPct, 1)}%. Revoir standard, outillage, variabilité textile et charge réelle.`,
      proof: `${fmtSec(maxRow.prescribedSec)} prescrit vs ${fmtSec(maxRow.realSec)} réel`
    });
  }

  if (rows.some((r) => r.postureRisk >= 65 || r.rula >= 6 || r.reba >= 7)) {
    recs.push({
      priority: "P1",
      title: "Posture/RULA/REBA prioritaire",
      detail: "Au moins une opération présente posture élevée ou RULA ≥ 6 / REBA ≥ 7. Filmer un cycle complet et corriger hauteur, portée, appuis et rotation.",
      proof: "Seuils ergonomiques opérationnels atteints"
    });
  }

  if (stationName === "Coupe textile") {
    if (Number(field.loadKg) >= 2 || rows.some((r) => r.postureRisk >= 55)) {
      recs.push({
        priority: "P1",
        title: "Réduire flexion tronc et grande portée",
        detail: "Rapprocher tissus/rouleaux, table réglée à hauteur adaptée, zone A prioritaire, évacuation frontale sans rotation.",
        proof: "Poste coupe : flexion + manutention + portée"
      });
    }
  }

  if (stationName === "Piquage / couture") {
    recs.push({
      priority: rows.some((r) => r.rula >= 6) ? "P1" : "P2",
      title: "Stabiliser poignet, avant-bras et cou",
      detail: "Appui avant-bras, chaise/table ajustées, pédale stable, éclairage local et limitation pincement textile.",
      proof: "Poste couture : précision main-poignet"
    });
  }

  if (stationName === "Contrôle qualité") {
    if (Number(field.lux) < 700 || Number(field.cri) < 80 || Number(field.ugr) > 22) {
      recs.push({
        priority: "P1",
        title: "Corriger ambiance lumineuse du contrôle",
        detail: "Cibler 750–1000 lux selon précision, IRC ≥ 80/90, réduire UGR/reflets et augmenter contraste tissu-table.",
        proof: `${field.lux} lux · IRC ${field.cri} · UGR ${field.ugr}`
      });
    }
  }

  if (stationName === "Repassage") {
    if (Number(field.temperature) >= 27 || Number(field.borg) >= 6) {
      recs.push({
        priority: "P1",
        title: "Réduire contrainte thermique et épaule",
        detail: "Ventilation utile, hydratation, pauses thermiques, table à hauteur du coude, alternance appuis et rotation poste chaud/froid.",
        proof: `${field.temperature}°C · Borg ${field.borg}/10`
      });
    }
  }

  if (stationName === "Emballage") {
    if (Number(field.loadKg) >= 3 || rows.some((r) => r.reba >= 6)) {
      recs.push({
        priority: "P1",
        title: "Limiter port manuel, torsion et encombrement",
        detail: "Cartons en face, charge proche, rotation avec les pieds, marquage au sol, 5S et chemin d’évacuation dégagé.",
        proof: `Charge ${field.loadKg} kg · REBA observé`
      });
    }
  }

  if (stationName === "Finition") {
    recs.push({
      priority: summary.fatigueDrift >= 65 ? "P1" : "P2",
      title: "Réduire répétitivité gestes fins",
      detail: "Micro-pauses, alternance tâches, outil adapté, appui avant-bras, surveillance main/poignet et éclairage local.",
      proof: `Fatigue drift ${summary.fatigueDrift}/100`
    });
  }

  if (Number(field.microPausesHour) < 5) {
    recs.push({
      priority: "P2",
      title: "Augmenter récupération neuromusculaire",
      detail: "Ajouter micro-pauses courtes et régulières, surtout si posture statique ou gestes fins répétitifs.",
      proof: `${field.microPausesHour} micro-pauses/h`
    });
  }

  if (summary.evidenceScore < 60) {
    recs.push({
      priority: "P2",
      title: "Renforcer la preuve avant décision lourde",
      detail: "Ajouter vidéo multi-cycles, mesure terrain lux/bruit/température/charge, et questionnaire Borg/Nordic.",
      proof: `Niveau preuve : ${summary.evidenceLevel} (${summary.evidenceScore}/100)`
    });
  }

  return recs.length
    ? recs
    : [
        {
          priority: "P3",
          title: "Maintenir surveillance poste",
          detail: "Aucun signal critique mesuré. Continuer suivi multi-cycles, retours opérateur et validation terrain.",
          proof: `Risque ${summary.globalPredictiveRisk}/100`
        }
      ];
}

function buildCsv(rows) {
  const headers = [
    "operation",
    "prescribed_sec",
    "real_sec",
    "delta_sec",
    "delta_pct",
    "status",
    "posture_risk",
    "rula",
    "reba",
    "predictive_risk",
    "confidence",
    "source",
    "note"
  ];

  const lines = [headers.join(";")];
  rows.forEach((r) => {
    lines.push(
      headers
        .map((h) => `"${String(r[h] ?? "").replaceAll('"', '""')}"`)
        .join(";")
    );
  });

  return lines.join("\n");
}

function buildHtmlReport({ rows, summary, events, recommendations, stationModel, field }) {
  const now = new Date().toLocaleString("fr-FR");
  const interpretation =
    summary.globalPredictiveRisk >= 80
      ? "Situation critique : forte probabilité de surcharge biomécanique, dérive fatigue et perte de performance soutenable."
      : summary.globalPredictiveRisk >= 65
      ? "Situation préoccupante : plusieurs écarts mesurés doivent être traités rapidement."
      : summary.globalPredictiveRisk >= 45
      ? "Situation intermédiaire : signaux faibles à surveiller sur plusieurs cycles."
      : "Situation globalement maîtrisée sous réserve de validation terrain.";

  const rowsHtml = rows
    .map(
      (r, i) => `
        <tr>
          <td class="center">${i + 1}</td>
          <td><b>${safe(r.operation)}</b><div class="muted">${safe(r.expectedPosture)}</div></td>
          <td class="center">${fmtSec(r.prescribedSec)}</td>
          <td class="center">${r.status === "Non mesuré" ? "—" : fmtSec(r.realSec)}</td>
          <td class="center">${r.status === "Non mesuré" ? "—" : signedSec(r.deltaSec)}<br><span>${r.deltaPct}%</span></td>
          <td class="center">${r.tolerancePct}%</td>
          <td class="center">${safe(r.status)}</td>
          <td class="center">${r.postureRisk}/100</td>
          <td class="center">${r.rula}</td>
          <td class="center">${r.reba}</td>
          <td class="center"><b style="color:${riskColor(r.predictiveRisk)}">${r.predictiveRisk}/100</b><br><span>${riskLabel(r.predictiveRisk)}</span></td>
          <td>${safe(r.note)}</td>
        </tr>`
    )
    .join("");

  const recHtml = recommendations
    .map(
      (rec, i) => `
        <div class="priority">
          <div class="rank">${i + 1}</div>
          <div>
            <h4>${safe(rec.priority)} · ${safe(rec.title)}</h4>
            <p>${safe(rec.detail)}</p>
            <p><b>Preuve :</b> ${safe(rec.proof)}</p>
          </div>
        </div>`
    )
    .join("");

  const eventsHtml = events
    .map(
      (e, i) => `
        <tr>
          <td>${i + 1}</td>
          <td>${safe(e.operationName)}</td>
          <td>${fmtSec(e.startSec)}</td>
          <td>${e.finished ? fmtSec(e.endSec) : "—"}</td>
          <td>${e.finished ? fmtSec(e.durationSec) : "en cours"}</td>
          <td>${safe(e.source)}</td>
        </tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>Rapport SBM Tunisie - Prescrit/Réel</title>
<style>
@page { size: A4; margin: 14mm 12mm; }
body { font-family: "Times New Roman", Georgia, serif; font-size: 12pt; line-height: 1.45; color: #101828; background: white; }
.cover { min-height: 930px; padding: 36px; border: 3px solid #213b1c; position: relative; background: linear-gradient(135deg, rgba(214,255,64,.22), rgba(255,255,255,.96) 44%), radial-gradient(circle at 88% 10%, rgba(47,143,78,.16), transparent 30%); }
.top { display:flex; justify-content:space-between; align-items:flex-start; }
.logo { width:170px; height:100px; background:white; border:1px solid #b8c3aa; display:flex; align-items:center; justify-content:center; }
.logo img { max-width:160px; max-height:90px; object-fit:contain; }
.fallback { font-family:Arial,sans-serif; font-size:34px; font-weight:900; color:#213b1c; letter-spacing:2px; }
.cover h1 { margin:112px 0 14px; max-width:820px; font-size:34pt; line-height:1.05; color:#213b1c; }
.cover h2 { color:#56612c; font-size:18pt; font-weight:normal; }
.meta { margin-top:70px; width:100%; border-collapse:collapse; }
.meta td { border:1px solid #9ca38f; padding:10px; }
.seal { position:absolute; right:36px; bottom:36px; width:178px; height:178px; border-radius:50%; border:4px solid #d6ff40; background:rgba(214,255,64,.18); display:flex; align-items:center; justify-content:center; color:#213b1c; font-family:Arial,sans-serif; font-weight:900; text-align:center; transform:rotate(-8deg); }
.page { page-break-before:always; }
h1.section { color:#213b1c; font-size:22pt; border-bottom:3px solid #d6ff40; padding-bottom:8px; }
h2 { color:#263d1f; font-size:16pt; margin-top:24px; border-left:6px solid #d6ff40; padding-left:10px; }
.kpis { display:grid; grid-template-columns:repeat(4, 1fr); gap:10px; margin:18px 0; }
.kpi { border:1px solid #c9d2bd; background:#f7fbea; padding:12px; }
.kpi label { font-family:Arial,sans-serif; display:block; font-size:8.5pt; text-transform:uppercase; color:#526344; font-weight:bold; }
.kpi strong { display:block; margin-top:8px; font-family:Arial,sans-serif; font-size:21pt; color:#213b1c; }
.callout { border-left:6px solid #d6ff40; background:#f8fbef; padding:14px 16px; margin:16px 0; }
table { width:100%; border-collapse:collapse; margin:12px 0 18px; }
th { background:#263d1f; color:white; font-family:Arial,sans-serif; font-size:8.5pt; padding:7px; border:1px solid #263d1f; }
td { border:1px solid #b7c1ad; padding:7px; vertical-align:top; }
tr:nth-child(even) td { background:#fbfdf5; }
.center { text-align:center; }
.muted, td span { color:#667085; font-size:10pt; }
.priority { display:grid; grid-template-columns:48px 1fr; gap:12px; border:1px solid #e2b7b7; background:#fff7f7; padding:12px; margin-bottom:10px; }
.rank { width:38px; height:38px; border-radius:50%; background:#c0392b; color:white; display:flex; align-items:center; justify-content:center; font-family:Arial,sans-serif; font-weight:900; }
.schema { border:1px solid #c9d2bd; background:#fbfdf5; padding:14px; margin:14px 0; }
.signature { margin-top:50px; display:grid; grid-template-columns:1fr 1fr; gap:34px; }
.signature div { border-top:1px solid #777; padding-top:8px; min-height:70px; }
</style>
</head>
<body>
<section class="cover">
  <div class="top">
    <div>
      <div style="font-family:Arial,sans-serif;font-weight:900;color:#213b1c;letter-spacing:1px;font-size:14pt;">SBM TUNISIE</div>
      <div style="color:#667085;margin-top:4px;">Smart Ergonomie Intelligence · TMS · AST · Performance</div>
    </div>
    <div class="logo"><img src="${LOGO_SRC}" onerror="this.style.display='none'; this.parentNode.innerHTML='<div class=&quot;fallback&quot;>SBM</div>';" /></div>
  </div>
  <h1>Rapport professionnel Prescrit / Réel à partir de l’analyse vidéo</h1>
  <h2>Poste : ${safe(summary.stationName)} · ${safe(stationModel.family)}</h2>
  <table class="meta">
    <tr><td><b>Entreprise</b></td><td>SBM Tunisie</td></tr>
    <tr><td><b>Opérateur</b></td><td>${safe(field.operator)}</td></tr>
    <tr><td><b>Produit / textile</b></td><td>${safe(field.productFamily)} · ${safe(field.textileType)}</td></tr>
    <tr><td><b>Méthode</b></td><td>Comparaison Prescrit/Réel · vidéo/caméra · RULA/REBA · prédiction fatigue · preuve mesurée</td></tr>
    <tr><td><b>Date</b></td><td>${safe(now)}</td></tr>
  </table>
  <div class="seal">RAPPORT<br/>ERGONOMIE<br/>INTELLIGENCE</div>
</section>

<section class="page">
  <h1 class="section">1. Synthèse exécutive</h1>
  <div class="kpis">
    <div class="kpi"><label>Temps prescrit</label><strong>${fmtSec(summary.totalPrescribedSec)}</strong></div>
    <div class="kpi"><label>Temps réel mesuré</label><strong>${fmtSec(summary.totalRealSec)}</strong></div>
    <div class="kpi"><label>Conformité</label><strong style="color:${riskColor(100 - summary.conformity)}">${summary.conformity}%</strong></div>
    <div class="kpi"><label>Risque prédictif</label><strong style="color:${riskColor(summary.globalPredictiveRisk)}">${summary.globalPredictiveRisk}/100</strong></div>
  </div>
  <div class="callout"><b>Interprétation globale :</b> ${safe(interpretation)}</div>
  <table>
    <tr><td><b>Poste actif</b></td><td>${safe(summary.stationName)}</td></tr>
    <tr><td><b>Écart global mesuré</b></td><td>${signedSec(summary.totalDeltaSec)}</td></tr>
    <tr><td><b>Dérive fatigue estimée</b></td><td>${summary.fatigueDrift}/100</td></tr>
    <tr><td><b>Goulot principal</b></td><td>${safe(summary.bottleneck)}</td></tr>
    <tr><td><b>Fiabilité de preuve</b></td><td>${safe(summary.evidenceLevel)} · ${summary.evidenceScore}/100</td></tr>
    <tr><td><b>Limite</b></td><td>Les scores environnementaux et vidéo doivent être confirmés par capteurs terrain si décision majeure.</td></tr>
  </table>
</section>

<section class="page">
  <h1 class="section">2. Méthodologie mesurable</h1>
  <div class="callout">
    <b>Principe :</b> le système utilise le poste sélectionné, ses opérations prescrites, les temps réellement marqués sur vidéo/caméra, RULA/REBA, posture, charge, environnement et ressenti opérateur.
  </div>
  <table>
    <tr><td><b>Mesuré</b></td><td>Début/fin opération, durée réelle, source vidéo/caméra, métriques image si disponibles.</td></tr>
    <tr><td><b>Saisi terrain</b></td><td>Charge kg, lux, IRC, UGR, température, bruit, cadence, micro-pauses.</td></tr>
    <tr><td><b>Déclaré</b></td><td>Borg, stress, charge mentale.</td></tr>
    <tr><td><b>Estimé</b></td><td>Risque prédictif, fatigue drift, conformité globale, priorité.</td></tr>
  </table>
</section>

<section class="page">
  <h1 class="section">3. Tableau détaillé Prescrit / Réel</h1>
  <table>
    <thead>
      <tr>
        <th>N°</th><th>Opération</th><th>Prescrit</th><th>Réel</th><th>Écart</th><th>Tolérance</th><th>Statut</th><th>Posture</th><th>RULA</th><th>REBA</th><th>Prédiction</th><th>Remarque</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
</section>

<section class="page">
  <h1 class="section">4. Événements vidéo/caméra mesurés</h1>
  <table>
    <thead><tr><th>N°</th><th>Opération</th><th>Début</th><th>Fin</th><th>Durée</th><th>Source</th></tr></thead>
    <tbody>${eventsHtml || '<tr><td colspan="6">Aucun événement mesuré.</td></tr>'}</tbody>
  </table>
</section>

<section class="page">
  <h1 class="section">5. Recommandations conditionnelles</h1>
  ${recHtml}
</section>

<section class="page">
  <h1 class="section">6. Modèle visuel activité réelle</h1>
  <div class="schema">
    <svg viewBox="0 0 900 310">
      <defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#263d1f"/></marker></defs>
      <rect x="40" y="110" width="150" height="70" rx="18" fill="#eef7d8" stroke="#263d1f"/>
      <text x="115" y="150" text-anchor="middle" font-weight="700">Poste actif</text>
      <rect x="300" y="55" width="190" height="70" rx="16" fill="#fff" stroke="#777"/>
      <text x="395" y="88" text-anchor="middle" font-weight="700">Prescrit</text>
      <text x="395" y="110" text-anchor="middle" font-size="12">${fmtSec(summary.totalPrescribedSec)}</text>
      <rect x="300" y="185" width="190" height="70" rx="16" fill="#fff3e7" stroke="#e67e22"/>
      <text x="395" y="218" text-anchor="middle" font-weight="700">Réel mesuré</text>
      <text x="395" y="240" text-anchor="middle" font-size="12">${fmtSec(summary.totalRealSec)}</text>
      <rect x="620" y="110" width="210" height="80" rx="18" fill="#fff7f7" stroke="#c0392b"/>
      <text x="725" y="143" text-anchor="middle" font-weight="700">Risque</text>
      <text x="725" y="168" text-anchor="middle" font-size="20" fill="${riskColor(summary.globalPredictiveRisk)}">${summary.globalPredictiveRisk}/100</text>
      <path d="M190 145 C240 120 260 90 300 90" stroke="#263d1f" stroke-width="3" fill="none" marker-end="url(#arrow)"/>
      <path d="M190 145 C240 180 260 220 300 220" stroke="#263d1f" stroke-width="3" fill="none" marker-end="url(#arrow)"/>
      <path d="M490 90 C560 100 580 125 620 145" stroke="#263d1f" stroke-width="3" fill="none" marker-end="url(#arrow)"/>
      <path d="M490 220 C560 205 580 178 620 155" stroke="#e67e22" stroke-width="3" fill="none" marker-end="url(#arrow)"/>
    </svg>
  </div>
</section>

<section class="page">
  <h1 class="section">7. Conclusion et limites</h1>
  <p>
    Ce rapport transforme une observation vidéo en analyse Prescrit/Réel exploitable.
    La fiabilité augmente avec le nombre de cycles, la qualité de cadrage, la mesure des charges,
    l'éclairage réel, le bruit, la température et les retours opérateurs.
  </p>
  <div class="signature">
    <div>Responsable analyse ergonomique<br/>Nom / signature</div>
    <div>Validation entreprise<br/>Nom / signature</div>
  </div>
</section>
</body>
</html>`;
}

function openPdf(payload) {
  const html = buildHtmlReport(payload);
  const win = window.open("", "_blank");
  if (!win) {
    alert("Autorise les popups pour générer le PDF.");
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
  setTimeout(() => {
    win.focus();
    win.print();
  }, 700);
}

function makeEmptyEvent(op, source) {
  return {
    eventId: `${op.id}-${Date.now()}`,
    operationId: op.id,
    operationName: op.name,
    startSec: null,
    endSec: null,
    durationSec: 0,
    finished: false,
    source,
    rula: op.defaultRula,
    reba: op.defaultReba,
    postureRisk: 0,
    note: "",
    measuredAt: nowIso()
  };
}

function EvidencePill({ label, value, tone = "neutral" }) {
  const color = tone === "good" ? C.green : tone === "warn" ? C.yellow : tone === "bad" ? C.red : C.cyan;
  return (
    <div className="evidencePill">
      <span>{label}</span>
      <strong style={{ color }}>{value}</strong>
    </div>
  );
}

function Kpi({ label, value, color, suffix = "" }) {
  return (
    <div className="kpi">
      <span>{label}</span>
      <strong style={{ color }}>{value}{suffix}</strong>
    </div>
  );
}

function FieldNumber({ label, value, onChange, step = 1, min, max, unit = "" }) {
  return (
    <label className="field">
      <span>{label}</span>
      <div className="inputLine">
        <input
          type="number"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        {unit ? <b>{unit}</b> : null}
      </div>
    </label>
  );
}

export default function ProfessionalPrescritReelAnalyzer({
  initialStation = "Coupe textile",
  onJson,
  onCsv
}) {
  const [stationName, setStationName] = useState(initialStation);
  const [field, setField] = useState(DEFAULT_FIELD);
  const [events, setEvents] = useState([]);
  const [activeOperationId, setActiveOperationId] = useState("");
  const [openReportMenu, setOpenReportMenu] = useState(false);
  const [sourceMode, setSourceMode] = useState("video-upload");
  const [videoUrl, setVideoUrl] = useState("");
  const [cameraList, setCameraList] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState("");
  const [cameraStatus, setCameraStatus] = useState("Caméra arrêtée.");
  const [cameraMetrics, setCameraMetrics] = useState(null);
  const [diagnostic, setDiagnostic] = useState("Aucun diagnostic vidéo.");
  const [isAnalyzingFrames, setIsAnalyzingFrames] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const previousGrayRef = useRef(null);
  const liveStartRef = useRef(null);

  const stationModel = POSTE_MODELS[stationName] || POSTE_MODELS["Coupe textile"];
  const operations = stationModel.operations;

  useEffect(() => {
    setActiveOperationId((old) => {
      if (operations.some((op) => op.id === old)) return old;
      return operations[0]?.id || "";
    });
  }, [stationName, operations]);

  const rows = useMemo(() => {
    return operations.map((op) => {
      const finishedEvents = events
        .filter((e) => e.operationId === op.id && e.finished)
        .sort((a, b) => String(b.measuredAt).localeCompare(String(a.measuredAt)));

      const last = finishedEvents[0] || events.find((e) => e.operationId === op.id && !e.finished) || null;
      return computeOperationRow(op, last, field, stationName, cameraMetrics);
    });
  }, [operations, events, field, stationName, cameraMetrics]);

  const summary = useMemo(
    () => computeSummary(rows, events, field, stationName, cameraMetrics),
    [rows, events, field, stationName, cameraMetrics]
  );

  const recommendations = useMemo(
    () => buildStationRecommendations(stationName, rows, summary, field),
    [stationName, rows, summary, field]
  );

  const activeOperation = operations.find((op) => op.id === activeOperationId) || operations[0];

  const updateField = useCallback((key, value) => {
    setField((prev) => ({ ...prev, [key]: value }));
  }, []);

  const getCurrentMeasuredTime = useCallback(() => {
    const video = videoRef.current;
    if (sourceMode === "camera-live") {
      if (!liveStartRef.current) liveStartRef.current = performance.now();
      return (performance.now() - liveStartRef.current) / 1000;
    }
    return Number(video?.currentTime || 0);
  }, [sourceMode]);

  const refreshCameras = useCallback(async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) {
        setCameraStatus("Navigateur incompatible avec enumerateDevices.");
        return;
      }

      try {
        const temp = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        temp.getTracks().forEach((t) => t.stop());
      } catch {
        // Permission can still be requested on startCamera.
      }

      const devices = await navigator.mediaDevices.enumerateDevices();
      const cams = devices.filter((d) => d.kind === "videoinput");
      setCameraList(cams);
      setSelectedCamera((old) => old || cams[0]?.deviceId || "");
      setCameraStatus(`${cams.length} caméra(s) détectée(s).`);
    } catch (err) {
      setCameraStatus(`Erreur caméras : ${err.message}`);
    }
  }, []);

  const stopCamera = useCallback(() => {
    setIsAnalyzingFrames(false);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.pause?.();
      videoRef.current.srcObject = null;
      videoRef.current.removeAttribute("src");
      videoRef.current.load?.();
    }
    liveStartRef.current = null;
    setCameraStatus("Caméra arrêtée proprement.");
  }, []);

  const startCamera = useCallback(async () => {
    try {
      stopCamera();
      setSourceMode("camera-live");

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraStatus("getUserMedia indisponible dans ce navigateur.");
        return;
      }

      const constraints = {
        video: {
          deviceId: selectedCamera ? { exact: selectedCamera } : undefined,
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 }
        },
        audio: false
      };

      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }

      streamRef.current = stream;
      const video = videoRef.current;
      video.srcObject = stream;
      video.muted = true;
      video.playsInline = true;
      video.controls = false;

      await new Promise((resolve) => {
        video.onloadedmetadata = () => resolve();
        setTimeout(resolve, 1200);
      });

      await video.play();

      liveStartRef.current = performance.now();
      setCameraStatus("Caméra active. Tu peux mesurer des opérations et analyser les frames.");
      setDiagnostic(`Live OK · width=${video.videoWidth} height=${video.videoHeight} readyState=${video.readyState}`);
    } catch (err) {
      setCameraStatus(`Impossible de démarrer caméra : ${err.message}`);
    }
  }, [selectedCamera, stopCamera]);

  const handleVideoUpload = useCallback((event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    stopCamera();
    setSourceMode("video-upload");

    const url = URL.createObjectURL(file);
    setVideoUrl(url);

    const video = videoRef.current;
    if (video) {
      video.srcObject = null;
      video.src = url;
      video.controls = true;
      video.muted = true;
      video.playsInline = true;
      video.play().catch(() => {});
    }

    setCameraStatus(`Vidéo importée : ${file.name}`);
  }, [stopCamera]);

  const analyzeFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setDiagnostic("Frame impossible : vidéo/caméra non prête ou width/height = 0.");
      return;
    }

    const metrics = computeCameraFrameMetrics(video, previousGrayRef);
    if (!metrics) {
      setDiagnostic("Frame impossible : drawImage bloqué ou source non lisible.");
      return;
    }

    setCameraMetrics(metrics);
    setField((prev) => ({
      ...prev,
      viewQuality: metrics.imageQuality,
      cameraConfidence: metrics.imageQuality
    }));

    setDiagnostic(
      `Frame analysée · brightness=${metrics.brightness} contrast=${metrics.contrast} blur=${metrics.blur} motion=${metrics.motion} quality=${metrics.imageQuality}/100`
    );
  }, []);

  useEffect(() => {
    if (!isAnalyzingFrames) return undefined;
    let raf = 0;
    let last = 0;

    const tick = () => {
      const now = performance.now();
      if (now - last > 850) {
        last = now;
        analyzeFrame();
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isAnalyzingFrames, analyzeFrame]);

  const diagnoseVideo = useCallback(() => {
    const v = videoRef.current;
    if (!v) {
      setDiagnostic("Élément vidéo introuvable.");
      return;
    }

    const tracks = streamRef.current?.getVideoTracks?.() || [];
    const trackInfo = tracks.length
      ? tracks.map((t) => `${t.label || "track"}:${t.readyState}`).join(" | ")
      : "aucun track caméra";

    setDiagnostic(
      `videoWidth=${v.videoWidth} videoHeight=${v.videoHeight} readyState=${v.readyState} paused=${v.paused} currentTime=${round(v.currentTime, 2)} srcObject=${Boolean(v.srcObject)} tracks=${trackInfo}`
    );
  }, []);

  const markStart = useCallback(() => {
    if (!activeOperation) return;
    const t = getCurrentMeasuredTime();
    const source = sourceMode;

    setEvents((prev) => [
      ...prev.filter((e) => !(e.operationId === activeOperation.id && !e.finished)),
      {
        ...makeEmptyEvent(activeOperation, source),
        startSec: t,
        measuredAt: nowIso()
      }
    ]);
  }, [activeOperation, getCurrentMeasuredTime, sourceMode]);

  const markEnd = useCallback(() => {
    if (!activeOperation) return;
    const end = getCurrentMeasuredTime();

    setEvents((prev) => {
      const index = [...prev].reverse().findIndex((e) => e.operationId === activeOperation.id && !e.finished);
      if (index < 0) return prev;

      const realIndex = prev.length - 1 - index;
      const next = [...prev];
      const start = Number(next[realIndex].startSec || 0);
      next[realIndex] = {
        ...next[realIndex],
        endSec: end,
        durationSec: Math.max(0, end - start),
        finished: true,
        measuredAt: nowIso()
      };
      return next;
    });
  }, [activeOperation, getCurrentMeasuredTime]);

  const updateEventForOperation = useCallback((operationId, patch) => {
    setEvents((prev) => {
      const existingIndex = prev.findIndex((e) => e.operationId === operationId && e.finished);
      if (existingIndex >= 0) {
        const next = [...prev];
        next[existingIndex] = { ...next[existingIndex], ...patch, measuredAt: nowIso() };
        return next;
      }

      const op = operations.find((o) => o.id === operationId);
      if (!op) return prev;

      return [
        ...prev,
        {
          ...makeEmptyEvent(op, "manual-scoring"),
          finished: false,
          ...patch,
          measuredAt: nowIso()
        }
      ];
    });
  }, [operations]);

  const clearEvents = useCallback(() => {
    setEvents([]);
    previousGrayRef.current = null;
    setCameraMetrics(null);
    setDiagnostic("Mesures réinitialisées.");
  }, []);

  const payload = useMemo(
    () => ({
      rows,
      summary,
      events,
      recommendations,
      stationModel,
      field,
      stationName,
      cameraMetrics,
      generatedAt: nowIso(),
      method: "Prescrit/Réel mesuré par vidéo/caméra + RULA/REBA + données terrain"
    }),
    [rows, summary, events, recommendations, stationModel, field, stationName, cameraMetrics]
  );

  const exportJson = useCallback(() => {
    const json = JSON.stringify(payload, null, 2);
    downloadBlob("ergoai_sbm_prescrit_reel_mesurable.json", json, "application/json;charset=utf-8");
    if (typeof onJson === "function") onJson(payload);
  }, [payload, onJson]);

  const exportCsv = useCallback(() => {
    const csv = buildCsv(rows);
    downloadBlob("ergoai_sbm_prescrit_reel_mesurable.csv", csv, "text/csv;charset=utf-8");
    if (typeof onCsv === "function") onCsv(csv);
  }, [rows, onCsv]);

  const exportFile = useCallback((type) => {
    const html = buildHtmlReport(payload);

    if (type === "pdf") openPdf(payload);
    if (type === "word") downloadBlob("rapport-sbm-prescrit-reel.doc", html, "application/msword;charset=utf-8");
    if (type === "excel") downloadBlob("rapport-sbm-prescrit-reel.xls", html, "application/vnd.ms-excel;charset=utf-8");
    if (type === "html") downloadBlob("rapport-sbm-prescrit-reel.html", html, "text/html;charset=utf-8");
  }, [payload]);

  return (
    <section className="ergoAnalyzer">
      <style>{`
        .ergoAnalyzer {
          min-height: 100vh;
          color: ${C.text};
          background:
            radial-gradient(circle at 8% 5%, rgba(214,255,64,.15), transparent 28%),
            radial-gradient(circle at 88% 8%, rgba(86,230,255,.10), transparent 28%),
            linear-gradient(135deg, #050806, #07110f 55%, #030504);
          padding: 16px;
          font-family: Inter, Segoe UI, Arial, sans-serif;
        }

        .analyzerGrid {
          display: grid;
          grid-template-columns: 360px minmax(0, 1fr) 390px;
          gap: 14px;
          align-items: start;
        }

        .panel {
          border: 1px solid ${C.line};
          background: ${C.panel};
          border-radius: 26px;
          padding: 16px;
          box-shadow: 0 24px 80px rgba(0,0,0,.34);
        }

        .stickyPanel {
          position: sticky;
          top: 12px;
          max-height: calc(100vh - 24px);
          overflow: auto;
        }

        .eyebrow {
          color: ${C.accent};
          text-transform: uppercase;
          letter-spacing: 1.4px;
          font-size: 11px;
          font-weight: 950;
        }

        h1 {
          font-size: clamp(26px, 3vw, 44px);
          line-height: .98;
          margin: 10px 0 8px;
          letter-spacing: -1.5px;
        }

        h2 {
          font-size: 17px;
          margin: 18px 0 10px;
        }

        .muted {
          color: ${C.muted};
          font-size: 12px;
          line-height: 1.55;
        }

        .field {
          display: grid;
          gap: 5px;
          margin-top: 10px;
        }

        .field span {
          color: ${C.muted};
          text-transform: uppercase;
          letter-spacing: .6px;
          font-size: 10px;
          font-weight: 800;
        }

        .field input, .field select, .field textarea, select, input, textarea {
          width: 100%;
          border: 1px solid rgba(255,255,255,.14);
          border-radius: 14px;
          background: rgba(255,255,255,.065);
          color: ${C.text};
          padding: 10px 11px;
          font-weight: 800;
          outline: none;
        }

        option {
          background: #07110f;
          color: ${C.text};
        }

        textarea {
          min-height: 66px;
          resize: vertical;
        }

        .inputLine {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 8px;
          align-items: center;
        }

        .inputLine b {
          color: ${C.accent};
          font-size: 12px;
        }

        .row2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-top: 9px;
        }

        .row3 {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          margin-top: 9px;
        }

        button, .uploadButton {
          border: 1px solid rgba(214,255,64,.38);
          background: rgba(214,255,64,.10);
          color: ${C.text};
          border-radius: 14px;
          padding: 10px 11px;
          font-weight: 950;
          cursor: pointer;
          text-align: center;
        }

        button:hover, .uploadButton:hover {
          background: rgba(214,255,64,.18);
        }

        .dangerButton {
          border-color: rgba(231,76,60,.45);
          background: rgba(231,76,60,.12);
        }

        .videoBox {
          position: relative;
          height: 365px;
          border-radius: 24px;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,.16);
          background:
            repeating-linear-gradient(90deg, rgba(255,255,255,.035) 0 1px, transparent 1px 34px),
            #020403;
        }

        .videoBox video {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .videoHud {
          position: absolute;
          inset: 12px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          pointer-events: none;
        }

        .hudLine {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          align-items: center;
        }

        .hudPill {
          border: 1px solid rgba(255,255,255,.18);
          border-radius: 999px;
          background: rgba(0,0,0,.58);
          padding: 8px 10px;
          font-size: 11px;
          color: ${C.text};
          font-weight: 900;
          backdrop-filter: blur(10px);
        }

        .kpiGrid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 10px;
          margin: 14px 0;
        }

        .kpi {
          border: 1px solid rgba(255,255,255,.13);
          border-radius: 18px;
          background: rgba(255,255,255,.055);
          padding: 12px;
        }

        .kpi span {
          display: block;
          color: ${C.muted};
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: .7px;
          margin-bottom: 7px;
          font-weight: 850;
        }

        .kpi strong {
          display: block;
          font-size: 26px;
          line-height: 1.05;
        }

        .activeStation {
          border: 1px solid rgba(214,255,64,.24);
          border-radius: 22px;
          background: linear-gradient(135deg, rgba(214,255,64,.12), rgba(86,230,255,.05));
          padding: 14px;
          margin: 12px 0;
        }

        .riskTags {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 10px;
        }

        .riskTags span, .badge {
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(255,255,255,.06);
          color: ${C.text};
          border-radius: 999px;
          padding: 5px 9px;
          font-size: 11px;
          font-weight: 900;
        }

        .eventsTable, .opsTable {
          width: 100%;
          border-collapse: collapse;
          margin-top: 12px;
          overflow: hidden;
          border-radius: 16px;
        }

        .eventsTable th, .opsTable th {
          color: ${C.muted};
          text-transform: uppercase;
          letter-spacing: .5px;
          font-size: 10px;
          border-bottom: 1px solid rgba(255,255,255,.10);
          text-align: left;
          padding: 9px;
          background: rgba(255,255,255,.04);
        }

        .eventsTable td, .opsTable td {
          border-bottom: 1px solid rgba(255,255,255,.08);
          padding: 9px;
          font-size: 12px;
          vertical-align: top;
          color: ${C.text};
        }

        .bar {
          height: 8px;
          border-radius: 999px;
          overflow: hidden;
          background: rgba(255,255,255,.10);
          margin-top: 6px;
        }

        .bar i {
          display: block;
          height: 100%;
          border-radius: inherit;
        }

        .recCard {
          border: 1px solid rgba(255,255,255,.14);
          border-radius: 18px;
          background: rgba(255,255,255,.055);
          padding: 12px;
          margin-top: 9px;
        }

        .recCard strong {
          display: block;
          margin: 7px 0;
        }

        .evidenceGrid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 9px;
          margin-top: 10px;
        }

        .evidencePill {
          border: 1px solid rgba(255,255,255,.13);
          border-radius: 16px;
          padding: 10px;
          background: rgba(255,255,255,.045);
        }

        .evidencePill span {
          display: block;
          color: ${C.muted};
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: .6px;
        }

        .evidencePill strong {
          display: block;
          margin-top: 6px;
          font-size: 18px;
        }

        .reportMenu {
          position: relative;
          display: inline-flex;
          width: 100%;
        }

        .reportDrop {
          position: absolute;
          right: 0;
          top: calc(100% + 10px);
          z-index: 30;
          width: 230px;
          display: grid;
          gap: 6px;
          padding: 8px;
          border-radius: 18px;
          border: 1px solid rgba(214,255,64,.35);
          background: rgba(7,17,15,.98);
          box-shadow: 0 24px 70px rgba(0,0,0,.45);
        }

        .jsonPreview {
          max-height: 310px;
          overflow: auto;
          border: 1px solid rgba(255,255,255,.12);
          border-radius: 16px;
          background: #020403;
          color: #d8ffe4;
          padding: 12px;
          font-size: 11px;
          line-height: 1.5;
          white-space: pre-wrap;
        }

        @media (max-width: 1250px) {
          .analyzerGrid { grid-template-columns: 1fr; }
          .stickyPanel { position: static; max-height: none; }
        }

        @media (max-width: 760px) {
          .kpiGrid, .row3, .row2, .evidenceGrid { grid-template-columns: 1fr; }
          .videoBox { height: 260px; }
        }
      `}</style>

      <div className="analyzerGrid">
        <aside className="panel stickyPanel">
          <div className="eyebrow">ERGOAI · POSTE ACTIF</div>
          <h1>Analyse réelle Prescrit/Réel</h1>
          <p className="muted">
            Choisis un poste, mesure les opérations depuis la vidéo/caméra, puis le rapport calcule les écarts, risques, priorités et limites.
          </p>

          <label className="field">
            <span>Poste analysé</span>
            <select value={stationName} onChange={(e) => setStationName(e.target.value)}>
              {Object.keys(POSTE_MODELS).map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>

          <div className="activeStation">
            <div className="eyebrow">Modèle spécifique du poste</div>
            <h2 style={{ marginTop: 8 }}>{stationName}</h2>
            <p className="muted">{stationModel.family}</p>
            <p className="muted"><b>Posture attendue :</b> {stationModel.expectedPosture}</p>
            <div className="riskTags">
              {stationModel.primaryRisks.map((risk) => <span key={risk}>{risk}</span>)}
            </div>
          </div>

          <h2>Terrain / opérateur</h2>
          <label className="field">
            <span>Opérateur</span>
            <input value={field.operator} onChange={(e) => updateField("operator", e.target.value)} />
          </label>
          <label className="field">
            <span>Famille produit</span>
            <input value={field.productFamily} onChange={(e) => updateField("productFamily", e.target.value)} />
          </label>
          <label className="field">
            <span>Textile</span>
            <input value={field.textileType} onChange={(e) => updateField("textileType", e.target.value)} />
          </label>

          <div className="row2">
            <FieldNumber label="Charge" value={field.loadKg} step={0.1} unit="kg" onChange={(v) => updateField("loadKg", v)} />
            <FieldNumber label="Cadence" value={field.cadenceHour} unit="/h" onChange={(v) => updateField("cadenceHour", v)} />
          </div>
          <div className="row2">
            <FieldNumber label="Exposition" value={field.exposureHours} step={0.5} unit="h" onChange={(v) => updateField("exposureHours", v)} />
            <FieldNumber label="Micro-pauses" value={field.microPausesHour} unit="/h" onChange={(v) => updateField("microPausesHour", v)} />
          </div>

          <h2>Ambiances physiques</h2>
          <div className="row3">
            <FieldNumber label="Lux" value={field.lux} unit="lux" onChange={(v) => updateField("lux", v)} />
            <FieldNumber label="IRC/CRI" value={field.cri} onChange={(v) => updateField("cri", v)} />
            <FieldNumber label="UGR" value={field.ugr} onChange={(v) => updateField("ugr", v)} />
          </div>
          <div className="row3">
            <FieldNumber label="Temp." value={field.temperature} unit="°C" onChange={(v) => updateField("temperature", v)} />
            <FieldNumber label="Bruit" value={field.noiseDb} unit="dB" onChange={(v) => updateField("noiseDb", v)} />
            <FieldNumber label="Borg" value={field.borg} unit="/10" min={0} max={10} onChange={(v) => updateField("borg", v)} />
          </div>
          <div className="row2">
            <FieldNumber label="Stress" value={field.stress} unit="/10" min={0} max={10} onChange={(v) => updateField("stress", v)} />
            <FieldNumber label="Charge mentale" value={field.cognitiveLoad} unit="/10" min={0} max={10} onChange={(v) => updateField("cognitiveLoad", v)} />
          </div>

          <h2>Exports</h2>
          <div className="row2">
            <button type="button" onClick={exportCsv}>CSV</button>
            <button type="button" onClick={exportJson}>JSON</button>
          </div>
          <div className="reportMenu" style={{ marginTop: 8 }}>
            <button type="button" onClick={() => setOpenReportMenu((v) => !v)} style={{ width: "100%" }}>
              Rapport {openReportMenu ? "▲" : "▼"}
            </button>
            {openReportMenu ? (
              <div className="reportDrop">
                <button type="button" onClick={() => { setOpenReportMenu(false); exportFile("pdf"); }}>PDF</button>
                <button type="button" onClick={() => { setOpenReportMenu(false); exportFile("word"); }}>Word</button>
                <button type="button" onClick={() => { setOpenReportMenu(false); exportFile("excel"); }}>Excel</button>
                <button type="button" onClick={() => { setOpenReportMenu(false); exportFile("html"); }}>HTML</button>
              </div>
            ) : null}
          </div>
        </aside>

        <main className="panel">
          <div className="eyebrow">MESURE VIDÉO / CAMÉRA</div>
          <h1>Chronométrage opérationnel réel</h1>

          <div className="videoBox">
            <video ref={videoRef} muted playsInline />
            <div className="videoHud">
              <div className="hudLine">
                <div className="hudPill">{sourceMode === "camera-live" ? "Caméra live" : "Vidéo uploadée"}</div>
                <div className="hudPill">Preuve {summary.evidenceLevel} · {summary.evidenceScore}/100</div>
              </div>
              <div className="hudLine">
                <div className="hudPill">{diagnostic}</div>
              </div>
            </div>
          </div>

          <div className="row3">
            <label className="uploadButton">
              Upload vidéo
              <input type="file" accept="video/*" onChange={handleVideoUpload} style={{ display: "none" }} />
            </label>
            <button type="button" onClick={refreshCameras}>Rafraîchir caméras</button>
            <button type="button" onClick={startCamera}>Démarrer caméra</button>
          </div>

          <div className="row3">
            <button type="button" onClick={analyzeFrame}>Analyser frame</button>
            <button type="button" onClick={() => setIsAnalyzingFrames((v) => !v)}>
              {isAnalyzingFrames ? "Stop analyse auto" : "Analyse frame auto"}
            </button>
            <button type="button" onClick={diagnoseVideo}>Diagnostic vidéo</button>
          </div>

          <div className="row2">
            <label className="field">
              <span>Caméra</span>
              <select value={selectedCamera} onChange={(e) => setSelectedCamera(e.target.value)}>
                {cameraList.length ? cameraList.map((cam, i) => (
                  <option key={cam.deviceId} value={cam.deviceId}>{cam.label || `Caméra ${i + 1}`}</option>
                )) : <option value="">Aucune caméra détectée</option>}
              </select>
            </label>
            <div>
              <p className="muted" style={{ marginTop: 30 }}>{cameraStatus}</p>
            </div>
          </div>

          <div className="row2">
            <button type="button" className="dangerButton" onClick={stopCamera}>Stop caméra</button>
            <button type="button" className="dangerButton" onClick={clearEvents}>Reset mesures</button>
          </div>

          <h2>Mesurer une opération</h2>
          <div className="row3">
            <label className="field">
              <span>Opération active</span>
              <select value={activeOperationId} onChange={(e) => setActiveOperationId(e.target.value)}>
                {operations.map((op) => (
                  <option key={op.id} value={op.id}>{op.name}</option>
                ))}
              </select>
            </label>
            <button type="button" onClick={markStart} style={{ marginTop: 20 }}>Début opération</button>
            <button type="button" onClick={markEnd} style={{ marginTop: 20 }}>Fin opération</button>
          </div>

          <div className="kpiGrid">
            <Kpi label="Risque global" value={summary.globalPredictiveRisk} suffix="/100" color={riskColor(summary.globalPredictiveRisk)} />
            <Kpi label="Conformité" value={summary.conformity} suffix="%" color={riskColor(100 - summary.conformity)} />
            <Kpi label="Fatigue drift" value={summary.fatigueDrift} suffix="/100" color={riskColor(summary.fatigueDrift)} />
            <Kpi label="Priorité" value={priority(summary.globalPredictiveRisk)} color={riskColor(summary.globalPredictiveRisk)} />
            <Kpi label="Posture moyenne" value={summary.avgPosture} suffix="/100" color={riskColor(summary.avgPosture)} />
            <Kpi label="Preuve" value={summary.evidenceScore} suffix="/100" color={summary.evidenceScore >= 60 ? C.green : C.yellow} />
            <Kpi label="Opérations mesurées" value={`${summary.measuredOperations}/${summary.totalOperations}`} color={C.cyan} />
            <Kpi label="Goulot" value={summary.bottleneck} color={C.accent} />
          </div>

          <h2>Tableau dynamique Prescrit/Réel</h2>
          <table className="opsTable">
            <thead>
              <tr>
                <th>Opération</th>
                <th>Prescrit</th>
                <th>Réel</th>
                <th>Écart</th>
                <th>Posture</th>
                <th>RULA/REBA</th>
                <th>Risque</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <b>{r.operation}</b>
                    <div className="muted">{r.expectedPosture}</div>
                    <div className="muted">Statut : {r.status}</div>
                  </td>
                  <td>{fmtSec(r.prescribedSec)}</td>
                  <td>{r.status === "Non mesuré" ? "—" : fmtSec(r.realSec)}</td>
                  <td>{r.status === "Non mesuré" ? "—" : `${signedSec(r.deltaSec)} · ${r.deltaPct}%`}</td>
                  <td>
                    <b style={{ color: riskColor(r.postureRisk) }}>{r.postureRisk}/100</b>
                    <div className="bar"><i style={{ width: `${r.postureRisk}%`, background: riskColor(r.postureRisk) }} /></div>
                  </td>
                  <td>RULA {r.rula}<br />REBA {r.reba}</td>
                  <td>
                    <b style={{ color: riskColor(r.predictiveRisk) }}>{r.predictiveRisk}/100</b>
                    <div className="muted">{riskLabel(r.predictiveRisk)} · conf. {r.confidence}%</div>
                    <div className="bar"><i style={{ width: `${r.predictiveRisk}%`, background: riskColor(r.predictiveRisk) }} /></div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>Scoring manuel RULA / REBA / posture par opération</h2>
          <div style={{ display: "grid", gap: 10 }}>
            {operations.map((op) => {
              const event = events.find((e) => e.operationId === op.id && e.finished) || events.find((e) => e.operationId === op.id);
              const row = rows.find((r) => r.id === op.id);
              return (
                <div key={op.id} className="recCard">
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                    <strong>{op.name}</strong>
                    <span className="badge" style={{ color: riskColor(row?.predictiveRisk || 0) }}>{row?.predictiveRisk || 0}/100</span>
                  </div>
                  <div className="row3">
                    <FieldNumber
                      label="RULA"
                      value={event?.rula ?? op.defaultRula}
                      min={1}
                      max={7}
                      onChange={(v) => updateEventForOperation(op.id, { rula: clamp(v, 1, 7) })}
                    />
                    <FieldNumber
                      label="REBA"
                      value={event?.reba ?? op.defaultReba}
                      min={1}
                      max={15}
                      onChange={(v) => updateEventForOperation(op.id, { reba: clamp(v, 1, 15) })}
                    />
                    <FieldNumber
                      label="Posture risk"
                      value={event?.postureRisk ?? 0}
                      min={0}
                      max={100}
                      unit="/100"
                      onChange={(v) => updateEventForOperation(op.id, { postureRisk: clamp(v) })}
                    />
                  </div>
                  <label className="field">
                    <span>Observation terrain</span>
                    <textarea
                      value={event?.note ?? ""}
                      onChange={(e) => updateEventForOperation(op.id, { note: e.target.value })}
                      placeholder="Ex: flexion tronc forte, outil éloigné, reprise qualité, opératrice ralentit..."
                    />
                  </label>
                </div>
              );
            })}
          </div>
        </main>

        <aside className="panel stickyPanel">
          <div className="eyebrow">SYSTÈME EXPERT</div>
          <h1>Recommandations conditionnelles</h1>
          <p className="muted">
            Ces recommandations dépendent du poste actif, des temps réellement mesurés, des seuils RULA/REBA, de la posture et des mesures terrain.
          </p>

          {recommendations.map((rec, index) => (
            <div key={`${rec.title}-${index}`} className="recCard">
              <span className="badge" style={{ color: rec.priority === "P1" ? C.red : rec.priority === "P2" ? C.orange : C.yellow }}>
                {rec.priority}
              </span>
              <strong>{rec.title}</strong>
              <p className="muted">{rec.detail}</p>
              <p className="muted"><b>Preuve :</b> {rec.proof}</p>
            </div>
          ))}

          <h2>Qualité de preuve</h2>
          <div className="evidenceGrid">
            <EvidencePill label="Mesuré vidéo" value={`${summary.measuredOperations}/${summary.totalOperations}`} tone={summary.measuredOperations ? "good" : "warn"} />
            <EvidencePill label="Frame caméra" value={cameraMetrics ? `${cameraMetrics.imageQuality}/100` : "Non"} tone={cameraMetrics ? "good" : "warn"} />
            <EvidencePill label="Terrain" value={`${field.lux} lux · ${field.noiseDb} dB`} tone="neutral" />
            <EvidencePill label="Ressenti" value={`Borg ${field.borg}/10`} tone={field.borg >= 7 ? "bad" : "neutral"} />
            <EvidencePill label="Niveau preuve" value={`${summary.evidenceLevel}`} tone={summary.evidenceScore >= 60 ? "good" : "warn"} />
            <EvidencePill label="Score preuve" value={`${summary.evidenceScore}/100`} tone={summary.evidenceScore >= 60 ? "good" : "warn"} />
          </div>

          <h2>Événements mesurés</h2>
          <table className="eventsTable">
            <thead>
              <tr><th>Opération</th><th>Début</th><th>Fin</th><th>Durée</th></tr>
            </thead>
            <tbody>
              {events.length ? events.map((e) => (
                <tr key={e.eventId}>
                  <td>{e.operationName}<div className="muted">{e.source}</div></td>
                  <td>{e.startSec == null ? "—" : fmtSec(e.startSec)}</td>
                  <td>{e.finished ? fmtSec(e.endSec) : "en cours"}</td>
                  <td>{e.finished ? fmtSec(e.durationSec) : "—"}</td>
                </tr>
              )) : (
                <tr><td colSpan={4} className="muted">Aucun événement. Clique Début puis Fin opération.</td></tr>
              )}
            </tbody>
          </table>

          <h2>JSON dynamique</h2>
          <pre className="jsonPreview">{JSON.stringify(payload, null, 2)}</pre>
        </aside>
      </div>
    </section>
  );
}
