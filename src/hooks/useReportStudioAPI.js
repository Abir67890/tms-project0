import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { resolveApiBase } from "../config/apiConfig";
import { createReportStudioClient } from "../services/reportStudioClient";
import {
  emptyReportStudioState,
  mapBodyHeatmap,
  mapFrameGallery,
  mapReportHistory,
  mapReportStudioReport,
  mapRoiCards,
  mapTimeline,
} from "../utils/reportStudioMapper";

export default function useReportStudioAPI(reportId, apiBase) {
  const base = useMemo(() => resolveApiBase(apiBase), [apiBase]);
  const clientRef = useRef(createReportStudioClient(base));

  const [report, setReport] = useState(emptyReportStudioState());
  const [frames, setFrames] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [heatmap, setHeatmap] = useState(mapBodyHeatmap({}));
  const [roi, setRoi] = useState(mapRoiCards({}));
  const [compareData, setCompareData] = useState(null);
  const [history, setHistory] = useState({ items: [], count: 0 });
  const [loading, setLoading] = useState({
    report: false,
    frames: false,
    timeline: false,
    heatmap: false,
    roi: false,
    history: false,
    compare: false,
  });
  const [errors, setErrors] = useState({});
  const [exportLoading, setExportLoading] = useState({
    pdf: false,
    word: false,
    ppt: false,
    html: false,
    json: false,
    powerbi: false,
    tables: false,
    bundle: false,
  });
  const [selectedChapter, setSelectedChapter] = useState("executive");
  const [selectedSegment, setSelectedSegment] = useState("");
  const [selectedFrame, setSelectedFrame] = useState(null);

  useEffect(() => {
    clientRef.current = createReportStudioClient(base);
  }, [base]);

  const safeSetLoading = useCallback((key, value) => {
    setLoading((current) => ({ ...current, [key]: value }));
  }, []);

  const safeSetError = useCallback((key, value) => {
    setErrors((current) => ({ ...current, [key]: value }));
  }, []);

  const loadHistory = useCallback(
    async (filters = {}) => {
      safeSetLoading("history", true);
      safeSetError("history", "");
      try {
        const payload = await clientRef.current.getReportHistory(filters);
        setHistory(mapReportHistory(payload));
      } catch (error) {
        safeSetError("history", String(error?.message || error || "Report history unavailable"));
      } finally {
        safeSetLoading("history", false);
      }
    },
    [safeSetError, safeSetLoading]
  );

  const loadReport = useCallback(
    async (targetReportId = reportId) => {
      if (!targetReportId) return null;
      safeSetLoading("report", true);
      safeSetError("report", "");
      try {
        const payload = await clientRef.current.getReport(targetReportId);
        const mapped = mapReportStudioReport(payload);
        setReport(mapped);
        setSelectedChapter((current) => current || mapped.metadata.chapterOrder?.[0] || "executive");
        return mapped;
      } catch (error) {
        setReport(emptyReportStudioState());
        safeSetError("report", String(error?.message || error || "Report unavailable"));
        return null;
      } finally {
        safeSetLoading("report", false);
      }
    },
    [reportId, safeSetError, safeSetLoading]
  );

  const loadFrames = useCallback(
    async (targetReportId = reportId) => {
      if (!targetReportId) return [];
      safeSetLoading("frames", true);
      safeSetError("frames", "");
      try {
        const payload = await clientRef.current.getReportFrames(targetReportId);
        const mapped = mapFrameGallery(payload);
        setFrames(mapped);
        return mapped;
      } catch (error) {
        setFrames([]);
        safeSetError("frames", String(error?.message || error || "Insufficient frame evidence"));
        return [];
      } finally {
        safeSetLoading("frames", false);
      }
    },
    [reportId, safeSetError, safeSetLoading]
  );

  const loadTimeline = useCallback(
    async (targetReportId = reportId) => {
      if (!targetReportId) return [];
      safeSetLoading("timeline", true);
      safeSetError("timeline", "");
      try {
        const payload = await clientRef.current.getReportTimeline(targetReportId);
        const mapped = mapTimeline(payload);
        setTimeline(mapped);
        return mapped;
      } catch (error) {
        setTimeline([]);
        safeSetError("timeline", String(error?.message || error || "Timeline data unavailable"));
        return [];
      } finally {
        safeSetLoading("timeline", false);
      }
    },
    [reportId, safeSetError, safeSetLoading]
  );

  const loadHeatmap = useCallback(
    async (targetReportId = reportId) => {
      if (!targetReportId) return mapBodyHeatmap({});
      safeSetLoading("heatmap", true);
      safeSetError("heatmap", "");
      try {
        const payload = await clientRef.current.getReportHeatmap(targetReportId);
        const mapped = mapBodyHeatmap(payload.heatmap || payload);
        setHeatmap(mapped);
        return mapped;
      } catch (error) {
        const empty = mapBodyHeatmap({});
        setHeatmap(empty);
        safeSetError("heatmap", String(error?.message || error || "Heatmap unavailable"));
        return empty;
      } finally {
        safeSetLoading("heatmap", false);
      }
    },
    [reportId, safeSetError, safeSetLoading]
  );

  const loadROI = useCallback(
    async (targetReportId = reportId) => {
      if (!targetReportId) return mapRoiCards({});
      safeSetLoading("roi", true);
      safeSetError("roi", "");
      try {
        const payload = await clientRef.current.getReportROI(targetReportId);
        const mapped = mapRoiCards(payload.roi || payload);
        setRoi(mapped);
        return mapped;
      } catch (error) {
        const empty = mapRoiCards({});
        setRoi(empty);
        safeSetError("roi", String(error?.message || error || "ROI unavailable"));
        return empty;
      } finally {
        safeSetLoading("roi", false);
      }
    },
    [reportId, safeSetError, safeSetLoading]
  );

  const refreshAll = useCallback(
    async (targetReportId = reportId) => {
      if (!targetReportId) return;
      await Promise.all([
        loadReport(targetReportId),
        loadFrames(targetReportId),
        loadTimeline(targetReportId),
        loadHeatmap(targetReportId),
        loadROI(targetReportId),
      ]);
    },
    [loadFrames, loadHeatmap, loadROI, loadReport, loadTimeline, reportId]
  );

  const runCompare = useCallback(
    async (payload) => {
      safeSetLoading("compare", true);
      safeSetError("compare", "");
      try {
        const result = await clientRef.current.compareReports(payload);
        setCompareData(result);
        return result;
      } catch (error) {
        setCompareData(null);
        safeSetError("compare", String(error?.message || error || "Comparison requires two reports"));
        return null;
      } finally {
        safeSetLoading("compare", false);
      }
    },
    [safeSetError, safeSetLoading]
  );

  const runExport = useCallback(
    async (type, executor) => {
      if (!reportId) return null;
      setExportLoading((current) => ({ ...current, [type]: true }));
      safeSetError(`export_${type}`, "");
      try {
        return await executor(reportId);
      } catch (error) {
        safeSetError(`export_${type}`, String(error?.message || error || `Export ${type} failed`));
        return null;
      } finally {
        setExportLoading((current) => ({ ...current, [type]: false }));
      }
    },
    [reportId, safeSetError]
  );

  const exportPDF = useCallback(() => runExport("pdf", clientRef.current.exportReportPDF), [runExport]);
  const exportWord = useCallback(() => runExport("word", clientRef.current.exportReportWord), [runExport]);
  const exportPPT = useCallback(() => runExport("ppt", clientRef.current.exportReportPPT), [runExport]);
  const exportHTML = useCallback(() => runExport("html", clientRef.current.exportReportHTML), [runExport]);
  const exportJSON = useCallback(() => runExport("json", clientRef.current.exportReportJson), [runExport]);
  const exportPowerBI = useCallback(() => runExport("powerbi", clientRef.current.exportReportPowerBi), [runExport]);
  const exportTables = useCallback(() => runExport("tables", clientRef.current.exportReportTables), [runExport]);
  const exportBundle = useCallback(() => runExport("bundle", clientRef.current.exportReportBundle), [runExport]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    if (!reportId) return;
    refreshAll(reportId);
  }, [refreshAll, reportId]);

  return {
    report,
    frames,
    timeline,
    heatmap,
    roi,
    compareData,
    history,
    loading,
    errors,
    exportLoading,
    loadReport,
    refreshAll,
    loadHistory,
    runCompare,
    exportPDF,
    exportWord,
    exportPPT,
    exportHTML,
    exportJSON,
    exportPowerBI,
    exportTables,
    exportBundle,
    selectedChapter,
    setSelectedChapter,
    selectedSegment,
    setSelectedSegment,
    selectedFrame,
    setSelectedFrame,
  };
}
