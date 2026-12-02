import * as THREE from "three";

export const SOPHIA_BONE_NAMES = {
  hip: "rp_sophia_animated_003_idling_hip",
  spine1: "rp_sophia_animated_003_idling_spine_01",
  spine2: "rp_sophia_animated_003_idling_spine_02",
  spine3: "rp_sophia_animated_003_idling_spine_03",
  neck: "rp_sophia_animated_003_idling_neck",
  head: "rp_sophia_animated_003_idling_head",

  shoulderL: "rp_sophia_animated_003_idling_shoulder_l",
  upperArmL: "rp_sophia_animated_003_idling_upperarm_l",
  lowerArmL: "rp_sophia_animated_003_idling_lowerarm_l",
  handL: "rp_sophia_animated_003_idling_hand_l",

  shoulderR: "rp_sophia_animated_003_idling_shoulder_r",
  upperArmR: "rp_sophia_animated_003_idling_upperarm_r",
  lowerArmR: "rp_sophia_animated_003_idling_lowerarm_r",
  handR: "rp_sophia_animated_003_idling_hand_r",

  upperLegL: "rp_sophia_animated_003_idling_upperleg_l",
  lowerLegL: "rp_sophia_animated_003_idling_lowerleg_l",
  footL: "rp_sophia_animated_003_idling_foot_l",

  upperLegR: "rp_sophia_animated_003_idling_upperleg_r",
  lowerLegR: "rp_sophia_animated_003_idling_lowerleg_r",
  footR: "rp_sophia_animated_003_idling_foot_r",
};

export function buildSophiaBoneMap(scene) {
  const all = {};
  const map = {};
  const missing = [];

  scene.traverse((obj) => {
    if (obj?.isBone && obj.name) {
      all[obj.name] = obj;
    }
  });

  Object.entries(SOPHIA_BONE_NAMES).forEach(([key, name]) => {
    if (all[name]) map[key] = all[name];
    else missing.push({ key, name });
  });

  window.__SOPHIA_ALL_BONES__ = Object.keys(all);
  window.__SOPHIA_BONE_MAP__ = map;
  window.__SOPHIA_MISSING_BONES__ = missing;

  console.group("Sophia bone map");
  console.log("all bones:", Object.keys(all).length);
  console.log("mapped:", Object.keys(map));
  console.warn("missing:", missing);
  console.groupEnd();

  return map;
}

function lm(points, index) {
  return points?.[index] || null;
}

function mid(a, b) {
  if (!a || !b) return null;
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    z: ((a.z || 0) + (b.z || 0)) / 2,
    visibility: Math.min(a.visibility ?? 0.65, b.visibility ?? 0.65),
  };
}

function angle(a, b) {
  if (!a || !b) return 0;
  return Math.atan2(b.y - a.y, b.x - a.x);
}

