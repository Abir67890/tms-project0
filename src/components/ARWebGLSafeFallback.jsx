"use client";

import React, { useEffect, useState } from "react";
import { getWebGLDiagnostic } from "../utils/webglSafe";

const C = {
  text: "#EEF5FF",
  muted: "#9AAECC",
  line: "rgba(180,210,255,.18)",
  cyan: "#45E7FF",
  green: "#7CFFB2",
  yellow: "#F5D061",
  orange: "#FF9A62",
};

export default function ARWebGLSafeFallback({ title = "AR Ergonomics multi-input" }) {
  const [diag, setDiag] = useState(null);

  useEffect(() => {
    setDiag(getWebGLDiagnostic());
  }, []);

  return (
    <section
      style={{
        border: `1px solid ${C.line}`,
        borderRadius: 26,
        padding: 20,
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
          letterSpacing: 1.1,
        }}
      >
        AR/WebGL sécurisé · fallback actif
      </div>

      <h2 style={{ margin: "8px 0 8px", fontSize: 24 }}>
        {title}
      </h2>

      <p style={{ margin: 0, color: C.muted, lineHeight: 1.65 }}>
        La section AR n’est pas supprimée. Elle est seulement désactivée parce que
        le navigateur n’a pas pu créer le contexte WebGL. Le cockpit peut continuer
        avec l’analyse caméra 2D, les angles, les inclinaisons, les scores TMS et les exports.
      </p>

      <div
        style={{
          marginTop: 16,
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: 12,
        }}
      >
        <div
          style={{
            border: `1px solid ${C.line}`,
            borderRadius: 18,
            padding: 14,
            background: "rgba(255,255,255,.04)",
          }}
        >
          <strong style={{ color: C.orange }}>Cause détectée</strong>
          <p style={{ margin: "8px 0 0", color: C.muted, lineHeight: 1.55 }}>
            {diag?.reason || "Diagnostic WebGL en cours..."}
          </p>
        </div>

        <div
          style={{
            border: `1px solid ${C.line}`,
            borderRadius: 18,
            padding: 14,
            background: "rgba(255,255,255,.04)",
          }}
        >
          <strong style={{ color: C.cyan }}>Alternative active</strong>
          <p style={{ margin: "8px 0 0", color: C.muted, lineHeight: 1.55 }}>
            Utilise l’analyse caméra 2D MediaPipe : squelette, segments, angles,
            inclinaisons, score TMS et exports PDF/Excel/JSON.
          </p>
        </div>

        <div
          style={{
            border: `1px solid ${C.line}`,
            borderRadius: 18,
            padding: 14,
            background: "rgba(255,255,255,.04)",
          }}
        >
          <strong style={{ color: C.green }}>Pour réactiver l’AR</strong>
          <p style={{ margin: "8px 0 0", color: C.muted, lineHeight: 1.55 }}>
            Active l’accélération graphique Chrome, vérifie chrome://gpu,
            mets à jour le driver GPU, puis réactive ton composant WebAR.
          </p>
        </div>
      </div>
    </section>
  );
}
