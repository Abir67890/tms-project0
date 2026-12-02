export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function getRiskColor(score) {
  if (score >= 75) return "#ff3b6b";
  if (score >= 50) return "#ffb020";
  if (score >= 25) return "#d7ff36";
  return "#36f5a2";
}

export function getRiskLabel(score) {
  if (score >= 75) return "Risque élevé";
  if (score >= 50) return "Risque modéré";
  if (score >= 25) return "Risque faible";
  return "Posture acceptable";
}

function normalizeScore(value, max) {
  return Math.round(clamp((value / max) * 100, 0, 100));
}

function scoreTrunk(angle) {
  if (angle <= 10) return 1;
  if (angle <= 20) return 2;
  if (angle <= 60) return 3;
  return 4;
}

function scoreNeck(angle) {
  if (angle <= 10) return 1;
  if (angle <= 20) return 2;
  if (angle <= 35) return 3;
  return 4;
}

function scoreUpperArm(angle) {
  if (angle <= 20) return 1;
  if (angle <= 45) return 2;
  if (angle <= 90) return 3;
  return 4;
}

function scoreWrist(angle) {
  if (angle <= 15) return 1;
  if (angle <= 30) return 2;
  return 3;
}

function radToDeg(rad) {
  return (rad * 180) / Math.PI;
}

function angleBetweenVectors(v1, v2) {
  const dot = v1.x * v2.x + v1.y * v2.y;
  const m1 = Math.hypot(v1.x, v1.y);
  const m2 = Math.hypot(v2.x, v2.y);

  if (!m1 || !m2) return 0;

  return radToDeg(Math.acos(clamp(dot / (m1 * m2), -1, 1)));
}

function midpoint(a, b) {
  return {
    x: ((a?.x || 0) + (b?.x || 0)) / 2,
    y: ((a?.y || 0) + (b?.y || 0)) / 2,
    visibility: Math.min(a?.visibility ?? 0.65, b?.visibility ?? 0.65),
  };
}

function angleAt(a, b, c) {
  if (!a || !b || !c) return 0;

  return angleBetweenVectors(
    { x: a.x - b.x, y: a.y - b.y },
    { x: c.x - b.x, y: c.y - b.y }
  );
}

function visibilityMean(points) {
  const valid = points.filter(Boolean);
  if (!valid.length) return 0;

  return Math.round(
    (valid.reduce((sum, p) => sum + (p.visibility ?? 0.65), 0) / valid.length) * 100
  );
}

export function computeRealPostureMetricsFromLandmarks(landmarks = []) {
  const nose = landmarks[0];

  const leftShoulder = landmarks[11];
  const rightShoulder = landmarks[12];
  const leftElbow = landmarks[13];
  const rightElbow = landmarks[14];
  const leftWrist = landmarks[15];
  const rightWrist = landmarks[16];
  const leftIndex = landmarks[19];
  const rightIndex = landmarks[20];
  const leftHip = landmarks[23];
  const rightHip = landmarks[24];

  const shoulder = midpoint(leftShoulder, rightShoulder);
  const hip = midpoint(leftHip, rightHip);

  const verticalUp = { x: 0, y: -1 };
  const verticalDown = { x: 0, y: 1 };

  const trunkVector = {
    x: shoulder.x - hip.x,
    y: shoulder.y - hip.y,
  };

  const neckVector = {
    x: (nose?.x || shoulder.x) - shoulder.x,
    y: (nose?.y || shoulder.y) - shoulder.y,
  };

  const leftArmVector = {
    x: (leftElbow?.x || leftShoulder?.x || 0) - (leftShoulder?.x || 0),
    y: (leftElbow?.y || leftShoulder?.y || 0) - (leftShoulder?.y || 0),
  };

  const rightArmVector = {
    x: (rightElbow?.x || rightShoulder?.x || 0) - (rightShoulder?.x || 0),
    y: (rightElbow?.y || rightShoulder?.y || 0) - (rightShoulder?.y || 0),
  };

  const backAngle = angleBetweenVectors(trunkVector, verticalUp);
  const neckAngle = angleBetweenVectors(neckVector, verticalUp);
  const armElevation = Math.max(
    angleBetweenVectors(leftArmVector, verticalDown),
    angleBetweenVectors(rightArmVector, verticalDown)
  );

  const leftElbowAngle = angleAt(leftShoulder, leftElbow, leftWrist);
  const rightElbowAngle = angleAt(rightShoulder, rightElbow, rightWrist);
  const elbowAngle = Math.min(leftElbowAngle || 180, rightElbowAngle || 180);

  const leftWristAngle = angleAt(leftElbow, leftWrist, leftIndex);
  const rightWristAngle = angleAt(rightElbow, rightWrist, rightIndex);

  const wristDeviation = Math.max(
    Math.abs(180 - (leftWristAngle || 180)),
    Math.abs(180 - (rightWristAngle || 180))
  );

  const confidence = visibilityMean([
    nose,
    leftShoulder,
    rightShoulder,
    leftElbow,
    rightElbow,
    leftWrist,
    rightWrist,
    leftHip,
    rightHip,
  ]);

  return {
    backAngle: Math.round(backAngle),
    neckAngle: Math.round(neckAngle),
    armElevation: Math.round(armElevation),
    wristDeviation: Math.round(wristDeviation),
    elbowAngle: Math.round(elbowAngle),
    confidence,
    measurementQuality: confidence >= 75 ? "Bonne" : confidence >= 55 ? "Moyenne" : "Faible",
    source: "mediapipe_pose_real",
  };
}

