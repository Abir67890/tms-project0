"use client";

import React, { useMemo, useState } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8010";

export default function FieldValidationPanel({ result }) {
  const [form, setForm] = useState({
    posture_constraint_confirmed: true,
    repetition_confirmed: true,
    force_confirmed: false,
    environment_constraint_confirmed: true,
    pain_score_0_10: 4,
    fatigue_score_0_10: 5,
    cadence_pressure_0_10: 5,
    prescribed_gap_0_100: 45,
    rula: 5,
    reba: 6,
    ocra: 4,
    niosh: 1.2,
    operator_comment:
      "Fatigue ressentie pendant les phases répétitives et les prises éloignées.",
    field_observation:
      "Observation terrain : posture contrainte intermittente, gestes répétitifs et organisation du poste à vérifier.",
  });

  const [validation, setValidation] = useState(null);
  const [loading, setLoading] = useState(false); // ✅ loading state
  const [status, setStatus] = useState("Prêt");

  // ✅ Guard against result being undefined
  const aiScore = useMemo(() => {
    if (!result) return 0;
    return (
      result?.summary?.best_global_tms_score ??
      result?.ergonomics?.[0]?.metrics?.global_tms_score ??
      0
    );
  }, [result]);

  function update(key, value) {
    setForm((old) => ({ ...old, [key]: value }));
  }

  async function validateFieldDecision() {
    if (loading) return; // ✅ prevent double-submit
    try {
      setLoading(true);
      setStatus("Validation terrain en cours...");

      const payload = {
        ai: {
          global_tms_score: aiScore,
          summary: result?.summary || {},
          ergonomics: result?.ergonomics || [],
        },
        observation: {
          posture_constraint_confirmed: Boolean(form.posture_constraint_confirmed),
          repetition_confirmed: Boolean(form.repetition_confirmed),
          force_confirmed: Boolean(form.force_confirmed),
          environment_constraint_confirmed: Boolean(form.environment_constraint_confirmed),
          field_observation: form.field_observation,
        },
        operator_feedback: {
          pain_score_0_10: Number(form.pain_score_0_10),
          fatigue_score_0_10: Number(form.fatigue_score_0_10),
          cadence_pressure_0_10: Number(form.cadence_pressure_0_10),
          operator_comment: form.operator_comment,
        },
        prescribed_vs_real: {
          gap_score_0_100: Number(form.prescribed_gap_0_100),
          comment:
            "Écart prescrit/réel évalué à partir de l'observation terrain et de la vidéo.",
        },
        scales: {
          rula: Number(form.rula),
          reba: Number(form.reba),
          ocra: Number(form.ocra),
          niosh: Number(form.niosh),
        },
      };

      const res = await fetch(
        `${API_BASE}/api/v1/vision-ai/field-validation`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(JSON.stringify(data));

      setValidation(data);
      setStatus("Diagnostic validé ✓");
    } catch (e) {
      setStatus(`Erreur : ${e?.message || String(e)}`);
    } finally {
      setLoading(false); // ✅ always reset
    }
  }

  return (
    <section style={styles.wrap}>
      <div style={styles.header}>
        <span style={styles.kicker}>Validation ergonomique terrain</span>
        <h2 style={styles.title}>
          Croiser IA, observation réelle, entretien opérateur et grilles ergonomiques
        </h2>
        <p style={styles.text}>
          Ce module transforme le résultat IA en diagnostic validé. Il compare
          le score TMS, les observations terrain, le ressenti opérateur, l'écart
          prescrit/réel et les grilles RULA, REBA, OCRA ou NIOSH selon la tâche.
        </p>
      </div>

      <div style={styles.grid}>
        {/* Card 1 */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>1. Observation terrain</h3>
          <Check label="Posture contrainte confirmée"      value={form.posture_constraint_confirmed}      onChange={(v) => update("posture_constraint_confirmed", v)} />
          <Check label="Répétitivité confirmée"            value={form.repetition_confirmed}              onChange={(v) => update("repetition_confirmed", v)} />
          <Check label="Force / effort confirmé"           value={form.force_confirmed}                   onChange={(v) => update("force_confirmed", v)} />
          <Check label="Contrainte environnementale confirmée" value={form.environment_constraint_confirmed} onChange={(v) => update("environment_constraint_confirmed", v)} />
          <label style={styles.label}>
            Observation terrain
            <textarea
              value={form.field_observation}
              onChange={(e) => update("field_observation", e.target.value)}
              style={styles.textarea}
            />
          </label>
        </div>

        {/* Card 2 */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>2. Entretien opérateur</h3>
          <NumberInput label="Douleur déclarée /10"  value={form.pain_score_0_10}       onChange={(v) => update("pain_score_0_10", v)} />
          <NumberInput label="Fatigue perçue /10"    value={form.fatigue_score_0_10}     onChange={(v) => update("fatigue_score_0_10", v)} />
          <NumberInput label="Pression cadence /10"  value={form.cadence_pressure_0_10}  onChange={(v) => update("cadence_pressure_0_10", v)} />
          <label style={styles.label}>
            Commentaire opérateur
            <textarea
              value={form.operator_comment}
              onChange={(e) => update("operator_comment", e.target.value)}
              style={styles.textarea}
            />
          </label>
        </div>

        {/* Card 3 */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>3. Prescrit / réel et grilles</h3>
          <NumberInput label="Écart prescrit/réel /100" value={form.prescribed_gap_0_100} onChange={(v) => update("prescribed_gap_0_100", v)} step={1} />
          <NumberInput label="RULA"     value={form.rula}  onChange={(v) => update("rula", v)} />
          <NumberInput label="REBA"     value={form.reba}  onChange={(v) => update("reba", v)} />
          <NumberInput label="OCRA"     value={form.ocra}  onChange={(v) => update("ocra", v)} />
          <NumberInput label="NIOSH LI" value={form.niosh} onChange={(v) => update("niosh", v)} step={0.1} />

          {/* ✅ Disabled + label during loading */}
          <button
            onClick={validateFieldDecision}
            disabled={loading}
            style={{ ...styles.button, opacity: loading ? 0.6 : 1 }}
          >
            {loading ? "Validation…" : "Valider diagnostic IA + terrain"}
          </button>

          <small style={styles.status}>{status}</small>
        </div>
      </div>

      {validation && (
        <div style={styles.result}>
          <h3>Décision ergonomique finale</h3>
          <div style={styles.resultGrid}>
            <Metric label="Score IA"             value={`${validation.ai_score}/100`} />
            <Metric label="Score validé terrain" value={`${validation.field_validated_score}/100`} />
            <Metric label="Niveau final"         value={validation.field_validated_level} />
            <Metric label="Confiance"            value={validation.decision?.confidence} />
          </div>
          <div style={styles.decision}>
            <strong>{validation.decision?.priority}</strong>
            <span>{validation.decision?.decision}</span>
            <span>{validation.decision?.note}</span>
          </div>
          {validation.convergence?.length > 0 && (
            <Block title="Convergences IA + terrain" items={validation.convergence} />
          )}
          {validation.divergence?.length > 0 && (
            <Block title="Divergences à vérifier" items={validation.divergence} warning />
          )}
        </div>
      )}
    </section>
  );
}

// ── Sub-components ──────────────────────────────────────────────

function Check({ label, value, onChange }) {
  return (
    <label style={styles.check}>
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

// ✅ Parses to number on change; accepts optional step prop
function NumberInput({ label, value, onChange, step = 1 }) {
  return (
    <label style={styles.label}>
      {label}
      <input
        type="number"
        value={value}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))} // ✅ always a number
        style={styles.input}
      />
    </label>
  );
}

function Metric({ label, value }) {
  return (
    <div style={styles.metric}>
      <span>{label}</span>
      <strong>{value ?? "—"}</strong>
    </div>
  );
}

function Block({ title, items, warning }) {
  return (
    <div style={warning ? styles.warningBlock : styles.block}>
      <strong>{title}</strong>
      <ul>
        {items.map((item, i) => <li key={i}>{item}</li>)}
      </ul>
    </div>
  );
}

// ── Styles ───────────────────────────────────────────────────────

const styles = {
  wrap: {
    marginTop: "26px",
    padding: "26px",
    borderRadius: "30px",
    background:
      "radial-gradient(circle at 10% 10%, rgba(34,197,94,0.14), transparent 32%), radial-gradient(circle at 90% 20%, rgba(14,165,233,0.12), transparent 32%), rgba(15,23,42,0.92)",
    border: "1px solid rgba(255,255,255,0.14)",
    color: "#eaf6ff",
  },
  header:  { maxWidth: "1050px", marginBottom: "20px" },
  kicker: {
    display: "inline-flex",
    padding: "8px 12px",
    borderRadius: "999px",
    background: "rgba(34,197,94,0.12)",
    border: "1px solid rgba(34,197,94,0.26)",
    color: "#bbf7d0",
    fontSize: "12px",
    fontWeight: 950,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
  },
  title: { margin: "14px 0 8px", fontSize: "clamp(26px, 3vw, 44px)", lineHeight: 1, letterSpacing: "-0.04em" },
  text:  { color: "#cbd5e1", lineHeight: 1.7, fontSize: "15px" },
  grid:  { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "16px" },
  card:  { padding: "18px", borderRadius: "24px", background: "rgba(2,6,23,0.62)", border: "1px solid rgba(255,255,255,0.12)" },
  cardTitle: { margin: "0 0 12px", color: "#e0f2fe" },
  label: { display: "grid", gap: "6px", marginTop: "12px", color: "#dbeafe", fontWeight: 850 },
  // ✅ box-sizing prevents overflow
  input: {
    width: "100%",
    padding: "11px",
    borderRadius: "14px",
    background: "#020617",
    color: "#eaf6ff",
    border: "1px solid rgba(255,255,255,0.16)",
    boxSizing: "border-box",
  },
  textarea: {
    width: "100%",
    minHeight: "90px",
    padding: "11px",
    borderRadius: "14px",
    background: "#020617",
    color: "#eaf6ff",
    border: "1px solid rgba(255,255,255,0.16)",
    resize: "vertical",
    boxSizing: "border-box", // ✅
  },
  check:  { display: "flex", gap: "10px", alignItems: "center", marginBottom: "10px", color: "#dbeafe", fontWeight: 800 },
  button: {
    width: "100%",
    marginTop: "16px",
    padding: "13px 15px",
    borderRadius: "16px",
    border: "1px solid rgba(34,197,94,0.35)",
    background: "linear-gradient(135deg, #22c55e, #84cc16)",
    color: "#052e16",
    fontWeight: 950,
    cursor: "pointer",
    transition: "opacity 0.2s",
  },
  status:      { display: "block", marginTop: "10px", color: "#cbd5e1" },
  result:      { marginTop: "18px", padding: "18px", borderRadius: "24px", background: "rgba(2,6,23,0.62)", border: "1px solid rgba(255,255,255,0.12)" },
  resultGrid:  { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "10px" },
  metric:      { padding: "13px", borderRadius: "16px", background: "rgba(34,197,94,0.10)", border: "1px solid rgba(34,197,94,0.22)", display: "grid", gap: "5px", textAlign: "center" },
  decision:    { marginTop: "14px", padding: "15px", borderRadius: "18px", background: "rgba(251,191,36,0.10)", border: "1px solid rgba(251,191,36,0.22)", color: "#fde68a", display: "grid", gap: "7px", lineHeight: 1.6 },
  block:       { marginTop: "14px", padding: "14px", borderRadius: "18px", background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.20)", color: "#bbf7d0" },
  warningBlock:{ marginTop: "14px", padding: "14px", borderRadius: "18px", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.20)", color: "#fecaca" },
};