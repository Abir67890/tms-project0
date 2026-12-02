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
import {
  computePostureRisk,
  computeRealPostureMetricsFromLandmarks,
  generateDemoMetrics,
  getRiskColor} from "./PoseRiskEngine";import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useGLTF, Html } from "@react-three/drei";
import {
  buildSophiaBoneMap,
  computeFullBodyMotionFromLandmarks,
  applySophiaFullBodyRetarget} from "./SophiaRetargeting";

import {
  computeAeroBiomechanics,
  aeroColor} from "./AeroBiomechanicsEngine";

const C = {
  bg: "#070A12",
  panel: "rgba(12, 18, 32, 0.78)",
  border: "rgba(215, 255, 54, 0.18)",
  text: "#EAFBFF",
  muted: "rgba(234, 251, 255, 0.68)",
  green: "#36f5a2",
  lime: "#d7ff36",
  cyan: "#55d7ff",
  red: "#ff3b6b",
  amber: "#ffb020"};

const DEFAULT_CALIBRATION = {
  scale: 0.055,
  x: 0,
  y: -0.75,
  z: 0,
  rx: 0,
  ry: Math.PI,
  rz: 0,
  cameraZ: 18,
  cameraY: 1.25,
  targetY: 0.7};

function loadCalibration() {
  if (typeof window === "undefined") return DEFAULT_CALIBRATION;
  try {
    const saved = localStorage.getItem("ergoai_sophia_calibration_v2");
    return saved ? { ...DEFAULT_CALIBRATION, ...JSON.parse(saved) } : DEFAULT_CALIBRATION;
  } catch {
    return DEFAULT_CALIBRATION;
  }
}

function saveCalibration(value) {
  if (typeof window === "undefined") return;
  localStorage.setItem("ergoai_sophia_calibration_v2", JSON.stringify(value));
}


function CameraSourcePanel({
  availableCameras,
  selectedCameraId,
  setSelectedCameraId,
  cameraMode,
  setCameraMode,
  manualStreamUrl,
  setManualStreamUrl,
  refreshCameras,
  cameraReady,
}) {
  const panelStyle = {
    position: "absolute",
    top: 18,
    left: 18,
    zIndex: 16,
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "10px 12px",
    borderRadius: 18,
    background: "rgba(0,0,0,0.58)",
    border: "1px solid rgba(85,215,255,0.32)",
    backdropFilter: "blur(14px)",
    color: "#EAFBFF",
    maxWidth: "calc(100% - 36px)",
    flexWrap: "wrap",
  };

  const inputStyle = {
    height: 34,
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.16)",
    background: "rgba(255,255,255,0.08)",
    color: "#EAFBFF",
    padding: "0 10px",
    fontWeight: 700,
    outline: "none",
  };

  const buttonStyle = {
    height: 34,
    borderRadius: 12,
    border: "1px solid rgba(215,255,54,0.35)",
    background: "rgba(215,255,54,0.12)",
    color: "#d7ff36",
    padding: "0 10px",
    fontWeight: 900,
    cursor: "pointer",
  };

  return (
    <div style={panelStyle}>
      <strong style={{ color: "#55d7ff", fontSize: 12, whiteSpace: "nowrap" }}>
        Source caméra
      </strong>

      <select
        value={cameraMode}
        onChange={(e) => setCameraMode(e.target.value)}
        style={inputStyle}
        title="Type de source vidéo"
      >
        <option value="device">Webcam système</option>
        <option value="manual-url">URL vidéo/IP</option>
      </select>

      {cameraMode === "device" ? (
        <select
          value={selectedCameraId || ""}
          onChange={(e) => setSelectedCameraId(e.target.value)}
          style={{ ...inputStyle, minWidth: 220 }}
          title="Caméra détectée par Windows/Chrome"
        >
          <option value="">Auto / caméra par défaut</option>
          {availableCameras.map((cam, index) => (
            <option key={cam.deviceId || index} value={cam.deviceId}>
              {cam.label || `Camera ${index + 1}`}
            </option>
          ))}
        </select>
      ) : (
        <input
          value={manualStreamUrl}
          onChange={(e) => setManualStreamUrl(e.target.value)}
          placeholder="http://IP:PORT/video"
          style={{ ...inputStyle, minWidth: 240 }}
          title="URL IP compatible navigateur"
        />
      )}

      <button type="button" onClick={refreshCameras} style={buttonStyle}>
        Refresh
      </button>

      <span
        style={{
          padding: "7px 10px",
          borderRadius: 999,
          background: cameraReady ? "rgba(54,245,162,0.14)" : "rgba(255,176,32,0.14)",
          border: cameraReady
            ? "1px solid rgba(54,245,162,0.45)"
            : "1px solid rgba(255,176,32,0.45)",
          color: cameraReady ? "#36f5a2" : "#ffb020",
          fontSize: 12,
          fontWeight: 900,
        }}
      >
        {cameraReady ? "active" : "attente"}
      </span>
    </div>
  );
}


function MetricCard({ label, value, unit, tone }) {
  return (
    <div
      style={{
        padding: 16,
        borderRadius: 22,
        background: "linear-gradient(145deg, rgba(255,255,255,0.09), rgba(255,255,255,0.025))",
        border: "1px solid rgba(255,255,255,0.12)"}}
    >
      <div style={{ color: C.muted, fontSize: 12 }}>{label}</div>
      <div style={{ marginTop: 8, display: "flex", alignItems: "baseline", gap: 6, color: tone || C.text }}>
        <strong style={{ fontSize: 30 }}>{value}</strong>
        <span style={{ fontSize: 13, color: C.muted }}>{unit}</span>
      </div>
    </div>
  );
}

