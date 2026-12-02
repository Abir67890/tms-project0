"use client";

export default function Error({ error, reset }) {
  return (
    <main style={{ minHeight: "100vh",
    width: "100vw",
    maxWidth: "100vw",
    overflowX: "hidden", display: "grid", placeItems: "center", padding: 24, fontFamily: "Inter, system-ui, sans-serif", background: "#0f172a", color: "#fff" }}>
      <section style={{ maxWidth: 720, width: "100%", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.18)", borderRadius: 24, padding: 28 }}>
        <div style={{ fontSize: 13, color: "#93c5fd", fontWeight: 800, letterSpacing: ".12em", textTransform: "uppercase" }}>
          ErgoAI TMS Cockpit
        </div>
        <h1 style={{ margin: "12px 0", fontSize: 32 }}>Erreur d’interface</h1>
        <p style={{ color: "#cbd5e1", lineHeight: 1.7 }}>
          Une erreur React/Next.js a été interceptée.
        </p>
        <pre style={{ whiteSpace: "pre-wrap", background: "rgba(0,0,0,0.24)", padding: 14, borderRadius: 14, color: "#fecaca", overflow: "auto" }}>
          {error?.message || "Erreur inconnue"}
        </pre>
        <button
          onClick={() => reset()}
          style={{ marginTop: 16, border: 0, borderRadius: 999, padding: "12px 18px", fontWeight: 800, cursor: "pointer" }}
        >
          Réessayer
        </button>
      </section>
    </main>
  );
}

