"use client";

export function isWebGLAvailable() {
  if (typeof window === "undefined") return false;

  try {
    const canvas = document.createElement("canvas");

    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("experimental-webgl", { failIfMajorPerformanceCaveat: false });

    return !!gl;
  } catch (error) {
    console.warn("[ErgoAI] WebGL unavailable:", error);
    return false;
  }
}

export function getWebGLDiagnostic() {
  if (typeof window === "undefined") {
    return {
      ok: false,
      reason: "SSR: window indisponible",
    };
  }

  try {
    const canvas = document.createElement("canvas");

    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");

    if (!gl) {
      return {
        ok: false,
        reason: "Le navigateur/GPU refuse la création du contexte WebGL.",
      };
    }

    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");

    return {
      ok: true,
      reason: "WebGL disponible",
      vendor: debugInfo ? gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) : "masqué",
      renderer: debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : "masqué",
    };
  } catch (error) {
    return {
      ok: false,
      reason: error?.message || "Erreur WebGL inconnue",
    };
  }
}
