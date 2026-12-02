"use client";
import { useEffect, useMemo, useState } from "react";
function normalizeExecutiveAnalysis(input) {
  const root = input || {};

  const analysisBlock = root.analysis || root.result || root.upload || {};
  const summary =
    analysisBlock.scientific_summary ||
    root.scientific_summary ||
    root.analysis?.scientific_summary ||
    root.result?.scientific_summary ||
    root.upload?.scientific_summary ||
    {};

  const result =
    analysisBlock.result ||
    root.analysis?.result ||
    root.result?.result ||
    root.upload?.result ||
    root.result ||
    {};

  const analysisId =
    root.analysis_id ||
    root.analysis?.analysis_id ||
    root.result?.analysis_id ||
    root.upload?.analysis_id ||
    "-";

  const rula = Number(summary.rula_score ?? result.rula_score ?? 0);
  const reba = Number(summary.reba_score ?? result.reba_score ?? 0);
  const ocra = Number(summary.ocra_score ?? result.ocra_score ?? 0);
  const frames = Number(result.frames ?? summary.frames ?? 0);
  const duration = Number(result.duration_sec ?? summary.duration_sec ?? 0);
  const frequency = Number(result.frequency_per_min ?? summary.frequency_per_min ?? 0);
  const confidence = Number(summary.confidence_index ?? result.confidence_index ?? 0);
  const fatigue = Number(summary.fatigue_index ?? result.fatigue_index ?? 0);

  const risk =
    summary.risk ||
    result.risk ||
    summary.risk_band ||
    result.risk_band ||
    "UNKNOWN";

  const heatmap = summary.heatmap || result.heatmap || {};
  const topSegments = summary.top_segments || [];

  const composite =
    Number(summary.global_risk_score ?? 0) ||
    Math.round(((rula / 7) * 35 + (reba / 15) * 35 + (fatigue / 100) * 30) * 10) / 10;

  return {
    analysisId,
    risk,
    riskBand: summary.risk_band || risk,
    currentClassification: risk,
    composite,
    deepRisk: Math.round(Math.max(composite, confidence, fatigue)),
    rula,
    reba,
    ocra,
    frames,
    duration,
    frequency,
    confidence,
    fatigue,
    heatmap,
    topSegments,
    pdfReportUrl:
      root.pdf_report_url ||
      (analysisBlock.pdf_report ? `http://127.0.0.1:8000${analysisBlock.pdf_report}` : null),
  };
}
/* ============================================================
   THEME PALETTES
   ============================================================ */

const LIGHT = {
  bg: "#e9e6df",
  paper: "#f6f4ef",
  card: "#fbfaf7",
  ink: "#2f3328",
  muted: "#7e8572",
  olive: "#4b5a22",
  oliveSoft: "#dde3cf",
  border: "#d8d3c8",
  accent: "#8fa36a",
  danger: "#b34135",
  warn: "#b58b2a",
  ok: "#3f7a45",
  shadow: "0 12px 28px rgba(49,53,36,0.07)",
  glass: "rgba(255,255,255,0.06)",
  glassStrong: "rgba(255,255,255,0.10)",
  laser: "rgba(125,211,252,0.18)",
  fog: "rgba(148,163,184,0.08)",
  amber: "#ffb347",
  electric: "#7dd3fc",
  royal: "#a78bfa",
  metal: "#cbd5e1",
  deepShadow: "0 24px 70px rgba(0,0,0,0.22)",
  bloom: "0 0 28px rgba(125,211,252,0.22)",
  panelGlow: "0 0 36px rgba(167,139,250,0.14)",
};

const DARK = {
  bg: "#161811",
  paper: "#1c2017",
  card: "#21261c",
  ink: "#f3f1e8",
  muted: "#b2baa1",
  olive: "#9fb37a",
  oliveSoft: "#313826",
  border: "#39412f",
  accent: "#80955d",
  danger: "#d97b70",
  warn: "#d8b35d",
  ok: "#83bb88",
  shadow: "0 12px 28px rgba(0,0,0,0.24)",
  glass: "rgba(255,255,255,0.06)",
  glassStrong: "rgba(255,255,255,0.10)",
  laser: "rgba(125,211,252,0.18)",
  fog: "rgba(148,163,184,0.08)",
  amber: "#ffb347",
  electric: "#7dd3fc",
  royal: "#a78bfa",
  metal: "#cbd5e1",
  deepShadow: "0 24px 70px rgba(0,0,0,0.22)",
  bloom: "0 0 28px rgba(125,211,252,0.22)",
  panelGlow: "0 0 36px rgba(167,139,250,0.14)",
};

/* ============================================================
   ICONS
   ============================================================ */

const icon = (d) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path
      d={d}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const IconShield = () => icon("M12 3L19 6V11C19 16 15.5 20 12 21C8.5 20 5 16 5 11V6L12 3Z");
const IconBolt = () => icon("M13 2L6 13H11L10 22L18 10H13L13 2Z");
const IconStar = () => icon("M12 3L14.9 8.86L21 9.75L16.5 14.13L17.56 20.25L12 17.33L6.44 20.25L7.5 14.13L3 9.75L9.1 8.86L12 3Z");
const IconMoon = () => icon("M20 15.5A8.5 8.5 0 1 1 8.5 4A7 7 0 0 0 20 15.5Z");
const IconClock = () => icon("M12 8V12L15 14 M12 4A8 8 0 1 0 12 20A8 8 0 0 0 12 4Z");
const IconPlus = () => icon("M12 5V19 M5 12H19");
const IconCompare = () => icon("M7 4V20 M17 4V20 M9 8H15 M9 12H15 M9 16H15");
const IconRefresh = () => icon("M20 11A8 8 0 0 0 6.3 5.3L4 8 M4 4V8H8 M4 13A8 8 0 0 0 17.7 18.7L20 16 M16 16H20V20");
const IconSearch = () => icon("M20 20L16.2 16.2 M11 17.5A6.5 6.5 0 1 0 11 4A6.5 6.5 0 0 0 11 17.5Z");
const IconDownload = () => icon("M12 4V15 M8 11L12 15L16 11 M4 20H20");
const IconCopy = () => icon("M9 9H17C18.1 9 19 9.9 19 11V17C19 18.1 18.1 19 17 19H11C9.9 19 9 18.1 9 17V9Z M5 5H13C14.1 5 15 5.9 15 7V9H9V15H7C5.9 15 5 14.1 5 13V5Z");
const IconChecklist = () => icon("M9 11L11 13L15 9 M4 4H20V20H4V4Z");
const IconTarget = () => icon("M12 4A8 8 0 1 0 12 20A8 8 0 0 0 12 4Z M12 8A4 4 0 1 0 12 16A4 4 0 0 0 12 8Z");
const IconLayers = () => icon("M12 4L20 8L12 12L4 8L12 4Z M4 12L12 16L20 12 M4 16L12 20L20 16");
const IconNav = () => icon("M5 12H19 M13 6L19 12L13 18");
const IconSun = () => icon("M12 8A4 4 0 1 0 12 16A4 4 0 0 0 12 8Z M12 2V5 M12 19V22 M2 12H5 M19 12H22");
const IconExpand = () => icon("M9 3H3V9 M15 3H21V9 M21 15V21H15 M9 21H3V15");
const IconClose = () => icon("M6 6L18 18 M18 6L6 18");

const IconChart = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M4 19H20" stroke="currentColor" strokeWidth="1.8" />
    <path d="M7 16V10" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 16V6" stroke="currentColor" strokeWidth="1.8" />
    <path d="M17 16V12" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

const IconBody = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 8V14" stroke="currentColor" strokeWidth="1.8" />
    <path d="M8 11L12 9L16 11" stroke="currentColor" strokeWidth="1.8" />
    <path d="M10 21L12 14L14 21" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

const IconFile = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path
      d="M8 3H14L19 8V21H8C6.9 21 6 20.1 6 19V5C6 3.9 6.9 3 8 3Z"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <path d="M14 3V8H19" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

const IconImage = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="8" cy="10" r="1.5" stroke="currentColor" strokeWidth="1.8" />
    <path d="M21 16L15.5 11L10 16L7.5 14L3 18" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

/* ============================================================
   HELPERS
   ============================================================ */

function scoreColor(P, v) {
  const n = Number(v || 0);
  if (n >= 80) return P.danger;
  if (n >= 50) return P.warn;
  return P.ok;
}

function getRiskColor(P, risk) {
  if (risk === "VERY HIGH" || risk === "CRITICAL") return P.danger;
  if (risk === "HIGH") return "#d65d42";
  if (risk === "MEDIUM" || risk === "MODERATE") return P.warn;
  return P.ok;
}

function getRiskRank(risk) {
  const m = { LOW: 1, MEDIUM: 2, MODERATE: 2, HIGH: 3, "VERY HIGH": 4, CRITICAL: 5 };
  return m[risk] || 0;
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, Number(n || 0)));
}

function layerStyle(P, depth = 1, accent = "") {
  const translateY = depth * 6;
  const translateX = depth * 2;
  const blur = depth === 1 ? 18 : depth === 2 ? 14 : 10;

  return {
    position: "relative",
    background: depth === 1 ? P.glassStrong : P.glass,
    border: `1px solid ${accent || P.border}`,
    backdropFilter: `blur(${blur}px)`,
    WebkitBackdropFilter: `blur(${blur}px)`,
    boxShadow: `${P.deepShadow}, ${accent ? `0 0 24px ${accent}22` : P.bloom}`,
    transform: `translate3d(${translateX}px, ${translateY}px, 0)`,
    overflow: "hidden",
  };
}

function holographicTextStyle(P, color = "") {
  return {
    color: color || P.ink,
    textShadow: `0 0 10px ${color || P.electric}33, 0 0 22px ${color || P.electric}18`,
    letterSpacing: "0.02em",
  };
}

function monoMetricStyle(P, color = "") {
  return {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
    color: color || P.ink,
    textShadow: `0 0 10px ${color || P.electric}22`,
  };
}

function kineticParticleGradient(P, riskLevel = "LOW") {
  if (riskLevel === "VERY HIGH" || riskLevel === "CRITICAL") {
    return `linear-gradient(90deg, ${P.amber}, ${P.danger}, ${P.royal})`;
  }
  if (riskLevel === "HIGH") {
    return `linear-gradient(90deg, ${P.warn}, ${P.amber}, ${P.royal})`;
  }
  return `linear-gradient(90deg, ${P.electric}, ${P.accent}, ${P.ok})`;
}

/* ============================================================
   BASE COMPONENTS
   ============================================================ */

function Card({ P, title, subtitle, icon, children, style = {}, right }) {
  return (
    <div
      style={{
        background: P.card,
        border: `1px solid ${P.border}`,
        borderRadius: 28,
        padding: 20,
        boxShadow: P.shadow,
        ...style,
      }}
    >
      <div
        style={{
          marginBottom: 14,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {icon ? (
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: P.oliveSoft,
                color: P.olive,
              }}
            >
              {icon}
            </div>
          ) : null}
          <div>
            <h3 style={{ margin: 0, fontSize: 20, color: P.ink }}>{title}</h3>
            {subtitle ? <div style={{ color: P.muted, fontSize: 13, marginTop: 4 }}>{subtitle}</div> : null}
          </div>
        </div>
        {right || null}
      </div>
      {children}
    </div>
  );
}

function KPI({ P, title, value, color, helper }) {
  return (
    <div style={{ borderRadius: 22, padding: 18, background: P.paper, border: `1px solid ${P.border}`, minHeight: 118 }}>
      <div style={{ color: P.muted, fontSize: 13, ...monoMetricStyle(P, P.metal) }}>{title}</div>
      <div style={{ fontSize: 30, fontWeight: 800, marginTop: 10, color, ...monoMetricStyle(P, color) }}>{value}</div>
      {helper ? <div style={{ color: P.muted, fontSize: 12, marginTop: 8 }}>{helper}</div> : null}
    </div>
  );
}

function Metric({ P, label, value, accent }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "8px 0", borderBottom: `1px solid ${P.border}` }}>
      <span style={{ color: P.ink, ...monoMetricStyle(P, P.metal) }}>{label}</span>
      <strong style={{ color: accent || P.ink, ...monoMetricStyle(P, accent || P.ink) }}>{value ?? "-"}</strong>
    </div>
  );
}

function Pill({ text, bg, color }) {
  return (
    <span style={{ display: "inline-block", padding: "8px 12px", borderRadius: 999, background: bg, color, fontSize: 12, fontWeight: 700 }}>
      {text}
    </span>
  );
}

function SeverityBadge({ P, risk }) {
  const color = getRiskColor(P, risk || "LOW");
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "8px 12px",
        borderRadius: 999,
        background: `${color}22`,
        color,
        fontWeight: 800,
        border: `1px solid ${color}55`,
        fontSize: 12,
      }}
    >
      <span style={{ width: 8, height: 8, borderRadius: 999, background: color }} />
      {risk || "LOW"}
    </span>
  );
}

function SmallButton({ P, children, onClick, icon, tone = "default", type = "button", disabled = false }) {
  const styles =
    tone === "primary"
      ? { background: P.olive, color: "white" }
      : tone === "success"
      ? { background: P.ok, color: "white" }
      : tone === "warning"
      ? { background: P.warn, color: "white" }
      : { background: P.paper, color: P.ink };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "11px 14px",
        borderRadius: 14,
        border: `1px solid ${P.border}`,
        cursor: disabled ? "not-allowed" : "pointer",
        fontWeight: 700,
        display: "inline-flex",
        gap: 8,
        alignItems: "center",
        opacity: disabled ? 0.65 : 1,
        ...styles,
      }}
    >
      {icon || null}
      {children}
    </button>
  );
}

function EmptyHint({ P, text }) {
  return <div style={{ borderRadius: 16, border: `1px dashed ${P.border}`, padding: 18, color: P.muted, textAlign: "center" }}>{text}</div>;
}

/* ============================================================
   VISUAL COMPONENTS
   ============================================================ */

function SegmentExposureTable({ P, heatmap = {} }) {
  const rows = [
    ["Neck", heatmap.neck || 0],
    ["Shoulders", heatmap.shoulders || 0],
    ["Elbows", heatmap.elbows || 0],
    ["Wrists", heatmap.wrists || 0],
    ["Trunk", heatmap.trunk || 0],
    ["Hips", heatmap.hips || 0],
    ["Knees", heatmap.knees || 0],
  ];

  return (
    <div style={{ display: "grid", gap: 8 }}>
      {rows.map(([label, value]) => (
        <Metric P={P} key={label} label={label} value={Number(value).toFixed(1)} accent={scoreColor(P, value)} />
      ))}
    </div>
  );
}

function BodySchema({ P, heatmap = {}, risk = "LOW", activeSegment = "trunk", onSegmentClick = () => {} }) {
  const zoneColor = (v) => scoreColor(P, Number(v || 0));
  const riskColor = getRiskColor(P, risk);

  const items = [
    { key: "neck", type: "circle", cx: 140, cy: 98, r: 8 },
    { key: "trunk", type: "rect", x: 100, y: 112, w: 80, h: 98, rx: 16 },
    { key: "shoulders_left", segment: "shoulders", type: "rect", x: 48, y: 118, w: 52, h: 15, rx: 7 },
    { key: "shoulders_right", segment: "shoulders", type: "rect", x: 180, y: 118, w: 52, h: 15, rx: 7 },
    { key: "elbows_left", segment: "elbows", type: "circle", cx: 42, cy: 126, r: 10 },
    { key: "elbows_right", segment: "elbows", type: "circle", cx: 238, cy: 126, r: 10 },
    { key: "wrists_left", segment: "wrists", type: "circle", cx: 18, cy: 126, r: 9 },
    { key: "wrists_right", segment: "wrists", type: "circle", cx: 262, cy: 126, r: 9 },
    { key: "hips_left", segment: "hips", type: "circle", cx: 118, cy: 228, r: 11 },
    { key: "hips_right", segment: "hips", type: "circle", cx: 162, cy: 228, r: 11 },
    { key: "knees_left", segment: "knees", type: "rect", x: 114, y: 240, w: 11, h: 82, rx: 7 },
    { key: "knees_right", segment: "knees", type: "rect", x: 155, y: 240, w: 11, h: 82, rx: 7 },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.05fr 1fr", gap: 22, alignItems: "center" }}>
      <div style={{ background: P.paper, borderRadius: 20, padding: 14, display: "flex", justifyContent: "center", border: `1px solid ${P.border}` }}>
        <svg width="280" height="400" viewBox="0 0 280 400">
          <text x="140" y="22" textAnchor="middle" fill={P.ink} fontSize="15" fontWeight="bold">
            Interactive Segment Body Map
          </text>
          <circle cx="140" cy="58" r="24" fill="#cbd5e1" stroke={P.ink} strokeWidth="1.2" />
          {items.map((it) => {
            const seg = it.segment || it.key;
            const selected = activeSegment === seg;
            const fill = zoneColor(heatmap[seg]);
            const common = {
              fill,
              stroke: selected ? riskColor : P.card,
              strokeWidth: selected ? 3 : 1.2,
              style: { cursor: "pointer" },
              onClick: () => onSegmentClick(seg),
            };

            if (it.type === "circle") {
              return <circle key={it.key} cx={it.cx} cy={it.cy} r={it.r} {...common} />;
            }

            return <rect key={it.key} x={it.x} y={it.y} width={it.w} height={it.h} rx={it.rx} {...common} />;
          })}
          <text x="140" y="380" textAnchor="middle" fill={riskColor} fontSize="18" fontWeight="bold">
            Risk: {risk}
          </text>
        </svg>
      </div>

      <div>
        <SegmentExposureTable P={P} heatmap={heatmap} />
        <div style={{ marginTop: 12, padding: 14, borderRadius: 16, background: P.paper, border: `1px solid ${P.border}` }}>
          <div style={{ color: P.muted, marginBottom: 6 }}>Active segment</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: P.ink }}>{activeSegment}</div>
          <div style={{ color: scoreColor(P, heatmap?.[activeSegment] || 0), marginTop: 6, fontWeight: 700 }}>
            {Number(heatmap?.[activeSegment] || 0).toFixed(1)}
          </div>
        </div>
      </div>
    </div>
  );
}

function DeepTechBackground({ P }) {
  return (
    <>
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          background: `
            radial-gradient(circle at 15% 20%, ${P.electric}14, transparent 22%),
            radial-gradient(circle at 82% 18%, ${P.royal}12, transparent 20%),
            radial-gradient(circle at 55% 88%, ${P.amber}08, transparent 16%)
          `,
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          opacity: 0.16,
          backgroundImage: `
            linear-gradient(${P.laser} 1px, transparent 1px),
            linear-gradient(90deg, ${P.laser} 1px, transparent 1px)
          `,
          backgroundSize: "38px 38px",
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          background: `linear-gradient(180deg, transparent 0%, ${P.fog} 100%)`,
          zIndex: 0,
        }}
      />
    </>
  );
}

