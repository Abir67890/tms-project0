import CockpitRoutePage from "../CockpitRoutePage";

export default function StatisticsPage() {
  return (
    <CockpitRoutePage
      title="Statistics & Temporal Analytics"
      subtitle="Courbes de dérive, histogrammes segmentaires, distributions de sévérité et lecture statistique du poste observé."
      initialView="statistics"
    />
  );
}

