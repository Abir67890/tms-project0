import { createAnalysisService } from "../../services/analysisService";
import React from "react";
import DesktopShell from "../layout/DesktopShell";
import CompactPageHeader from "../../components/layout/CompactPageHeader";
import StatCard from "../../components/dashboard/StatCard";
import VideoAnalysisCard from "../../components/dashboard/VideoAnalysisCard";
import PreventionROICard from "../../components/dashboard/PreventionROICard";
import PsychosocialMatrixCard from "../../components/dashboard/PsychosocialMatrixCard";
import FatigueCard from "../../components/dashboard/FatigueCard";
import LongitudinalHealthCard from "../../components/dashboard/LongitudinalHealthCard";
import FactoryRiskMapCard from "../../components/dashboard/FactoryRiskMapCard";
import AIAgentReasoningCard from "../../components/dashboard/AIAgentReasoningCard";

export default function DashboardPage() {
  const analysisService = createAnalysisService("http://127.0.0.1:8000");
  const [analysisLoading, setAnalysisLoading] = React.useState(false);
  const [analysisResult, setAnalysisResult] = React.useState(null);
  const [analysisError, setAnalysisError] = React.useState("");
  async function handleRunAnalysis() {
    try {
      setAnalysisLoading(true);
      setAnalysisError("");

      const result = await analysisService.runScientificSuite({
        operator: "Sophie Dubois",
        station: "coupe",
        scenario: "sbm",
        notes: "Frontend scientific suite test",
      });

      setAnalysisResult(result);
      console.log("Scientific suite result:", result);
    } catch (error) {
      console.error(error);
      setAnalysisError(error.message || "Analysis failed");
    } finally {
      setAnalysisLoading(false);
    }
  }
  return (
    <DesktopShell
  onRunAnalysis={handleRunAnalysis}
  analysisLoading={analysisLoading}
>
      <div className="ea-page">
        <HeroHeader />
        {analysisError ? (
          <div
            style={{
              padding: "14px 16px",
              borderRadius: 16,
              background: "rgba(255, 111, 145, 0.12)",
              border: "1px solid rgba(255, 111, 145, 0.35)",
              color: "#b42318",
              fontWeight: 700,
            }}
          >
            Error: {analysisError}
          </div>
        ) : null}

        {analysisResult ? (
          <div
            style={{
              padding: "14px 16px",
              borderRadius: 16,
              background: "rgba(87, 211, 174, 0.12)",
              border: "1px solid rgba(87, 211, 174, 0.35)",
              color: "#146c43",
              fontWeight: 700,
            }}
          >
            Analysis loaded successfully.
          </div>
        ) : null}

        <section className="ea-kpi-grid">
          <StatCard
            title="RULA"
            subtitle="Upper-limb rapid assessment"
            value="6.4"
            tone="cyan"
          />
          <StatCard
            title="REBA"
            subtitle="Whole-body risk score"
            value="7.8"
            tone="red"
          />
          <StatCard
            title="Composite Risk"
            subtitle="Overall ergonomic load"
            value="82"
            tone="amber"
          />
          <StatCard
            title="OCRA"
            subtitle="Repetitive action index"
            value="3.5"
            tone="purple"
          />
          <StatCard
            title="Confidence"
            subtitle="AI evidence confidence"
            value="91%"
            tone="green"
          />
        </section>

        <section className="ea-main-grid">
          <div className="ea-main-left">
            <VideoAnalysisCard />
          </div>

          <div className="ea-main-right">
            <PreventionROICard />
            <PsychosocialMatrixCard />
          </div>
        </section>

        <section className="ea-bottom-grid">
          <FatigueCard />
          <LongitudinalHealthCard />
          <FactoryRiskMapCard />
          <AIAgentReasoningCard />
        </section>
      </div>
    </DesktopShell>
  );
}