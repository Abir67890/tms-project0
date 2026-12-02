export const API_BASE = (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_API_BASE) || "http://127.0.0.1:8000";

export function resolveApiBase(override) {
  if (override && typeof override === "string" && override.trim().length > 0) {
    return override.trim().replace(/\/+$/, "");
  }
  return API_BASE.replace(/\/+$/, "");
}
