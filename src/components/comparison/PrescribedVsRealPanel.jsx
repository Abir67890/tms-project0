import EvidenceBadge from "../common/EvidenceBadge";
import MetricRow from "../common/MetricRow";
import SeverityBadge from "../common/SeverityBadge";

function formatValue(value) {
  if (value === null || value === undefined || value === "") return "derived";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "derived";
  if (typeof value === "number") return Number.isFinite(value) ? value.toFixed(value % 1 === 0 ? 0 : 2) : "derived";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function formatDelta(row) {
  if (!row || row.status !== "comparable") return "derived";
  if (row.delta_value === null || row.delta_value === undefined) return "derived";
  if (typeof row.delta_value === "number") {
    const rounded = row.delta_value.toFixed(row.delta_value % 1 === 0 ? 0 : 2);
    const suffix = row.unit && row.unit !== "qualitatif" ? ` ${row.unit}` : "";
    return `${rounded}${suffix}`;
  }
  return formatValue(row.delta_value);
}

function FieldColumn({ P, title, items }) {
  return (
    <div style={{ padding: 12, borderRadius: 12, background: `${P.bgSecondary}66`, border: `1px solid ${P.borderGlow}` }}>
      <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 8 }}>{title}</div>
      {items.map((item) => (
        <MetricRow key={item.label} P={P} label={item.label} value={formatValue(item.value)} helper={item.helper} color={item.color} />
      ))}
    </div>
  );
}

export default function PrescribedVsRealPanel({ P, comparison }) {
  if (!comparison) return null;

  const rows = comparison?.gap_rows || comparison?.gap_table || [];
  const confidence = comparison?.confidence || {};

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <EvidenceBadge P={P} status={comparison?.comparison_status || "derived"} label={`Statut ${comparison?.comparison_status || "derived"}`} />
        <EvidenceBadge P={P} status={comparison?.proof_state || "derived"} label={`Preuve ${comparison?.proof_state || "derived"}`} />
        <EvidenceBadge
          P={P}
          status={(comparison?.operation_sheet_source || {}).status || "derived"}
          label={`Fiche ${((comparison?.operation_sheet_source || {}).status || "derived").replace(/-/g, " ")}`}
        />
        {comparison?.conformity_score !== null && comparison?.conformity_score !== undefined ? (
          <SeverityBadge P={P} score={100 - Number(comparison.conformity_score)} label={`Conformite ${Math.round(Number(comparison.conformity_score))}/100`} />
        ) : null}
        <div style={{ fontSize: 11, color: P.textSecondary }}>
          Confiance: <strong style={{ color: P.textPrimary }}>{confidence?.comparison_confidence || comparison?.comparison_confidence || "derived"}</strong>
          {typeof (confidence?.comparison_confidence_index ?? comparison?.comparison_confidence_index) === "number"
            ? ` (${Math.round(confidence?.comparison_confidence_index ?? comparison?.comparison_confidence_index)}/100)`
            : ""}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <FieldColumn
          P={P}
          title="Travail prescrit"
          items={[
            { label: "Temps de cycle", value: comparison?.expected?.cycle_time_sec, helper: "Champ fiche operatoire" },
            { label: "Cadence / min", value: comparison?.expected?.cadence_per_min, helper: "Champ fiche operatoire" },
            { label: "Micro-pauses / h", value: comparison?.expected?.micro_pauses_per_hour, helper: "Champ fiche operatoire" },
            { label: "Posture prescrite", value: comparison?.expected?.prescribed_posture || comparison?.expected?.posture },
            { label: "Reach envelope", value: comparison?.expected?.reach_envelope },
            { label: "Pattern d'effort", value: comparison?.expected?.force_pattern },
            { label: "Sequence theorique", value: comparison?.expected?.gesture_sequence },
            { label: "Segments attendus", value: comparison?.expected?.expected_segments },
          ]}
        />

        <FieldColumn
          P={P}
          title="Travail reel observe"
          items={[
            { label: "Temps de cycle", value: comparison?.observed?.cycle_time_sec, helper: `Source ${comparison?.observed?.field_states?.cycle_time_sec?.source || "pipeline video"}` },
            { label: "Cadence / min", value: comparison?.observed?.cadence_per_min, helper: `Source ${comparison?.observed?.field_states?.cadence_per_min?.source || "pipeline video"}` },
            { label: "Micro-pauses / h", value: comparison?.observed?.micro_pauses_per_hour, helper: `Source ${comparison?.observed?.field_states?.micro_pauses_per_hour?.source || "pipeline video"}` },
            { label: "Posture observee", value: comparison?.observed?.observed_posture },
            { label: "Reach observe", value: comparison?.observed?.reach_envelope },
            { label: "Effort probable", value: comparison?.observed?.force_pattern },
            { label: "Sequence observee", value: comparison?.observed?.gesture_sequence },
            { label: "Hotspots segmentaires", value: comparison?.observed?.hotspots },
          ]}
        />
      </div>

      <div style={{ padding: 12, borderRadius: 12, background: `${P.bgSecondary}55`, border: `1px solid ${P.borderGlow}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 800 }}>Deltas quantifies</div>
            <div style={{ fontSize: 10, color: P.textMuted }}>Chaque ligne reste en derived si le prescrit ou l'observe sont absents.</div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <EvidenceBadge P={P} status={comparison?.deviation_severity ? "estimated" : "derived"} label={`Deviation ${comparison?.deviation_severity || "derived"}`} />
            {comparison?.criticality_band ? <EvidenceBadge P={P} status="derived" label={`Bande ${comparison.criticality_band}`} /> : null}
          </div>
        </div>

        <div style={{ display: "grid", gap: 8 }}>
          {rows.map((row) => (
            <div
              key={row.gap_key}
              style={{
                display: "grid",
                gridTemplateColumns: "1.4fr 0.9fr 0.9fr 0.8fr 0.8fr auto",
                gap: 10,
                alignItems: "center",
                padding: "10px 0",
                borderBottom: `1px solid ${P.borderGlow}22`,
              }}
            >
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: P.textPrimary }}>{row.label}</div>
                <div style={{ fontSize: 10, color: P.textMuted }}>{row.reason || row.unit || "comparaison exploitable"}</div>
              </div>
              <div style={{ fontSize: 11, color: P.textSecondary }}>{formatValue(row.expected)}</div>
              <div style={{ fontSize: 11, color: P.textSecondary }}>{formatValue(row.observed)}</div>
              <div style={{ fontSize: 11, color: P.textPrimary, fontWeight: 700 }}>{formatDelta(row)}</div>
              <div>{row.severity_score !== null && row.severity_score !== undefined ? <SeverityBadge P={P} score={row.severity_score} label={row.severity || "derived"} /> : <EvidenceBadge P={P} status="derived" />}</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
                <EvidenceBadge P={P} status={row.status || "derived"} />
                <EvidenceBadge P={P} status={row.proof_state || "derived"} />
              </div>
            </div>
          ))}
          {rows.length === 0 ? <div style={{ fontSize: 11, color: P.textMuted }}>Aucune comparaison exploitable pour l'instant.</div> : null}
        </div>
      </div>
    </div>
  );
}

