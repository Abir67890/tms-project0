"use client";
import { useTMSVideo } from "../../../store/TMSVideoContext";
import React from "react";

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 12,
  },
  card: {
    background: "#fff",
    border: "1px solid #dde3ed",
    borderRadius: 14,
    padding: 16,
  },
  label: {
    fontSize: 12,
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  value: {
    fontSize: 24,
    fontWeight: 800,
    color: "#1a2e5e",
    marginTop: 6,
  },
  badge: {
    display: "inline-block",
    padding: "6px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 700,
    color: "#fff",
    marginTop: 8,
  },
};

export default function PrescritReelSummaryCards({
  totals = {
    totalPrescrit: 0,
    totalReel: 0,
    ecartGlobal: 0,
    performanceGlobale: 0,
    interpretation: { label: "Non calculé", color: "#64748b" },
  },
}) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
return (
    <div style={styles.grid}>
      <div style={styles.card}>
        <div style={styles.label}>Temps prescrit global</div>
        <div style={styles.value}>
          {Number(totals.totalPrescrit || 0).toFixed(2)} s
        </div>
      </div>

      <div style={styles.card}>
        <div style={styles.label}>Temps réel global moyen</div>
        <div style={styles.value}>
          {Number(totals.totalReel || 0).toFixed(2)} s
        </div>
      </div>

      <div style={styles.card}>
        <div style={styles.label}>Écart global</div>
        <div style={styles.value}>
          {Number(totals.ecartGlobal || 0).toFixed(2)} s
        </div>
      </div>

      <div style={styles.card}>
        <div style={styles.label}>Performance globale</div>
        <div style={styles.value}>
          {Number(totals.performanceGlobale || 0).toFixed(2)} %
        </div>
        <span
          style={{
            ...styles.badge,
            background: totals?.interpretation?.color || "#64748b",
          }}
        >
          {totals?.interpretation?.label || "Non calculé"}
        </span>
      </div>
    </div>
  );
}