function SegmentBar({ item }) {
  const color = getRiskColor(item.value);

  return (
    <div style={{ display: "grid", gap: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
        <span>{item.name}</span>
        <span style={{ color }}>{item.value}/100 · {item.angle}°</span>
      </div>

      <div style={{ height: 10, borderRadius: 999, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
        <div
          style={{
            width: `${item.value}%`,
            height: "100%",
            borderRadius: 999,
            background: `linear-gradient(90deg, ${color}, rgba(255,255,255,0.75))`}}
        />
      </div>
    </div>
  );
}

function SophiaModel({ risk, calibration, poseMotion, fullBodyMotion, mirrorEnabled, mirrorIntensity, testSophiaMotion }) {
  const group = useRef(null);
  const centered = useRef(null);
  const bonesRef = useRef({});
  const { scene } = useGLTF("/models/avatar_ergonomie.glb");

  useEffect(() => {
    scene.traverse((obj) => {
      if (obj.isMesh) {
        obj.frustumCulled = false;
        obj.castShadow = false;
        obj.receiveShadow = false;
      }
    });

    bonesRef.current = buildSophiaBoneMap(scene);

    const box = new THREE.Box3().setFromObject(scene);
    const center = new THREE.Vector3();
    box.getCenter(center);

    if (centered.current) {
      centered.current.position.set(-center.x, -center.y, -center.z);
    }
  }, [scene]);

  useFrame((state) => {
    if (!group.current) return;

    const followX = poseMotion?.detected ? poseMotion.x * 1.35 : 0;
    const followY = poseMotion?.detected ? poseMotion.y * 0.55 : 0;
    const yaw = poseMotion?.detected ? poseMotion.bodyYaw * 0.45 : 0;
    const tilt = poseMotion?.detected ? poseMotion.shoulderTilt * 0.6 : 0;

    group.current.position.x = THREE.MathUtils.lerp(group.current.position.x, calibration.x + followX, 0.10);
    group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, calibration.y + followY, 0.10);
    group.current.position.z = calibration.z;

    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, calibration.rx, 0.10);
    group.current.rotation.y = THREE.MathUtils.lerp(
      group.current.rotation.y,
      calibration.ry + yaw + Math.sin(state.clock.elapsedTime * 0.35) * 0.01,
      0.10
    );
    group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, calibration.rz - tilt, 0.10);

    if (testSophiaMotion) {
      const t = state.clock.elapsedTime;
      const bones = bonesRef.current || {};

      if (bones.upperArmL) bones.upperArmL.rotation.z = Math.sin(t * 2.2) * 0.9;
      if (bones.lowerArmL) bones.lowerArmL.rotation.z = Math.sin(t * 2.2) * 0.9 + 0.8;
      if (bones.handL) bones.handL.rotation.z = Math.sin(t * 2.2) * 0.35;

      if (bones.upperArmR) bones.upperArmR.rotation.z = -Math.sin(t * 2.2) * 0.9;
      if (bones.lowerArmR) bones.lowerArmR.rotation.z = -Math.sin(t * 2.2) * 0.9 - 0.8;
      if (bones.handR) bones.handR.rotation.z = -Math.sin(t * 2.2) * 0.35;

      if (bones.head) bones.head.rotation.z = Math.sin(t * 1.5) * 0.25;
      if (bones.spine2) bones.spine2.rotation.z = Math.sin(t * 1.2) * 0.18;

      window.__SOPHIA_FORCE_TEST__ = {
        active: true,
        bones: Object.keys(bones),
        hasLeftArm: Boolean(bones.upperArmL),
        hasRightArm: Boolean(bones.upperArmR),
        hasHead: Boolean(bones.head)};
    }

    if (mirrorEnabled && fullBodyMotion?.detected) {
      applySophiaFullBodyRetarget(bonesRef.current, fullBodyMotion, mirrorIntensity);

      window.__ERGOAI_MIRROR_DEBUG__ = {
        detected: fullBodyMotion.detected,
        confidence: fullBodyMotion.confidence,
        mirrorEnabled,
        mirrorIntensity,
        bones: Object.keys(bonesRef.current || {})};
    }
  });

  return (
    <group
      ref={group}
      scale={calibration.scale}
      position={[calibration.x, calibration.y, calibration.z]}
      rotation={[calibration.rx, calibration.ry, calibration.rz]}
    >
      <group ref={centered}>
        <primitive object={scene} />
      </group>

      <Html position={[0, 4.8, 0]} center>
        <div
          style={{
            padding: "8px 12px",
            borderRadius: 999,
            background: "rgba(0,0,0,0.62)",
            color: risk.color,
            border: `1px solid ${risk.color}`,
            fontWeight: 900,
            whiteSpace: "nowrap"}}
        >
          Sophia 3D · {risk.globalScore}/100
        </div>
      </Html>
    </group>
  );
}

function Sophia3DScene({ risk,
  calibration,
  poseMotion,
  fullBodyMotion,
  mirrorEnabled,
  mirrorIntensity, testSophiaMotion}) {
  return (
    <Canvas
      dpr={[0.35, 0.65]}
      camera={{ position: [0, calibration.cameraY, calibration.cameraZ], fov: 26 }}
      gl={{
        antialias: false,
        alpha: true,
        powerPreference: "low-power",
        preserveDrawingBuffer: false,
        failIfMajorPerformanceCaveat: false}}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex: 3,
        background: "transparent"}}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.setPixelRatio(0.65);
      }}
    >
      <ambientLight intensity={1.7} />
      <directionalLight position={[2, 4, 5]} intensity={1.2} />
      <pointLight position={[-2, 2, 4]} intensity={0.6} color={risk.color} />

      <Suspense
        fallback={
          <Html center>
            <div style={{ padding: 14, borderRadius: 18, background: "rgba(0,0,0,0.68)", color: "#EAFBFF" }}>
              Chargement Sophia 3D...
            </div>
          </Html>
        }
      >
        <SophiaModel
          risk={risk}
          calibration={calibration}
          poseMotion={poseMotion}
          fullBodyMotion={fullBodyMotion}
          mirrorEnabled={mirrorEnabled}
          mirrorIntensity={mirrorIntensity} testSophiaMotion={testSophiaMotion}
        />
      </Suspense>

      <OrbitControls
        enablePan={false}
        enableZoom={true}
        enableDamping={false}
        minDistance={8}
        maxDistance={30}
        target={[0, calibration.targetY, 0]}
      />
    </Canvas>
  );
}

