"use client";

import dynamic from "next/dynamic";

const CockpitClient = dynamic(() => import("./CockpitClient"), {
  ssr: false,
  loading: () => (
    <main
      style={{
        minHeight: "100vh",
    width: "100vw",
    maxWidth: "100vw",
    overflowX: "hidden",
        display: "grid",
        placeItems: "center",
        background:
          "radial-gradient(circle at 20% 20%, rgba(131,231,255,0.16), transparent 24%), linear-gradient(180deg, #050816 0%, #0b1320 45%, #111a2b 100%)",
        color: "#f8fbff",
        fontFamily: "var(--tms-font-display)",
      }}
    >
      Loading cockpit module...
    </main>
  ),
});

export default function CockpitRoutePage({ title, subtitle, initialView, initialTab = "ergonomic" }) {
  return (
    <main
      style={{
        minHeight: "100vh",
    width: "100vw",
    maxWidth: "100vw",
    overflowX: "hidden",
        background:
          "radial-gradient(circle at top left, rgba(131,231,255,0.08), transparent 28%), linear-gradient(180deg, #050816 0%, #0b1320 55%, #111a2b 100%)",
      }}
    >
      <section
        style={{
          padding: "20px 24px 10px",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          color: "#f8fbff",
          backdropFilter: "blur(14px)",
          background: "rgba(5,8,22,0.72)",
          position: "sticky",
          top: 0,
          zIndex: 20,
        }}
      >
        <div style={{ fontSize: 12, letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(203,213,225,0.72)" }}>
          ErgoAI TMS Desktop Route
        </div>
        <h1 style={{ margin: "8px 0 0", fontSize: 28, fontWeight: 900 }}>{title}</h1>
        <p style={{ margin: "8px 0 0", maxWidth: 880, fontSize: 14, lineHeight: 1.7, color: "rgba(226,232,240,0.82)" }}>{subtitle}</p>
      </section>
      <CockpitClient initialView={initialView} initialTab={initialTab} />
    </main>
  );
}


