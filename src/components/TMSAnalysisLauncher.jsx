import React, { useEffect, useState } from "react";

import { healthCheck, runAnalysis, uploadAndRunAnalysis } from "../services/api";

export default function TMSAnalysisLauncher({
  apiBase,
  onResult,
  onToast,
  theme,
  operatorName,
  stationName,
  scenarioName,
  initialVideoPath,
}) {
  const [file, setFile] = useState(null);
  const [videoPath, setVideoPath] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  const palette = {
    border: theme?.border || "#d6e5ee",
    card: theme?.card || "#ffffff",
    ink: theme?.ink || "#102231",
    muted: theme?.muted || "#607d92",
    accent: theme?.accent || "#0ea5e9",
    success: theme?.success || "#16a34a",
    danger: theme?.danger || "#dc2626",
  };

  function notify(message, type = "info") {
    onToast?.({ message, type });
  }

  useEffect(() => {
    if (!initialVideoPath) return;
    setVideoPath((current) => current || initialVideoPath);
  }, [initialVideoPath]);

  async function checkBackend() {
    setStatus("Checking backend...");
    try {
      const response = await healthCheck(apiBase);
      setStatus("Backend reachable.");
      notify("Backend reachable.", "success");
      return response;
    } catch (error) {
      setStatus("Backend not reachable.");
      notify("Backend not reachable.", "error");
      throw error;
    }
  }

  async function handleUpload() {
    if (!file) {
      alert("Select a video first.");
      return;
    }

    setLoading(true);
    setStatus("Uploading and analyzing...");

    try {
      const response = await uploadAndRunAnalysis(
        file,
        {
          operator: operatorName || "desktop-operator",
          station: stationName || "desktop-station",
          scenario: scenarioName || "desktop-workspace",
        },
        apiBase
      );

      setResult(response);
      onResult?.(response);
      setStatus("Analysis complete.");
      notify("Upload and analysis complete.", "success");
    } catch (error) {
      setStatus(`Error: ${error.message}`);
      notify(`Upload failed: ${error.message}`, "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleRunPath() {
    if (!videoPath) {
      alert("Enter a backend video path first.");
      return;
    }

    setLoading(true);
    setStatus("Running analysis from backend path...");

    try {
      const response = await runAnalysis(
        {
          video_path: videoPath,
          operator: operatorName || "desktop-operator",
          station: stationName || "desktop-station",
          scenario: scenarioName || "desktop-workspace",
        },
        apiBase
      );

      setResult(response);
      onResult?.(response);
      setStatus("Analysis complete.");
      notify("Analysis from backend path complete.", "success");
    } catch (error) {
      setStatus(`Error: ${error.message}`);
      notify(`Run failed: ${error.message}`, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        padding: 20,
        border: `1px solid ${palette.border}`,
        borderRadius: 18,
        background: palette.card,
        color: palette.ink,
      }}
    >
      <h2 style={{ marginTop: 0, marginBottom: 14 }}>TMS Analysis Launcher</h2>

      <button
        onClick={checkBackend}
        style={{
          padding: "10px 14px",
          borderRadius: 12,
          border: `1px solid ${palette.accent}`,
          background: `${palette.accent}12`,
          color: palette.accent,
          cursor: "pointer",
          fontWeight: 700,
        }}
      >
        Check Backend
      </button>

      <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <input type="file" accept="video/*" onChange={(event) => setFile(event.target.files?.[0] || null)} />
        <button
          onClick={handleUpload}
          disabled={loading}
          style={{
            padding: "10px 14px",
            borderRadius: 12,
            border: `1px solid ${palette.accent}`,
            background: palette.accent,
            color: "#ffffff",
            cursor: loading ? "not-allowed" : "pointer",
            fontWeight: 700,
            opacity: loading ? 0.6 : 1,
          }}
        >
          Upload and Analyze
        </button>
      </div>

      <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="video_path from backend"
          value={videoPath}
          onChange={(event) => setVideoPath(event.target.value)}
          style={{
            flex: 1,
            minWidth: 260,
            padding: "10px 12px",
            borderRadius: 12,
            border: `1px solid ${palette.border}`,
            color: palette.ink,
            background: "#ffffff",
          }}
        />
        <button
          onClick={handleRunPath}
          disabled={loading}
          style={{
            padding: "10px 14px",
            borderRadius: 12,
            border: `1px solid ${palette.border}`,
            background: "#f8fbfd",
            color: palette.ink,
            cursor: loading ? "not-allowed" : "pointer",
            fontWeight: 700,
            opacity: loading ? 0.6 : 1,
          }}
        >
          Run from Path
        </button>
      </div>

      <div style={{ marginTop: 12, color: palette.muted, fontSize: 14 }}>
        <strong style={{ color: palette.ink }}>Status:</strong> {status || "Idle"}
      </div>

      {result ? (
        <pre
          style={{
            marginTop: 14,
            background: "#0f172a",
            color: "#d1fae5",
            padding: 12,
            borderRadius: 14,
            maxHeight: 320,
            overflow: "auto",
            fontSize: 12,
          }}
        >
          {JSON.stringify(result, null, 2)}
        </pre>
      ) : null}
    </div>
  );
}
