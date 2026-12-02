export default function RouteTestPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "linear-gradient(135deg,#ff006e,#8338ec,#3a86ff)",
        color: "white",
        fontFamily: "Arial, sans-serif",
        textAlign: "center",
        padding: 40,
      }}
    >
      <div>
        <h1 style={{ fontSize: 72, margin: 0 }}>ROUTE TEST APP OK</h1>
        <p style={{ fontSize: 28 }}>
          Si tu vois cette page, le dossier app fonctionne.
        </p>
        <p style={{ fontSize: 18 }}>
          Fichier: app/__route_test__/page.jsx
        </p>
      </div>
    </main>
  );
}
