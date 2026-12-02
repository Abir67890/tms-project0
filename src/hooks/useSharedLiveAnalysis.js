"use client";

import { useEffect, useMemo, useState } from "react";
import { resolveApiBase } from "../config/apiConfig";
import { getAnalysisHistory } from "../services/api";
import { useTMSVideo } from "../store/TMSVideoContext";
import {
  buildQualityLiveDataset,
  buildScientificSharedContext,
  readSharedScientificContextFromStorage,
  writeSharedScientificContextToStorage,
} from "../utils/liveAnalysisTransforms";

export default function useSharedLiveAnalysis(apiBaseOverride) {
  const { videoState, hasAnalysis } = useTMSVideo();
  const [sharedContext, setSharedContext] = useState(() =>
    buildScientificSharedContext(readSharedScientificContextFromStorage() || {})
  );
  const [historyItems, setHistoryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const apiBase = resolveApiBase(apiBaseOverride);

  const providerContext = useMemo(
    () => (hasAnalysis ? buildScientificSharedContext(videoState) : buildScientificSharedContext({})),
    [hasAnalysis, videoState]
  );
  const serializedProviderContext = JSON.stringify(providerContext);

  useEffect(() => {
    if (!providerContext.hasData) return;
    const synced = writeSharedScientificContextToStorage(providerContext);
    setSharedContext(synced);
  }, [serializedProviderContext]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const handleScientificContext = (event) => {
      const nextPayload =
        event?.detail ||
        window.__ERGO_SCIENTIFIC_CONTEXT__ ||
        readSharedScientificContextFromStorage() ||
        {};
      const normalized = buildScientificSharedContext(nextPayload);

      if (normalized.hasData) {
        setSharedContext(normalized);
      }
    };

    handleScientificContext();
    window.addEventListener("ergo:scientific-context", handleScientificContext);

    return () => {
      window.removeEventListener("ergo:scientific-context", handleScientificContext);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      setLoading(true);

      try {
        const payload = await getAnalysisHistory({ limit: 12, offset: 0 }, apiBase);
        if (cancelled) return;

        const items = Array.isArray(payload?.items) ? payload.items : [];
        setHistoryItems(items);

        if (items.length) {
          const normalized = buildScientificSharedContext(items[0]);
          setSharedContext((previous) => {
            if (previous?.hasData) {
              return previous;
            }

            writeSharedScientificContextToStorage(normalized);
            return normalized;
          });
        }
      } catch {
        if (!cancelled) {
          setHistoryItems([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadHistory();

    return () => {
      cancelled = true;
    };
  }, [apiBase]);

  const dataset = useMemo(
    () => buildQualityLiveDataset({ context: sharedContext, historyItems }),
    [sharedContext, historyItems]
  );

  return {
    ...dataset,
    loading,
    sharedContext: dataset.meta.sharedContext,
  };
}
