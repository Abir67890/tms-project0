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
import { useEffect, useMemo, useRef, useState } from "react";
import useSharedLiveAnalysis from "../../src/hooks/useSharedLiveAnalysis";
import ActiveSensorsEngine from "../../src/modules/active-sensors/ActiveSensorsEngine";
import { useTMSVideo } from "../../src/store/TMSVideoContext";

const C = {
  bg: "#05070B",
  panel: "rgba(10,18,28,.88)",
  panelSoft: "rgba(255,255,255,.03)",
  text: "#EEF5FF",
  muted: "#9FB0C7",
  line: "rgba(255,255,255,.14)",
  accent: "#C7FF2E",
  cyan: "#58E6FF",
  green: "#00FF88",
  yellow: "#FFD166",
  orange: "#FF8A3D",
  red: "#FF1744",
  violet: "#A777FF"
};

const MATRIX_LAPLACIAN_3 = [
  [0, -1, 0],
  [-1, 4, -1],
  [0, -1, 0]
];

const MATRIX_SHARPEN_3 = [
  [0, -1, 0],
  [-1, 5, -1],
  [0, -1, 0]
];

const MATRIX_EMBOSS_3 = [
  [-2, -1, 0],
  [-1, 1, 1],
  [0, 1, 2]
];

const MATRIX_GAUSSIAN_5 = [
  [1, 4, 6, 4, 1],
  [4, 16, 24, 16, 4],
  [6, 24, 36, 24, 6],
  [4, 16, 24, 16, 4],
  [1, 4, 6, 4, 1]
];

const MATRIX_LAPLACIAN_5 = [
  [0, 0, -1, 0, 0],
  [0, -1, -2, -1, 0],
  [-1, -2, 16, -2, -1],
  [0, -1, -2, -1, 0],
  [0, 0, -1, 0, 0]
];

const MATRIX_SHARPEN_5 = [
  [0, -1, -1, -1, 0],
  [-1, 2, -4, 2, -1],
  [-1, -4, 17, -4, -1],
  [-1, 2, -4, 2, -1],
  [0, -1, -1, -1, 0]
];

const KERNEL_PRESETS = {
  laplacian: {
    label: "Laplacian edge",
    description: "Detects rapid intensity changes and reveals hard edges in the workstation scene.",
    accent: C.cyan,
    matrix: MATRIX_LAPLACIAN_3,
    divisor: 1,
    absolute: true,
    bias: 0
  },
  sharpen: {
    label: "Sharpen",
    description: "Amplifies local detail to verify labels, fabric contrast and tooling contours.",
    accent: C.accent,
    matrix: MATRIX_SHARPEN_3,
    divisor: 1,
    absolute: false,
    bias: 0
  },
  sobelX: {
    label: "Sobel X",
    description: "Measures vertical edge energy to surface columns, tools and operator silhouettes.",
    accent: C.yellow,
    matrix: [
      [-1, 0, 1],
      [-2, 0, 2],
      [-1, 0, 1]
    ],
    divisor: 1,
    absolute: true,
    bias: 0
  },
  sobelY: {
    label: "Sobel Y",
    description: "Measures horizontal edge energy to expose bench lines, shelves and seat geometry.",
    accent: C.orange,
    matrix: [
      [-1, -2, -1],
      [0, 0, 0],
      [1, 2, 1]
    ],
    divisor: 1,
    absolute: true,
    bias: 0
  },
  gaussian: {
    label: "Gaussian blur",
    description: "Smooths sensor noise and highlights broad illumination drift before thresholding.",
    accent: C.green,
    matrix: [
      [1, 2, 1],
      [2, 4, 2],
      [1, 2, 1]
    ],
    divisor: 16,
    absolute: false,
    bias: 0
  },
  emboss: {
    label: "Emboss",
    description: "Builds relief-like contrast to reveal material folds, seams and workstation depth cues.",
    accent: C.violet,
    matrix: MATRIX_EMBOSS_3,
    divisor: 1,
    absolute: false,
    bias: 128
  },
  gaussian5: {
    label: "Gaussian 5x5",
    description: "Uses a wider 5x5 Gaussian window to smooth noise and stabilize broad illumination gradients.",
    accent: "#00D4A6",
    matrix: MATRIX_GAUSSIAN_5,
    divisor: 256,
    absolute: false,
    bias: 0
  },
  laplacian5: {
    label: "Laplacian 5x5",
    description: "Expands edge detection to a 5x5 neighborhood for more robust workstation contour extraction.",
    accent: "#6EE7FF",
    matrix: MATRIX_LAPLACIAN_5,
    divisor: 1,
    absolute: true,
    bias: 0
  },
  sharpen5: {
    label: "Sharpen 5x5",
    description: "Applies a stronger 5x5 enhancement pass to reveal texture, labels and tool edges.",
    accent: "#D9FF54",
    matrix: MATRIX_SHARPEN_5,
    divisor: 1,
    absolute: false,
    bias: 0
  },
  temporalEdge3d: {
    label: "Motion edge 3x3x3",
    description:
      "Uses a spatio-temporal derivative to isolate moving contours, repeated reaches and fast wrist travel across frames.",
    accent: "#7CF3FF",
    matrix: MATRIX_LAPLACIAN_3,
    temporalKernel: [-1, 0, 1],
    temporalLabels: ["t-1", "t0", "t+1"],
    divisor: 1,
    temporalDivisor: 2,
    absolute: true,
    bias: 0
  },
  temporalShear5: {
    label: "Shear sharpen 5x5x3",
    description:
      "Emphasizes abrupt motion bursts across a 5x5x3 volume to expose repetitive handovers, wrist snaps and pick actions.",
    accent: "#C7FF2E",
    matrix: MATRIX_SHARPEN_5,
    temporalKernel: [-1, 2, -1],
    temporalLabels: ["t-1", "t0", "t+1"],
    divisor: 1,
    temporalDivisor: 4,
    absolute: true,
    bias: 0
  },
  temporalGaussian5: {
    label: "Temporal Gaussian 5x5x3",
    description:
      "Stabilizes the video volume across three frames before scoring texture, ambient drift and wholebody motion density.",
    accent: "#00F0C0",
    matrix: MATRIX_GAUSSIAN_5,
    temporalKernel: [1, 2, 1],
    temporalLabels: ["t-1", "t0", "t+1"],
    divisor: 256,
    temporalDivisor: 4,
    absolute: false,
    bias: 0
  },
  temporalEmboss3d: {
    label: "Relief motion 3x3x3",
    description:
      "Builds a motion relief volume to reveal posture transitions, fabric folds and the direction of distal upper-limb travel.",
    accent: C.violet,
    matrix: MATRIX_EMBOSS_3,
    temporalKernel: [-1, 1, 1],
    temporalLabels: ["t-1", "t0", "t+1"],
    divisor: 1,
    temporalDivisor: 3,
    absolute: false,
    bias: 128
  }
};

