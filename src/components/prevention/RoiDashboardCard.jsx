import MetricRow from "../common/MetricRow";
import EvidenceBadge from "../common/EvidenceBadge";

export default function RoiDashboardCard({ P, roi }) {
  if (!roi) return null;

  const available = Boolean(roi?.available) && roi?.prevention_roi != null;

  return (
    <div style={{ display: "grid", gap: 8 }}>
      <EvidenceBadge
        P={P}
        status={available ? "documented" : "unavailable"}
        label={available ? "ROI documente" : "ROI non mesuré"}
      />
      <MetricRow
        P={P}
        label="Cost of inaction"
        value={available ? roi.cost_of_inaction ?? "not measured" : "not measured"}
      />
      <MetricRow
        P={P}
        label="Prevention ROI"
        value={available ? `${roi.prevention_roi}%` : "not measured"}
      />
      <MetricRow
        P={P}
        label="ROP value"
        value={available ? roi.rop_value ?? "not measured" : "not measured"}
      />
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {(available ? roi.fast_wins : []).map((item) => (
          <span
            key={item}
            style={{
              padding: "4px 8px",
              borderRadius: 999,
              background: `${P.accentGreen}14`,
              border: `1px solid ${P.accentGreen}44`,
              fontSize: 10,
              color: P.accentGreen,
            }}
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
