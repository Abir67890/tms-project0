const DEFAULT_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

function normalizeBaseUrl(apiBase) {
  return String(apiBase || DEFAULT_API_BASE).replace(/\/+$/, "");
}

function normalizePath(path) {
  return String(path || "").startsWith("/") ? String(path || "") : `/${path}`;
}

function parseFilename(response, fallbackName) {
  const disposition = response.headers.get("content-disposition") || "";
  const match = disposition.match(/filename="?([^"]+)"?/i);
  return match?.[1] || fallbackName;
}

async function readJson(response, url) {
  const text = await response.text();
  const trimmed = String(text || "").trim();
  let payload = {};

  try {
    payload = JSON.parse(trimmed || "{}");
  } catch {
    throw new Error(
      `JSON invalide reçu depuis ${url}. Début réponse: ${trimmed.slice(0, 160)}`
    );
  }

  if (!response.ok) {
    throw new Error(payload?.detail || payload?.message || `Erreur API ${response.status}`);
  }

  return payload;
}

async function request(path, options = {}, apiBase) {
  const baseUrl = normalizeBaseUrl(apiBase);
  const url = `${baseUrl}${normalizePath(path)}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs || 45000);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...(options.headers || {}),
      },
    });

    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      return await readJson(response, url);
    }

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Erreur API ${response.status} depuis ${url}. Début réponse: ${body.slice(0, 160)}`);
    }

    return response;
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new Error(`Request timed out depuis ${url}`);
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

async function download(path, options = {}, apiBase, fallbackName = "export.bin") {
  const baseUrl = normalizeBaseUrl(apiBase);
  const url = `${baseUrl}${normalizePath(path)}`;
  const response = await fetch(url, {
    method: options.method || "POST",
    body:
      options.method === "GET"
        ? undefined
        : options.body instanceof FormData
          ? options.body
          : JSON.stringify(options.body || {}),
    headers:
      options.method === "GET" || options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Erreur API ${response.status} depuis ${url}. Début réponse: ${body.slice(0, 160)}`);
  }

  const blob = await response.blob();
  const downloadUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = downloadUrl;
  anchor.download = parseFilename(response, fallbackName);
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
  return { status: "ready", filename: anchor.download };
}

export function createReportStudioClient(apiBase) {
  return {
    getReportHistory: () => request("/api/v1/report/history", {}, apiBase),
    generateReport: (payload) =>
      request(
        "/api/v1/report/generate",
        { method: "POST", body: JSON.stringify(payload || {}) },
        apiBase
      ),
    getReport: (reportId) => request(`/api/v1/report/${reportId}`, {}, apiBase),
    getReportBundle: (reportId) =>
      request(`/api/v1/report/${reportId}/bundle`, {}, apiBase),
    getReportManifest: (reportId) =>
      request(`/api/v1/report/${reportId}/manifest`, {}, apiBase),
    getReportPowerBi: (reportId) =>
      request(`/api/v1/report/${reportId}/powerbi`, {}, apiBase),
    compareReports: (payload) =>
      request(
        "/api/v1/report/compare",
        { method: "POST", body: JSON.stringify(payload || {}) },
        apiBase
      ),
    exportReportPDF: (reportId, payload = {}) =>
      download(`/api/v1/report/${reportId}/export/pdf`, { method: "POST", body: payload }, apiBase, `${reportId}.pdf`),
    exportReportHTML: (reportId, payload = {}) =>
      download(`/api/v1/report/${reportId}/export/html`, { method: "POST", body: payload }, apiBase, `${reportId}.html`),
    exportReportJson: (reportId) =>
      download(`/api/v1/report/${reportId}/export/json`, { method: "GET" }, apiBase, `${reportId}.json`),
    exportReportPowerBi: (reportId) =>
      download(`/api/v1/report/${reportId}/export/powerbi`, { method: "POST", body: {} }, apiBase, `${reportId}-powerbi.json`),
    exportReportTables: (reportId) =>
      download(`/api/v1/report/${reportId}/export/tables`, { method: "POST", body: {} }, apiBase, `${reportId}-tables.zip`),
    exportReportBundle: (reportId, payload = {}) =>
      download(`/api/v1/report/${reportId}/export/bundle`, { method: "POST", body: payload }, apiBase, `${reportId}-bundle.zip`),
  };
}