const WHOLEBODY_SEGMENT_LABELS = {
  neck: "Cou / tete",
  shoulders: "Epaules",
  elbows: "Coudes",
  forearms: "Avant-bras",
  wrists: "Poignets",
  hands: "Mains",
  fingers: "Doigts",
  trunk: "Tronc / dos",
  hips: "Hanches",
  knees: "Genoux",
  ankles: "Chevilles",
  feet: "Pieds",
  asymmetry: "Asymetrie"
};

const DISTAL_SEGMENTS = ["forearms", "wrists", "hands", "fingers", "ankles", "feet"];
const MAX_TEMPORAL_DEPTH = Math.max(
  ...Object.values(KERNEL_PRESETS).map((preset) => preset.temporalKernel?.length || 1)
);

function clamp(value, min = 0, max = 255) {
  return Math.max(min, Math.min(max, value));
}

function clampPercent(value, min = 0, max = 100) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return min;
  return Math.max(min, Math.min(max, numeric));
}

function firstFinite(...values) {
  for (const value of values) {
    const numeric = Number(value);
    if (Number.isFinite(numeric)) {
      return numeric;
    }
  }

  return 0;
}

function getRiskColor(score) {
  if (score >= 70) return C.red;
  if (score >= 45) return C.orange;
  return C.green;
}

function getReliabilityColor(score) {
  if (score >= 80) return C.green;
  if (score >= 55) return C.yellow;
  return C.orange;
}

function buildPriority(score) {
  if (score >= 75) return "P1";
  if (score >= 50) return "P2";
  return "P3";
}

function humanizeSegment(segment) {
  return WHOLEBODY_SEGMENT_LABELS[segment] || String(segment || "segment");
}

function ensureCanvas(ref, width, height) {
  if (!ref.current) {
    ref.current = document.createElement("canvas");
  }

  if (ref.current.width !== width) ref.current.width = width;
  if (ref.current.height !== height) ref.current.height = height;

  return ref.current;
}

function computeFrameMetrics(video, workCanvasRef) {
  const width = 180;
  const height = 100;
  const canvas = ensureCanvas(workCanvasRef, width, height);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  try {
    ctx.drawImage(video, 0, 0, width, height);
  } catch {
    return null;
  }

  const data = ctx.getImageData(0, 0, width, height).data;

  let sum = 0;
  let sumSq = 0;
  let glare = 0;
  let dark = 0;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;

    sum += y;
    sumSq += y * y;

    if (y > 230) glare++;
    if (y < 35) dark++;
  }

  const n = width * height;
  const brightness = Math.round(sum / n);
  const variance = sumSq / n - brightness * brightness;
  const contrast = Math.round(Math.sqrt(Math.max(0, variance)));
  const glarePercent = Number(((glare / n) * 100).toFixed(1));
  const darkPercent = Number(((dark / n) * 100).toFixed(1));

  const visualRisk = Math.min(
    100,
    Math.round(
      (brightness < 90 ? 25 : 0) +
        (brightness > 220 ? 22 : 0) +
        (contrast < 35 ? 18 : 0) +
        glarePercent * 4 +
        darkPercent * 0.8
    )
  );

  return {
    brightness,
    contrast,
    glarePercent,
    darkPercent,
    visualRisk
  };
}

function captureVideoFrame(video, sampleWidth, sourceCanvasRef) {
  const width = sampleWidth;
  const height = Math.max(72, Math.round((sampleWidth * 9) / 16));
  const sourceCanvas = ensureCanvas(sourceCanvasRef, width, height);
  const sourceCtx = sourceCanvas.getContext("2d", { willReadFrequently: true });

  try {
    sourceCtx.drawImage(video, 0, 0, width, height);
  } catch {
    return null;
  }

  const sourceImage = sourceCtx.getImageData(0, 0, width, height);
  const grayscale = new Float32Array(width * height);

  for (let i = 0, p = 0; i < sourceImage.data.length; i += 4, p++) {
    grayscale[p] =
      0.2126 * sourceImage.data[i] +
      0.7152 * sourceImage.data[i + 1] +
      0.0722 * sourceImage.data[i + 2];
  }

  return {
    width,
    height,
    sourceImage,
    grayscale
  };
}

function buildKernelVolumeLabel(preset) {
  if (!preset?.matrix?.length) return "0x0";
  const spatialSize = preset.matrix.length;
  const depth = preset.temporalKernel?.length || 1;
  return depth > 1 ? `${spatialSize}x${spatialSize}x${depth}` : `${spatialSize}x${spatialSize}`;
}

function appendTemporalFrame(temporalFramesRef, grayscale) {
  const snapshot = new Float32Array(grayscale.length);
  snapshot.set(grayscale);

  const nextFrames = [...(temporalFramesRef.current || []), snapshot].slice(-MAX_TEMPORAL_DEPTH);
  temporalFramesRef.current = nextFrames;

  return nextFrames;
}

function getTemporalWindow(frames, depth) {
  if (!frames.length) return [];

  const window = frames.slice(-depth);
  const padded = window.slice();

  while (padded.length < depth) {
    padded.unshift(padded[0]);
  }

  return padded;
}