function distance(a, b) {
  if (!a || !b) return 999;
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function computeFullBodyMotionFromLandmarks(points) {
  const nose = lm(points, 0);

  const ls = lm(points, 11);
  const rs = lm(points, 12);
  const le = lm(points, 13);
  const re = lm(points, 14);
  const lw = lm(points, 15);
  const rw = lm(points, 16);

  const lh = lm(points, 23);
  const rh = lm(points, 24);
  const lk = lm(points, 25);
  const rk = lm(points, 26);
  const la = lm(points, 27);
  const ra = lm(points, 28);

  const shoulder = mid(ls, rs);
  const hip = mid(lh, rh);
  const shoulderWidth = Math.max(distance(ls, rs), 0.12);

  const visible = [nose, ls, rs, le, re, lw, rw, lh, rh, lk, rk, la, ra].filter(Boolean);
  const confidence = visible.length
    ? Math.round((visible.reduce((s, p) => s + (p.visibility ?? 0.65), 0) / visible.length) * 100)
    : 0;

  const shoulderTilt = ls && rs ? (ls.y - rs.y) * Math.PI : 0;
  const hipTilt = lh && rh ? (lh.y - rh.y) * Math.PI : 0;

  return {
    detected: confidence >= 35,
    confidence,

    bodyX: shoulder ? (0.5 - shoulder.x) * 2 : 0,
    bodyY: shoulder ? (0.5 - shoulder.y) * 2 : 0,
    bodyYaw: shoulder && hip ? (shoulder.x - hip.x) * Math.PI : 0,
    shoulderTilt,
    trunkTilt: shoulderTilt - hipTilt,

    headTilt: nose && shoulder ? (nose.x - shoulder.x) * Math.PI * 1.4 : 0,
    headFlex: nose && shoulder ? (nose.y - shoulder.y - 0.18) * Math.PI : 0,

    leftUpper: angle(ls, le),
    rightUpper: angle(rs, re),
    leftLower: angle(le, lw),
    rightLower: angle(re, rw),

    leftUpperLeg: angle(lh, lk),
    rightUpperLeg: angle(rh, rk),
    leftLowerLeg: angle(lk, la),
    rightLowerLeg: angle(rk, ra),

    leftHandToHead: nose && lw ? distance(nose, lw) / shoulderWidth : 999,
    rightHandToHead: nose && rw ? distance(nose, rw) / shoulderWidth : 999,
  };
}

function driveBone(bone, target, alpha = 0.22, axis = "z", limit = 1.35) {
  if (!bone) return;

  const safe = Number.isFinite(target) ? target : 0;
  const value = THREE.MathUtils.clamp(safe, -limit, limit);

  bone.rotation[axis] = THREE.MathUtils.lerp(bone.rotation[axis], value, alpha);
}

export function applySophiaFullBodyRetarget(bones, motion, intensity = 0.85) {
  if (!bones || !motion?.detected) return;

  const s = THREE.MathUtils.clamp(intensity, 0, 1);

  driveBone(bones.spine1, -motion.trunkTilt * 0.35 * s, 0.20, "z");
  driveBone(bones.spine2, -motion.trunkTilt * 0.30 * s, 0.20, "z");
  driveBone(bones.spine3, -motion.shoulderTilt * 0.35 * s, 0.20, "z");

  driveBone(bones.neck, -motion.headTilt * 0.45 * s, 0.22, "z");
  driveBone(bones.head, -motion.headTilt * 0.60 * s, 0.22, "z");
  driveBone(bones.head, motion.headFlex * 0.45 * s, 0.18, "x");

  const lArm = (motion.leftUpper + Math.PI / 2) * s;
  const rArm = (motion.rightUpper - Math.PI / 2) * s;
  const lFore = (motion.leftLower + Math.PI / 2) * s;
  const rFore = (motion.rightLower - Math.PI / 2) * s;

  // Important: on utilise X et Z pour rendre le mouvement visible quel que soit l’axe local du rig.
  driveBone(bones.upperArmL, lArm * 0.75, 0.30, "z");
  driveBone(bones.upperArmL, -lArm * 0.35, 0.24, "x");

  driveBone(bones.upperArmR, rArm * 0.75, 0.30, "z");
  driveBone(bones.upperArmR, rArm * 0.35, 0.24, "x");

  driveBone(bones.lowerArmL, lFore * 0.70, 0.30, "z");
  driveBone(bones.lowerArmL, -lFore * 0.35, 0.24, "x");

  driveBone(bones.lowerArmR, rFore * 0.70, 0.30, "z");
  driveBone(bones.lowerArmR, rFore * 0.35, 0.24, "x");

  driveBone(bones.handL, lFore * 0.22, 0.18, "z");
  driveBone(bones.handR, rFore * 0.22, 0.18, "z");

  if (motion.leftHandToHead < 0.95) {
    driveBone(bones.upperArmL, 1.05 * s, 0.35, "z");
    driveBone(bones.lowerArmL, 1.15 * s, 0.35, "z");
  }

  if (motion.rightHandToHead < 0.95) {
    driveBone(bones.upperArmR, -1.05 * s, 0.35, "z");
    driveBone(bones.lowerArmR, -1.15 * s, 0.35, "z");
  }

  driveBone(bones.upperLegL, (motion.leftUpperLeg - Math.PI / 2) * 0.35 * s, 0.18, "z");
  driveBone(bones.upperLegR, (motion.rightUpperLeg - Math.PI / 2) * 0.35 * s, 0.18, "z");
  driveBone(bones.lowerLegL, (motion.leftLowerLeg - Math.PI / 2) * 0.25 * s, 0.18, "z");
  driveBone(bones.lowerLegR, (motion.rightLowerLeg - Math.PI / 2) * 0.25 * s, 0.18, "z");

  window.__ERGOAI_LAST_RETARGET__ = {
    detected: motion.detected,
    confidence: motion.confidence,
    bones: Object.keys(bones || {}),
    leftHandToHead: motion.leftHandToHead,
    rightHandToHead: motion.rightHandToHead,
  };
}

export function applySophiaForcedMotion(bones, t) {
  if (!bones) return;

  const wave = Math.sin(t * 2.2);
  const slow = Math.sin(t * 1.2);

  driveBone(bones.upperArmL, 0.95 + wave * 0.45, 0.35, "z");
  driveBone(bones.lowerArmL, 0.90 + wave * 0.40, 0.35, "z");
  driveBone(bones.upperArmR, -0.95 - wave * 0.45, 0.35, "z");
  driveBone(bones.lowerArmR, -0.90 - wave * 0.40, 0.35, "z");

  driveBone(bones.upperArmL, -0.45 + wave * 0.20, 0.25, "x");
  driveBone(bones.upperArmR, 0.45 - wave * 0.20, 0.25, "x");

  driveBone(bones.head, slow * 0.25, 0.25, "z");
  driveBone(bones.spine2, slow * 0.20, 0.25, "z");

  window.__SOPHIA_FORCE_TEST__ = {
    active: true,
    bones: Object.keys(bones || {}),
    hasLeftArm: Boolean(bones.upperArmL),
    hasRightArm: Boolean(bones.upperArmR),
    hasHead: Boolean(bones.head),
  };
}
