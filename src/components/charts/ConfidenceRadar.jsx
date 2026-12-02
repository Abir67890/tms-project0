import { clampScore } from "../../utils/scoreHelpers";

export default function ConfidenceRadar({ P, metrics }) {
  const safeMetrics = Array.isArray(metrics) && metrics.length ? metrics : [];
  if (!safeMetrics.length) {
    return <div style={{ padding: 12, borderRadius: 12, background: `${P.bgSecondary}66`, border: `1px dashed ${P.borderGlow}`, color: P.textSecondary, fontSize: 11 }}>No measured confidence metric is available yet.</div>;
  }
  return (
    <div style={{ display: "grid", gap: 8 }}>
      {safeMetrics.map((metric) => {
        const hasValue = metric?.value !== null && metric?.value !== undefined && metric?.value !== "";
        const safeValue = hasValue ? clampScore(metric.value) : 0;
        return (
          <div key={metric.label} style={{ display: "grid", gridTemplateColumns: "120px 1fr auto", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: 11, color: P.textSecondary }}>{metric.label}</span>
            <div style={{ height: 8, borderRadius: 999, background: `${P.bgSecondary}88`, overflow: "hidden" }}>
              <div style={{ width: `${safeValue}%`, height: "100%", background: hasValue ? metric.color || P.accentTeal : `${P.textMuted}66` }} />
            </div>
            <span style={{ fontSize: 11, fontWeight: 700 }}>{hasValue ? Math.round(safeValue) : "not measured"}</span>
          </div>
        );
      })}
    </div>
  );
}

