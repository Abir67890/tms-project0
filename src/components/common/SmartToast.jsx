export default function SmartToast({ P, title, message, tone }) {
  const color = tone || P.accentCyan;
  return (
    <div style={{ padding: 12, borderRadius: 12, background: `${color}12`, border: `1px solid ${color}55` }}>
      <div style={{ fontSize: 11, fontWeight: 800, color }}>{title}</div>
      <div style={{ fontSize: 11, color: P.textSecondary, marginTop: 4 }}>{message}</div>
    </div>
  );
}
