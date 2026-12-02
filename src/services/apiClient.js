const DEFAULT_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

function normalizeBaseUrl(apiBase) {
  return String(apiBase || DEFAULT_API_BASE).replace(/\/+$/, "");
}

function normalizePath(path) {
  return String(path || "").startsWith("/") ? String(path || "") : `/${path}`;
}

function parseJsonOrThrow(text, url) {
  const trimmed = String(text || "").trim();

  if (trimmed.startsWith("<!DOCTYPE") || trimmed.startsWith("<html")) {
    throw new Error(
      `Réponse HTML reçue au lieu de JSON depuis ${url}. Début réponse: ${trimmed.slice(0, 160)}`
    );
  }

  try {
    return { json: JSON.parse(trimmed || "{}"), text };
  } catch (error) {
    throw new Error(
      `JSON invalide reçu depuis ${url}. Début réponse: ${trimmed.slice(0, 160)}`
    );
  }
}

export function createApiClient(apiBase) {
  const base = normalizeBaseUrl(apiBase);

  async function request(path, options = {}, timeoutMs = 15000) {
    const url = `${base}${normalizePath(path)}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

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
      const text = await response.text();

      if (!contentType.includes("application/json")) {
        if (!response.ok) {
          throw new Error(
            `Réponse non JSON reçue depuis ${url}. HTTP ${response.status}. Début réponse: ${text.slice(0, 160)}`
          );
        }

        return { text, json: null };
      }

      const parsed = parseJsonOrThrow(text, url);

      if (!response.ok) {
        throw new Error(parsed.json?.detail || parsed.json?.message || `Erreur API ${response.status}`);
      }

      return parsed.json;
    } finally {
      clearTimeout(timeout);
    }
  }

  return {
    request,
    get: (path, timeoutMs) => request(path, {}, timeoutMs),
    post: (path, payload, timeoutMs) =>
      request(path, { method: "POST", body: JSON.stringify(payload || {}) }, timeoutMs),
  };
}

export { parseJsonOrThrow };