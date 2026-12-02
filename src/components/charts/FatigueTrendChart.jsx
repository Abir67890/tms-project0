import { clampScore } from "../../utils/scoreHelpers";

export default function FatigueTrendChart({ P, points }) {
  const safePoints = Array.isArray(points) && points.length ? points : [];
  if (!safePoints.length) {
    return (
      <div style={{ padding: 12, borderRadius: 12, background: `${P.bgSecondary}66`, border: `1px dashed ${P.borderGlow}`, color: P.textSecondary, fontSize: 11 }}>
        No measured observed timeline is available yet.
      </div>
    );
  }
  const width = 320;
  const height = 120;
  const path = safePoints
    .map((point, index) => {
      const x = (index / Math.max(1, safePoints.length - 1)) * width;
      const y = height - (clampScore(point.value ?? point) / 100) * height;
      return `${index === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");

  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} style={{ background: `${P.bgSecondary}66`, borderRadius: 12, border: `1px solid ${P.borderGlow}` }}>
      <path d={path} fill="none" stroke={P.accentOrange} strokeWidth="3" />
      {safePoints.map((point, index) => {
        const x = (index / Math.max(1, safePoints.length - 1)) * width;
        const y = height - (clampScore(point.value ?? point) / 100) * height;
        return <circle key={`${index}-${x}`} cx={x} cy={y} r="4" fill={P.accentCyan} />;
      })}
    </svg>
  );
}
