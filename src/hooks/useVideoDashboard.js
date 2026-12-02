import { useEffect, useRef, useState } from "react";

import { resolveApiBase } from "../config/apiConfig";
import { createAnalysisService } from "../services/analysisService";

export default function useVideoDashboard(apiBase, analysisId, enabled = true) {
  const base = resolveApiBase(apiBase);
  const serviceRef = useRef(createAnalysisService(base));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [bundle, setBundle] = useState(null);

  useEffect(() => {
    serviceRef.current = createAnalysisService(resolveApiBase(apiBase));
  }, [apiBase]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!enabled) {
        setLoading(false);
        setError("");
        setBundle(null);
        return;
      }

      if (!analysisId) {
        setBundle(null);
        setError("");
        return;
      }

      setLoading(true);
      setError("");
      try {
        const [
          dashboard,
          screeningRes,
          gapRes,
          factorsRes,
          healthRes,
          preventionRes,
          workflowRes,
          forecastRes,
          digitalTwinRes,
          bioRes,
          circRes,
          microRes,
          neuroRes,
          varRes,
          roiRes,
          causalRes,
          weakRes,
          socioRes,
          memoryRes,
          cockpitRes,
          publicationRes,
          compensationRes,
          nervousSystemRes,
        ] = await Promise.all([
          serviceRef.current.fetchDashboard(analysisId),
          serviceRef.current.fetchScreening(analysisId).catch(() => null),
          serviceRef.current.fetchGapAnalysis(analysisId).catch(() => null),
          serviceRef.current.fetchRiskFactors(analysisId).catch(() => null),
          serviceRef.current.fetchHealthEffects(analysisId).catch(() => null),
          serviceRef.current.fetchPrevention(analysisId).catch(() => null),
          serviceRef.current.fetchWorkflow(analysisId).catch(() => null),
          serviceRef.current.fetchForecast?.(analysisId)?.catch?.(() => null) || serviceRef.current.fetchForecast?.(analysisId) || null,
          serviceRef.current.fetchDigitalTwin?.(analysisId)?.catch?.(() => null) || serviceRef.current.fetchDigitalTwin?.(analysisId) || null,
          serviceRef.current.fetchBioFatigue(analysisId).catch(() => null),
          serviceRef.current.fetchCircadian(analysisId).catch(() => null),
          serviceRef.current.fetchMicroRecovery(analysisId).catch(() => null),
          serviceRef.current.fetchNeuroPrecision(analysisId).catch(() => null),
          serviceRef.current.fetchVariability(analysisId).catch(() => null),
          serviceRef.current.fetchRoiLab(analysisId).catch(() => null),
          serviceRef.current.fetchCausalGraph(analysisId).catch(() => null),
          serviceRef.current.fetchWeakSignals(analysisId).catch(() => null),
          serviceRef.current.fetchSocioBiomech(analysisId).catch(() => null),
          serviceRef.current.fetchMemoryCore(analysisId).catch(() => null),
          serviceRef.current.fetchAdaptiveCockpit(analysisId).catch(() => null),
          serviceRef.current.fetchPublicationDraft(analysisId).catch(() => null),
          serviceRef.current.fetchCompensation(analysisId).catch(() => null),
          serviceRef.current.fetchNervousSystem(analysisId).catch(() => null),
        ]);

        if (cancelled) return;

        const merged = {
          ...dashboard,
          screening: screeningRes?.screening || dashboard?.screening,
          screening_status: screeningRes?.status || dashboard?.status,
          gap_analysis: gapRes?.gap_analysis || dashboard?.gap_analysis,
          gap_status: gapRes?.status || dashboard?.status,
          factors: factorsRes,
          health_effects: healthRes,
          prevention: preventionRes,
          workflow: workflowRes,
          forecast: forecastRes,
          digital_twin: digitalTwinRes,
          bio_fatigue: bioRes,
          circadian: circRes,
          micro_recovery: microRes,
          neuro_precision: neuroRes,
          variability: varRes,
          roi_lab: roiRes,
          causal_graph: causalRes,
          weak_signals: weakRes,
          socio_biomech: socioRes,
          memory_core: memoryRes,
          adaptive_cockpit: cockpitRes,
          publication: publicationRes,
          compensation: compensationRes,
          nervous_system: nervousSystemRes,
        };
        setBundle(merged);
      } catch (nextError) {
        if (!cancelled) {
          setError(String(nextError?.message || nextError || "Dashboard loading failed"));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [analysisId, enabled]);

  return {
    loading,
    error,
    bundle,
    setBundle,
  };
}