function CalibrationPanel({ calibration, setCalibration }) {
  const update = (patch) => {
    setCalibration((prev) => {
      const next = { ...prev, ...patch };
      saveCalibration(next);
      return next;
    });
  };

  const btn = {
    padding: "8px 10px",
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.14)",
    background: "rgba(0,0,0,0.42)",
    color: "#EAFBFF",
    cursor: "pointer",
    fontWeight: 800,
    fontSize: 12};

  return (
    <div
      style={{
        position: "absolute",
        top: 122,
        left: 18,
        zIndex: 11,
        width: 330,
        padding: 14,
        borderRadius: 22,
        background: "rgba(0,0,0,0.58)",
        border: "1px solid rgba(215,255,54,0.25)",
        backdropFilter: "blur(14px)",
        color: "#EAFBFF"}}
    >
      <div style={{ color: "#d7ff36", fontSize: 12, fontWeight: 900, marginBottom: 10 }}>
        Calibration Sophia 3D
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
        <button style={btn} onClick={() => update({ scale: Math.max(0.005, calibration.scale - 0.01) })}>Réduire</button>
        <button style={btn} onClick={() => update({ scale: calibration.scale + 0.01 })}>Agrandir</button>
        <button style={btn} onClick={() => update({ y: calibration.y + 0.12 })}>Monter</button>
        <button style={btn} onClick={() => update({ y: calibration.y - 0.12 })}>Descendre</button>
        <button style={btn} onClick={() => update({ x: calibration.x - 0.12 })}>Gauche</button>
        <button style={btn} onClick={() => update({ x: calibration.x + 0.12 })}>Droite</button>
        <button style={btn} onClick={() => update({ ry: calibration.ry + Math.PI })}>Face / Dos</button>
        <button style={btn} onClick={() => update({ rx: calibration.rx + Math.PI / 2 })}>Rotation X</button>
        <button style={btn} onClick={() => update({ rz: calibration.rz + Math.PI / 2 })}>Rotation Z</button>

        <button
          style={{ ...btn, gridColumn: "span 3", color: "#d7ff36" }}
          onClick={() =>
            update({
              scale: 0.035,
              x: 0,
              y: -0.35,
              z: 0,
              rx: 0,
              ry: Math.PI,
              rz: 0,
              cameraZ: 22,
              cameraY: 1.25,
              targetY: 0.7})
          }
        >
          Preset final
        </button>
      </div>

      <div style={{ marginTop: 10, color: "rgba(234,251,255,0.7)", fontSize: 11, lineHeight: 1.5 }}>
        scale={calibration.scale.toFixed(4)} · x={calibration.x.toFixed(2)} · y={calibration.y.toFixed(2)}
      </div>
    </div>
  );
}

function ScientificEvaluationPanel({ risk }) {
  const itemStyle = {
    padding: 14,
    borderRadius: 18,
    background: "rgba(0,0,0,0.22)",
    border: "1px solid rgba(255,255,255,0.10)"};

  return (
    <div
      style={{
        padding: 22,
        borderRadius: 30,
        background: "linear-gradient(145deg, rgba(85,215,255,0.08), rgba(215,255,54,0.055))",
        border: `1px solid ${C.border}`}}
    >
      <div style={{ color: C.lime, fontSize: 12, fontWeight: 900 }}>
        Évaluation scientifique
      </div>

      <h2 style={{ margin: "6px 0 14px", fontSize: 24 }}>
        Scoring posture réel
      </h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
        <div style={itemStyle}>
          <div style={{ color: C.muted, fontSize: 12 }}>Score TMS</div>
          <strong style={{ color: risk.color, fontSize: 26 }}>{risk.globalScore}/100</strong>
        </div>

        <div style={itemStyle}>
          <div style={{ color: C.muted, fontSize: 12 }}>RULA estimée</div>
          <strong style={{ color: risk.color, fontSize: 26 }}>{risk.rulaEstimate || "-"}/7</strong>
        </div>

        <div style={itemStyle}>
          <div style={{ color: C.muted, fontSize: 12 }}>REBA estimée</div>
          <strong style={{ color: risk.color, fontSize: 26 }}>{risk.rebaEstimate || "-"}/15</strong>
        </div>
      </div>

      <div style={{ marginTop: 12, display: "grid", gap: 8, color: C.muted, fontSize: 13, lineHeight: 1.55 }}>
        <div>Action : <strong style={{ color: risk.color }}>{risk.actionLevel || risk.label}</strong></div>
        <div>Qualité mesure : <strong style={{ color: C.text }}>{risk.measurement?.quality || "En attente"}</strong></div>
        <div>Confiance IA : <strong style={{ color: C.text }}>{risk.measurement?.confidence || 0}%</strong></div>
      </div>
    </div>
  );
}


