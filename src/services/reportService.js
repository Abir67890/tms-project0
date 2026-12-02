
import React, { useState } from "react";

export default function ActionReportPanel() {
  const [report, setReport] = useState(null);

  async function loadReport() {
    const data = await fetchActionReport({
      segments: [
        { name: "shoulder", risk_score: 7.5 },
        { name: "wrist", risk_score: 5.2 },
        { name: "back", risk_score: 6.1 },
      ],
    });

    setReport(data);
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>📊 Rapport d’Actions</h2>

      <button onClick={loadReport}>Générer</button>

      {report && (
        <>
          <h3>Résumé</h3>
          <pre>{JSON.stringify(report.summary, null, 2)}</pre>

          <h3>Actions</h3>
          {report.actions.map((a) => (
            <div key={a.id} style={{ border: "1px solid #ccc", margin: 10, padding: 10 }}>
              <strong>{a.segment}</strong> — {a.priority}
              <p>{a.description}</p>
              <p>ROI: {a.roi}</p>
              <p>Payback: {a.payback_months} mois</p>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

import { createApiClient } from "./apiClient";

export async function fetchActionReport(payload) {
  const res = await fetch("http://127.0.0.1:8000/reports/actions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return res.json();
}

export function createReportService(apiBase) {
  const api = createApiClient(apiBase);
  const base = String(apiBase || "").replace(/\/+$/, "");

  return {
    fetchScientificBundle(analysisId) {
      return api.get(`/analysis/${analysisId}/scientific-bundle`, 30000);
    },
    fetchReportManifest(analysisId) {
      return api.get(`/analysis/${analysisId}/report-manifest`, 30000);
    },
    previewReportManifest(payload) {
      return api.post("/analysis/report-manifest-preview", payload, 30000);
    },
    async detailedReport(analysisId, payload = {}) {
      const response = await fetch(`${base}/download-detailed-report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysis_id: analysisId, ...payload }),
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Detailed report generation failed");
      }
      return response.blob();
    },
    pdfUrl(analysisId) {
      return `${base}/download/pdf-report/${analysisId}`;
    },
  };
}
