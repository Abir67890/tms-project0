"use client";

import React, { useState } from "react";
import { uploadVideoForActionReport } from "@/services/videoActionReport.service";

export default function VideoActionReportPanel() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function handleAnalyze() {
    if (!file) return;

    setLoading(true);
    setResult(null);

    try {
      const data = await uploadVideoForActionReport(file);
      setResult(data);
    } catch (error) {
      alert("Erreur analyse vidéo");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <h2>Rapport d’Actions depuis Vidéo</h2>

      <input
        type="file"
        accept="video/*"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />

      <button onClick={handleAnalyze} disabled={!file || loading}>
        {loading ? "Analyse en cours..." : "Analyser la vidéo"}
      </button>

      {result && (
        <div style={{ marginTop: 24 }}>
          <h3>Segments détectés</h3>
          <pre>
            {JSON.stringify(result.analysis_result.segments, null, 2)}
          </pre>

          <h3>Rapport d’Actions</h3>

          {result.action_report.actions.map((action: any) => (
            <div
              key={action.id}
              style={{
                border: "1px solid #ddd",
                padding: 16,
                marginBottom: 12,
                borderRadius: 12,
              }}
            >
              <strong>{action.segment}</strong>
              <p>Priorité : {action.priority}</p>
              <p>{action.description}</p>
              <p>Coût : {action.cost} TND</p>
              <p>Gain estimé : {action.expected_gain} TND</p>
              <p>ROI : {action.roi}</p>
              <p>Payback : {action.payback_months} mois</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}