"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React, { useMemo, useState } from "react";

const C = {
  bg: "rgba(8, 12, 18, 0.92)",
  card: "rgba(255,255,255,0.06)",
  border: "rgba(255,255,255,0.14)",
  text: "#F8FAFC",
  muted: "#94A3B8",
  green: "#22C55E",
  orange: "#F59E0B",
  red: "#EF4444",
  blue: "#38BDF8",
  purple: "#A78BFA",
};

function statusColor(status) {
  if (status === "ok") return C.green;
  if (status === "nc") return C.red;
  if (status === "pending") return C.orange;
  return C.blue;
}

function riskColor(value) {
  if (value >= 80) return C.red;
  if (value >= 55) return C.orange;
  return C.green;
}

const demoData = {
  qualityRate: 82,
  ncRate: 18,
  rula: 6.4,
  reba: 7.2,
  fatigue: 78,
  cyclePrescrit: 42,
  cycleReel: 58,
  processFlow: [
    { id: "reception", name: "Réception tissu", status: "ok", time: 12, risk: 35 },
    { id: "controle", name: "Contrôle qualité", status: "nc", time: 25, risk: 68 },
    { id: "coupe", name: "Coupe textile", status: "nc", time: 58, risk: 86 },
    { id: "assemblage", name: "Assemblage / piquage", status: "pending", time: 44, risk: 62 },
    { id: "repassage", name: "Repassage", status: "nc", time: 51, risk: 81 },
    { id: "emballage", name: "Emballage", status: "ok", time: 18, risk: 42 },
  ],
  segments: [
    { name: "Dos lombaire", risk: 86, cause: "Flexion répétée + manipulation textile lourd" },
    { name: "Épaules", risk: 78, cause: "Bras élevés et portée excessive" },
    { name: "Poignets", risk: 72, cause: "Gestes fins + contrainte de précision" },
    { name: "Nuque", risk: 61, cause: "Inclinaison visuelle prolongée" },
    { name: "Genoux", risk: 38, cause: "Charge faible à modérée" },
  ],
  qrqc: [
    { step: "Détection", value: "NC détectée au contrôle final" },
    { step: "Analyse", value: "Écart lié à fatigue + cadence + ajustements fréquents" },
    { step: "Action", value: "Réduire portée, ajuster hauteur table, micro-pauses" },
    { step: "Validation", value: "Comparer cycle réel / prescrit après correction" },
  ],
};

