"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import { useEffect, useState } from "react";

import { FutureGrid } from "../../components/dashboard/FutureEvidencePanels";
import useVideoDashboard from "../../hooks/useVideoDashboard";

function metricRow(label, value) {
  return (
    <div
      key={label}
      style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 12 }}
    >
      <span style={{ color: "var(--desktop-text-secondary)" }}>{label}</span>
      <span style={{ color: "#fafafa", fontWeight: 700, textAlign: "right" }}>
        {value ?? "not measured"}
      </span>
    </div>
  );
}

function metricBlock(items) {
  return <div style={{ display: "grid", gap: 8 }}>{items.filter(Boolean)}</div>;
}

function listBlock(items, emptyLabel = "No observed evidence.") {
  const normalized = (items || []).filter(Boolean);
  if (!normalized.length) {
    return (
      <div style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>
        {emptyLabel}
      </div>
    );
  }
  return (
    <div style={{ display: "grid", gap: 6, fontSize: 12, color: "#fafafa" }}>
      {normalized.map((item, index) => (
        <div
          key={`${index}-${typeof item === "string" ? item : item?.label || item?.title || "item"}`}
          style={{ lineHeight: 1.5 }}
        >
          {typeof item === "string" ? item : item?.label || item?.title || JSON.stringify(item)}
        </div>
      ))}
    </div>
  );
}

function recommendationBlock(recommendations) {
  const normalized = (recommendations || []).map((item) => {
    if (typeof item === "string") return item;
    const label = item?.label || item?.title;
    const gain = item?.expected_gain ? ` (${item.expected_gain})` : "";
    return label ? `${label}${gain}` : null;
  });
  return listBlock(normalized, "No measured micro-recovery evidence.");
}

function favoriteBlock(items) {
  const normalized = (items || []).map((item) => {
    if (!item) return null;
    const name = item?.label || item?.page || item?.route || item?.title || "View";
    const count = item?.count ?? item?.uses;
    return count != null ? `${name} | ${count}` : name;
  });
  return listBlock(normalized, "No adaptive cockpit evidence.");
}

function hasMeaningfulData(moduleData) {
  if (!moduleData || typeof moduleData !== "object") return false;
  return Object.entries(moduleData).some(([key, value]) => {
    if (key === "status" || key === "reason") return false;
    if (Array.isArray(value)) return value.length > 0;
    return value !== null && value !== undefined && value !== "";
  });
}

function sanitizeModule(moduleData, reason) {
  if (!hasMeaningfulData(moduleData)) {
    return {
      status: "unavailable",
      reason,
    };
  }

  return {
    ...moduleData,
    status: moduleData?.status || "ready",
  };
}

