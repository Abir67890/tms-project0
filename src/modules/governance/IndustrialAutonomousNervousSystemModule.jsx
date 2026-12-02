"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import { useEffect, useMemo, useState } from "react";

import CardShell from "../../components/common/CardShell";
import { resolveApiBase } from "../../config/apiConfig";
import { createAnalysisService } from "../../services/analysisService";

function StatusBadge({ status, P }) {
  const ready = status === "ready" || status === "active";

  return (
    <div
      style={{
        padding: "5px 8px",
        borderRadius: 8,
        fontSize: 10,
        fontWeight: 800,
        letterSpacing: 0,
        background: ready ? `${P.accentTeal}20` : `${P.accentTeal}18`,
        color: ready ? P.accentTeal : P.accentTeal,
      }}
    >
      {ready ? "MODEL READY" : "WAITING EVIDENCE"}
    </div>
  );
}
function RibbonMetric({ item, P }) {
  const ready = item?.status === "ready";
  return (
    <div
      style={{
        background: "#f8fbff",
        borderRadius: 8,
        border: `1px solid ${ready ? "rgba(52, 211, 153, 0.24)" : "rgba(245, 158, 11, 0.24)"}`,
        padding: 12,
        minHeight: 78,
        display: "grid",
        gap: 6,
      }}
    >
      <div style={{ fontSize: 10, fontWeight: 800, color: ready ? "#0f766e" : "#b45309" }}>{item?.label}</div>
      <div style={{ fontSize: 20, fontWeight: 900, color: "#0f172a", lineHeight: 1.1 }}>{item?.value ?? "not measured"}</div>
      <div style={{ fontSize: 10, color: "#475569" }}>{ready ? "live industrial signal" : "waiting for measured evidence"}</div>
    </div>
  );
}

