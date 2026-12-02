import CardShell from "../common/CardShell";
import EvidenceBadge from "../common/EvidenceBadge";

const INPUT_STYLE = (P) => ({
  width: "100%",
  padding: "10px 12px",
  borderRadius: 12,
  border: `1px solid ${P.borderGlow}`,
  background: `${P.bgSecondary}88`,
  color: P.textPrimary,
  outline: "none",
});

function FieldLabel({ P, children }) {
  return (
    <div style={{ fontSize: 11, fontWeight: 800, color: P.textSecondary, marginBottom: 6, letterSpacing: 0.4 }}>
      {children}
    </div>
  );
}

export default function OperationSheetEditor({ P, draft, onDraftChange, onApply, onReset, lastAppliedAt, status, isSaving }) {
  const updateField = (key, value) => onDraftChange((current) => ({ ...current, [key]: value }));

  return (
    <CardShell
      P={P}
      title="Fiche d'operation theorique"
      subtitle="Zone de saisie pour le travail prescrit, la cadence, les segments attendus et les contraintes du poste avant comparaison avec la video reelle"
      accent={P.accentOrange}
      right={
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={onReset}
            disabled={isSaving}
            style={{
              padding: "8px 10px",
              borderRadius: 10,
              border: `1px solid ${P.borderGlow}`,
              background: `${P.bgSecondary}66`,
              color: isSaving ? P.textMuted : P.textSecondary,
              cursor: isSaving ? "not-allowed" : "pointer",
              fontWeight: 700,
              opacity: isSaving ? 0.65 : 1,
            }}
          >
            Reinitialiser
          </button>
          <button
            type="button"
            onClick={onApply}
            disabled={isSaving}
            style={{
              padding: "8px 10px",
              borderRadius: 10,
              border: `1px solid ${P.borderGlow}`,
              background: `${P.accentOrange}16`,
              color: isSaving ? P.textMuted : P.accentOrange,
              cursor: isSaving ? "not-allowed" : "pointer",
              fontWeight: 800,
              opacity: isSaving ? 0.65 : 1,
            }}
          >
            {isSaving ? "Application..." : "Appliquer a l'analyse"}
          </button>
        </div>
      }
    >
      <div style={{ display: "grid", gap: 12 }}>
        <div
          style={{
            padding: 10,
            borderRadius: 12,
            border: `1px solid ${P.borderGlow}`,
            background: `${P.bgSecondary}55`,
            fontSize: 11,
            color: P.textSecondary,
            lineHeight: 1.55,
          }}
        >
          Cette fiche alimente le Gap Analysis Engine, le comparateur prescrit/reel, les causes probables, la synthese Power BI et le rapport scientifique detaille.
          <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <EvidenceBadge P={P} status={status?.status || "draft"} />
            {status?.version ? <EvidenceBadge P={P} status="documented" label={`Version ${status.version}`} /> : null}
            <span style={{ color: P.textMuted }}>Derniere application: {lastAppliedAt || "pas encore appliquee"}</span>
          </div>
          {status?.reason ? <div style={{ marginTop: 6, color: P.textMuted }}>{status.reason}</div> : null}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.05fr 0.95fr", gap: 12 }}>
          <div style={{ display: "grid", gap: 10 }}>
            <div>
              <FieldLabel P={P}>Tache / operation</FieldLabel>
              <input value={draft.task_name || ""} onChange={(event) => updateField("task_name", event.target.value)} style={INPUT_STYLE(P)} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div>
                <FieldLabel P={P}>Poste / station</FieldLabel>
                <input value={draft.station || ""} onChange={(event) => updateField("station", event.target.value)} style={INPUT_STYLE(P)} />
              </div>
              <div>
                <FieldLabel P={P}>Reference fiche</FieldLabel>
                <input value={draft.sheet_reference || ""} onChange={(event) => updateField("sheet_reference", event.target.value)} style={INPUT_STYLE(P)} placeholder="Ex: SOP-ASM-014" />
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
              <div>
                <FieldLabel P={P}>Temps de cycle (sec)</FieldLabel>
                <input value={draft.cycle_time_sec ?? ""} onChange={(event) => updateField("cycle_time_sec", event.target.value)} style={INPUT_STYLE(P)} inputMode="decimal" />
              </div>
              <div>
                <FieldLabel P={P}>Cadence / min</FieldLabel>
                <input value={draft.cadence_per_min ?? ""} onChange={(event) => updateField("cadence_per_min", event.target.value)} style={INPUT_STYLE(P)} inputMode="decimal" />
              </div>
              <div>
                <FieldLabel P={P}>Micro-pauses / h</FieldLabel>
                <input value={draft.micro_pauses_per_hour ?? ""} onChange={(event) => updateField("micro_pauses_per_hour", event.target.value)} style={INPUT_STYLE(P)} inputMode="decimal" />
              </div>
            </div>
            <div>
              <FieldLabel P={P}>Posture prescrite</FieldLabel>
              <textarea
                rows={3}
                value={draft.prescribed_posture || ""}
                onChange={(event) => updateField("prescribed_posture", event.target.value)}
                style={{ ...INPUT_STYLE(P), resize: "vertical" }}
              />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div>
                <FieldLabel P={P}>Enveloppe d'atteinte</FieldLabel>
                <input value={draft.reach_envelope || ""} onChange={(event) => updateField("reach_envelope", event.target.value)} style={INPUT_STYLE(P)} />
              </div>
              <div>
                <FieldLabel P={P}>Pattern d'effort</FieldLabel>
                <input value={draft.force_pattern || ""} onChange={(event) => updateField("force_pattern", event.target.value)} style={INPUT_STYLE(P)} />
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gap: 10 }}>
            <div>
              <FieldLabel P={P}>Sequence gestuelle theorique</FieldLabel>
              <textarea
                rows={3}
                value={draft.gesture_sequence_text || ""}
                onChange={(event) => updateField("gesture_sequence_text", event.target.value)}
                style={{ ...INPUT_STYLE(P), resize: "vertical" }}
                placeholder="Saisir, positionner, assembler, controler, deposer"
              />
            </div>
            <div>
              <FieldLabel P={P}>Outils / aides</FieldLabel>
              <textarea
                rows={3}
                value={draft.tools_text || ""}
                onChange={(event) => updateField("tools_text", event.target.value)}
                style={{ ...INPUT_STYLE(P), resize: "vertical" }}
                placeholder="Tournevis electrique, gabarit, bac incline"
              />
            </div>
            <div>
              <FieldLabel P={P}>Segments attendus / zones de vigilance</FieldLabel>
              <textarea
                rows={2}
                value={draft.expected_segments_text || ""}
                onChange={(event) => updateField("expected_segments_text", event.target.value)}
                style={{ ...INPUT_STYLE(P), resize: "vertical" }}
                placeholder="wrists, shoulders, trunk"
              />
            </div>
            <div>
              <FieldLabel P={P}>Contraintes qualite</FieldLabel>
              <textarea
                rows={2}
                value={draft.quality_constraints || ""}
                onChange={(event) => updateField("quality_constraints", event.target.value)}
                style={{ ...INPUT_STYLE(P), resize: "vertical" }}
                placeholder="Tolerance fine, controle visuel, cadence cible"
              />
            </div>
            <div>
              <FieldLabel P={P}>Conditions environnementales</FieldLabel>
              <textarea
                rows={2}
                value={draft.environmental_conditions || ""}
                onChange={(event) => updateField("environmental_conditions", event.target.value)}
                style={{ ...INPUT_STYLE(P), resize: "vertical" }}
                placeholder="Eclairage, hauteur plan, bruit, flux matiere"
              />
            </div>
          </div>
        </div>
      </div>
    </CardShell>
  );
}
