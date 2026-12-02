export const LIGHT = {
  bg: "#e9e6df",
  paper: "#f6f4ef",
  card: "#fbfaf7",
  surface: "#ffffff",
  surfaceSoft: "#f8fbff",
  ink: "#2f3328",
  text: "#2f3328",
  muted: "#7e8572",
  olive: "#4b5a22",
  oliveSoft: "#dde3cf",
  border: "#d8d3c8",
  accent: "#8fa36a",
  danger: "#b34135",
  warn: "#b58b2a",
  ok: "#3f7a45",
  amber: "#ffb347",
  electric: "#0ea5e9",
  royal: "#7c3aed",
  metal: "#64748b",
  glass: "rgba(255,255,255,0.06)",
  glassStrong: "rgba(255,255,255,0.10)",
  laser: "rgba(14,165,233,0.18)",
  fog: "rgba(148,163,184,0.08)",
  shadow: "0 12px 28px rgba(49,53,36,0.07)",
  deepShadow: "0 24px 70px rgba(0,0,0,0.22)",
  bloom: "0 0 28px rgba(14,165,233,0.22)",
};

export const DARK = {
  ...LIGHT,
  bg: "#10140f",
  paper: "#171c14",
  card: "#1e261b",
  surface: "#111827",
  surfaceSoft: "#172033",
  ink: "#f8fafc",
  text: "#f8fafc",
  muted: "#a8b3a0",
  olive: "#9fb37a",
  oliveSoft: "#313826",
  border: "#39412f",
  shadow: "0 12px 28px rgba(0,0,0,0.24)",
};

export function scoreColor(P = LIGHT, value = 0) {
  const n = Number(value || 0);
  if (n >= 75) return P.danger || "#dc2626";
  if (n >= 50) return P.warn || "#f59e0b";
  return P.ok || "#16a34a";
}

export function getRiskColor(P = LIGHT, riskOrScore = "LOW") {
  if (typeof riskOrScore === "number") return scoreColor(P, riskOrScore);
  const r = String(riskOrScore || "LOW").toUpperCase();
  if (["CRITICAL", "VERY HIGH", "HIGH"].includes(r)) return P.danger;
  if (["MEDIUM", "MODERATE"].includes(r)) return P.warn;
  return P.ok;
}

export function getRiskRank(risk = "LOW") {
  const m = { LOW: 1, MEDIUM: 2, MODERATE: 2, HIGH: 3, "VERY HIGH": 4, CRITICAL: 5 };
  return m[String(risk || "LOW").toUpperCase()] || 0;
}

export function clamp(n, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(n || 0)));
}

export function layerStyle(P = LIGHT, depth = 1, accent = "") {
  const blur = depth === 1 ? 18 : depth === 2 ? 14 : 10;
  return {
    position: "relative",
    background: depth === 1 ? P.glassStrong : P.glass,
    border: `1px solid ${accent || P.border}`,
    backdropFilter: `blur(${blur}px)`,
    WebkitBackdropFilter: `blur(${blur}px)`,
    boxShadow: `${P.deepShadow}, ${accent ? `0 0 24px ${accent}22` : P.bloom}`,
    overflow: "hidden",
  };
}

export function holographicTextStyle(P = LIGHT, color = "") {
  const c = color || P.ink;
  return { color: c, textShadow: `0 0 10px ${c}33, 0 0 22px ${c}18`, letterSpacing: "0.02em" };
}

export function monoMetricStyle(P = LIGHT, color = "") {
  const c = color || P.ink;
  return {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
    color: c,
    textShadow: `0 0 10px ${c}22`,
  };
}

export function kineticParticleGradient(P = LIGHT, riskLevel = "LOW") {
  const r = String(riskLevel || "LOW").toUpperCase();
  if (["VERY HIGH", "CRITICAL"].includes(r)) return `linear-gradient(90deg, ${P.amber}, ${P.danger}, ${P.royal})`;
  if (r === "HIGH") return `linear-gradient(90deg, ${P.warn}, ${P.amber}, ${P.royal})`;
  return `linear-gradient(90deg, ${P.electric}, ${P.accent}, ${P.ok})`;
}

export function normalizeExecutiveAnalysis(input = {}) {
  const root = input || {};
  const analysisBlock = root.analysis || root.result || root.upload || {};
  const summary = analysisBlock.scientific_summary || root.scientific_summary || root.analysis?.scientific_summary || root.result?.scientific_summary || root.upload?.scientific_summary || {};
  const result = analysisBlock.result || root.analysis?.result || root.result?.result || root.upload?.result || root.result || {};
  const rula = Number(summary.rula_score ?? result.rula_score ?? 0);
  const reba = Number(summary.reba_score ?? result.reba_score ?? 0);
  const ocra = Number(summary.ocra_score ?? result.ocra_score ?? 0);
  const fatigue = Number(summary.fatigue_index ?? result.fatigue_index ?? 0);
  const confidence = Number(summary.confidence_index ?? result.confidence_index ?? 0);
  const composite = Number(summary.global_risk_score ?? result.global_risk_score ?? 0) || Math.round(((rula / 7) * 35 + (reba / 15) * 35 + (fatigue / 100) * 30) * 10) / 10;
  const risk = summary.risk || result.risk || summary.risk_band || result.risk_band || (composite >= 75 ? "CRITICAL" : composite >= 55 ? "HIGH" : composite >= 30 ? "MEDIUM" : "LOW");
  return {
    analysisId: root.analysis_id || root.analysis?.analysis_id || root.result?.analysis_id || root.upload?.analysis_id || "-",
    risk,
    riskBand: summary.risk_band || risk,
    currentClassification: risk,
    composite,
    deepRisk: Math.round(Math.max(composite, confidence, fatigue)),
    rula,
    reba,
    ocra,
    frames: Number(result.frames ?? summary.frames ?? 0),
    duration: Number(result.duration_sec ?? summary.duration_sec ?? 0),
    frequency: Number(result.frequency_per_min ?? summary.frequency_per_min ?? 0),
    confidence,
    fatigue,
    heatmap: summary.heatmap || result.heatmap || {},
    topSegments: summary.top_segments || [],
    pdfReportUrl: root.pdf_report_url || (analysisBlock.pdf_report ? `http://127.0.0.1:8000${analysisBlock.pdf_report}` : null),
  };
}