function HolographicHeader({ P, globalDeepRisk, themeMode, setThemeMode, setFullscreenKey }) {
  return (
    <div style={{ ...layerStyle(P, 1, `${P.electric}33`), borderRadius: 30, padding: 24, marginBottom: 18 }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(135deg, ${P.electric}08, transparent 30%, ${P.royal}08 70%, transparent)`, pointerEvents: "none" }} />
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", position: "relative", zIndex: 1 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 42, fontFamily: 'Georgia, "Times New Roman", Times, serif', ...holographicTextStyle(P, P.metal) }}>
            TMS ULTRA SCIENTIFIC COCKPIT
          </h1>
          <div style={{ color: P.muted, marginTop: 10, fontSize: 16, maxWidth: 920 }}>
            Layered Glass Continuum â€¢ Musculoskeletal Quantum Twin â€¢ Neuro-History DNA Spiral â€¢ Simulation-Verified Roadmap
          </div>
          <div style={{ marginTop: 14 }}>
            <Pill
              text={`Deep Risk: ${globalDeepRisk}/100`}
              bg={kineticParticleGradient(P, globalDeepRisk >= 80 ? "VERY HIGH" : globalDeepRisk >= 60 ? "HIGH" : "LOW")}
              color="white"
            />
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "start", flexWrap: "wrap" }}>
          <SmallButton P={P} onClick={() => setThemeMode(themeMode === "dark" ? "light" : "dark")} icon={themeMode === "dark" ? <IconSun /> : <IconMoon />}>
            {themeMode === "dark" ? "Light Mode" : "Dark Mode"}
          </SmallButton>
          <SmallButton P={P} onClick={() => setFullscreenKey("stats")} icon={<IconExpand />}>
            Fullscreen Stats
          </SmallButton>
        </div>
      </div>
    </div>
  );
}

function QuantumTwinPanel({ P, heatmap, risk, activeBodySegment, setActiveBodySegment }) {
  const riskGradient = kineticParticleGradient(P, risk || "LOW");

  const stressZones = [
    { key: "neck", label: "Cervical stress", value: heatmap?.neck || 0 },
    { key: "trunk", label: "Lumbar load", value: heatmap?.trunk || 0 },
    { key: "wrists", label: "Wrist kinetic strain", value: heatmap?.wrists || 0 },
  ];

  function updateLogoFromFile(file) {
    if (!file) {
      setLogoDataUrl("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert(lang === "en" ? "Please choose an image file." : lang === "ar" ? "يرجى اختيار صورة." : "Veuillez choisir une image.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setLogoDataUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  return (
    <Card
      P={P}
      title="The Musculoskeletal Quantum Twin"
      subtitle="Bio-physical simulation of kinetic chains, segment exposure and fatigue stress"
      icon={<IconBody />}
      style={{ ...layerStyle(P, 1, `${P.royal}26`) }}
    >
      <div style={{ display: "grid", gridTemplateColumns: "1.15fr 0.85fr", gap: 18 }}>
        <div style={{ borderRadius: 20, border: `1px solid ${P.border}`, background: `linear-gradient(180deg, ${P.glassStrong}, transparent)`, padding: 16, position: "relative", overflow: "hidden" }}>
          <BodySchema P={P} heatmap={heatmap} risk={risk} activeSegment={activeBodySegment} onSegmentClick={setActiveBodySegment} />
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          {stressZones.map((zone) => (
            <div key={zone.key} style={{ borderRadius: 18, border: `1px solid ${P.border}`, background: P.paper, padding: 14 }}>
              <div style={{ ...monoMetricStyle(P, P.metal), fontSize: 12 }}>{zone.label}</div>
              <div style={{ fontSize: 28, fontWeight: 800, marginTop: 8, ...holographicTextStyle(P, scoreColor(P, zone.value)) }}>{zone.value}</div>
              <div style={{ marginTop: 10, height: 10, borderRadius: 999, background: P.oliveSoft, overflow: "hidden" }}>
                <div style={{ width: `${Math.min(100, zone.value)}%`, height: "100%", background: riskGradient, boxShadow: `0 0 16px ${scoreColor(P, zone.value)}66` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

function DNASpiralHistory({ P, history = [], onSelect }) {
  const points = history.slice(0, 14);

  function updateLogoFromFile(file) {
    if (!file) {
      setLogoDataUrl("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert(lang === "en" ? "Please choose an image file." : lang === "ar" ? "يرجى اختيار صورة." : "Veuillez choisir une image.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setLogoDataUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  return (
    <Card P={P} title="Neuro-History DNA Spiral" subtitle="Predictive degradation sculpture across previous sessions" icon={<IconSearch />} style={{ ...layerStyle(P, 2, `${P.electric}24`) }}>
      {!points.length ? (
        <EmptyHint P={P} text="No history yet for DNA spiral projection." />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 0.9fr", gap: 16 }}>
          <div style={{ minHeight: 380, borderRadius: 20, border: `1px solid ${P.border}`, background: `linear-gradient(180deg, ${P.glassStrong}, transparent)`, position: "relative", overflow: "hidden" }}>
            <svg width="100%" height="380" viewBox="0 0 520 380">
              {[...Array(14)].map((_, i) => {
                const y = 26 + i * 24;
                const x1 = 180 + Math.sin(i * 0.6) * 60;
                const x2 = 340 - Math.sin(i * 0.6) * 60;
                return (
                  <g key={i}>
                    <line x1={x1} y1={y} x2={x2} y2={y} stroke={P.border} strokeOpacity="0.35" />
                    <circle cx={x1} cy={y} r="8" fill={P.electric} opacity="0.85" />
                    <circle cx={x2} cy={y} r="8" fill={P.royal} opacity="0.85" />
                  </g>
                );
              })}

              {points.map((item, i) => {
                const y = 26 + i * 24;
                const x = 260 + Math.sin(i * 0.75) * 110;
                const risk = item?.result?.risk || "LOW";
                const fill = risk === "VERY HIGH" ? P.danger : risk === "HIGH" ? P.warn : P.electric;

                return (
                  <g key={item.id || i}>
                    <circle cx={x} cy={y} r="11" fill={fill} opacity="0.92" style={{ cursor: "pointer" }} onClick={() => onSelect?.(item)} />
                    <text x={x + 16} y={y + 4} fill={P.ink} fontSize="11">
                      #{item.id || i + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div style={{ display: "grid", gap: 10 }}>
            {points.slice(0, 6).map((item, i) => (
              <div key={item.id || i} style={{ borderRadius: 16, border: `1px solid ${P.border}`, background: P.paper, padding: 12 }}>
                <div style={{ ...monoMetricStyle(P, P.electric), fontSize: 12 }}>Session #{item.id || i + 1}</div>
                <div style={{ marginTop: 6, color: P.ink }}>{item.filename || "Unnamed analysis"}</div>
                <div style={{ marginTop: 8 }}>
                  <SeverityBadge P={P} risk={item?.result?.risk || "LOW"} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

function StressMannequins({ P, visuals = [] }) {
  function updateLogoFromFile(file) {
    if (!file) {
      setLogoDataUrl("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert(lang === "en" ? "Please choose an image file." : lang === "ar" ? "يرجى اختيار صورة." : "Veuillez choisir une image.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setLogoDataUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  return (
    <Card P={P} title="Holographic Stress Mannequins" subtitle="Expert mannequins with vectors, arcs, and biomechanical overlays" icon={<IconImage />} style={{ ...layerStyle(P, 2, `${P.amber}26`) }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
        {visuals.map((item, i) => (
          <div key={i} style={{ borderRadius: 20, border: `1px solid ${P.border}`, background: `linear-gradient(180deg, ${P.glassStrong}, transparent)`, padding: 16, minHeight: 160, position: "relative", overflow: "hidden" }}>
            <div style={{ display: "flex", justifyContent: "space-between", position: "relative", zIndex: 1 }}>
              <div>
                <div style={{ ...monoMetricStyle(P, P.metal), fontSize: 12 }}>Stress vector</div>
                <div style={{ fontSize: 18, marginTop: 6, color: P.ink }}>{item.label}</div>
              </div>
              <div style={{ ...holographicTextStyle(P, scoreColor(P, item.value)), fontSize: 24, fontWeight: 800 }}>{item.value}</div>
            </div>

            <div style={{ marginTop: 18, position: "relative", zIndex: 1 }}>
              <div style={{ height: 10, borderRadius: 999, background: P.oliveSoft, overflow: "hidden" }}>
                <div style={{ width: `${Math.min(100, item.value)}%`, height: "100%", background: kineticParticleGradient(P, item.value >= 80 ? "VERY HIGH" : item.value >= 60 ? "HIGH" : "LOW") }} />
              </div>
              <div style={{ marginTop: 16, color: P.muted, fontSize: 12 }}>Force vector â€¢ static load arc â€¢ kinetic deviation field</div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function SimulationRoadmap({ P, actions = [] }) {
  function updateLogoFromFile(file) {
    if (!file) {
      setLogoDataUrl("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert(lang === "en" ? "Please choose an image file." : lang === "ar" ? "يرجى اختيار صورة." : "Veuillez choisir une image.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setLogoDataUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  return (
    <Card P={P} title="The Simulation-Verified Roadmap" subtitle="Before / After ergonomic correction proof" icon={<IconChecklist />} style={{ ...layerStyle(P, 1, `${P.royal}28`) }}>
      {!actions.length ? (
        <EmptyHint P={P} text="No corrective plan generated yet." />
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          {actions.map((item, i) => {
            const before = i === 0 ? 88 : i === 1 ? 79 : i === 2 ? 74 : 68;
            const after = Math.max(18, before - 37);

            return (
              <div key={i} style={{ borderRadius: 18, border: `1px solid ${P.border}`, background: P.paper, padding: 14 }}>
                <div style={{ fontWeight: 800, color: P.ink }}>{item.title}</div>
                <div style={{ color: P.muted, marginTop: 6 }}>{item.action}</div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 14 }}>
                  <div style={{ borderRadius: 14, padding: 12, border: `1px solid ${P.border}`, background: `${P.danger}12` }}>
                    <div style={{ ...monoMetricStyle(P, P.danger), fontSize: 12 }}>Before</div>
                    <div style={{ marginTop: 8, fontSize: 26, fontWeight: 800, color: P.danger }}>{before}</div>
                    <div style={{ color: P.muted, marginTop: 6, fontSize: 12 }}>Current stress accumulation</div>
                  </div>

                  <div style={{ borderRadius: 14, padding: 12, border: `1px solid ${P.border}`, background: `${P.ok}12` }}>
                    <div style={{ ...monoMetricStyle(P, P.ok), fontSize: 12 }}>After</div>
                    <div style={{ marginTop: 8, fontSize: 26, fontWeight: 800, color: P.ok }}>{after}</div>
                    <div style={{ color: P.muted, marginTop: 6, fontSize: 12 }}>Simulated corrected state</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

/* ============================================================
   PREMIUM UI BLOCKS
   ============================================================ */

function PremiumSectionTitle({ title, subtitle, badge = "LIVE" }) {
  return (
    <div className="ui-card" style={{ marginBottom: 16, padding: 18, background: "rgba(255,255,255,0.04)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "white", lineHeight: 1.1 }}>{title}</div>
          <div style={{ color: "rgba(255,255,255,0.68)", marginTop: 6, fontSize: 14 }}>{subtitle}</div>
        </div>
        <span className="ui-badge ui-badge-info">{badge}</span>
      </div>
    </div>
  );
}

function PremiumQuickStats({ P, compositeScore, globalDeepRisk, confidenceIndex, predictiveMultiScore, chartColor, riskColor }) {
  const stats = [
    { label: "Composite Score", value: compositeScore, color: chartColor, tone: "ui-badge-info" },
    { label: "Deep Risk", value: globalDeepRisk, color: riskColor, tone: "ui-badge-danger" },
    { label: "Confidence", value: confidenceIndex, color: scoreColor(P, confidenceIndex), tone: "ui-badge-success" },
    { label: "Predictive", value: predictiveMultiScore, color: scoreColor(P, predictiveMultiScore), tone: "ui-badge-purple" },
  ];

  return (
    <div className="ui-grid ui-grid-4" style={{ marginBottom: 18 }}>
      {stats.map((item) => (
        <div key={item.label} className="ui-card" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.03))" }}>
          <div className="ui-card-header">
            <div className="ui-card-title">{item.label}</div>
            <span className={`ui-badge ${item.tone}`}>SMART</span>
          </div>

          <div
            style={{
              fontSize: 42,
              fontWeight: 900,
              color: item.color,
              lineHeight: 1,
              marginBottom: 10,
              textShadow: `0 0 18px ${item.color}55`,
            }}
          >
            {item.value}
          </div>

          <div style={{ color: "rgba(255,255,255,0.65)", fontSize: 13 }}>
            Advanced cockpit metric synchronized with live ergonomic indicators.
          </div>
        </div>
      ))}
    </div>
  );
}

function PremiumFloatingAlert({ error, successMsg }) {
  if (!error && !successMsg) return null;

  return (
    <div style={{ position: "sticky", top: 10, zIndex: 30, marginBottom: 14 }}>
      {error ? <div className="ui-alert ui-alert-danger">{error}</div> : null}
      {successMsg ? <div className="ui-alert ui-alert-success">{successMsg}</div> : null}
    </div>
  );
}

function PremiumMediaCarousel({ images = [] }) {
  const [idx, setIdx] = useState(0);
  if (!images.length) return null;

  const current = images[idx];

  return (
    <div className="ui-card" style={{ marginBottom: 18 }}>
      <div className="ui-card-header">
        <div className="ui-card-title">Visual Workstation Carousel</div>
        <span className="ui-badge ui-badge-success">MEDIA</span>
      </div>

      <div className="ui-carousel">
        <div className="ui-carousel-slide" style={{ minHeight: 260, padding: 0, overflow: "hidden", background: "rgba(255,255,255,0.03)" }}>
          <img
            src={current.src}
            alt={current.label}
            style={{
              width: "100%",
              height: 260,
              objectFit: "cover",
              display: "block",
            }}
          />
        </div>

        <div style={{ color: "rgba(255,255,255,0.8)", fontSize: 14, marginTop: -4 }}>{current.label}</div>

        <div className="ui-carousel-controls">
          <button className="ui-btn ui-btn-ghost" onClick={() => setIdx((prev) => (prev === 0 ? images.length - 1 : prev - 1))}>
            Prev
          </button>
          <button className="ui-btn ui-btn-ghost" onClick={() => setIdx((prev) => (prev === images.length - 1 ? 0 : prev + 1))}>
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   VIDEO + PRESCRIT / RÉEL BLOCK
   ============================================================ */

function VideoAndPrescritBlock({ op, qAnswers, setQAnswers, activeQTab, setActiveQTab }) {
  return (
    <>
      <div className="card">
        <div className="sec-hd">
          <span className="sec-hd-title">Zone Centrale Haut - Auto-evaluation & Psychosocial</span>
          <span className="sec-hd-chip">Karasek JDC</span>
        </div>

        <div className="tabs">
          <button className={`tab-btn${activeQTab === 0 ? " active" : ""}`} onClick={() => setActiveQTab(0)}>
            Questionnaire opératrice / opérateur
          </button>
          <button className={`tab-btn${activeQTab === 1 ? " active" : ""}`} onClick={() => setActiveQTab(1)}>
            Analyse des Risques Psychosociaux (RPS)
          </button>
        </div>

        {activeQTab === 0 && (
          <div className="p14">
            <div style={{ fontSize: 10, color: "var(--muted)", marginBottom: 11 }}>
              Opératrice / opérateur : <strong>{op?.name}</strong> - Poste {op?.role} - Shift matin - 13/04/2026
            </div>

            {[
              { q: "Ressentez-vous des douleurs au niveau du poignet en fin de poste ?", opts: ["Aucune", "Légère", "Modérée", "Intense"] },
              { q: "Ressentez-vous une fatigue ou des tensions au niveau des épaules pendant le travail ?", opts: ["Faible", "Modérée", "Élevée", "Très élevée"] },
              { q: "Ressentez-vous une pression liée à la peur de l’erreur ou une vigilance constante ?", opts: ["Non", "Parfois", "Souvent", "Toujours"], border: "var(--red)" },
              { q: "Ressentez-vous une fatigue générale en fin de journée de travail ?", opts: ["Légère", "Modérée", "Importante"] },
              { q: "Ressentez-vous une pression temporelle liée aux délais de production ?", opts: ["Rare", "Occasionnelle", "Fréquente", "Permanente"], border: "var(--amber)" },
            ].map((item, qi) => (
              <div key={qi} className="q-item" style={item.border ? { borderLeftColor: item.border } : {}}>
                <div className="q-text">{item.q}</div>
                <div className="q-opts">
                  {item.opts.map((o, oi) => (
                    <button key={oi} className={`q-opt${qAnswers[qi] === oi ? " sel" : ""}`} onClick={() => setQAnswers((prev) => ({ ...prev, [qi]: oi }))}>
                      {o}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="signal-box">
              <div className="signal-title">Signal faible détecté - IA Ergonomia</div>
              <div className="signal-text">
                Crispation musculaire liée à la vigilance constante. Pattern répétitif détecté. Soutien social perçu insuffisant.
              </div>
            </div>
          </div>
        )}

        {activeQTab === 1 && (
          <div className="karasek-wrap">
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text2)", marginBottom: 8 }}>
              Diagramme de Karasek - Demande / Contrôle - Objectivation des signaux faibles
            </div>
            <div className="chart-wrap" style={{ height: 240 }}>
              <canvas id="karasekChart"></canvas>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <div className="sec-hd">
          <span className="sec-hd-title">Zone Centrale Bas - Analyse vidéo IA</span>
          <span className="sec-hd-chip">Skeleton Overlay</span>
        </div>

        <div className="p14" style={{ paddingBottom: 0 }}>
          <div className="video-frame">
            <div className="video-overlay-badges">
              <div className="v-badge">
                <span className="rec-dot"></span>ENREGISTREMENT LIVE
              </div>
              <div className="v-badge">OCRA Index : 3.5</div>
              <div className="v-badge">Poignet droit critique</div>
            </div>

            <div className="vid-ts">Poste : {op?.role} - Op. {op?.name}</div>

            <div className="vid-controls">
              <button className="vc-play">â–¶</button>
              <div className="vc-bar">
                <div className="vc-fill"></div>
              </div>
              <div className="vc-time">02:53 / 07:38</div>
              <span className="tag t-blue" style={{ fontSize: 8.5 }}>
                1x
              </span>
            </div>
          </div>

          <div style={{ padding: "12px 0 0" }}>
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: 0.7,
                color: "var(--muted)",
                marginBottom: 8,
              }}
            >
              Travail prescrit vs. réel mesuré par IA
            </div>

            <div className="pvr-grid">
              <div className="pvr-box">
                <div className="pvr-lbl">Temps standard prescrit</div>
                <div className="pvr-val">
                  42<span className="pvr-unit"> s</span>
                </div>
                <div className="pvr-sub">8 étapes théoriques</div>
              </div>

              <div className="pvr-box" style={{ borderColor: "#f5c6c4", background: "#fdf4f4" }}>
                <div className="pvr-lbl" style={{ color: "var(--red)" }}>
                  Temps réel mesuré (IA)
                </div>
                <div className="pvr-val" style={{ color: "var(--red)" }}>
                  51<span className="pvr-unit" style={{ color: "var(--red)" }}> s</span>
                </div>
                <div className="pvr-sub">+9 s variabilité tissu + qualité</div>
              </div>
            </div>

            <div className="drift-box">
              <div>
                <div className="drift-lbl">Dérive temporelle en fin de poste</div>
                <div className="drift-val">+21.4 %</div>
                <div className="drift-sub">Indicateur de fatigue progressive détectée par l’IA</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/* ============================================================
   QUESTIONNAIRE SYSTEM
   
   Operator identity + MSD/TMS + RPS + Environment + Organization
   ============================================================ */

const QUESTIONNAIRE_I18N = {
  fr: {
    dir: "ltr",
    title: "Questionnaires",
    subtitle:
      "Identification, auto-évaluation TMS, RPS, fatigue, environnement, organisation et prescrit/réel.",
    language: "Langue",
    operatorInfo: "Informations opératrice / opérateur",
    questionnaireType: "Type de questionnaire",
    score: "Score global",
    interpretation: "Interprétation",
    dimensionScore: "Score par dimension",
    reset: "Réinitialiser",
    export: "Exporter JSON",
    scaleTitle: "Échelle d’évaluation",
    scaleHelp: "0 = absence/faible risque, 1 = léger, 2 = modéré, 3 = élevé. Le score total est converti en /100.",
    selectedLevel: "Niveau choisi",
    low: "Faible",
    medium: "Modéré",
    high: "Élevé",
    veryHigh: "Très élevé",
    fields: {
      firstName: "Prénom",
      lastName: "Nom",
      gender: "Genre",
      age: "ge",
      matricule: "Matricule",
      station: "Poste",
      workshop: "Atelier / ligne",
      seniority: "Ancienneté",
      shift: "Shift",
      contract: "Type de contrat",
      dominantHand: "Main dominante",
      medicalHistory: "Antécédents / remarques santé",
      task: "Tâche observée",
      date: "Date d'observation",
    },
    types: {
      global: "Global TMS + RPS + Organisation",
      tms: "TMS / douleurs corporelles",
      psychosocial: "Psychosocial / RPS",
      environment: "Environnement physique",
      organization: "Organisation du travail",
      fatigue: "Fatigue / récupération",
      prescritReel: "Prescrit vs réel",
    },
  },

  ar: {
    dir: "rtl",
    title: "استبيانات",
    subtitle:
      "التعريف، آلام العضلات والمفاصل، الضغط النفسي، التعب، بيئة العمل، التنظيم، والفارق بين العمل المطلوب والعمل الحقيقي.",
    language: "اللغة",
    operatorInfo: "معلومات العاملة / العامل",
    questionnaireType: "نوع الاستبيان",
    score: "النتيجة العامة",
    interpretation: "التفسير",
    dimensionScore: "النتيجة حسب البعد",
    reset: "إعادة",
    export: "تصدير JSON",
    scaleTitle: "مقياس التقييم",
    scaleHelp: "0 = لا يوجد/خطر ضعيف، 1 = خفيف، 2 = متوسط، 3 = مرتفع. النتيجة العامة تُحوّل إلى /100.",
    selectedLevel: "المستوى المختار",
    low: "منخفض",
    medium: "متوسط",
    high: "مرتفع",
    veryHigh: "مرتفع جدًا",
    fields: {
      firstName: "الاسم",
      lastName: "اللقب",
      gender: "الجنس",
      age: "العمر",
      matricule: "الرقم المهني",
      station: "مركز العمل",
      workshop: "الورشة / الخط",
      seniority: "الأقدمية",
      shift: "الفترة",
      contract: "نوع العقد",
      dominantHand: "اليد المستعملة أكثر",
      medicalHistory: "سوابق صحية / ملاحظات",
      task: "المهمة الملاحظة",
      date: "تاريخ الملاحظة",
    },
    types: {
      global: "شامل: TMS + ضغط نفسي + تنظيم",
      tms: "آلام العضلات والمفاصل",
      psychosocial: "نفسي اجتماعي / ضغط العمل",
      environment: "بيئة العمل الفيزيائية",
      organization: "تنظيم العمل",
      fatigue: "التعب / الاسترجاع",
      prescritReel: "المطلوب مقابل الحقيقي",
    },
  },

  tn: {
    dir: "rtl",
    title: "استبيانات",
    subtitle:
      "معلومات العاملة، وجيعة البدن، الستراس، التعب، ظروف الخدمة، والتنظيم بين الخدمة المكتوبة والخدمة الحقيقية.",
    language: "اللغة",
    operatorInfo: "معلومات العاملة / العامل",
    questionnaireType: "نوع الاستبيان",
    score: "السكور العام",
    interpretation: "التفسير",
    dimensionScore: "السكور حسب المحور",
    reset: "عاود من الأول",
    export: "خرّج JSON",
    scaleTitle: "Echelle mtaâ el évaluation",
    scaleHelp: "0 = ma famma chay/risque dh3if, 1 = khfif, 2 = moyen, 3 = 3ali. El score yet7awwel /100.",
    selectedLevel: "El niveau elli t5tar",
    low: "ضعيف",
    medium: "متوسط",
    high: "مرتفع",
    veryHigh: "مرتفع برشة",
    fields: {
      firstName: "الاسم",
      lastName: "اللقب",
      gender: "الجنس",
      age: "العمر",
      matricule: "الماتريكول",
      station: "البوست",
      workshop: "الورشة / اللاين",
      seniority: "قدّاش عندها / عندو يخدم",
      shift: "الشيفت",
      contract: "نوع الكونترا",
      dominantHand: "اليد اللي يستعملها / تستعملها أكثر",
      medicalHistory: "ملاحظات صحية / سوابق",
      task: "الخدمة اللي نلاحظو فيها",
      date: "نهار الملاحظة",
    },
    types: {
      global: "الكل: وجيعة البدن + ستراس + تنظيم",
      tms: "وجيعة البدن / المفاصل",
      psychosocial: "ستراس وضغط الخدمة",
      environment: "ظروف الخدمة",
      organization: "تنظيم الخدمة",
      fatigue: "التعب والراحة",
      prescritReel: "الخدمة المكتوبة والخدمة الحقيقية",
    },
  },

  en: {
    dir: "ltr",
    title: "Questionnaires",
    subtitle:
      "Identification, MSD symptoms, psychosocial risks, fatigue, environment, organization and prescribed vs real work.",
    language: "Language",
    operatorInfo: "Operator information",
    questionnaireType: "Questionnaire type",
    score: "Global score",
    interpretation: "Interpretation",
    dimensionScore: "Dimension score",
    reset: "Reset",
    export: "Export JSON",
    scaleTitle: "Evaluation scale",
    scaleHelp: "0 = none/low risk, 1 = mild, 2 = moderate, 3 = high. The total score is converted to /100.",
    selectedLevel: "Selected level",
    low: "Low",
    medium: "Moderate",
    high: "High",
    veryHigh: "Very high",
    fields: {
      firstName: "First name",
      lastName: "Last name",
      gender: "Gender",
      age: "Age",
      matricule: "ID / matricule",
      station: "Station",
      workshop: "Workshop / line",
      seniority: "Seniority",
      shift: "Shift",
      contract: "Contract type",
      dominantHand: "Dominant hand",
      medicalHistory: "Medical history / notes",
      task: "Observed task",
      date: "Observation date",
    },
    types: {
      global: "Global MSD + psychosocial + organization",
      tms: "MSD / body pain",
      psychosocial: "Psychosocial / work stress",
      environment: "Physical environment",
      organization: "Work organization",
      fatigue: "Fatigue / recovery",
      prescritReel: "Prescribed vs real work",
    },
  },
};

const QUESTION_GROUPS = {
  tms: {
    dimension: "TMS",
    questions: [
      {
        id: "tms_wrist_intensity",
        fr: "Quelle est l’intensité de la douleur ou de la gêne au niveau du poignet ou de la main dominante en fin de poste ?",
        ar: "ما هي شدة الألم أو الانزعاج على مستوى المعصم أو اليد الأكثر استعمالًا في نهاية فترة العمل؟",
        tn: "قدّاش تحس بالوجيعة في المعصم ولا في اليد اللي تستعملها أكثر في آخر الشيفت؟",
        en: "How intense is the pain or discomfort in the dominant wrist or hand at the end of the shift?",
        options: {
          fr: ["Aucune", "Légère", "Modérée", "Forte"],
          ar: ["لا يوجد", "خفيف", "متوسط", "قوي"],
          tn: ["ما فماش", "خفيفة", "متوسطة", "قوية"],
          en: ["None", "Mild", "Moderate", "Strong"],
        },
      },
      {
        id: "tms_wrist_frequency",
        fr: "À quelle fréquence la douleur au poignet/main apparaît-elle pendant le poste ?",
        ar: "كم مرة يظهر ألم المعصم/اليد أثناء فترة العمل؟",
        tn: "قدّاش من مرة تظهر وجيعة المعصم ولا اليد وقت الشيفت؟",
        en: "How often does wrist/hand pain occur during the shift?",
        options: {
          fr: ["Jamais", "Parfois", "Souvent", "Presque tout le poste"],
          ar: ["أبدًا", "أحيانًا", "غالبًا", "تقريبًا طوال الفترة"],
          tn: ["لا", "مرات", "برشة", "تقريبًا طول الشيفت"],
          en: ["Never", "Sometimes", "Often", "Almost all shift"],
        },
      },
      {
        id: "tms_finger_symptoms",
        fr: "Les gestes fins provoquent-ils douleur, fourmillement, engourdissement ou raideur aux doigts ?",
        ar: "هل تؤدي الحركات الدقيقة إلى الشعور بالألم أو التنميل أو الخدر أو التيبس في الأصابع؟",
        tn: "الخدمة الدقيقة تعملك وجيعة، تنميل، تخدير، ولا تيبّس في الصوابع؟",
        en: "Do fine motor tasks cause pain, tingling, numbness, or stiffness in the fingers?",
        options: {
          fr: ["Non", "Légèrement", "Modérément", "Fortement"],
          ar: ["لا", "خفيف", "متوسط", "قوي"],
          tn: ["لا", "شوية", "متوسط", "برشة"],
          en: ["No", "Slightly", "Moderately", "Strongly"],
        },
      },
      {
        id: "tms_grip_loss",
        fr: "Ressentez-vous une perte de force ou une difficulté à tenir l’outil, le tissu ou la pièce ?",
        ar: "هل تشعر بنقص في القوة أو بصعوبة في الإمساك بالأداة أو القماش أو القطعة؟",
        tn: "تحس يدك تضعف ولا تولّي تصعّب عليك تمسك الأداة ولا القماش؟",
        en: "Do you experience loss of strength or difficulty holding the tool, fabric, or part?",
        options: {
          fr: ["Jamais", "Rarement", "Souvent", "Très souvent"],
          ar: ["أبدًا", "نادرًا", "غالبًا", "دائمًا تقريبًا"],
          tn: ["لا", "نادر", "برشة", "ديما تقريبًا"],
          en: ["Never", "Rarely", "Often", "Very often"],
        },
      },
      {
        id: "tms_shoulder_intensity",
        fr: "Quelle est l'intensité de la fatigue, tension ou douleur aux épaules pendant le travail ?",
        ar: "ما شدة التعب أو التوتر أو الألم في الكتفين أثناء العمل؟",
        tn: "قدّاش قوة التعب ولا الشدّان ولا الوجيعة في الكتاف وقت الخدمة؟",
        en: "How intense is shoulder fatigue, tension, or pain during work?",
        options: {
          fr: ["Faible", "Modérée", "Élevée", "Très élevée"],
          ar: ["ضعيف", "متوسط", "مرتفع", "مرتفع جدًا"],
          tn: ["ضعيف", "متوسط", "قوي", "قوي برشة"],
          en: ["Low", "Moderate", "High", "Very high"],
        },
      },
      {
        id: "tms_shoulder_duration",
        fr: "Combien de temps les épaules restent-elles fatiguées ou douloureuses après le travail ?",
        ar: "كم تدوم آلام أو تعب الكتفين بعد العمل؟",
        tn: "قدّاش تقعد وجيعة ولا تعب الكتاف بعد الخدمة؟",
        en: "How long do shoulder pain or fatigue persist after work?",
        options: {
          fr: ["Ne persiste pas", "Moins d'1h", "Plusieurs heures", "Jusqu'au lendemain"],
          ar: ["لا يستمر", "أقل من ساعة", "عدة ساعات", "إلى اليوم التالي"],
          tn: ["ما تقعدش", "أقل من ساعة", "ساعات", "للغدوة"],
          en: ["Does not persist", "Less than 1h", "Several hours", "Until next day"],
        },
      },
      {
        id: "tms_neck_stiffness",
        fr: "Avez-vous une raideur ou douleur au cou liée au regard vers la tâche, la machine ou la table ?",
        ar: "هل يوجد تيبس أو ألم في الرقبة بسبب النظر المستمر نحو المهمة أو الآلة أو الطاولة؟",
        tn: "تحس رقبتك شادة ولا توجع من التركيز على الطاولة ولا الماكينة؟",
        en: "Do you experience neck stiffness or pain related to looking at the task, machine, or table?",
        options: {
          fr: ["Jamais", "Parfois", "Souvent", "Très souvent"],
          ar: ["أبدًا", "أحيانًا", "غالبًا", "دائمًا تقريبًا"],
          tn: ["لا", "مرات", "برشة", "ديما تقريبًا"],
          en: ["Never", "Sometimes", "Often", "Very often"],
        },
      },
      {
        id: "tms_back_pain",
        fr: "Ressentez-vous une gêne au dos ou au tronc après flexions, rotations ou manipulations répétées ?",
        ar: "هل تشعر بانزعاج في الظهر أو الجذع بعد الانحناء أو الدوران أو المناولات المتكررة؟",
        tn: "تحس بوجيعة في الظهر بعد الانحناء، الدوران، ولا المناولات المتعاودة؟",
        en: "Do you feel back or trunk discomfort after bending, twisting, or repeated handling?",
        options: {
          fr: ["Jamais", "Parfois", "Souvent", "Très souvent"],
          ar: ["أبدًا", "أحيانًا", "غالبًا", "دائمًا تقريبًا"],
          tn: ["لا", "مرات", "برشة", "ديما تقريبًا"],
          en: ["Never", "Sometimes", "Often", "Very often"],
        },
      },
      {
        id: "tms_lower_limb",
        fr: "La station debout ou assise prolongée provoque-t-elle gêne, lourdeur ou douleur aux jambes ?",
        ar: "هل الوقوف أو الجلوس الطويل يسبب ثقلًا أو ألمًا في الساقين؟",
        tn: "الوقفة ولا القعدة الطويلة تعملك ثقل ولا وجيعة في الساقين؟",
        en: "Does prolonged standing or sitting cause leg heaviness, discomfort, or pain?",
        options: {
          fr: ["Jamais", "Parfois", "Souvent", "Très souvent"],
          ar: ["أبدًا", "أحيانًا", "غالبًا", "دائمًا تقريبًا"],
          tn: ["لا", "مرات", "برشة", "ديما تقريبًا"],
          en: ["Never", "Sometimes", "Often", "Very often"],
        },
      },
      {
        id: "tms_symptoms_progression",
        fr: "Les douleurs augmentent-elles au fil du poste, en fin de journée ou en fin de semaine ?",
        ar: "هل تزداد الآلام مع تقدم فترة العمل أو في نهاية اليوم أو الأسبوع؟",
        tn: "الوجيعة تزيد مع الوقت في الشيفت، آخر النهار، ولا آخر السمانة؟",
        en: "Do pain symptoms increase during the shift, by the end of the day, or by the end of the week?",
        options: {
          fr: ["Non", "Un peu", "Oui nettement", "Très fortement"],
          ar: ["لا", "قليلًا", "نعم بوضوح", "بشكل قوي جدًا"],
          tn: ["لا", "شوية", "إي بوضوح", "برشة برشة"],
          en: ["No", "A little", "Clearly yes", "Very strongly"],
        },
      },
      {
        id: "tms_recovery_weekend",
        fr: "Les douleurs diminuent-elles ou disparaissent-elles après le repos, le week-end ou un changement de tâche ?",
        ar: "هل تخف الآلام أو تختفي بعد الراحة أو عطلة نهاية الأسبوع أو تغيير المهمة؟",
        tn: "الوجيعة تنقص ولا تختفي بعد الراحة، الويكاند، ولا تبديل الخدمة؟",
        en: "Do the symptoms decrease or disappear after rest, weekends, or task changes?",
        reverse: true,
        options: {
          fr: ["Oui totalement", "Partiellement", "Peu", "Non"],
          ar: ["نعم تمامًا", "جزئيًا", "قليلًا", "لا"],
          tn: ["إي كليًا", "شوية", "قليل", "لا"],
          en: ["Yes completely", "Partly", "Little", "No"],
        },
      },
      {
        id: "tms_sleep_pain",
        fr: "Les douleurs perturbent-elles le sommeil ou la récupération hors travail ?",
        ar: "هل تؤثر الآلام على النوم أو الاسترجاع خارج العمل؟",
        tn: "الوجيعة تأثر على النوم ولا الراحة برا الخدمة؟",
        en: "Do pain symptoms disturb sleep or recovery outside work?",
        options: {
          fr: ["Non", "Rarement", "Souvent", "Très souvent"],
          ar: ["لا", "نادرًا", "غالبًا", "دائمًا تقريبًا"],
          tn: ["لا", "نادر", "برشة", "ديما تقريبًا"],
          en: ["No", "Rarely", "Often", "Very often"],
        },
      },
      {
        id: "tms_medical_consult",
        fr: "Avez-vous déjà consulté ou pensé consulter pour ces douleurs liées au travail ?",
        ar: "هل سبق أن استشرت أو فكرت في استشارة طبيب بسبب هذه الآلام المرتبطة بالعمل؟",
        tn: "مشيت ولا خممت تمشي للطبيب بسبب الوجيعة المرتبطة بالخدمة؟",
        en: "Have you consulted or considered consulting a doctor for these work-related pain symptoms?",
        options: {
          fr: ["Non", "J'y ai pensé", "Oui une fois", "Oui plusieurs fois"],
          ar: ["لا", "فكرت في ذلك", "نعم مرة", "نعم عدة مرات"],
          tn: ["لا", "خممت", "إي مرة", "إي برشة مرات"],
          en: ["No", "Considered it", "Yes once", "Yes several times"],
        },
      },
      {
        id: "tms_functional_limit",
        fr: "Les douleurs limitent-elles certains gestes : couper, coudre, repasser, porter, contrôler ou emballer ?",
        ar: "هل تحد الآلام من بعض الحركات مثل القص أو الخياطة أو الكي أو الحمل أو المراقبة أو التغليف؟",
        tn: "الوجيعة تحدّك في القص، الخياطة، الكي، الحمل، الكنترول ولا التغليف؟",
        en: "Do pain symptoms limit gestures such as cutting, sewing, ironing, carrying, checking, or packaging?",
        options: {
          fr: ["Non", "Un peu", "Souvent", "Beaucoup"],
          ar: ["لا", "قليلًا", "غالبًا", "كثيرًا"],
          tn: ["لا", "شوية", "برشة", "برشة برشة"],
          en: ["No", "A little", "Often", "A lot"],
        },
      },
      {
        id: "tms_pain_side",
        fr: "La gêne est-elle surtout du côté dominant ou du côté le plus sollicité par la tâche ?",
        ar: "هل الانزعاج يظهر خاصة في الجانب المستعمل أكثر في المهمة؟",
        tn: "الوجيعة أكثر في الجهة اللي تستعملها أكثر في الخدمة؟",
        en: "Is discomfort mainly on the dominant side or the side most used by the task?",
        options: {
          fr: ["Non", "Parfois", "Souvent", "Très clairement"],
          ar: ["لا", "أحيانًا", "غالبًا", "بوضوح كبير"],
          tn: ["لا", "مرات", "برشة", "واضح برشة"],
          en: ["No", "Sometimes", "Often", "Very clearly"],
        },
      },
      {
        id: "tms_morning_stiffness",
        fr: "Ressentez-vous une raideur ou gêne au début du poste avant même de commencer pleinement ?",
        ar: "هل تشعر بتيبس أو انزعاج في بداية العمل قبل الانطلاق الكامل؟",
        tn: "تحس بروحك شاد ولا موجوع في بداية الشيفت قبل ما تبدأ مليح؟",
        en: "Do you feel stiffness or discomfort at the beginning of the shift before fully starting?",
        options: {
          fr: ["Jamais", "Rarement", "Souvent", "Très souvent"],
          ar: ["أبدًا", "نادرًا", "غالبًا", "دائمًا تقريبًا"],
          tn: ["لا", "نادر", "برشة", "ديما تقريبًا"],
          en: ["Never", "Rarely", "Often", "Very often"],
        },
      },
      {
        id: "tms_heat_cold_effect",
        fr: "Le froid, l'humidité ou la chaleur accentuent-ils les douleurs ou raideurs articulaires ?",
        ar: "هل يزيد البرد أو الرطوبة أو الحرارة من الآلام أو تيبس المفاصل؟",
        tn: "البرد، الرطوبة ولا السخانة يزيدو الوجيعة ولا التيبّس؟",
        en: "Do cold, humidity, or heat increase joint pain or stiffness?",
        options: {
          fr: ["Non", "Parfois", "Souvent", "Très souvent"],
          ar: ["لا", "أحيانًا", "غالبًا", "دائمًا تقريبًا"],
          tn: ["لا", "مرات", "برشة", "ديما تقريبًا"],
          en: ["No", "Sometimes", "Often", "Very often"],
        },
      },
      {
        id: "tms_need_recovery",
        fr: "Avez-vous besoin d'un temps de récupération important après le poste à cause de douleurs physiques ?",
        ar: "هل تحتاج إلى وقت استرجاع مهم بعد العمل بسبب آلام جسدية؟",
        tn: "تحتاج وقت راحة كبير بعد الشيفت بسبب وجيعة البدن؟",
        en: "Do you need significant recovery time after the shift because of physical pain?",
        options: {
          fr: ["Non", "Un peu", "Souvent", "Très souvent"],
          ar: ["لا", "قليلًا", "غالبًا", "دائمًا تقريبًا"],
          tn: ["لا", "شوية", "برشة", "ديما تقريبًا"],
          en: ["No", "A little", "Often", "Very often"],
        },
      },
      {
        id: "tms_symptom_reporting",
        fr: "Avez-vous déjà signalé ces douleurs au responsable, à la médecine du travail ou à une collègue/un collègue ?",
        ar: "هل سبق أن أخبرت المسؤول أو طب الشغل أو زميلًا بهذه الآلام؟",
        tn: "حكيت قبل على الوجيعة للمسؤول، طب الشغل، ولا زميل/زميلة؟",
        en: "Have you reported these pain symptoms to a supervisor, occupational health, or a colleague?",
        reverse: true,
        options: {
          fr: ["Oui clairement", "Oui brièvement", "Non mais possible", "Non jamais"],
          ar: ["نعم بوضوح", "نعم باختصار", "لا لكن ممكن", "لا أبدًا"],
          tn: ["إي بوضوح", "إي شوية", "لا أما ممكن", "لا أبدًا"],
          en: ["Yes clearly", "Yes briefly", "No but possible", "No never"],
        },
      },
      {
        id: "tms_priority_segment",
        fr: "Quel segment corporel vous semble le plus prioritaire à analyser en détail ?",
        ar: "أي جزء من الجسم يبدو لك الأكثر أولوية للتحليل؟",
        tn: "شنوة أكثر بلاصة في البدن لازم نحللوها بالتفصيل؟",
        en: "Which body segment seems most important to analyze in detail?",
        options: {
          fr: ["Main/poignet", "Épaule/cou", "Dos/tronc", "Jambes/pieds"],
          ar: ["اليد/المعصم", "الكتف/الرقبة", "الظهر/الجذع", "الساقان/القدمان"],
          tn: ["اليد/المعصم", "الكتاف/الرقبة", "الظهر/البدن", "الساقين/الصوابع"],
          en: ["Hand/wrist", "Shoulder/neck", "Back/trunk", "Legs/feet"],
        },
      },
    ],
  },

  organization: {
    dimension: "Organisation",
    questions: [
      {
        id: "org_repetition_cycles",
        fr: "Les mêmes gestes se répètent-ils sur des cycles courts sans variation suffisante ?",
        ar: "هل تتكرر نفس الحركات في دورات قصيرة دون تنويع كافٍ؟",
        tn: "نفس الحركات تتعاود في سيكلات قصيرة من غير تبديل كافي؟",
        en: "Are the same gestures repeated in short cycles without enough variation?",
        options: {
          fr: ["Rarement", "Parfois", "Souvent", "En continu"],
          ar: ["نادرًا", "أحيانًا", "غالبًا", "باستمرار"],
          tn: ["نادر", "مرات", "برشة", "طول الوقت"],
          en: ["Rarely", "Sometimes", "Often", "Continuously"],
        },
      },
      {
        id: "org_cycle_margin",
        fr: "Le temps de cycle laisse-t-il une marge suffisante pour ajuster le geste sans accélération excessive ?",
        ar: "هل وقت الدورة يسمح بهامش كافٍ لتعديل الحركة دون تسريع مفرط؟",
        tn: "وقت السيكل يعطيك هامش تبدل الحركة من غير ما تجري برشة؟",
        en: "Does cycle time leave enough margin to adjust gestures without excessive acceleration?",
        reverse: true,
        options: {
          fr: ["Oui totalement", "Plutôt oui", "Peu", "Pas du tout"],
          ar: ["نعم تمامًا", "نعم إلى حد ما", "قليل", "لا أبدًا"],
          tn: ["إي برشة", "إي شوية", "قليل", "لا أبدًا"],
          en: ["Yes fully", "Rather yes", "Little", "Not at all"],
        },
      },
      {
        id: "org_force",
        fr: "La tâche exige-t-elle un effort de prise, traction, pression, maintien ou manipulation de tissu lourd ?",
        ar: "هل تتطلب المهمة قوة في القبض أو السحب أو الضغط أو التثبيت أو التعامل مع قماش ثقيل؟",
        tn: "الخدمة تطلب قوة في المسك، الجرّ، الضغط، التثبيت، ولا التعامل مع قماش ثقيل؟",
        en: "Does the task require gripping, pulling, pressing, holding, or handling heavy fabric?",
        options: {
          fr: ["Non", "Faible", "Modéré", "Important"],
          ar: ["لا", "ضعيف", "متوسط", "مهم"],
          tn: ["لا", "ضعيف", "متوسط", "قوي"],
          en: ["No", "Low", "Moderate", "High"],
        },
      },
      {
        id: "org_material_variability",
        fr: "La variabilité des tissus, dimensions ou commandes oblige-t-elle à changer souvent de gestes ou d'organisation ?",
        ar: "هل اختلاف القماش أو الأبعاد أو الطلبات يفرض تغييرًا متكررًا في الحركات أو التنظيم؟",
        tn: "اختلاف القماش، القياسات، ولا الكوموندات يفرض تبديل الحركات والتنظيم؟",
        en: "Does variability in fabrics, dimensions, or orders require frequent changes in gestures or organization?",
        options: {
          fr: ["Non", "Un peu", "Souvent", "Très souvent"],
          ar: ["لا", "قليلًا", "غالبًا", "دائمًا تقريبًا"],
          tn: ["لا", "شوية", "برشة", "ديما تقريبًا"],
          en: ["No", "A little", "Often", "Very often"],
        },
      },
      {
        id: "org_rotation",
        fr: "Existe-t-il une rotation réelle des tâches réduisant la répétitivité du même segment corporel ?",
        ar: "هل توجد مداورة حقيقية للمهام تقلل الضغط على نفس الجزء من الجسم؟",
        tn: "فما rotation حقيقية تنقص الضغط على نفس بلاصة في البدن؟",
        en: "Is there real task rotation reducing load on the same body segment?",
        reverse: true,
        options: {
          fr: ["Oui régulièrement", "Parfois", "Rarement", "Jamais"],
          ar: ["نعم بانتظام", "أحيانًا", "نادرًا", "أبدًا"],
          tn: ["إي بانتظام", "مرات", "نادر", "لا"],
          en: ["Yes regularly", "Sometimes", "Rarely", "Never"],
        },
      },
    ],
  },

 const questionnaire = {
  fatigue: {
    dimension: "Fatigue",
    questions: Array.from({ length: 20 }, (_, i) => {
      const fr = [
        "Quel est votre niveau de fatigue générale en fin de poste ?",
        "La concentration continue provoque-t-elle une fatigue mentale ?",
        "Les pauses permettent-elles une récupération suffisante des mains, épaules, dos et attention ?",
        "La fatigue du travail influence-t-elle le sommeil ou la récupération hors travail ?",
        "En fin de poste, observez-vous un ralentissement ou plus d'erreurs ?",
        "La fatigue augmente-t-elle avec la durée du poste ?",
        "Avez-vous besoin d'un effort supplémentaire pour maintenir la qualité en fin de journée ?",
        "La fatigue rend-elle les gestes plus imprécis ?",
        "La fatigue provoque-t-elle crispation musculaire ou tensions ?",
        "La fatigue diminue-t-elle votre vigilance sur les détails qualité ?",
        "Les pauses sont-elles placées au bon moment par rapport aux pics de fatigue ?",
        "La récupération entre deux journées de travail est-elle suffisante ?",
        "La fatigue est-elle plus forte lors des commandes complexes ou variables ?",
        "La fatigue se manifeste-t-elle par douleurs, lourdeurs ou perte de vitesse ?",
        "Ressentez-vous une fatigue visuelle liée aux détails, coutures ou défauts ?",
        "La fatigue augmente-t-elle quand la température, le bruit ou l'éclairage sont défavorables ?",
        "La fatigue oblige-t-elle à modifier votre posture ou votre manière de travailler ?",
        "La fatigue est-elle discutée ou prise en compte par l'organisation ?",
        "La fin de semaine est-elle plus difficile que le début de semaine ?",
        "Avez-vous une stratégie personnelle pour récupérer ou réduire la fatigue pendant le poste ?",
      ][i];

      const en = [
        "What is your general fatigue level at the end of your shift?",
        "Does continuous concentration cause mental fatigue?",
        "Do breaks allow sufficient recovery for hands, shoulders, back, and attention?",
        "Does work fatigue influence your sleep or recovery outside of work?",
        "Do you notice a slowdown or more errors at the end of your shift?",
        "Does fatigue increase with the length of the shift?",
        "Do you need extra effort to maintain quality at the end of the day?",
        "Does fatigue make your movements more imprecise?",
        "Does fatigue cause muscle tension or stiffness?",
        "Does fatigue decrease your alertness regarding quality details?",
        "Are breaks timed correctly in relation to fatigue peaks?",
        "Is the recovery between two working days sufficient?",
        "Is fatigue stronger during complex or variable orders?",
        "Does fatigue manifest as pain, heaviness, or loss of speed?",
        "Do you experience eye strain related to details, seams, or defects?",
        "Does fatigue increase when temperature, noise, or lighting are unfavorable?",
        "Does fatigue force you to change your posture or way of working?",
        "Is fatigue discussed or taken into account by the management?",
        "Is the end of the week more difficult than the beginning?",
        "Do you have a personal strategy to recover or reduce fatigue during the shift?",
      ][i];

      const ar = [
        "ما هو مستوى تعبك العام في نهاية الدوام؟",
        "هل يسبب التركيز المستمر تعباً ذهنياً؟",
        "هل تسمح فترات الراحة باستعادة نشاط اليدين، الأكتاف، الظهر والتركيز؟",
        "هل يؤثر تعب العمل على النوم أو الراحة خارج أوقات العمل؟",
        "في نهاية الدوام، هل تلاحظ بطئاً أو زيادة في الأخطاء؟",
        "هل يزداد التعب مع زيادة ساعات الدوام؟",
        "هل تحتاج لبذل جهد إضافي للحفاظ على الجودة في نهاية اليوم؟",
        "هل يجعل التعب حركاتك أقل دقة؟",
        "هل يسبب التعب تشنجاً أو توتراً عضلياً؟",
        "هل يقلل التعب من يقظتك تجاه تفاصيل الجودة؟",
        "هل تأتي فترات الراحة في الوقت المناسب مقارنة بذروة التعب؟",
        "هل الراحة بين يومي عمل كافية؟",
        "هل يكون التعب أشد عند التعامل مع طلبيات معقدة أو متغيرة؟",
        "هل يظهر التعب في شكل آلام، ثقل أو نقص في السرعة؟",
        "هل تشعر بتعب بصري مرتبط بالتفاصيل، الخياطة أو العيوب؟",
        "هل يزداد التعب عندما تكون الحرارة، الضوضاء أو الإضاءة سيئة؟",
        "هل يجبرك التعب على تغيير وضعية جسمك أو طريقة عملك؟",
        "هل تتم مناقشة التعب أو أخذه بعين الاعتبار من قبل الإدارة؟",
        "هل تكون نهاية الأسبوع أصعب من بدايتها؟",
        "هل لديك استراتيجية شخصية للراحة أو تقليل التعب أثناء الدوام؟",
      ][i];

      const tn = [
        "شنية حالة التعب متاعك في آخر النهار؟",
        "التركيز المتواصل يتعبلك راسك؟",
        "القايلات (الاستراحة) يخليو يديك، كتافك، ظهرك وتركيزك يرتاحو بالباهي؟",
        "تعب الخدمة يقلقلك نومك وإلا راحتك في الدار؟",
        "في آخر النهار، تولي تخدم ببطء وإلا تغلط أكثر؟",
        "التعب يزيد كل ما الوقت يطوال؟",
        "لازمك مجهود أكثر باش تحافظ على الجودة في آخر النهار؟",
        "التعب يخلي يديك تخدم موش بالدقة اللازمة؟",
        "التعب يعملك كبسة في عضلاتك وإلا توتر؟",
        "التعب يخليك معادش تفيق بالتفاصيل الصغيرة متاع الجودة؟",
        "القايلات في وقتهم كي تبدا تعبان بالباهي؟",
        "الراحة بين نهارين خدمة تكفيك باش تسترجع قوتك؟",
        "التعب يزيد كي تبدا الكوموند صعيبة وإلا متبدلة؟",
        "التعب يظهر في وجيعة، رزانة في البدن وإلا تولي تخدم بالرزين؟",
        "عينيك يتعبو من تثبيت في التفاصيل، الخياطة وإلا الديفوات؟",
        "التعب يزيد كي تبدا السخانة، الحس وإلا الضوء موش باهين؟",
        "التعب يخليك تبدل قعدتك وإلا طريقتك في الخدمة؟",
        "التعب متاعكم تحكيو فيه وإلا الإدارة عاملتلو حساب؟",
        "آخر الجمعة أصعب من أولها؟",
        "عندك طريقة خاصة بيك باش ترتاح وإلا تنقص التعب وسط الخدمة؟",
      ][i];

      return {
        id: `fatigue_q_${i + 1}`,
        type: "fatigue",
        dimension: "Fatigue",
        fr, en, ar, tn,
        reverse: [2, 10, 11, 17, 19].includes(i),
        options: {
          fr: ["Non / faible", "Un peu", "Souvent", "Très fortement"],
          ar: ["لا / ضعيف", "قليلًا", "غالبًا", "بقوة"],
          tn: ["لا / شوية", "شوية", "برشة", "برشة برشة"],
          en: ["No / low", "A little", "Often", "Very strongly"],
        },
      };
    }),
  },

  psychosocial: {
    dimension: "RPS",
    questions: Array.from({ length: 20 }, (_, i) => {
      const fr = [
        "La pression temporelle liée aux délais, cadences ou urgences de production est-elle importante ?",
        "La peur de l'erreur ou du défaut qualité oblige-t-elle à rester constamment vigilante/vigilant ?",
        "Avez-vous assez de marge de manœuvre pour adapter la méthode, la posture ou l'ordre des gestes ?",
        "Le soutien des collègues ou responsables est-il suffisant en cas de difficulté ?",
        "Votre effort réel, vos ajustements et votre précision sont-ils reconnus ?",
        "Les objectifs de quantité, qualité et délai sont-ils clairs et stables ?",
        "Ressentez-vous un conflit entre vitesse, qualité, sécurité et confort ?",
        "Les remarques, urgences ou contrôles augmentent-ils la tension émotionnelle ?",
        "Pouvez-vous signaler une difficulté sans peur d'être jugée/jugé ?",
        "Les responsabilités sont-elles cohérentes avec les moyens disponibles ?",
        "Les imprévus sont-ils gérés avec soutien plutôt qu'avec pression ?",
        "Le collectif permet-il l'entraide pendant les moments difficiles ?",
        "Les changements de consignes sont-ils expliqués clairement ?",
        "Avez-vous le sentiment de pouvoir bien faire votre travail ?",
        "Le travail réel invisible est-il reconnu par l'encadrement ?",
        "Les contraintes qualité génèrent-elles une charge mentale importante ?",
        "La surveillance ou le contrôle permanent augmente-t-il le stress ?",
        "Existe-t-il une possibilité de discuter des difficultés du poste ?",
        "Les exigences contradictoires provoquent-elles fatigue ou frustration ?",
        "Le niveau de stress global du poste vous semble-t-il acceptable ?",
      ][i];

      const en = [
        "Is the time pressure related to deadlines or production rates significant?",
        "Does the fear of errors or quality defects force you to remain constantly vigilant?",
        "Do you have enough leeway to adapt your method, posture, or order of movements?",
        "Is the support from colleagues or managers sufficient in case of difficulty?",
        "Is your actual effort, adjustments, and precision recognized?",
        "Are the quantity, quality, and deadline objectives clear and stable?",
        "Do you feel a conflict between speed, quality, safety, and comfort?",
        "Do remarks, emergencies, or controls increase emotional tension?",
        "Can you report a difficulty without fear of being judged?",
        "Are responsibilities consistent with the available resources?",
        "Are unexpected events managed with support rather than pressure?",
        "Does the team allow for mutual aid during difficult moments?",
        "Are changes in instructions explained clearly?",
        "Do you feel you are able to do your job well?",
        "Is your invisible real work recognized by the management?",
        "Do quality constraints generate a significant mental workload?",
        "Does constant monitoring or control increase stress?",
        "Is there an opportunity to discuss the difficulties of the job?",
        "Do contradictory requirements cause fatigue or frustration?",
        "Does the overall stress level of the position seem acceptable to you?",
      ][i];

      const ar = [
        "هل ضغط الوقت المرتبط بالمواعيد أو وتيرة الإنتاج كبير؟",
        "هل الخوف من الخطأ أو عيوب الجودة يجبرك على البقاء يقظاً باستمرار؟",
        "هل لديك مساحة كافية لتعديل الطريقة أو الوضعية أو ترتيب الحركات؟",
        "هل دعم الزملاء أو المسؤولين كافٍ في حال وجود صعوبة؟",
        "هل يتم تقدير مجهودك الحقيقي وتعديلاتك ودقتك؟",
        "هل أهداف الكمية والجودة والمواعيد واضحة ومستقرة؟",
        "هل تشعر بصراع بين السرعة والجودة والسلامة والراحة؟",
        "هل تزيد الملاحظات أو حالات الطوارئ أو الرقابة من التوتر العاطفي؟",
        "هل يمكنك التبليغ عن صعوبة دون خوف من الحكم عليك؟",
        "هل المسؤوليات تتماشى مع الوسائل المتاحة؟",
        "هل يتم التعامل مع الظروف غير المتوقعة بالدعم بدلاً من الضغط؟",
        "هل تسمح روح المجموعة بالمساعدة المتبادلة في الأوقات الصعبة؟",
        "هل يتم شرح التغييرات في التعليمات بوضوح؟",
        "هل تشعر أنك قادر على أداء عملك بشكل جيد؟",
        "هل يتم الاعتراف بالعمل الحقيقي غير المرئي من قبل الإدارة؟",
        "هل تولد قيود الجودة عبئاً ذهنياً كبيراً؟",
        "هل تزيد المراقبة المستمرة من التوتر؟",
        "هل هناك إمكانية لمناقشة صعوبات العمل؟",
        "هل تسبب المتطلبات المتناقضة تعباً أو إحباطاً؟",
        "هل يبدو مستوى التوتر العام في العمل مقبولاً بالنسبة لك؟",
      ][i];

      const tn = [
        "فمة ضغط كبير متاع وقت، كادونس وإلا كوموندات مزروبة؟",
        "الخوف من الغلطة يخليك ديما عاصب ومثبت؟",
        "عندك حرية باش تبدل طريقتك، قعدتك وإلا ترتيب الخدمة؟",
        "كي تلقى صعوبة، تلقى مساندة من الزملاء وإلا المسؤولين؟",
        "مجهودك، التعديلات اللي تعملها ودقتك يستعرفو بيهم؟",
        "الخدمة المطلوبة (كمية ونوعية) واضحة وقارة؟",
        "تحس فمة تناقض بين الزربة، الجودة، السلامة وراحتك؟",
        "الملاحظات، الزربة والكنترول يوتولك أعصابك؟",
        "تنجم تحكي على مشكلة من غير ما تخاف لا يحكمو عليك بالخايب؟",
        "المسؤوليات اللي عندك تمشي مع الإمكانيات اللي عندك؟",
        "المشاكل اللي تطلع فجأة تتعامل بالدعم موش بالكبسان؟",
        "الجروب يعاونو بعضهم كي تبدا الخدمة كاسحة؟",
        "التعليمات الجديدة يفسروها بالباهي؟",
        "تحس روحك تنجم تخدم خدمتك على أكمل وجه؟",
        "الخدمة 'المخفية' اللي تعملها يستعرف بيها الشيف؟",
        "شروط الجودة تتعبلك راسك برشة؟",
        "العسة والكنترول ديما يركبلك الستريس؟",
        "فمة فرصة باش تحكيو على مشاكل الخدمة؟",
        "الطلبات المتناقضة تتعبك وإلا تقلقك؟",
        "الستريس العام في الخدمة يتسمى مقبول؟",
      ][i];

      return {
        id: `rps_q_${i + 1}`,
        type: "psychosocial",
        dimension: "RPS",
        fr, en, ar, tn,
        reverse: [2, 3, 4, 5, 8, 11, 12, 13, 14, 17, 19].includes(i),
        options: {
          fr: ["Non / faible", "Un peu", "Souvent", "Très fortement"],
          ar: ["لا / ضعيف", "قليلًا", "غالبًا", "بقوة"],
          tn: ["لا / شوية", "شوية", "برشة", "برشة برشة"],
          en: ["No / low", "A little", "Often", "Very strongly"],
        },
      };
    }),
  },

  environment: {
    dimension: "Environnement",
    questions: Array.from({ length: 20 }, (_, i) => {
      const fr = [
        "L'éclairage permet-il de voir clairement détails, coutures, repères, défauts ou lignes de coupe ?",
        "Y a-t-il des ombres, reflets ou éblouissements qui obligent à modifier la posture ?",
        "Le froid, la chaleur ou les variations de température gênent-ils les gestes fins ?",
        "Le bruit, les interruptions ou l'ambiance de l'atelier augmentent-ils la tension ?",
        "L'espace disponible permet-il d'accéder aux outils, tissus ou pièces sans gestes contraints ?",
        "L'état des outils, tables, machines ou accessoires facilite-t-il le travail ?",
        "La hauteur du plan de travail est-elle adaptée à la tâche et à la personne ?",
        "La distance entre matière, outil et zone de travail évite-t-elle les atteintes excessives ?",
        "Le siège ou l'appui disponible permet-il une posture stable et confortable ?",
        "Le sol, les passages et les zones de stockage réduisent-ils les déplacements inutiles ?",
        "Les outils sont-ils placés de manière à éviter torsions et extensions du bras ?",
        "La qualité de l'air, poussière ou fibres gênent-elles la respiration ou la concentration ?",
        "La température affecte-t-elle la dextérité des doigts ou la souplesse articulaire ?",
        "Le poste permet-il d'alterner debout/assis quand c'est nécessaire ?",
        "Les sources de bruit empêchent-elles la communication ou augmentent-elles la vigilance ?",
        "Les machines ou équipements vibrent-ils ou créent-ils des contraintes supplémentaires ?",
        "Les zones de rangement évitent-elles les ports ou manipulations inutiles ?",
        "L'environnement permet-il de travailler sans pression visuelle excessive ?",
        "Le poste est-il suffisamment réglable selon la taille ou les préférences de l'opératrice/opérateur ?",
        "L'environnement global du poste favorise-t-il une réalisation sûre et confortable ?",
      ][i];

      const en = [
        "Does the lighting allow you to clearly see details, seams, marks, defects, or cutting lines?",
        "Are there shadows, reflections, or glares that force you to change your posture?",
        "Does cold, heat, or temperature variations hinder fine movements?",
        "Does noise, interruptions, or the workshop atmosphere increase tension?",
        "Does the available space allow access to tools, fabrics, or parts without constrained movements?",
        "Does the condition of tools, tables, machines, or accessories facilitate the work?",
        "Is the height of the work surface adapted to the task and the person?",
        "Does the distance between material, tool, and work area avoid excessive reaching?",
        "Does the seat or support available allow for a stable and comfortable posture?",
        "Do the floor, aisles, and storage areas reduce unnecessary movement?",
        "Are tools placed to avoid twisting and extending the arms?",
        "Does air quality, dust, or fibers hinder breathing or concentration?",
        "Does the temperature affect finger dexterity or joint flexibility?",
        "Does the workstation allow for alternating between standing and sitting when necessary?",
        "Do noise sources prevent communication or increase vigilance?",
        "Do machines or equipment vibrate or create additional constraints?",
        "Do storage areas avoid unnecessary carrying or handling?",
        "Does the environment allow for work without excessive visual pressure?",
        "Is the workstation sufficiently adjustable according to the operator's size or preferences?",
        "Does the overall environment of the workstation promote safe and comfortable performance?",
      ][i];

      const ar = [
        "هل تسمح الإضاءة برؤية التفاصيل، الخياطة، العيوب أو خطوط القص بوضوح؟",
        "هل هناك ظلال أو انعكاسات تجبرك على تغيير وضعيتك؟",
        "هل يعيق البرد، الحر أو تقلب الحرارة الحركات الدقيقة؟",
        "هل يزيد الضجيج، المقاطعات أو جو الورشة من التوتر؟",
        "هل تسمح المساحة بالوصول للأدوات أو القماش دون حركات صعبة؟",
        "هل تساعد حالة الأدوات، الطاولات أو الماكينات على تسهيل العمل؟",
        "هل ارتفاع سطح العمل مناسب للمهمة وللشخص؟",
        "هل المسافة بين المادة والأداة ومنطقة العمل تمنع التمدد الزائد للجسم؟",
        "هل الكرسي أو المسند المتاح يسمح بوضعية مستقرة ومريحة؟",
        "هل تقلل الأرضية والممرات ومناطق التخزين من التنقلات غير الضرورية؟",
        "هل يتم وضع الأدوات بطريقة تتجنب التواء أو تمديد الذراع؟",
        "هل تؤثر جودة الهواء أو الغبار أو الألياف على التنفس أو التركيز؟",
        "هل تؤثر الحرارة على براعة الأصابع أو مرونة المفاصل؟",
        "هل يسمح مكان العمل بالتبديل بين الوقوف والجلوس عند الضرورة؟",
        "هل تمنع مصادر الضوضاء التواصل أو تزيد من الإرهاق؟",
        "هل تهتز الآلات أو المعدات أو تسبب ضغوطاً إضافية؟",
        "هل مناطق التخزين تجنبك الحمل أو المناولة غير الضرورية؟",
        "هل تسمح البيئة بالعمل دون ضغط بصري مفرط؟",
        "هل مكان العمل قابل للتعديل بما يكفي حسب طول أو تفضيلات العامل؟",
        "هل تشجع البيئة العامة للعمل على الإنجاز الآمن والمريح؟",
      ][i];

      const tn = [
        "الضوء يخليك تشوف بالباهي التفاصيل، الخياطة والقصة؟",
        "فمة خيال وإلا ضوء يجهر يخليك تبدل قعدتك؟",
        "السخانة وإلا البرد يقلقوك كي تخدم خدمة جويدة؟",
        "الحس والجو في الورشة يركبلك الستريس؟",
        "البلاصة واسعة وتخليك توصل للي تحب من غير ما تتمحط؟",
        "حالة الماكينات والطاولات تعاونك في الخدمة؟",
        "علو الطاولة يساعدك ويساعد الخدمة اللي تعمل فيها؟",
        "المسافة بين السلعة والماكينة باهية وإلا لازمك تتجبد برشة؟",
        "الكرسي اللي تخدم عليه يخليك قاعد مرتاح ورزين؟",
        "القاعة والممرات منظمين بحيث ما تمشيش وتجي برشة في الفارغ؟",
        "الماكينات والماتريال محطوطين بطريقة تخليك ما تلويش بدنك؟",
        "الهواء وإلا الغبرة يقلقوك في النفس وإلا في التركيز؟",
        "السخانة تأثرلك على خدمة صوابعك وإلا ركايبيك؟",
        "تنجم تخدم مرة واقف ومرة قاعد كي تستحق؟",
        "الحس يخليك ما تنجمش تتفاهم مع صحابك وإلا يوتّرك؟",
        "الماكينات فيهم رعد (vibrations) يقلقك في الخدمة؟",
        "البلاصة اللي تحط فيها السلعة قريبة وتفاديك الهزان والنفضان؟",
        "جو الخدمة يخليك تخدم مرتاح من غير ما تعب عينيك برشة؟",
        "المكينة والكرسي يتبدلو على قياسك وإلا كيف ما تحب أنت؟",
        "جو الورشة عموماً يخليك تخدم متهني ومرتاح؟",
      ][i];

      return {
        id: `env_q_${i + 1}`,
        type: "environment",
        dimension: "Environnement",
        fr, en, ar, tn,
        reverse: [0, 4, 5, 6, 7, 8, 9, 10, 13, 16, 18, 19].includes(i),
        options: {
          fr: ["Non / faible", "Un peu", "Souvent", "Très fortement"],
          ar: ["لا / ضعيف", "قليلًا", "غالبًا", "بقوة"],
          tn: ["لا / شوية", "شوية", "برشة", "برشة برشة"],
          en: ["No / low", "A little", "Often", "Very strongly"],
        },
      };
    }),
  },

  prescritReel: {
    dimension: "Prescrit/Réel",
    questions: Array.from({ length: 20 }, (_, i) => {
      const fr = [
        "Existe-t-il un écart entre la fiche d'opération prévue et la manière réelle de faire le travail ?",
        "Les exigences qualité entraînent-elles des reprises, contrôles visuels ou micro-ajustements non prévus ?",
        "La variabilité des tissus, dimensions ou commandes modifie-t-elle les gestes et le temps réel ?",
        "Y a-t-il des gestes, contrôles, corrections ou déplacements nécessaires mais non inscrits dans la fiche ?",
        "Le temps réel dépasse-t-il le temps prescrit à cause de la variabilité ou de la qualité ?",
        "L'opératrice/opérateur doit-elle/il adapter la méthode pour atteindre la qualité attendue ?",
        "Les instructions écrites décrivent-elles suffisamment les difficultés réelles rencontrées ?",
        "Les aléas matière, machine ou commande sont-ils pris en compte dans le temps prévu ?",
        "Les micro-ajustements de tissu ou de pièce sont-ils visibles dans la fiche d'opération ?",
        "La fiche tient-elle compte des différences entre début et fin de poste ?",
        "Les corrections qualité ajoutent-elles une charge non mesurée ?",
        "Le travail réel demande-t-il plus de précision que ce qui est écrit ?",
        "Les déplacements et recherches d'outils sont-ils inclus dans le temps prescrit ?",
        "Les pauses nécessaires à la récupération sont-elles compatibles avec le prescrit ?",
        "La méthode prescrite est-elle applicable avec tous les types de tissus ou commandes ?",
        "Les écarts observés sont-ils discutés avec les opératrices/opérateurs ?",
        "L'experience individuelle modifie-t-elle fortement la manière réelle de faire ?",
        "La qualité finale dépend-elle d'astuces ou de savoir-faire non formalisés ?",
        "Le prescrit permet-il de comprendre les contraintes TMS réelles ?",
        "Les écarts prescrit/réel sont-ils utilisés pour améliorer la méthode de travail ?",
      ][i];

      const en = [
        "Is there a gap between the planned operation sheet and the actual way of doing the work?",
        "Do quality requirements lead to unplanned reworks, visual checks, or micro-adjustments?",
        "Does the variability of fabrics, dimensions, or orders change real movements and time?",
        "Are there movements, checks, or corrections necessary but not listed on the sheet?",
        "Does the actual time exceed the prescribed time due to variability or quality?",
        "Must the operator adapt the method to achieve the expected quality?",
        "Do written instructions sufficiently describe the real difficulties encountered?",
        "Are material, machine, or order contingencies taken into account in the planned time?",
        "Are micro-adjustments to fabric or parts visible in the operation sheet?",
        "Does the sheet take into account differences between the start and end of the shift?",
        "Do quality corrections add an unmeasured workload?",
        "Does the actual work require more precision than what is written?",
        "Are movements and tool searches included in the prescribed time?",
        "Are the breaks needed for recovery compatible with the prescribed schedule?",
        "Is the prescribed method applicable to all types of fabrics or orders?",
        "Are observed gaps discussed with the operators?",
        "Does individual experience significantly change the actual way of working?",
        "Does final quality depend on unformalized tips or know-how?",
        "Does the prescribed method allow for an understanding of real MSD constraints?",
        "Are prescribed/actual gaps used to improve the work method?",
      ][i];

      const ar = [
        "هل يوجد فرق بين ورقة العمل المقررة والطريقة الحقيقية للعمل؟",
        "هل تتطلب الجودة إعادة عمل أو مراقبة بصرية أو تعديلات دقيقة غير مبرمجة؟",
        "هل يغير نوع القماش أو القياسات أو الطلبيات الحركات والوقت الحقيقي؟",
        "هل هناك حركات أو تصحيحات أو تنقلات ضرورية ولكنها غير مكتوبة في الورقة؟",
        "هل يتجاوز الوقت الحقيقي الوقت المحدد بسبب الجودة؟",
        "هل يجب على العامل تعديل الطريقة للوصول إلى الجودة المطلوبة؟",
        "هل تصف التعليمات المكتوبة الصعوبات الحقيقية التي تواجهها بشكل كافٍ؟",
        "هل تؤخذ ظروف المادة أو الماكينة في الاعتبار ضمن الوقت المحدد؟",
        "هل تظهر التعديلات الدقيقة للقماش في ورقة العمل؟",
        "هل تأخذ الورقة في الاعتبار الفرق بين بداية ونهاية الدوام؟",
        "هل تزيد تصحيحات الجودة من عبء العمل غير المحسوب؟",
        "هل يتطلب العمل الحقيقي دقة أكثر مما هو مكتوب؟",
        "هل يتم تضمين التنقلات والبحث عن الأدوات في الوقت المحدد؟",
        "هل فترات الراحة اللازمة تتوافق مع الجدول الزمني المحدد؟",
        "هل الطريقة المقررة قابلة للتطبيق مع جميع أنواع القماش؟",
        "هل تتم مناقشة الفروقات الملاحظة مع العمال؟",
        "هل تغير الخبرة الشخصية بشكل كبير الطريقة الحقيقية للعمل؟",
        "هل تعتمد الجودة النهائية على حيل أو خبرات غير مكتوبة؟",
        "هل تسمح الطريقة المقررة بفهم ضغوط العمل الحقيقية؟",
        "هل تُستخدم الفروقات بين ما هو مقرر وما هو حقيقي لتحسين طريقة العمل؟",
      ][i];

      const tn = [
        "فمة فرق بين الطريقة اللي مكتوبة في الورقة واللي تعمل فيه في الحقيقة؟",
        "الجودة تطلب منك تعاود الخدمة وإلا تعمل تثبيت موش محسوب؟",
        "نوع القماش وإلا الكوموند يغيرلك حركاتك والوقت اللي تقضيه في الخدمة؟",
        "فمة حركات وإلا تنقلات تعملهم وموش موجودين في ورقة الخدمة؟",
        "الوقت اللي تعديه أكثر من الوقت اللي قيدوهولك خاطر الجودة؟",
        "لازمك تبدل في الطريقة باش تخرج جودة باهية؟",
        "الورقة اللي تقراها توصف بالحق الصعوبات اللي تلقاها؟",
        "المشاكل متاع السلعة وإلا الماكينة يعملولهم حساب في الوقت؟",
        "التعديلات الصغيرة اللي تعملها في القماش ظاهرة في ورقة الخدمة؟",
        "الورقة تعمل حساب اللي الخدمة في أول النهار موش كيف آخر النهار؟",
        "تصليح الديفوات يزيدك خدمة موش محسوبة؟",
        "الخدمة في الحقيقة تطلب دقة أكثر ملي مكتوب في الورقة؟",
        "الوقت اللي تلوج فيه على الماتريال محسوب في وقت الخدمة؟",
        "القايلات اللي تستحقهم داخلين في حساب الوقت المحدد؟",
        "طريقة الخدمة المكتوبة تمشي مع أنواع القماش الكل؟",
        "كي يبدا فمة فرق في الخدمة، يحكيو معاكم فيها؟",
        "خبرتك وتجربتك يبدلو برشة طريقتك في الخدمة؟",
        "الجودة تعتمد على 'فازات' وصنايعية تعلمتها موش مكتوبة في الورق؟",
        "المكتوب في الورق يخلي الإدارة تفهم التعب الحقيقي متاع العضلات؟",
        "الفوارق بين الورق والحقيقة يستعملوهم باش يحسنو طريقة الخدمة؟",
      ][i];

      return {
        id: `pr_q_${i + 1}`,
        type: "prescritReel",
        dimension: "Prescrit/Réel",
        fr, en, ar, tn,
        reverse: [6, 7, 8, 9, 13, 14, 15, 18, 19].includes(i),
        options: {
          fr: ["Non / faible", "Un peu", "Souvent", "Très fortement"],
          ar: ["لا / ضعيف", "قليلًا", "غالبًا", "بقوة"],
          tn: ["لا / شوية", "شوية", "برشة", "برشة برشة"],
          en: ["No / low", "A little", "Often", "Very strongly"],
        },
      };
    }),
  },
};
const QUESTION_BANK = Object.entries(QUESTION_GROUPS).flatMap(([type, group]) =>
  group.questions.map((q, index) => ({
    ...q,
    type,
    dimension: q.dimension || group.dimension,
    id: q.id || `${type}_${index + 1}`,
  }))
);
function getQuestionnaireLevel(score) {
  if (score >= 75) return "veryHigh";
  if (score >= 55) return "high";
  if (score >= 30) return "medium";
  return "low";
}

function scoreQuestion(question, optionIndex) {
  if (optionIndex == null) return 0;
  const raw = Number(optionIndex || 0);
  return question.reverse ? 3 - raw : raw;
}

function DonutGauge({ P, value = 0, label = "Score", color }) {
  const safeValue = Math.max(0, Math.min(100, Number(value || 0)));
  const radius = 58;
  const stroke = 12;
  const size = 150;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeValue / 100) * circumference;
  const gaugeColor = color || scoreColor(P, safeValue);

  return (
    <div style={{ display: "grid", placeItems: "center" }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={P.oliveSoft}
          strokeWidth={stroke}
        />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={gaugeColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${center} ${center})`}
          style={{
            transition: "stroke-dashoffset 0.35s ease",
            filter: `drop-shadow(0 0 8px ${gaugeColor}66)`,
          }}
        />
        <text
          x={center}
          y={center - 4}
          textAnchor="middle"
          fill={P.ink}
          fontSize="28"
          fontWeight="900"
        >
          {safeValue}
        </text>
        <text
          x={center}
          y={center + 22}
          textAnchor="middle"
          fill={P.muted}
          fontSize="11"
          fontWeight="700"
        >
          {label}
        </text>
      </svg>
    </div>
  );
}

