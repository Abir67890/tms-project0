export default function RouteTestQuality() {
  return (
    <main style={{
      minHeight: "100vh",
      display: "grid",
      placeItems: "center",
      background: "#ff004c",
      color: "white",
      fontFamily: "Arial",
      textAlign: "center",
      padding: 40
    }}>
      <div>
        <h1 style={{ fontSize: 72, margin: 0 }}>ROUTE TEST OK</h1>
        <p style={{ fontSize: 28 }}>
          This page is served from the cockpit/app folder.
        </p>
      </div>
    </main>
  );
}
