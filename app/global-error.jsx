"use client";

export default function GlobalError({ error, reset }) {
  return (
    <html lang="fr">
      <body style={{ margin: 0, fontFamily: "Inter, system-ui, sans-serif", background: "#111827", color: "#fff" }}>
        <main style={{ minHeight: "100vh",
    width: "100vw",
    maxWidth: "100vw",
    overflowX: "hidden", display: "grid", placeItems: "center", padding: 24 }}>
          <section style={{ maxWidth: 720, width: "100%", background: "#1f2937", border: "1px solid #374151", borderRadius: 24, padding: 28 }}>
            <div style={{ color: "#60a5fa", fontWeight: 900 }}>ErgoAI TMS Cockpit</div>
            <h1>Erreur globale</h1>
            <p style={{ color: "#d1d5db" }}>
              Le rendu global a échoué, mais le composant d’erreur est chargé correctement.
            </p>
            <pre style={{ whiteSpace: "pre-wrap", background: "#0b1120", padding: 14, borderRadius: 14, color: "#fecaca", overflow: "auto" }}>
              {error?.message || "Erreur inconnue"}
            </pre>
            <button
              onClick={() => reset()}
              style={{ padding: "10px 16px", borderRadius: 999, border: 0, fontWeight: 800, cursor: "pointer" }}
            >
              Réessayer
            </button>
          </section>
        </main>
      </body>
    </html>
  );
}