export default function DynamicProcessAnalysisModule({ analysis }) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [selected, setSelected] = useState("coupe");
  const [view, setView] = useState("flow");

  const data = useMemo(() => {
    return {
      ...demoData,
      ...(analysis || {}),
      processFlow: analysis?.processFlow?.length ? analysis.processFlow : demoData.processFlow,
      segments: analysis?.segments?.length ? analysis.segments : demoData.segments,
      qrqc: analysis?.qrqc?.length ? analysis.qrqc : demoData.qrqc,
    };
  }, [analysis]);

  const activeStep = data.processFlow.find((s) => s.id === selected) || data.processFlow[0];

  const compositeRisk = Math.round(
    data.rula * 7 +
    data.reba * 6 +
    data.ncRate * 0.6 +
    data.fatigue * 0.45
  );

  return (
    <section
      style={{
        marginTop: 24,
        padding: 22,
        borderRadius: 28,
        background:
          "radial-gradient(circle at top left, rgba(56,189,248,0.18), transparent 30%), radial-gradient(circle at bottom right, rgba(167,139,250,0.18), transparent 32%), " +
          C.bg,
        border: `1px solid ${C.border}`,
        color: C.text,
        boxShadow: "0 24px 70px rgba(0,0,0,0.35)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <div>
          <div style={{ color: C.blue, fontSize: 13, fontWeight: 800, letterSpacing: 1 }}>
            SBM · QUALITÉ PRODUIT × ERGONOMIE TMS
          </div>
          <h2 style={{ margin: "8px 0 6px", fontSize: 28 }}>
            Dynamic Quality & Ergonomics Intelligence
          </h2>
          <p style={{ margin: 0, color: C.muted, maxWidth: 850 }}>
            Section interactive issue du manuel qualité produit : logigrammes, conformité,
            non-conformités, QRQC/8D, fatigue, charge biomécanique et écarts prescrit/réel.
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          {["flow", "heatmap", "qrqc"].map((item) => (
            <button
              key={item}
              onClick={() => setView(item)}
              style={{
                cursor: "pointer",
                border: `1px solid ${view === item ? C.blue : C.border}`,
                background: view === item ? "rgba(56,189,248,0.18)" : "rgba(255,255,255,0.05)",
                color: C.text,
                padding: "10px 14px",
                borderRadius: 999,
                fontWeight: 800,
              }}
            >
              {item === "flow" ? "Logigramme" : item === "heatmap" ? "Heatmap" : "QRQC / 8D"}
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          marginTop: 20,
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(160px, 1fr))",
          gap: 12,
        }}
      >
        <Kpi title="Conformité" value={`${data.qualityRate}%`} color={C.green} />
        <Kpi title="Taux NC" value={`${data.ncRate}%`} color={C.red} />
        <Kpi title="Cycle réel / prescrit" value={`${data.cycleReel}s / ${data.cyclePrescrit}s`} color={C.orange} />
        <Kpi title="Risque composite" value={`${compositeRisk}`} color={riskColor(compositeRisk)} />
      </div>

      {view === "flow" && (
        <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "1.4fr 0.9fr", gap: 16 }}>
          <div style={panelStyle()}>
            <h3 style={{ marginTop: 0 }}>Logigramme interactif du processus</h3>

            <div style={{ display: "grid", gap: 12 }}>
              {data.processFlow.map((step, index) => (
                <div key={step.id || step.name}>
                  <button
                    onClick={() => setSelected(step.id)}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      cursor: "pointer",
                      padding: 14,
                      borderRadius: 18,
                      border: `1px solid ${selected === step.id ? statusColor(step.status) : C.border}`,
                      background:
                        selected === step.id
                          ? "rgba(255,255,255,0.12)"
                          : "rgba(255,255,255,0.05)",
                      color: C.text,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                      <strong>{index + 1}. {step.name}</strong>
                      <span style={{ color: statusColor(step.status), fontWeight: 900 }}>
                        {step.status?.toUpperCase()}
                      </span>
                    </div>

                    <div style={{ marginTop: 10, height: 8, borderRadius: 999, background: "rgba(255,255,255,0.08)" }}>
                      <div
                        style={{
                          width: `${Math.min(100, step.risk || 0)}%`,
                          height: "100%",
                          borderRadius: 999,
                          background: riskColor(step.risk || 0),
                        }}
                      />
                    </div>

                    <div style={{ marginTop: 8, color: C.muted, fontSize: 13 }}>
                      Temps observé: {step.time}s · Risque: {step.risk}/100
                    </div>
                  </button>

                  {index < data.processFlow.length - 1 && (
                    <div style={{ textAlign: "center", color: C.muted, padding: 4 }}>↓ conforme ?</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div style={panelStyle()}>
            <h3 style={{ marginTop: 0 }}>Étape sélectionnée</h3>
            <div style={{ fontSize: 22, fontWeight: 900 }}>{activeStep?.name}</div>
            <div style={{ marginTop: 8, color: statusColor(activeStep?.status), fontWeight: 900 }}>
              Statut: {activeStep?.status?.toUpperCase()}
            </div>

            <div style={{ marginTop: 18 }}>
              <MiniGauge label="Risque TMS" value={activeStep?.risk || 0} />
              <MiniGauge label="Fatigue" value={data.fatigue} />
              <MiniGauge label="Non-conformité" value={data.ncRate} />
            </div>

            <div style={{ marginTop: 18, padding: 14, borderRadius: 18, background: "rgba(239,68,68,0.10)", border: "1px solid rgba(239,68,68,0.25)" }}>
              <strong>Hypothèse ergonomique IA</strong>
              <p style={{ marginBottom: 0, color: C.muted }}>
                Si le temps réel dépasse le prescrit et que le risque postural est élevé,
                la probabilité de défaut qualité augmente par fatigue, gestes compensatoires
                et perte de précision.
              </p>
            </div>
          </div>
        </div>
      )}

      {view === "heatmap" && (
        <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div style={panelStyle()}>
            <h3 style={{ marginTop: 0 }}>Heatmap segmentaire</h3>
            {data.segments.map((s) => (
              <div key={s.name} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <strong>{s.name}</strong>
                  <span style={{ color: riskColor(s.risk), fontWeight: 900 }}>{s.risk}/100</span>
                </div>
                <div style={{ marginTop: 7, height: 10, borderRadius: 999, background: "rgba(255,255,255,0.08)" }}>
                  <div
                    style={{
                      height: "100%",
                      width: `${s.risk}%`,
                      borderRadius: 999,
                      background: riskColor(s.risk),
                    }}
                  />
                </div>
                <div style={{ marginTop: 4, color: C.muted, fontSize: 13 }}>{s.cause}</div>
              </div>
            ))}
          </div>

          <div style={panelStyle()}>
            <h3 style={{ marginTop: 0 }}>Diagramme Qualité × TMS</h3>
            <div
              style={{
                height: 280,
                borderRadius: 22,
                border: `1px solid ${C.border}`,
                background:
                  "linear-gradient(135deg, rgba(34,197,94,0.18), rgba(245,158,11,0.18), rgba(239,68,68,0.20))",
                position: "relative",
                overflow: "hidden",
              }}
            >
              {data.processFlow.map((s, i) => (
                <div
                  key={s.name}
                  title={s.name}
                  style={{
                    position: "absolute",
                    left: `${10 + i * 14}%`,
                    bottom: `${Math.min(85, s.risk)}%`,
                    width: 18 + (s.time || 10) / 2,
                    height: 18 + (s.time || 10) / 2,
                    borderRadius: "50%",
                    background: statusColor(s.status),
                    border: "2px solid rgba(255,255,255,0.85)",
                    boxShadow: "0 0 26px rgba(255,255,255,0.25)",
                  }}
                />
              ))}

              <div style={{ position: "absolute", left: 14, bottom: 12, color: C.text, fontWeight: 800 }}>
                Faible risque
              </div>
              <div style={{ position: "absolute", right: 14, top: 12, color: C.text, fontWeight: 800 }}>
                Risque critique
              </div>
            </div>
          </div>
        </div>
      )}

      {view === "qrqc" && (
        <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {data.qrqc.map((item, i) => (
            <div key={item.step} style={panelStyle()}>
              <div style={{ color: C.blue, fontWeight: 900 }}>D{i + 1}</div>
              <h3>{item.step}</h3>
              <p style={{ color: C.muted }}>{item.value}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function Kpi({ title, value, color }) {
  return (
    <div style={panelStyle()}>
      <div style={{ color: C.muted, fontSize: 13 }}>{title}</div>
      <div style={{ color, fontSize: 26, fontWeight: 950, marginTop: 6 }}>{value}</div>
    </div>
  );
}

function MiniGauge({ label, value }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", color: C.muted, fontSize: 13 }}>
        <span>{label}</span>
        <strong style={{ color: riskColor(value) }}>{value}%</strong>
      </div>
      <div style={{ marginTop: 6, height: 9, borderRadius: 999, background: "rgba(255,255,255,0.08)" }}>
        <div
          style={{
            width: `${Math.min(100, value)}%`,
            height: "100%",
            borderRadius: 999,
            background: riskColor(value),
          }}
        />
      </div>
    </div>
  );
}

function panelStyle() {
  return {
    padding: 16,
    borderRadius: 22,
    border: `1px solid ${C.border}`,
    background: C.card,
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08)",
  };
}

