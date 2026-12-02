export const WEBAR_THEME = {
  colors: {
    bg: "#05070B",
    panel: "rgba(8, 12, 18, 0.86)",
    panelSoft: "rgba(255,255,255,0.055)",
    line: "rgba(255,255,255,0.14)",
    text: "#EEF5FF",
    muted: "#9FB0C7",
    accent: "#C7FF2E",
    cyan: "#58E6FF",
    green: "#00FF88",
    yellow: "#FFD166",
    orange: "#FF8A3D",
    red: "#FF1744",
    violet: "#B28CFF"
  },

  riskColors: {
    low: "#00FF88",
    moderate: "#FFD166",
    significant: "#FFB45C",
    high: "#FF8A3D",
    critical: "#FF1744",
    unknown: "#9FB0C7"
  },

  glass: {
    border: "1px solid rgba(255,255,255,0.14)",
    background:
      "linear-gradient(145deg, rgba(255,255,255,0.075), rgba(255,255,255,0.025))",
    boxShadow: "0 24px 80px rgba(0,0,0,0.38)",
    backdropFilter: "blur(18px)"
  }
};

export function getRiskLevel(score = 0) {
  if (score >= 81) return "critical";
  if (score >= 61) return "high";
  if (score >= 41) return "significant";
  if (score >= 21) return "moderate";
  return "low";
}

export function getRiskColor(score = 0) {
  const level = getRiskLevel(score);
  return WEBAR_THEME.riskColors[level] || WEBAR_THEME.riskColors.unknown;
}

export function getRiskLabel(score = 0) {
  const level = getRiskLevel(score);
  if (level === "critical") return "Critique";
  if (level === "high") return "Élevé";
  if (level === "significant") return "Significatif";
  if (level === "moderate") return "Modéré";
  return "Faible";
}