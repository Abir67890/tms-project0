"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";
import { useMemo, useState } from "react";

import AlertFeedPanel from "../../components/common/AlertFeedPanel";
import CardShell from "../../components/common/CardShell";
import EvidenceBadge from "../../components/common/EvidenceBadge";

function modeButtonStyle(P, active) {
  return {
    padding: "8px 12px",
    borderRadius: 999,
    border: `1px solid ${active ? P.accentCyan : P.borderGlow}`,
    background: active ? `${P.accentCyan}18` : `${P.bgSecondary}55`,
    color: active ? P.accentCyan : P.textSecondary,
    fontWeight: 800,
    cursor: "pointer",
  };
}

function dimensionAccent(P, severity) {
  if (severity === "CRITICAL") return P.accentRed;
  if (severity === "VERY HIGH" || severity === "HIGH") return P.accentOrange;
  if (severity === "MODERATE") return P.accentYellow;
  return P.accentCyan;
}

function renderMetricValue(value) {
  if (Array.isArray(value)) return value.join(", ");
  if (value && typeof value === "object") return Object.entries(value).slice(0, 3).map(([key, item]) => `${key}: ${typeof item === "object" ? "..." : item}`).join(" | ");
  return String(value ?? "not measured");
}

function hasDimensionScore(value) {
  return value !== null && value !== undefined && value !== "";
}

