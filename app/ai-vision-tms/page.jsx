"use client";

import React, { useEffect, useRef, useState } from "react";
import ZoneCoupe3DPanel from "./ZoneCoupe3DPanel";
import FieldValidationPanel from "./FieldValidationPanel";
import CalibrationPixelCmPanel from "./CalibrationPixelCmPanel";
import ScientificImprovementPlan from "./ScientificImprovementPlan";
import SBMContextPanel from "./SBMContextPanel";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8010";

const SKELETON = [
  [5, 6, "Épaules"],
  [5, 7, "Bras G"],
  [7, 9, "Avant-bras G"],
  [6, 8, "Bras D"],
  [8, 10, "Avant-bras D"],
  [5, 11, "Tronc G"],
  [6, 12, "Tronc D"],
  [11, 12, "Bassin"],
  [11, 13, "Cuisse G"],
  [13, 15, "Jambe G"],
  [12, 14, "Cuisse D"],
  [14, 16, "Jambe D"],
  [0, 1, "Visage"],
  [0, 2, "Visage"],
  [1, 3, "Oreille G"],
  [2, 4, "Oreille D"],
];

const KP_NAMES = [
  "Nez",
  "Oeil G",
  "Oeil D",
  "Oreille G",
  "Oreille D",
  "Épaule G",
  "Épaule D",
  "Coude G",
  "Coude D",
  "Poignet G",
  "Poignet D",
  "Hanche G",
  "Hanche D",
  "Genou G",
  "Genou D",
  "Cheville G",
  "Cheville D",
];

const IMPORTANT_POINTS = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];

