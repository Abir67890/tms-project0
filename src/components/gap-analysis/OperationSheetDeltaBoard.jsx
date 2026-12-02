import EvidenceBadge from "../common/EvidenceBadge";

function CauseCard({ P, cause }) {
  return (
    <div style={{ padding: 10, borderRadius: 12, background: `${P.bgSecondary}66`, border: `1px solid ${P.borderGlow}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "flex-start" }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: P.textPrimary }}>{cause?.title || "Cause probable"}</div>
        <EvidenceBadge P={P} status={typeof cause?.confidence === "number" && cause.confidence > 0 ? "derived" : "derived"} label={typeof cause?.confidence === "number" ? `${Math.round(cause.confidence)}/100` : "derived"} />
      </div>
      <div style={{ marginTop: 6, fontSize: 11, color: P.textSecondary, lineHeight: 1.55 }}>{cause?.corrective_hypothesis || "Hypothese corrective non documentee."}</div>
      {(cause?.linked_gaps || []).length ? <div style={{ marginTop: 6, fontSize: 10, color: P.textMuted }}>Ecarts relies: {cause.linked_gaps.join(", ")}</div> : null}
      {(cause?.linked_segments || []).length ? <div style={{ marginTop: 4, fontSize: 10, color: P.textMuted }}>Segments relies: {cause.linked_segments.join(", ")}</div> : null}
    </div>
  );
}

export default function OperationSheetDeltaBoard({ P, gapAnalysis }) {
  if (!gapAnalysis) return null;

  const probableCauses = gapAnalysis?.probable_causes || [];
  const missingPrescribed = gapAnalysis?.missing_prescribed_fields || [];
  const missingObserved = gapAnalysis?.missing_observed_fields || [];
  const solutions = gapAnalysis?.recommended_solutions || gapAnalysis?.corrective_redesign_proposal || [];

  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div style={{ padding: 12, borderRadius: 12, background: `${P.bgSecondary}55`, border: `1px solid ${P.borderGlow}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: P.textPrimary }}>Causes probables et actions</div>
          <EvidenceBadge P={P} status={gapAnalysis?.comparison_status || "derived"} />
        </div>
        <div style={{ marginTop: 6, fontSize: 10, color: P.textMuted, lineHeight: 1.55 }}>
          Les causes ne sont generees qu'a partir des ecarts mesurables ou narratifs relies au reel observe.
        </div>
      </div>

      {probableCauses.map((cause) => (
        <CauseCard key={cause.id || cause.title} P={P} cause={cause} />
      ))}

      {!probableCauses.length ? (
        <div style={{ padding: 10, borderRadius: 12, background: `${P.bgSecondary}66`, border: `1px solid ${P.borderGlow}`, fontSize: 11, color: P.textMuted }}>
          Aucune cause exploitable pour l'instant: la comparaison manque de champs prescrits, observes, ou de comparabilite suffisante.
        </div>
      ) : null}

      <div style={{ padding: 12, borderRadius: 12, background: `${P.bgSecondary}66`, border: `1px solid ${P.borderGlow}`, display: "grid", gap: 8 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: P.textPrimary }}>Champs manquants</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <EvidenceBadge P={P} status={missingPrescribed.length ? "derived" : "documented"} label={`Prescrit ${missingPrescribed.length || 0}`} />
          <EvidenceBadge P={P} status={missingObserved.length ? "derived" : "measured"} label={`Observe ${missingObserved.length || 0}`} />
        </div>
        <div style={{ fontSize: 10, color: P.textMuted, lineHeight: 1.55 }}>
          {missingPrescribed.length ? `Fiche non documentee pour: ${missingPrescribed.join(", ")}.` : "Tous les champs prescrits necessaires sont documentes."}
        </div>
        <div style={{ fontSize: 10, color: P.textMuted, lineHeight: 1.55 }}>
          {missingObserved.length ? `Observation video insuffisante pour: ${missingObserved.join(", ")}.` : "Les champs observes relies au prescrit sont disponibles."}
        </div>
      </div>

      <div style={{ padding: 12, borderRadius: 12, background: `${P.bgSecondary}66`, border: `1px solid ${P.borderGlow}`, display: "grid", gap: 6 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: P.textPrimary }}>Actions correctives suggerees</div>
        {solutions.length ? (
          solutions.map((item) => (
            <div key={item} style={{ fontSize: 11, color: P.textSecondary, lineHeight: 1.5 }}>
              {item}
            </div>
          ))
        ) : (
          <div style={{ fontSize: 11, color: P.textMuted }}>Aucune action robuste sans preuve suffisante.</div>
        )}
      </div>
    </div>
  );
}