export function computePostureRisk(metrics = {}) {
  const back = clamp(metrics.backAngle || 0, 0, 90);
  const neck = clamp(metrics.neckAngle || 0, 0, 70);
  const arms = clamp(metrics.armElevation || 0, 0, 140);
  const wrist = clamp(metrics.wristDeviation || 0, 0, 70);
  const elbow = clamp(metrics.elbowAngle || 100, 0, 180);

  const trunkScore = scoreTrunk(back);
  const neckScore = scoreNeck(neck);
  const upperArmScore = scoreUpperArm(arms);
  const wristScore = scoreWrist(wrist);
  const lowerArmScore = elbow >= 60 && elbow <= 100 ? 1 : 2;

  const backRisk = normalizeScore(trunkScore, 4);
  const neckRisk = normalizeScore(neckScore, 4);
  const armsRisk = normalizeScore(upperArmScore + lowerArmScore, 6);
  const wristRisk = normalizeScore(wristScore, 3);

  const globalScore = Math.round(
    backRisk * 0.35 +
      neckRisk * 0.25 +
      armsRisk * 0.25 +
      wristRisk * 0.15
  );

  const rulaEstimate = clamp(
    Math.round(
      1 +
        upperArmScore * 0.9 +
        lowerArmScore * 0.45 +
        wristScore * 0.55 +
        neckScore * 0.65 +
        trunkScore * 0.75
    ),
    1,
    7
  );

  const rebaEstimate = clamp(
    Math.round(
      1 +
        trunkScore * 1.5 +
        neckScore * 0.9 +
        upperArmScore * 1.1 +
        lowerArmScore * 0.5 +
        wristScore * 0.8
    ),
    1,
    15
  );

  const actionLevel =
    globalScore >= 75
      ? "Action immédiate"
      : globalScore >= 50
      ? "Correction prioritaire"
      : globalScore >= 25
      ? "Surveillance ergonomique"
      : "Acceptable";

  const corrections = [];

  if (trunkScore >= 3) corrections.push("Réduire la flexion du tronc : rapprocher la tâche et ajuster la hauteur du plan de travail.");
  if (neckScore >= 3) corrections.push("Réduire la flexion cervicale : relever la zone visuelle et limiter le travail tête penchée.");
  if (upperArmScore >= 3) corrections.push("Réduire l’élévation des bras : rapprocher les objets de la zone de confort.");
  if (wristScore >= 2) corrections.push("Maintenir le poignet neutre : limiter déviation/flexion et adapter l’outil.");
  if (!corrections.length) corrections.push("Posture acceptable : continuer la surveillance dynamique.");

  return {
    globalScore,
    label: getRiskLabel(globalScore),
    color: getRiskColor(globalScore),
    actionLevel,
    rulaEstimate,
    rebaEstimate,
    measurement: {
      confidence: metrics.confidence || 0,
      quality: metrics.measurementQuality || "Simulation",
      source: metrics.source || "simulation",
    },
    segments: [
      { name: "Dos", value: backRisk, angle: Math.round(back), score: trunkScore },
      { name: "Cou", value: neckRisk, angle: Math.round(neck), score: neckScore },
      { name: "Bras", value: armsRisk, angle: Math.round(arms), score: upperArmScore },
      { name: "Poignet", value: wristRisk, angle: Math.round(wrist), score: wristScore },
    ],
    corrections,
  };
}

export function generateDemoMetrics(t) {
  return {
    backAngle: 18 + Math.sin(t / 1300) * 22 + Math.sin(t / 4500) * 12,
    neckAngle: 12 + Math.sin(t / 1000) * 15,
    armElevation: 32 + Math.sin(t / 1600) * 38,
    wristDeviation: 10 + Math.sin(t / 900) * 18,
    elbowAngle: 95,
    confidence: 0,
    measurementQuality: "Simulation",
    source: "simulation",
  };
}
