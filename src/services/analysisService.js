import { createApiClient } from "./apiClient";

function analysisPath(analysisId, suffix = "") {
  return `/analysis/${analysisId}${suffix}`;
}

export function createAnalysisService(apiBase) {
  const api = createApiClient(apiBase);

  return {
    runTmsScreening(payload) {
      return api.post("/analysis/tms-screening", payload, 30000);
    },
    runGapAnalysis(payload) {
      return api.post("/analysis/gap-analysis", payload, 30000);
    },
    runFatigueDrift(payload) {
      return api.post("/analysis/fatigue-drift", payload, 30000);
    },
    runPsychosocialOverlay(payload) {
      return api.post("/analysis/psychosocial-overlay", payload, 30000);
    },
    runComparePrescribedVsReal(payload) {
      return api.post("/analysis/compare-prescribed-vs-real", payload, 30000);
    },
    runRoi(payload) {
      return api.post("/analysis/roi", payload, 30000);
    },
    runScientificSuite(payload) {
      return api.post("/analysis/scientific-suite", payload, 35000);
    },
    runFiveDimensionSuite(payload) {
      return api.post("/analysis/5d-suite", payload, 35000);
    },
    fetchScientificBundle(analysisId) {
      return api.get(analysisPath(analysisId, "/scientific-bundle"), 30000);
    },
    fetchFiveDimensionSuite(analysisId) {
      return api.get(analysisPath(analysisId, "/5d-suite"), 30000);
    },
    fetchRealTimeAlerts(analysisId) {
      return api.get(analysisPath(analysisId, "/real-time-alerts"), 15000);
    },
    fetchReportManifest(analysisId) {
      return api.get(analysisPath(analysisId, "/report-manifest"), 15000);
    },
    fetchScreening(analysisId) {
      return api.get(analysisPath(analysisId, "/screening"), 15000);
    },
    fetchGapAnalysis(analysisId) {
      return api.get(analysisPath(analysisId, "/gap"), 15000);
    },
    fetchAnnotatedMedia(analysisId) {
      return api.get(analysisPath(analysisId, "/annotated-media"), 20000);
    },
    fetchPowerBiExport(analysisId) {
      return api.get(analysisPath(analysisId, "/powerbi-export"), 20000);
    },
    fetchVideoDashboard(analysisId) {
      return api.get(analysisPath(analysisId, "/video-dashboard"), 20000);
    },
    fetchDashboard(analysisId) {
      return api.get(analysisPath(analysisId, "/dashboard"), 20000);
    },
    fetchDashboardFrames(analysisId, segment) {
      const query = segment ? `?segment=${encodeURIComponent(segment)}` : "";
      return api.get(`${analysisPath(analysisId, "/frames")}${query}`, 20000);
    },
    fetchDashboardTimeline(analysisId) {
      return api.get(analysisPath(analysisId, "/timeline"), 20000);
    },
    fetchRiskFactors(analysisId) {
      return api.get(analysisPath(analysisId, "/factors"), 15000);
    },
    fetchHealthEffects(analysisId) {
      return api.get(analysisPath(analysisId, "/health-effects"), 15000);
    },
    fetchPrevention(analysisId) {
      return api.get(analysisPath(analysisId, "/prevention"), 15000);
    },
    fetchWorkflow(analysisId) {
      return api.get(analysisPath(analysisId, "/workflow"), 15000);
    },
    fetchBioFatigue(analysisId) {
      return api.get(analysisPath(analysisId, "/bio-fatigue"), 15000);
    },
    fetchCircadian(analysisId) {
      return api.get(analysisPath(analysisId, "/circadian"), 15000);
    },
    fetchMicroRecovery(analysisId) {
      return api.get(analysisPath(analysisId, "/micro-recovery"), 15000);
    },
    fetchNeuroPrecision(analysisId) {
      return api.get(analysisPath(analysisId, "/neuro-precision"), 15000);
    },
    fetchVariability(analysisId) {
      return api.get(analysisPath(analysisId, "/variability"), 15000);
    },
    fetchRoiLab(analysisId) {
      return api.get(analysisPath(analysisId, "/roi-lab"), 15000);
    },
    fetchCausalGraph(analysisId) {
      return api.get(analysisPath(analysisId, "/causal-graph"), 15000);
    },
    fetchWeakSignals(analysisId) {
      return api.get(analysisPath(analysisId, "/weak-signals"), 15000);
    },
    fetchSocioBiomech(analysisId) {
      return api.get(analysisPath(analysisId, "/socio-biomech"), 15000);
    },
    fetchMemoryCore(analysisId) {
      return api.get(analysisPath(analysisId, "/memory-core"), 15000);
    },
    fetchAdaptiveCockpit(analysisId) {
      return api.get(analysisPath(analysisId, "/adaptive-cockpit"), 15000);
    },
    fetchPublicationDraft(analysisId) {
      return api.get(analysisPath(analysisId, "/publication"), 15000);
    },
    fetchCompensation(analysisId) {
      return api.get(analysisPath(analysisId, "/compensation"), 15000);
    },
    fetchForecast(analysisId) {
      return api.get(analysisPath(analysisId, "/forecast"), 15000);
    },
    fetchDigitalTwin(analysisId) {
      return api.get(analysisPath(analysisId, "/digital-twin"), 15000);
    },
    fetchNervousSystem(analysisId) {
      return api.get(analysisPath(analysisId, "/nervous-system"), 20000);
    },
    ingestNeuralSignal(payload) {
      return api.post("/api/v1/neural/signals/ingest", payload, 20000);
    },
    stabilizeHomeostasis(payload) {
      return api.post("/api/v1/homeostasis/stabilize", payload, 20000);
    },
    runGovernanceReallocation(payload) {
      return api.post("/api/v1/governance/reallocate", payload, 20000);
    },
    runStrategyForge(payload) {
      return api.post("/api/v1/strategy/forge", payload, 20000);
    },
    runSimulationSandbox(payload) {
      return api.post("/api/v1/simulation/run", payload, 20000);
    },
    propagateNeuralSignals(payload) {
      return api.post("/api/v1/neural/propagate", payload, 20000);
    },
    fetchOperationSheets(station) {
      const query = station ? `?station=${encodeURIComponent(station)}` : "";
      return api.get(`/api/v1/operation-sheets${query}`, 15000);
    },
    saveOperationSheet(payload) {
      return api.post("/api/v1/operation-sheets", payload, 15000);
    },
    fetchOperationSheet(sheetId, version) {
      const query = version ? `?version=${encodeURIComponent(version)}` : "";
      return api.get(`/api/v1/operation-sheets/${encodeURIComponent(sheetId)}${query}`, 15000);
    },
    applyOperationSheet(analysisId, payload) {
      return api.post(`${analysisPath(analysisId, "/operation-sheet/apply")}`, payload, 15000);
    },
    fetchAppliedOperationSheet(analysisId) {
      return api.get(analysisPath(analysisId, "/operation-sheet"), 15000);
    },
    fetchWorkspaceComparison(analysisId) {
      return api.get(`/api/v1/workspace/comparisoderivednalysis/${encodeURIComponent(analysisId)}`, 20000);
    },
    runWorkspaceComparison(payload) {
      return api.post("/api/v1/workspace/comparison/run", payload, 20000);
    },
    fetchWorkspaceComparisonBi(analysisId) {
      return api.get(`/api/v1/workspace/comparisoderivednalysis/${encodeURIComponent(analysisId)}/export/bi`, 20000);
    },
  };
}