function WhitePanel({ title, subtitle, status, reason, children, P }) {
  const ready = status === "ready";
  return (
    <div
      style={{
        background: "#ffffff",
        borderRadius: 8,
        border: `1px solid ${ready ? "rgba(15, 23, 42, 0.08)" : "rgba(245, 158, 11, 0.22)"}`,
        padding: 14,
        display: "grid",
        gap: 10,
        boxShadow: "0 18px 34px rgba(15, 23, 42, 0.06)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 800, color: "#0f172a" }}>{title}</div>
          {subtitle ? <div style={{ fontSize: 11, color: "#64748b", marginTop: 3 }}>{subtitle}</div> : null}
        </div>
        <StatusBadge status={status} P={P} />
      </div>
      {ready ? children : <div style={{ fontSize: 12, color: "#92400e", lineHeight: 1.6 }}>{reason || "No measured governance evidence is available for this layer yet."}</div>}
    </div>
  );
}

function lineItems(items, emptyLabel = "No evidence rows available.") {
  if (!items?.length) {
    return <div style={{ fontSize: 12, color: "#64748b" }}>{emptyLabel}</div>;
  }
  return (
    <div style={{ display: "grid", gap: 8 }}>
      {items.map((item, index) => (
        <div
          key={`${index}-${item?.label || item?.site || item?.target || "row"}`}
          style={{
            display: "grid",
            gap: 4,
            paddingBottom: 8,
            borderBottom: index === items.length - 1 ? "none" : "1px solid rgba(15, 23, 42, 0.07)",
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 700, color: "#0f172a" }}>{item?.label || item?.site || item?.target || item?.loop || item?.type}</div>
          <div style={{ fontSize: 11, color: "#475569", lineHeight: 1.5 }}>
            {item?.note || item?.innovation_opportunity || item?.rationale || item?.source_origin || item?.global_picture || item?.shared_signal || item?.proposal || "Observed evidence item"}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function IndustrialAutonomousNervousSystemModule({ P, apiBase, analysisId, nervousSystem }) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const service = useMemo(() => createAnalysisService(resolveApiBase(apiBase)), [apiBase]);
  const [payload, setPayload] = useState(nervousSystem || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (nervousSystem) {
      setPayload(nervousSystem);
    }
  }, [nervousSystem]);

  useEffect(() => {
    let cancelled = false;

    if (nervousSystem || !analysisId) {
      return () => {
        cancelled = true;
      };
    }

    setLoading(true);
    setError("");
    service
      .fetchNervousSystem(analysisId)
      .then((response) => {
        if (!cancelled) {
          setPayload(response);
        }
      })
      .catch((nextError) => {
        if (!cancelled) {
          setError(String(nextError?.message || nextError || "Nervous system loading failed"));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [analysisId, nervousSystem, service]);

  const ribbon = payload?.executive_ribbon || [];
  const sensoryMesh = payload?.sensory_mesh || {};
  const governanceCortex = payload?.governance_cortex || {};
  const homeostasis = payload?.homeostasis || {};
  const reallocation = payload?.reallocation || {};
  const emergence = payload?.emergence || {};
  const crossSite = payload?.cross_site_network || {};
  const narratives = payload?.floating_ai_coo_narratives || [];

  return (
    <CardShell
      P={P}
      title="Industrial Autonomous Nervous System"
      subtitle="Central governance cortex, self-regulation loops, homeostasis and cross-site neural intelligence"
      accent={P.accentPurple}
      right={<StatusBadge status={payload?.status} P={P} />}
    >
      <div style={{ display: "grid", gap: 14 }}>
        {loading ? <div style={{ fontSize: 12, color: P.textSecondary }}>Loading nervous system layer...</div> : null}
        {error ? <div style={{ fontSize: 12, color: P.accentRed }}>{error}</div> : null}

        <div style={{ display: "grid", gap: 10 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: P.textSecondary, textTransform: "uppercase" }}>Executive Singularity Ribbon</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10 }}>
            {ribbon.map((item) => (
              <RibbonMetric key={item.key} item={item} P={P} />
            ))}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.05fr 0.95fr", gap: 12 }}>
          <WhitePanel
            title="Industrial Sensory Mesh"
            subtitle={`Signal density ${sensoryMesh?.density_score ?? "not measured"}`}
            status={sensoryMesh?.status}
            reason={sensoryMesh?.reason}
            P={P}
          >
            {lineItems((sensoryMesh?.signals || []).slice(0, 5), "No sensory signal currently available.")}
          </WhitePanel>
          <WhitePanel
            title="Autonomous Central Governance Cortex"
            subtitle="Systemic tensions and adaptive priorities"
            status={governanceCortex?.status}
            reason={governanceCortex?.reason}
            P={P}
          >
            <div style={{ display: "grid", gap: 10 }}>
              <div style={{ fontSize: 12, color: "#0f172a", lineHeight: 1.6 }}>{governanceCortex?.global_picture || "No central picture available yet."}</div>
              {lineItems(
                [
                  ...(governanceCortex?.systemic_tensions || []).map((label) => ({ label, note: "Systemic tension detected by the governance cortex." })),
                  ...(governanceCortex?.adaptive_priorities || []).map((label) => ({ label, note: "Adaptive priority proposed for reallocation." })),
                ],
                "No systemic tension or adaptive priority evidenced."
              )}
            </div>
          </WhitePanel>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <WhitePanel
            title="Industrial Homeostasis Engine"
            subtitle={`Stability ${homeostasis?.stability_score ?? "not measured"} | Resilience ${homeostasis?.resilience_score ?? "not measured"}`}
            status={homeostasis?.status}
            reason={homeostasis?.reason}
            P={P}
          >
            {lineItems(
              (homeostasis?.loops || []).map((item) => ({
                label: `${item?.label} | ${item?.state || "state not measured"}`,
                note: item?.linked_action || "No linked correction yet.",
              })),
              "No self-regulation loop available."
            )}
          </WhitePanel>
          <WhitePanel
            title="Self-Reallocation Engine"
            subtitle={`Priority score ${reallocation?.priority_score ?? "not measured"}`}
            status={reallocation?.status}
            reason={reallocation?.reason}
            P={P}
          >
            {lineItems(
              (reallocation?.proposals || []).map((item) => ({
                label: `${item?.resource_type} -> ${item?.target}`,
                note: `${item?.allocation_direction || "direction not measured"} | ${item?.rationale || ""}`,
              })),
              "No reallocation proposal generated from current evidence."
            )}
          </WhitePanel>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <WhitePanel
            title="Emergent Strategy Discovery Layer"
            subtitle="Innovation opportunities and leverage points"
            status={emergence?.status}
            reason={emergence?.reason}
            P={P}
          >
            {lineItems(emergence?.opportunities, "No emergent strategy detected yet.")}
          </WhitePanel>
          <WhitePanel
            title="Global Factory Intelligence Nervous Network"
            subtitle={`Cross-site resilience ${crossSite?.cross_site_resilience_score ?? "not measured"}`}
            status={crossSite?.status}
            reason={crossSite?.reason}
            P={P}
          >
            {lineItems(crossSite?.neurons, "No cross-site neuron currently connected.")}
          </WhitePanel>
        </div>

        <WhitePanel
          title="Floating AI COO + CNS Narratives"
          subtitle="Boardroom-grade narratives generated from observed governance signals"
          status={payload?.status}
          reason={payload?.reason}
          P={P}
        >
          {lineItems((narratives || []).map((item) => ({ label: item, note: "Narrative linked to current observed industrial evidence." })), "No governance narrative available.")}
        </WhitePanel>
      </div>
    </CardShell>
  );
}



