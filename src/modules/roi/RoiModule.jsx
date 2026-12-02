"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";
import CardShell from "../../components/common/CardShell";
import RecommendationRoadmap from "../../components/reports/RecommendationRoadmap";
import RoiDashboardCard from "../../components/prevention/RoiDashboardCard";

export default function RoiModule({ P, roi, roadmap }) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
return (
    <CardShell P={P} title="Return on Prevention Engine" subtitle="Cost of inaction, ROI, and investment priority matrix" accent={P.accentGreen}>
      <div style={{ display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: 14 }}>
        <RoiDashboardCard P={P} roi={roi} />
        <RecommendationRoadmap P={P} roadmap={roadmap} />
      </div>
    </CardShell>
  );
}

