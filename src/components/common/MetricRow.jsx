export default function MetricRow({ P, label, value, helper, color }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 10, alignItems: "center", padding: "6px 0", borderBottom: `1px solid ${P.borderGlow}33` }}>
      <div>
        <div style={{ fontSize: 11, color: P.textSecondary }}>{label}</div>
        {helper ? <div style={{ fontSize: 10, color: P.textMuted, marginTop: 2 }}>{helper}</div> : null}
      </div>
      <div style={{ fontWeight: 800, color: color || P.textPrimary }}>{value}</div>
    </div>
  );
}
