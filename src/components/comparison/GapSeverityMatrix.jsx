import EvidenceBadge from "../common/EvidenceBadge";
import SeverityBadge from "../common/SeverityBadge";

function metricValue(value, suffix = "") {
  if (value === null || value === undefined || value === "") return "derived";
  return `${Math.round(Number(value))}${suffix}`;
}

export default function GapSeverityMatrix({ P, gapAnalysis }) {
  if (!gapAnalysis) return null;

  const metrics = [
    {
      label: "Deviation globale",
      value: gapAnalysis?.deviation_score,
      helper: "100 - score de conformite ponderee",
      status: gapAnalysis?.deviation_score === null || gapAnalysis?.deviation_score === undefined ? "derived" : "derived",
    },
    {
      label: "Conformite",
      value: gapAnalysis?.conformity_score,
      helper: "Ponderee par cycle, cadence, pauses, posture, reach, effort et sequence",
      status: gapAnalysis?.conformity_score === null || gapAnalysis?.conformity_score === undefined ? "derived" : "derived",
      renderAsConformity: true,
    },
    {
      label: "Comparabilite",
      value: gapAnalysis?.comparability_ratio ?? gapAnalysis?.confidence?.comparability_ratio,
      helper: "Part des dimensions reellement comparables",
      status: typeof (gapAnalysis?.comparability_ratio ?? gapAnalysis?.confidence?.comparability_ratio) === "number" ? "derived" : "derived",
      suffix: "%",
    },
    {
      label: "Confiance comparaison",
      value: gapAnalysis?.comparison_confidence_index ?? gapAnalysis?.confidence?.comparison_confidence_index,
      helper: gapAnalysis?.comparison_confidence || gapAnalysis?.confidence?.comparison_confidence || "active derived evidence",
      status: typeof (gapAnalysis?.comparison_confidence_index ?? gapAnalysis?.confidence?.comparison_confidence_index) === "number" ? "estimated" : "derived",
    },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
      {metrics.map((item) => (
        <div key={item.label} style={{ padding: 12, borderRadius: 12, background: `${P.bgSecondary}66`, border: `1px solid ${P.borderGlow}` }}>
          <div style={{ fontSize: 11, color: P.textSecondary }}>{item.label}</div>
          <div style={{ marginTop: 8 }}>
            {item.value === null || item.value === undefined ? (
              <EvidenceBadge P={P} status={item.status} label="derived" />
            ) : item.renderAsConformity ? (
              <SeverityBadge P={P} score={100 - Number(item.value)} label={`${metricValue(item.value)}/100`} />
            ) : (
              <SeverityBadge P={P} score={item.value} label={metricValue(item.value, item.suffix || "")} />
            )}
          </div>
          <div style={{ marginTop: 8, fontSize: 10, color: P.textMuted, lineHeight: 1.45 }}>{item.helper}</div>
        </div>
      ))}
    </div>
  );
}


