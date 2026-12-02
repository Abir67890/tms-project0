"use client";
import { useTMSVideo } from "../../../store/TMSVideoContext";
import React from "react";

const styles = {
  wrap: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: 1200,
  },
  th: {
    textAlign: "left",
    padding: "10px 8px",
    borderBottom: "1px solid #dbe4f0",
    background: "#f7f9fc",
    color: "#31425f",
    fontSize: 12,
    whiteSpace: "nowrap",
  },
  td: {
    padding: "10px 8px",
    borderBottom: "1px solid #eef2f7",
    verticalAlign: "top",
    fontSize: 13,
  },
  input: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 10,
    border: "1px solid #d7dfeb",
    outline: "none",
    fontSize: 14,
    background: "#fff",
  },
  badge: {
    display: "inline-block",
    padding: "6px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 700,
    color: "#fff",
  },
};

function getBadgeStyle(color) {
  return {
    ...styles.badge,
    background: color || "#64748b",
  };
}

export default function PrescritReelTable({
  rows = [],
  updateRow,
}) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
return (
    <div style={styles.wrap}>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Ordre</th>
            <th style={styles.th}>Phase</th>
            <th style={styles.th}>Sous-tâche</th>
            <th style={styles.th}>Prescrit (s)</th>
            <th style={styles.th}>Réel 1</th>
            <th style={styles.th}>Réel 2</th>
            <th style={styles.th}>Réel 3</th>
            <th style={styles.th}>Réel 4</th>
            <th style={styles.th}>Réel 5</th>
            <th style={styles.th}>Moyenne réelle</th>
            <th style={styles.th}>Écart (s)</th>
            <th style={styles.th}>Performance (%)</th>
            <th style={styles.th}>Niveau d’écart</th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td style={styles.td}>
                <input
                  style={styles.input}
                  type="number"
                  value={row.ordre}
                  onChange={(e) => updateRow(row.id, "ordre", e.target.value)}
                />
              </td>

              <td style={styles.td}>
                <input
                  style={styles.input}
                  value={row.phase}
                  onChange={(e) => updateRow(row.id, "phase", e.target.value)}
                />
              </td>

              <td style={styles.td}>
                <input
                  style={styles.input}
                  value={row.nom_sous_tache}
                  onChange={(e) =>
                    updateRow(row.id, "nom_sous_tache", e.target.value)
                  }
                />
              </td>

              <td style={styles.td}>
                <input
                  style={styles.input}
                  type="number"
                  value={row.temps_prescrit}
                  onChange={(e) =>
                    updateRow(row.id, "temps_prescrit", e.target.value)
                  }
                />
              </td>

              <td style={styles.td}>
                <input
                  style={styles.input}
                  type="number"
                  value={row.reel_1}
                  onChange={(e) => updateRow(row.id, "reel_1", e.target.value)}
                />
              </td>

              <td style={styles.td}>
                <input
                  style={styles.input}
                  type="number"
                  value={row.reel_2}
                  onChange={(e) => updateRow(row.id, "reel_2", e.target.value)}
                />
              </td>

              <td style={styles.td}>
                <input
                  style={styles.input}
                  type="number"
                  value={row.reel_3}
                  onChange={(e) => updateRow(row.id, "reel_3", e.target.value)}
                />
              </td>

              <td style={styles.td}>
                <input
                  style={styles.input}
                  type="number"
                  value={row.reel_4}
                  onChange={(e) => updateRow(row.id, "reel_4", e.target.value)}
                />
              </td>

              <td style={styles.td}>
                <input
                  style={styles.input}
                  type="number"
                  value={row.reel_5}
                  onChange={(e) => updateRow(row.id, "reel_5", e.target.value)}
                />
              </td>

              <td style={styles.td}>{Number(row.moyenne_reelle || 0).toFixed(2)}</td>
              <td style={styles.td}>{Number(row.ecart_sec || 0).toFixed(2)}</td>
              <td style={styles.td}>{Number(row.performance_pct || 0).toFixed(2)} %</td>
              <td style={styles.td}>
                <span style={getBadgeStyle(row.severityColor)}>
                  {row.niveau_ecart_label || "Non calculé"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