export default function AIVisionTMSPage() {
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const imageRef = useRef(null);
  const overlayRef = useRef(null);
  const captureRef = useRef(null);
  const streamRef = useRef(null);
  const loopRef = useRef(null);
  const analyzingRef = useRef(false);
  const lastTrackedPoseRef = useRef(null);
  const smoothedPoseRef = useRef(null);
  const missedFramesRef = useRef(0);

  const [mode, setMode] = useState("video");
  const [sourceUrl, setSourceUrl] = useState("");
  const [ipUrl, setIpUrl] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [videoTimelineSamples, setVideoTimelineSamples] = useState([]);
  const [videoTemporalAnalysis, setVideoTemporalAnalysis] = useState(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("Prêt");
  const [isRunning, setIsRunning] = useState(false);
  const [intervalMs, setIntervalMs] = useState(1000);
  const [frameCount, setFrameCount] = useState(0);
  const [calibrationReferenceCm, setCalibrationReferenceCm] = useState(100);
  const [calibrationReferencePx, setCalibrationReferencePx] = useState(0);
  const [cameraPositionValidated, setCameraPositionValidated] = useState(false);

  useEffect(() => {
    return () => {
      stopContinuousAnalysis();
      stopCamera();
    };
  }, []);

  function resetAnalysis() {
    setResult(null);
    setHistory([]);
    setVideoTimelineSamples([]);
    setVideoTemporalAnalysis(null);
    setError("");
    setFrameCount(0);
    clearOverlay();
  }

  function clearOverlay() {
    const canvas = overlayRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }

  function stopContinuousAnalysis() {
    if (loopRef.current) {
      clearInterval(loopRef.current);
      loopRef.current = null;
    }

    analyzingRef.current = false;
    setIsRunning(false);
    setStatus("Analyse continue arrêtée");
  }

  function handleFileChange(e) {
    resetAnalysis();
    stopCamera();
    stopContinuousAnalysis();

    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setSourceUrl(url);

    if (file.type.startsWith("video/")) {
      setMode("video");
      setStatus("Vidéo locale chargée");

      setTimeout(() => {
        if (!videoRef.current) return;
        videoRef.current.srcObject = null;
        videoRef.current.src = url;
        videoRef.current.controls = true;
        videoRef.current.muted = true;
        videoRef.current.playsInline = true;
        videoRef.current.onloadedmetadata = syncOverlaySize;
      }, 50);
    } else {
      setMode("image");
      setStatus("Image chargée");
    }
  }

  async function startCamera() {
    resetAnalysis();
    stopContinuousAnalysis();
    stopCamera();
    setMode("camera");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 },
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
        videoRef.current.playsInline = true;
        videoRef.current.autoplay = true;
        videoRef.current.onloadedmetadata = syncOverlaySize;
        await videoRef.current.play();
      }

      setStatus("Caméra live active");
    } catch (e) {
      setError(e?.message || String(e));
      setStatus("Erreur caméra");
    }
  }

  function loadIpStream() {
    resetAnalysis();
    stopContinuousAnalysis();
    stopCamera();
    setMode("ip");

    if (!ipUrl.trim()) {
      setError("Ajoute une URL IP/stream.");
      return;
    }

    if (!videoRef.current) return;

    videoRef.current.srcObject = null;
    videoRef.current.src = ipUrl.trim();
    videoRef.current.controls = true;
    videoRef.current.muted = true;
    videoRef.current.playsInline = true;
    videoRef.current.crossOrigin = "anonymous";
    videoRef.current.onloadedmetadata = syncOverlaySize;

    videoRef.current
      .play()
      .then(() => {
        setStatus("Flux IP chargé");
      })
      .catch((e) => {
        setError(
          "Flux non lisible directement par le navigateur. Pour RTSP/MJPEG, il faut un proxy backend FFmpeg vers HLS/WebRTC. Détail: " +
            (e?.message || String(e))
        );
      });
  }


  function resizeOverlayToDisplayedMedia() {
    const canvas = overlayRef.current;
    const media = mode === "image" ? imageRef.current : videoRef.current;

    if (!canvas || !media) return;

    const rect = media.getBoundingClientRect();

    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
  }

  function syncOverlaySize() {
    const canvas = overlayRef.current;
    if (!canvas) return;

    let w = 0;
    let h = 0;

    if (mode === "image" && imageRef.current) {
      w = imageRef.current.naturalWidth;
      h = imageRef.current.naturalHeight;
    } else if (videoRef.current) {
      w = videoRef.current.videoWidth;
      h = videoRef.current.videoHeight;
    }

    if (!w || !h) return;

    canvas.width = w;
    canvas.height = h;
  }

  async function analyzeOnce() {
    if (analyzingRef.current) return;

    analyzingRef.current = true;

    try {
      const blob = await captureCurrentSourceAsBlob();

      if (!blob) {
        setStatus("Source non prête");
        return;
      }

      setStatus("Analyse frame YOLO + MMPose...");

      const form = new FormData();
      form.append("file", blob, "dynamic-frame.jpg");
      form.append("calibration_reference_cm", String(calibrationReferenceCm || 0));
      form.append("calibration_reference_px", String(calibrationReferencePx || 0));
      form.append("camera_position_validated", String(cameraPositionValidated));
      form.append("operator_selection_strategy", "principal_largest_bbox");

      const res = await fetch(`${API_BASE}/api/v1/vision-ai/analyze-frame`, {
        method: "POST",
        body: form,
      });

      const text = await res.text();

      if (!res.ok) {
        throw new Error(`Backend error ${res.status}: ${text}`);
      }

      const rawData = JSON.parse(text);
      const stableData = stabilizePoseResult(rawData);
      const data = stableData;

      setResult(data);

      const videoTemporalSample = {
        moment: new Date().toLocaleTimeString(),
        timestamp_s: Math.round((performance.now() / 1000) * 100) / 100,
        result: data,
      };

      setVideoTimelineSamples((old) => {
        const next = [...old, videoTemporalSample].slice(-300);
        return next;
      });
      setFrameCount((v) => v + 1);

      const score = data?.summary?.best_global_tms_score ?? 0;
      const persons = data?.summary?.persons_detected_by_pose ?? 0;
      const objects = data?.summary?.objects_detected_by_yolo ?? 0;

      setHistory((old) => {
        const next = [
          ...old,
          {
            t: new Date().toLocaleTimeString(),
            score,
            persons,
            objects,
          },
        ];
        return next.slice(-40);
      });

      drawOverlay(data);
      setStatus("Analyse dynamique active");
    } catch (e) {
      setError(e?.message || String(e));
      setStatus("Erreur analyse");
    } finally {
      analyzingRef.current = false;
    }
  }


  async function analyzeVideoTemporalExposure() {
    const samples =
      videoTimelineSamples.length > 0
        ? videoTimelineSamples
        : result
          ? [{ moment: "Dernier moment analysé", timestamp_s: 0, result }]
          : [];

    if (!samples.length) {
      setError("Aucun sample disponible. Lance d'abord Start analyse dynamique.");
      return;
    }

    try {
      setStatus("Analyse temporelle vidéo en cours...");

      const res = await fetch(`${API_BASE}/api/v1/vision-ai/video-temporal-analysis`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          default_interval_s: intervalMs / 1000,
          samples,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(JSON.stringify(data));
      }

      setVideoTemporalAnalysis(data);
      setStatus("Analyse temporelle vidéo terminée");
    } catch (e) {
      setError(e?.message || String(e));
      setStatus("Erreur analyse temporelle vidéo");
    }
  }

  function startContinuousAnalysis() {
    setError("");

    if (loopRef.current) {
      clearInterval(loopRef.current);
      loopRef.current = null;
    }

    setIsRunning(true);
    setStatus("Analyse continue démarrée");

    analyzeOnce();

    loopRef.current = setInterval(() => {
      analyzeOnce();
    }, intervalMs);
  }

  async function captureCurrentSourceAsBlob() {
    const canvas = captureRef.current;
    const ctx = canvas.getContext("2d");

    if (mode === "image") {
      const img = imageRef.current;

      if (!img || !img.naturalWidth || !img.naturalHeight) {
        return null;
      }

      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      syncOverlaySize();
    resizeOverlayToDisplayedMedia();

      return await canvasToBlob(canvas);
    }

    const video = videoRef.current;

    if (!video || !video.videoWidth || !video.videoHeight) {
      return null;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    syncOverlaySize();
    resizeOverlayToDisplayedMedia();

    return await canvasToBlob(canvas);
  }

  function canvasToBlob(canvas) {
    return new Promise((resolve) => {
      canvas.toBlob(
        (blob) => resolve(blob),
        "image/jpeg",
        0.86
      );
    });
  }


  function bboxFromPose(pose) {
    const bbox = pose?.bbox;

    if (Array.isArray(bbox) && bbox.length) {
      const b = Array.isArray(bbox[0]) ? bbox[0] : bbox;
      if (b.length >= 4) {
        return {
          x1: Number(b[0]),
          y1: Number(b[1]),
          x2: Number(b[2]),
          y2: Number(b[3]),
        };
      }
    }

    const pts = pose?.keypoints || [];
    const valid = pts.filter((p) => p && p.length >= 2);

    if (!valid.length) return null;

    const xs = valid.map((p) => Number(p[0]));
    const ys = valid.map((p) => Number(p[1]));

    return {
      x1: Math.min(...xs),
      y1: Math.min(...ys),
      x2: Math.max(...xs),
      y2: Math.max(...ys),
    };
  }

  function bboxArea(b) {
    if (!b) return 0;
    return Math.max(0, b.x2 - b.x1) * Math.max(0, b.y2 - b.y1);
  }

  function bboxIoU(a, b) {
    if (!a || !b) return 0;

    const x1 = Math.max(a.x1, b.x1);
    const y1 = Math.max(a.y1, b.y1);
    const x2 = Math.min(a.x2, b.x2);
    const y2 = Math.min(a.y2, b.y2);

    const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
    const union = bboxArea(a) + bboxArea(b) - inter;

    return union <= 0 ? 0 : inter / union;
  }

  function poseCenter(pose) {
    const b = bboxFromPose(pose);
    if (!b) return null;

    return {
      x: (b.x1 + b.x2) / 2,
      y: (b.y1 + b.y2) / 2,
    };
  }

  function centerDistance(a, b) {
    const ca = poseCenter(a);
    const cb = poseCenter(b);

    if (!ca || !cb) return Number.POSITIVE_INFINITY;

    const dx = ca.x - cb.x;
    const dy = ca.y - cb.y;

    return Math.sqrt(dx * dx + dy * dy);
  }

  function chooseTrackedPose(poses) {
    const available = (poses || []).filter(
      (p) => p?.available !== false && Array.isArray(p?.keypoints)
    );

    if (!available.length) {
      missedFramesRef.current += 1;
      return lastTrackedPoseRef.current;
    }

    const last = lastTrackedPoseRef.current;

    if (!last) {
      const selected = available
        .map((pose) => ({
          pose,
          area: bboxArea(bboxFromPose(pose)),
          score: Number(pose?.bbox_score || 0),
        }))
        .sort((a, b) => (b.score * 1000 + b.area) - (a.score * 1000 + a.area))[0]?.pose;

      lastTrackedPoseRef.current = selected;
      missedFramesRef.current = 0;
      return selected;
    }

    const lastBox = bboxFromPose(last);

    let best = null;
    let bestScore = -999999;

    for (const pose of available) {
      const iou = bboxIoU(lastBox, bboxFromPose(pose));
      const dist = centerDistance(last, pose);
      const conf = Number(pose?.bbox_score || 0);

      const score = iou * 100 - dist * 0.03 + conf * 10;

      if (score > bestScore) {
        bestScore = score;
        best = pose;
      }
    }

    if (!best) {
      missedFramesRef.current += 1;
      return last;
    }

    lastTrackedPoseRef.current = best;
    missedFramesRef.current = 0;
    return best;
  }

  function smoothPose(pose, alpha = 0.38, minScore = 0.25) {
    if (!pose || !Array.isArray(pose.keypoints)) return pose;

    const previous = smoothedPoseRef.current;

    if (!previous || !Array.isArray(previous.keypoints)) {
      smoothedPoseRef.current = pose;
      return pose;
    }

    const nextKeypoints = pose.keypoints.map((point, index) => {
      const score = pose.keypoint_scores?.[index] ?? 1;
      const prev = previous.keypoints?.[index];

      if (!point || point.length < 2) return prev || point;

      if (score < minScore && prev) return prev;

      if (!prev || prev.length < 2) return point;

      return [
        prev[0] * (1 - alpha) + point[0] * alpha,
        prev[1] * (1 - alpha) + point[1] * alpha,
      ];
    });

    const smoothed = {
      ...pose,
      keypoints: nextKeypoints,
      keypoint_scores: pose.keypoint_scores || previous.keypoint_scores || [],
      bbox: pose.bbox || previous.bbox,
      bbox_score: pose.bbox_score ?? previous.bbox_score,
    };

    smoothedPoseRef.current = smoothed;
    return smoothed;
  }

  function stabilizePoseResult(data) {
    if (!data?.poses?.length) return data;

    const tracked = chooseTrackedPose(data.poses);

    if (!tracked) return data;

    const smoothed = smoothPose(tracked);

    return {
      ...data,
      poses: [smoothed],
      summary: {
        ...(data.summary || {}),
        persons_detected_by_pose: 1,
        tracking_mode: "stable_single_person_iou_ema",
      },
    };
  }

  function drawOverlay(data) {
    const canvas = overlayRef.current;
    if (!canvas || !data?.frame) return;

    const frameW = data.frame.width;
    const frameH = data.frame.height;

    canvas.width = frameW;
    canvas.height = frameH;

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, frameW, frameH);

    drawYoloBoxes(ctx, data.detections || []);
    drawMMPoseFullBody(ctx, data.poses || [], data.ergonomics || []);
    drawHandPoseOverlay(ctx, data.hands);
  }

  function drawYoloBoxes(ctx, detections) {
    detections.forEach((d, index) => {
      const box = d.bbox_xyxy || [];
      if (box.length < 4) return;

      const [x1, y1, x2, y2] = box;
      const w = x2 - x1;
      const h = y2 - y1;

      ctx.save();
      ctx.lineWidth = 4;
      ctx.strokeStyle = index === 0 ? "#22d3ee" : "#a78bfa";
      ctx.fillStyle = index === 0 ? "rgba(34,211,238,0.10)" : "rgba(167,139,250,0.10)";
      ctx.strokeRect(x1, y1, w, h);
      ctx.fillRect(x1, y1, w, h);

      const label = `${d.label || "object"} ${Math.round((d.confidence || 0) * 100)}%`;
      ctx.font = "bold 18px Arial";
      const labelW = ctx.measureText(label).width + 18;

      ctx.fillStyle = index === 0 ? "#22d3ee" : "#a78bfa";
      ctx.fillRect(x1, Math.max(0, y1 - 32), labelW, 30);

      ctx.fillStyle = "#020617";
      ctx.fillText(label, x1 + 9, Math.max(22, y1 - 10));
      ctx.restore();
    });
  }

  function drawMMPoseFullBody(ctx, poses, ergonomics) {
    poses.forEach((pose, poseIndex) => {
      const keypoints = pose.keypoints || [];
      const scores = pose.keypoint_scores || [];
      const metrics = ergonomics?.[poseIndex]?.metrics || {};
      const globalScore = metrics.global_tms_score ?? 0;
      const riskColor = getRiskColor(globalScore);

      ctx.save();

      SKELETON.forEach(([a, b]) => {
        const pa = keypoints[a];
        const pb = keypoints[b];
        const sa = scores[a] ?? 1;
        const sb = scores[b] ?? 1;

        if (!pa || !pb || sa < 0.25 || sb < 0.25) return;

        ctx.beginPath();
        ctx.moveTo(pa[0], pa[1]);
        ctx.lineTo(pb[0], pb[1]);
        ctx.lineWidth = 7;
        ctx.strokeStyle = riskColor;
        ctx.shadowColor = riskColor;
        ctx.shadowBlur = 10;
        ctx.stroke();

        ctx.lineWidth = 2;
        ctx.strokeStyle = "#ffffff";
        ctx.shadowBlur = 0;
        ctx.stroke();
      });

      keypoints.forEach((p, i) => {
        const score = scores[i] ?? 1;
        if (!p || score < 0.25) return;

        const isImportant = IMPORTANT_POINTS.includes(i);

        ctx.beginPath();
        ctx.arc(p[0], p[1], isImportant ? 8 : 5, 0, Math.PI * 2);
        ctx.fillStyle = "#020617";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p[0], p[1], isImportant ? 5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = getPointColor(i, globalScore);
        ctx.fill();

        if (isImportant) {
          ctx.font = "bold 12px Arial";
          ctx.fillStyle = "rgba(2,6,23,0.80)";
          ctx.fillRect(p[0] + 8, p[1] - 20, 76, 20);
          ctx.fillStyle = "#e0f2fe";
          ctx.fillText(KP_NAMES[i], p[0] + 12, p[1] - 6);
        }
      });

      drawBodyAxes(ctx, keypoints, metrics, riskColor);
      drawJointRiskBadges(ctx, keypoints, metrics);
      drawGlobalBadge(ctx, keypoints, metrics, riskColor);

      ctx.restore();
    });
  }

  function drawBodyAxes(ctx, keypoints, metrics, riskColor) {
    const ls = keypoints[5];
    const rs = keypoints[6];
    const lh = keypoints[11];
    const rh = keypoints[12];

    if (!ls || !rs || !lh || !rh) return;

    const shoulder = [(ls[0] + rs[0]) / 2, (ls[1] + rs[1]) / 2];
    const hip = [(lh[0] + rh[0]) / 2, (lh[1] + rh[1]) / 2];

    ctx.save();

    ctx.beginPath();
    ctx.moveTo(shoulder[0], shoulder[1]);
    ctx.lineTo(hip[0], hip[1]);
    ctx.lineWidth = 9;
    ctx.strokeStyle = "#fb923c";
    ctx.shadowColor = "#fb923c";
    ctx.shadowBlur = 10;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(hip[0], hip[1]);
    ctx.lineTo(hip[0], hip[1] - 160);
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.strokeStyle = "#e5e7eb";
    ctx.stroke();
    ctx.setLineDash([]);

    const label = `Tronc ${metrics.trunk_inclination_deg ?? "NA"}°`;
    ctx.font = "bold 15px Arial";
    const w = ctx.measureText(label).width + 20;

    ctx.fillStyle = "rgba(2,6,23,0.86)";
    ctx.fillRect(hip[0] + 12, hip[1] - 125, w, 30);
    ctx.strokeStyle = riskColor;
    ctx.strokeRect(hip[0] + 12, hip[1] - 125, w, 30);
    ctx.fillStyle = "#fed7aa";
    ctx.fillText(label, hip[0] + 22, hip[1] - 104);

    ctx.restore();
  }

  function drawJointRiskBadges(ctx, keypoints, metrics) {
    drawBadgeAt(ctx, keypoints[7], `Coude G ${metrics.left_elbow_angle_deg ?? "NA"}°`, "#fde68a");
    drawBadgeAt(ctx, keypoints[8], `Coude D ${metrics.right_elbow_angle_deg ?? "NA"}°`, "#fde68a");
    drawBadgeAt(ctx, keypoints[9], "Poignet G", "#bfdbfe");
    drawBadgeAt(ctx, keypoints[10], "Poignet D", "#bfdbfe");
    drawBadgeAt(ctx, keypoints[13], "Genou G", "#bbf7d0");
    drawBadgeAt(ctx, keypoints[14], "Genou D", "#bbf7d0");
    drawBadgeAt(ctx, keypoints[15], "Cheville G", "#ddd6fe");
    drawBadgeAt(ctx, keypoints[16], "Cheville D", "#ddd6fe");
  }

  function drawBadgeAt(ctx, point, text, color) {
    if (!point) return;

    ctx.save();
    ctx.font = "bold 13px Arial";
    const w = ctx.measureText(text).width + 16;

    ctx.fillStyle = "rgba(2,6,23,0.84)";
    ctx.fillRect(point[0] + 8, point[1] + 8, w, 26);

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.strokeRect(point[0] + 8, point[1] + 8, w, 26);

    ctx.fillStyle = color;
    ctx.fillText(text, point[0] + 16, point[1] + 26);
    ctx.restore();
  }

  function drawGlobalBadge(ctx, keypoints, metrics, riskColor) {
    const anchor = keypoints[5] || keypoints[0] || [24, 50];

    const score = metrics.global_tms_score ?? 0;
    const level = metrics.trunk_risk?.level || "NA";
    const text = `TMS ${score}/100 · ${level}`;

    ctx.save();
    ctx.font = "bold 20px Arial";
    const w = ctx.measureText(text).width + 26;

    ctx.fillStyle = "rgba(2,6,23,0.88)";
    ctx.fillRect(anchor[0], Math.max(0, anchor[1] - 64), w, 40);

    ctx.strokeStyle = riskColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(anchor[0], Math.max(0, anchor[1] - 64), w, 40);

    ctx.fillStyle = riskColor;
    ctx.fillText(text, anchor[0] + 13, Math.max(28, anchor[1] - 38));

    ctx.restore();
  }


  function drawHandPoseOverlay(ctx, handPayload) {
    const hands = handPayload?.hands || [];

    hands.forEach((hand) => {
      const landmarks = hand.landmarks || [];
      const connections = hand.connections || [];
      const metrics = hand.metrics || {};
      const color = getHandRiskColor(metrics.global_hand_score || 0);

      ctx.save();

      connections.forEach(([a, b]) => {
        const pa = landmarks[a];
        const pb = landmarks[b];

        if (!pa || !pb) return;

        ctx.beginPath();
        ctx.moveTo(pa.px, pa.py);
        ctx.lineTo(pb.px, pb.py);
        ctx.lineWidth = 4;
        ctx.strokeStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
        ctx.stroke();

        ctx.lineWidth = 1.5;
        ctx.strokeStyle = "#ffffff";
        ctx.shadowBlur = 0;
        ctx.stroke();
      });

      landmarks.forEach((p) => {
        const isWrist = p.id === 0;
        const isTip = [4, 8, 12, 16, 20].includes(p.id);

        ctx.beginPath();
        ctx.arc(p.px, p.py, isWrist ? 9 : isTip ? 7 : 4.5, 0, Math.PI * 2);
        ctx.fillStyle = isWrist ? "#22c55e" : isTip ? "#fbbf24" : "#60a5fa";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.px, p.py, isWrist ? 3.5 : 2, 0, Math.PI * 2);
        ctx.fillStyle = "#020617";
        ctx.fill();
      });

      const wrist = landmarks[0];

      if (wrist) {
        const label = `Main ${hand.side || ""} · ${metrics.global_hand_score ?? 0}/100 · ${metrics.risk_level || "NA"}`;
        ctx.font = "bold 14px Arial";
        const w = ctx.measureText(label).width + 20;

        ctx.fillStyle = "rgba(2,6,23,0.88)";
        ctx.fillRect(wrist.px + 10, wrist.py + 12, w, 32);

        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(wrist.px + 10, wrist.py + 12, w, 32);

        ctx.fillStyle = color;
        ctx.fillText(label, wrist.px + 20, wrist.py + 34);
      }

      ctx.restore();
    });
  }

  function getHandRiskColor(score) {
    if (score < 30) return "#22c55e";
    if (score < 55) return "#fbbf24";
    if (score < 75) return "#fb923c";
    return "#ef4444";
  }

  function getRiskColor(score) {
    if (score < 30) return "#22c55e";
    if (score < 55) return "#fbbf24";
    if (score < 75) return "#fb923c";
    return "#ef4444";
  }

  function getPointColor(index, score) {
    if ([9, 10].includes(index)) return "#60a5fa";
    if ([7, 8].includes(index)) return "#fbbf24";
    if ([5, 6, 11, 12].includes(index)) return getRiskColor(score);
    if ([13, 14, 15, 16].includes(index)) return "#34d399";
    return "#ffffff";
  }


  async function generateScientificPdf() {
    if (!result) {
      setError("Aucun résultat analysé. Lance d'abord Start analyse dynamique ou Analyser 1 frame.");
      return;
    }

    try {
      setStatus("Génération du rapport PDF scientifique...");

      const payload = {
        meta: {
          station: "SBM Textile - poste à analyser",
          operator: "Opérateur observé",
          scenario: "Analyse vidéo YOLO + MMPose",
        },
        context: {
          source: mode,
          interval_ms: intervalMs,
          frames_analysees: frameCount,
          api_base: API_BASE,
        },
        samples: videoTimelineSamples.length ? videoTimelineSamples : [{ moment: "Dernier moment analysé", timestamp_s: 0, result }],
      };

      const res = await fetch(`${API_BASE}/api/v1/vision-ai/scientific-report-pdf`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Erreur PDF ${res.status}: ${text}`);
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = "ergoai_tms_rapport_scientifique_vision.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();

      URL.revokeObjectURL(url);
      setStatus("Rapport PDF téléchargé");
    } catch (e) {
      setError(e?.message || String(e));
      setStatus("Erreur génération PDF");
    }
  }

  const bestScore = result?.summary?.best_global_tms_score ?? 0;
  const interpretation =
    result?.ergonomics?.[0]?.metrics?.interpretation ||
    "Lance l’analyse dynamique pour obtenir l’interprétation.";

  return (
    <main style={styles.page}>
      <section style={styles.hero}>
        <div>
          <div style={styles.badge}>
            YOLO + MMPose · analyse dynamique vidéo
          </div>

          <h1 style={styles.title}>
            Analyse continue de toute la vidéo avec squelette sur le corps
          </h1>

          <p style={styles.subtitle}>
            Cette version ne se limite plus à une photo. Elle capture automatiquement
            des frames pendant la lecture vidéo/caméra, appelle YOLO + MMPose, puis
            dessine en continu les segments corporels, poignets, coudes, genoux,
            chevilles, tronc, boîtes YOLO et score TMS.
          </p>
        </div>

        <div style={styles.statusCard}>
          <span style={styles.statusLabel}>État</span>
          <strong style={styles.statusValue}>{status}</strong>
          <span style={styles.apiText}>{API_BASE}</span>
          <span style={styles.apiText}>Frames analysées : {frameCount}</span>
        </div>
      </section>

      <section style={styles.tabs}>
        {[
          ["video", "Vidéo locale"],
          ["camera", "Caméra live"],
          ["ip", "Caméra IP"],
          ["image", "Image test"],
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => {
              stopContinuousAnalysis();
              resetAnalysis();
              setMode(id);
            }}
            style={{
              ...styles.tab,
              ...(mode === id ? styles.tabActive : {}),
            }}
          >
            {label}
          </button>
        ))}
      </section>

      <section style={styles.controls}>
        <input
          ref={fileInputRef}
          type="file"
          accept={mode === "image" ? "image/*" : "video/*,image/*"}
          onChange={handleFileChange}
          style={styles.input}
        />

        <select
          value={intervalMs}
          onChange={(e) => setIntervalMs(Number(e.target.value))}
          style={styles.input}
        >
          <option value={500}>Très rapide · 0.5 s</option>
          <option value={800}>Rapide · 0.8 s</option>
          <option value={1000}>Normal · 1 s</option>
          <option value={1500}>Stable · 1.5 s</option>
          <option value={2000}>PC faible · 2 s</option>
        </select>

        {mode === "camera" ? (
          <button onClick={startCamera} style={styles.secondaryButton}>
            Démarrer caméra
          </button>
        ) : null}

        {mode === "ip" ? (
          <>
            <input
              value={ipUrl}
              onChange={(e) => setIpUrl(e.target.value)}
              placeholder="URL HTTP/HLS caméra IP"
              style={styles.input}
            />
            <button onClick={loadIpStream} style={styles.secondaryButton}>
              Charger IP
            </button>
          </>
        ) : null}

        <button
          onClick={startContinuousAnalysis}
          disabled={isRunning}
          style={styles.primaryButton}
        >
          Start analyse dynamique
        </button>

        <button
          onClick={stopContinuousAnalysis}
          style={styles.stopButton}
        >
          Stop
        </button>

        <button onClick={analyzeOnce} style={styles.secondaryButton}>
          Analyser 1 frame
        </button>
        <button onClick={analyzeVideoTemporalExposure} style={styles.secondaryButton}>
          Analyse vidéo temporelle
        </button>
        <button
          onClick={generateScientificPdf}
          disabled={!result}
          style={styles.pdfButton}
        >
          Générer rapport PDF scientifique
        </button>
      </section>

      <section style={styles.grid}>
        <div style={styles.videoCard}>
          <h2 style={styles.cardTitle}>Source + overlay temps quasi-réel</h2>

          <div style={styles.overlayStage}>
            {mode === "image" ? (
              sourceUrl ? (
                <img
                  ref={imageRef}
                  src={sourceUrl}
                  alt="source"
                  style={styles.media}
                  onLoad={syncOverlaySize}
                />
              ) : (
                <div style={styles.emptyBox}>Charge une image test</div>
              )
            ) : (
              <video
                ref={videoRef}
                style={styles.media}
                controls
                muted
                playsInline
                onLoadedMetadata={syncOverlaySize}
                onPlay={syncOverlaySize}
              />
            )}

            <canvas ref={overlayRef} style={styles.overlayCanvas} />
          </div>

          {error ? <pre style={styles.error}>{error}</pre> : null}
        </div>

        <aside style={styles.sideCard}>
          <h2 style={styles.cardTitle}>Lecture ergonomique</h2>

          <div style={styles.bigScore}>
            <span>Score TMS dynamique</span>
            <strong>{bestScore}/100</strong>
          </div>

          <div style={styles.interpretation}>
            {interpretation}
          </div>

          <div style={styles.metrics}>
            <Metric label="Personnes" value={result?.summary?.persons_detected_by_pose ?? 0} />
            <Metric label="Secondaires ignorés" value={result?.summary?.persons_ignored_secondary ?? 0} />
            <Metric label="Objets YOLO" value={result?.summary?.objects_detected_by_yolo ?? 0} />
            <Metric label="Mains" value={result?.summary?.hands_detected ?? 0} />
            <Metric label="Frames" value={frameCount} />
            <Metric label="Fiabilité" value={result?.methodology?.reliability_level || "NA"} />
          </div>

          <div style={styles.methodBox}>
            <h3 style={styles.sectionTitle}>Contrôles méthodologiques</h3>

            <div style={styles.formMiniGrid}>
              <label style={styles.miniLabel}>
                Référence réelle (cm)
                <input
                  type="number"
                  min="0"
                  value={calibrationReferenceCm}
                  onChange={(e) => setCalibrationReferenceCm(Number(e.target.value))}
                  style={styles.miniInput}
                />
              </label>

              <label style={styles.miniLabel}>
                Référence image (px)
                <input
                  type="number"
                  min="0"
                  value={calibrationReferencePx}
                  onChange={(e) => setCalibrationReferencePx(Number(e.target.value))}
                  style={styles.miniInput}
                />
              </label>
            </div>

            <label style={styles.checkLine}>
              <input
                type="checkbox"
                checked={cameraPositionValidated}
                onChange={(e) => setCameraPositionValidated(e.target.checked)}
              />
              <span>Caméra fixée et position validée pour ce poste</span>
            </label>

            {result?.methodology?.checks?.length ? (
              <div style={styles.checkList}>
                {result.methodology.checks.map((check) => (
                  <div key={check.id} style={styles.methodCheck}>
                    <strong>{check.status.toUpperCase()} · {check.id}</strong>
                    <span>{check.message}</span>
                    <small>{check.corrective_action}</small>
                  </div>
                ))}
              </div>
            ) : (
              <p style={styles.muted}>Lance une analyse pour afficher les garde-fous scientifiques.</p>
            )}
          </div>

          <h3 style={styles.sectionTitle}>Timeline des scores</h3>
          <div style={styles.timeline}>
            {history.length === 0 ? (
              <p style={styles.muted}>Aucun point encore.</p>
            ) : (
              history.map((h, i) => (
                <div key={`${h.t}-${i}`} style={styles.timelineRow}>
                  <span>{h.t}</span>
                  <div style={styles.barWrap}>
                    <div
                      style={{
                        ...styles.bar,
                        width: `${Math.max(4, Math.min(100, h.score))}%`,
                        background: getRiskColor(h.score),
                      }}
                    />
                  </div>
                  <strong>{h.score}</strong>
                </div>
              ))
            )}
          </div>

          
          {videoTemporalAnalysis ? (
            <div style={styles.temporalPanel}>
              <h3 style={styles.sectionTitle}>Analyse temporelle vidéo</h3>

              <div style={styles.temporalGlobal}>
                <strong>Score moyen : {videoTemporalAnalysis.global?.score_mean ?? "NA"}/100</strong>
                <span>Score max : {videoTemporalAnalysis.global?.score_max ?? "NA"}/100</span>
                <span>Risque max : {videoTemporalAnalysis.global?.risk_level_max ?? "NA"}</span>
                <span>Frames analysées : {videoTemporalAnalysis.sample_count}</span>
                <span>Pics de risque : {videoTemporalAnalysis.peaks?.length ?? 0}</span>
              </div>

              {videoTemporalAnalysis.segments?.map((seg) => (
                <div key={seg.segment_key} style={styles.temporalCard}>
                  <strong>{seg.segment}</strong>
                  <span>Total : {seg.duration_total_s}s · Priorité : {seg.priority}</span>
                  <span>Angles min/moy/max : {seg.min_angle}° / {seg.avg_angle}° / {seg.max_angle}°</span>
                  <span>Faible : {seg.duration_low_s}s · Modéré : {seg.duration_moderate_s}s</span>
                  <span>Élevé : {seg.duration_high_s}s · Critique : {seg.duration_critical_s}s</span>
                  <span>Moments critiques : {seg.critical_moment_count}</span>
                </div>
              ))}
            </div>
          ) : null}

          <details style={styles.details}>
            <summary>Voir JSON technique</summary>
            <pre style={styles.json}>
              {JSON.stringify(result, null, 2)}
            </pre>
          </details>
        </aside>
      </section>
      <section style={styles.scientificRoadmap}>
        <div style={styles.roadmapHeader}>
          <span style={styles.roadmapKicker}>
            Plan scientifique · Fiabilité des recommandations
          </span>

          <h2 style={styles.roadmapTitle}>
            Transformer YOLO + MMPose en diagnostic ergonomique fiable
          </h2>

          <p style={styles.roadmapText}>
            Pour que les recommandations soient spécifiques à chaque situation,
            le système doit relier chaque décision à une mesure visible :
            posture, environnement, durée d’exposition, distance de prise,
            hauteur du poste et validation terrain.
          </p>
        </div>

        <div style={styles.roadmapGrid}>
          {[
            {
              title: "1. Calibration pixel-centimètre",
              measure: "Objet de référence : règle, A4, repère ArUco ou carré calibré.",
              output: "Hauteur table, distance main-zone de prise, profondeur d’atteinte.",
              why: "Sans calibration, l’IA voit les objets mais ne peut pas garantir des mesures réelles en centimètres.",
              action: "Ajouter un module calibration pour convertir les pixels en centimètres avant de recommander une hauteur ou une distance."
            },
            {
              title: "2. YOLO personnalisé textile SBM",
              measure: "Classes : table_coupe, machine_couture, rouleau_tissu, tissu, ciseaux, bac, outil, chaise, zone_prise, zone_depose.",
              output: "Détection fiable du vrai environnement textile.",
              why: "YOLO standard reconnaît surtout des objets génériques. Il ne comprend pas automatiquement les postes SBM.",
              action: "Créer un dataset annoté SBM et entraîner un modèle YOLO dédié aux objets réels du poste."
            },
            {
              title: "3. Analyse main, poignet et doigts",
              measure: "Poignet neutre, pincement pouce-index, ouverture de main, répétitivité, asymétrie main gauche/droite.",
              output: "Risque main/poignet détaillé, pas seulement posture globale du bras.",
              why: "Les TMS main/poignet dépendent du pincement, de la force, de la répétition et de la posture des doigts.",
              action: "Ajouter MMPose WholeBody, RTMW ou un modèle main dédié quand l’environnement est stable."
            },
            {
              title: "4. Analyse temporelle de toute la vidéo",
              measure: "Durée d’exposition, pics de risque, fréquence gestuelle, moments critiques.",
              output: "Timeline ergonomique : score TMS par moment, durée en posture contrainte.",
              why: "Une posture risquée pendant 1 seconde n’a pas le même impact qu’une exposition répétée pendant toute la tâche.",
              action: "Analyser la vidéo en continu et regrouper les moments critiques dans le rapport PDF."
            },
            {
              title: "5. Validation ergonomique terrain",
              measure: "Observation réelle, entretien opérateur, comparaison prescrit/réel, RULA, REBA, OCRA, NIOSH selon la tâche.",
              output: "Recommandations validées par IA + terrain + méthode ergonomique.",
              why: "L’IA mesure le visible, mais l’ergonomie doit aussi intégrer l’effort ressenti, la cadence, l’organisation et les contraintes réelles.",
              action: "Croiser les résultats IA avec les grilles ergonomiques et les retours opérateurs avant décision finale."
            }
          ].map((item) => (
            <article key={item.title} style={styles.roadmapCard}>
              <h3 style={styles.roadmapCardTitle}>{item.title}</h3>

              <div style={styles.roadmapRow}>
                <strong>Mesure / preuve :</strong>
                <span>{item.measure}</span>
              </div>

              <div style={styles.roadmapRow}>
                <strong>Résultat attendu :</strong>
                <span>{item.output}</span>
              </div>

              <div style={styles.roadmapRow}>
                <strong>Pourquoi :</strong>
                <span>{item.why}</span>
              </div>

              <div style={styles.roadmapAction}>
                <strong>Action ErgoAI :</strong>
                <span>{item.action}</span>
              </div>
            </article>
          ))}
        </div>

        <div style={styles.roadmapLogic}>
          <strong>Logique scientifique obligatoire :</strong>
          <span>
            Mesure observée → Risque interprété → Cause probable →
            Recommandation spécifique → Justification du choix.
          </span>
        </div>
      </section>
      <SBMContextPanel />
      <ZoneCoupe3DPanel />
      <ScientificImprovementPlan />
      <FieldValidationPanel result={result} />
      <CalibrationPixelCmPanel />




      <canvas ref={captureRef} style={{ display: "none" }} />
    </main>
  );
}

function Metric({ label, value }) {
  return (
    <div style={styles.metric}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

const styles = {
  temporalPanel: {
    marginTop: "14px",
    padding: "14px",
    borderRadius: "18px",
    background: "rgba(14,165,233,0.10)",
    border: "1px solid rgba(14,165,233,0.22)",
    display: "grid",
    gap: "10px",
  },
  temporalGlobal: {
    padding: "13px",
    borderRadius: "15px",
    background: "rgba(34,197,94,0.10)",
    border: "1px solid rgba(34,197,94,0.22)",
    display: "grid",
    gap: "5px",
    color: "#bbf7d0",
    lineHeight: 1.45,
    fontSize: "13px",
  },
  temporalCard: {
    padding: "12px",
    borderRadius: "15px",
    background: "rgba(2,6,23,0.62)",
    border: "1px solid rgba(255,255,255,0.10)",
    display: "grid",
    gap: "5px",
    color: "#dbeafe",
    lineHeight: 1.45,
    fontSize: "13px",
  },
  scientificRoadmap: {
    marginTop: "24px",
    padding: "26px",
    borderRadius: "30px",
    background:
      "radial-gradient(circle at 10% 10%, rgba(34,211,238,0.14), transparent 34%), radial-gradient(circle at 90% 20%, rgba(132,204,22,0.12), transparent 34%), rgba(15,23,42,0.90)",
    border: "1px solid rgba(255,255,255,0.14)",
    boxShadow: "0 24px 70px rgba(0,0,0,0.28)",
  },
  roadmapHeader: {
    maxWidth: "980px",
    marginBottom: "20px",
  },
  roadmapKicker: {
    display: "inline-flex",
    padding: "8px 12px",
    borderRadius: "999px",
    background: "rgba(34,211,238,0.12)",
    border: "1px solid rgba(34,211,238,0.26)",
    color: "#a5f3fc",
    fontSize: "12px",
    fontWeight: 950,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
  },
  roadmapTitle: {
    margin: "14px 0 8px",
    fontSize: "clamp(26px, 3vw, 44px)",
    lineHeight: 1,
    letterSpacing: "-0.04em",
  },
  roadmapText: {
    color: "#cbd5e1",
    fontSize: "16px",
    lineHeight: 1.7,
  },
  roadmapGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "16px",
  },
  roadmapCard: {
    padding: "18px",
    borderRadius: "22px",
    background: "rgba(2,6,23,0.62)",
    border: "1px solid rgba(255,255,255,0.12)",
  },
  roadmapCardTitle: {
    margin: "0 0 12px",
    color: "#e0f2fe",
    fontSize: "18px",
  },
  roadmapRow: {
    display: "grid",
    gap: "5px",
    marginBottom: "12px",
    color: "#cbd5e1",
    lineHeight: 1.55,
    fontSize: "14px",
  },
  roadmapAction: {
    display: "grid",
    gap: "5px",
    marginTop: "12px",
    padding: "12px",
    borderRadius: "16px",
    background: "rgba(34,197,94,0.10)",
    border: "1px solid rgba(34,197,94,0.22)",
    color: "#bbf7d0",
    lineHeight: 1.55,
    fontSize: "14px",
  },
  roadmapLogic: {
    marginTop: "18px",
    padding: "16px",
    borderRadius: "20px",
    background: "rgba(251,191,36,0.10)",
    border: "1px solid rgba(251,191,36,0.24)",
    color: "#fde68a",
    display: "grid",
    gap: "6px",
    lineHeight: 1.6,
  },
  page: {
    minHeight: "100vh",
    padding: "30px",
    background:
      "radial-gradient(circle at 10% 10%, rgba(34,211,238,0.20), transparent 32%), radial-gradient(circle at 90% 12%, rgba(168,85,247,0.18), transparent 32%), #020617",
    color: "#eaf6ff",
    fontFamily: "Inter, Arial, sans-serif",
  },
  hero: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) 310px",
    gap: "22px",
    marginBottom: "18px",
  },
  badge: {
    display: "inline-flex",
    padding: "9px 13px",
    borderRadius: "999px",
    background: "rgba(34,211,238,0.14)",
    border: "1px solid rgba(34,211,238,0.26)",
    color: "#a5f3fc",
    fontSize: "12px",
    fontWeight: 950,
    letterSpacing: "0.13em",
    textTransform: "uppercase",
  },
  title: {
    margin: "16px 0 0",
    fontSize: "clamp(32px, 4.6vw, 66px)",
    lineHeight: 0.95,
    letterSpacing: "-0.06em",
  },
  subtitle: {
    maxWidth: "980px",
    color: "#cbd5e1",
    fontSize: "16px",
    lineHeight: 1.7,
  },
  statusCard: {
    padding: "20px",
    borderRadius: "26px",
    background: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(255,255,255,0.14)",
  },
  statusLabel: {
    color: "#94a3b8",
    fontSize: "12px",
    fontWeight: 900,
  },
  statusValue: {
    display: "block",
    marginTop: "10px",
    fontSize: "22px",
  },
  apiText: {
    display: "block",
    marginTop: "10px",
    color: "#bae6fd",
    fontSize: "12px",
    wordBreak: "break-all",
  },
  tabs: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    marginBottom: "14px",
  },
  tab: {
    padding: "11px 15px",
    borderRadius: "999px",
    border: "1px solid rgba(255,255,255,0.14)",
    background: "rgba(255,255,255,0.06)",
    color: "#cbd5e1",
    cursor: "pointer",
    fontWeight: 850,
  },
  tabActive: {
    background: "linear-gradient(135deg, #22d3ee, #a78bfa)",
    color: "#020617",
  },
  controls: {
    display: "grid",
    gridTemplateColumns: "minmax(260px, 1fr) 180px repeat(3, 170px)",
    gap: "10px",
    marginBottom: "18px",
  },
  input: {
    width: "100%",
    padding: "13px",
    borderRadius: "15px",
    border: "1px solid rgba(255,255,255,0.16)",
    background: "#020617",
    color: "#eaf6ff",
  },
  primaryButton: {
    padding: "13px 15px",
    borderRadius: "15px",
    border: "none",
    background: "linear-gradient(135deg, #22d3ee, #a78bfa)",
    color: "#020617",
    fontWeight: 950,
    cursor: "pointer",
  },
  secondaryButton: {
    padding: "13px 15px",
    borderRadius: "15px",
    border: "1px solid rgba(255,255,255,0.16)",
    background: "rgba(255,255,255,0.08)",
    color: "#eaf6ff",
    fontWeight: 850,
    cursor: "pointer",
  },
  pdfButton: {
    padding: "13px 15px",
    borderRadius: "15px",
    border: "1px solid rgba(34,197,94,0.35)",
    background: "linear-gradient(135deg, #22c55e, #84cc16)",
    color: "#052e16",
    fontWeight: 950,
    cursor: "pointer",
  },
  stopButton: {
    padding: "13px 15px",
    borderRadius: "15px",
    border: "1px solid rgba(248,113,113,0.35)",
    background: "rgba(127,29,29,0.45)",
    color: "#fecaca",
    fontWeight: 950,
    cursor: "pointer",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "minmax(420px, 1.25fr) minmax(320px, 0.75fr)",
    gap: "20px",
  },
  videoCard: {
    padding: "20px",
    borderRadius: "28px",
    background: "rgba(15,23,42,0.88)",
    border: "1px solid rgba(255,255,255,0.14)",
  },
  sideCard: {
    padding: "20px",
    borderRadius: "28px",
    background: "rgba(15,23,42,0.88)",
    border: "1px solid rgba(255,255,255,0.14)",
  },
  cardTitle: {
    marginTop: 0,
  },
  overlayStage: {
    position: "relative",
    width: "100%",
    minHeight: "520px",
    background: "#000",
    borderRadius: "24px",
    overflow: "hidden",
    border: "1px solid rgba(255,255,255,0.12)",
  },
  media: {
    display: "block",
    width: "100%",
    maxHeight: "76vh",
    objectFit: "contain",
    background: "#000",
  },
  overlayCanvas: {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    pointerEvents: "none",
  },
  emptyBox: {
    minHeight: "520px",
    display: "grid",
    placeItems: "center",
    color: "#94a3b8",
    textAlign: "center",
  },
  error: {
    marginTop: "14px",
    whiteSpace: "pre-wrap",
    color: "#fecaca",
    background: "rgba(127,29,29,0.35)",
    padding: "14px",
    borderRadius: "16px",
  },
  bigScore: {
    padding: "18px",
    borderRadius: "22px",
    background: "rgba(34,211,238,0.10)",
    border: "1px solid rgba(34,211,238,0.22)",
    marginBottom: "14px",
  },
  interpretation: {
    padding: "15px",
    borderRadius: "18px",
    background: "rgba(251,191,36,0.10)",
    border: "1px solid rgba(251,191,36,0.22)",
    color: "#fde68a",
    fontWeight: 850,
    lineHeight: 1.6,
    marginBottom: "14px",
  },
  metrics: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "10px",
    marginBottom: "14px",
  },
  metric: {
    padding: "13px",
    borderRadius: "16px",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.10)",
    textAlign: "center",
  },
  sectionTitle: {
    margin: "16px 0 8px",
  },
  timeline: {
    display: "grid",
    gap: "8px",
    maxHeight: "320px",
    overflow: "auto",
  },
  timelineRow: {
    display: "grid",
    gridTemplateColumns: "72px 1fr 42px",
    gap: "8px",
    alignItems: "center",
    fontSize: "12px",
  },
  barWrap: {
    height: "10px",
    borderRadius: "999px",
    background: "rgba(255,255,255,0.08)",
    overflow: "hidden",
  },
  bar: {
    height: "100%",
    borderRadius: "999px",
  },
  muted: {
    color: "#94a3b8",
  },
  methodBox: {
    marginTop: "14px",
    padding: "14px",
    borderRadius: "18px",
    background: "rgba(15,23,42,0.72)",
    border: "1px solid rgba(148,163,184,0.22)",
    display: "grid",
    gap: "10px",
  },
  formMiniGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "10px",
  },
  miniLabel: {
    display: "grid",
    gap: "6px",
    color: "#cbd5e1",
    fontSize: "12px",
    fontWeight: 800,
  },
  miniInput: {
    width: "100%",
    padding: "10px",
    borderRadius: "12px",
    border: "1px solid rgba(255,255,255,0.14)",
    background: "#020617",
    color: "#eaf6ff",
  },
  checkLine: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    color: "#dbeafe",
    fontSize: "12px",
    fontWeight: 800,
  },
  checkList: {
    display: "grid",
    gap: "8px",
    maxHeight: "290px",
    overflow: "auto",
  },
  methodCheck: {
    display: "grid",
    gap: "5px",
    padding: "10px",
    borderRadius: "14px",
    background: "rgba(255,255,255,0.055)",
    border: "1px solid rgba(255,255,255,0.10)",
    color: "#dbeafe",
    fontSize: "12px",
    lineHeight: 1.45,
  },
  details: {
    marginTop: "14px",
    color: "#cbd5e1",
  },
  json: {
    maxHeight: "280px",
    overflow: "auto",
    whiteSpace: "pre-wrap",
    background: "#020617",
    color: "#bbf7d0",
    padding: "14px",
    borderRadius: "16px",
    border: "1px solid rgba(255,255,255,0.12)",
  },
};




