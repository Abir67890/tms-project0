"use client";

import React, { useEffect, useState } from "react";
import { getWebGLStatus } from "../utils/webglSafe";

const C = {
  bg: "rgba(8,13,24,.94)",
  line: "rgba(180,210,255,.18)",
  text: "#EEF5FF",
  muted: "#9AAECC",
  yellow: "#F5D061",
  cyan: "#45E7FF",
  green: "#7CFFB2",
};

export default function WebGLFallbackPanel({
  title = "AR Ergonomics multi-input",
  children,
}) {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    setStatus(getWebGLStatus());
  }, []);

  if (!status) {
    return (
      <section
        style={{
          border: `1px solid ${C.line}`,
          borderRadius: 22,
          padding: 18,
          background: C.bg,
          color: C.text,
        }}
      >
        Vérification WebGL...
      </section>
    );
  }

  if (status.ok) {
    return children || null;
  }

  return (
    <section
      style={{
        border: `1px solid ${C.line}`,
        borderRadius: 24,
        padding: 18,
        background:
          "linear-gradient(145deg, rgba(13,22,38,.96), rgba(7,11,20,.92))",
        color: C.text,
        boxShadow: "0 24px 80px rgba(0,0,0,.35)",
      }}
    >
      <div
        style={{
          color: C.yellow,
          fontWeight: 950,
          fontSize: 12,
          textTransform: "uppercase",
          letterSpacing: 1,
        }}
      >
        WebGL indisponible · fallback actif
      </div>

      <h2 style={{ margin: "8px 0 8px", fontSize: 22 }}>
        {title}
      </h2>

      <p style={{ margin: 0, color: C.muted, lineHeight: 1.6 }}>
        La section AR n’a pas été supprimée. Elle est mise en mode sécurisé parce que
        le navigateur n’a pas pu créer le contexte WebGL.
      </p>

      <div
        style={{
          marginTop: 14,
          display: "grid",
          gap: 10,
        }}
      >
        <div
          style={{
            border: `1px solid ${C.line}`,
            borderRadius: 16,
            padding: 12,
            background: "rgba(255,255,255,.04)",
          }}
        >
          <strong style={{ color: C.yellow }}>Cause détectée</strong>
          <div style={{ color: C.muted, marginTop: 6 }}>
            {status.reason}
          </div>
        </div>

        <div
          style={{
            border: `1px solid ${C.line}`,
            borderRadius: 16,
            padding: 12,
            background: "rgba(255,255,255,.04)",
          }}
        >
          <strong style={{ color: C.cyan }}>Mode alternatif actif</strong>
          <div style={{ color: C.muted, marginTop: 6, lineHeight: 1.55 }}>
            Utilise l’analyse caméra 2D MediaPipe, les angles, les inclinaisons,
            les scores segmentaires et les exports PDF/Excel/JSON sans WebGL.
          </div>
        </div>

        <div
          style={{
            border: `1px solid ${C.line}`,
            borderRadius: 16,
            padding: 12,
            background: "rgba(255,255,255,.04)",
          }}
        >
          <strong style={{ color: C.green }}>Pour réactiver l’AR</strong>
          <div style={{ color: C.muted, marginTop: 6, lineHeight: 1.55 }}>
            Chrome : ouvre <code>chrome://gpu</code>, vérifie WebGL.
            Active l’accélération matérielle dans les paramètres Chrome.
            Mets à jour le driver graphique. Ferme les autres apps qui utilisent la caméra/GPU.
          </div>
        </div>
      </div>
    </section>
  );
}
