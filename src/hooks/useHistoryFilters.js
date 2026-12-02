import { useDeferredValue, useMemo, useState } from "react";

export default function useHistoryFilters(historyItems) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const filteredHistory = useMemo(() => {
    const source = Array.isArray(historyItems) ? historyItems : [];
    const needle = String(deferredQuery || "").trim().toLowerCase();
    if (!needle) return source;
    return source.filter((item) => {
      const summary = `${item?.operator || ""} ${item?.station || ""} ${item?.scenario || ""} ${item?.id || ""}`.toLowerCase();
      return summary.includes(needle);
    });
  }, [deferredQuery, historyItems]);

  return {
    query,
    setQuery,
    filteredHistory,
  };
}
