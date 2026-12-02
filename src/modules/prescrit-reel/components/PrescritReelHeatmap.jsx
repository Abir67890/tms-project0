"use client";
import { useTMSVideo } from "../../../store/TMSVideoContext";
import React from "react";

const styles = {
  wrap: {
    display: "grid",
    gap: 10,
  },
  row: {
    display: "grid",
    gridTemplateColumns: "220px 1fr 100px 110px 150px",
    gap: 10,
    alignItems: "center",
    padding: "10px 0",
    borderBottom: "1px solid #eef2f7",
  },
  label: {
    fontSize: 13,
    color: "#17243d",
    fontWeight: 600,
  },
  track: {
    width: "100%",
    height: 12,
    background: "#e9eef6",
    borderRadius: 999,
    overflow: "hidden",
  },
  value: {
    fontSize: 13,
    color: "#334155",
  },
  badge: {
    display: "inline-block",
    padding: "6px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 700,
    color: "#fff",
  },
  empty: {
    fontSize: 13,
    color: "#64748b",
  },
};

function toNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export default function PrescritReelHeatmap({ tasks = [] }) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
if (!tasks.length) {
    return <div style={styles.empty}>Aucune donnée disponible.</div>;
  }

  const maxGap = Math.max(...tasks.map((task) => toNumber(task.ecart_sec)), 0) || 1;

  return (
    <div style={styles.wrap}>
      {tasks.map((task) => {
        const width = `${Math.max(4, (toNumber(task.ecart_sec) / maxGap) * 100)}%`;

        return (
          <div key={task.id} style={styles.row}>
            <div style={styles.label}>{task.nom_sous_tache}</div>

            <div style={styles.track}>
              <div
                style={{
                  width,
                  height: "100%",
                  background: task.severityColor || "#1e5fa8",
                  borderRadius: 999,
                }}
              />
            </div>

            <div style={styles.value}>
              {toNumber(task.ecart_sec).toFixed(2)} s
            </div>

            <div style={styles.value}>
              {toNumber(task.performance_pct).toFixed(2)} %
            </div>

            <div>
              <span
                style={{
                  ...styles.badge,
                  background: task.severityColor || "#64748b",
                }}
              >
                {task.niveau_ecart_label || "Non calculé"}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