function AeroBiomechanicsPanel({ aeroBioFlow }) {
  const gauge = (label, value) => {
    const color = aeroColor(value);

    return (
      <div
        style={{
          padding: 14,
          borderRadius: 18,
          background: "rgba(0,0,0,0.22)",
          border: `1px solid ${color}55`}}
      >
        <div style={{ color: C.muted, fontSize: 12 }}>{label}</div>
        <strong style={{ color, fontSize: 26 }}>{value}/100</strong>
        <div
          style={{
            marginTop: 8,
            height: 8,
            borderRadius: 999,
            background: "rgba(255,255,255,0.09)",
            overflow: "hidden"}}
        >
          <div
            style={{
              width: `${value}%`,
              height: "100%",
              borderRadius: 999,
              background: color}}
          />
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        padding: 22,
        borderRadius: 30,
        background:
          "radial-gradient(circle at 15% 20%, rgba(85,215,255,0.16), transparent 35%), linear-gradient(145deg, rgba(255,255,255,0.07), rgba(255,255,255,0.025))",
        border: `1px solid ${C.border}`}}
    >
      <div style={{ color: C.cyan, fontSize: 12, fontWeight: 900 }}>
        AERO-BIOMECHANICS · FLUX MOTEUR
      </div>

      <h2 style={{ margin: "6px 0 14px", fontSize: 24 }}>
        Sophia BioFlow Physics
      </h2>

      <div
        style={{
          padding: 14,
          borderRadius: 20,
          background: "rgba(0,0,0,0.24)",
          border: `1px solid ${aeroColor(aeroBioFlow.turbulence)}66`,
          color: aeroColor(aeroBioFlow.turbulence),
          fontWeight: 900,
          lineHeight: 1.5,
          marginBottom: 14}}
      >
        {aeroBioFlow.warning}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 10 }}>
        {gauge("Flow efficiency", aeroBioFlow.flowScore)}
        {gauge("Turbulence gestuelle", aeroBioFlow.turbulence)}
        {gauge("Drag / résistance", aeroBioFlow.drag)}
        {gauge("Pression mécanique", aeroBioFlow.mechanicalPressure)}
        {gauge("Lift balance", aeroBioFlow.liftBalance)}
        {gauge("Movement efficiency", aeroBioFlow.movementEfficiency)}
      </div>

      <div style={{ marginTop: 14, display: "grid", gap: 8 }}>
        {(aeroBioFlow.joints || []).map((j) => (
          <div
            key={j.name}
            style={{
              display: "flex",
              justifyContent: "space-between",
              color: C.muted,
              fontSize: 13}}
          >
            <span>{j.name}</span>
            <strong style={{ color: aeroColor(j.value) }}>{j.value}/100</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function BodyRiskSchema({ risk }) {
  const zones = [
    { id: "Cou", score: risk.segments?.[1]?.value || 0 },
    { id: "Dos", score: risk.segments?.[0]?.value || 0 },
    { id: "Bras", score: risk.segments?.[2]?.value || 0 },
    { id: "Poignet", score: risk.segments?.[3]?.value || 0 },
  ];

  return (
    <div
      style={{
        padding: 20,
        borderRadius: 26,
        background: "linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))",
        border: `1px solid ${C.border}`}}
    >
      <div style={{ color: C.lime, fontSize: 12, marginBottom: 12 }}>Analyse posture</div>

      <div style={{ display: "grid", gap: 12 }}>
        {zones.map((z) => (
          <div key={z.id} style={{ display: "flex", justifyContent: "space-between" }}>
            <span>{z.id}</span>
            <span style={{ color: getRiskColor(z.score), fontWeight: 900 }}>{z.score}/100</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function WebARPostureCoach() {
  const alarmAudioRef = useRef(null);
  const videoRef = useRef(null);
  const rafRef = useRef(null);
  const lastPoseAtRef = useRef(0);
  const previousLandmarksRef = useRef(null);
  const previousPoseTimeRef = useRef(performance.now());
  const [poseDetectorStatus, setPoseDetectorStatus] = useState("Initialisation IA posture...");

  const [alarmEnabled, setAlarmEnabled] = useState(false);
  const [lastAlarmAt, setLastAlarmAt] = useState(0);

  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState("");

  const [availableCameras, setAvailableCameras] = useState([]);
  const [selectedCameraId, setSelectedCameraId] = useState("");
  const [cameraMode, setCameraMode] = useState("device");
  const [manualStreamUrl, setManualStreamUrl] = useState("");

  const [calibration, setCalibration] = useState(DEFAULT_CALIBRATION);
  const [showCalibration, setShowCalibration] = useState(false);

  const [poseMotion, setPoseMotion] = useState({
    detected: false,
    x: 0,
    y: 0,
    shoulderTilt: 0,
    bodyYaw: 0,
    confidence: 0});

  const [fullBodyMotion, setFullBodyMotion] = useState({
    detected: false,
    confidence: 0});

  const [aeroBioFlow, setAeroBioFlow] = useState({
    active: false,
    flowScore: 0,
    turbulence: 0,
    drag: 0,
    liftBalance: 0,
    mechanicalPressure: 0,
    movementEfficiency: 0,
    warning: "En attente de détection",
    vectors: [],
    joints: []});

  const [mirrorEnabled, setMirrorEnabled] = useState(true);
  const [mirrorIntensity, setMirrorIntensity] = useState(0.75);
  const [testSophiaMotion, setTestSophiaMotion] = useState(false);
const [metrics, setMetrics] = useState({
    backAngle: 20,
    neckAngle: 15,
    armElevation: 35,
    wristDeviation: 12,
    elbowAngle: 95,
    confidence: 0,
    measurementQuality: "Simulation",
    source: "simulation"});

  useEffect(() => {
    setCalibration(loadCalibration());
  }, []);

  const risk = useMemo(() => computePostureRisk(metrics), [metrics]);

  useEffect(() => {
    refreshCameras();
  }, []);



  function playAlarmSound() {
    try {
      const audio = alarmAudioRef.current;
      if (!audio) return;

      audio.pause();
      audio.currentTime = 0;
      audio.volume = 0.95;

      audio.play().catch((error) => {
        console.warn("Alarm blocked by browser:", error);
      });
    } catch (error) {
      console.warn("Alarm unavailable:", error);
    }
  }

  async function unlockAlarmSound() {
    try {
      const audio = alarmAudioRef.current;
      if (!audio) return;

      audio.volume = 0.05;
      await safeVideoPlay(audio);
      audio.pause();
      audio.currentTime = 0;
      audio.volume = 0.95;
    } catch (error) {
      console.warn("Audio unlock failed:", error);
    }
  }

  useEffect(() => {
    if (!alarmEnabled) return;

    const now = Date.now();
    const cooldownMs = 4500;

    if (now - lastAlarmAt < cooldownMs) return;

    if (risk.globalScore >= 75 || aeroBioFlow.turbulence >= 80 || aeroBioFlow.mechanicalPressure >= 85) {
      playAlarmSound();
      setLastAlarmAt(now);
    }
  }, [risk.globalScore, alarmEnabled, lastAlarmAt]);


  async function refreshCameras() {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) {
        setCameraError("enumerateDevices non supporté par ce navigateur.");
        return;
      }

      const devices = await navigator.mediaDevices.enumerateDevices();
      const cams = devices
        .filter((device) => device.kind === "videoinput")
        .map((device, index) => ({
          deviceId: device.deviceId,
          label: device.label || `Camera ${index + 1}`,
          groupId: device.groupId,
        }));

      setAvailableCameras(cams);
    } catch (error) {
      console.warn("Camera list unavailable:", error);
      setCameraError("Impossible de lister les caméras.");
    }
  }


  useEffect(() => {
    let stream = null;
    let cancelled = false;

    async function startCamera() {
      try {
        setCameraReady(false);
        setCameraError("");

        const video = videoRef.current;
        if (!video) return;

        // Stop previous stream
        if (video.srcObject) {
          try {
            video.srcObject.getTracks().forEach((track) => track.stop());
          } catch {}
          video.srcObject = null;
        }

        video.removeAttribute("src");
        // video.load(); // disabled: prevents play() interrupted by new load request

        // Mode URL/IP: works only if the URL is playable by <video>.
        // For DroidCam, prefer the Windows virtual camera driver because MJPEG/IP may not be accepted by video tag.
        if (cameraMode === "manual-url" && manualStreamUrl.trim()) {
          video.crossOrigin = "anonymous";
          video.src = manualStreamUrl.trim();

          video.onloadedmetadata = async () => {
            if (cancelled) return;
            try {
              await safeVideoPlay(video);
              setCameraReady(true);
            } catch (error) {
              console.warn("Manual stream play failed:", error);
              setCameraError("Flux IP non lisible par le navigateur. Utilise DroidCam comme webcam système.");
            }
          };

          return;
        }

        if (!navigator.mediaDevices?.getUserMedia) {
          setCameraError("getUserMedia non supporté par ce navigateur.");
          return;
        }

        const videoConstraints = selectedCameraId
          ? {
              deviceId: { exact: selectedCameraId },
              width: { ideal: 1280 },
              height: { ideal: 720 },
              frameRate: { ideal: 30 },
            }
          : {
              facingMode: "user",
              width: { ideal: 1280 },
              height: { ideal: 720 },
              frameRate: { ideal: 30 },
            };

        stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        video.srcObject = stream;

        video.onloadedmetadata = async () => {
          if (cancelled) return;

          try {
            await safeVideoPlay(video);
            setCameraReady(true);
            refreshCameras();
          } catch (error) {
            console.warn("Camera play failed:", error);
            setCameraError("La caméra est détectée mais la lecture vidéo a échoué.");
          }
        };
      } catch (error) {
        console.warn("Camera start failed:", error);
        setCameraReady(false);

        const msg = String(error?.message || error);

        if (msg.includes("Requested device not found") || msg.includes("not found")) {
          setCameraError("Caméra introuvable. Clique Refresh ou choisis une autre source.");
        } else if (msg.includes("Permission") || msg.includes("denied")) {
          setCameraError("Permission caméra refusée. Autorise la caméra dans Chrome.");
        } else if (msg.includes("Could not start video source")) {
          setCameraError("La caméra est utilisée par une autre application. Ferme DroidCam/Iriun/Zoom puis réessaie.");
        } else {
          setCameraError("Impossible de démarrer la caméra sélectionnée.");
        }
      }
    }

    startCamera();

    return () => {
      cancelled = true;

      try {
        if (stream) {
          stream.getTracks().forEach((track) => track.stop());
        }

        const video = videoRef.current;
        if (video) {
          if (video.srcObject) {
            video.srcObject.getTracks().forEach((track) => track.stop());
          }
          video.srcObject = null;
          video.removeAttribute("src");
          // video.load(); // disabled: prevents play() interrupted by new load request
        }
      } catch {}
    };
  }, [selectedCameraId, cameraMode, manualStreamUrl]);



  useEffect(() => {
    let poseLandmarker = null;
    let rafId = null;
    let cancelled = false;
    let detectCount = 0;

    async function waitForVideoReady(video, timeoutMs = 9000) {
      const start = performance.now();

      while (!cancelled && performance.now() - start < timeoutMs) {
        if (
          video &&
          video.readyState >= 2 &&
          video.videoWidth > 0 &&
          video.videoHeight > 0
        ) {
          return true;
        }

        await new Promise((resolve) => setTimeout(resolve, 120));
      }

      return false;
    }

    async function initPoseTracking() {
      try {
        setPoseDetectorStatus("Chargement MediaPipe Pose...");

        const video = videoRef.current;

        const videoReady = await waitForVideoReady(video);

        if (!videoReady) {
          setPoseDetectorStatus("Vidéo non prête pour MediaPipe.");
          window.__ERGOAI_POSE_DEBUG__ = {
            detected: false,
            reason: "Video not ready",
            readyState: videoRef.current?.readyState,
            videoWidth: videoRef.current?.videoWidth,
            videoHeight: videoRef.current?.videoHeight,
            time: new Date().toLocaleTimeString(),
          };
          return;
        }

        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
        );

        poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task",
            delegate: "CPU",
          },
          runningMode: "VIDEO",
          numPoses: 1,
          minPoseDetectionConfidence: 0.25,
          minPosePresenceConfidence: 0.25,
          minTrackingConfidence: 0.25,
        });

        setPoseDetectorStatus("MediaPipe prêt · cherche posture humaine");

        function detectLoop() {
          if (cancelled) return;

          const video = videoRef.current;

          try {
            if (
              poseLandmarker &&
              video &&
              video.readyState >= 2 &&
              video.videoWidth > 0 &&
              video.videoHeight > 0
            ) {
              detectCount += 1;

              const result = poseLandmarker.detectForVideo(video, performance.now());
              const landmarks = result?.landmarks?.[0];

              if (landmarks?.length === 33) {
                lastPoseAtRef.current = Date.now();

                const confidence = Math.round(
                  (landmarks.reduce((sum, p) => sum + (p.visibility ?? 0.65), 0) /
                    landmarks.length) *
                    100
                );

                const realMetrics = computeRealPostureMetricsFromLandmarks(landmarks);
                setMetrics(realMetrics);

                const fullMotion = computeFullBodyMotionFromLandmarks(landmarks);
                setFullBodyMotion(fullMotion);

                const nowPose = performance.now();
                const dtSeconds = Math.max(
                  (nowPose - previousPoseTimeRef.current) / 1000,
                  0.016
                );

                if (typeof computeAeroBiomechanics === "function") {
                  const aeroFlow = computeAeroBiomechanics(
                    landmarks,
                    previousLandmarksRef.current,
                    dtSeconds
                  );

                  setAeroBioFlow(aeroFlow);
                }

                previousLandmarksRef.current = landmarks.map((p) => ({ ...p }));
                previousPoseTimeRef.current = nowPose;

                const leftShoulder = landmarks[11];
                const rightShoulder = landmarks[12];
                const leftHip = landmarks[23];
                const rightHip = landmarks[24];

                const midShoulderX = (leftShoulder.x + rightShoulder.x) / 2;
                const midShoulderY = (leftShoulder.y + rightShoulder.y) / 2;
                const midHipX = (leftHip.x + rightHip.x) / 2;

                const shoulderTilt = (leftShoulder.y - rightShoulder.y) * Math.PI;
                const bodyYaw = (midShoulderX - midHipX) * Math.PI;

                setPoseMotion({
                  detected: true,
                  x: (0.5 - midShoulderX) * 2,
                  y: (0.5 - midShoulderY) * 2,
                  shoulderTilt,
                  bodyYaw,
                  confidence,
                });

                setPoseDetectorStatus(`Pose détectée · ${confidence}%`);

                window.__ERGOAI_POSE_DEBUG__ = {
                  detected: true,
                  landmarksCount: landmarks.length,
                  confidence,
                  detectCount,
                  videoWidth: video.videoWidth,
                  videoHeight: video.videoHeight,
                  status: "OK",
                  time: new Date().toLocaleTimeString(),
                };
              } else {
                setPoseMotion((prev) => ({ ...prev, detected: false }));
                setFullBodyMotion((prev) => ({ ...prev, detected: false }));

                setPoseDetectorStatus("Aucune posture humaine détectée");

                window.__ERGOAI_POSE_DEBUG__ = {
                  detected: false,
                  reason: "No landmarks",
                  detectCount,
                  videoWidth: video.videoWidth,
                  videoHeight: video.videoHeight,
                  readyState: video.readyState,
                  time: new Date().toLocaleTimeString(),
                };
              }
            }
          } catch (error) {
            setPoseDetectorStatus("Erreur détection posture");
            window.__ERGOAI_POSE_DEBUG__ = {
              detected: false,
              error: String(error?.message || error),
              time: new Date().toLocaleTimeString(),
            };
          }

          rafId = requestAnimationFrame(detectLoop);
        }

        detectLoop();
      } catch (error) {
        console.warn("MediaPipe Pose tracking unavailable:", error);

        setPoseDetectorStatus("MediaPipe indisponible");

        window.__ERGOAI_POSE_DEBUG__ = {
          detected: false,
          error: String(error?.message || error),
          time: new Date().toLocaleTimeString(),
        };

        setPoseMotion((prev) => ({ ...prev, detected: false }));
        setFullBodyMotion((prev) => ({ ...prev, detected: false }));
      }
    }

    initPoseTracking();

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (poseLandmarker) poseLandmarker.close();
    };
  }, [cameraReady, selectedCameraId, cameraMode, manualStreamUrl]);

  useEffect(() => {
    function loop(t) {
      if (Date.now() - lastPoseAtRef.current > 1800) {
        setMetrics(generateDemoMetrics(t));
      }

      rafRef.current = requestAnimationFrame(loop);
    }

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <>
      <audio ref={alarmAudioRef} src="/sounds/alarm-tms.mp3" preload="auto" />

      <main
        style={{
          minHeight: "100vh",
          background:
            "radial-gradient(circle at 20% 0%, rgba(215,255,54,0.12), transparent 34%), radial-gradient(circle at 88% 12%, rgba(85,215,255,0.16), transparent 32%), #070A12",
          color: C.text,
          fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
          padding: 24}}
      >
        <section style={{ maxWidth: 1440, margin: "0 auto", display: "grid", gap: 20 }}>
          <header
            style={{
              padding: 22,
              borderRadius: 30,
              background: "linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.025))",
              border: `1px solid ${C.border}`}}
          >
            <div style={{ color: C.lime, fontSize: 12, letterSpacing: 1.4 }}>
              ERGOAI_TMS · SOPHIA 3D · CAMERA LIVE · FULL BODY MIRRORING
            </div>

            <h1 style={{ margin: "10px 0 8px", fontSize: "clamp(32px, 5vw, 68px)", lineHeight: 0.95, letterSpacing: -2 }}>
              AR Ergonomic Posture Coach
            </h1>

            <p style={{ maxWidth: 900, margin: 0, color: C.muted, fontSize: 16, lineHeight: 1.7 }}>
              Sophia 3D suit le corps détecté par la caméra : tête, tronc, bras, mains, jambes et pieds.
            </p>
          </header>

          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.45fr) minmax(340px, 0.8fr)", gap: 20 }}>
            <section
              style={{
                position: "relative",
                minHeight: 640,
                borderRadius: 34,
                overflow: "hidden",
                border: `1px solid ${C.border}`,
                background: "#05070D"}}
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  opacity: cameraReady ? 1 : 0.35,
                  transform: "scaleX(-1)",
                  zIndex: 1}}
              />


              <CameraSourcePanel
                availableCameras={availableCameras}
                selectedCameraId={selectedCameraId}
                setSelectedCameraId={setSelectedCameraId}
                cameraMode={cameraMode}
                setCameraMode={setCameraMode}
                manualStreamUrl={manualStreamUrl}
                setManualStreamUrl={setManualStreamUrl}
                refreshCameras={refreshCameras}
                cameraReady={cameraReady}
              />

              <Sophia3DScene
                risk={risk}
                calibration={calibration}
                poseMotion={poseMotion}
                fullBodyMotion={fullBodyMotion}
                mirrorEnabled={mirrorEnabled}
                mirrorIntensity={mirrorIntensity} testSophiaMotion={testSophiaMotion}
              />

              <button
                type="button"
                onClick={() => setShowCalibration((v) => !v)}
                style={{
                  position: "absolute",
                  top: 74,
                  left: 18,
                  zIndex: 12,
                  padding: "10px 14px",
                  borderRadius: 999,
                  border: "1px solid rgba(215,255,54,0.42)",
                  background: showCalibration ? "rgba(215,255,54,0.18)" : "rgba(0,0,0,0.58)",
                  color: "#d7ff36",
                  fontWeight: 900,
                  fontSize: 13,
                  cursor: "pointer",
                  backdropFilter: "blur(14px)"}}
              >
                {showCalibration ? "Fermer calibration" : "Calibration Sophia 3D"}
              </button>

              {showCalibration ? (
                <CalibrationPanel calibration={calibration} setCalibration={setCalibration} />
              ) : null}

              <button
                type="button"
                onClick={() => setTestSophiaMotion((v) => !v)}
                style={{
                  position: "absolute",
                  top: 74,
                  left: 345,
                  zIndex: 12,
                  padding: "10px 14px",
                  borderRadius: 999,
                  border: testSophiaMotion
                    ? "1px solid rgba(85,215,255,0.85)"
                    : "1px solid rgba(255,255,255,0.18)",
                  background: testSophiaMotion
                    ? "rgba(85,215,255,0.18)"
                    : "rgba(0,0,0,0.58)",
                  color: testSophiaMotion ? "#55d7ff" : "rgba(234,251,255,0.75)",
                  fontWeight: 900,
                  fontSize: 13,
                  cursor: "pointer",
                  backdropFilter: "blur(14px)"}}
              >
                {testSophiaMotion ? "Test Sophia ON" : "Test Sophia"}
              </button>

              <button
                type="button"
                onClick={() => setMirrorEnabled((v) => !v)}
                style={{
                  position: "absolute",
                  top: 74,
                  left: 210,
                  zIndex: 12,
                  padding: "10px 14px",
                  borderRadius: 999,
                  border: mirrorEnabled
                    ? "1px solid rgba(54,245,162,0.75)"
                    : "1px solid rgba(255,255,255,0.18)",
                  background: mirrorEnabled ? "rgba(54,245,162,0.16)" : "rgba(0,0,0,0.58)",
                  color: mirrorEnabled ? "#36f5a2" : "rgba(234,251,255,0.75)",
                  fontWeight: 900,
                  fontSize: 13,
                  cursor: "pointer",
                  backdropFilter: "blur(14px)"}}
              >
                {mirrorEnabled ? "Miroir ON" : "Miroir OFF"}
              </button>

              <div
                style={{
                  position: "absolute",
                  top: 122,
                  left: 210,
                  zIndex: 12,
                  width: 230,
                  padding: 12,
                  borderRadius: 18,
                  background: "rgba(0,0,0,0.58)",
                  border: "1px solid rgba(54,245,162,0.28)",
                  color: "#EAFBFF",
                  backdropFilter: "blur(14px)"}}
              >
                <div style={{ fontSize: 11, color: "#36f5a2", fontWeight: 900 }}>
                  Full body mirroring
                </div>
                <div style={{ fontSize: 11, opacity: 0.8, marginTop: 4 }}>
                  {fullBodyMotion.detected
                    ? `Pose détectée · ${fullBodyMotion.confidence}%`
                    : "Pose en attente"}
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={mirrorIntensity}
                  onChange={(e) => setMirrorIntensity(Number(e.target.value))}
                  style={{ width: "100%", marginTop: 8 }}
                />
              </div>

              <div style={{ position: "absolute", top: 18, right: 18, display: "flex", gap: 10, zIndex: 12 }}>
                <div
                  style={{
                    padding: "10px 14px",
                    borderRadius: 999,
                    background: "rgba(0,0,0,0.46)",
                    border: "1px solid rgba(255,255,255,0.14)",
                    color: cameraReady ? C.green : C.amber,
                    fontWeight: 700,
                    fontSize: 13}}
                >
                  {cameraReady ? "Camera active" : "Camera en attente"}
                </div>

                <div
                  style={{
                    padding: "10px 14px",
                    borderRadius: 999,
                    background: "rgba(0,0,0,0.46)",
                    border: `1px solid ${risk.color}`,
                    color: risk.color,
                    fontWeight: 800,
                    fontSize: 13}}
                >
                  Sophia 3D · {risk.label}
                </div>
              </div>

              <div
                style={{
                  position: "absolute",
                  left: 18,
                  right: 18,
                  bottom: 18,
                  display: "grid",
                  gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                  gap: 12,
                  zIndex: 12}}
              >
                <MetricCard label="Score TMS" value={risk.globalScore} unit="/100" tone={risk.color} />
                <MetricCard label="Dos" value={Math.round(metrics.backAngle)} unit="degrés" tone={getRiskColor(risk.segments?.[0]?.value || 0)} />
                <MetricCard label="Cou" value={Math.round(metrics.neckAngle)} unit="degrés" tone={getRiskColor(risk.segments?.[1]?.value || 0)} />
                <MetricCard label="Bras" value={Math.round(metrics.armElevation)} unit="degrés" tone={getRiskColor(risk.segments?.[2]?.value || 0)} />
              </div>

              {cameraError ? (
                <div
                  style={{
                    position: "absolute",
                    top: 170,
                    left: 18,
                    right: 18,
                    padding: 14,
                    borderRadius: 18,
                    background: "rgba(255,59,107,0.13)",
                    border: "1px solid rgba(255,59,107,0.38)",
                    color: "#ffdce5",
                    zIndex: 13}}
                >
                  {cameraError}
                </div>
              ) : null}
            </section>

            <aside style={{ display: "grid", gap: 20 }}>
              <div style={{ padding: 22, borderRadius: 30, background: C.panel, border: `1px solid ${C.border}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 14 }}>
                  <div>
                    <div style={{ color: C.lime, fontSize: 12 }}>Score TMS</div>
                    <h2 style={{ margin: "6px 0 0", fontSize: 26 }}>Analyse posture</h2>
                  </div>

                  <div
                    style={{
                      width: 82,
                      height: 82,
                      borderRadius: "50%",
                      display: "grid",
                      placeItems: "center",
                      background: `conic-gradient(${risk.color} ${risk.globalScore}%, rgba(255,255,255,0.08) 0)`}}
                  >
                    <div style={{ width: 62, height: 62, borderRadius: "50%", background: "#080C15", display: "grid", placeItems: "center", fontWeight: 900, color: risk.color }}>
                      {risk.globalScore}
                    </div>
                  </div>
                </div>

                {risk.globalScore >= 75 ? (
                  <div
                    style={{
                      marginTop: 18,
                      padding: 14,
                      borderRadius: 18,
                      background: "rgba(255,59,107,0.16)",
                      border: "1px solid rgba(255,59,107,0.45)",
                      color: "#ff7d9a",
                      fontWeight: 900,
                      lineHeight: 1.45}}
                  >
                    ALARME TMS ÉLEVÉE : correction immédiate recommandée.
                  </div>
                ) : null}

                <div style={{ marginTop: 22, display: "grid", gap: 16 }}>
                  {risk.segments?.map((item) => (
                    <SegmentBar key={item.name} item={item} />
                  ))}
                </div>
              </div>

              <AeroBiomechanicsPanel aeroBioFlow={aeroBioFlow} />

              <ScientificEvaluationPanel risk={risk} />
              <BodyRiskSchema risk={risk} />

              <div style={{ padding: 22, borderRadius: 30, background: "linear-gradient(145deg, rgba(215,255,54,0.08), rgba(85,215,255,0.055))", border: `1px solid ${C.border}` }}>
                <div style={{ color: C.lime, fontSize: 12 }}>Actions recommandées</div>
                <h2 style={{ margin: "6px 0 14px", fontSize: 24 }}>Correction ergonomique</h2>

                <div style={{ display: "grid", gap: 10 }}>
                  {risk.corrections?.map((item, index) => (
                    <div key={index} style={{ padding: 14, borderRadius: 18, background: "rgba(0,0,0,0.22)", border: "1px solid rgba(255,255,255,0.1)", lineHeight: 1.55 }}>
                      {index + 1}. {item}
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: 14, display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={async () => {
                      const next = !alarmEnabled;
                      setAlarmEnabled(next);
                      if (next) {
                        await unlockAlarmSound();
                      }
                    }}
                    style={{
                      padding: "10px 14px",
                      borderRadius: 999,
                      border: alarmEnabled ? "1px solid rgba(255,176,32,0.75)" : "1px solid rgba(255,255,255,0.18)",
                      background: alarmEnabled ? "rgba(255,176,32,0.18)" : "rgba(0,0,0,0.34)",
                      color: alarmEnabled ? "#ffb020" : C.muted,
                      fontWeight: 900,
                      cursor: "pointer"}}
                  >
                    {alarmEnabled ? "Sonnerie ON" : "Sonnerie OFF"}
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      await unlockAlarmSound();
                      playAlarmSound();
                    }}
                    style={{
                      padding: "10px 14px",
                      borderRadius: 999,
                      border: "1px solid rgba(255,59,107,0.7)",
                      background: "rgba(255,59,107,0.18)",
                      color: "#ff7d9a",
                      fontWeight: 900,
                      cursor: "pointer"}}
                  >
                    Test sonnerie
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>
    </>
  );
}

useGLTF.preload("/models/avatar_ergonomie.glb");















