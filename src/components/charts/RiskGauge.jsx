import { clampScore } from "../../utils/scoreHelpers";
import { segmentTone } from "../../utils/riskHelpers";

export default function RiskGauge({ P, score, label, subtitle }) {
  const hasScore = score !== null && score !== undefined && score !== "";
  const safeScore = clampScore(score);
  const color = hasScore ? segmentTone(P, safeScore) : P.textMuted;

  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 8 }}>
      <div
        style={{
          width: 112,
          height: 112,
          borderRadius: "50%",
          background: `conic-gradient(${color} 0deg ${safeScore * 3.6}deg, ${P.bgSecondary} ${safeScore * 3.6}deg 360deg)`,
          display: "grid",
          placeItems: "center",
          boxShadow: `inset 0 0 0 10px ${P.bgCard}`,
        }}
      >
        <div style={{ width: 76, height: 76, borderRadius: "50%", background: P.bgCard, display: "grid", placeItems: "center", border: `1px solid ${P.borderGlow}` }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 24, fontWeight: 900, color }}>{hasScore ? Math.round(safeScore) : "not measured"}</div>
            <div style={{ fontSize: 10, color: P.textSecondary }}>{hasScore ? "/100" : "waiting evidence"}</div>
          </div>
        </div>
      </div>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 12, fontWeight: 800 }}>{label}</div>
        {subtitle ? <div style={{ fontSize: 10, color: P.textSecondary, marginTop: 4 }}>{subtitle}</div> : null}
      </div>
    </div>
  );
}