function runKernelAnalysis({
  video,
  presetKey,
  strength,
  sampleWidth,
  sourceCanvasRef,
  previewCanvasRef,
  temporalFramesRef
}) {
  const preset = KERNEL_PRESETS[presetKey] || KERNEL_PRESETS.laplacian;
  const captured = captureVideoFrame(video, sampleWidth, sourceCanvasRef);

  if (!captured) {
    return null;
  }

  const { width, height, sourceImage, grayscale } = captured;
  const isTemporal = Array.isArray(preset.temporalKernel) && preset.temporalKernel.length > 1;
  const temporalDepth = isTemporal ? preset.temporalKernel.length : 1;
  const bufferedFrames = appendTemporalFrame(temporalFramesRef, grayscale);
  const temporalWindow = isTemporal ? getTemporalWindow(bufferedFrames, temporalDepth) : [grayscale];
  const kernelSize = preset.matrix.length;
  const kernelRadius = Math.floor(kernelSize / 2);
  const output = new Uint8ClampedArray(sourceImage.data.length);
  const threshold = isTemporal ? 34 : 42;

  let sumAbs = 0;
  let peakAbs = 0;
  let activePixels = 0;
  let hotspotX = 0;
  let hotspotY = 0;
  let centerEnergy = 0;
  let borderEnergy = 0;
  let temporalDiffSum = 0;
  let temporalVarianceSum = 0;

  if (isTemporal && temporalWindow.length > 1) {
    for (let index = 0; index < grayscale.length; index++) {
      let localMean = 0;

      for (let frameIndex = 0; frameIndex < temporalWindow.length; frameIndex++) {
        localMean += temporalWindow[frameIndex][index];

        if (frameIndex > 0) {
          temporalDiffSum += Math.abs(
            temporalWindow[frameIndex][index] - temporalWindow[frameIndex - 1][index]
          );
        }
      }

      localMean /= temporalWindow.length;

      let localVariance = 0;
      for (let frameIndex = 0; frameIndex < temporalWindow.length; frameIndex++) {
        const drift = temporalWindow[frameIndex][index] - localMean;
        localVariance += drift * drift;
      }

      temporalVarianceSum += localVariance / temporalWindow.length;
    }
  }

  for (let y = kernelRadius; y < height - kernelRadius; y++) {
    for (let x = kernelRadius; x < width - kernelRadius; x++) {
      let raw = 0;

      for (let frameIndex = 0; frameIndex < temporalWindow.length; frameIndex++) {
        const frame = temporalWindow[frameIndex];
        const temporalWeight = isTemporal ? preset.temporalKernel[frameIndex] : 1;

        if (!temporalWeight) continue;

        for (let ky = -kernelRadius; ky <= kernelRadius; ky++) {
          for (let kx = -kernelRadius; kx <= kernelRadius; kx++) {
            const weight = preset.matrix[ky + kernelRadius][kx + kernelRadius];
            const sample = frame[(y + ky) * width + (x + kx)];
            raw += sample * weight * temporalWeight;
          }
        }
      }

      raw = raw / (preset.divisor * (preset.temporalDivisor || 1));
      const signed = raw * strength;
      const visual = preset.absolute ? Math.abs(signed) + preset.bias : signed + preset.bias;
      const clampedValue = clamp(Math.round(visual));
      const absValue = Math.min(255, Math.abs(signed));
      const pixelIndex = (y * width + x) * 4;

      output[pixelIndex] = clampedValue;
      output[pixelIndex + 1] = clampedValue;
      output[pixelIndex + 2] = clampedValue;
      output[pixelIndex + 3] = 255;

      sumAbs += absValue;
      peakAbs = Math.max(peakAbs, absValue);

      if (absValue >= threshold) {
        activePixels++;
        hotspotX += x;
        hotspotY += y;
      }

      if (x > width * 0.28 && x < width * 0.72 && y > height * 0.2 && y < height * 0.8) {
        centerEnergy += absValue;
      } else {
        borderEnergy += absValue;
      }
    }
  }

  const previewCanvas = previewCanvasRef.current;
  if (previewCanvas) {
    previewCanvas.width = width;
    previewCanvas.height = height;
    const previewCtx = previewCanvas.getContext("2d");
    previewCtx.putImageData(new ImageData(output, width, height), 0, 0);
  }

  const pixelCount = width * height;
  const pairCount = Math.max(0, temporalWindow.length - 1);
  const activationMean = Number((sumAbs / pixelCount).toFixed(1));
  const hotspotPercent = Number(((activePixels / pixelCount) * 100).toFixed(1));
  const centerBias = Number(
    ((centerEnergy + borderEnergy) > 0 ? (centerEnergy / (centerEnergy + borderEnergy)) * 100 : 50).toFixed(1)
  );
  const motionDensity =
    isTemporal && pairCount
      ? Number(Math.min(100, (temporalDiffSum / (pixelCount * pairCount)) * 1.9).toFixed(1))
      : 0;
  const temporalStd = isTemporal ? Math.sqrt(temporalVarianceSum / pixelCount) : 0;
  const temporalCoherence = isTemporal
    ? Number(Math.max(0, 100 - Math.min(100, temporalStd * 1.4 + hotspotPercent * 0.22)).toFixed(1))
    : null;
  const depthResponse = isTemporal
    ? Math.min(100, Math.round(activationMean * 0.34 + motionDensity * 0.46 + hotspotPercent * 0.52))
    : null;
  const textureLoad = Math.min(
    100,
    Math.round(
      activationMean * 0.38 +
        hotspotPercent * 1.1 +
        peakAbs * 0.07 +
        motionDensity * 0.32 +
        (isTemporal ? 8 : 0) +
        (sampleWidth >= 224 ? 5 : 0)
    )
  );
  const temporalCoverage = Math.min(100, Math.round((bufferedFrames.length / temporalDepth) * 100));

  return {
    presetKey,
    kernelLabel: preset.label,
    activationMean,
    activationPeak: Math.round(peakAbs),
    hotspotPercent,
    textureLoad,
    centerBias,
    hotspotCenterX: activePixels ? hotspotX / activePixels / width : 0.5,
    hotspotCenterY: activePixels ? hotspotY / activePixels / height : 0.5,
    isTemporal,
    kernelVolume: buildKernelVolumeLabel(preset),
    temporalWindow: temporalDepth,
    temporalCoverage,
    bufferReady: bufferedFrames.length >= temporalDepth,
    motionDensity,
    temporalCoherence,
    depthResponse,
    statusLabel: isTemporal
      ? bufferedFrames.length >= temporalDepth
        ? "3D volume ready"
        : `Warming 3D volume ${bufferedFrames.length}/${temporalDepth}`
      : "2D spatial kernel"
  };
}

