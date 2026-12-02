"use client";
import { useTMSVideo } from "../../../store/TMSVideoContext";
import React from "react";

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 12,
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  label: {
    fontSize: 12,
    color: "#55637d",
    fontWeight: 700,
  },
  input: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 10,
    border: "1px solid #d7dfeb",
    outline: "none",
    fontSize: 14,
    background: "#fff",
    color: "#17243d",
  },
};

export default function PrescritReelCycleForm({
  meta = {},
  updateMeta,
}) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
return (
    <div style={styles.grid}>
      <div style={styles.field}>
        <label style={styles.label}>Poste</label>
        <input
          style={styles.input}
          value={meta.poste || ""}
          onChange={(e) => updateMeta("poste", e.target.value)}
        />
      </div>

      <div style={styles.field}>
        <label style={styles.label}>Opératrice</label>
        <input
          style={styles.input}
          value={meta.operatrice || ""}
          onChange={(e) => updateMeta("operatrice", e.target.value)}
        />
      </div>

      <div style={styles.field}>
        <label style={styles.label}>Commande</label>
        <input
          style={styles.input}
          value={meta.commande || ""}
          onChange={(e) => updateMeta("commande", e.target.value)}
        />
      </div>

      <div style={styles.field}>
        <label style={styles.label}>Référence tissu</label>
        <input
          style={styles.input}
          value={meta.reference_tissu || ""}
          onChange={(e) => updateMeta("reference_tissu", e.target.value)}
        />
      </div>

      <div style={styles.field}>
        <label style={styles.label}>Date</label>
        <input
          type="date"
          style={styles.input}
          value={meta.date_observation || ""}
          onChange={(e) => updateMeta("date_observation", e.target.value)}
        />
      </div>

      <div style={styles.field}>
        <label style={styles.label}>Observateur</label>
        <input
          style={styles.input}
          value={meta.observateur || ""}
          onChange={(e) => updateMeta("observateur", e.target.value)}
        />
      </div>

      <div style={styles.field}>
        <label style={styles.label}>Nombre de cycles observés</label>
        <input
          type="number"
          style={styles.input}
          value={meta.nombre_cycles_observes || 0}
          onChange={(e) => updateMeta("nombre_cycles_observes", e.target.value)}
        />
      </div>
    </div>
  );
}
