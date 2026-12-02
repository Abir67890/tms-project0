"use client";
import { useTMSVideo } from "../../../store/TMSVideoContext";
import { useMemo } from "react";
import { enrichTask, computeGlobalMetrics } from "../services/prescritReelCalculator";
import {
  buildCauseDistribution,
  buildPhaseSummaries,
  buildTopGapTasks,
} from "../services/prescritReelAggregations";

export default function usePrescritReelAnalysis(rows = []) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const enrichedTasks = useMemo(() => rows.map(enrichTask), [rows]);

  const globalMetrics = useMemo(() => computeGlobalMetrics(rows), [rows]);

  const phaseSummaries = useMemo(
    () => buildPhaseSummaries(enrichedTasks),
    [enrichedTasks]
  );

  const topGapTasks = useMemo(
    () => buildTopGapTasks(enrichedTasks, 5),
    [enrichedTasks]
  );

  const causeDistribution = useMemo(
    () => buildCauseDistribution(enrichedTasks),
    [enrichedTasks]
  );

  return {
    enrichedTasks,
    globalMetrics,
    phaseSummaries,
    topGapTasks,
    causeDistribution,
  };
}