export default function FutureEvidenceModule({ apiBase, analysisId, bundle: providedBundle }) {
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
  const { bundle: fetchedBundle, loading, error } = useVideoDashboard(
    apiBase,
    analysisId,
    !providedBundle
  );
  const [future, setFuture] = useState({});
  const bundle = providedBundle || fetchedBundle;

  useEffect(() => {
    if (!bundle) return;
    setFuture({
      bio_fatigue: bundle?.bio_fatigue,
      circadian: bundle?.circadian,
      micro_recovery: bundle?.micro_recovery,
      neuro_precision: bundle?.neuro_precision,
      variability: bundle?.variability,
      roi_lab: bundle?.roi_lab,
      causal_graph: bundle?.causal_graph,
      weak_signals: bundle?.weak_signals,
      socio_biomech: bundle?.socio_biomech,
      memory_core: bundle?.memory_core,
      adaptive_cockpit: bundle?.adaptive_cockpit,
      publication: bundle?.publication,
      compensation: bundle?.compensation,
      forecast: bundle?.forecast,
      digital_twin: bundle?.digital_twin,
    });
  }, [bundle]);

  const futureData = {
    bio_fatigue: sanitizeModule(
      future?.bio_fatigue,
      "No measured bio-fatigue output has been produced yet."
    ),
    circadian: sanitizeModule(
      future?.circadian,
      "No measured circadian evidence is available yet."
    ),
    micro_recovery: sanitizeModule(
      future?.micro_recovery,
      "No measured micro-recovery recommendation is available yet."
    ),
    neuro_precision: sanitizeModule(
      future?.neuro_precision,
      "No measured neuro-precision signal is available yet."
    ),
    human_variability: sanitizeModule(
      future?.variability,
      "No measured human variability signal is available yet."
    ),
    roi_lab: sanitizeModule(
      future?.roi_lab,
      "No measured ROI lab output is available yet."
    ),
    causal_graph: sanitizeModule(
      future?.causal_graph,
      "No measured causal graph has been generated yet."
    ),
    weak_signals: sanitizeModule(
      future?.weak_signals,
      "No weak measured signal has been detected yet."
    ),
    socio_biomech: sanitizeModule(
      future?.socio_biomech,
      "No socio-biomechanical convergence evidence is available yet."
    ),
    memory_core: sanitizeModule(
      future?.memory_core,
      "No measured memory pattern has been loaded yet."
    ),
    cockpit_evolution: sanitizeModule(
      future?.adaptive_cockpit,
      "No adaptive cockpit evidence is available yet."
    ),
    publication: sanitizeModule(
      future?.publication,
      "No measured publication scaffold is available yet."
    ),
    compensation: sanitizeModule(
      future?.compensation,
      "No measured compensation pattern is available yet."
    ),
    future_risk: sanitizeModule(
      future?.forecast,
      "No measured future risk trajectory is available yet."
    ),
    digital_twin: sanitizeModule(
      future?.digital_twin,
      "No measured digital twin scenario is available yet."
    ),
  };

  const panels = [
    {
      title: "Bio-Fatigue Digital Physiology Engine",
      data: futureData.bio_fatigue,
      render: (data) =>
        metricBlock([
          metricRow("Recovery debt", data?.recovery_debt),
          metricRow("End-of-shift overload", data?.end_of_shift_overload),
          metricRow("Timeline points", data?.fatigue_timeline?.length ?? 0),
          metricRow(
            "Optimal micro-break windows",
            data?.optimal_micro_breaks?.length ?? 0
          ),
        ]),
    },
    {
      title: "Circadian Ergonomics Risk Engine",
      data: futureData.circadian,
      render: (data) =>
        metricBlock([
          metricRow("Current hour", data?.current_hour),
          metricRow("Circadian risk", data?.circadian_risk),
          metricRow("Best rotation window", data?.best_rotation_window),
          metricRow("Observed hourly points", data?.heatmap?.length ?? 0),
        ]),
    },
    {
      title: "Adaptive Micro-Recovery Optimizer",
      data: futureData.micro_recovery,
      render: (data) => recommendationBlock(data?.recommendations),
    },
    {
      title: "Neuro-Precision Strain Coupler",
      data: futureData.neuro_precision,
      render: (data) =>
        metricBlock([
          metricRow("Coupled risk", data?.coupled_risk),
          metricRow("Severity", data?.severity),
        ]),
    },
    {
      title: "Human Variability Adaptive Model",
      data: futureData.human_variability,
      render: (data) =>
        metricBlock([
          metricRow("Morphology-fit score", data?.morphology_fit_score),
          metricRow("Preferred height", data?.personalization?.preferred_height),
          metricRow("Preferred cadence", data?.personalization?.preferred_cadence),
        ]),
    },
    {
      title: "Prevention Economic & Human ROI Lab",
      data: futureData.roi_lab,
      render: (data) =>
        metricBlock([
          metricRow("ROI 30 days", data?.roi_30),
          metricRow("ROI 90 days", data?.roi_90),
          metricRow("ROI 365 days", data?.roi_365),
          metricRow("Break-even point", data?.break_even),
        ]),
    },
    {
      title: "Causal Ergonomic Intelligence Graph",
      data: futureData.causal_graph,
      render: (data) =>
        metricBlock([
          metricRow("Nodes", data?.nodes?.length ?? 0),
          metricRow("Links", data?.links?.length ?? 0),
        ]),
    },
    {
      title: "Weak Signal TMS Emergence Detector",
      data: futureData.weak_signals,
      render: (data) => listBlock(data?.signals, "No weak signal currently evidenced."),
    },
    {
      title: "Socio-Biomechanical Convergence Engine",
      data: futureData.socio_biomech,
      render: (data) =>
        metricBlock([
          metricRow("Convergence severity score", data?.convergence_score),
          metricRow("Severity", data?.severity),
        ]),
    },
    {
      title: "Ergo Scientific Memory Core",
      data: futureData.memory_core,
      render: (data) => listBlock(data?.patterns, "No institutional memory loaded."),
    },
    {
      title: "Adaptive Genius Cockpit Evolution",
      data: futureData.cockpit_evolution,
      render: (data) => favoriteBlock(data?.favorites || data?.recommendations),
    },
    {
      title: "Research-to-Publication AI Builder",
      data: futureData.publication,
      render: (data) =>
        listBlock(
          (data?.sections || []).map((item) => item?.title || item),
          "No publication scaffold available."
        ),
    },
    {
      title: "Compensation Emergence Engine",
      data: futureData.compensation,
      render: (data) => (
        <div style={{ display: "grid", gap: 8 }}>
          {metricRow("Adaptive strategy score", data?.adaptive_strategy_score)}
          {listBlock(
            (data?.compensations || []).map(
              (item) => `${item?.label || item?.type} | ${item?.balance || "not measured"}`
            ),
            "No compensation pattern evidenced."
          )}
        </div>
      ),
    },
    {
      title: "TMS Future Risk Forecast Engine",
      data: futureData.future_risk,
      render: (data) =>
        metricBlock([
          metricRow("Forecast points", data?.trajectory?.length ?? 0),
          metricRow("Status", data?.status),
        ]),
    },
    {
      title: "Industrial Human Digital Twin Prevention Layer",
      data: futureData.digital_twin,
      render: (data) =>
        metricBlock([
          metricRow("Before scenario", data?.before ? "ready" : "not measured"),
          metricRow("After scenario", data?.after ? "ready" : "not measured"),
          metricRow("Status", data?.status),
        ]),
    },
  ];

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "grid", gap: 4 }}>
        <div style={{ fontSize: 16, fontWeight: 800, color: "#fafafa" }}>
          Revolutionary Expansion Layer
        </div>
        <div
          style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}
        >
          These panels stay locked to measured cockpit outputs. If a module has no
          real scientific payload, it remains empty instead of fabricating scores.
        </div>
      </div>
      {!providedBundle && loading ? (
        <div style={{ color: "var(--desktop-text-secondary)" }}>
          Loading future evidence...
        </div>
      ) : null}
      {!providedBundle && error ? (
        <div style={{ color: "#ffb06b" }}>{error}</div>
      ) : null}
      <FutureGrid panels={panels} />
    </div>
  );
}
