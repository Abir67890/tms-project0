export default function NotFound() {
  return (
    <main style={{ minHeight: "100vh",
    width: "100vw",
    maxWidth: "100vw",
    overflowX: "hidden", display: "grid", placeItems: "center", padding: 24, fontFamily: "Inter, system-ui, sans-serif" }}>
      <section style={{ maxWidth: 680 }}>
        <div style={{ color: "#2563eb", fontWeight: 900 }}>ErgoAI TMS Cockpit</div>
        <h1>Page introuvable</h1>
        <p>La page ou la ressource demandée n’existe pas encore.</p>
        <a href="/" style={{ color: "#2563eb", fontWeight: 800 }}>Retour au cockpit</a>
      </section>
    </main>
  );
}

