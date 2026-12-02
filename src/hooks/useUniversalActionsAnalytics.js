"use client";

import { useCallback, useEffect, useState } from "react";
import {
  analyzeUniversalActions,
  fetchUniversalActionsDemo,
  downloadUniversalActionsCsv,
} from "../services/universalActionsAnalyticsApi";

export function useUniversalActionsAnalytics(initialActions = null) {
  const [data, setData] = useState(null);
  const [actions, setActions] = useState(initialActions);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const run = useCallback(async (nextActions = actions) => {
    setLoading(true);
    setError("");

    try {
      const result = nextActions && nextActions.length
        ? await analyzeUniversalActions(nextActions)
        : await fetchUniversalActionsDemo();

      setData(result);
      return result;
    } catch (err) {
      setError(err?.message || "Universal actions analytics failed");
      return null;
    } finally {
      setLoading(false);
    }
  }, [actions]);

  const exportCsv = useCallback(async () => {
    await downloadUniversalActionsCsv(actions || []);
  }, [actions]);

  useEffect(() => {
    run(initialActions);
  }, []);

  return {
    data,
    actions,
    setActions,
    loading,
    error,
    run,
    exportCsv,
  };
}