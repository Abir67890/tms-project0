import { startTransition, useCallback, useEffect, useRef, useState } from "react";

import { resolveApiBase } from "../config/apiConfig";
import { createAnalysisService } from "../services/analysisService";

export default function useAnalysisRunner(apiBase) {
  const base = resolveApiBase(apiBase);
  const serviceRef = useRef(createAnalysisService(base));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [suite, setSuite] = useState(null);

  useEffect(() => {
    serviceRef.current = createAnalysisService(resolveApiBase(apiBase));
  }, [apiBase]);

  const run = useCallback(async (payload) => {
    setLoading(true);
    setError("");

    try {
      const shared = payload?.analysis_id ? { analysis_id: payload.analysis_id } : { observed: payload?.observed || {} };
      const psychosocial = payload?.psychosocial || {};
      const [bundle, screening, gapAnalysis, fatigueDrift, psychosocialOverlay, comparison] = await Promise.all([
        serviceRef.current.runScientificSuite(payload),
        serviceRef.current.runTmsScreening({
          ...shared,
          frequency: payload?.observed?.frequency_per_min ?? undefined,
          duration: payload?.observed?.duration_sec ?? undefined,
          task_context: psychosocial,
        }),
        serviceRef.current.runGapAnalysis({
          ...shared,
          operation_sheet: payload?.operation_sheet || {},
          psychosocial_context: psychosocial,
        }),
        serviceRef.current.runFatigueDrift({
          ...shared,
          task_context: psychosocial,
        }),
        serviceRef.current.runPsychosocialOverlay({
          ...shared,
          operation_sheet: payload?.operation_sheet || {},
          ...psychosocial,
        }),
        serviceRef.current.runComparePrescribedVsReal({
          ...shared,
          operation_sheet: payload?.operation_sheet || {},
          psychosocial_context: psychosocial,
        }),
      ]);

      const merged = {
        bundle,
        screening,
        gapAnalysis,
        fatigueDrift,
        psychosocialOverlay,
        comparison,
        roi: bundle?.roi || bundle?.report_sections?.roi || null,
        roadmap: bundle?.roadmap || bundle?.report_sections?.roadmap || null,
        fiveDimensions: bundle?.five_dimensions || bundle?.report_sections?.five_dimensions || null,
        alerts: bundle?.real_time_alerts || bundle?.report_sections?.real_time_alerts || null,
        userModes: bundle?.user_modes || bundle?.report_sections?.user_modes || null,
      };

      startTransition(() => {
        setSuite(merged);
      });
      return merged;
    } catch (nextError) {
      const message = String(nextError?.message || nextError || "Scientific suite failed");
      setError(message);
      throw nextError;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    suite,
    setSuite,
    run,
  };
}
