"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";
import ConfidenceRadar from "../../components/charts/ConfidenceRadar";
import CardShell from "../../components/common/CardShell";
import EvidenceBadge from "../../components/common/EvidenceBadge";
import SmartToast from "../../components/common/SmartToast";
import ReferenceCarousel from "../../components/common/ReferenceCarousel";
import PsychosocialOverlayPanel from "../../components/psychology/PsychosocialOverlayPanel";

export default function PsychosocialOverlayModule({
  P,
  overlay,
  analysis,
  evidenceItems = [],
}) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const available = Boolean(overlay?.available) && overlay?.overlay_score != null;
  const confidenceMetrics = [
    { label: "Overlay", value: available ? overlay?.overlay_score : null, color: P.accentPurple },
    { label: "Confidence", value: overlay?.confidence?.confidence_index ?? null, color: P.accentTeal },
    { label: "Biomech", value: overlay?.biomechanical_risk ?? null, color: P.accentOrange },
    { label: "Fatigue", value: overlay?.fatigue_drift ?? null, color: P.accentYellow },
  ].filter((item) => item.value != null);

  return (
    <CardShell
      P={P}
      title="Psychosocial Overlay Engine"
      subtitle="Work psychology fusion with biomechanical and fatigue signals"
      accent={P.accentPurple}
      right={<EvidenceBadge P={P} status={available ? "documented" : "unavailable"} label={available ? "Inputs documentes" : "No measured psychosocial evidence"} />}
    >
      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: 14 }}>
        <div style={{ display: "grid", gap: 12 }}>
          <PsychosocialOverlayPanel P={P} overlay={overlay} />
          <SmartToast P={P} title="Amplifiers" message={available ? (overlay?.amplifiers || []).join(" ") : overlay?.reason || "No measured psychosocial signal available yet."} tone={P.accentPurple} />
        </div>
        <ConfidenceRadar P={P} metrics={confidenceMetrics} />
      </div>
      <div style={{ marginTop: 16 }}>
        <ReferenceCarousel items={evidenceItems} title="Linked measured visuals" />
      </div>
    </CardShell>
  );
}



