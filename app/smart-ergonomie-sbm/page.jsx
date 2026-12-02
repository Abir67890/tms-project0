"use client";

import dynamic from "next/dynamic";

const SmartErgonomieSBM = dynamic(
  () => import("../../src/modules/smart-ergonomie-sbm/SmartErgonomieSBM"),
  {
    ssr: false,
    loading: () => (
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#050806",
          color: "#d6ff40",
          fontFamily: "Inter, Segoe UI, Arial, sans-serif",
          fontWeight: 900
        }}
      >
        Chargement Smart Ergonomie SBM...
      </main>
    )
  }
);

export default function SmartErgonomieSBMPage() {
  return <SmartErgonomieSBM />;
}
