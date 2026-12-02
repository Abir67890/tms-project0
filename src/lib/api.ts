// frontend/src/lib/api.ts

const BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");

function buildUrl(path: string) {
  const safePath = path.startsWith("/") ? path : `/${path}`;
  return `${BASE_URL}${safePath}`;
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const safePath = path.startsWith("/") ? path : `/${path}`;
  const url = `${BASE_URL.replace(/\/+$/, "")}${safePath}`;

  const res = await fetch(url, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(options.headers ?? {}),
    },
  });

  const contentType = res.headers.get("content-type") || "";
  const text = await res.text();
  const trimmed = String(text || "").trim();

  if (!contentType.includes("application/json")) {
    throw new Error(
      `Réponse non JSON reçue depuis ${url}. HTTP ${res.status}. Début réponse: ${trimmed.slice(0, 160)}`
    );
  }

  let data: any;

  try {
    data = JSON.parse(trimmed || "{}");
  } catch {
    throw new Error(
      `JSON invalide reçu depuis ${url}. Début réponse: ${trimmed.slice(0, 160)}`
    );
  }

  if (!res.ok) {
    throw new Error(data?.detail ?? data?.message ?? `HTTP ${res.status}`);
  }

  return data as T;
}
export const api = {
  tms: {
    reba: (payload: object) =>
      request("/reba", { method: "POST", body: JSON.stringify(payload) }),
    niosh: (payload: object) =>
      request("/niosh", { method: "POST", body: JSON.stringify(payload) }),
    composite: (payload: object) =>
      request("/composite", { method: "POST", body: JSON.stringify(payload) }),
    heatmap: (analysisId: string) =>
      request(`/heatmap/${analysisId}`),
    drift: (operatorId: string, shiftDate?: string) =>
      request(`/drift/${operatorId}${shiftDate ? `?shift_date=${shiftDate}` : ""}`),
  },

  cockpit: {
    overview: () => request("/dashboard"),
    kpis: () => request("/dashboard"),
    riskMap: () => request("/dashboard"),
    fatigue: (operatorId?: string) =>
      request(`/predictive-tms${operatorId ? `?operator_id=${operatorId}` : ""}`),
  },

  agents: {
    runAll: (context: object) =>
      request("/analysis/scientific-suite", { method: "POST", body: JSON.stringify(context) }),
    riskDetection: (context: object) =>
      request("/analysis/tms-screening", { method: "POST", body: JSON.stringify(context) }),
    fatiguePrediction: (context: object) =>
      request("/analysis/fatigue-drift", { method: "POST", body: JSON.stringify(context) }),
    executiveSummary: (context: object) =>
      request("/analysis/scientific-suite", { method: "POST", body: JSON.stringify(context) }),
  },

  reports: {
    generate: (payload: { format: string; analysis_ids: string[]; include_sections: string[] }) =>
      request("/api/v1/report/generate", { method: "POST", body: JSON.stringify(payload) }),
    download: (reportId: string, format: string) =>
      `${BASE_URL}/api/v1/report/${reportId}/export/${format}`,
  },

  fatigue: {
    simulate: (payload: object) =>
      request("/analysis/fatigue-drift", { method: "POST", body: JSON.stringify(payload) }),
    shiftReport: (operatorId: string, shiftDate: string) =>
      request(`/drift/${operatorId}?shift_date=${shiftDate}`),
  },
};

export default api;