export default function FiveDimensionsModule({ P, fiveDimensions, alertsBundle }) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [mode, setMode] = useState("simple");
  const dimensions = Array.isArray(fiveDimensions?.dimensions) ? fiveDimensions.dimensions : [];
  const simpleMode = fiveDimensions?.simple_mode || {};
  const expertMode = fiveDimensions?.expert_mode || {};
  const scoredDimensionsCount = useMemo(() => dimensions.filter((item) => hasDimensionScore(item?.score)).length, [dimensions]);

  const topDimension = useMemo(() => {
    return [...dimensions].filter((item) => hasDimensionScore(item?.score)).sort((left, right) => Number(right?.score) - Number(left?.score))[0] || null;
  }, [dimensions]);

  return (
    <CardShell
      P={P}
      title="Plateforme 5D Multidimensionnelle"
      subtitle="Biomecanique spatiale, temporalite, organisation, psychosocial/performance et pilotage BI/ROI"
      accent={P.accentCyan}
      right={
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <EvidenceBadge
            P={P}
            status={scoredDimensionsCount ? "measured" : "unavailable"}
            label={scoredDimensionsCount ? `${scoredDimensionsCount} dimensions cotees` : "5D en attente de mesures"}
          />
          <button type="button" onClick={() => setMode("simple")} style={modeButtonStyle(P, mode === "simple")}>
            Mode simple
          </button>
          <button type="button" onClick={() => setMode("expert")} style={modeButtonStyle(P, mode === "expert")}>
            Mode expert
          </button>
        </div>
      }
    >
      {!fiveDimensions ? (
        <div style={{ padding: 12, borderRadius: 14, border: `1px dashed ${P.borderGlow}`, background: `${P.bgSecondary}55`, color: P.textSecondary, fontSize: 11 }}>
          Le bundle 5D apparaitra ici une fois la suite scientifique executee.
        </div>
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: 12 }}>
            <div style={{ padding: 14, borderRadius: 16, border: `1px solid ${P.borderGlow}`, background: `${P.bgSecondary}66` }}>
              <div style={{ fontSize: 11, color: P.textSecondary }}>Lecture 5D</div>
              <div style={{ marginTop: 8, fontSize: 22, fontWeight: 900, color: P.textPrimary }}>{fiveDimensions?.narrative}</div>
              <div style={{ marginTop: 10, fontSize: 11, color: P.textSecondary, lineHeight: 1.6 }}>{fiveDimensions?.note}</div>
              {topDimension ? (
                <div style={{ marginTop: 14, padding: 12, borderRadius: 14, border: `1px solid ${dimensionAccent(P, topDimension?.severity)}55`, background: `${P.bgCard}90` }}>
                  <div style={{ fontSize: 10, color: P.textSecondary }}>Dimension dominante</div>
                  <div style={{ marginTop: 6, fontSize: 16, fontWeight: 800, color: P.textPrimary }}>{topDimension?.title}</div>
                  <div style={{ marginTop: 6, fontSize: 28, fontWeight: 900, color: dimensionAccent(P, topDimension?.severity) }}>{hasDimensionScore(topDimension?.score) ? `${topDimension?.score}/100` : "not measured"}</div>
                  <div style={{ marginTop: 6, fontSize: 11, color: P.textSecondary }}>{topDimension?.insight}</div>
                </div>
              ) : null}
            </div>

            <div style={{ padding: 14, borderRadius: 16, border: `1px solid ${P.borderGlow}`, background: `${P.bgSecondary}66` }}>
              <div style={{ fontSize: 11, color: P.textSecondary }}>Vue active</div>
              {mode === "simple" ? (
                <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
                  <div style={{ padding: 10, borderRadius: 12, background: `${P.bgCard}88`, border: `1px solid ${P.borderGlow}` }}>
                    <div style={{ fontSize: 10, color: P.textSecondary }}>Top risques</div>
                    <div style={{ marginTop: 8, fontSize: 12, color: P.textPrimary, lineHeight: 1.6 }}>{(simpleMode?.top_3_risks || []).join(" | ") || "Aucun risque critique consolide."}</div>
                  </div>
                  <div style={{ padding: 10, borderRadius: 12, background: `${P.bgCard}88`, border: `1px solid ${P.borderGlow}` }}>
                    <div style={{ fontSize: 10, color: P.textSecondary }}>Top segments</div>
                    <div style={{ marginTop: 8, fontSize: 12, color: P.textPrimary, lineHeight: 1.6 }}>{(simpleMode?.top_3_segments || []).join(" | ") || "No measured segment ranking yet."}</div>
                  </div>
                  <div style={{ padding: 10, borderRadius: 12, background: `${P.bgCard}88`, border: `1px solid ${P.borderGlow}` }}>
                    <div style={{ fontSize: 10, color: P.textSecondary }}>Actions immediates</div>
                    <div style={{ marginTop: 8, fontSize: 12, color: P.textPrimary, lineHeight: 1.6 }}>{(simpleMode?.immediate_actions || []).join(" | ") || "No measured immediate action yet."}</div>
                  </div>
                </div>
              ) : (
                <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
                  <div style={{ padding: 10, borderRadius: 12, background: `${P.bgCard}88`, border: `1px solid ${P.borderGlow}` }}>
                    <div style={{ fontSize: 10, color: P.textSecondary }}>Causes racines</div>
                    <div style={{ marginTop: 8, fontSize: 12, color: P.textPrimary, lineHeight: 1.6 }}>{(expertMode?.top_root_causes || []).join(" | ") || "No measured root cause published yet."}</div>
                  </div>
                  <div style={{ padding: 10, borderRadius: 12, background: `${P.bgCard}88`, border: `1px solid ${P.borderGlow}` }}>
                    <div style={{ fontSize: 10, color: P.textSecondary }}>Confiance modele</div>
                    <div style={{ marginTop: 8, fontSize: 12, color: P.textPrimary, lineHeight: 1.6 }}>{renderMetricValue(expertMode?.confidence_model)}</div>
                  </div>
                  <div style={{ padding: 10, borderRadius: 12, background: `${P.bgCard}88`, border: `1px solid ${P.borderGlow}` }}>
                    <div style={{ fontSize: 10, color: P.textSecondary }}>Readiness multi-video</div>
                    <div style={{ marginTop: 8, fontSize: 12, color: P.textPrimary, lineHeight: 1.6 }}>{renderMetricValue(expertMode?.multi_video_readiness)}</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
            {dimensions.map((dimension) => {
              const tone = dimensionAccent(P, dimension?.severity);
              return (
                <div key={dimension?.key} style={{ padding: 14, borderRadius: 16, border: `1px solid ${tone}55`, background: `${P.bgSecondary}72` }}>
                  <div style={{ fontSize: 10, color: P.textSecondary }}>{dimension?.title}</div>
                  <div style={{ marginTop: 10, display: "flex", alignItems: "baseline", gap: 8 }}>
                    <div style={{ fontSize: 32, fontWeight: 900, color: tone }}>{hasDimensionScore(dimension?.score) ? dimension?.score : "not measured"}</div>
                    <div style={{ fontSize: 11, color: P.textSecondary }}>{hasDimensionScore(dimension?.score) ? "/100" : "awaiting evidence"}</div>
                  </div>
                  <div style={{ marginTop: 8, fontSize: 11, color: P.textSecondary, lineHeight: 1.55 }}>{dimension?.summary}</div>
                  <div style={{ marginTop: 10, fontSize: 10, color: tone, fontWeight: 800, textTransform: "uppercase" }}>{dimension?.severity}</div>
                  <div style={{ marginTop: 10, display: "grid", gap: 6 }}>
                    {(dimension?.highlights || []).slice(0, 3).map((item, index) => (
                      <div key={`${dimension?.key}-${index}`} style={{ fontSize: 11, color: P.textPrimary, lineHeight: 1.5 }}>
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div style={{ padding: 14, borderRadius: 16, border: `1px solid ${P.borderGlow}`, background: `${P.bgSecondary}66` }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: P.textPrimary, marginBottom: 8 }}>Actions correctives 5D</div>
              <div style={{ display: "grid", gap: 8 }}>
                {(fiveDimensions?.corrective_actions || []).slice(0, 6).map((item) => (
                  <div key={item?.action_id} style={{ padding: 10, borderRadius: 12, background: `${P.bgCard}88`, border: `1px solid ${P.borderGlow}` }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: P.textPrimary }}>{item?.label}</div>
                    <div style={{ marginTop: 6, fontSize: 10, color: P.textSecondary }}>
                      {item?.type} | cible: {item?.target_segment || "multi-segment"} | priorite: {item?.priority}
                    </div>
                    <div style={{ marginTop: 6, fontSize: 10, color: P.textSecondary }}>{item?.validation_before_after}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ padding: 14, borderRadius: 16, border: `1px solid ${P.borderGlow}`, background: `${P.bgSecondary}66` }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: P.textPrimary, marginBottom: 8 }}>Alertes temps reel prevention</div>
              <AlertFeedPanel P={P} alertsBundle={alertsBundle} />
            </div>
          </div>
        </div>
      )}
    </CardShell>
  );
}


