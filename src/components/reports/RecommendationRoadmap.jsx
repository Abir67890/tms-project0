export default function RecommendationRoadmap({ P, roadmap }) {
  const actions = roadmap?.actions || [];
  return (
    <div style={{ display: "grid", gap: 8 }}>
      {actions.map((action, index) => (
        <div key={`${index}-${action}`} style={{ padding: 10, borderRadius: 12, background: `${P.bgSecondary}66`, border: `1px solid ${P.borderGlow}` }}>
          <div style={{ fontSize: 10, color: P.textMuted }}>Priority {index + 1}</div>
          <div style={{ marginTop: 4, fontSize: 12, color: P.textPrimary }}>{action}</div>
        </div>
      ))}
    </div>
  );
}
