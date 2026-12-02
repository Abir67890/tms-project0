"use client";
import { useTMSVideo } from "../../../store/TMSVideoContext";
import React from "react";
import { getCauseLabel } from "../data/causeLibrary";

const styles = {
  layout: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 18,
  },
  card: {
    background: "#fff",
    border: "1px solid #dde3ed",
    borderRadius: 14,
    overflow: "hidden",
  },
  header: {
    padding: "14px 16px",
    borderBottom: "1px solid #e6edf6",
    background: "#f8fbff",
    fontSize: 15,
    fontWeight: 700,
    color: "#1a2e5e",
  },
  body: {
    padding: 16,
  },
  list: {
    margin: 0,
    paddingLeft: 18,
    color: "#334155",
    lineHeight: 1.8,
    fontSize: 14,
  },
  heatRow: {
    display: "grid",
    gridTemplateColumns: "180px 1fr 90px 110px",
    gap: 10,
    alignItems: "center",
    padding: "10px 0",
    borderBottom: "1px solid #eef2f7",
  },
  heatBarTrack: {
    width: "100%",
    height: 12,
    background: "#e9eef6",
    borderRadius: 999,
    overflow: "hidden",
  },
  empty: {
    color: "#64748b",
    fontSize: 13,
  },
};

function toNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export default function PrescritReelCharts({
  topGapTasks = [],
  causeDistribution = [],
  enrichedTasks = [],
}) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const maxGap = Math.max(
    ...enrichedTasks.map((task) => toNumber(task.ecart_sec)),
    0
  ) || 1;

  return (
    <div style={styles.layout}>
      <div style={styles.card}>
        <div style={styles.header}>Top sous-tâches les plus coûteuses</div>
        <div style={styles.body}>
          {topGapTasks.length === 0 ? (
            <div style={styles.empty}>Aucune donnée disponible.</div>
          ) : (
            <ol style={styles.list}>
              {topGapTasks.map((task) => (
                <li key={task.id}>
                  <strong>{task.nom_sous_tache}</strong> — phase : {task.phase} —
                  écart : {toNumber(task.ecart_sec).toFixed(2)} s — performance :{" "}
                  {toNumber(task.performance_pct).toFixed(2)} %
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      <div style={styles.card}>
        <div style={styles.header}>Répartition des causes probables</div>
        <div style={styles.body}>
          {causeDistribution.length === 0 ? (
            <div style={styles.empty}>Aucune cause cochée pour le moment.</div>
          ) : (
            <ol style={styles.list}>
              {causeDistribution.map((item) => (
                <li key={item.cause}>
                  <strong>{getCauseLabel(item.cause)}</strong> — {item.count}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      <div style={{ ...styles.card, gridColumn: "1 / -1" }}>
        <div style={styles.header}>Carte thermique des écarts</div>
        <div style={styles.body}>
          {enrichedTasks.length === 0 ? (
            <div style={styles.empty}>Aucune tâche enrichie disponible.</div>
          ) : (
            enrichedTasks.map((task) => {
              const width = `${Math.max(
                4,
                (toNumber(task.ecart_sec) / maxGap) * 100
              )}%`;

              return (
                <div key={task.id} style={styles.heatRow}>
                  <div>{task.nom_sous_tache}</div>

                  <div style={styles.heatBarTrack}>
                    <div
                      style={{
                        width,
                        height: "100%",
                        background: task.severityColor || "#1e5fa8",
                        borderRadius: 999,
                      }}
                    />
                  </div>

                  <div>{toNumber(task.ecart_sec).toFixed(2)} s</div>
                  <div>{toNumber(task.performance_pct).toFixed(2)} %</div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