function buildWholebodySegments(videoState, sharedContext) {
  const heatmap = videoState?.analysis?.heatmap || videoState?.summary?.heatmap || {};
  const directSegments = Object.entries(heatmap)
    .filter(([segment, value]) => WHOLEBODY_SEGMENT_LABELS[segment] && Number(value) > 0)
    .map(([segment, value]) => ({
      segment,
      label: humanizeSegment(segment),
      score: Math.round(clampPercent(value)),
      priority: buildPriority(Number(value)),
      isDistal: DISTAL_SEGMENTS.includes(segment)
    }))
    .sort((left, right) => right.score - left.score);

  if (directSegments.length) {
    return directSegments;
  }

  const sharedSegments = Array.isArray(sharedContext?.topSegments)
    ? sharedContext.topSegments
        .map((segment) => {
          const key = segment?.segment || segment?.key || "";
          const score = Math.round(clampPercent(segment?.segment_score || segment?.score || 0));

          return {
            segment: key,
            label: segment?.label_fr || humanizeSegment(key),
            score,
            priority: segment?.priority || buildPriority(score),
            isDistal: DISTAL_SEGMENTS.includes(key)
          };
        })
        .filter((segment) => segment.label && segment.score > 0)
        .sort((left, right) => right.score - left.score)
    : [];

  if (sharedSegments.length) {
    return sharedSegments;
  }

  return Object.entries(videoState?.segmentRisks || {})
    .filter(([segment, value]) => WHOLEBODY_SEGMENT_LABELS[segment] && Number(value) > 0)
    .map(([segment, value]) => ({
      segment,
      label: humanizeSegment(segment),
      score: Math.round(clampPercent(value)),
      priority: buildPriority(Number(value)),
      isDistal: DISTAL_SEGMENTS.includes(segment)
    }))
    .sort((left, right) => right.score - left.score);
}

function buildDistalDetailRows(videoState) {
  const details = videoState?.analysis?.detailed_segments || {};

  return Object.entries(details)
    .filter(([segment, value]) => DISTAL_SEGMENTS.includes(segment) && value && typeof value === "object")
    .map(([segment, value]) => {
      const helpers = [];
      const leftScore = Number(value.left_score);
      const rightScore = Number(value.right_score);
      const leftAngle = Number(value.left_angle);
      const rightAngle = Number(value.right_angle);
      const handConfidence = Number(value.hand_keypoint_confidence);
      const leftPinch = Number(value.left_pinch_ratio);
      const rightPinch = Number(value.right_pinch_ratio);

      if (Number.isFinite(leftScore) || Number.isFinite(rightScore)) {
        helpers.push(
          `G ${Number.isFinite(leftScore) ? leftScore.toFixed(1) : "--"} / D ${
            Number.isFinite(rightScore) ? rightScore.toFixed(1) : "--"
          }`
        );
      }

      if (Number.isFinite(leftAngle) || Number.isFinite(rightAngle)) {
        helpers.push(
          `angle G ${Number.isFinite(leftAngle) ? leftAngle.toFixed(1) : "--"} deg - angle D ${
            Number.isFinite(rightAngle) ? rightAngle.toFixed(1) : "--"
          } deg`
        );
      }

      if (Number.isFinite(leftPinch) || Number.isFinite(rightPinch)) {
        helpers.push(
          `pinch G ${Number.isFinite(leftPinch) ? leftPinch.toFixed(2) : "--"} - pinch D ${
            Number.isFinite(rightPinch) ? rightPinch.toFixed(2) : "--"
          }`
        );
      }

      if (Number.isFinite(handConfidence)) {
        helpers.push(`confidence main ${Math.round(handConfidence * 100)}%`);
      }

      const score = Math.round(
        clampPercent(
          firstFinite(value.score, Math.max(leftScore || 0, rightScore || 0))
        )
      );

      return {
        id: segment,
        label: humanizeSegment(segment),
        score,
        helper: helpers.join(" - ")
      };
    })
    .filter((row) => row.score > 0 || row.helper)
    .sort((left, right) => right.score - left.score);
}

function Metric({ label, value, color = C.cyan, helper }) {
  return (
    <div
      style={{
        border: `1px solid ${C.line}`,
        background: "rgba(255,255,255,.045)",
        borderRadius: 18,
        padding: 12
      }}
    >
      <div style={{ color: C.muted, fontSize: 11, fontWeight: 900, textTransform: "uppercase" }}>
        {label}
      </div>
      <div style={{ marginTop: 7, color, fontSize: 26, fontWeight: 950 }}>{value}</div>
      {helper ? (
        <div style={{ marginTop: 6, color: C.muted, fontSize: 12, lineHeight: 1.45 }}>{helper}</div>
      ) : null}
    </div>
  );
}

function SectionCard({ title, children, footer }) {
  return (
    <div
      style={{
        border: `1px solid ${C.line}`,
        background: C.panelSoft,
        borderRadius: 22,
        padding: 14
      }}
    >
      <div
        style={{
          fontSize: 12,
          color: C.accent,
          fontWeight: 900,
          letterSpacing: ".12em",
          textTransform: "uppercase"
        }}
      >
        {title}
      </div>
      <div style={{ marginTop: 10 }}>{children}</div>
      {footer ? (
        <div style={{ marginTop: 12, color: C.muted, fontSize: 12, lineHeight: 1.5 }}>{footer}</div>
      ) : null}
    </div>
  );
}

