const DEFAULT_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

function normalizeBaseUrl(apiBase) {
  return String(apiBase || DEFAULT_API_BASE).replace(/\/+$/, "");
}

function normalizePath(path) {
  return String(path || "").startsWith("/") ? String(path || "") : `/${path}`;
}

function buildApiUrl(path, apiBase) {
  return `${normalizeBaseUrl(apiBase)}${normalizePath(path)}`;
}

async function request(path, options = {}, apiBase) {
  const url = buildApiUrl(path, apiBase);

  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(options.headers || {}),
    },
  });

  const text = await response.text();
  const trimmed = String(text || "").trim();
  const contentType = response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    throw new Error(
      `Réponse non JSON reçue depuis ${url}. HTTP ${response.status}. Début réponse: ${trimmed.slice(0, 160)}`
    );
  }

  let data = null;

  try {
    data = JSON.parse(trimmed || "{}");
  } catch {
    throw new Error(
      `JSON invalide reçu depuis ${url}. Début réponse: ${trimmed.slice(0, 160)}`
    );
  }

  if (!response.ok) {
    throw new Error(data?.detail || data?.message || `Erreur API ${response.status}`);
  }

  return data;
}

export function health(apiBase) {
  return request("/health", {}, apiBase);
}

export function healthCheck(apiBase) {
  return health(apiBase);
}

export function uploadVideo(file, metadata = {}, apiBase) {
  const formData = new FormData();
  formData.append("file", file);

  Object.entries(metadata || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, String(value));
    }
  });

  return request(
    "/upload-video",
    {
      method: "POST",
      body: formData,
    },
    apiBase
  );
}

export function getAnalysisHistory(params = {}, apiBase) {
  const limit = params.limit ?? 30;
  const offset = params.offset ?? 0;
  return request(`/analysis-history?limit=${limit}&offset=${offset}`, {}, apiBase);
}

export async function runAnalysis(payload = {}, apiBase) {
  return request(
    "/analysis/run",
    {
      method: "POST",
      body: JSON.stringify({
        video_path: payload.video_path || payload.videoPath || payload.path || "",
        operator: payload.operator || payload.operatorName || "Opératrice SBM",
        station: payload.station || payload.stationMode || "Coupe textile",
        scenario: payload.scenario || payload.scenarioMode || "Analyse TMS",
        notes: payload.notes || "",
      }),
    },
    apiBase
  );
}

export async function uploadAndRunAnalysis(file, metadata = {}, apiBase) {
  const uploadResponse = await uploadVideo(file, metadata, apiBase);

  const uploadedVideoPath =
    uploadResponse?.video_path ||
    uploadResponse?.file_path ||
    uploadResponse?.path ||
    uploadResponse?.filename ||
    uploadResponse?.stored_path ||
    uploadResponse?.result?.video_path ||
    null;

  const analysisResult = await runAnalysis(
    {
      video_path: uploadedVideoPath,
      operator: metadata.operator || metadata.operatorName || "Opératrice SBM",
      station: metadata.station || metadata.stationMode || "Coupe textile",
      scenario: metadata.scenario || metadata.scenarioMode || "Analyse TMS",
      notes: metadata.notes || "",
    },
    apiBase
  );

  return {
    upload: uploadResponse,
    analysis: analysisResult,
    result: analysisResult,

    analysis_id: analysisResult?.analysis_id || uploadResponse?.analysis_id,
    pdf_report_url:
      analysisResult?.pdf_report
        ? buildApiUrl(analysisResult.pdf_report, apiBase)
        : uploadResponse?.pdf_report
          ? buildApiUrl(uploadResponse.pdf_report, apiBase)
          : null,
  };
}

export function getPdfReportUrl(analysisId, apiBase) {
  return buildApiUrl(`/download/pdf-report/${analysisId}`, apiBase);
}

export function openPdfReport(analysisId, apiBase) {
  const url = getPdfReportUrl(analysisId, apiBase);
  window.open(url, "_blank", "noopener,noreferrer");
}

export { request, buildApiUrl };
