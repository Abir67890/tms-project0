import MetricRow from "../common/MetricRow";
import EvidenceBadge from "../common/EvidenceBadge";
import SeverityBadge from "../common/SeverityBadge";

export default function ExecutiveSummaryPanel({ P, summary, screening, fatigue, psychosocial }) {
  const riskAvailable = summary?.global_risk_score != null;
  const fatigueAvailable = fatigue?.available && fatigue?.fatigue_drift_score != null;
  const psychosocialAvailable = psychosocial?.available && psychosocial?.overlay_score != null;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 14 }}>
      <div style={{ padding: 14, borderRadius: 14, background: `${P.accentCyan}12`, border: `1px solid ${P.accentCyan}44` }}>
        <div style={{ fontSize: 16, fontWeight: 900 }}>Executive cockpit</div>
        <div style={{ marginTop: 8, fontSize: 12, color: P.textSecondary, lineHeight: 1.7 }}>
          Niveau global: {summary?.risk_band || summary?.risk || "non mesuré"}. Zones prioritaires: {(screening?.global_priority_zones || []).join(", ") || "à confirmer par mesure"}.
        </div>
      </div>
      <div style={{ display: "grid", gap: 8 }}>
        {riskAvailable ? <SeverityBadge P={P} score={summary?.global_risk_score} label={`${Math.round(summary?.global_risk_score)}/100`} /> : <EvidenceBadge P={P} status="unavailable" label="Risque global non mesuré" />}
        <MetricRow P={P} label="Fatigue drift" value={fatigueAvailable ? Math.round(fatigue?.fatigue_drift_score) : "non mesuré"} />
        <MetricRow P={P} label="Psychosocial overlay" value={psychosocialAvailable ? Math.round(psychosocial?.overlay_score) : "non mesuré"} />
      </div>
    </div>
  );
}