function KernelMatrix({ presetKey }) {
  const preset = KERNEL_PRESETS[presetKey] || KERNEL_PRESETS.laplacian;
  const size = preset.matrix.length;
  const isTemporal = Array.isArray(preset.temporalKernel) && preset.temporalKernel.length > 1;
  const slices = isTemporal
    ? preset.temporalKernel.map((temporalWeight, index) => ({
        label: preset.temporalLabels?.[index] || `t${index + 1}`,
        matrix: preset.matrix.map((row) => row.map((value) => value * temporalWeight))
      }))
    : [
        {
          label: "Spatial slice",
          matrix: preset.matrix
        }
      ];
  const minHeight = size === 5 ? (isTemporal ? 28 : 42) : isTemporal ? 34 : 52;
  const fontSize = size === 5 ? (isTemporal ? 11 : 13) : isTemporal ? 12 : 15;

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          color: C.muted,
          fontSize: 12
        }}
      >
        <span>{isTemporal ? "3D spatio-temporal kernel" : "2D spatial kernel"}</span>
        <span>{buildKernelVolumeLabel(preset)}</span>
      </div>

      {isTemporal ? (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {preset.temporalKernel.map((weight, index) => (
            <span key={`${presetKey}-temporal-${index}`} style={pillStyle(weight === 0 ? C.muted : preset.accent)}>
              {(preset.temporalLabels?.[index] || `t${index + 1}`) + ` - ${weight}`}
            </span>
          ))}
        </div>
      ) : null}

      <div style={{ display: "grid", gap: 10 }}>
        {slices.map((slice, sliceIndex) => (
          <div
            key={`${presetKey}-slice-${sliceIndex}`}
            style={{
              border: `1px solid ${C.line}`,
              background: "rgba(255,255,255,.025)",
              borderRadius: 16,
              padding: 10
            }}
          >
            {isTemporal ? (
              <div style={{ color: C.muted, fontSize: 11, fontWeight: 800, marginBottom: 8 }}>{slice.label}</div>
            ) : null}

            <div style={{ display: "grid", gridTemplateColumns: `repeat(${size}, 1fr)`, gap: 6 }}>
              {slice.matrix.flat().map((value, index) => (
                <div
                  key={`${presetKey}-${sliceIndex}-${index}`}
                  style={{
                    border: `1px solid ${C.line}`,
                    background: "rgba(255,255,255,.035)",
                    borderRadius: 10,
                    minHeight,
                    display: "grid",
                    placeItems: "center",
                    fontWeight: 900,
                    fontSize,
                    color: value === 0 ? C.text : value > 0 ? preset.accent : C.orange
                  }}
                >
                  {value}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SliderField({ label, value, min, max, step, onChange, suffix }) {
  return (
    <label style={{ display: "grid", gap: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <span style={{ color: C.text, fontWeight: 700 }}>{label}</span>
        <span style={{ color: C.muted, fontSize: 13 }}>
          {value}
          {suffix}
        </span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={onChange} style={{ width: "100%" }} />
    </label>
  );
}

export default function TMSMultiSourceEnvironmentPage() {
  const videoRef = useRef(null);
  const overlayRef = useRef(null);
  const streamRef = useRef(null);
  const loopRef = useRef(null);
  const metricsCanvasRef = useRef(null);
  const sourceCanvasRef = useRef(null);
  const convolutionPreviewRef = useRef(null);
  const frameCounterRef = useRef(0);
  const temporalFramesRef = useRef([]);
  const kernelKeyRef = useRef("laplacian");
  const kernelStrengthRef = useRef(1.2);
  const sampleWidthRef = useRef(192);
  const kernelMetricsRef = useRef(null);

  const { videoState, uploadAndAnalyzeVideo, resetVideoAnalysis, hasAnalysis } = useTMSVideo();
  const { sharedContext, loading } = useSharedLiveAnalysis();

  const [status, setStatus] = useState("Camera stopped");
  const [isLive, setIsLive] = useState(false);
  const [metrics, setMetrics] = useState(null);
  const [kernelMetrics, setKernelMetrics] = useState(null);
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState("");
  const [kernelKey, setKernelKey] = useState("laplacian");
  const [kernelStrength, setKernelStrength] = useState(1.2);
  const [sampleWidth, setSampleWidth] = useState(192);

  const kernelPreset = KERNEL_PRESETS[kernelKey] || KERNEL_PRESETS.laplacian;
  const wholebodySegments = useMemo(() => buildWholebodySegments(videoState, sharedContext), [videoState, sharedContext]);
  const distalDetails = useMemo(() => buildDistalDetailRows(videoState), [videoState]);
  const distalSegments = wholebodySegments.filter((segment) => segment.isDistal).slice(0, 4);
  const topWholebodySegment = wholebodySegments[0] || null;
  const topDistalSegment = distalSegments[0] || distalDetails[0] || null;
  const wholebodyReliability = Math.round(
    clampPercent(firstFinite(videoState?.kpis?.confidence, sharedContext?.reliabilityScore, 0))
  );
  const wholebodyRisk = Math.round(
    clampPercent(firstFinite(videoState?.kpis?.globalRisk, sharedContext?.globalRisk, topWholebodySegment?.score, 0))
  );
  const reliabilityColor = getReliabilityColor(wholebodyReliability);
  const riskColor = getRiskColor(metrics?.visualRisk || 0);
  const textureColor = getRiskColor(kernelMetrics?.textureLoad || 0);
  const analysisBusy = videoState.analysisStatus === "uploading" || videoState.analysisStatus === "analyzing";
  const wholebodySource = hasAnalysis
    ? videoState.poseEngine || "MMPose wholebody"
    : sharedContext?.hasData
      ? sharedContext?.state || "Shared wholebody context"
      : "Awaiting video";
  const analysisMessage =
    videoState.analysisStatus === "uploading"
      ? "Uploading video to the backend."
      : videoState.analysisStatus === "analyzing"
        ? "Running MMPose wholebody analysis with wrists and distal segments."
        : videoState.analysisStatus === "error"
          ? videoState.error || "Wholebody analysis failed."
          : hasAnalysis
            ? videoState.measurementOrigin === "proxy"
              ? "Wholebody data loaded with proxy fallback. Install the runtime for the finest wrist and finger detail."
              : "Wholebody analysis synced across pages. Distal upper-limb scores are now live."
            : sharedContext?.hasData
              ? "Shared wholebody data is available from the latest analyzed video."
              : "Upload a video to populate reliable wholebody, wrist, hand and finger detection.";

  useEffect(() => {
    kernelKeyRef.current = kernelKey;
  }, [kernelKey]);

  useEffect(() => {
    kernelStrengthRef.current = kernelStrength;
  }, [kernelStrength]);

  useEffect(() => {
    sampleWidthRef.current = sampleWidth;
  }, [sampleWidth]);

  useEffect(() => {
    temporalFramesRef.current = [];
    kernelMetricsRef.current = null;
    setKernelMetrics(null);
  }, [kernelKey, sampleWidth]);

  async function refreshCameras() {
    try {
      const temp = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      temp.getTracks().forEach((track) => track.stop());

      const all = await navigator.mediaDevices.enumerateDevices();
      const cams = all.filter((device) => device.kind === "videoinput");

      setDevices(cams);
      setSelectedDevice((current) => current || cams[0]?.deviceId || "");
      setStatus(`${cams.length} camera detected`);
    } catch {
      setStatus("Camera permission refused or unavailable");
    }
  }

  async function startCamera() {
    try {
      stopCamera();

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          deviceId: selectedDevice ? { exact: selectedDevice } : undefined,
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 }
        },
        audio: false
      });

      streamRef.current = stream;

      const video = videoRef.current;
      video.srcObject = stream;
      video.muted = true;
      video.playsInline = true;

      await safeVideoPlay(video);

      temporalFramesRef.current = [];
      kernelMetricsRef.current = null;
      frameCounterRef.current = 0;
      setIsLive(true);
      setStatus("Camera live direct active");
      startAnalysisLoop();
    } catch (error) {
      setStatus("Cannot start camera: " + error.message);
    }
  }

  function stopCamera() {
    setIsLive(false);

    if (loopRef.current) {
      cancelAnimationFrame(loopRef.current);
      loopRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    temporalFramesRef.current = [];
    setStatus("Camera stopped");
  }

  async function handleWholebodyUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    setStatus(`Uploading ${file.name} for wholebody analysis`);

    const result = await uploadAndAnalyzeVideo(file, {
      operator: "ERGOAI operator",
      station: "Multi-source environment",
      scenario: "mmpose-wholebody-env-kernel-3d"
    });

    if (result) {
      setStatus("Wholebody MMPose analysis synchronized");
      return;
    }

    setStatus("Wholebody analysis failed");
  }

  function drawOverlay(nextMetrics, nextKernelMetrics) {
    const canvas = overlayRef.current;
    const video = videoRef.current;

    if (!canvas || !video) return;

    const box = canvas.getBoundingClientRect();
    canvas.width = Math.max(320, Math.round(box.width || 640));
    canvas.height = Math.max(220, Math.round(box.height || 420));

    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;
    const visualRisk = nextMetrics?.visualRisk || 0;
    const textureLoad = nextKernelMetrics?.textureLoad || 0;
    const topDistalLabel = topDistalSegment
      ? `${topDistalSegment.label} ${topDistalSegment.score}/100`
      : "No distal segment synced";

    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(88,230,255,.35)";
    ctx.lineWidth = 2;

    for (let x = 0; x < width; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    for (let y = 0; y < height; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    const glareAlpha = Math.min(0.55, (nextMetrics?.glarePercent || 0) * 0.035);
    const g1 = ctx.createRadialGradient(width * 0.72, height * 0.28, 10, width * 0.72, height * 0.28, width * 0.45);
    g1.addColorStop(0, `rgba(255,209,102,${glareAlpha})`);
    g1.addColorStop(1, "rgba(255,209,102,0)");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = getRiskColor(Math.round((visualRisk + textureLoad) / 2));
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(18, 18, width - 36, height - 36);
    ctx.setLineDash([]);

    if (nextKernelMetrics) {
      const cx = nextKernelMetrics.hotspotCenterX * width;
      const cy = nextKernelMetrics.hotspotCenterY * height;
      const radius = Math.max(20, Math.min(72, 14 + nextKernelMetrics.hotspotPercent * 1.2));

      ctx.beginPath();
      ctx.strokeStyle = "rgba(199,255,46,.95)";
      ctx.lineWidth = 3;
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.fillStyle = "rgba(199,255,46,.22)";
      ctx.arc(cx, cy, radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "rgba(0,0,0,.66)";
    ctx.fillRect(18, height - 102, Math.min(760, width - 36), 84);

    ctx.fillStyle = C.text;
    ctx.font = "800 14px Inter, Arial";
    ctx.fillText(`Live environment scan - visual risk ${visualRisk}/100 - wholebody ${wholebodyRisk}/100`, 34, height - 66);
    ctx.font = "700 12px Inter, Arial";
    ctx.fillStyle = C.muted;
    ctx.fillText(
      `Kernel ${nextKernelMetrics?.kernelLabel || "idle"} (${nextKernelMetrics?.kernelVolume || buildKernelVolumeLabel(kernelPreset)}) - texture ${textureLoad}/100 - motion ${nextKernelMetrics?.motionDensity ?? 0}/100`,
      34,
      height - 42
    );
    ctx.fillText(`Distal focus ${topDistalLabel} - ${nextKernelMetrics?.statusLabel || "standby"}`, 34, height - 22);
  }

  function startAnalysisLoop() {
    const tick = () => {
      const video = videoRef.current;

      if (video && video.videoWidth && video.videoHeight) {
        const nextMetrics = computeFrameMetrics(video, metricsCanvasRef);

        if (nextMetrics) {
          setMetrics(nextMetrics);

          let nextKernelMetrics = kernelMetricsRef.current;
          frameCounterRef.current += 1;

          if (frameCounterRef.current % 2 === 0) {
            nextKernelMetrics = runKernelAnalysis({
              video,
              presetKey: kernelKeyRef.current,
              strength: kernelStrengthRef.current,
              sampleWidth: sampleWidthRef.current,
              sourceCanvasRef,
              previewCanvasRef: convolutionPreviewRef,
              temporalFramesRef
            });

            if (nextKernelMetrics) {
              kernelMetricsRef.current = nextKernelMetrics;
              setKernelMetrics(nextKernelMetrics);
            }
          }

          drawOverlay(nextMetrics, nextKernelMetrics);
        }
      }

      loopRef.current = requestAnimationFrame(tick);
    };

    loopRef.current = requestAnimationFrame(tick);
  }

  useEffect(() => {
    refreshCameras();

    return () => {
      stopCamera();
    };
  }, []);

  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at 12% 8%, rgba(88,230,255,.14), transparent 30%), radial-gradient(circle at 86% 10%, rgba(199,255,46,.10), transparent 30%), linear-gradient(135deg,#05070B,#071014 55%,#020407)",
        color: C.text,
        fontFamily: "Inter, Segoe UI, Arial, sans-serif",
        padding: 16
      }}
    >
      <section
        style={{
          border: `1px solid ${C.line}`,
          background: C.panel,
          borderRadius: 28,
          padding: 18,
          marginBottom: 16,
          boxShadow: "0 24px 90px rgba(0,0,0,.42)"
        }}
      >
        <div style={{ color: C.accent, fontSize: 11, fontWeight: 950, letterSpacing: ".16em" }}>
          ERGOAI - MULTISOURCE CAMERA + 3D CONVOLUTION + WHOLEBODY
        </div>

        <h1 style={{ margin: "10px 0 0", fontSize: "clamp(32px,5vw,60px)", lineHeight: 0.95 }}>
          Live camera + 3D kernels
        </h1>

        <p style={{ margin: "12px 0 0", maxWidth: 980, color: C.muted, lineHeight: 1.6 }}>
          This station now combines 2D and 3D spatio-temporal kernels on live video with a shared MMPose wholebody
          bridge, so wrists, hands, fingers and all body segments can be reviewed from a real analyzed video source.
        </p>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
          <span style={pillStyle(kernelPreset.temporalKernel ? C.accent : C.cyan)}>
            {kernelPreset.temporalKernel ? "3D spatio-temporal kernel" : "2D spatial kernel"}
          </span>
          <span style={pillStyle(reliabilityColor)}>Wholebody reliability {wholebodyReliability}/100</span>
          <span style={pillStyle(topDistalSegment ? C.orange : C.muted)}>
            Distal focus {topDistalSegment ? topDistalSegment.label : "Awaiting wrists"}
          </span>
          <span style={pillStyle(hasAnalysis ? C.green : C.yellow)}>{wholebodySource}</span>
        </div>
      </section>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0,1.35fr) minmax(340px,430px)",
          gap: 16,
          alignItems: "start"
        }}
      >
        <div
          style={{
            border: `1px solid ${C.line}`,
            background: C.panel,
            borderRadius: 28,
            overflow: "hidden"
          }}
        >
          <div
            style={{
              position: "relative",
              height: "72vh",
              minHeight: 520,
              background: "#020608"
            }}
          >
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover"
              }}
            />

            <canvas
              ref={overlayRef}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                pointerEvents: "none",
                zIndex: 5
              }}
            />

            <div
              style={{
                position: "absolute",
                left: 16,
                top: 16,
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
                zIndex: 8
              }}
            >
              <span style={pillStyle(isLive ? C.green : C.orange)}>
                {isLive ? "LIVE CAMERA ON" : "LIVE CAMERA OFF"}
              </span>
              <span style={pillStyle(riskColor)}>Visual risk {metrics?.visualRisk ?? "--"}/100</span>
              <span style={pillStyle(textureColor)}>Texture load {kernelMetrics?.textureLoad ?? "--"}/100</span>
              <span style={pillStyle(kernelPreset.temporalKernel ? C.accent : C.cyan)}>
                {kernelMetrics?.kernelVolume || buildKernelVolumeLabel(kernelPreset)}
              </span>
              <span style={pillStyle(C.cyan)}>{status}</span>
            </div>
          </div>

          <div
            style={{
              padding: 14,
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              borderTop: `1px solid ${C.line}`
            }}
          >
            <select value={selectedDevice} onChange={(event) => setSelectedDevice(event.target.value)} style={inputStyle(280)}>
              {devices.map((device, index) => (
                <option key={device.deviceId} value={device.deviceId}>
                  {device.label || `Camera ${index + 1}`}
                </option>
              ))}
            </select>

            <button type="button" onClick={refreshCameras} style={buttonStyle()}>
              Refresh cameras
            </button>

            <button type="button" onClick={startCamera} style={buttonStyle(C.green)}>
              Start live direct
            </button>

            <button type="button" onClick={stopCamera} style={buttonStyle(C.red)}>
              Stop camera
            </button>
          </div>
        </div>

        <aside
          style={{
            display: "grid",
            gap: 14
          }}
        >
          <SectionCard title="Live metrics">
            <div style={{ display: "grid", gap: 10 }}>
              <Metric label="Brightness" value={metrics?.brightness ?? "--"} color={C.cyan} />
              <Metric label="Contrast" value={metrics?.contrast ?? "--"} color={C.green} />
              <Metric label="Glare" value={metrics ? `${metrics.glarePercent}%` : "--"} color={C.yellow} />
              <Metric label="Dark zones" value={metrics ? `${metrics.darkPercent}%` : "--"} color={C.orange} />
              <Metric label="Visual risk" value={metrics ? `${metrics.visualRisk}/100` : "--"} color={riskColor} />
            </div>
          </SectionCard>

          <SectionCard title="Kernel controls" footer={kernelPreset.description}>
            <div style={{ display: "grid", gap: 14 }}>
              <label style={{ display: "grid", gap: 8 }}>
                <span style={{ color: C.text, fontWeight: 700 }}>Active kernel</span>
                <select value={kernelKey} onChange={(event) => setKernelKey(event.target.value)} style={inputStyle()}>
                  {Object.entries(KERNEL_PRESETS).map(([key, preset]) => (
                    <option key={key} value={key}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </label>

              <SliderField
                label="Kernel strength"
                value={kernelStrength}
                min={0.6}
                max={2.4}
                step={0.1}
                suffix="x"
                onChange={(event) => setKernelStrength(Number(event.target.value))}
              />

              <SliderField
                label="Sample width"
                value={sampleWidth}
                min={128}
                max={256}
                step={16}
                suffix=" px"
                onChange={(event) => setSampleWidth(Number(event.target.value))}
              />

              <KernelMatrix presetKey={kernelKey} />
            </div>
          </SectionCard>

          <SectionCard title="Convolution preview">
            <div
              style={{
                border: `1px solid ${C.line}`,
                borderRadius: 18,
                overflow: "hidden",
                background: "#020608"
              }}
            >
              <canvas
                ref={convolutionPreviewRef}
                style={{
                  display: "block",
                  width: "100%",
                  aspectRatio: "16 / 9",
                  background: "linear-gradient(135deg, rgba(88,230,255,.08), rgba(0,0,0,.3))"
                }}
              />
            </div>
          </SectionCard>

          <SectionCard title="Kernel metrics">
            <div style={{ display: "grid", gap: 10 }}>
              <Metric
                label="Mean activation"
                value={kernelMetrics ? kernelMetrics.activationMean : "--"}
                color={kernelPreset.accent}
                helper="Average absolute response after convolution."
              />
              <Metric
                label="Peak response"
                value={kernelMetrics ? kernelMetrics.activationPeak : "--"}
                color={C.yellow}
                helper="Strongest local edge or texture transition."
              />
              <Metric
                label="Hotspots"
                value={kernelMetrics ? `${kernelMetrics.hotspotPercent}%` : "--"}
                color={C.orange}
                helper="Pixels above the activation threshold."
              />
              <Metric
                label="Texture load"
                value={kernelMetrics ? `${kernelMetrics.textureLoad}/100` : "--"}
                color={textureColor}
                helper="Composite signal from activation, hotspots, motion and peak energy."
              />
              <Metric
                label="Motion density"
                value={kernelMetrics ? `${kernelMetrics.motionDensity}/100` : "--"}
                color={C.violet}
                helper="Temporal motion intensity across the buffered frame volume."
              />
              <Metric
                label="Temporal coherence"
                value={kernelMetrics?.temporalCoherence != null ? `${kernelMetrics.temporalCoherence}%` : "--"}
                color={C.cyan}
                helper="Stability of the spatio-temporal response over the 3D window."
              />
              <Metric
                label="Depth response"
                value={kernelMetrics?.depthResponse != null ? `${kernelMetrics.depthResponse}/100` : "--"}
                color={C.green}
                helper="3D kernel response that combines motion, activation and hotspot energy."
              />
              <Metric
                label="Window coverage"
                value={kernelMetrics ? `${kernelMetrics.temporalCoverage}%` : "--"}
                color={C.yellow}
                helper={kernelMetrics?.statusLabel || "Ready state of the temporal buffer."}
              />
              <Metric
                label="Center bias"
                value={kernelMetrics ? `${kernelMetrics.centerBias}%` : "--"}
                color={C.cyan}
                helper="How much of the kernel energy is concentrated near the center of the scene."
              />
            </div>
          </SectionCard>

          <SectionCard
            title="Wholebody bridge"
            footer={
              videoState.measurementOrigin === "proxy"
                ? "Proxy fallback is active. For the finest wrist and finger keypoints, keep the MMPose wholebody runtime available on the server."
                : "Wholebody analysis is shared across pages. Environmental kernels stay client-side while body segments come from the analyzed video."
            }
          >
            <div style={{ display: "grid", gap: 12 }}>
              <label style={{ display: "grid", gap: 8 }}>
                <span style={{ color: C.text, fontWeight: 700 }}>Analyze a video with MMPose wholebody</span>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleWholebodyUpload}
                  disabled={analysisBusy}
                  style={fileInputStyle()}
                />
              </label>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button type="button" onClick={resetVideoAnalysis} style={buttonStyle(C.orange)}>
                  Reset shared analysis
                </button>
                <span style={pillStyle(hasAnalysis ? C.green : loading ? C.yellow : C.muted)}>
                  {analysisBusy ? "Analysis running" : hasAnalysis ? "Wholebody synced" : loading ? "Checking history" : "Waiting video"}
                </span>
              </div>

              <div style={{ color: C.muted, fontSize: 12, lineHeight: 1.6 }}>{analysisMessage}</div>

              <div style={{ display: "grid", gap: 10 }}>
                <Metric
                  label="Wholebody risk"
                  value={`${wholebodyRisk}/100`}
                  color={getRiskColor(wholebodyRisk)}
                  helper={topWholebodySegment ? `Top segment: ${topWholebodySegment.label}` : "No segment prioritized yet."}
                />
                <Metric
                  label="Reliability"
                  value={`${wholebodyReliability}/100`}
                  color={reliabilityColor}
                  helper={wholebodySource}
                />
                <Metric
                  label="Top distal"
                  value={topDistalSegment ? `${topDistalSegment.label} ${topDistalSegment.score}/100` : "--"}
                  color={topDistalSegment ? getRiskColor(topDistalSegment.score || 0) : C.muted}
                  helper="Wrists, hands, fingers and other distal segments from the wholebody pass."
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Wholebody segments">
            {wholebodySegments.length ? (
              <div style={{ display: "grid", gap: 10 }}>
                {wholebodySegments.slice(0, 8).map((segment) => (
                  <div
                    key={`${segment.segment || segment.label}-${segment.score}`}
                    style={{
                      border: `1px solid ${C.line}`,
                      borderRadius: 16,
                      padding: 12,
                      background: "rgba(255,255,255,.035)"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
                      <div>
                        <div style={{ fontWeight: 800 }}>{segment.label}</div>
                        <div style={{ marginTop: 4, color: C.muted, fontSize: 12 }}>
                          {segment.isDistal ? "Distal segment" : "Core wholebody segment"} - {segment.priority}
                        </div>
                      </div>
                      <div style={{ color: getRiskColor(segment.score), fontSize: 26, fontWeight: 950 }}>{segment.score}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ color: C.muted, fontSize: 13, lineHeight: 1.6 }}>
                No reliable wholebody segment is loaded yet. Upload a video above to get wrists, hands and full-body scores
                from MMPose.
              </div>
            )}
          </SectionCard>

          <SectionCard title="Distal detail">
            {distalDetails.length ? (
              <div style={{ display: "grid", gap: 10 }}>
                {distalDetails.slice(0, 6).map((detail) => (
                  <div
                    key={detail.id}
                    style={{
                      border: `1px solid ${C.line}`,
                      borderRadius: 16,
                      padding: 12,
                      background: "rgba(255,255,255,.035)"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                      <div style={{ fontWeight: 800 }}>{detail.label}</div>
                      <div style={{ color: getRiskColor(detail.score), fontWeight: 900 }}>{detail.score}/100</div>
                    </div>
                    <div style={{ marginTop: 6, color: C.muted, fontSize: 12, lineHeight: 1.55 }}>
                      {detail.helper || "No bilateral helper data on this sequence."}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ color: C.muted, fontSize: 13, lineHeight: 1.6 }}>
                Detailed bilateral wrist and hand rows will appear here after a full wholebody video analysis.
              </div>
            )}
          </SectionCard>

          <SectionCard title="Active sensors bridge">
            <ActiveSensorsEngine variant="multisource" />
          </SectionCard>
        </aside>
      </section>
    </main>
  );
}

function pillStyle(color) {
  return {
    border: "1px solid rgba(255,255,255,.18)",
    background: "rgba(0,0,0,.55)",
    color,
    borderRadius: 999,
    padding: "9px 12px",
    fontWeight: 950,
    fontSize: 12,
    backdropFilter: "blur(10px)"
  };
}

function buttonStyle(color = C.cyan) {
  return {
    border: `1px solid ${color}`,
    background: "rgba(255,255,255,.06)",
    color: C.text,
    borderRadius: 14,
    padding: "12px 14px",
    fontWeight: 950,
    cursor: "pointer"
  };
}

function inputStyle(minWidth = 0) {
  return {
    minWidth,
    border: `1px solid ${C.line}`,
    background: "#071014",
    color: C.text,
    borderRadius: 14,
    padding: "12px 14px"
  };
}

function fileInputStyle() {
  return {
    border: `1px solid ${C.line}`,
    background: "#071014",
    color: C.text,
    borderRadius: 14,
    padding: "12px 14px"
  };
}