/* ============================================================
   QUESTIONNAIRE ANALYSIS ENGINE
   Fine interpretation + conclusions + tables + Power BI dataset
   ============================================================ */

const QUESTIONNAIRE_ANALYSIS_RULES = {
  tms: {
    label: "TMS / douleurs corporelles",
    conclusionHigh:
      "Le questionnaire indique une exposition TMS importante. Les symptômes déclarés suggèrent une charge biomécanique élevée, avec risque d'installation ou d'aggravation des douleurs si l'organisation et le poste ne sont pas adaptés.",
    conclusionMedium:
      "Le questionnaire indique des signaux TMS modérés. Les symptômes ne sont pas encore critiques, mais ils doivent être surveillés, surtout si la répétitivité, la fatigue ou les contraintes posturales augmentent.",
    conclusionLow:
      "Le questionnaire indique un niveau TMS faible. Le poste reste à surveiller, notamment en cas de changement de cadence, de tissu, de commande ou d'organisation.",
    indicators: [
      "Douleur segmentaire",
      "Fréquence des symptômes",
      "Persistance après le poste",
      "Gêne fonctionnelle",
      "Besoin de récupération",
    ],
  },
  organization: {
    label: "Organisation du travail",
    conclusionHigh:
      "Les réponses montrent une organisation fortement contraignante : cadence, répétitivité, variabilité, manque de marge de manœuvre ou rotation insuffisante. Ces facteurs peuvent amplifier les TMS et réduire la qualité réelle du travail.",
    conclusionMedium:
      "L'organisation présente des contraintes modérées. Certaines marges existent, mais les pics de charge, la variabilité ou le manque de rotation peuvent créer des situations à risque.",
    conclusionLow:
      "L'organisation semble globalement maîtrisée. Il faut maintenir les marges de manœuvre, la clarté des objectifs et la possibilité de micro-pauses.",
    indicators: [
      "Cadence",
      "Répétitivité",
      "Marge de manÅ“uvre",
      "Rotation",
      "Formation",
      "Charge réelle",
    ],
  },
  fatigue: {
    label: "Fatigue / récupération",
    conclusionHigh:
      "La fatigue déclarée est élevée. Elle peut produire une dérive biomécanique en fin de poste : gestes moins précis, crispation, ralentissement, erreurs et augmentation des douleurs.",
    conclusionMedium:
      "La fatigue est présente mais encore partiellement maîtrisée. Les pauses, la récupération et l'alternance des tâches doivent être optimisées.",
    conclusionLow:
      "Le niveau de fatigue déclaré reste faible. Les stratégies de récupération semblent suffisantes, mais doivent être suivies longitudinalement.",
    indicators: [
      "Fatigue générale",
      "Fatigue cognitive",
      "Récupération",
      "Sommeil",
      "Dérive fin de poste",
    ],
  },
  psychosocial: {
    label: "RPS / psychosocial",
    conclusionHigh:
      "Les réponses indiquent une charge psychosociale élevée : pression temporelle, vigilance constante, conflit qualité/cadence, reconnaissance ou soutien insuffisant. Ces facteurs peuvent renforcer la tension musculaire et la fatigue.",
    conclusionMedium:
      "Les contraintes psychosociales sont modérées. Elles doivent être traitées avant qu'elles ne deviennent des facteurs aggravants des TMS.",
    conclusionLow:
      "Le niveau psychosocial déclaré est faible. Les ressources collectives, la clarté des objectifs et l'autonomie semblent suffisantes.",
    indicators: [
      "Demande psychologique",
      "Autonomie",
      "Soutien social",
      "Reconnaissance",
      "Conflits de critères",
    ],
  },
  environment: {
    label: "Environnement physique",
    conclusionHigh:
      "L'environnement physique semble défavorable : éclairage, température, bruit, espace ou outils peuvent imposer des compensations posturales et augmenter la fatigue.",
    conclusionMedium:
      "L'environnement présente des contraintes ponctuelles. Elles doivent être corrigées avant qu'elles ne se combinent avec la cadence et les postures.",
    conclusionLow:
      "L'environnement physique semble globalement compatible avec l'activité. Il faut maintenir la qualité de l'éclairage, des outils et de l'espace.",
    indicators: [
      "Éclairage",
      "Bruit",
      "Température",
      "Espace",
      "Outils",
      "Réglabilité",
    ],
  },
  prescritReel: {
    label: "Prescrit vs réel",
    conclusionHigh:
      "L'écart entre le travail prescrit et le travail réel est important. La fiche d'opération ne semble pas couvrir les ajustements, reprises, contrôles qualité et variabilités réellement nécessaires.",
    conclusionMedium:
      "Un écart prescrit/réel existe mais reste modéré. Il doit être documenté avec chronoanalyse, observation vidéo et comparaison des séquences.",
    conclusionLow:
      "L'écart prescrit/réel semble faible. La fiche d'opération paraît relativement cohérente avec l'activité réelle observée.",
    indicators: [
      "Écart méthode",
      "Temps réel",
      "Travail invisible",
      "Micro-ajustements",
      "Variabilité tissu/commande",
    ],
  },
};

