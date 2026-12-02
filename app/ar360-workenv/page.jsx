import dynamic from "next/dynamic";

const AR360WorkEnvironmentAnalyzer = dynamic(
  () => import("../../src/modules/ar360-workenv/AR360WorkEnvironmentAnalyzer"),
  {
    ssr: false,
    loading: () => (
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#020617",
          color: "#EAF2FF",
          fontFamily: "Inter, Arial, sans-serif",
        }}
      >
        Chargement AR 360 Work Environment Analyzer...
      </main>
    ),
  }
);

export default function AR360WorkenvPage() {
  return <AR360WorkEnvironmentAnalyzer />;
}
