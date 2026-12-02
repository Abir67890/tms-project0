"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";
import FatigueTrendChart from "../../components/charts/FatigueTrendChart";
import RiskGauge from "../../components/charts/RiskGauge";
import CardShell from "../../components/common/CardShell";
import EvidenceBadge from "../../components/common/EvidenceBadge";
import MetricRow from "../../components/common/MetricRow";

export default function FatigueDriftModule({ P, fatigueDrift }) {
  
const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const available = Boolean(fatigueDrift?.available) && fatigueDrift?.fatigue_drift_score != null;
  const detections = fatigueDrift?.detections || {};
  const metricValue = (value) => (value != null ? value : "not measured");

  return (
    <CardShell
      P={P}
      title="Fatigue Drift Engine"
      subtitle="Beginning, middle, end, and first-hour vs last-hour degradation"
      accent={P.accentYellow}
      right={<EvidenceBadge P={P} status={available ? "measured" : "unavailable"} label={available ? "Timeline observee" : "No measured timeline"} />}
    >
      <div style={{ display: "grid", gridTemplateColumns: "160px 1fr", gap: 14 }}>
        <RiskGauge P={P} score={available ? fatigueDrift?.fatigue_drift_score : null} label="Drift score" subtitle={available ? fatigueDrift?.severity || "measured" : fatigueDrift?.reason || "No measured fatigue drift extracted from the uploaded video yet."} />
        <div style={{ display: "grid", gap: 12 }}>
          <FatigueTrendChart P={P} points={available ? fatigueDrift?.timeline || [] : []} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <MetricRow P={P} label="Posture degradation" value={metricValue(available ? detections.posture_degradation : null)} />
            <MetricRow P={P} label="Reduced precision" value={metricValue(available ? detections.reduced_precision : null)} />
            <MetricRow P={P} label="Pace acceleration" value={metricValue(available ? detections.pace_acceleration : null)} />
            <MetricRow P={P} label="Rotation trigger" value={available ? fatigueDrift?.rotation_trigger || "not measured" : "not measured"} />
          </div>
        </div>
      </div>
    </CardShell>
  );
}



