import MetricRow from "../common/MetricRow";
import EvidenceBadge from "../common/EvidenceBadge";
import SeverityBadge from "../common/SeverityBadge";

function hasValue(value) {
  const numeric = Number(value);
  return value !== null && value !== undefined && value !== "" && (Number.isFinite(numeric) || typeof value === "string");
}

function formatOutOf100(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? `${Math.round(numeric)}/100` : "not measured";
}

function formatPercent(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? `${Math.round(numeric)}%` : "not measured";
}

function formatPerMinute(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? `${Math.round(numeric * 10) / 10}/min` : "not measured";
}

function formatDuration(label, seconds) {
  if (label) return label;
  const numeric = Number(seconds);
  return Number.isFinite(numeric) ? `${Math.round(numeric)} sec` : "not measured";
}

function hasSegmentEvidence(data) {
  return Boolean(
    data &&
      (
        hasValue(data.segment_score) ||
        hasValue(data.exposure_index) ||
        hasValue(data.confidence_index) ||
        hasValue(data.repetition_frequency_per_min) ||
        data.probable_tms_disorder ||
        data.probable_disorder
      )
  );
}

export default function SegmentDiagnosticPanel({ P, data, segment }) {
  if (!data || !hasSegmentEvidence(data)) {
    return <div style={{ color: P.textSecondary, fontSize: 12 }}>Select a body segment to inspect the probable screening.</div>;
  }

  const riskRaw = Number(data.estimated_risk?.value);
  const riskValue = Number.isFinite(riskRaw) ? Math.round(riskRaw * 100) : null;
  const actionChips = (data.recommended_corrective_actions || data.recommended_actions || []).slice(0, 3);
  const evidenceStatus = hasValue(data.segment_score) ? "measured" : hasValue(data.exposure_index) ? "estimated" : "unavailable";

  return (
    <div
      style={{
        display: "grid",
        gap: 12,
        borderRadius: 24,
        overflow: "hidden",
        border: `1px solid ${P.borderGlow}`,
        background: `linear-gradient(180deg, ${P.bgCard}, ${P.bgCardHover})`,
        boxShadow: `${P.shadow}, ${P.panelShadow}`,
      }}
    >
      <div
        style={{
          position: "relative",
          minHeight: 180,
          padding: 18,
          background:
            "linear-gradient(180deg, rgba(8,14,18,0.82), rgba(9,14,20,0.54)), url('/reference-media/anatomy-immersive-reference.jpg') center/cover",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
          <div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.66)", letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 800 }}>
              Segment actif
            </div>
            <div style={{ marginTop: 10, fontSize: 26, fontWeight: 900, color: "#f8fbff", textTransform: "capitalize", fontFamily: "var(--premium-display)" }}>
              {data.label_fr || segment}
            </div>
            <div style={{ marginTop: 8, fontSize: 12, color: "rgba(255,255,255,0.74)", lineHeight: 1.65 }}>
              {data.probable_tms_disorder || data.probable_disorder || "Dépistage probable non consolidé"}
            </div>
          </div>
          <div style={{ display: "grid", gap: 8, justifyItems: "end" }}>
            {hasValue(data.segment_score) ? <SeverityBadge P={P} score={data.segment_score} /> : <EvidenceBadge P={P} status="unavailable" label="Score not measured" />}
            <EvidenceBadge P={P} status={evidenceStatus} />
          </div>
        </div>

        <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
          <div style={{ padding: "12px 14px", borderRadius: 18, background: "rgba(10,16,20,0.54)", border: "1px solid rgba(255,255,255,0.10)" }}>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.56)", textTransform: "uppercase", letterSpacing: "0.12em", fontWeight: 800 }}>Score</div>
            <div style={{ marginTop: 8, fontSize: 24, fontWeight: 900, color: "#83e7ff" }}>{formatOutOf100(data.segment_score)}</div>
          </div>
          <div style={{ padding: "12px 14px", borderRadius: 18, background: "rgba(10,16,20,0.54)", border: "1px solid rgba(255,255,255,0.10)" }}>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.56)", textTransform: "uppercase", letterSpacing: "0.12em", fontWeight: 800 }}>Risque estimé</div>
            <div style={{ marginTop: 8, fontSize: 24, fontWeight: 900, color: "#ffb06b" }}>{riskValue == null ? "not measured" : `${riskValue}%`}</div>
          </div>
          <div style={{ padding: "12px 14px", borderRadius: 18, background: "rgba(10,16,20,0.54)", border: "1px solid rgba(255,255,255,0.10)" }}>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.56)", textTransform: "uppercase", letterSpacing: "0.12em", fontWeight: 800 }}>Confiance</div>
            <div style={{ marginTop: 8, fontSize: 24, fontWeight: 900, color: "#59d5c6" }}>{formatOutOf100(data.confidence_index)}</div>
          </div>
        </div>
      </div>

      <div style={{ padding: 16, display: "grid", gap: 10 }}>
        <MetricRow P={P} label="Fréquence de répétition" value={formatPerMinute(data.repetition_frequency_per_min)} helper={data.urgency_level} />
        <MetricRow P={P} label="Déviation posturale" value={formatOutOf100(data.posture_deviation)} />
        <MetricRow P={P} label="Force apparente" value={formatOutOf100(data.force_contribution)} />
        <MetricRow P={P} label="Exposition" value={formatDuration(data.exposure_duration_label, data.exposure_duration_sec)} />
        <MetricRow P={P} label="Confiance du lien biomécanique" value={formatPercent(data.confidence_index)} helper={data.screening_notice} />

        <div style={{ fontSize: 11, color: P.textSecondary, lineHeight: 1.7 }}>
          {data.task_related_explanation || "Preuve segmentaire partielle : lecture prudente, à confirmer par davantage de couverture vidéo ou de données terrain."}
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {(data.likely_biomechanical_causes || []).length ? (data.likely_biomechanical_causes || []).map((item) => (
            <span key={item} style={{ padding: "5px 9px", borderRadius: 999, background: `${P.accentOrange}12`, border: `1px solid ${P.accentOrange}36`, fontSize: 10, color: P.accentOrange }}>
              {item}
            </span>
          )) : <EvidenceBadge P={P} status="unavailable" label="Causes non consolidées" />}
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {actionChips.length ? actionChips.map((item) => (
            <span key={item} style={{ padding: "5px 9px", borderRadius: 999, background: `${P.accentCyan}12`, border: `1px solid ${P.accentCyan}34`, fontSize: 10, color: P.accentCyan }}>
              {item}
            </span>
          )) : <EvidenceBadge P={P} status="unavailable" label="Actions en attente de preuve" />}
        </div>
      </div>
    </div>
  );
}

