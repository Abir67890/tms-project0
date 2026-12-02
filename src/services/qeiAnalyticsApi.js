const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE ||
  "http://127.0.0.1:8000";

export async function analyzeQeiWithPandas(payload) {
  const res = await fetch(`${API_BASE}/api/v1/qei/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`QEI pandas analysis failed: ${res.status} ${text}`);
  }

  return res.json();
}

export async function fetchQeiDemoAnalysis() {
  const res = await fetch(`${API_BASE}/api/v1/qei/demo-analysis`);

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`QEI demo analysis failed: ${res.status} ${text}`);
  }

  return res.json();
}

export function qeiRiskChartUrl(payload) {
  return `${API_BASE}/api/v1/qei/chart/risk`;
}

export async function downloadQeiCsv(payload) {
  const res = await fetch(`${API_BASE}/api/v1/qei/export/csv`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`QEI CSV export failed: ${res.status} ${text}`);
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "qei_pandas_analysis.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}