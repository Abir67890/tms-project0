import { severityMeta } from "../../utils/riskHelpers";

export default function SeverityBadge({ P, score, label }) {
  const meta = severityMeta(P, score);
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "5px 9px",
        borderRadius: 999,
        background: meta.background,
        border: `1px solid ${meta.color}`,
        color: meta.color,
        fontSize: 10,
        fontWeight: 800,
      }}
    >
      {label || meta.severity}
    </span>
  );
}
