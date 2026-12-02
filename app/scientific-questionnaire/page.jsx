import dynamic from "next/dynamic";

const QuestionnaireBIPremiumModule = dynamic(
  () => import("../components/QuestionnaireBIPremiumModule"),
  {
    ssr: false,
    loading: () => (
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#020617",
          color: "#f8fafc",
          fontFamily: "Inter, system-ui, sans-serif",
        }}
      >
        Chargement du cockpit psycho-ergo scientifique...
      </main>
    ),
  }
);

export const metadata = {
  title: "Scientific Psycho-Ergo BI | ErgoAI TMS",
  description: "TMS, RPS, burnout, motivation, satisfaction, perception du risque et danger.",
};

export default function ScientificQuestionnairePage() {
  return <QuestionnaireBIPremiumModule />;
}
