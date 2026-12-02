import React from "react";
import {
  Card,
  KPI,
  Metric,
  Pill,
  SeverityBadge,
  SmallButton,
  monoMetricStyle,
  holographicTextStyle,
  scoreColor,
  kineticParticleGradient,
  layerStyle,
} from "./PremiumOlivePrimitives";
import { IconBody, IconImage, IconSearch, IconChecklist, IconExpand, IconSun, IconMoon, IconNav } from "./PremiumOlivePrimitives";
import { BodySchema } from "./PremiumOliveCharts";
import { EmptyHint } from "./PremiumOlivePrimitives";

export function HolographicHeader({ P, globalDeepRisk, themeMode, setThemeMode, setFullscreenKey, onExit }) {
  return (
    <div style={{ ...layerStyle(P, 1, `${P.electric}33`), borderRadius: 30, padding: 24, marginBottom: 18 }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(135deg, ${P.electric}08, transparent 30%, ${P.royal}08 70%, transparent)`, pointerEvents: "none" }} />
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", position: "relative", zIndex: 1 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 46, fontFamily: "var(--tms-font-display, ui-sans-serif)", ...holographicTextStyle(P, P.metal) }}>
            TMS ULTRA SCIENTIFIC COCKPIT
          </h1>
          <div style={{ color: P.muted, marginTop: 10, fontSize: 16, maxWidth: 920 }}>
            Layered Glass Continuum • Musculoskeletal Quantum Twin • Neuro-History DNA Spiral • Simulation-Verified Roadmap
          </div>
          <div style={{ marginTop: 14 }}>
            <Pill text={`Deep Risk: ${globalDeepRisk}/100`} bg={kineticParticleGradient(P, globalDeepRisk >= 80 ? "VERY HIGH" : globalDeepRisk >= 60 ? "HIGH" : "LOW")} color="white" />
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "start", flexWrap: "wrap" }}>
          {onExit ? (
            <SmallButton P={P} onClick={onExit} icon={<IconNav />}>
              Back to Neon UI
            </SmallButton>
          ) : null}
          <SmallButton P={P} onClick={() => setThemeMode(themeMode === "dark" ? "light" : "dark")} icon={themeMode === "dark" ? <IconSun /> : <IconMoon />}>
            {themeMode === "dark" ? "Light Mode" : "Dark Mode"}
          </SmallButton>
          <SmallButton P={P} onClick={() => setFullscreenKey("stats")} icon={<IconExpand />}>
            Fullscreen Stats
          </SmallButton>
        </div>
      </div>
    </div>
  );
}

function readMeasuredIndex(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

export function QuantumTwinPanel({
  P,
  heatmap,
  risk,
  analysis,
  activeBodySegment,
  setActiveBodySegment,
}) {
  const riskGradient = kineticParticleGradient(P, risk || "LOW");
  const stressZones = [
    { key: "neck", label: "Cervical stress", value: heatmap?.neck || 0 },
    { key: "trunk", label: "Lumbar load", value: heatmap?.trunk || 0 },
    { key: "wrists", label: "Wrist kinetic strain", value: heatmap?.wrists || 0 },
  ];
  const measuredStreams = [
    {
      label: "Neutral kinetic flow",
      value: readMeasuredIndex(
        analysis?.bio_physical_simulation?.neutral_kinetic_flow ??
          analysis?.quantum_twin?.neutral_kinetic_flow
      ),
    },
    {
      label: "Metabolic fatigue accumulation",
      value: readMeasuredIndex(
        analysis?.bio_physical_simulation?.metabolic_fatigue_accumulation ??
          analysis?.quantum_twin?.metabolic_fatigue_accumulation
      ),
    },
    {
      label: "Micro-recovery potential",
      value: readMeasuredIndex(
        analysis?.bio_physical_simulation?.micro_recovery_potential ??
          analysis?.quantum_twin?.micro_recovery_potential
      ),
    },
  ];

  return (
    <Card P={P} title="The Musculoskeletal Quantum Twin" subtitle="Bio-physical simulation of kinetic chains, molecular load, and fatigue stress" icon={<IconBody />} style={{ ...layerStyle(P, 1, `${P.royal}26`) }}>
      <div style={{ display: "grid", gridTemplateColumns: "1.15fr 0.85fr", gap: 18 }}>
        <div style={{ borderRadius: 20, border: `1px solid ${P.border}`, background: `linear-gradient(180deg, ${P.glassStrong}, transparent)`, padding: 16, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 30%, ${P.electric}14, transparent 30%), radial-gradient(circle at 50% 78%, ${P.amber}10, transparent 22%)`, pointerEvents: "none" }} />
          <BodySchema P={P} heatmap={heatmap} risk={risk} activeSegment={activeBodySegment} onSegmentClick={setActiveBodySegment} />
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          {stressZones.map((zone) => (
            <div key={zone.key} style={{ borderRadius: 18, border: `1px solid ${P.border}`, background: P.paper, padding: 14 }}>
              <div style={{ ...monoMetricStyle(P, P.metal), fontSize: 12 }}>{zone.label}</div>
              <div style={{ fontSize: 28, fontWeight: 800, marginTop: 8, ...holographicTextStyle(P, scoreColor(P, zone.value)) }}>{zone.value}</div>
              <div style={{ marginTop: 10, height: 10, borderRadius: 999, background: P.oliveSoft, overflow: "hidden" }}>
                <div style={{ width: `${Math.min(100, zone.value)}%`, height: "100%", background: riskGradient, boxShadow: `0 0 16px ${scoreColor(P, zone.value)}66` }} />
              </div>
            </div>
          ))}

          <div style={{ borderRadius: 18, border: `1px solid ${P.border}`, background: P.paper, padding: 14 }}>
            <div style={{ ...monoMetricStyle(P, P.electric), fontSize: 12 }}>Molecular energy streams</div>
            <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
              {measuredStreams.map((stream, i) => (
                <div key={stream.label}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 6 }}>
                    <span style={{ color: P.muted, fontSize: 12 }}>{stream.label}</span>
                    <span style={{ color: P.ink, fontSize: 12, fontWeight: 800 }}>
                      {stream.value == null ? "Not measured" : `${Math.round(stream.value)}/100`}
                    </span>
                  </div>
                  <div style={{ height: 8, borderRadius: 999, background: P.oliveSoft, overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${Math.max(0, Math.min(100, stream.value || 0))}%`,
                        height: "100%",
                        background: i === 0 ? `linear-gradient(90deg, ${P.electric}, ${P.accent})` : i === 1 ? `linear-gradient(90deg, ${P.amber}, ${P.danger})` : `linear-gradient(90deg, ${P.ok}, ${P.electric})`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

export function DNASpiralHistory({ P, history = [], onSelect }) {
  const points = history.slice(0, 14);

  return (
    <Card P={P} title="Neuro-History DNA Spiral" subtitle="Predictive degradation sculpture across previous sessions" icon={<IconSearch />} style={{ ...layerStyle(P, 2, `${P.electric}24`) }}>
      {!points.length ? (
        <EmptyHint P={P} text="No history yet for DNA spiral projection." />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 0.9fr", gap: 16 }}>
          <div style={{ minHeight: 380, borderRadius: 20, border: `1px solid ${P.border}`, background: `linear-gradient(180deg, ${P.glassStrong}, transparent)`, position: "relative", overflow: "hidden" }}>
            <svg width="100%" height="380" viewBox="0 0 520 380" role="img" aria-label="DNA spiral history">
              {[...Array(14)].map((_, i) => {
                const y = 26 + i * 24;
                const x1 = 180 + Math.sin(i * 0.6) * 60;
                const x2 = 340 - Math.sin(i * 0.6) * 60;
                return (
                  <g key={i}>
                    <line x1={x1} y1={y} x2={x2} y2={y} stroke={P.border} strokeOpacity="0.35" />
                    <circle cx={x1} cy={y} r="8" fill={P.electric} opacity="0.85" style={{ filter: "drop-shadow(0 0 10px rgba(125,211,252,0.8))" }} />
                    <circle cx={x2} cy={y} r="8" fill={P.royal} opacity="0.85" style={{ filter: "drop-shadow(0 0 10px rgba(167,139,250,0.8))" }} />
                  </g>
                );
              })}

              {points.map((item, i) => {
                const y = 26 + i * 24;
                const x = 260 + Math.sin(i * 0.75) * 110;
                const risk = item?.result?.risk || "LOW";
                const fill = risk === "VERY HIGH" ? P.danger : risk === "HIGH" ? P.warn : P.electric;

                return (
                  <g key={item.id}>
                    <circle cx={x} cy={y} r="11" fill={fill} opacity="0.92" style={{ cursor: "pointer", filter: `drop-shadow(0 0 12px ${fill})` }} onClick={() => onSelect(item)} />
                    <text x={x + 16} y={y + 4} fill={P.ink} fontSize="11">
                      #{item.id}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div style={{ display: "grid", gap: 10 }}>
            {points.slice(0, 6).map((item) => (
              <div key={item.id} style={{ borderRadius: 16, border: `1px solid ${P.border}`, background: P.paper, padding: 12 }}>
                <div style={{ ...monoMetricStyle(P, P.electric), fontSize: 12 }}>Session #{item.id}</div>
                <div style={{ marginTop: 6, color: P.ink }}>{item.filename || "Unnamed analysis"}</div>
                <div style={{ marginTop: 8 }}>
                  <SeverityBadge P={P} risk={item?.result?.risk || "LOW"} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

export function StressMannequins({ P, visuals = [] }) {
  if (!visuals.length) {
    return (
      <Card P={P} title="Holographic Stress Mannequins" subtitle="Manipulable expert mannequins with vectors, arcs, and biomechanical overlays" icon={<IconImage />} style={{ ...layerStyle(P, 2, `${P.amber}26`) }}>
        <EmptyHint P={P} text="No measured stress vector is available yet for this analysis." />
      </Card>
    );
  }

  return (
    <Card P={P} title="Holographic Stress Mannequins" subtitle="Manipulable expert mannequins with vectors, arcs, and biomechanical overlays" icon={<IconImage />} style={{ ...layerStyle(P, 2, `${P.amber}26`) }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
        {visuals.map((item, i) => (
          <div key={i} style={{ borderRadius: 20, border: `1px solid ${P.border}`, background: `linear-gradient(180deg, ${P.glassStrong}, transparent)`, padding: 16, minHeight: 180, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 40%, ${i % 2 === 0 ? P.electric : P.amber}12, transparent 28%)`, pointerEvents: "none" }} />
            <div style={{ display: "flex", justifyContent: "space-between", position: "relative", zIndex: 1 }}>
              <div>
                <div style={{ ...monoMetricStyle(P, P.metal), fontSize: 12 }}>Stress vector</div>
                <div style={{ fontSize: 18, marginTop: 6, color: P.ink }}>{item.label}</div>
              </div>
              <div style={{ ...holographicTextStyle(P, scoreColor(P, item.value)), fontSize: 24, fontWeight: 800 }}>{item.value}</div>
            </div>

            <div style={{ marginTop: 18, position: "relative", zIndex: 1 }}>
              <div style={{ height: 10, borderRadius: 999, background: P.oliveSoft, overflow: "hidden" }}>
                <div style={{ width: `${Math.min(100, item.value)}%`, height: "100%", background: kineticParticleGradient(P, item.value >= 80 ? "VERY HIGH" : item.value >= 60 ? "HIGH" : "LOW") }} />
              </div>
              <div style={{ marginTop: 16, color: P.muted, fontSize: 12 }}>Force vector • static load arc • kinetic deviation field</div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function SimulationRoadmap({ P, actions = [] }) {
  return (
    <Card P={P} title="The Simulation-Verified Roadmap" subtitle="Before / After ergonomic correction proof" icon={<IconChecklist />} style={{ ...layerStyle(P, 1, `${P.royal}28`) }}>
      {!actions.length ? (
        <EmptyHint P={P} text="No corrective plan generated yet." />
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          {actions.map((item, i) => {
            const before = readMeasuredIndex(item?.beforeScore);
            const after = readMeasuredIndex(item?.afterScore);
            return (
              <div key={i} style={{ borderRadius: 18, border: `1px solid ${P.border}`, background: P.paper, padding: 14 }}>
                <div style={{ fontWeight: 800, color: P.ink }}>{item.title}</div>
                <div style={{ color: P.muted, marginTop: 6 }}>{item.action}</div>
                {before != null && after != null ? (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 14 }}>
                    <div style={{ borderRadius: 14, padding: 12, border: `1px solid ${P.border}`, background: `${P.danger}12` }}>
                      <div style={{ ...monoMetricStyle(P, P.danger), fontSize: 12 }}>Before</div>
                      <div style={{ marginTop: 8, fontSize: 26, fontWeight: 800, color: P.danger }}>{before}</div>
                      <div style={{ color: P.muted, marginTop: 6, fontSize: 12 }}>Measured baseline</div>
                    </div>
                    <div style={{ borderRadius: 14, padding: 12, border: `1px solid ${P.border}`, background: `${P.ok}12` }}>
                      <div style={{ ...monoMetricStyle(P, P.ok), fontSize: 12 }}>After</div>
                      <div style={{ marginTop: 8, fontSize: 26, fontWeight: 800, color: P.ok }}>{after}</div>
                      <div style={{ color: P.muted, marginTop: 6, fontSize: 12 }}>Measured corrected state</div>
                    </div>
                  </div>
                ) : (
                  <div style={{ marginTop: 14, fontSize: 12, color: P.muted, lineHeight: 1.6 }}>
                    No validated before/after measurement is available yet for this action.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

export function PremiumSectionTitle({ title, subtitle, badge = "LIVE" }) {
  return (
    <div className="ui-card" style={{ marginBottom: 16, padding: 18, background: "rgba(255,255,255,0.04)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "white", lineHeight: 1.1 }}>{title}</div>
          <div style={{ color: "rgba(255,255,255,0.68)", marginTop: 6, fontSize: 14 }}>{subtitle}</div>
        </div>
        <span className="ui-badge ui-badge-info">{badge}</span>
      </div>
    </div>
  );
}

