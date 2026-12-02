export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function dist(a, b) {
  if (!a || !b) return 0;
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function velocity(current, previous, dt) {
  if (!current || !previous || !dt) return 0;
  return dist(current, previous) / dt;
}

function avg(values) {
  const valid = values.filter((v) => Number.isFinite(v));
  return valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : 0;
}

export function computeAeroBiomechanics(landmarks, previousLandmarks, dtSeconds = 0.033) {
  if (!landmarks?.length) {
    return {
      active: false,
      flowScore: 0,
      turbulence: 0,
      drag: 0,
      liftBalance: 0,
      mechanicalPressure: 0,
      movementEfficiency: 0,
      warning: "Aucune posture détectée",
      vectors: [],
      joints: [],
    };
  }

  const ids = {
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

  const tracked = [
    "leftWrist",
    "rightWrist",
    "leftElbow",
    "rightElbow",
    "leftShoulder",
    "rightShoulder",
    "leftHip",
    "rightHip",
    "leftKnee",
    "rightKnee",
    "leftAnkle",
    "rightAnkle",
  ];

  const speeds = tracked.map((name) => {
    const id = ids[name];
    return velocity(landmarks[id], previousLandmarks?.[id], dtSeconds);
  });

  const meanSpeed = avg(speeds);
  const speedVariance = avg(speeds.map((v) => Math.abs(v - meanSpeed)));

  const wristSpeed = avg([
    velocity(landmarks[ids.leftWrist], previousLandmarks?.[ids.leftWrist], dtSeconds),
    velocity(landmarks[ids.rightWrist], previousLandmarks?.[ids.rightWrist], dtSeconds),
  ]);

  const elbowSpeed = avg([
    velocity(landmarks[ids.leftElbow], previousLandmarks?.[ids.leftElbow], dtSeconds),
    velocity(landmarks[ids.rightElbow], previousLandmarks?.[ids.rightElbow], dtSeconds),
  ]);

  const shoulderSpeed = avg([
    velocity(landmarks[ids.leftShoulder], previousLandmarks?.[ids.leftShoulder], dtSeconds),
    velocity(landmarks[ids.rightShoulder], previousLandmarks?.[ids.rightShoulder], dtSeconds),
  ]);

  const leftShoulder = landmarks[ids.leftShoulder];
  const rightShoulder = landmarks[ids.rightShoulder];
  const leftHip = landmarks[ids.leftHip];
  const rightHip = landmarks[ids.rightHip];

  const shoulderTilt = leftShoulder && rightShoulder ? Math.abs(leftShoulder.y - rightShoulder.y) : 0;
  const hipTilt = leftHip && rightHip ? Math.abs(leftHip.y - rightHip.y) : 0;
  const trunkInstability = Math.abs(shoulderTilt - hipTilt);

  // Analogie physique :
  // turbulence = vitesse irrégulière + instabilité du tronc
  const turbulence = clamp(Math.round((speedVariance * 180 + trunkInstability * 240) * 100), 0, 100);

  // drag = résistance mécanique estimée : vitesse élevée + bras éloignés + instabilité
  const armSpread =
    dist(landmarks[ids.leftWrist], landmarks[ids.rightWrist]) /
    Math.max(dist(leftShoulder, rightShoulder), 0.08);

  const drag = clamp(Math.round((meanSpeed * 90 + armSpread * 18 + trunkInstability * 160)), 0, 100);

  // liftBalance = capacité à compenser poids / charge posturale
  const liftBalance = clamp(Math.round(100 - (drag * 0.45 + turbulence * 0.35)), 0, 100);

  // pression mécanique sur zones TMS
  const mechanicalPressure = clamp(
    Math.round(
      wristSpeed * 42 +
        elbowSpeed * 32 +
        shoulderSpeed * 38 +
        trunkInstability * 180
    ),
    0,
    100
  );

  const movementEfficiency = clamp(
    Math.round(100 - turbulence * 0.45 - drag * 0.35 - mechanicalPressure * 0.20),
    0,
    100
  );

  const flowScore = clamp(
    Math.round(movementEfficiency * 0.45 + liftBalance * 0.30 + (100 - turbulence) * 0.25),
    0,
    100
  );

  const warning =
    turbulence >= 75
      ? "Turbulence gestuelle élevée : mouvement brusque / instable"
      : mechanicalPressure >= 75
      ? "Pression mécanique élevée sur articulations"
      : drag >= 75
      ? "Résistance corporelle élevée : geste coûteux"
      : flowScore < 45
      ? "Flux moteur inefficace"
      : "Flux moteur acceptable";

  const vectors = [
    { name: "Poignet gauche", from: landmarks[ids.leftElbow], to: landmarks[ids.leftWrist], intensity: wristSpeed },
    { name: "Poignet droit", from: landmarks[ids.rightElbow], to: landmarks[ids.rightWrist], intensity: wristSpeed },
    { name: "Épaule gauche", from: landmarks[ids.leftHip], to: landmarks[ids.leftShoulder], intensity: shoulderSpeed },
    { name: "Épaule droite", from: landmarks[ids.rightHip], to: landmarks[ids.rightShoulder], intensity: shoulderSpeed },
  ].filter((v) => v.from && v.to);

  const joints = [
    { name: "Épaules", value: clamp(Math.round(shoulderSpeed * 80 + shoulderTilt * 160), 0, 100) },
    { name: "Coudes", value: clamp(Math.round(elbowSpeed * 80), 0, 100) },
    { name: "Poignets", value: clamp(Math.round(wristSpeed * 90), 0, 100) },
    { name: "Tronc", value: clamp(Math.round(trunkInstability * 220), 0, 100) },
  ];

  return {
    active: true,
    flowScore,
    turbulence,
    drag,
    liftBalance,
    mechanicalPressure,
    movementEfficiency,
    warning,
    vectors,
    joints,
  };
}

export function aeroColor(value) {
  if (value >= 75) return "#ff3b6b";
  if (value >= 50) return "#ffb020";
  if (value >= 25) return "#d7ff36";
  return "#36f5a2";
}
