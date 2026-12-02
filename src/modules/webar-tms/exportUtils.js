export function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json"
  });

  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();

  URL.revokeObjectURL(a.href);
}

export function downloadCsv(filename, rows) {
  const escape = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;

  const headers = [
    "timestamp",
    "segment",
    "metric",
    "value",
    "threshold",
    "riskLevel",
    "duration",
    "confidence",
    "recommendation"
  ];

  const csv = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => escape(r[h])).join(","))
  ].join("\n");

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8"
  });

  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();

  URL.revokeObjectURL(a.href);
}

export function captureCanvasPng(filename, canvas) {
  if (!canvas) return;

  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = filename;
  a.click();
}

export function buildScientificSummary(session) {
  const riskySegments = Object.entries(session.segmentStats || {})
    .filter(([, stat]) => stat.riskScore >= 41)
    .sort((a, b) => b[1].riskScore - a[1].riskScore)
    .map(([segment, stat]) => `${segment}: ${Math.round(stat.riskScore)}/100`)
    .join(", ");

  return [
    `Résumé ergonomique AR Ergonomics TMS`,
    `Session: ${session.sessionId}`,
    `Poste: ${session.workstation}`,
    `Tâche: ${session.taskType}`,
    `Durée: ${Math.round(session.duration || 0)} s`,
    `Score moyen: ${Math.round(session.averageRisk || 0)}/100`,
    `Score maximum: ${Math.round(session.maxRisk || 0)}/100`,
    `Alertes: ${session.alertsCount || 0}`,
    `Confiance moyenne: ${Math.round((session.confidenceMean || 0) * 100)}%`,
    `Segments prioritaires: ${riskySegments || "aucun segment critique détecté"}`,
    ``,
    `Interprétation: ce résultat est un outil de screening et de priorisation. Il doit être croisé avec observation terrain, entretien opérateur, mesures du poste et questionnaires.`
  ].join("\n");
}
