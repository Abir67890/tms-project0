"use client";

import React, { useMemo, useState } from "react";

export default function CalibrationPixelCmPanel() {
  // ✅ State always holds numbers
  const [realCm, setRealCm]             = useState(30);
  const [pixelDistance, setPixelDistance] = useState(300);
  const [measurePx, setMeasurePx]       = useState(450);

  // ✅ Explicit validity check — no silent fallback
  const isValid = pixelDistance > 0 && realCm > 0;

  const cmPerPixel = useMemo(() => {
    if (!isValid) return 0;
    return realCm / pixelDistance;
  }, [realCm, pixelDistance, isValid]);

  const measuredCm = useMemo(() => {
    if (!isValid) return 0;
    return Math.round(measurePx * cmPerPixel * 10) / 10;
  }, [measurePx, cmPerPixel, isValid]);

  return (
    <section style={styles.wrap}>
      <div style={styles.header}>
        <span style={styles.kicker}>Calibration pixel → centimètre</span>
        <h2 style={styles.title}>
          Mesurer réellement la table, la zone de prise et la profondeur d'atteinte
        </h2>
        <p style={styles.text}>
          Cette calibration transforme les distances de la vidéo en mesures physiques.
          Elle permet de justifier les recommandations ergonomiques avec des centimètres,
          et non seulement avec une impression visuelle.
        </p>
      </div>

      <div style={styles.grid}>
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>1. Objet de référence</h3>
          <p style={styles.text}>
            Place dans la scène un objet connu : règle, feuille A4, carré de calibration
            ou repère ArUco. Ensuite, mesure sa taille en pixels dans l'image.
          </p>

          <NumberInput
            label="Taille réelle de l'objet · cm"
            value={realCm}
            onChange={setRealCm}
            min={0.1}
            step={0.5}
          />
          <NumberInput
            label="Taille mesurée dans l'image · pixels"
            value={pixelDistance}
            onChange={setPixelDistance}
            min={1}
            step={1}
          />

          {/* ✅ Warn the user instead of silently substituting a wrong value */}
          {!isValid && (
            <p style={styles.warning}>
              ⚠ Les valeurs doivent être supérieures à zéro.
            </p>
          )}
        </div>

        <div style={styles.card}>
          <h3 style={styles.cardTitle}>2. Mesure ergonomique</h3>
          <p style={styles.text}>
            Entre une distance mesurée en pixels, par exemple main → zone de prise,
            poignet → outil, opérateur → table ou profondeur d'atteinte.
          </p>

          <NumberInput
            label="Distance à convertir · pixels"
            value={measurePx}
            onChange={setMeasurePx}
            min={0}
            step={1}
          />

          <div style={styles.metrics}>
            <Metric
              label="Ratio"
              value={isValid ? `${cmPerPixel.toFixed(4)} cm/px` : "—"}
            />
            <Metric
              label="Distance réelle"
              value={isValid ? `${measuredCm} cm` : "—"}
            />
          </div>
        </div>
      </div>

      <div style={styles.explain}>
        <strong>Formule utilisée</strong>
        <code>cm_par_pixel = dimension_réelle_cm / distance_mesurée_pixels</code>
        <code>distance_réelle_cm = distance_mesurée_pixels × cm_par_pixel</code>
      </div>

      <div style={styles.reason}>
        <strong>Pourquoi c'est important ?</strong>
        <span>
          Sans calibration, l'IA peut détecter une table ou une zone de prise,
          mais elle ne peut pas dire si la distance est de 25 cm, 45 cm ou 70 cm.
          Avec la calibration, les recommandations deviennent liées à la situation réelle :
          table trop basse, zone de prise trop éloignée, profondeur d'atteinte excessive,
          ou outil mal positionné.
        </span>
      </div>
    </section>
  );
}

// ── Sub-components ───────────────────────────────────────────────

function NumberInput({ label, value, onChange, min, step = 1 }) {
  return (
    <label style={styles.label}>
      {label}
      <input
        type="number"
        value={value}
        min={min}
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
      <strong>{value}</strong>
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
      "radial-gradient(circle at 10% 10%, rgba(34,211,238,0.14), transparent 32%), radial-gradient(circle at 90% 20%, rgba(132,204,22,0.12), transparent 32%), rgba(15,23,42,0.92)",
    border: "1px solid rgba(255,255,255,0.14)",
    color: "#eaf6ff",
  },
  header:    { maxWidth: "980px", marginBottom: "20px" },
  kicker: {
    display: "inline-flex",
    padding: "8px 12px",
    borderRadius: "999px",
    background: "rgba(34,211,238,0.12)",
    border: "1px solid rgba(34,211,238,0.26)",
    color: "#a5f3fc",
    fontSize: "12px",
    fontWeight: 950,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
  },
  title: { margin: "14px 0 8px", fontSize: "clamp(26px, 3vw, 44px)", lineHeight: 1, letterSpacing: "-0.04em" },
  text:  { color: "#cbd5e1", lineHeight: 1.7, fontSize: "15px" },
  grid:  { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "16px" },
  card:  { padding: "18px", borderRadius: "24px", background: "rgba(2,6,23,0.62)", border: "1px solid rgba(255,255,255,0.12)" },
  cardTitle: { margin: "0 0 12px", color: "#e0f2fe" },
  label: { display: "grid", gap: "6px", marginTop: "12px", color: "#dbeafe", fontWeight: 850 },
  // ✅ boxSizing prevents overflow
  input: {
    width: "100%",
    padding: "12px",
    borderRadius: "14px",
    background: "#020617",
    color: "#eaf6ff",
    border: "1px solid rgba(255,255,255,0.16)",
    boxSizing: "border-box",
  },
  warning: {
    marginTop: "10px",
    color: "#fca5a5",
    fontSize: "13px",
  },
  metrics: {
    marginTop: "14px",
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "10px",
  },
  metric: {
    padding: "14px",
    borderRadius: "16px",
    background: "rgba(34,211,238,0.10)",
    border: "1px solid rgba(34,211,238,0.22)",
    textAlign: "center",
    display: "grid",
    gap: "6px",
  },
  explain: {
    marginTop: "16px",
    padding: "16px",
    borderRadius: "20px",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)",
    display: "grid",
    gap: "8px",
  },
  reason: {
    marginTop: "16px",
    padding: "16px",
    borderRadius: "20px",
    background: "rgba(251,191,36,0.10)",
    border: "1px solid rgba(251,191,36,0.24)",
    color: "#fde68a",
    display: "grid",
    gap: "8px",
    lineHeight: 1.6,
  },
};