function analyzeQuestionnaireResultsAdvanced({
  answers = {},
  questions = [],
  operatorInfo = {},
  questionnaireType = "global",
}) {
  const byType = {};
  const byDimension = {};
  const rows = [];

  questions.forEach((q) => {
    const raw = answers[q.id];
    const scored = scoreQuestion(q, raw);
    const answered = raw != null;

    if (!byType[q.type]) byType[q.type] = { total: 0, count: 0, answered: 0 };
    if (!byDimension[q.dimension]) byDimension[q.dimension] = { total: 0, count: 0, answered: 0, type: q.type };

    byType[q.type].total += answered ? scored : 0;
    byType[q.type].count += 1;
    byType[q.type].answered += answered ? 1 : 0;

    byDimension[q.dimension].total += answered ? scored : 0;
    byDimension[q.dimension].count += 1;
    byDimension[q.dimension].answered += answered ? 1 : 0;

    rows.push({
      operator_id: operatorInfo.matricule || "",
      operator_name: `${operatorInfo.firstName || ""} ${operatorInfo.lastName || ""}`.trim(),
      station: operatorInfo.station || "",
      workshop: operatorInfo.workshop || "",
      shift: operatorInfo.shift || "",
      questionnaire_type: questionnaireType,
      question_id: q.id,
      question_type: q.type,
      dimension: q.dimension,
      answer_index: raw ?? null,
      score_0_3: answered ? scored : null,
      score_0_100: answered ? Math.round((scored / 3) * 100) : null,
      answered,
      date: operatorInfo.date || "",
    });
  });

  const typeScores = Object.entries(byType).map(([type, item]) => {
    const score = Math.round((item.total / Math.max(1, item.count * 3)) * 100);
    const rule = QUESTIONNAIRE_ANALYSIS_RULES[type] || {};
    const level =
      score >= 75 ? "veryHigh" : score >= 55 ? "high" : score >= 30 ? "medium" : "low";

    const conclusion =
      score >= 55
        ? rule.conclusionHigh
        : score >= 30
          ? rule.conclusionMedium
          : rule.conclusionLow;

    return {
      type,
      label: rule.label || type,
      score,
      level,
      answered: item.answered,
      total_questions: item.count,
      completion_rate: Math.round((item.answered / Math.max(1, item.count)) * 100),
      conclusion,
      indicators: rule.indicators || [],
    };
  });

  const dimensionScores = Object.entries(byDimension).map(([dimension, item]) => ({
    dimension,
    type: item.type,
    score: Math.round((item.total / Math.max(1, item.count * 3)) * 100),
    answered: item.answered,
    total_questions: item.count,
    completion_rate: Math.round((item.answered / Math.max(1, item.count)) * 100),
  }));

  const globalScore = Math.round(
    typeScores.reduce((sum, item) => sum + item.score, 0) / Math.max(1, typeScores.length)
  );

  const topRisks = [...typeScores].sort((a, b) => b.score - a.score).slice(0, 3);

  const recommendations = topRisks.flatMap((risk) => {
    if (risk.type === "tms") {
      return [
        "Analyser les segments corporels prioritaires par vidéo : poignet/main, épaules, cou, dos.",
        "Croiser les réponses avec RULA/REBA/OCRA et repérer les postures extrêmes.",
        "Introduire micro-pauses ciblées et ajustement hauteur/outils selon le segment dominant.",
      ];
    }

    if (risk.type === "organization") {
      return [
        "Documenter cadence réelle, variabilité des commandes et marges de manœuvre.",
        "Revoir la rotation des tâches et la répartition de charge selon les postes.",
        "Intégrer les aléas et reprises qualité dans la fiche d'opération.",
      ];
    }

    if (risk.type === "fatigue") {
      return [
        "Comparer début et fin de poste pour détecter la dérive biomécanique.",
        "Mettre en place pauses actives courtes et récupération segmentaire.",
        "Suivre fatigue, erreurs, ralentissement et douleurs sur plusieurs journées.",
      ];
    }

    if (risk.type === "psychosocial") {
      return [
        "Analyser pression temporelle, vigilance qualité et soutien social.",
        "Clarifier objectifs qualité/cadence et réduire les conflits de critères.",
        "Prévoir un espace de discussion sur le travail réel et les difficultés.",
      ];
    }

    if (risk.type === "environment") {
      return [
        "Mesurer éclairage, bruit, température et contraintes d'espace.",
        "Adapter outils, hauteur, accessibilité matière et zone de stockage.",
        "Réduire les compensations posturales imposées par l'environnement.",
      ];
    }

    if (risk.type === "prescritReel") {
      return [
        "Construire une chronoanalyse prescrit/réel avec temps standard et temps réel.",
        "Identifier travail invisible : contrôles, reprises, micro-ajustements, déplacements.",
        "Mettre à jour la fiche d'opération avec les variabilités réellement observées.",
      ];
    }

    return [];
  });

  const powerBiRows = [
    ...rows,
    ...typeScores.map((item) => ({
      operator_id: operatorInfo.matricule || "",
      operator_name: `${operatorInfo.firstName || ""} ${operatorInfo.lastName || ""}`.trim(),
      station: operatorInfo.station || "",
      workshop: operatorInfo.workshop || "",
      shift: operatorInfo.shift || "",
      questionnaire_type: questionnaireType,
      row_type: "type_score",
      question_type: item.type,
      dimension: item.label,
      score_0_100: item.score,
      completion_rate: item.completion_rate,
      conclusion: item.conclusion,
      date: operatorInfo.date || "",
    })),
    ...dimensionScores.map((item) => ({
      operator_id: operatorInfo.matricule || "",
      operator_name: `${operatorInfo.firstName || ""} ${operatorInfo.lastName || ""}`.trim(),
      station: operatorInfo.station || "",
      workshop: operatorInfo.workshop || "",
      shift: operatorInfo.shift || "",
      questionnaire_type: questionnaireType,
      row_type: "dimension_score",
      question_type: item.type,
      dimension: item.dimension,
      score_0_100: item.score,
      completion_rate: item.completion_rate,
      date: operatorInfo.date || "",
    })),
  ];

  return {
    globalScore,
    typeScores,
    dimensionScores,
    topRisks,
    recommendations: [...new Set(recommendations)],
    rows,
    powerBiRows,
  };
}

