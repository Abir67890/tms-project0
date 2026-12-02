const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE ||
  "http://127.0.0.1:8000";

export async function fetchUniversalActionsDemo() {
  const res = await fetch(`${API_BASE}/api/v1/actions/analytics/demo`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function analyzeUniversalActions(actions) {
  const res = await fetch(`${API_BASE}/api/v1/actions/analytics/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ actions }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function downloadUniversalActionsCsv(actions) {
  const res = await fetch(`${API_BASE}/api/v1/actions/analytics/export/csv`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ actions }),
  });
  if (!res.ok) throw new Error(await res.text());

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "universal_qei_actions.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function universalActionsChartUrl() {
  return `${API_BASE}/api/v1/actions/analytics/chart`;
}