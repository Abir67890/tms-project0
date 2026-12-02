import dynamic from "next/dynamic";

const QuestionnaireBIMultilang = dynamic(
  () => import("../../src/modules/questionnaire-bi-multilang/QuestionnaireBIMultilang"),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#061019",
          color: "#ecfeff",
          fontFamily: "Inter, system-ui, sans-serif",
        }}
      >
        Chargement du questionnaire BI multilingue...
      </div>
    ),
  }
);

export default function QuestionnairePage() {
  return <QuestionnaireBIMultilang />;
}