function QuestionnaireBarTable({ P, title, rows = [] }) {
  return (
    <div style={{ borderRadius: 18, background: P.paper, border: `1px solid ${P.border}`, padding: 16 }}>
      <div style={{ fontWeight: 900, color: P.ink, marginBottom: 12 }}>{title}</div>

      <div style={{ display: "grid", gap: 10 }}>
        {rows.map((row) => {
          const value = row.score ?? row.value ?? 0;
          return (
            <div key={row.type || row.dimension}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, color: P.muted, fontSize: 12, marginBottom: 6 }}>
                <span>{row.label || row.dimension}</span>
                <strong style={{ color: scoreColor(P, value) }}>{value}/100</strong>
              </div>
              <div style={{ height: 10, background: P.oliveSoft, borderRadius: 999, overflow: "hidden" }}>
                <div
                  style={{
                    width: `${Math.max(0, Math.min(100, value))}%`,
                    height: "100%",
                    background: scoreColor(P, value),
                  }}
                />
              </div>
              <div style={{ marginTop: 4, color: P.muted, fontSize: 10 }}>
                Réponses : {row.answered}/{row.total_questions} - Complétude : {row.completion_rate}%
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function QuestionnaireRadarSchema({ P, items = [] }) {
  const size = 260;
  const center = size / 2;
  const radius = 92;
  const safeItems = items.length ? items : [];
  const points = safeItems.map((item, index) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / Math.max(1, safeItems.length);
    const valueRadius = radius * ((item.score || 0) / 100);
    return {
      ...item,
      x: center + Math.cos(angle) * valueRadius,
      y: center + Math.sin(angle) * valueRadius,
      lx: center + Math.cos(angle) * (radius + 28),
      ly: center + Math.sin(angle) * (radius + 28),
    };
  });

  const polygon = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div style={{ borderRadius: 18, background: P.paper, border: `1px solid ${P.border}`, padding: 16 }}>
      <div style={{ fontWeight: 900, color: P.ink, marginBottom: 12 }}>Schéma radar des familles de risques</div>

      <svg width="100%" viewBox={`0 0 ${size} ${size}`} style={{ maxHeight: 300 }}>
        {[25, 50, 75, 100].map((level) => (
          <circle
            key={level}
            cx={center}
            cy={center}
            r={(radius * level) / 100}
            fill="none"
            stroke={P.border}
            strokeDasharray="4 4"
          />
        ))}

        {points.map((p) => (
          <line key={`axis-${p.type}`} x1={center} y1={center} x2={p.lx} y2={p.ly} stroke={P.border} />
        ))}

        <polygon
          points={polygon}
          fill={`${P.electric || "#22d3ee"}22`}
          stroke={P.electric || "#22d3ee"}
          strokeWidth="2"
        />

        {points.map((p) => (
          <g key={p.type}>
            <circle cx={p.x} cy={p.y} r="4" fill={scoreColor(P, p.score)} />
            <text x={p.lx} y={p.ly} fill={P.muted} fontSize="10" textAnchor="middle">
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function QuestionnaireConclusionPanel({ P, analysis }) {
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ borderRadius: 18, background: P.paper, border: `1px solid ${P.border}`, padding: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
          <div>
            <div style={{ color: P.muted, fontSize: 12, fontWeight: 800 }}>Conclusion globale</div>
            <div style={{ marginTop: 6, color: P.ink, fontSize: 22, fontWeight: 900 }}>
              Score global questionnaire :{" "}
              <span style={{ color: scoreColor(P, analysis.globalScore) }}>{analysis.globalScore}/100</span>
            </div>
          </div>

          <DonutGauge
            P={P}
            value={analysis.globalScore}
            label="Global"
            color={scoreColor(P, analysis.globalScore)}
          />
        </div>
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        {analysis.typeScores.map((item) => (
          <div
            key={item.type}
            style={{
              borderRadius: 16,
              background: `${scoreColor(P, item.score)}12`,
              border: `1px solid ${scoreColor(P, item.score)}55`,
              padding: 14,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <strong style={{ color: P.ink }}>{item.label}</strong>
              <span style={{ color: scoreColor(P, item.score), fontWeight: 900 }}>
                {item.score}/100
              </span>
            </div>
            <div style={{ marginTop: 8, color: P.muted, fontSize: 12, lineHeight: 1.7 }}>
              {item.conclusion}
            </div>
          </div>
        ))}
      </div>

      <div style={{ borderRadius: 18, background: P.paper, border: `1px solid ${P.border}`, padding: 16 }}>
        <div style={{ fontWeight: 900, color: P.ink, marginBottom: 12 }}>Recommandations prioritaires</div>
        <div style={{ display: "grid", gap: 8 }}>
          {analysis.recommendations.slice(0, 12).map((rec, index) => (
            <div key={rec} style={{ display: "flex", gap: 10, color: P.ink, lineHeight: 1.5 }}>
              <span style={{ color: P.electric, fontWeight: 900 }}>{index + 1}.</span>
              <span>{rec}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


function questionnaireLevelMeta(score, t) {
  const level = getQuestionnaireLevel(score);

  const map = {
    low: {
      label: t.low,
      color: "#16a34a",
      bg: "#dcfce7",
      border: "#86efac",
      action:
        "Niveau faible : surveillance simple, maintien des bonnes pratiques et suivi périodique.",
    },
    medium: {
      label: t.medium,
      color: "#d97706",
      bg: "#fef3c7",
      border: "#facc15",
      action:
        "Niveau modéré : analyse ciblée du poste, échange opératrice/opérateur et corrections rapides.",
    },
    high: {
      label: t.high,
      color: "#dc2626",
      bg: "#fee2e2",
      border: "#fca5a5",
      action:
        "Niveau élevé : priorité prévention, observation terrain, analyse vidéo et plan d’action.",
    },
    veryHigh: {
      label: t.veryHigh,
      color: "#db2777",
      bg: "#fce7f3",
      border: "#f9a8d4",
      action:
        "Niveau très élevé : alerte ergonomique, investigation approfondie et mesures rapides.",
    },
  };

  return map[level] || map.low;
}

function buildQuestionnaireResult({ answers = {}, selectedType = "global" }) {
  const activeQuestions =
    selectedType === "global"
      ? QUESTION_BANK
      : QUESTION_BANK.filter((q) => q.type === selectedType);

  const scoredQuestions = activeQuestions.map((question) => {
    const optionIndex = answers[question.id];
    const rawScore = optionIndex == null ? 0 : scoreQuestion(question, optionIndex);
    const pct = Math.round((rawScore / 3) * 100);

    return {
      ...question,
      optionIndex,
      rawScore,
      pct,
      answered: optionIndex != null,
    };
  });

  const answeredQuestions = scoredQuestions.filter((q) => q.answered);

  const globalScore = answeredQuestions.length
    ? Math.round(
        (answeredQuestions.reduce((sum, q) => sum + q.rawScore, 0) /
          (answeredQuestions.length * 3)) *
          100
      )
    : 0;

  const dimensions = Object.values(
    scoredQuestions.reduce((acc, question) => {
      const key = question.dimension || question.type || "Global";

      if (!acc[key]) {
        acc[key] = {
          dimension: key,
          total: 0,
          max: 0,
          answered: 0,
          totalQuestions: 0,
        };
      }

      acc[key].totalQuestions += 1;

      if (question.answered) {
        acc[key].total += question.rawScore;
        acc[key].max += 3;
        acc[key].answered += 1;
      }

      return acc;
    }, {})
  ).map((dimension) => ({
    ...dimension,
    score: dimension.max ? Math.round((dimension.total / dimension.max) * 100) : 0,
    completion: dimension.totalQuestions
      ? Math.round((dimension.answered / dimension.totalQuestions) * 100)
      : 0,
  }));

  const prioritySignals = scoredQuestions
    .filter((q) => q.answered && q.pct >= 67)
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 10);

  return {
    activeQuestions,
    scoredQuestions,
    answeredQuestions,
    globalScore,
    completion: activeQuestions.length
      ? Math.round((answeredQuestions.length / activeQuestions.length) * 100)
      : 0,
    dimensions,
    prioritySignals,
  };
}

function QuestionnaireMediaEvidencePanel() {
  const mediaItems = [
    {
      id: "video-demo",
      type: "video",
      title: "Vidéo démonstration TMS",
      subtitle: "Capsule locale pour croiser questionnaire, vidéo et activité réelle.",
      src: "/reference-media/tms-demo-local.mp4",
    },
    {
      id: "body-map",
      type: "image",
      title: "Carte corporelle réelle",
      subtitle: "Support visuel pour localiser les segments douloureux.",
      src: "/reference-media/body-map/human-body-real.png.jpg",
    },
    {
      id: "manifestation",
      type: "image",
      title: "Manifestation TMS",
      subtitle: "Illustration des symptômes et zones corporelles.",
      src: "/reference-media/tms-manifestation.jpg",
    },
    {
      id: "diagnostic",
      type: "image",
      title: "Diagnostic TMS",
      subtitle: "Support de lecture clinique/ergonomique prudente.",
      src: "/reference-media/visuel-diagnostic.png",
    },
    {
      id: "comparison",
      type: "image",
      title: "Prescrit / réel",
      subtitle: "Support pour expliquer les écarts d’activité.",
      src: "/reference-media/visuel-comparaison.png",
    },
    {
      id: "bi",
      type: "image",
      title: "Cockpit BI",
      subtitle: "Support de reporting décisionnel.",
      src: "/reference-media/visuel-bi.png",
    },
  ];

  const uniqueItems = mediaItems.filter(
    (item, index, arr) =>
      arr.findIndex((candidate) => candidate.src === item.src) === index
  );

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: 14,
      }}
    >
      {uniqueItems.map((item) => (
        <div
          key={item.id}
          style={{
            border: "1px solid #dbe4f0",
            borderRadius: 20,
            overflow: "hidden",
            background: "#ffffff",
            boxShadow: "0 14px 34px rgba(15,23,42,0.08)",
          }}
        >
          <div
            style={{
              height: 170,
              background: item.type === "video" ? "#020617" : "#f8fbff",
              overflow: "hidden",
            }}
          >
            {item.type === "video" ? (
              <video
                src={item.src}
                controls
                muted
                preload="metadata"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            ) : (
              <img
                src={item.src}
                alt={item.title}
                loading="lazy"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            )}
          </div>

          <div style={{ padding: 12 }}>
            <div
              style={{
                color: "#0f2a56",
                fontSize: 14,
                fontWeight: 900,
              }}
            >
              {item.title}
            </div>
            <div
              style={{
                marginTop: 6,
                color: "#475569",
                fontSize: 12,
                lineHeight: 1.45,
              }}
            >
              {item.subtitle}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function exportQuestionnaireJson(payload) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = "questionnaire-ergoai-tms-scientifique.json";
  anchor.click();

  URL.revokeObjectURL(url);
}

function QuestionnaireGodMode({ P = APP_THEME }) {
  const [lang, setLang] = React.useState("fr");
  const [selectedType, setSelectedType] = React.useState("global");
  const [answers, setAnswers] = React.useState({});
  const [operator, setOperator] = React.useState({
    firstName: "",
    lastName: "",
    gender: "",
    age: "",
    matricule: "",
    station: "",
    workshop: "",
    seniority: "",
    shift: "",
    contract: "",
    dominantHand: "",
    medicalHistory: "",
    task: "",
    date: new Date().toISOString().slice(0, 10),
  });

  const t = QUESTIONNAIRE_I18N[lang] || QUESTIONNAIRE_I18N.fr;

  const result = React.useMemo(
    () => buildQuestionnaireResult({ answers, selectedType }),
    [answers, selectedType]
  );

  const globalMeta = questionnaireLevelMeta(result.globalScore, t);

  const activeQuestions =
    selectedType === "global"
      ? QUESTION_BANK
      : QUESTION_BANK.filter((q) => q.type === selectedType);

  const payload = {
    generatedAt: new Date().toISOString(),
    language: lang,
    questionnaireType: selectedType,
    operator,
    score: result.globalScore,
    completion: result.completion,
    interpretation: globalMeta.label,
    dimensions: result.dimensions,
    prioritySignals: result.prioritySignals.map((q) => ({
      id: q.id,
      dimension: q.dimension,
      score: q.pct,
      question: q[lang] || q.fr,
    })),
    answers,
  };

  return (
    <DesktopPageFrame
      title={t.title}
      subtitle={t.subtitle}
      right={
        <div className="ergo-actions" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => exportQuestionnaireJson(payload)}
            style={primaryButtonStyle()}
          >
            Export JSON
          </button>

          <button
            type="button"
            onClick={() => setAnswers({})}
            style={ghostButtonStyle()}
          >
            {t.reset}
          </button>
        </div>
      }
    >
      <div dir={t.dir} style={{ display: "grid", gap: 18 }}>
        <ShellCard
          title="Échelle scientifique d’évaluation"
          subtitle="Questionnaire de dépistage ergonomique : aide à l’analyse, pas diagnostic médical."
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "180px 1fr",
              gap: 18,
              alignItems: "center",
            }}
          >
            <DonutGauge
              P={P}
              value={result.globalScore}
              label="/100"
              color={globalMeta.color}
            />

            <div>
              <div
                style={{
                  display: "inline-flex",
                  padding: "7px 12px",
                  borderRadius: 999,
                  background: globalMeta.bg,
                  color: globalMeta.color,
                  fontWeight: 900,
                  border: `1px solid ${globalMeta.border}`,
                }}
              >
                {t.interpretation} : {globalMeta.label}
              </div>

              <div
                style={{
                  marginTop: 14,
                  display: "grid",
                  gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                  gap: 10,
                }}
              >
                {[
                  ["0â€“29", t.low, "#16a34a"],
                  ["30â€“54", t.medium, "#d97706"],
                  ["55â€“74", t.high, "#dc2626"],
                  ["75â€“100", t.veryHigh, "#db2777"],
                ].map(([range, label, color]) => (
                  <div
                    key={range}
                    style={{
                      border: `1px solid ${color}`,
                      borderRadius: 16,
                      padding: 12,
                      background: `${color}14`,
                    }}
                  >
                    <strong style={{ color }}>{range}</strong>
                    <div
                      style={{
                        marginTop: 4,
                        fontSize: 12,
                        fontWeight: 900,
                        color: "#17243d",
                      }}
                    >
                      {label}
                    </div>
                  </div>
                ))}
              </div>

              <p style={{ color: "#475569", lineHeight: 1.55, marginTop: 14 }}>
                {globalMeta.action}
              </p>

              <p style={{ color: "#64748b", fontSize: 12, lineHeight: 1.5 }}>
                Complétion : <strong>{result.completion}%</strong> · Questions
                répondues : <strong>{result.answeredQuestions.length}</strong> /{" "}
                <strong>{activeQuestions.length}</strong>
              </p>
            </div>
          </div>
        </ShellCard>

        <ShellCard
          title={t.operatorInfo}
          subtitle="Données utiles pour relier questionnaire, poste, tâche et analyse vidéo."
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
              gap: 12,
            }}
          >
            {Object.entries(t.fields).map(([key, label]) => (
              <label key={key} style={{ display: "grid", gap: 6 }}>
                <span
                  style={{
                    color: "#475569",
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                >
                  {label}
                </span>
                <input
                  value={operator[key] || ""}
                  onChange={(event) =>
                    setOperator((prev) => ({
                      ...prev,
                      [key]: event.target.value,
                    }))
                  }
                  style={inputStyle()}
                />
              </label>
            ))}
          </div>
        </ShellCard>

        <ShellCard
          title="Paramètres du questionnaire"
          subtitle="Sélection de la langue, du type de questionnaire et traçabilité."
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 12,
            }}
          >
            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ color: "#475569", fontSize: 12, fontWeight: 800 }}>
                {t.language}
              </span>
              <select
                value={lang}
                onChange={(event) => setLang(event.target.value)}
                style={inputStyle()}
              >
                <option value="fr">Français</option>
                <option value="ar">Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©</option>
                <option value="tn">ØªÙˆÙ†Ø³ÙŠ</option>
                <option value="en">English</option>
            <option value="eng">ENG</option>
              </select>
            </label>

            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ color: "#475569", fontSize: 12, fontWeight: 800 }}>
                {t.questionnaireType}
              </span>
              <select
                value={selectedType}
                onChange={(event) => {
                  setSelectedType(event.target.value);
                  setAnswers({});
                }}
                style={inputStyle()}
              >
                {Object.entries(t.types).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </ShellCard>

        <ShellCard
          title={t.dimensionScore}
          subtitle="Profil par dimension : TMS, fatigue, RPS, environnement, organisation, prescrit/réel."
        >
          <div style={{ display: "grid", gap: 12 }}>
            {result.dimensions.map((dimension) => {
              const meta = questionnaireLevelMeta(dimension.score, t);

              return (
                <div key={dimension.dimension}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      marginBottom: 6,
                      color: "#0f2a56",
                      fontWeight: 900,
                    }}
                  >
                    <span>{dimension.dimension}</span>
                    <span style={{ color: meta.color }}>
                      {dimension.score}/100 · {meta.label}
                    </span>
                  </div>

                  <div
                    style={{
                      height: 12,
                      borderRadius: 999,
                      background: "#e2e8f0",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${dimension.score}%`,
                        height: "100%",
                        background: meta.color,
                        borderRadius: 999,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </ShellCard>

        <ShellCard
          title="Questions scientifiques"
          subtitle="Échelle 0–3 transformée en score 0–100, avec inversion automatique des items protecteurs."
        >
          <div style={{ display: "grid", gap: 14 }}>
            {activeQuestions.map((question, index) => {
              const options = question.options?.[lang] || question.options?.fr || [];
              const current = answers[question.id];

              return (
                <div
                  key={question.id}
                  style={{
                    border: "1px solid #dbe4f0",
                    background: "#ffffff",
                    borderRadius: 18,
                    padding: 14,
                    boxShadow: "0 10px 24px rgba(15,23,42,0.05)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      marginBottom: 10,
                    }}
                  >
                    <strong style={{ color: "#0f2a56" }}>
                      {index + 1}. {question[lang] || question.fr}
                    </strong>

                    <span
                      style={{
                        color: question.reverse ? "#0d8c7a" : "#64748b",
                        fontSize: 11,
                        fontWeight: 900,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {question.dimension}
                      {question.reverse ? " · item protecteur" : ""}
                    </span>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                      gap: 8,
                    }}
                  >
                    {options.map((option, optionIndex) => {
                      const active = current === optionIndex;
                      const score = Math.round(
                        (scoreQuestion(question, optionIndex) / 3) * 100
                      );
                      const meta = questionnaireLevelMeta(score, t);

                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              [question.id]: optionIndex,
                            }))
                          }
                          style={{
                            border: active
                              ? `2px solid ${meta.color}`
                              : "1px solid #dbe4f0",
                            background: active ? meta.bg : "#f8fafc",
                            color: active ? meta.color : "#17243d",
                            borderRadius: 14,
                            padding: "10px 8px",
                            fontWeight: 850,
                            cursor: "pointer",
                            minHeight: 54,
                          }}
                        >
                          <div>{option}</div>
                          <div style={{ marginTop: 4, fontSize: 11 }}>
                            {score}/100
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </ShellCard>

        <ShellCard
          title="Signaux prioritaires"
          subtitle="Items critiques à discuter en entretien et à croiser avec la vidéo."
        >
          <div style={{ display: "grid", gap: 10 }}>
            {result.prioritySignals.length ? (
              result.prioritySignals.map((question) => (
                <div
                  key={question.id}
                  style={{
                    border: "1px solid #fecaca",
                    background: "#fff7f7",
                    borderRadius: 16,
                    padding: 12,
                    color: "#17243d",
                  }}
                >
                  <strong style={{ color: "#991b1b" }}>
                    {question.dimension} · {question.pct}/100
                  </strong>
                  <div style={{ marginTop: 6 }}>
                    {question[lang] || question.fr}
                  </div>
                </div>
              ))
            ) : (
              <div style={{ color: "#475569" }}>
                Aucun signal prioritaire détecté pour le moment.
              </div>
            )}
          </div>
        </ShellCard>

        <ShellCard
          title="Photos & vidéos de démonstration"
          subtitle="Supports visuels pour expliquer TMS, posture, fatigue et prescrit/réel."
        >
          <QuestionnaireMediaEvidencePanel />
        </ShellCard>
      </div>
    </DesktopPageFrame>
  );
}

function toCsv(rows = []) {
  const cols = Array.from(
    rows.reduce((set, row) => {
      Object.keys(row || {}).forEach((key) => set.add(key));
      return set;
    }, new Set())
  );

  const esc = (value) => {
    const text = String(value ?? "");
    return `"${text.replace(/"/g, '""')}"`;
  };

  return [cols.join(","), ...rows.map((row) => cols.map((col) => esc(row[col])).join(","))].join("\n");
}

function downloadTextFile(filename, content, mime = "text/plain;charset=utf-8") {
  if (typeof window === "undefined") return;
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function QuestionnairePowerBIPanel({ P, analysis }) {
  return (
    <div style={{ borderRadius: 18, background: P.paper, border: `1px solid ${P.border}`, padding: 16 }}>
      <div style={{ fontWeight: 900, color: P.ink, marginBottom: 8 }}>
        Power BI - dataset questionnaire
      </div>

      <div style={{ color: P.muted, fontSize: 12, lineHeight: 1.7, marginBottom: 12 }}>
        Export structuré pour Power BI : lignes de questions, scores par famille, scores par dimension,
        opératrice/opérateur, poste, atelier, shift et date. À importer dans Power BI Desktop via CSV ou JSON.
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <SmallButton
          P={P}
          onClick={() =>
            downloadTextFile(
              "questionnaire_powerbi_dataset.csv",
              toCsv(analysis.powerBiRows),
              "text/csv;charset=utf-8"
            )
          }
        >
          Télécharger CSV Power BI
        </SmallButton>

        <SmallButton
          P={P}
          onClick={() =>
            downloadTextFile(
              "questionnaire_powerbi_dataset.json",
              JSON.stringify(analysis.powerBiRows, null, 2),
              "application/json;charset=utf-8"
            )
          }
        >
          Télécharger JSON Power BI
        </SmallButton>
      </div>

      <div style={{ marginTop: 14, overflow: "auto", border: `1px solid ${P.border}`, borderRadius: 12 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
          <thead>
            <tr style={{ background: P.card }}>
              {["operator_name", "station", "question_type", "dimension", "score_0_100", "completion_rate"].map((col) => (
                <th key={col} style={{ padding: 8, color: P.muted, textAlign: "left", borderBottom: `1px solid ${P.border}` }}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {analysis.powerBiRows.slice(0, 12).map((row, index) => (
              <tr key={index}>
                {["operator_name", "station", "question_type", "dimension", "score_0_100", "completion_rate"].map((col) => (
                  <td key={col} style={{ padding: 8, color: P.ink, borderBottom: `1px solid ${P.border}` }}>
                    {row[col] ?? ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================================================
   EXPERT ERGONOMICS QUESTIONNAIRE ENGINE
   Adds scientific scoring without deleting your questionnaire.
   ============================================================ */

function clampScore(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(value || 0)));
}

function scoreToBand(score) {
  if (score >= 75) return { label: "Très élevé", tone: "CRITICAL" };
  if (score >= 55) return { label: "Élevé", tone: "HIGH" };
  if (score >= 30) return { label: "Modéré", tone: "MEDIUM" };
  return { label: "Faible", tone: "LOW" };
}

function computeDimensionScores(questions, answers) {
  const groups = {};

  questions.forEach((q) => {
    const key = q.dimension || q.type || "Global";
    groups[key] = groups[key] || { total: 0, max: 0, answered: 0, items: [] };

    if (answers[q.id] != null) {
      const raw = scoreQuestion(q, answers[q.id]);
      const pct = Math.round((raw / 3) * 100);

      groups[key].total += raw;
      groups[key].max += 3;
      groups[key].answered += 1;
      groups[key].items.push({ ...q, raw, pct });
    }
  });

  return Object.entries(groups).map(([dimension, data]) => ({
    dimension,
    score: data.max ? Math.round((data.total / data.max) * 100) : 0,
    answered: data.answered,
    criticalItems: data.items.filter((i) => i.pct >= 67),
  }));
}

function inferBodySegments(questions, answers) {
  const map = {
    "Poignet / main": ["wrist", "finger", "grip", "main", "poignet", "doigts"],
    "Épaule / cou": ["shoulder", "neck", "épaule", "cou"],
    "Dos / tronc": ["back", "trunk", "dos", "tronc"],
    "Jambes / station": ["lower_limb", "legs", "jambes", "debout", "assis"],
  };

  return Object.entries(map)
    .map(([segment, keywords]) => {
      const related = questions.filter((q) =>
        keywords.some((k) => String(q.id).toLowerCase().includes(k))
      );

      const answered = related.filter((q) => answers[q.id] != null);

      const score = answered.length
        ? Math.round(
            (answered.reduce((sum, q) => sum + scoreQuestion(q, answers[q.id]), 0) /
              (answered.length * 3)) *
              100
          )
        : 0;

      return {
        segment,
        score,
        band: scoreToBand(score).label,
      };
    })
    .sort((a, b) => b.score - a.score);
}

function estimateErgonomicIndices({ globalScore, dimensions, segments }) {
  const tms = dimensions.find((d) => d.dimension === "TMS")?.score || 0;
  const org = dimensions.find((d) => d.dimension === "Organisation")?.score || 0;
  const fatigue = dimensions.find((d) => d.dimension === "Fatigue")?.score || 0;
  const rps = dimensions.find((d) => d.dimension === "RPS")?.score || 0;

  const wrist = segments.find((s) => s.segment.includes("Poignet"))?.score || 0;
  const shoulder = segments.find((s) => s.segment.includes("Épaule"))?.score || 0;
  const back = segments.find((s) => s.segment.includes("Dos"))?.score || 0;

  const rula = Math.min(7, Math.max(1, Math.round((wrist * 0.35 + shoulder * 0.4 + tms * 0.25) / 14)));
  const reba = Math.min(15, Math.max(1, Math.round((back * 0.35 + tms * 0.3 + org * 0.2 + fatigue * 0.15) / 7)));
  const ocra = Number(((wrist * 0.45 + org * 0.25 + fatigue * 0.3) / 25).toFixed(1));
  const fatigueDrift = clampScore(Math.round(fatigue * 0.55 + org * 0.2 + rps * 0.25));
  const composite = clampScore(Math.round(globalScore * 0.45 + tms * 0.25 + fatigue * 0.15 + rps * 0.15));

  return {
    rula,
    reba,
    ocra,
    fatigueDrift,
    composite,
    compositeBand: scoreToBand(composite).label,
  };
}

function analyzeQuestionnaireResultsUltra({ answers, questions, operatorInfo, questionnaireType }) {
  const answered = questions.filter((q) => answers[q.id] != null);
  const globalScore = answered.length
    ? Math.round(
        (answered.reduce((sum, q) => sum + scoreQuestion(q, answers[q.id]), 0) /
          (answered.length * 3)) *
          100
      )
    : 0;

  const dimensions = computeDimensionScores(questions, answers);
  const segments = inferBodySegments(questions, answers);
  const indices = estimateErgonomicIndices({ globalScore, dimensions, segments });

  const priorityActions = [
    indices.composite >= 55 && "Observer la tâche réelle en vidéo et comparer avec la fiche prescrite.",
    segments[0]?.score >= 55 && `Prioriser le segment : ${segments[0].segment}.`,
    indices.fatigueDrift >= 55 && "Ajouter micro-pauses actives et suivi fatigue début/fin de poste.",
    indices.rula >= 5 && "Analyser posture poignet/épaule/cou avec grille RULA.",
    indices.reba >= 7 && "Analyser tronc, manutention et contraintes globales avec grille REBA.",
    indices.ocra >= 3 && "Objectiver répétitivité, récupération et force avec logique OCRA.",
  ].filter(Boolean);

  return {
    generatedAt: new Date().toISOString(),
    questionnaireType,
    operatorInfo,
    globalScore,
    globalBand: scoreToBand(globalScore).label,
    completion: questions.length ? Math.round((answered.length / questions.length) * 100) : 0,
    dimensions,
    segments,
    indices,
    priorityActions,
    conclusion:
      indices.composite >= 75
        ? "Niveau d’alerte très élevé : investigation ergonomique approfondie recommandée."
        : indices.composite >= 55
          ? "Niveau de risque élevé : plan d’action prioritaire recommandé."
          : indices.composite >= 30
            ? "Niveau modéré : surveillance et corrections ciblées recommandées."
            : "Niveau faible : maintien des bonnes pratiques et suivi périodique.",
  };
}

function ExpertQuestionnairePanel({ P, analysis }) {
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12 }}>
        <KPI P={P} title="Composite" value={`${analysis.indices.composite}/100`} color={scoreColor(P, analysis.indices.composite)} helper={analysis.indices.compositeBand} />
        <KPI P={P} title="RULA estimé" value={analysis.indices.rula} color={scoreColor(P, analysis.indices.rula * 14)} helper="Indice probable" />
        <KPI P={P} title="REBA estimé" value={analysis.indices.reba} color={scoreColor(P, analysis.indices.reba * 7)} helper="Indice probable" />
        <KPI P={P} title="OCRA estimé" value={analysis.indices.ocra} color={scoreColor(P, analysis.indices.ocra * 25)} helper="Répétitivité" />
        <KPI P={P} title="Fatigue drift" value={`${analysis.indices.fatigueDrift}/100`} color={scoreColor(P, analysis.indices.fatigueDrift)} helper="Dérive probable" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <div style={{ border: `1px solid ${P.border}`, borderRadius: 18, background: P.paper, padding: 14 }}>
          <strong style={{ color: P.ink }}>Segments corporels prioritaires</strong>
          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            {analysis.segments.map((s) => (
              <Metric key={s.segment} P={P} label={s.segment} value={`${s.score}/100 · ${s.band}`} accent={scoreColor(P, s.score)} />
            ))}
          </div>
        </div>

        <div style={{ border: `1px solid ${P.border}`, borderRadius: 18, background: P.paper, padding: 14 }}>
          <strong style={{ color: P.ink }}>Actions prioritaires</strong>
          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            {analysis.priorityActions.length ? analysis.priorityActions.map((a, i) => (
              <div key={a} style={{ color: P.ink, lineHeight: 1.5 }}>
                <strong style={{ color: P.electric }}>{i + 1}.</strong> {a}
              </div>
            )) : (
              <div style={{ color: P.muted }}>Aucune action critique détectée pour le moment.</div>
            )}
          </div>
        </div>
      </div>

      <div style={{ border: `1px solid ${P.border}`, borderRadius: 18, background: P.paper, padding: 14 }}>
        <strong style={{ color: P.ink }}>Conclusion ergonomique</strong>
        <p style={{ color: P.muted, lineHeight: 1.65 }}>{analysis.conclusion}</p>
      </div>
    </div>
  );
}

/* ============================================================
   QUESTIONNAIRE ANALYSIS ENGINE
   Fine interpretation + conclusions + tables + Power BI dataset
   ============================================================ */


function sanitizeFilePart(value) {
  return String(value || "")
    .trim()
    .replace(/[^\p{L}\p{N}_-]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "questionnaire";
}

function buildQuestionnairePayload({
  lang,
  questionnaireType,
  operatorInfo,
  globalScore,
  level,
  dict,
  dimensionScores,
  answers,
  visibleQuestions,
  questionnaireAnalysis,
}) {
  return {
    language: lang,
    questionnaireType,
    operatorInfo,
    globalScore,
    level: dict[level],
    dimensionScores,
    answers,
    answeredCount: visibleQuestions.filter((q) => answers[q.id] !== undefined).length,
    totalQuestions: visibleQuestions.length,
    unansweredQuestionIds: visibleQuestions
      .filter((q) => answers[q.id] === undefined)
      .map((q) => q.id),
    questionnaireAnalysis,
    generated_at: new Date().toISOString(),
  };
}

function validateQuestionnairePayload(payload, visibleQuestions, dict, lang) {
  const missingFields = [];
  const requiredOperatorFields = ["firstName", "lastName", "age", "matricule", "station", "workshop", "task", "date"];

  requiredOperatorFields.forEach((field) => {
    if (!String(payload.operatorInfo?.[field] ?? "").trim()) {
      missingFields.push(dict.fields?.[field] || field);
    }
  });

  const unanswered = visibleQuestions.filter((question) => payload.answers?.[question.id] === undefined);

  if (unanswered.length > 0) {
    missingFields.push(
      lang === "ar"
        ? `${unanswered.length} سؤال دون إجابة`
        : lang === "tn"
          ? `${unanswered.length} souel mazelt ma jawbtech alih`
          : lang === "en"
            ? `${unanswered.length} unanswered question(s)`
            : `${unanswered.length} question(s) sans réponse`
    );
  }

  return {
    isValid: missingFields.length === 0,
    missingFields,
  };
}

function downloadQuestionnaireTextFile(filename, content, mimeType = "text/plain;charset=utf-8") {
  if (typeof document === "undefined") return;

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function csvCell(value) {
  const text = value == null ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

function buildQuestionnaireCsv({ lang, operatorInfo, answers, visibleQuestions }) {
  const header = [
    "question_id",
    "dimension",
    "question_fr",
    "question_ar",
    "question_tn",
    "question_en",
    "selected_score_0_3",
    "selected_answer",
    "language",
    "operator_matricule",
    "operator_name",
    "station",
    "date",
  ];

  const safeLogo = String(logoDataUrl || "").startsWith("data:image/") ? logoDataUrl : "";
  const safeSignature = escapeHtml(evaluatorSignature || "");

  const rows = visibleQuestions.map((q) => {
    const selected = answers[q.id];
    const optionList = q.options?.[lang] || q.options?.fr || [];
    return [
      q.id,
      q.dimension,
      q.fr,
      q.ar,
      q.tn,
      q.en,
      selected == null ? "" : scoreQuestion(q, selected),
      selected == null ? "" : optionList[selected],
      lang,
      operatorInfo.matricule,
      `${operatorInfo.firstName || ""} ${operatorInfo.lastName || ""}`.trim(),
      operatorInfo.station,
      operatorInfo.date,
    ];
  });

  return [header, ...rows].map((row) => row.map(csvCell).join(";")).join("\n");
}

function buildExcelHtml({ payload, lang, answers, visibleQuestions }) {
  const escapeHtml = (value) =>
    String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const safeLogo = String(logoDataUrl || "").startsWith("data:image/") ? logoDataUrl : "";
  const safeSignature = escapeHtml(evaluatorSignature || "");

  const rows = visibleQuestions
    .map((q) => {
      const selected = answers[q.id];
      const optionList = q.options?.[lang] || q.options?.fr || [];
      return `
        <tr>
          <td>${escapeHtml(q.id)}</td>
          <td>${escapeHtml(q.dimension)}</td>
          <td>${escapeHtml(q.fr)}</td>
          <td>${escapeHtml(q.ar)}</td>
          <td>${escapeHtml(q.tn)}</td>
          <td>${escapeHtml(q.en)}</td>
          <td>${escapeHtml(selected == null ? "" : scoreQuestion(q, selected))}</td>
          <td>${escapeHtml(selected == null ? "" : optionList[selected])}</td>
        </tr>`;
    })
    .join("");

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: Arial, sans-serif; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #999; padding: 8px; vertical-align: top; }
    th { background: #eef2ff; }
  </style>
</head>
<body>
  <h2>Ergonomic questionnaire export</h2>
  <p><strong>Operator:</strong> ${escapeHtml(payload.operatorInfo.firstName)} ${escapeHtml(payload.operatorInfo.lastName)}</p>
  <p><strong>Score:</strong> ${escapeHtml(payload.globalScore)}/100 — ${escapeHtml(payload.level)}</p>
  <p><strong>Generated:</strong> ${escapeHtml(payload.generated_at)}</p>
  <table>
    <thead>
      <tr>
        <th>ID</th><th>Dimension</th><th>FR</th><th>AR</th><th>TN</th><th>EN</th><th>Score 0-3</th><th>Answer</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;
}

function buildQuestionnairePdfHtml({ payload, lang, answers, visibleQuestions, logoDataUrl = "", evaluatorSignature = "" }) {
  const escapeHtml = (value) =>
    String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const dir = lang === "ar" ? "rtl" : "ltr";
  const title =
    lang === "ar"
      ? "تقرير التقييم الأرغونومي"
      : lang === "tn"
        ? "Rapport evaluation ergonomique"
        : lang === "en"
          ? "Ergonomic evaluation report"
          : "Rapport d'évaluation ergonomique";

  const safeLogo = String(logoDataUrl || "").startsWith("data:image/") ? logoDataUrl : "";
  const safeSignature = escapeHtml(evaluatorSignature || "");

  const rows = visibleQuestions
    .map((q, index) => {
      const selected = answers[q.id];
      const optionList = q.options?.[lang] || q.options?.fr || [];
      return `
        <tr>
          <td>${index + 1}</td>
          <td>${escapeHtml(q.dimension)}</td>
          <td>${escapeHtml(q[lang] || q.fr)}</td>
          <td>${escapeHtml(selected == null ? "" : `${scoreQuestion(q, selected)}/3`)}</td>
          <td>${escapeHtml(selected == null ? "" : optionList[selected])}</td>
        </tr>`;
    })
    .join("");

  const dimensions = (payload.dimensionScores || [])
    .map(
      (item) => `
        <tr>
          <td>${escapeHtml(item.dimension)}</td>
          <td>${escapeHtml(item.value)}/100</td>
        </tr>`
    )
    .join("");

  return `<!doctype html>
<html dir="${dir}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    body { font-family: Arial, "Segoe UI", sans-serif; color: #111827; line-height: 1.45; }
    h1 { font-size: 22px; margin: 0 0 8px; }
    .header { display: flex; align-items: center; justify-content: space-between; gap: 16px; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; margin-bottom: 14px; }
    .logo { max-width: 128px; max-height: 70px; object-fit: contain; }
    .signature { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-top: 26px; page-break-inside: avoid; }
    .signature-box { min-height: 72px; border: 1px solid #9ca3af; border-radius: 10px; padding: 10px; }
    h2 { font-size: 15px; margin: 20px 0 8px; }
    .meta { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 14px 0; }
    .box { border: 1px solid #d1d5db; border-radius: 10px; padding: 10px; background: #f9fafb; }
    .score { font-size: 28px; font-weight: 800; }
    table { border-collapse: collapse; width: 100%; margin-top: 8px; font-size: 11px; }
    th, td { border: 1px solid #d1d5db; padding: 6px; vertical-align: top; }
    th { background: #eef2ff; text-align: start; }
    .footer { margin-top: 18px; font-size: 10px; color: #6b7280; }
    @media print { .no-print { display: none; } }
  </style>
</head>
<body>
  <button class="no-print" onclick="window.print()" style="padding:10px 14px;margin-bottom:12px;border:1px solid #d1d5db;border-radius:8px;background:white;cursor:pointer;">Print / PDF</button>
  <div class="header">
    <div>
      <h1>${escapeHtml(title)}</h1>
      <div>${escapeHtml(payload.operatorInfo?.workshop || "")}</div>
    </div>
    ${safeLogo ? `<img class="logo" src="${safeLogo}" alt="Logo" />` : ""}
  </div>
  <div class="box">
    <div class="score">${escapeHtml(payload.globalScore)}/100</div>
    <div><strong>${escapeHtml(payload.level)}</strong></div>
    <div>${escapeHtml(payload.generated_at)}</div>
  </div>

  <h2>${escapeHtml(lang === "ar" ? "معلومات العامل" : lang === "en" ? "Operator information" : "Informations opérateur")}</h2>
  <div class="meta">
    <div class="box"><strong>Nom:</strong> ${escapeHtml(payload.operatorInfo.firstName)} ${escapeHtml(payload.operatorInfo.lastName)}</div>
    <div class="box"><strong>Matricule:</strong> ${escapeHtml(payload.operatorInfo.matricule)}</div>
    <div class="box"><strong>Poste:</strong> ${escapeHtml(payload.operatorInfo.station)}</div>
    <div class="box"><strong>Atelier:</strong> ${escapeHtml(payload.operatorInfo.workshop)}</div>
  </div>

  <h2>${escapeHtml(lang === "ar" ? "النتائج حسب البعد" : lang === "en" ? "Scores by dimension" : "Scores par dimension")}</h2>
  <table>
    <thead><tr><th>Dimension</th><th>Score</th></tr></thead>
    <tbody>${dimensions}</tbody>
  </table>

  <h2>${escapeHtml(lang === "ar" ? "إجابات الاستبيان" : lang === "en" ? "Questionnaire answers" : "Réponses questionnaire")}</h2>
  <table>
    <thead>
      <tr>
        <th>#</th><th>Dimension</th><th>Question</th><th>Score 0-3</th><th>Réponse</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>

  <div class="signature">
    <div class="signature-box">
      <strong>${escapeHtml(lang === "ar" ? "المقيّم" : lang === "en" ? "Evaluator" : "Évaluateur")}:</strong><br />
      ${safeSignature}
    </div>
    <div class="signature-box">
      <strong>${escapeHtml(lang === "ar" ? "الإمضاء" : lang === "en" ? "Signature" : "Signature")}:</strong>
    </div>
  </div>

  <div class="footer">
    Questionnaire ergonomique multilingue FR / AR / EN / TN. Ce rapport aide la prévention TMS et ne remplace pas un diagnostic médical.
  </div>
</body>
</html>`;
}

function openQuestionnairePrintWindow(html) {
  if (typeof window === "undefined") return;

  const printWindow = window.open("", "_blank", "noopener,noreferrer,width=1000,height=800");

  if (!printWindow) {
    downloadQuestionnaireTextFile("rapport-questionnaire.html", html, "text/html;charset=utf-8");
    return;
  }

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
}


/* ============================================================
   NEXT.JS SAFE WRAPPERS
   These wrappers prevent "Element type is invalid" when this module
   is used standalone without the original desktop shell components.
   ============================================================ */

function DesktopPageFrame({ title, subtitle, right, children }) {
  return (
    <main
      style={{
        minHeight: "100vh",
    width: "100vw",
    maxWidth: "100vw",
    overflowX: "hidden",
        padding: "clamp(14px, 3vw, 32px)",
        background: "var(--ergo-bg, #f6f8fb)",
        color: "var(--ergo-ink, #0f172a)",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 16,
          marginBottom: 18,
          flexWrap: "wrap",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "clamp(24px, 4vw, 42px)", fontWeight: 900 }}>
            {title}
          </h1>
          {subtitle ? (
            <p style={{ margin: "8px 0 0", color: "#64748b", maxWidth: 900, lineHeight: 1.6 }}>
              {subtitle}
            </p>
          ) : null}
        </div>
        {right ? <div>{right}</div> : null}
      </header>
      {children}
    </main>
  );
}

function ShellCard({ title, subtitle, children }) {
  return (
    <section
      style={{
        borderRadius: 22,
        border: "1px solid rgba(148, 163, 184, 0.35)",
        background: "rgba(255,255,255,0.94)",
        boxShadow: "0 18px 60px rgba(15,23,42,0.08)",
        padding: "clamp(14px, 2.5vw, 24px)",
        overflow: "hidden",
      }}
    >
      {(title || subtitle) ? (
        <div style={{ marginBottom: 16 }}>
          {title ? <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>{title}</h2> : null}
          {subtitle ? (
            <p style={{ margin: "6px 0 0", color: "#64748b", lineHeight: 1.55 }}>{subtitle}</p>
          ) : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

function primaryButtonStyle() {
  return {
    border: "0",
    borderRadius: 14,
    padding: "10px 14px",
    fontWeight: 900,
    cursor: "pointer",
    color: "#ffffff",
    background: "linear-gradient(135deg, #2563eb, #7c3aed)",
    boxShadow: "0 10px 24px rgba(37,99,235,0.22)",
  };
}

function ghostButtonStyle() {
  return {
    border: "1px solid rgba(148, 163, 184, 0.45)",
    borderRadius: 14,
    padding: "10px 14px",
    fontWeight: 900,
    cursor: "pointer",
    color: "#0f172a",
    background: "rgba(255,255,255,0.86)",
  };
}

function MultilingualQuestionnaireModule({
  P = LIGHT,
  operatorName = "Jouida Abir",
  station = "Coupe textile / assemblage rideaux",
}) {
  const [lang, setLang] = useState("fr");
  const [questionnaireType, setQuestionnaireType] = useState("global");
  const [answers, setAnswers] = useState({});
  const [operatorInfo, setOperatorInfo] = useState({
    firstName: "Fatima",
    lastName: "B.",
    gender: "Femme",
    age: 34,
    matricule: "SBM-OP-014",
    station,
    workshop: "Atelier rideaux personnalisés",
    seniority: "6 ans",
    shift: "Matin",
    contract: "CDI",
    dominantHand: "Droite",
    medicalHistory: "Douleurs poignet droit intermittentes",
    task: "Coupe textile / assemblage rideaux",
    date: "13/04/2026",
  });

  const [apiStatus, setApiStatus] = useState("");
  const [logoDataUrl, setLogoDataUrl] = useState("");
  const [evaluatorSignature, setEvaluatorSignature] = useState("");

  const dict = QUESTIONNAIRE_I18N[lang] || QUESTIONNAIRE_I18N.fr;
  const storageKey = "ergo-questionnaire-4lang-state-v1";

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const saved = window.localStorage.getItem(storageKey);
      if (!saved) return;

      const parsed = JSON.parse(saved);
      if (parsed.lang && QUESTIONNAIRE_I18N[parsed.lang]) setLang(parsed.lang);
      if (parsed.questionnaireType) setQuestionnaireType(parsed.questionnaireType);
      if (parsed.answers && typeof parsed.answers === "object") setAnswers(parsed.answers);
      if (parsed.operatorInfo && typeof parsed.operatorInfo === "object") {
        setOperatorInfo((prev) => ({ ...prev, ...parsed.operatorInfo }));
      }
      if (typeof parsed.logoDataUrl === "string") setLogoDataUrl(parsed.logoDataUrl);
      if (typeof parsed.evaluatorSignature === "string") setEvaluatorSignature(parsed.evaluatorSignature);
    } catch (error) {
      console.warn("Cannot restore questionnaire localStorage state.", error);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({ lang, questionnaireType, answers, operatorInfo, logoDataUrl, evaluatorSignature })
      );
    } catch (error) {
      console.warn("Cannot save questionnaire localStorage state.", error);
    }
  }, [lang, questionnaireType, answers, operatorInfo, logoDataUrl, evaluatorSignature]);

  const visibleQuestions = useMemo(() => {
    if (questionnaireType === "global") return QUESTION_BANK;
    return QUESTION_BANK.filter((q) => q.type === questionnaireType);
  }, [questionnaireType]);

  const globalScore = useMemo(() => {
    if (!visibleQuestions.length) return 0;
    const max = visibleQuestions.length * 3;
    const total = visibleQuestions.reduce(
      (sum, q) => sum + scoreQuestion(q, answers[q.id]),
      0
    );
    return Math.round((total / max) * 100);
  }, [answers, visibleQuestions]);

  const level = getQuestionnaireLevel(globalScore);
  const color = scoreColor(P, globalScore);

  const dimensionScores = useMemo(() => {
    const groups = {};
    visibleQuestions.forEach((q) => {
      groups[q.dimension] = groups[q.dimension] || { total: 0, count: 0 };
      groups[q.dimension].total += scoreQuestion(q, answers[q.id]);
      groups[q.dimension].count += 1;
    });

    return Object.entries(groups).map(([dimension, item]) => ({
      dimension,
      value: Math.round((item.total / Math.max(1, item.count * 3)) * 100),
    }));
  }, [answers, visibleQuestions]);
const questionnaireAnalysis = useMemo(
  () =>
    analyzeQuestionnaireResultsAdvanced({
      answers,
      questions: visibleQuestions,
      operatorInfo,
      questionnaireType,
    }),
  [answers, visibleQuestions, operatorInfo, questionnaireType]
);



  function updateOperatorField(key, value) {
    setOperatorInfo((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  function getPayload() {
    const payload = buildQuestionnairePayload({
      lang,
      questionnaireType,
      operatorInfo,
      globalScore,
      level,
      dict,
      dimensionScores,
      answers,
      visibleQuestions,
      questionnaireAnalysis,
    });

    return {
      ...payload,
      reportBranding: {
        hasLogo: Boolean(logoDataUrl),
        evaluatorSignature,
      },
    };
  }

  function exportSummary() {
    const payload = getPayload();
    const filename = `${sanitizeFilePart(operatorInfo.matricule)}-${sanitizeFilePart(questionnaireType)}.json`;
    downloadQuestionnaireTextFile(filename, JSON.stringify(payload, null, 2), "application/json;charset=utf-8");

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(JSON.stringify(payload, null, 2)).catch(() => {});
    }
  }

  function exportCsv() {
    const csv = "\ufeff" + buildQuestionnaireCsv({
      lang,
      operatorInfo,
      answers,
      visibleQuestions,
    });
    const filename = `${sanitizeFilePart(operatorInfo.matricule)}-${sanitizeFilePart(questionnaireType)}.csv`;
    downloadQuestionnaireTextFile(filename, csv, "text/csv;charset=utf-8");
  }

  function exportExcel() {
    const payload = getPayload();
    const html = buildExcelHtml({
      payload,
      lang,
      answers,
      visibleQuestions,
    });
    const filename = `${sanitizeFilePart(operatorInfo.matricule)}-${sanitizeFilePart(questionnaireType)}.xls`;
    downloadQuestionnaireTextFile(filename, html, "application/vnd.ms-excel;charset=utf-8");
  }

  function exportPdfReport() {
    const payload = getPayload();
    const html = buildQuestionnairePdfHtml({
      payload,
      lang,
      answers,
      visibleQuestions,
      logoDataUrl,
      evaluatorSignature,
    });
    openQuestionnairePrintWindow(html);
  }

  function clearSavedQuestionnaire() {
    setAnswers({});
    setApiStatus("");
    setLogoDataUrl("");
    setEvaluatorSignature("");
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(storageKey);
    }
  }

  async function submitToBackend() {
    const payload = getPayload();
    const validation = validateQuestionnairePayload(payload, visibleQuestions, dict, lang);

    if (!validation.isValid) {
      const message =
        lang === "ar"
          ? `يرجى إكمال البيانات قبل الإرسال:\n- ${validation.missingFields.join("\n- ")}`
          : lang === "tn"
            ? `Kammel les donnees 9bal l'envoi:\n- ${validation.missingFields.join("\n- ")}`
            : lang === "en"
              ? `Please complete the form before sending:\n- ${validation.missingFields.join("\n- ")}`
              : `Veuillez compléter le formulaire avant l'envoi :\n- ${validation.missingFields.join("\n- ")}`;

      setApiStatus(message);
      alert(message);
      return;
    }

    const endpoint =
      typeof window !== "undefined" && window.ERGONOMICS_API_URL
        ? window.ERGONOMICS_API_URL
        : "/api/ergonomics/questionnaire";

    try {
      setApiStatus(lang === "en" ? "Sending..." : lang === "ar" ? "جار الإرسال..." : lang === "tn" ? "Jari l'envoi..." : "Envoi en cours...");

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result?.error || `HTTP ${response.status}`);
      }

      const successMessage =
        lang === "ar"
          ? "تم حفظ الاستبيان بنجاح."
          : lang === "tn"
            ? "Questionnaire tsajel b najah."
            : lang === "en"
              ? "Questionnaire saved successfully."
              : "Questionnaire enregistré avec succès.";

      setApiStatus(`${successMessage} ${result?.id ? `ID: ${result.id}` : ""}`);
      alert(successMessage);
    } catch (error) {
      console.error(error);
      const failureMessage =
        lang === "ar"
          ? "تعذر حفظ الاستبيان. تم تنزيل نسخة JSON بدلًا من ذلك."
          : lang === "tn"
            ? "Ma najmnech nsajlou. Habbetna backup JSON."
            : lang === "en"
              ? "Could not save. A JSON backup was downloaded instead."
              : "Enregistrement impossible. Une sauvegarde JSON a été téléchargée.";

      setApiStatus(`${failureMessage} ${error.message || ""}`);
      alert(failureMessage);
      exportSummary();
    }
  }

  function updateLogoFromFile(file) {
    if (!file) {
      setLogoDataUrl("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert(lang === "en" ? "Please choose an image file." : lang === "ar" ? "يرجى اختيار صورة." : "Veuillez choisir une image.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setLogoDataUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  return (
    <Card
      P={P}
      title={dict.title}
      subtitle={dict.subtitle}
      icon={<IconChecklist />}
      style={{ ...layerStyle(P, 1, `${P.electric}22`) }}
      right={
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value === "eng" ? "en" : e.target.value)}
            style={{
              borderRadius: 12,
              padding: "10px 12px",
              background: P.paper,
              color: P.ink,
              border: `1px solid ${P.border}`,
              fontWeight: 700,
            }}
          >
            <option value="fr">Français</option>
            <option value="ar">العربية</option>
            <option value="tn">تونسي</option>
            <option value="en">English</option>
            <option value="eng">ENG</option>
          </select>

          <select
            value={questionnaireType}
            onChange={(e) => setQuestionnaireType(e.target.value)}
            style={{
              borderRadius: 12,
              padding: "10px 12px",
              background: P.paper,
              color: P.ink,
              border: `1px solid ${P.border}`,
              fontWeight: 700,
              minWidth: 230,
            }}
          >
            {Object.entries(dict.types).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>

          <SmallButton P={P} onClick={clearSavedQuestionnaire}>
            {dict.reset}
          </SmallButton>

          <SmallButton
            P={P}
            onClick={exportSummary}
            tone="primary"
            icon={<IconDownload />}
          >
            JSON
          </SmallButton>

          <SmallButton P={P} onClick={exportCsv} icon={<IconDownload />}>
            CSV
          </SmallButton>

          <SmallButton P={P} onClick={exportExcel} icon={<IconDownload />}>
            Excel
          </SmallButton>

          <SmallButton P={P} onClick={exportPdfReport} icon={<IconFile />}>
            PDF
          </SmallButton>

          <SmallButton P={P} onClick={submitToBackend} tone="primary">
            API
          </SmallButton>
        </div>
      }
    >
      <style>{`
        .ergo-questionnaire-root input,
        .ergo-questionnaire-root select,
        .ergo-questionnaire-root button {
          max-width: 100%;
        }

        @media (max-width: 920px) {
          .ergo-questionnaire-grid {
            grid-template-columns: 1fr !important;
          }

          .ergo-operator-fields {
            grid-template-columns: 1fr !important;
          }

          .ergo-actions {
            width: 100%;
          }

          .ergo-actions > * {
            flex: 1 1 140px;
          }
        }

        @media (max-width: 560px) {
          .ergo-questionnaire-root {
            gap: 12px !important;
          }

          .ergo-question-card {
            padding: 12px !important;
          }

          .ergo-question-head {
            flex-direction: column;
            align-items: stretch;
          }

          .ergo-choice {
            width: 100%;
            border-radius: 14px !important;
            text-align: start;
          }
        }
      `}</style>
      <div className="ergo-questionnaire-root" dir={dict.dir} style={{ display: "grid", gap: 18 }}>
        <div className="ergo-questionnaire-grid" style={{ display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: 18 }}>
          <div
            style={{
              borderRadius: 20,
              background: P.paper,
              border: `1px solid ${P.border}`,
              padding: 16,
            }}
          >
            <div style={{ fontWeight: 900, color: P.ink, marginBottom: 12 }}>
              {dict.operatorInfo}
            </div>

            <div className="ergo-operator-fields" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {Object.entries(dict.fields).map(([key, label]) => (
                <label key={key} style={{ display: "grid", gap: 6 }}>
                  <span style={{ color: P.muted, fontSize: 11, fontWeight: 800 }}>
                    {label}
                  </span>
                  <input
                    value={operatorInfo[key] || ""}
                    onChange={(e) => updateOperatorField(key, e.target.value)}
                    style={{
                      padding: "10px 12px",
                      borderRadius: 12,
                      border: `1px solid ${P.border}`,
                      background: P.card,
                      color: P.ink,
                      outline: "none",
                      fontWeight: 700,
                    }}
                  />
                </label>
              ))}
            </div>

            <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
              <label style={{ display: "grid", gap: 6 }}>
                <span style={{ color: P.muted, fontSize: 11, fontWeight: 800 }}>
                  {lang === "ar" ? "شعار المؤسسة للتقرير PDF" : lang === "tn" ? "Logo mta3 l'entreprise lel PDF" : lang === "en" ? "Company logo for PDF" : "Logo entreprise pour PDF"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => updateLogoFromFile(event.target.files?.[0])}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 12,
                    border: `1px solid ${P.border}`,
                    background: P.card,
                    color: P.ink,
                    outline: "none",
                    fontWeight: 700,
                  }}
                />
              </label>

              <label style={{ display: "grid", gap: 6 }}>
                <span style={{ color: P.muted, fontSize: 11, fontWeight: 800 }}>
                  {lang === "ar" ? "اسم وتوقيع المقيّم" : lang === "tn" ? "Esm w signature mta3 l'evaluateur" : lang === "en" ? "Evaluator name/signature" : "Nom/signature évaluateur"}
                </span>
                <input
                  value={evaluatorSignature}
                  onChange={(event) => setEvaluatorSignature(event.target.value)}
                  placeholder={operatorName || "Ergonome / HSE"}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 12,
                    border: `1px solid ${P.border}`,
                    background: P.card,
                    color: P.ink,
                    outline: "none",
                    fontWeight: 700,
                  }}
                />
              </label>
            </div>
          </div>

          <div style={{ display: "grid", gap: 14 }}>
            <div
              style={{
                borderRadius: 20,
                background: P.paper,
                border: `1px solid ${P.border}`,
                padding: 16,
              }}
            >
              <Metric
                P={P}
                label={dict.questionnaireType}
                value={dict.types[questionnaireType]}
              />
              <Metric
                P={P}
                label={dict.score}
                value={`${globalScore}/100`}
                accent={color}
              />
              <Metric
                P={P}
                label={dict.interpretation}
                value={dict[level]}
                accent={color}
              />

              <div style={{ marginTop: 16 }}>
                <DonutGauge
                  P={P}
                  value={globalScore}
                  label={dict.score}
                  color={color}
                />
              </div>
            </div>

            <div
              style={{
                borderRadius: 20,
                background: P.paper,
                border: `1px solid ${P.border}`,
                padding: 16,
              }}
            >
              <div style={{ fontWeight: 900, color: P.ink, marginBottom: 12 }}>
                {dict.dimensionScore}
              </div>

              <div style={{ display: "grid", gap: 10 }}>
                {dimensionScores.map((item) => (
                  <div key={item.dimension}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        color: P.muted,
                        fontSize: 12,
                        marginBottom: 6,
                      }}
                    >
                      <span>{item.dimension}</span>
                      <strong style={{ color: scoreColor(P, item.value) }}>
                        {item.value}/100
                      </strong>
                    </div>
                    <div
                      style={{
                        height: 10,
                        background: P.oliveSoft,
                        borderRadius: 999,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${item.value}%`,
                          height: "100%",
                          background: scoreColor(P, item.value),
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            borderRadius: 18,
            background: P.paper,
            border: `1px solid ${P.border}`,
            padding: 14,
            color: P.ink,
          }}
        >
          <div style={{ fontWeight: 900, marginBottom: 6 }}>{dict.scaleTitle}</div>
          <div style={{ color: P.muted, fontSize: 13, fontWeight: 700 }}>
            {dict.scaleHelp}
          </div>
        </div>

        {apiStatus ? (
          <div
            style={{
              borderRadius: 14,
              background: P.card,
              border: `1px solid ${P.border}`,
              padding: 12,
              color: P.ink,
              whiteSpace: "pre-wrap",
              fontWeight: 700,
            }}
          >
            {apiStatus}
          </div>
        ) : null}

        <div style={{ display: "grid", gap: 10 }}>
          {visibleQuestions.map((q, index) => {
            const optionList = q.options[lang] || q.options.fr;
            const selected = answers[q.id];

            return (
              <div
                key={q.id}
                className="ergo-question-card"
                style={{
                  borderRadius: 18,
                  background: P.paper,
                  border: `1px solid ${P.border}`,
                  padding: 14,
                }}
              >
                <div className="ergo-question-head" style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
                  <div>
                    <div style={{ color: P.muted, fontSize: 11, fontWeight: 800 }}>
                      {q.dimension}
                    </div>
                    <div style={{ color: P.ink, fontWeight: 800, marginTop: 4 }}>
                      {index + 1}. {q[lang] || q.fr}
                    </div>
                  </div>

                  <div style={{ color: scoreColor(P, scoreQuestion(q, selected) * 33), fontWeight: 900 }}>
                    {selected != null ? `${scoreQuestion(q, selected)}/3` : "-"}
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {optionList.map((option, optionIndex) => {
                    const active = selected === optionIndex;

                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [q.id]: optionIndex,
                          }))
                        }
                        className="ergo-choice"
                        style={{
                          padding: "9px 11px",
                          borderRadius: 999,
                          border: `1px solid ${active ? P.olive : P.border}`,
                          background: active ? P.olive : P.card,
                          color: active ? "white" : P.ink,
                          cursor: "pointer",
                          fontWeight: 700,
                          fontSize: 12,
                        }}
                      >
                        {scoreQuestion(q, optionIndex)}/3 · {option}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
function PreventionROIModule({ P }) {
  const [inputs, setInputs] = useState({
    operators: 32,
    monthlyAbsenceDays: 18,
    dailyCostTnd: 85,
    interventionCostTnd: 4500,
    expectedReductionPercent: 28,
    productivityGainPercent: 6,
    monthlyProductionValueTnd: 42000,
  });

  const roi = useMemo(() => {
    const absenceCost =
      Number(inputs.monthlyAbsenceDays || 0) *
      Number(inputs.dailyCostTnd || 0);

    const reductionSaving =
      absenceCost *
      (Number(inputs.expectedReductionPercent || 0) / 100);

    const productivityGain =
      Number(inputs.monthlyProductionValueTnd || 0) *
      (Number(inputs.productivityGainPercent || 0) / 100);

    const monthlySaving = reductionSaving + productivityGain;
    const annualSaving = monthlySaving * 12;
    const investment = Number(inputs.interventionCostTnd || 0);
    const roiPercent = investment > 0 ? Math.round(((annualSaving - investment) / investment) * 100) : 0;
    const paybackMonths = monthlySaving > 0 ? investment / monthlySaving : 0;

    return {
      absenceCost,
      reductionSaving,
      productivityGain,
      monthlySaving,
      annualSaving,
      roiPercent,
      paybackMonths,
    };
  }, [inputs]);

  function updateInput(key, value) {
    setInputs((prev) => ({
      ...prev,
      [key]: Number(value || 0),
    }));
  }

  const fields = [
    ["operators", "Nombre d'opératrices"],
    ["monthlyAbsenceDays", "Jours d'absence / mois"],
    ["dailyCostTnd", "Coût journalier estimé TND"],
    ["interventionCostTnd", "Coût intervention TND"],
    ["expectedReductionPercent", "Réduction attendue absence %"],
    ["productivityGainPercent", "Gain productivité %"],
    ["monthlyProductionValueTnd", "Valeur production mensuelle TND"],
  ];

  function updateLogoFromFile(file) {
    if (!file) {
      setLogoDataUrl("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert(lang === "en" ? "Please choose an image file." : lang === "ar" ? "يرجى اختيار صورة." : "Veuillez choisir une image.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setLogoDataUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  return (
    <Card
      P={P}
      title="ROI Prévention TMS - Adapté contexte tunisien"
      subtitle="Estimation prudente : absentéisme, productivité, intervention ergonomique et retour sur prévention."
      icon={<IconChart />}
      style={{ ...layerStyle(P, 1, `${P.amber}24`) }}
    >
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <div style={{ display: "grid", gap: 10 }}>
          {fields.map(([key, label]) => (
            <label
              key={key}
              style={{
                display: "grid",
                gap: 6,
                borderRadius: 16,
                background: P.paper,
                border: `1px solid ${P.border}`,
                padding: 12,
              }}
            >
              <span style={{ color: P.muted, fontSize: 12, fontWeight: 700 }}>{label}</span>
              <input
                type="number"
                value={inputs[key]}
                onChange={(e) => updateInput(key, e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 12,
                  border: `1px solid ${P.border}`,
                  background: P.card,
                  color: P.ink,
                  outline: "none",
                  fontWeight: 800,
                }}
              />
            </label>
          ))}
        </div>

        <div style={{ display: "grid", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <KPI P={P} title="Économie mensuelle" value={`${Math.round(roi.monthlySaving)} TND`} color={P.ok} helper="Absence réduite + productivité" />
            <KPI P={P} title="Économie annuelle" value={`${Math.round(roi.annualSaving)} TND`} color={P.electric} helper="Projection 12 mois" />
            <KPI P={P} title="ROI annuel" value={`${roi.roiPercent}%`} color={roi.roiPercent >= 0 ? P.ok : P.danger} helper="Retour sur prévention" />
            <KPI P={P} title="Payback" value={`${roi.paybackMonths.toFixed(1)} mois`} color={P.warn} helper="Délai d'amortissement" />
          </div>

          <div style={{ borderRadius: 18, background: P.paper, border: `1px solid ${P.border}`, padding: 16 }}>
            <div style={{ fontWeight: 900, color: P.ink, marginBottom: 12 }}>
              Décomposition du gain
            </div>

            <Metric P={P} label="Coût absence mensuel estimé" value={`${Math.round(roi.absenceCost)} TND`} />
            <Metric P={P} label="Économie par réduction absence" value={`${Math.round(roi.reductionSaving)} TND / mois`} accent={P.ok} />
            <Metric P={P} label="Gain productivité estimé" value={`${Math.round(roi.productivityGain)} TND / mois`} accent={P.electric} />
            <Metric P={P} label="Coût intervention" value={`${Math.round(inputs.interventionCostTnd)} TND`} accent={P.warn} />

            <div style={{ marginTop: 14, color: P.muted, fontSize: 12, lineHeight: 1.7 }}>
              Lecture prudente : ce module ne remplace pas une comptabilité RH/finance. Il sert à objectiver un ordre de grandeur pour discuter les actions de prévention TMS dans une PME textile tunisienne.
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function ComplianceAndStandardsModule({ P }) {
  const standards = [
    {
      name: "ISO 11226",
      title: "Postures statiques",
      status: "Ã¬ surveiller",
      score: 68,
      note: "Flexion du tronc et maintien prolongé possibles selon poste.",
    },
    {
      name: "ISO 11228",
      title: "Manutention manuelle",
      status: "Partiel",
      score: 54,
      note: "Données poids/fréquence nécessaires pour calcul robuste.",
    },
    {
      name: "RULA / REBA",
      title: "Postures membres supérieurs",
      status: "Critique",
      score: 82,
      note: "Poignets, épaules et tronc en priorité.",
    },
    {
      name: "OCRA",
      title: "Répétitivité",
      status: "Élevé",
      score: 76,
      note: "Fréquence gestes fins et récupération à objectiver.",
    },
  ];

  function updateLogoFromFile(file) {
    if (!file) {
      setLogoDataUrl("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert(lang === "en" ? "Please choose an image file." : lang === "ar" ? "يرجى اختيار صورة." : "Veuillez choisir une image.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setLogoDataUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  return (
    <Card
      P={P}
      title="Conformité ergonomique & standards"
      subtitle="Lecture synthétique ISO / RULA / REBA / OCRA pour orienter la prévention."
      icon={<IconShield />}
      style={{ ...layerStyle(P, 1, `${P.electric}18`) }}
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        {standards.map((item) => (
          <div
            key={item.name}
            style={{
              borderRadius: 18,
              background: P.paper,
              border: `1px solid ${P.border}`,
              padding: 14,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
              <strong style={{ color: P.ink }}>{item.name}</strong>
              <SeverityBadge
                P={P}
                risk={item.score >= 80 ? "HIGH" : item.score >= 60 ? "MEDIUM" : "LOW"}
              />
            </div>
            <div style={{ marginTop: 8, color: P.muted, fontSize: 12 }}>{item.title}</div>
            <div style={{ marginTop: 12, fontSize: 28, fontWeight: 900, color: scoreColor(P, item.score) }}>
              {item.score}
            </div>
            <div style={{ marginTop: 8, color: P.muted, fontSize: 12, lineHeight: 1.6 }}>
              {item.note}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function ExecutiveSynthesisModule({ P, questionnaireScore = 0, roiPercent = 0 }) {
  const priorities = [
    "Réduire la déviation du poignet par adaptation hauteur/outils.",
    "Limiter la flexion du tronc par rapprochement matière et rehausse du plan.",
    "Introduire micro-pauses actives et rotation contrôlée.",
    "Documenter le prescrit/réel pour objectiver les écarts de cadence et qualité.",
  ];

  function updateLogoFromFile(file) {
    if (!file) {
      setLogoDataUrl("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert(lang === "en" ? "Please choose an image file." : lang === "ar" ? "يرجى اختيار صورة." : "Veuillez choisir une image.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setLogoDataUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  return (
    <Card
      P={P}
      title="Synthèse exécutive ergonomie / TMS"
      subtitle="Résumé décisionnel pour direction, RH, production et prévention."
      icon={<IconFile />}
      style={{ ...layerStyle(P, 2, `${P.royal}20`) }}
    >
      <div style={{ display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: 18 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <KPI P={P} title="Score questionnaire" value={`${questionnaireScore}/100`} color={scoreColor(P, questionnaireScore)} helper="Auto-évaluation opératrice" />
          <KPI P={P} title="ROI prévention" value={`${roiPercent}%`} color={roiPercent >= 0 ? P.ok : P.danger} helper="Projection annuelle" />
          <KPI P={P} title="Priorités" value="4" color={P.warn} helper="Actions immédiates" />
          <KPI P={P} title="Décision" value="Agir" color={P.electric} helper="Prévention recommandée" />
        </div>

        <div style={{ borderRadius: 18, background: P.paper, border: `1px solid ${P.border}`, padding: 16 }}>
          <div style={{ fontWeight: 900, color: P.ink, marginBottom: 12 }}>Priorités recommandées</div>
          <div style={{ display: "grid", gap: 10 }}>
            {priorities.map((item, index) => (
              <div key={item} style={{ display: "flex", gap: 10, color: P.ink, lineHeight: 1.5 }}>
                <span style={{ color: P.electric, fontWeight: 900 }}>{index + 1}.</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}


function QuestionnaireModule({ P = LIGHT, operatorName, station }) {
  return (
    <MultilingualQuestionnaireModule
      P={P}
      operatorName={operatorName}
      station={station}
    />
  );
}
/* ============================================================
   EXPORTS
   ============================================================ */

export { MultilingualQuestionnaireModule,
  LIGHT,
  DARK,
  IconShield,
  IconBolt,
  IconStar,
  IconMoon,
  IconChart,
  IconBody,
  IconFile,
  IconRefresh,
  IconSearch,
  IconDownload,
  IconCopy,
  IconCompare,
  IconClock,
  IconPlus,
  IconImage,
  IconChecklist,
  IconTarget,
  IconLayers,
  IconNav,
  IconSun,
  IconExpand,
  IconClose,
  scoreColor,
  getRiskColor,
  normalizeExecutiveAnalysis,
  getRiskRank,
  clamp,
  layerStyle,
  holographicTextStyle,
  monoMetricStyle,
  kineticParticleGradient,
  Card,
  KPI,
  DonutGauge,
  Metric,
  Pill,
  SeverityBadge,
  SmallButton,
  EmptyHint,
  SegmentExposureTable,
  BodySchema,
  DeepTechBackground,
  HolographicHeader,
  QuantumTwinPanel,
  DNASpiralHistory,
  StressMannequins,
  SimulationRoadmap,
  PremiumSectionTitle,
  PremiumQuickStats,
  PremiumFloatingAlert,
  PremiumMediaCarousel,
  VideoAndPrescritBlock,
  QuestionnaireModule,
  PreventionROIModule,
  ComplianceAndStandardsModule,
  ExecutiveSynthesisModule,
};

















export default QuestionnaireModule;

