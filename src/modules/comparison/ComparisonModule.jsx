"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";
import GapAnalysisModule from "../gap-analysis/GapAnalysisModule";
import ReferenceCarousel from "../../components/common/ReferenceCarousel";

export default function ComparisonModule(props) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const { analysis, comparison, leftAnalysis, rightAnalysis } = props || {};
  const refAnalysis = leftAnalysis || rightAnalysis || analysis || null;
  return (
    <>
      <GapAnalysisModule {...props} />
      <div style={{ marginTop: 16 }}>
        <ReferenceCarousel analysis={refAnalysis} screening={null} />
      </div>
    </>
  );
}

