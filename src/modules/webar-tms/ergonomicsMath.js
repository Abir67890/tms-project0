export const POSE = {
  nose: 0,
  leftEye: 2,
  rightEye: 5,
  leftEar: 7,
  rightEar: 8,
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
  leftHeel: 29,
  rightHeel: 30,
  leftFoot: 31,
  rightFoot: 32
};

export function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(value) || 0));
}

export function safeNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function pointVisible(point, minVisibility = 0.5) {
  if (!point) return false;
  if (point.visibility == null) return true;
  return point.visibility >= minVisibility;
}

export function midpoint(a, b) {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    z: ((a.z || 0) + (b.z || 0)) / 2,
    visibility: Math.min(a.visibility ?? 1, b.visibility ?? 1)
  };
}

export function calculateDistance(a, b) {
  if (!a || !b) return 0;
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function calculateAngle(a, b, c) {
  if (!a || !b || !c) return null;

  const abx = a.x - b.x;
  const aby = a.y - b.y;
  const cbx = c.x - b.x;
  const cby = c.y - b.y;

  const dot = abx * cbx + aby * cby;
  const magA = Math.hypot(abx, aby);
  const magC = Math.hypot(cbx, cby);

  if (!magA || !magC) return null;

  const cos = clamp(dot / (magA * magC), -1, 1);
  return Math.acos(cos) * 180 / Math.PI;
}

export function calculateVectorAngleFromVertical(a, b) {
  if (!a || !b) return null;

  const dx = b.x - a.x;
  const dy = b.y - a.y;

  return Math.abs(Math.atan2(dx, dy) * 180 / Math.PI);
}

export function calculateLineSlope(a, b) {
  if (!a || !b) return null;
  return Math.abs(Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI);
}

export function scoreByThresholds(value, thresholds) {
  const v = Math.abs(safeNumber(value));

  if (v >= thresholds.critical) return 100;
  if (v >= thresholds.high) return 75;
  if (v >= thresholds.moderate) return 45;
  return clamp((v / thresholds.moderate) * 25, 0, 25);
}

export function scoreNeck(angle) {
  return scoreByThresholds(angle, {
    moderate: 10,
    high: 20,
    critical: 45
  });
}

export function scoreTrunk(angle) {
  return scoreByThresholds(angle, {
    moderate: 20,
    high: 45,
    critical: 60
  });
}

export function scoreShoulder(angle) {
  return scoreByThresholds(angle, {
    moderate: 30,
    high: 60,
    critical: 90
  });
}

export function scoreElbow(angle) {
  if (angle == null) return 20;
  if (angle >= 60 && angle <= 100) return 10;
  if (angle >= 45 && angle < 60) return 35;
  if (angle > 100 && angle <= 130) return 40;
  if (angle < 45 || angle > 150) return 75;
  return 55;
}

export function scoreKnee(angle) {
  if (angle == null) return 15;
  const flexion = Math.abs(180 - angle);
  if (flexion >= 70) return 90;
  if (flexion >= 45) return 70;
  if (flexion >= 20) return 40;
  return 10;
}

export function scoreStaticDuration(seconds) {
  const s = safeNumber(seconds);
  if (s >= 60) return 100;
  if (s >= 30) return 75;
  if (s >= 10) return 45;
  return clamp(s * 3, 0, 30);
}

export function scoreConfidence(meanConfidence) {
  const c = clamp(meanConfidence, 0, 1);
  if (c >= 0.85) return 0;
  if (c >= 0.7) return 8;
  if (c >= 0.55) return 16;
  return 28;
}

export function getMetricRiskLevel(score) {
  if (score >= 81) return "critical";
  if (score >= 61) return "high";
  if (score >= 41) return "significant";
  if (score >= 21) return "moderate";
  return "low";
}

export function computeCompositeRisk(scores) {
  const weighted =
    (scores.neck || 0) * 0.16 +
    (scores.trunk || 0) * 0.20 +
    (scores.leftShoulder || 0) * 0.11 +
    (scores.rightShoulder || 0) * 0.11 +
    (scores.leftElbow || 0) * 0.07 +
    (scores.rightElbow || 0) * 0.07 +
    (scores.lowerLimb || 0) * 0.08 +
    (scores.asymmetry || 0) * 0.07 +
    (scores.staticPosture || 0) * 0.07 +
    (scores.repetition || 0) * 0.04 +
    (scores.fatigueDrift || 0) * 0.02 +
    (scores.confidencePenalty || 0);

  return clamp(Math.round(weighted), 0, 100);
}

export function createErgoEvent({
  id,
  timestamp,
  segment,
  metric,
  value,
  threshold,
  riskLevel,
  duration,
  confidence,
  recommendation
}) {
  return {
    id,
    timestamp,
    segment,
    metric,
    value,
    threshold,
    riskLevel,
    duration,
    confidence,
    recommendation
  };
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export function computePoseMetrics(landmarks, minVisibility = 0.5) {
  if (!landmarks || !landmarks.length) return null;

  const L = landmarks;

  const required = [
    POSE.nose,
    POSE.leftShoulder,
    POSE.rightShoulder,
    POSE.leftHip,
    POSE.rightHip
  ];

  if (!required.every((idx) => pointVisible(L[idx], minVisibility))) {
    return null;
  }

  const nose = L[POSE.nose];
  const leftShoulder = L[POSE.leftShoulder];
  const rightShoulder = L[POSE.rightShoulder];
  const leftElbow = L[POSE.leftElbow];
  const rightElbow = L[POSE.rightElbow];
  const leftWrist = L[POSE.leftWrist];
  const rightWrist = L[POSE.rightWrist];
  const leftHip = L[POSE.leftHip];
  const rightHip = L[POSE.rightHip];
  const leftKnee = L[POSE.leftKnee];
  const rightKnee = L[POSE.rightKnee];
  const leftAnkle = L[POSE.leftAnkle];
  const rightAnkle = L[POSE.rightAnkle];

  const shoulderMid = midpoint(leftShoulder, rightShoulder);
  const hipMid = midpoint(leftHip, rightHip);

  const trunkFlexion = calculateVectorAngleFromVertical(shoulderMid, hipMid) ?? 0;
  const neckFlexion = calculateVectorAngleFromVertical(nose, shoulderMid) ?? 0;

  const leftShoulderElevation = pointVisible(leftElbow, minVisibility)
    ? calculateVectorAngleFromVertical(leftShoulder, leftElbow)
    : 0;

  const rightShoulderElevation = pointVisible(rightElbow, minVisibility)
    ? calculateVectorAngleFromVertical(rightShoulder, rightElbow)
    : 0;

  const leftElbowAngle =
    pointVisible(leftElbow, minVisibility) && pointVisible(leftWrist, minVisibility)
      ? calculateAngle(leftShoulder, leftElbow, leftWrist)
      : null;

  const rightElbowAngle =
    pointVisible(rightElbow, minVisibility) && pointVisible(rightWrist, minVisibility)
      ? calculateAngle(rightShoulder, rightElbow, rightWrist)
      : null;

  const leftKneeAngle =
    pointVisible(leftKnee, minVisibility) && pointVisible(leftAnkle, minVisibility)
      ? calculateAngle(leftHip, leftKnee, leftAnkle)
      : null;

  const rightKneeAngle =
    pointVisible(rightKnee, minVisibility) && pointVisible(rightAnkle, minVisibility)
      ? calculateAngle(rightHip, rightKnee, rightAnkle)
      : null;

  const shoulderSlope = calculateLineSlope(leftShoulder, rightShoulder) ?? 0;
  const hipSlope = calculateLineSlope(leftHip, rightHip) ?? 0;
  const asymmetry = Math.max(shoulderSlope, hipSlope);

  const reachLeft = pointVisible(leftWrist, minVisibility)
    ? calculateDistance(leftShoulder, leftWrist)
    : 0;

  const reachRight = pointVisible(rightWrist, minVisibility)
    ? calculateDistance(rightShoulder, rightWrist)
    : 0;

  const visiblePoints = L.filter((p) => pointVisible(p, minVisibility));
  const confidenceMean =
    visiblePoints.reduce((acc, p) => acc + (p.visibility ?? 1), 0) /
    Math.max(1, visiblePoints.length);

  return {
    neckFlexion,
    trunkFlexion,
    leftShoulderElevation,
    rightShoulderElevation,
    leftElbowAngle,
    rightElbowAngle,
    leftKneeAngle,
    rightKneeAngle,
    shoulderSlope,
    hipSlope,
    asymmetry,
    reachLeft,
    reachRight,
    confidenceMean
  };
}

export function computeSegmentScores(metrics, dynamic = {}) {
  const neck = scoreNeck(metrics.neckFlexion);
  const trunk = scoreTrunk(metrics.trunkFlexion);
  const leftShoulder = scoreShoulder(metrics.leftShoulderElevation);
  const rightShoulder = scoreShoulder(metrics.rightShoulderElevation);
  const leftElbow = scoreElbow(metrics.leftElbowAngle);
  const rightElbow = scoreElbow(metrics.rightElbowAngle);

  const lowerLimb = Math.max(
    scoreKnee(metrics.leftKneeAngle),
    scoreKnee(metrics.rightKneeAngle)
  );

  const asymmetry = scoreByThresholds(metrics.asymmetry, {
    moderate: 8,
    high: 16,
    critical: 25
  });

  const staticPosture = scoreStaticDuration(dynamic.maxStaticDuration || 0);
  const repetition = clamp((dynamic.repetitionPerMinute || 0) * 4, 0, 100);
  const fatigueDrift = clamp(dynamic.fatigueDrift || 0, 0, 100);
  const confidencePenalty = scoreConfidence(metrics.confidenceMean);

  return {
    neck,
    trunk,
    leftShoulder,
    rightShoulder,
    leftElbow,
    rightElbow,
    lowerLimb,
    asymmetry,
    staticPosture,
    repetition,
    fatigueDrift,
    confidencePenalty
  };
}

export function recommendationFor(segment, metricValue) {
  if (segment === "Tronc") {
    return "Réduire la flexion, rapprocher la matière, ajuster la hauteur de table, introduire micro-pauses.";
  }
  if (segment === "Cou") {
    return "Relever la zone visuelle, améliorer l’éclairage, rapprocher la pièce, éviter la tête projetée.";
  }
  if (segment === "Épaule droite" || segment === "Épaule gauche") {
    return "Réduire l’élévation du bras, réorganiser les outils dans la zone de confort, alterner les tâches.";
  }
  if (segment === "Coude/poignet") {
    return "Rechercher une posture poignet neutre, adapter la prise outil, réduire les gestes fins prolongés.";
  }
  if (segment === "Membres inférieurs") {
    return "Prévoir tapis anti-fatigue, alternance assis-debout, espace jambes et micro-mobilité.";
  }
  return "Observer le poste, comparer prescrit/réel et adapter la situation de travail.";
}