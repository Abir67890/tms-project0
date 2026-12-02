export function clampScore(value, minimum = 0, maximum = 100) {
  const numeric = Number(value || 0);
  return Math.max(minimum, Math.min(maximum, Number.isFinite(numeric) ? numeric : minimum));
}

export function averageScore(values) {
  if (!Array.isArray(values) || values.length === 0) return 0;
  return values.reduce((sum, value) => sum + clampScore(value), 0) / values.length;
}

export function scoreToSeverity(score) {
  const value = clampScore(score);
  if (value >= 85) return "CRITICAL";
  if (value >= 70) return "VERY HIGH";
  if (value >= 55) return "HIGH";
  if (value >= 35) return "MODERATE";
  return "LOW";
}
