const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE ||
  "http://127.0.0.1:8000";

export async function fetchHologramDemoScene() {
  const res = await fetch(`${API_BASE}/api/v1/hologram/demo-scene`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function buildHologramScene(rows) {
  const res = await fetch(`${API_BASE}/api/v1/hologram/scene`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rows }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}