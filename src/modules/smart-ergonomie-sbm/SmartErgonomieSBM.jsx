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
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

const C = {
  bg: "#050806",
  bg2: "#07110f",
  panel: "rgba(10,18,16,.94)",
  soft: "rgba(255,255,255,.06)",
  line: "rgba(214,255,64,.22)",
  line2: "rgba(255,255,255,.14)",
  text: "#eef8ee",
  muted: "#9fb4a7",
  accent: "#d6ff40",
  green: "#2ecc71",
  yellow: "#f1c40f",
  orange: "#e67e22",
  red: "#e74c3c",
  cyan: "#56e6ff",
  violet: "#b28cff"
};

const STATIONS = {
  "Coupe textile": {
    baseRisk: 76,
    family: "Flexion tronc · manutention tissu · grande portée",
    expected: "Tronc < 20°, prises dans zone A, table ajustée, rotation limitée.",
    targetLux: [500, 750],
    risks: ["Tronc", "Lombaires", "Épaules", "Portée zone C"],
    recommendations: [
      "Rapprocher rouleaux et tissus dans la zone A.",
      "Régler la table pour limiter la flexion du tronc au-delà de 20°.",
      "Utiliser support roulant ou aide au glissement pour textile lourd.",
      "Évacuer les pièces frontalement pour réduire les rotations lombaires."
    ],
    operations: [
      { id: "coupe-prepare", name: "Préparer tissu / rouleau", prescribedSec: 95, tolerancePct: 15, defaultRula: 5, defaultReba: 6, weight: 1.25 },
      { id: "coupe-aligner", name: "Positionner et aligner", prescribedSec: 80, tolerancePct: 12, defaultRula: 5, defaultReba: 5, weight: 1.15 },
      { id: "coupe-couper", name: "Couper / suivre le patron", prescribedSec: 120, tolerancePct: 12, defaultRula: 6, defaultReba: 7, weight: 1.35 },
      { id: "coupe-evacuer", name: "Évacuer pièces découpées", prescribedSec: 60, tolerancePct: 15, defaultRula: 5, defaultReba: 6, weight: 1.2 }
    ]
  },
  "Piquage / couture": {
    baseRisk: 68,
    family: "Assis prolongé · poignet · précision visuelle",
    expected: "Poignet neutre, appui avant-bras, regard stable, épaules relâchées.",
    targetLux: [750, 1000],
    risks: ["Poignet", "Nuque", "Avant-bras", "Fatigue visuelle"],
    recommendations: [
      "Maintenir le poignet neutre avec appui avant-bras.",
      "Ajuster chaise, table et pédale.",
      "Rapprocher la matière pour réduire le pincement et la portée.",
      "Introduire des micro-pauses et une alternance posturale."
    ],
    operations: [
      { id: "piquage-positionner", name: "Pré-positionner les pièces", prescribedSec: 55, tolerancePct: 12, defaultRula: 4, defaultReba: 4, weight: 1 },
      { id: "piquage-coudre", name: "Coudre ligne principale", prescribedSec: 150, tolerancePct: 10, defaultRula: 6, defaultReba: 5, weight: 1.3 },
      { id: "piquage-reprise", name: "Corriger / reprise locale", prescribedSec: 70, tolerancePct: 20, defaultRula: 6, defaultReba: 5, weight: 1.25 }
    ]
  },
  Repassage: {
    baseRisk: 78,
    family: "Chaleur · station debout · épaule sollicitée",
    expected: "Table à hauteur du coude, alternance appuis, ventilation utile.",
    targetLux: [500, 750],
    risks: ["Chaleur", "Épaule", "Station debout", "Poignet"],
    recommendations: [
      "Contrôler température/WBGT et ventilation utile.",
      "Régler la table à hauteur du coude.",
      "Limiter bras levé et pression prolongée.",
      "Prévoir hydratation, pauses thermiques et rotation poste chaud/froid."
    ],
    operations: [
      { id: "repassage-installer", name: "Installer linge / tissu", prescribedSec: 50, tolerancePct: 15, defaultRula: 4, defaultReba: 5, weight: 1 },
      { id: "repassage-zone", name: "Repasser zone principale", prescribedSec: 140, tolerancePct: 12, defaultRula: 6, defaultReba: 6, weight: 1.35 },
      { id: "repassage-retourner", name: "Retourner / repositionner", prescribedSec: 45, tolerancePct: 18, defaultRula: 5, defaultReba: 6, weight: 1.15 }
    ]
  },
  "Contrôle qualité": {
    baseRisk: 55,
    family: "Fatigue visuelle · attention · défauts",
    expected: "Plan dans l’axe, 750–1000 lux, IRC ≥ 80/90, UGR réduit.",
    targetLux: [750, 1000],
    risks: ["Vision", "Nuque", "Charge mentale", "Éclairage"],
    recommendations: [
      "Cibler 750–1000 lux au plan de contrôle.",
      "Améliorer IRC/CRI ≥ 80 ou 90 selon précision couleur.",
      "Réduire UGR/reflets et augmenter contraste tissu-table.",
      "Placer le plan de contrôle dans l’axe pour limiter flexion cervicale."
    ],
    operations: [
      { id: "controle-inspection", name: "Inspection visuelle initiale", prescribedSec: 90, tolerancePct: 15, defaultRula: 4, defaultReba: 4, weight: 1.15 },
      { id: "controle-defauts", name: "Recherche défauts / retouches", prescribedSec: 130, tolerancePct: 20, defaultRula: 5, defaultReba: 4, weight: 1.3 },
      { id: "controle-validation", name: "Validation finale", prescribedSec: 60, tolerancePct: 15, defaultRula: 4, defaultReba: 3, weight: 1 }
    ]
  },
  Emballage: {
    baseRisk: 66,
    family: "Port manuel · rotation tronc · encombrement",
    expected: "Charge proche du corps, cartons en face, circulation libre, rotation limitée.",
    targetLux: [500, 750],
    risks: ["Port charge", "Rotation tronc", "Sol/encombrement", "Reach zone C"],
    recommendations: [
      "Placer cartons et produits en face de l’opérateur.",
      "Rapprocher la charge du corps et éviter la torsion.",
      "Mettre en place 5S, marquage au sol et circulation dégagée.",
      "Réduire le port manuel par support ou table roulante."
    ],
    operations: [
      { id: "emballage-carton", name: "Former carton / préparer emballage", prescribedSec: 65, tolerancePct: 15, defaultRula: 4, defaultReba: 5, weight: 1 },
      { id: "emballage-inserer", name: "Insérer produit / port manuel", prescribedSec: 95, tolerancePct: 15, defaultRula: 5, defaultReba: 7, weight: 1.35 },
      { id: "emballage-fermer", name: "Fermer et évacuer carton", prescribedSec: 70, tolerancePct: 15, defaultRula: 5, defaultReba: 6, weight: 1.25 }
    ]
  },
  Finition: {
    baseRisk: 62,
    family: "Gestes fins · répétitivité · contrôle",
    expected: "Gestes courts, matière proche, appui avant-bras, pauses courtes.",
    targetLux: [750, 1000],
    risks: ["Poignet", "Répétitivité", "Vision", "Micro-pauses"],
    recommendations: [
      "Réduire répétitivité par alternance tâches.",
      "Ajouter des micro-pauses courtes.",
      "Adapter outils et appui avant-bras.",
      "Renforcer éclairage local et posture neutre."
    ],
    operations: [
      { id: "finition-fils", name: "Ébavurage / retrait fils", prescribedSec: 80, tolerancePct: 18, defaultRula: 5, defaultReba: 4, weight: 1.2 },
      { id: "finition-controle", name: "Contrôle finition", prescribedSec: 85, tolerancePct: 15, defaultRula: 4, defaultReba: 4, weight: 1.1 },
      { id: "finition-retouche", name: "Petite retouche", prescribedSec: 90, tolerancePct: 20, defaultRula: 6, defaultReba: 5, weight: 1.3 }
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
  cognitiveLoad: 5
};

function clamp(value, min = 0, max = 100) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function round(value, decimals = 1) {
  return Number.parseFloat((Number(value) || 0).toFixed(decimals));
}

function fmtSec(sec) {
  const value = Math.max(0, Math.round(Number(sec) || 0));
  const m = Math.floor(value / 60);
  const s = value % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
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

function safeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function eventValue(eventObj, key, fallback) {
  if (!eventObj || typeof eventObj !== "object") return fallback;
  const value = eventObj[key];
  return value === null || value === undefined || value === "" ? fallback : value;
}

function latestEvent(events, operationId) {
  if (!Array.isArray(events)) return null;
  const valid = events.filter((item) => item && item.operationId === operationId);
  const finished = valid.filter((item) => item.finished);
  return finished[finished.length - 1] || valid[valid.length - 1] || null;
}

function environmentRisk(field, station) {
  const [luxMin, luxMax] = station.targetLux || [500, 750];
  const luxRisk = field.lux < luxMin * 0.65 ? 34 : field.lux < luxMin ? 18 : field.lux > luxMax * 1.5 ? 12 : 0;
  const criRisk = field.cri < 70 ? 24 : field.cri < 80 ? 14 : field.cri < 90 ? 6 : 0;
  const ugrRisk = field.ugr >= 28 ? 28 : field.ugr >= 22 ? 18 : field.ugr >= 19 ? 9 : 0;
  const tempRisk = field.temperature > 32 ? 30 : field.temperature > 28 ? 18 : field.temperature < 15 ? 20 : 0;
  const noiseRisk = field.noiseDb >= 85 ? 30 : field.noiseDb >= 75 ? 18 : field.noiseDb >= 70 ? 9 : 0;
  const mentalRisk = field.cognitiveLoad * 3 + field.stress * 2.5;
  return clamp(luxRisk + criRisk + ugrRisk + tempRisk + noiseRisk + mentalRisk * 0.35);
}

function postureRisk(rula, reba, manualPostureRisk) {
  if (Number(manualPostureRisk) > 0) return clamp(manualPostureRisk);
  const rulaRisk = clamp((Number(rula) - 1) * 14.5);
  const rebaRisk = clamp((Number(reba) - 1) * 10.5);
  return clamp(rulaRisk * 0.52 + rebaRisk * 0.48);
}

function analyzePixels(video, previousGrayRef) {
  if (!video || !video.videoWidth || !video.videoHeight) return null;
  const canvas = document.createElement("canvas");
  const width = 192;
  const height = 108;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  try {
    ctx.drawImage(video, 0, 0, width, height);
  } catch {
    return null;
  }

  const image = ctx.getImageData(0, 0, width, height).data;
  const gray = new Uint8Array(width * height);
  let sum = 0;
  let sumSq = 0;
  let bright = 0;

  for (let i = 0, j = 0; i < image.length; i += 4, j += 1) {
    const y = 0.2126 * image[i] + 0.7152 * image[i + 1] + 0.0722 * image[i + 2];
    gray[j] = y;
    sum += y;
    sumSq += y * y;
    if (y > 232) bright += 1;
  }

  const n = width * height;
  const brightness = sum / n;
  const contrast = Math.sqrt(Math.max(0, sumSq / n - brightness * brightness));

  let sharpness = 0;
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const idx = y * width + x;
      sharpness += Math.abs(gray[idx - 1] + gray[idx + 1] + gray[idx - width] + gray[idx + width] - 4 * gray[idx]);
    }
  }
  sharpness /= n;

  let motion = 0;
  if (previousGrayRef.current) {
    let diff = 0;
    for (let i = 0; i < gray.length; i += 1) diff += Math.abs(gray[i] - previousGrayRef.current[i]);
    motion = diff / gray.length;
  }
  previousGrayRef.current = gray;

  const blur = clamp(10 - sharpness, 0, 10);
  const glarePercent = (bright / n) * 100;
  const imageQuality = clamp(100 - Math.abs(brightness - 135) * 0.25 - Math.max(0, 38 - contrast) * 1.2 - blur * 7 - glarePercent * 1.4);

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

function computeRow(op, eventObj, field, stationName, station, cameraMetrics) {
  const rulaScore = Number(eventValue(eventObj, "rulaScore", op.defaultRula || 4));
  const rebaScore = Number(eventValue(eventObj, "rebaScore", op.defaultReba || 4));
  const manualPosture = Number(eventValue(eventObj, "manualPostureRisk", 0));
  const realSec = Number(eventValue(eventObj, "durationSec", 0));
  const finished = Boolean(eventValue(eventObj, "finished", false));
  const prescribedSec = Number(op.prescribedSec || 0);
  const deltaSec = finished ? realSec - prescribedSec : 0;
  const deltaPct = finished && prescribedSec ? (deltaSec / prescribedSec) * 100 : 0;

  const status =
    !finished
      ? "Non mesuré"
      : Math.abs(deltaPct) <= Number(op.tolerancePct || 15)
        ? "Conforme"
        : deltaPct > 0
          ? "Dépassement"
          : "Plus rapide";

  const posture = postureRisk(rulaScore, rebaScore, manualPosture);
  const env = environmentRisk(field, station);
  const loadRisk = clamp(Number(field.loadKg || 0) * 7);
  const cadenceRisk = clamp((Number(field.cadenceHour || 0) - 35) * 0.9, 0, 30);
  const exposureRisk = clamp((Number(field.exposureHours || 0) / 8) * 25);
  const recoveryPenalty = clamp((8 - Number(field.microPausesHour || 0)) * 3, 0, 24);
  const borgRisk = clamp(Number(field.borg || 0) * 8);
  const timeRisk = finished ? clamp(Math.abs(deltaPct) * 1.25) : 0;

  const stationCoef =
    stationName === "Coupe textile" ? 1.12 :
    stationName === "Piquage / couture" ? 1.08 :
    stationName === "Repassage" ? 1.12 :
    stationName === "Contrôle qualité" ? 1.06 :
    stationName === "Emballage" ? 1.12 :
    1.05;

  const predictiveRisk = clamp(
    (posture * 0.32 +
      timeRisk * 0.18 +
      env * 0.14 +
      loadRisk * 0.09 +
      cadenceRisk * 0.07 +
      exposureRisk * 0.07 +
      recoveryPenalty * 0.06 +
      borgRisk * 0.07) *
      Number(op.weight || 1) *
      stationCoef
  );

  const confidence = clamp(35 + (finished ? 20 : 0) + (cameraMetrics ? 18 : 0) + (cameraMetrics?.imageQuality || 0) * 0.12 - (cameraMetrics?.blur || 0) * 1.8);

  return {
    id: op.id,
    operation: op.name,
    prescribedSec,
    realSec,
    deltaSec,
    deltaPct: round(deltaPct, 1),
    tolerancePct: op.tolerancePct,
    status,
    rulaScore,
    rebaScore,
    postureRisk: Math.round(posture),
    predictiveRisk: Math.round(predictiveRisk),
    confidence: Math.round(confidence),
    note: eventValue(eventObj, "note", ""),
    source: eventValue(eventObj, "source", "manual-unmeasured")
  };
}

function buildRecommendations(stationName, station, rows, summary, field) {
  const recs = [];
  const top = rows.slice().sort((a, b) => b.predictiveRisk - a.predictiveRisk)[0];

  if (summary.globalRisk >= 80) {
    recs.push({
      priority: "P1",
      title: `Intervention immédiate sur ${stationName}`,
      detail: `Risque global ${summary.globalRisk}/100. Réduire l’exposition, la cadence ou le facteur dominant.`,
      proof: `Opération dominante : ${top?.operation || "non mesurée"}`
    });
  }

  if (top && top.status === "Dépassement") {
    recs.push({
      priority: "P1",
      title: "Écart prescrit/réel important",
      detail: `"${top.operation}" dépasse le temps prescrit. Vérifier standard, outillage, variabilité textile et charge réelle.`,
      proof: `${fmtSec(top.prescribedSec)} prescrit vs ${fmtSec(top.realSec)} réel`
    });
  }

  if (rows.some((r) => r.rulaScore >= 6 || r.rebaScore >= 7 || r.postureRisk >= 65)) {
    recs.push({
      priority: "P1",
      title: "Posture/RULA/REBA prioritaire",
      detail: "Au moins une opération présente un risque postural élevé. Corriger hauteur, portée, appuis, rotation et charge.",
      proof: "Seuils RULA/REBA/posture atteints."
    });
  }

  if (stationName === "Contrôle qualité" && (field.lux < 700 || field.cri < 80 || field.ugr > 22)) {
    recs.push({
      priority: "P1",
      title: "Corriger l’ambiance lumineuse du contrôle",
      detail: "Cibler 750–1000 lux, IRC ≥ 80/90, réduire UGR/reflets et augmenter contraste tissu-table.",
      proof: `${field.lux} lux · IRC ${field.cri} · UGR ${field.ugr}`
    });
  }

  if (stationName === "Repassage" && (field.temperature >= 27 || field.borg >= 6)) {
    recs.push({
      priority: "P1",
      title: "Réduire contrainte thermique et épaule",
      detail: "Ventilation utile, hydratation, pauses thermiques, table à hauteur du coude, rotation poste chaud/froid.",
      proof: `${field.temperature}°C · Borg ${field.borg}/10`
    });
  }

  if (field.microPausesHour < 5) {
    recs.push({
      priority: "P2",
      title: "Augmenter récupération neuromusculaire",
      detail: "Ajouter des micro-pauses courtes, surtout pour posture statique ou gestes fins répétitifs.",
      proof: `${field.microPausesHour} micro-pauses/h`
    });
  }

  station.recommendations.forEach((detail, index) => {
    if (recs.length < 6) {
      recs.push({
        priority: index < 2 ? "P2" : "P3",
        title: `Action poste : ${stationName}`,
        detail,
        proof: station.family
      });
    }
  });

  return recs;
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

function csv(rows) {
  const headers = ["operation", "prescribedSec", "realSec", "deltaSec", "deltaPct", "status", "rulaScore", "rebaScore", "postureRisk", "predictiveRisk", "confidence", "source", "note"];
  return [headers.join(";"), ...rows.map((row) => headers.map((h) => `"${String(row[h] ?? "").replaceAll('"', '""')}"`).join(";"))].join("\n");
}

function htmlReport(payload) {
  const { rows, summary, recommendations, stationName, station, field, cameraMetrics } = payload;
  const recHtml = recommendations.map((r, i) => `<div class="rec"><b>${i + 1}. ${safeHtml(r.priority)} · ${safeHtml(r.title)}</b><p>${safeHtml(r.detail)}</p><small>${safeHtml(r.proof)}</small></div>`).join("");
  const rowsHtml = rows.map((r) => `<tr><td>${safeHtml(r.operation)}</td><td>${fmtSec(r.prescribedSec)}</td><td>${r.status === "Non mesuré" ? "—" : fmtSec(r.realSec)}</td><td>${r.status === "Non mesuré" ? "—" : signedSec(r.deltaSec)}</td><td>${safeHtml(r.status)}</td><td>${r.rulaScore}</td><td>${r.rebaScore}</td><td>${r.postureRisk}/100</td><td>${r.predictiveRisk}/100</td><td>${safeHtml(r.note)}</td></tr>`).join("");

  return `<!doctype html><html><head><meta charset="utf-8"/><title>Rapport Smart Ergonomie SBM</title><style>
body{font-family:Arial,sans-serif;color:#162014;margin:34px;line-height:1.45}
h1{color:#213b1c;font-size:30px} h2{border-left:6px solid #d6ff40;padding-left:10px;color:#263d1f}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:18px 0}.kpi{border:1px solid #c9d2bd;background:#f7fbea;padding:12px;border-radius:12px}.kpi span{display:block;font-size:11px;color:#667085;text-transform:uppercase}.kpi b{font-size:24px;color:#213b1c}
table{width:100%;border-collapse:collapse;margin-top:14px}th{background:#263d1f;color:#fff;padding:8px;font-size:11px}td{border:1px solid #c9d2bd;padding:8px;font-size:12px;vertical-align:top}.rec{border:1px solid #d8cab2;background:#fffdf3;padding:12px;margin:10px 0;border-radius:12px}small{color:#667085}@media print{body{margin:12mm}}
</style></head><body>
<h1>Rapport Smart Ergonomie SBM · Prescrit/Réel</h1>
<p><b>Poste :</b> ${safeHtml(stationName)} · ${safeHtml(station.family)}</p>
<p><b>Opérateur :</b> ${safeHtml(field.operator)} · <b>Produit :</b> ${safeHtml(field.productFamily)} · ${safeHtml(field.textileType)}</p>
<div class="kpis"><div class="kpi"><span>Risque global</span><b>${summary.globalRisk}/100</b></div><div class="kpi"><span>Conformité</span><b>${summary.conformity}%</b></div><div class="kpi"><span>Preuve</span><b>${summary.evidenceScore}/100</b></div><div class="kpi"><span>Priorité</span><b>${safeHtml(priority(summary.globalRisk))}</b></div></div>
<h2>Tableau Prescrit/Réel</h2><table><thead><tr><th>Opération</th><th>Prescrit</th><th>Réel</th><th>Écart</th><th>Statut</th><th>RULA</th><th>REBA</th><th>Posture</th><th>Risque</th><th>Note</th></tr></thead><tbody>${rowsHtml}</tbody></table>
<h2>Recommandations</h2>${recHtml}
<h2>Qualité de preuve</h2><p>Caméra: ${cameraMetrics ? `${cameraMetrics.imageQuality}/100 · blur ${cameraMetrics.blur}` : "non analysée"} · Ambiance: ${field.lux} lux, IRC ${field.cri}, UGR ${field.ugr}, ${field.temperature}°C, ${field.noiseDb} dB.</p>
</body></html>`;
}

function Kpi({ label, value, suffix = "", color }) {
  return <div className="kpi"><span>{label}</span><strong style={{ color }}>{value}{suffix}</strong></div>;
}

function NumberField({ label, value, onChange, unit = "", step = 1, min, max }) {
  return (
    <label className="field">
      <span>{label}</span>
      <div className="inputLine">
        <input type="number" value={value} step={step} min={min} max={max} onChange={(e) => onChange(Number(e.target.value))} />
        {unit ? <b>{unit}</b> : null}
      </div>
    </label>
  );
}

function Evidence({ label, value, tone = "neutral" }) {
  const color = tone === "good" ? C.green : tone === "bad" ? C.red : tone === "warn" ? C.yellow : C.cyan;
  return <div className="evidence"><span>{label}</span><b style={{ color }}>{value}</b></div>;
}

export default function SmartErgonomieSBM({ initialStation = "Coupe textile", compact = false }) {
  const [stationName, setStationName] = useState(initialStation);
  const [field, setField] = useState(DEFAULT_FIELD);
  const [events, setEvents] = useState([]);
  const [activeOperationId, setActiveOperationId] = useState("");
  const [sourceMode, setSourceMode] = useState("video-upload");
  const [cameraList, setCameraList] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState("");
  const [cameraStatus, setCameraStatus] = useState("Caméra arrêtée.");
  const [diagnostic, setDiagnostic] = useState("Aucun diagnostic vidéo.");
  const [cameraMetrics, setCameraMetrics] = useState(null);
  const [autoFrame, setAutoFrame] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const liveStartRef = useRef(null);
  const previousGrayRef = useRef(null);

  const station = STATIONS[stationName] || STATIONS["Coupe textile"];
  const operations = station.operations || [];

  useEffect(() => {
    setActiveOperationId((old) => (operations.some((op) => op.id === old) ? old : operations[0]?.id || ""));
  }, [operations]);

  useEffect(() => {
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const rows = useMemo(() => operations.map((op) => computeRow(op, latestEvent(events, op.id), field, stationName, station, cameraMetrics)), [operations, events, field, stationName, station, cameraMetrics]);

  const summary = useMemo(() => {
    const measured = rows.filter((row) => row.status !== "Non mesuré");
    const globalRisk = Math.round(rows.reduce((sum, row) => sum + row.predictiveRisk, 0) / Math.max(1, rows.length));
    const avgPosture = Math.round(rows.reduce((sum, row) => sum + row.postureRisk, 0) / Math.max(1, rows.length));
    const measuredPrescribed = measured.reduce((sum, row) => sum + row.prescribedSec, 0);
    const measuredReal = measured.reduce((sum, row) => sum + row.realSec, 0);
    const conformity = measured.length ? clamp(100 - Math.abs(((measuredReal - measuredPrescribed) / Math.max(1, measuredPrescribed)) * 100)) : 0;
    const evidenceScore = clamp(25 + (measured.length / Math.max(1, rows.length)) * 32 + (cameraMetrics ? 22 : 0) + (cameraMetrics?.imageQuality || 0) * 0.1 + (field.lux ? 5 : 0) + (field.borg ? 5 : 0));

    return {
      globalRisk,
      avgPosture,
      measuredCount: measured.length,
      totalCount: rows.length,
      measuredPrescribed,
      measuredReal,
      totalPrescribed: rows.reduce((sum, row) => sum + row.prescribedSec, 0),
      totalDelta: measuredReal - measuredPrescribed,
      conformity: Math.round(conformity),
      evidenceScore: Math.round(evidenceScore),
      evidenceLevel: evidenceScore >= 80 ? "Fort" : evidenceScore >= 60 ? "Correct" : evidenceScore >= 40 ? "Moyen" : "Faible",
      bottleneck: rows.slice().sort((a, b) => b.predictiveRisk - a.predictiveRisk)[0]?.operation || "Non déterminé",
      environmentRisk: Math.round(environmentRisk(field, station)),
      fatigueDrift: Math.round(clamp(globalRisk * 0.55 + avgPosture * 0.18 + field.exposureHours * 3 + Math.max(0, 8 - field.microPausesHour) * 2.5 + field.borg * 3.5))
    };
  }, [rows, field, station, cameraMetrics]);

  const recommendations = useMemo(() => buildRecommendations(stationName, station, rows, summary, field), [stationName, station, rows, summary, field]);

  const payload = useMemo(() => ({
    generatedAt: new Date().toISOString(),
    stationName,
    station,
    field,
    rows,
    events: events.filter(Boolean),
    summary,
    recommendations,
    cameraMetrics,
    method: "Prescrit/Réel vidéo/caméra + RULA/REBA + données terrain + recommandations poste actif"
  }), [stationName, station, field, rows, events, summary, recommendations, cameraMetrics]);

  const updateField = useCallback((key, value) => setField((prev) => ({ ...prev, [key]: value })), []);
  const activeOperation = operations.find((op) => op.id === activeOperationId) || operations[0];

  const getCurrentTime = useCallback(() => {
    if (sourceMode === "camera-live") {
      if (!liveStartRef.current) liveStartRef.current = performance.now();
      return (performance.now() - liveStartRef.current) / 1000;
    }
    return Number(videoRef.current?.currentTime || 0);
  }, [sourceMode]);

  const stopCamera = useCallback(() => {
    setAutoFrame(false);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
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

  const refreshCameras = useCallback(async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) {
        setCameraStatus("Navigateur incompatible avec enumerateDevices.");
        return;
      }
      try {
        const temp = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        temp.getTracks().forEach((track) => track.stop());
      } catch {}
      const devices = await navigator.mediaDevices.enumerateDevices();
      const cams = devices.filter((device) => device.kind === "videoinput");
      setCameraList(cams);
      setSelectedCamera((old) => old || cams[0]?.deviceId || "");
      setCameraStatus(`${cams.length} caméra(s) détectée(s).`);
    } catch (error) {
      setCameraStatus(`Erreur caméra : ${error.message}`);
    }
  }, []);

  const startCamera = useCallback(async () => {
    try {
      stopCamera();
      setSourceMode("camera-live");
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraStatus("getUserMedia indisponible.");
        return;
      }

      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            deviceId: selectedCamera ? { exact: selectedCamera } : undefined,
            width: { ideal: 1280 },
            height: { ideal: 720 },
            frameRate: { ideal: 30 }
          },
          audio: false
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }

      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) return;

      video.srcObject = stream;
      video.muted = true;
      video.playsInline = true;
      video.controls = false;
      await safeVideoPlay(video);

      liveStartRef.current = performance.now();
      setCameraStatus("Caméra active.");
      setDiagnostic(`Live OK · ${video.videoWidth}x${video.videoHeight} · readyState ${video.readyState}`);
    } catch (error) {
      setCameraStatus(`Impossible de démarrer caméra : ${error.message}`);
    }
  }, [selectedCamera, stopCamera]);

  const handleUpload = useCallback((event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    stopCamera();
    setSourceMode("video-upload");
    const url = URL.createObjectURL(file);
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
    const metrics = analyzePixels(videoRef.current, previousGrayRef);
    if (!metrics) {
      setDiagnostic("Frame impossible : vidéo/caméra non prête ou source non lisible.");
      return;
    }
    setCameraMetrics(metrics);
    setDiagnostic(`Frame analysée · brightness=${metrics.brightness} contrast=${metrics.contrast} blur=${metrics.blur} motion=${metrics.motion} quality=${metrics.imageQuality}/100`);
  }, []);

  useEffect(() => {
    if (!autoFrame) return undefined;
    let raf = 0;
    let last = 0;
    const tick = () => {
      const now = performance.now();
      if (now - last > 900) {
        last = now;
        analyzeFrame();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoFrame, analyzeFrame]);

  const diagnose = useCallback(() => {
    const video = videoRef.current;
    if (!video) {
      setDiagnostic("Élément vidéo introuvable.");
      return;
    }
    const tracks = streamRef.current?.getVideoTracks?.() || [];
    const trackInfo = tracks.length ? tracks.map((track) => `${track.label || "track"}:${track.readyState}`).join(" | ") : "aucun track caméra";
    setDiagnostic(`videoWidth=${video.videoWidth} videoHeight=${video.videoHeight} readyState=${video.readyState} paused=${video.paused} currentTime=${round(video.currentTime, 2)} srcObject=${Boolean(video.srcObject)} tracks=${trackInfo}`);
  }, []);

  const markStart = useCallback(() => {
    if (!activeOperation) return;
    const start = getCurrentTime();
    const newEvent = {
      eventId: `${activeOperation.id}-${Date.now()}`,
      operationId: activeOperation.id,
      operationName: activeOperation.name,
      startSec: start,
      endSec: null,
      durationSec: 0,
      finished: false,
      source: sourceMode,
      rulaScore: activeOperation.defaultRula || 4,
      rebaScore: activeOperation.defaultReba || 4,
      manualPostureRisk: 0,
      note: "",
      measuredAt: new Date().toISOString()
    };
    setEvents((prev) => [...prev.filter((item) => item && !(item.operationId === activeOperation.id && !item.finished)), newEvent]);
  }, [activeOperation, getCurrentTime, sourceMode]);

  const markEnd = useCallback(() => {
    if (!activeOperation) return;
    const end = getCurrentTime();
    setEvents((prev) => {
      const safe = prev.filter(Boolean);
      const index = safe.map((item) => item.operationId === activeOperation.id && !item.finished).lastIndexOf(true);
      if (index < 0) return safe;
      const next = [...safe];
      const start = Number(next[index].startSec || 0);
      next[index] = {
        ...next[index],
        endSec: end,
        durationSec: Math.max(0, end - start),
        finished: true,
        measuredAt: new Date().toISOString()
      };
      return next;
    });
  }, [activeOperation, getCurrentTime]);

  const patchEvent = useCallback((operationId, patch) => {
    setEvents((prev) => {
      const safe = prev.filter(Boolean);
      const index = safe.findIndex((item) => item.operationId === operationId);
      if (index >= 0) {
        const next = [...safe];
        next[index] = { ...next[index], ...patch, measuredAt: new Date().toISOString() };
        return next;
      }

      const op = operations.find((candidate) => candidate.id === operationId);
      if (!op) return safe;

      return [
        ...safe,
        {
          eventId: `${op.id}-manual-${Date.now()}`,
          operationId: op.id,
          operationName: op.name,
          startSec: null,
          endSec: null,
          durationSec: 0,
          finished: false,
          source: "manual-scoring",
          rulaScore: op.defaultRula || 4,
          rebaScore: op.defaultReba || 4,
          manualPostureRisk: 0,
          note: "",
          measuredAt: new Date().toISOString(),
          ...patch
        }
      ];
    });
  }, [operations]);

  const exportJson = useCallback(() => downloadBlob("smart_ergonomie_sbm_mesurable.json", JSON.stringify(payload, null, 2), "application/json;charset=utf-8"), [payload]);
  const exportCsv = useCallback(() => downloadBlob("smart_ergonomie_sbm_prescrit_reel.csv", csv(rows), "text/csv;charset=utf-8"), [rows]);
  const exportHtml = useCallback(() => downloadBlob("rapport_smart_ergonomie_sbm.html", htmlReport(payload), "text/html;charset=utf-8"), [payload]);
  const exportWord = useCallback(() => downloadBlob("rapport_smart_ergonomie_sbm.doc", htmlReport(payload), "application/msword;charset=utf-8"), [payload]);
  const exportExcel = useCallback(() => downloadBlob("rapport_smart_ergonomie_sbm.xls", htmlReport(payload), "application/vnd.ms-excel;charset=utf-8"), [payload]);

  const printPdf = useCallback(() => {
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.open();
    win.document.write(htmlReport(payload));
    win.document.close();
    setTimeout(() => {
      win.focus();
      win.print();
    }, 700);
  }, [payload]);

  const stationScores = useMemo(() => Object.entries(STATIONS).map(([name, model]) => {
    const value = Math.round(clamp(model.baseRisk * 0.48 + environmentRisk(field, model) * 0.22 + field.borg * 3 + Math.max(0, 8 - field.microPausesHour) * 2.4));
    return { name, model, value };
  }).sort((a, b) => b.value - a.value), [field]);

  return (
    <section className={compact ? "smartErgo compact" : "smartErgo"}>
      <style>{`
        .smartErgo {
          min-height: 100vh;
          color: ${C.text};
          background: radial-gradient(circle at 8% 5%, rgba(214,255,64,.15), transparent 28%), radial-gradient(circle at 88% 8%, rgba(86,230,255,.10), transparent 28%), linear-gradient(135deg, ${C.bg}, ${C.bg2} 55%, #030504);
          padding: 16px;
          font-family: Inter, Segoe UI, Arial, sans-serif;
        }
        .compact { min-height: auto; border-radius: 28px; }
        .grid { display: grid; grid-template-columns: 360px minmax(0, 1fr) 390px; gap: 14px; align-items: start; }
        .panel { border: 1px solid ${C.line}; background: ${C.panel}; border-radius: 26px; padding: 16px; box-shadow: 0 24px 80px rgba(0,0,0,.34); }
        .sticky { position: sticky; top: 12px; max-height: calc(100vh - 24px); overflow: auto; }
        .eyebrow { color: ${C.accent}; text-transform: uppercase; letter-spacing: 1.4px; font-size: 11px; font-weight: 950; }
        h1 { font-size: clamp(26px, 3vw, 44px); line-height: .98; margin: 10px 0 8px; letter-spacing: -1.5px; }
        h2 { font-size: 17px; margin: 18px 0 10px; }
        .muted { color: ${C.muted}; font-size: 12px; line-height: 1.55; }
        .field { display: grid; gap: 5px; margin-top: 10px; }
        .field span { color: ${C.muted}; text-transform: uppercase; letter-spacing: .6px; font-size: 10px; font-weight: 800; }
        input, select, textarea { width: 100%; border: 1px solid rgba(255,255,255,.14); border-radius: 14px; background: rgba(255,255,255,.065); color: ${C.text}; padding: 10px 11px; font-weight: 800; outline: none; }
        option { background: #07110f; color: ${C.text}; }
        textarea { min-height: 66px; resize: vertical; }
        .inputLine { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; align-items: center; }
        .inputLine b { color: ${C.accent}; font-size: 12px; }
        .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 9px; }
        .row3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 9px; }
        button, .uploadBtn { border: 1px solid rgba(214,255,64,.38); background: rgba(214,255,64,.10); color: ${C.text}; border-radius: 14px; padding: 10px 11px; font-weight: 950; cursor: pointer; text-align: center; }
        button:hover, .uploadBtn:hover { background: rgba(214,255,64,.18); }
        .danger { border-color: rgba(231,76,60,.45); background: rgba(231,76,60,.12); }
        .stationBox { border: 1px solid rgba(214,255,64,.24); border-radius: 22px; background: linear-gradient(135deg, rgba(214,255,64,.12), rgba(86,230,255,.05)); padding: 14px; margin: 12px 0; }
        .tags { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 10px; }
        .tags span, .badge { border: 1px solid rgba(255,255,255,.14); background: rgba(255,255,255,.06); color: ${C.text}; border-radius: 999px; padding: 5px 9px; font-size: 11px; font-weight: 900; }
        .stationCard, .rec { border: 1px solid rgba(255,255,255,.14); border-radius: 18px; background: rgba(255,255,255,.055); padding: 12px; margin-top: 10px; }
        .stationCard { cursor: pointer; }
        .stationCard.active { outline: 2px solid rgba(214,255,64,.55); background: rgba(214,255,64,.09); }
        .bar { height: 8px; border-radius: 999px; overflow: hidden; background: rgba(255,255,255,.10); margin-top: 6px; }
        .bar i { display: block; height: 100%; border-radius: inherit; }
        .videoBox { position: relative; height: 365px; border-radius: 24px; overflow: hidden; border: 1px solid rgba(255,255,255,.16); background: repeating-linear-gradient(90deg, rgba(255,255,255,.035) 0 1px, transparent 1px 34px), #020403; }
        .videoBox video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
        .videoHud { position: absolute; inset: 12px; display: flex; flex-direction: column; justify-content: space-between; pointer-events: none; }
        .hudLine { display: flex; justify-content: space-between; gap: 10px; align-items: center; }
        .hudPill { border: 1px solid rgba(255,255,255,.18); border-radius: 999px; background: rgba(0,0,0,.58); padding: 8px 10px; font-size: 11px; color: ${C.text}; font-weight: 900; backdrop-filter: blur(10px); }
        .kpiGrid { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 10px; margin: 14px 0; }
        .kpi { border: 1px solid rgba(255,255,255,.13); border-radius: 18px; background: rgba(255,255,255,.055); padding: 12px; }
        .kpi span { display: block; color: ${C.muted}; font-size: 10px; text-transform: uppercase; letter-spacing: .7px; margin-bottom: 7px; font-weight: 850; }
        .kpi strong { display: block; font-size: 24px; line-height: 1.05; }
        table { width: 100%; border-collapse: collapse; margin-top: 12px; overflow: hidden; border-radius: 16px; }
        th { color: ${C.muted}; text-transform: uppercase; letter-spacing: .5px; font-size: 10px; border-bottom: 1px solid rgba(255,255,255,.10); text-align: left; padding: 9px; background: rgba(255,255,255,.04); }
        td { border-bottom: 1px solid rgba(255,255,255,.08); padding: 9px; font-size: 12px; vertical-align: top; color: ${C.text}; }
        .evidenceGrid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 9px; margin-top: 10px; }
        .evidence { border: 1px solid rgba(255,255,255,.13); border-radius: 16px; padding: 10px; background: rgba(255,255,255,.045); }
        .evidence span { display: block; color: ${C.muted}; font-size: 10px; text-transform: uppercase; letter-spacing: .6px; }
        .evidence b { display: block; margin-top: 6px; font-size: 18px; }
        .json { max-height: 310px; overflow: auto; border: 1px solid rgba(255,255,255,.12); border-radius: 16px; background: #020403; color: #d8ffe4; padding: 12px; font-size: 11px; line-height: 1.5; white-space: pre-wrap; }
        .bodySvg { width: 100%; min-height: 330px; border: 1px solid rgba(255,255,255,.14); border-radius: 22px; background: rgba(255,255,255,.035); margin-top: 12px; }
        @media (max-width: 1250px) { .grid { grid-template-columns: 1fr; } .sticky { position: static; max-height: none; } }
        @media (max-width: 760px) { .kpiGrid, .row3, .row2, .evidenceGrid { grid-template-columns: 1fr; } .videoBox { height: 260px; } }
      `}</style>

      <div className="grid">
        <aside className="panel sticky">
          <div className="eyebrow">ERGOAI · SMART ERGONOMIE SBM</div>
          <h1>Poste actif mesurable</h1>
          <p className="muted">Version stable : aucune variable `event` n’est lue directement, donc plus de crash sur `rula`.</p>

          <label className="field">
            <span>Poste analysé</span>
            <select value={stationName} onChange={(e) => setStationName(e.target.value)}>
              {Object.keys(STATIONS).map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>

          <div className="stationBox">
            <div className="eyebrow">Modèle spécifique</div>
            <h2>{stationName}</h2>
            <p className="muted">{station.family}</p>
            <p className="muted"><b>Attendu :</b> {station.expected}</p>
            <div className="tags">{station.risks.map((risk) => <span key={risk}>{risk}</span>)}</div>
          </div>

          <h2>Référentiel atelier</h2>
          {stationScores.map((item) => (
            <div key={item.name} className={item.name === stationName ? "stationCard active" : "stationCard"} onClick={() => setStationName(item.name)}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <strong>{item.name} {item.name === stationName ? "· POSTE ACTIF" : "· référence"}</strong>
                <strong style={{ color: item.name === stationName ? riskColor(item.value) : C.muted }}>{item.value}</strong>
              </div>
              <p className="muted">{item.model.family}</p>
              <div className="bar"><i style={{ width: `${item.value}%`, background: item.name === stationName ? riskColor(item.value) : "rgba(159,176,167,.45)" }} /></div>
            </div>
          ))}

          <h2>Terrain</h2>
          <label className="field"><span>Opérateur</span><input value={field.operator} onChange={(e) => updateField("operator", e.target.value)} /></label>
          <label className="field"><span>Produit</span><input value={field.productFamily} onChange={(e) => updateField("productFamily", e.target.value)} /></label>
          <label className="field"><span>Textile</span><input value={field.textileType} onChange={(e) => updateField("textileType", e.target.value)} /></label>

          <div className="row2">
            <NumberField label="Charge" value={field.loadKg} step={0.1} unit="kg" onChange={(v) => updateField("loadKg", v)} />
            <NumberField label="Cadence" value={field.cadenceHour} unit="/h" onChange={(v) => updateField("cadenceHour", v)} />
          </div>
          <div className="row2">
            <NumberField label="Exposition" value={field.exposureHours} step={0.5} unit="h" onChange={(v) => updateField("exposureHours", v)} />
            <NumberField label="Micro-pauses" value={field.microPausesHour} unit="/h" onChange={(v) => updateField("microPausesHour", v)} />
          </div>

          <h2>Ambiances</h2>
          <div className="row3">
            <NumberField label="Lux" value={field.lux} unit="lux" onChange={(v) => updateField("lux", v)} />
            <NumberField label="IRC/CRI" value={field.cri} onChange={(v) => updateField("cri", v)} />
            <NumberField label="UGR" value={field.ugr} onChange={(v) => updateField("ugr", v)} />
          </div>
          <div className="row3">
            <NumberField label="Temp." value={field.temperature} unit="°C" onChange={(v) => updateField("temperature", v)} />
            <NumberField label="Bruit" value={field.noiseDb} unit="dB" onChange={(v) => updateField("noiseDb", v)} />
            <NumberField label="Borg" value={field.borg} unit="/10" min={0} max={10} onChange={(v) => updateField("borg", v)} />
          </div>
          <div className="row2">
            <NumberField label="Stress" value={field.stress} unit="/10" min={0} max={10} onChange={(v) => updateField("stress", v)} />
            <NumberField label="Charge mentale" value={field.cognitiveLoad} unit="/10" min={0} max={10} onChange={(v) => updateField("cognitiveLoad", v)} />
          </div>

          <h2>Exports</h2>
          <div className="row2"><button onClick={exportCsv}>CSV</button><button onClick={exportJson}>JSON</button></div>
          <div className="row2"><button onClick={printPdf}>PDF</button><button onClick={exportWord}>Word</button></div>
          <div className="row2"><button onClick={exportExcel}>Excel</button><button onClick={exportHtml}>HTML</button></div>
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
              <div className="hudLine"><div className="hudPill">{diagnostic}</div></div>
            </div>
          </div>

          <div className="row3">
            <label className="uploadBtn">Upload vidéo<input type="file" accept="video/*" onChange={handleUpload} style={{ display: "none" }} /></label>
            <button onClick={refreshCameras}>Rafraîchir caméras</button>
            <button onClick={startCamera}>Démarrer caméra</button>
          </div>
          <div className="row3">
            <button onClick={analyzeFrame}>Analyser frame</button>
            <button onClick={() => setAutoFrame((v) => !v)}>{autoFrame ? "Stop analyse auto" : "Analyse frame auto"}</button>
            <button onClick={diagnose}>Diagnostic vidéo</button>
          </div>

          <div className="row2">
            <label className="field">
              <span>Caméra</span>
              <select value={selectedCamera} onChange={(e) => setSelectedCamera(e.target.value)}>
                {cameraList.length ? cameraList.map((cam, i) => <option key={cam.deviceId} value={cam.deviceId}>{cam.label || `Caméra ${i + 1}`}</option>) : <option value="">Aucune caméra détectée</option>}
              </select>
            </label>
            <p className="muted" style={{ marginTop: 30 }}>{cameraStatus}</p>
          </div>

          <div className="row2">
            <button className="danger" onClick={stopCamera}>Stop caméra</button>
            <button className="danger" onClick={() => { setEvents([]); setCameraMetrics(null); previousGrayRef.current = null; }}>Reset mesures</button>
          </div>

          <h2>Mesurer une opération</h2>
          <div className="row3">
            <label className="field">
              <span>Opération active</span>
              <select value={activeOperationId} onChange={(e) => setActiveOperationId(e.target.value)}>
                {operations.map((op) => <option key={op.id} value={op.id}>{op.name}</option>)}
              </select>
            </label>
            <button onClick={markStart} style={{ marginTop: 20 }}>Début opération</button>
            <button onClick={markEnd} style={{ marginTop: 20 }}>Fin opération</button>
          </div>

          <div className="kpiGrid">
            <Kpi label="Risque global" value={summary.globalRisk} suffix="/100" color={riskColor(summary.globalRisk)} />
            <Kpi label="Conformité" value={summary.conformity} suffix="%" color={riskColor(100 - summary.conformity)} />
            <Kpi label="Fatigue drift" value={summary.fatigueDrift} suffix="/100" color={riskColor(summary.fatigueDrift)} />
            <Kpi label="Priorité" value={priority(summary.globalRisk)} color={riskColor(summary.globalRisk)} />
            <Kpi label="Posture moyenne" value={summary.avgPosture} suffix="/100" color={riskColor(summary.avgPosture)} />
            <Kpi label="Preuve" value={summary.evidenceScore} suffix="/100" color={summary.evidenceScore >= 60 ? C.green : C.yellow} />
            <Kpi label="Opérations mesurées" value={`${summary.measuredCount}/${summary.totalCount}`} color={C.cyan} />
            <Kpi label="Goulot" value={summary.bottleneck} color={C.accent} />
          </div>

          <h2>Tableau dynamique Prescrit/Réel</h2>
          <table>
            <thead>
              <tr><th>Opération</th><th>Prescrit</th><th>Réel</th><th>Écart</th><th>Posture</th><th>RULA/REBA</th><th>Risque</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><b>{r.operation}</b><div className="muted">Statut : {r.status}</div></td>
                  <td>{fmtSec(r.prescribedSec)}</td>
                  <td>{r.status === "Non mesuré" ? "—" : fmtSec(r.realSec)}</td>
                  <td>{r.status === "Non mesuré" ? "—" : `${signedSec(r.deltaSec)} · ${r.deltaPct}%`}</td>
                  <td><b style={{ color: riskColor(r.postureRisk) }}>{r.postureRisk}/100</b><div className="bar"><i style={{ width: `${r.postureRisk}%`, background: riskColor(r.postureRisk) }} /></div></td>
                  <td>RULA {r.rulaScore}<br />REBA {r.rebaScore}</td>
                  <td><b style={{ color: riskColor(r.predictiveRisk) }}>{r.predictiveRisk}/100</b><div className="muted">{riskLabel(r.predictiveRisk)} · conf. {r.confidence}%</div><div className="bar"><i style={{ width: `${r.predictiveRisk}%`, background: riskColor(r.predictiveRisk) }} /></div></td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>Scoring manuel par opération</h2>
          {operations.map((op) => {
            const evt = latestEvent(events, op.id);
            const row = rows.find((r) => r.id === op.id);
            const currentRula = Number(eventValue(evt, "rulaScore", op.defaultRula || 4));
            const currentReba = Number(eventValue(evt, "rebaScore", op.defaultReba || 4));
            const currentPosture = Number(eventValue(evt, "manualPostureRisk", 0));
            const currentNote = String(eventValue(evt, "note", ""));

            return (
              <div key={op.id} className="rec">
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <strong>{op.name}</strong>
                  <span className="badge" style={{ color: riskColor(row?.predictiveRisk || 0) }}>{row?.predictiveRisk || 0}/100</span>
                </div>
                <div className="row3">
                  <NumberField label="RULA" value={currentRula} min={1} max={7} onChange={(v) => patchEvent(op.id, { rulaScore: clamp(v, 1, 7) })} />
                  <NumberField label="REBA" value={currentReba} min={1} max={15} onChange={(v) => patchEvent(op.id, { rebaScore: clamp(v, 1, 15) })} />
                  <NumberField label="Posture risk" value={currentPosture} min={0} max={100} unit="/100" onChange={(v) => patchEvent(op.id, { manualPostureRisk: clamp(v) })} />
                </div>
                <label className="field">
                  <span>Observation terrain</span>
                  <textarea value={currentNote} onChange={(e) => patchEvent(op.id, { note: e.target.value })} placeholder="Ex : flexion tronc forte, outil éloigné, reprise qualité..." />
                </label>
              </div>
            );
          })}
        </main>

        <aside className="panel sticky">
          <div className="eyebrow">SYSTÈME EXPERT</div>
          <h1>Recommandations</h1>
          {recommendations.map((rec, index) => (
            <div key={`${rec.title}-${index}`} className="rec">
              <span className="badge" style={{ color: rec.priority === "P1" ? C.red : rec.priority === "P2" ? C.orange : C.yellow }}>{rec.priority}</span>
              <strong style={{ display: "block", marginTop: 8 }}>{rec.title}</strong>
              <p className="muted">{rec.detail}</p>
              <p className="muted"><b>Preuve :</b> {rec.proof}</p>
            </div>
          ))}

          <h2>Qualité de preuve</h2>
          <div className="evidenceGrid">
            <Evidence label="Mesuré vidéo" value={`${summary.measuredCount}/${summary.totalCount}`} tone={summary.measuredCount ? "good" : "warn"} />
            <Evidence label="Frame caméra" value={cameraMetrics ? `${cameraMetrics.imageQuality}/100` : "Non"} tone={cameraMetrics ? "good" : "warn"} />
            <Evidence label="Terrain" value={`${field.lux} lux · ${field.noiseDb} dB`} />
            <Evidence label="Ressenti" value={`Borg ${field.borg}/10`} tone={field.borg >= 7 ? "bad" : "neutral"} />
            <Evidence label="Niveau preuve" value={summary.evidenceLevel} tone={summary.evidenceScore >= 60 ? "good" : "warn"} />
            <Evidence label="Score preuve" value={`${summary.evidenceScore}/100`} tone={summary.evidenceScore >= 60 ? "good" : "warn"} />
          </div>

          <h2>Métriques caméra</h2>
          <div className="evidenceGrid">
            <Evidence label="Brightness" value={cameraMetrics?.brightness ?? "—"} />
            <Evidence label="Contraste" value={cameraMetrics?.contrast ?? "—"} />
            <Evidence label="Flou" value={cameraMetrics?.blur ?? "—"} tone={(cameraMetrics?.blur || 0) > 5 ? "bad" : "neutral"} />
            <Evidence label="Motion" value={cameraMetrics?.motion ?? "—"} />
            <Evidence label="Glare" value={cameraMetrics ? `${cameraMetrics.glarePercent}%` : "—"} />
            <Evidence label="Qualité image" value={cameraMetrics ? `${cameraMetrics.imageQuality}/100` : "—"} tone={(cameraMetrics?.imageQuality || 0) >= 60 ? "good" : "warn"} />
          </div>

          <h2>Événements</h2>
          <table>
            <thead><tr><th>Opération</th><th>Début</th><th>Fin</th><th>Durée</th></tr></thead>
            <tbody>
              {events.filter(Boolean).length ? events.filter(Boolean).map((evt) => (
                <tr key={evt.eventId}>
                  <td>{evt.operationName}<div className="muted">{evt.source}</div></td>
                  <td>{evt.startSec == null ? "—" : fmtSec(evt.startSec)}</td>
                  <td>{evt.finished ? fmtSec(evt.endSec) : "en cours"}</td>
                  <td>{evt.finished ? fmtSec(evt.durationSec) : "—"}</td>
                </tr>
              )) : <tr><td colSpan={4} className="muted">Aucun événement. Clique Début puis Fin opération.</td></tr>}
            </tbody>
          </table>

          <h2>JSON dynamique</h2>
          <pre className="json">{JSON.stringify(payload, null, 2)}</pre>
        </aside>
      </div>
    </section>
  );
}

