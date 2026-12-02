export default function PagesRouteTest() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "linear-gradient(135deg,#00f5d4,#00bbf9,#fee440)",
        color: "#020617",
        fontFamily: "Arial, sans-serif",
        textAlign: "center",
        padding: 40,
      }}
    >
      <div>
        <h1 style={{ fontSize: 72, margin: 0 }}>ROUTE TEST PAGES OK</h1>
        <p style={{ fontSize: 28 }}>
          Si tu vois cette page, le dossier pages fonctionne.
        </p>
        <p style={{ fontSize: 18 }}>
          Fichier: pages/__route_test_pages__.jsx
        </p>
      </div>
    </main>
  );
}
