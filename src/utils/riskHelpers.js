import { clampScore, scoreToSeverity } from "./scoreHelpers";

export function segmentTone(P, score) {
  const value = clampScore(score);
  if (value >= 85) return P.accentRed;
  if (value >= 70) return P.accentOrange;
  if (value >= 55) return P.accentYellow;
  return P.accentGreen;
}

export function severityMeta(P, score) {
  const severity = scoreToSeverity(score);
  const color = segmentTone(P, score);
  return { severity, color, background: `${color}18` };
}
