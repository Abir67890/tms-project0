"use client";

import TmsDemoVideoGallery from "../../src/components/media/TmsDemoVideoGallery";
import { buildDemoVideoLibrary } from "../../src/data/demoVideoLibrary";

const APP_THEME = {
  royal: "#A678B7",
  border: "rgba(166,120,183,0.24)",
  oliveSoft: "rgba(166,120,183,0.14)",
  olive: "#EDE6F4",
  muted: "#C8B6D6",
  card: "#2B1636",
  paper: "#1A1022",
  shadow: "0 18px 48px rgba(10,4,16,0.34)",
  ink: "#F5F2F8",
  electric: "#83E7FF",
  warn: "#F7C873",
  ok: "#59D5C6",
};

export default function DemoVideoPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
    width: "100vw",
    maxWidth: "100vw",
    overflowX: "hidden",
        padding: 24,
        background:
          "radial-gradient(circle at 15% 10%, rgba(166,120,183,0.24), transparent 32%), linear-gradient(135deg, #1A1022 0%, #2B1636 48%, #130B18 100%)",
      }}
    >
      <div style={{ maxWidth: 1440, margin: "0 auto", display: "grid", gap: 18 }}>
        <div
          style={{
            padding: 20,
            borderRadius: 28,
            border: "1px solid rgba(166,120,183,0.26)",
            background: "rgba(26,16,34,0.78)",
            boxShadow: "0 18px 48px rgba(10,4,16,0.28)",
          }}
        >
          <div
            style={{
              fontSize: 12,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "#C8B6D6",
              fontWeight: 800,
            }}
          >
            Frontend video preview
          </div>

          <h1 style={{ margin: "8px 0 0", color: "#F5F2F8", fontSize: 34 }}>
            Visualisation vidéo TMS
          </h1>

          <p style={{ margin: "10px 0 0", color: "#C8B6D6", lineHeight: 1.7 }}>
            Page dédiée pour vérifier que la vidéo locale est bien servie par Next.js depuis le dossier public.
          </p>

          <div style={{ marginTop: 14, display: "flex", gap: 10, flexWrap: "wrap" }}>
            <a
              href="/reference-media/tms-demo-local.mp4"
              target="_blank"
              rel="noreferrer"
              style={{
                color: "#F5F2F8",
                textDecoration: "none",
                padding: "9px 13px",
                borderRadius: 999,
                border: "1px solid rgba(166,120,183,0.32)",
                background: "rgba(166,120,183,0.12)",
                fontWeight: 800,
                fontSize: 12,
              }}
            >
              Tester URL vidéo directe
            </a>

            <a
              href="/"
              style={{
                color: "#F5F2F8",
                textDecoration: "none",
                padding: "9px 13px",
                borderRadius: 999,
                border: "1px solid rgba(166,120,183,0.32)",
                background: "rgba(255,255,255,0.05)",
                fontWeight: 800,
                fontSize: 12,
              }}
            >
              Retour cockpit
            </a>
          </div>
        </div>

        <TmsDemoVideoGallery
          P={APP_THEME}
          items={buildDemoVideoLibrary({
            analysis: null,
            operationGap: null,
            segmentDiagnostic: null,
          })}
        />
      </div>
    </main>
  );
}


