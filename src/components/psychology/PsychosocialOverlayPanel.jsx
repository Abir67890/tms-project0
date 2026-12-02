import ConfidenceRadar from "../charts/ConfidenceRadar";
import EvidenceBadge from "../common/EvidenceBadge";

export default function PsychosocialOverlayPanel({ P, overlay }) {
  if (!overlay) return null;
  const metrics = Object.entries(overlay.psychosocial_factors || {}).filter(([, value]) => value != null).map(([label, value]) => ({
    label: label.replace(/_/g, " "),
    value,
    color: P.accentPurple,
  }));
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <EvidenceBadge P={P} status={overlay?.available ? "documented" : "derived"} label={overlay?.available ? "Psychosocial documente" : "Aucun input terrain"} />
      </div>
      <div style={{ fontSize: 12, color: P.textSecondary, lineHeight: 1.7 }}>{overlay.work_psychology_explanation || overlay?.reason || "Active derived evidence"}</div>
      <ConfidenceRadar P={P} metrics={metrics} />
    </div>
  );
}


