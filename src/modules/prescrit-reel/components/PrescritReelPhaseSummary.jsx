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
    minWidth: 700,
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
    color: "#17243d",
  },
  empty: {
    fontSize: 13,
    color: "#64748b",
  },
};

export default function PrescritReelPhaseSummary({ phaseSummaries = [] }) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
if (!phaseSummaries.length) {
    return <div style={styles.empty}>Aucune synthèse par phase disponible.</div>;
  }

  return (
    <div style={styles.wrap}>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Phase</th>
            <th style={styles.th}>Nb tâches</th>
            <th style={styles.th}>Prescrit</th>
            <th style={styles.th}>Réel</th>
            <th style={styles.th}>Écart</th>
            <th style={styles.th}>Performance</th>
          </tr>
        </thead>
        <tbody>
          {phaseSummaries.map((phase) => (
            <tr key={phase.phase}>
              <td style={styles.td}>{phase.phase}</td>
              <td style={styles.td}>{phase.taskCount}</td>
              <td style={styles.td}>{Number(phase.prescribedTotal || 0).toFixed(2)} s</td>
              <td style={styles.td}>{Number(phase.realTotal || 0).toFixed(2)} s</td>
              <td style={styles.td}>{Number(phase.gapTotal || 0).toFixed(2)} s</td>
              <td style={styles.td}>{Number(phase.performancePct || 0).toFixed(2)} %</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
