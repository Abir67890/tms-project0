"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";
import DeltaBarChart from "../../components/charts/DeltaBarChart";
import GapSeverityMatrix from "../../components/comparison/GapSeverityMatrix";
import PrescribedVsRealPanel from "../../components/comparison/PrescribedVsRealPanel";
import CardShell from "../../components/common/CardShell";
import OperationSheetDeltaBoard from "../../components/gap-analysis/OperationSheetDeltaBoard";
import { resolveApiBase } from "../../config/apiConfig";

function ActionButton({ P, children, onClick, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "8px 10px",
        borderRadius: 10,
        border: `1px solid ${P.borderGlow}`,
        background: `${P.bgSecondary}66`,
        color: disabled ? P.textMuted : P.textSecondary,
        cursor: disabled ? "not-allowed" : "pointer",
        fontWeight: 700,
        opacity: disabled ? 0.6 : 1,
      }}
    >
      {children}
    </button>
  );
}

export default function GapAnalysisModule({ P, gapAnalysis, comparison, analysisId, apiBase, pushToast }) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const payload = comparison?.gap_rows || comparison?.gap_table ? comparison : gapAnalysis?.gap_analysis || gapAnalysis;
  const deltas = payload?.deltas || payload?.delta || {};
  const resolvedApiBase = resolveApiBase(apiBase);
  const exportBase = analysisId ? `${resolvedApiBase}/api/v1/workspace/comparisoderivednalysis/${encodeURIComponent(analysisId)}` : null;
  const deltaItems = [
    { label: "Cycle delta", value: deltas?.cycle_time_delta_sec ?? deltas?.cycle_time_sec ?? null, color: P.accentOrange, helper: "Ecart calcule seulement si prescrit + observe existent" },
    { label: "Cadence delta", value: deltas?.cadence_delta ?? deltas?.cadence_per_min ?? null, color: P.accentRed, helper: "Cadence observee - cadence prescrite" },
    { label: "Micro-pause gap", value: deltas?.micro_pause_gap ?? null, color: P.accentYellow, helper: "derived si la fiche ne documente pas les pauses attendues" },
  ];

  const openExport = (suffix, label) => {
    if (!exportBase || typeof window === "undefined") {
      pushToast?.("Export comparaison", "Analyse non chargee: export indisponible.", "warning");
      return;
    }
    window.open(`${exportBase}${suffix}`, "_blank", "noopener,noreferrer");
    pushToast?.("Export comparaison", `${label} ouvert dans un nouvel onglet.`, "info");
  };

  return (
    <CardShell
      P={P}
      title="Operation Sheet vs Real Video Gap Engine"
      subtitle="Expected, observed, delta, and redesign rationale"
      accent={P.accentOrange}
      right={
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <ActionButton P={P} disabled={!exportBase} onClick={() => openExport("/export/json", "Export JSON")}>
            Export JSON
          </ActionButton>
          <ActionButton P={P} disabled={!exportBase} onClick={() => openExport("/preview/html", "Preview HTML")}>
            Preview HTML
          </ActionButton>
          <ActionButton P={P} disabled={!exportBase} onClick={() => openExport("/export/bi", "Export BI")}>
            Export BI
          </ActionButton>
        </div>
      }
    >
      <div style={{ display: "grid", gap: 14 }}>
        <PrescribedVsRealPanel P={P} comparison={payload} />
        <GapSeverityMatrix P={P} gapAnalysis={payload} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <DeltaBarChart P={P} items={deltaItems} />
          <OperationSheetDeltaBoard P={P} gapAnalysis={payload} />
        </div>
      </div>
    </CardShell>
  );
}


