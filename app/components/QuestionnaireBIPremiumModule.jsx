"use client";

import React, { useMemo, useState } from "react";

const COLORS = {
  TMS: "#38bdf8",
  RPS: "#f59e0b",
  "Ambiances physiques": "#2dd4bf",
  Fatigue: "#e11d48",
  Prevention: "#a3e635",
  "Questions ouvertes": "#c084fc",
};

const DIM_META = {
  TMS: {
    title: "Troubles musculo-squelettiques",
    desc: "Douleurs, gêne, répétitivité, posture, force et récupération.",
  },
  RPS: {
    title: "Risques psychosociaux",
    desc: "Charge mentale, autonomie, soutien, pression temporelle et reconnaissance.",
  },
  "Ambiances physiques": {
    title: "Ambiances physiques",
    desc: "Éclairage, bruit, température, poussières textiles et confort sensoriel.",
  },
  Fatigue: {
    title: "Fatigue et dérive",
    desc: "Accumulation de fatigue, perte de précision, récupération et fin de poste.",
  },
  Prevention: {
    title: "Prévention",
    desc: "Actions perçues, micro-pauses, formation, outils et amélioration continue.",
  },
  "Questions ouvertes": {
    title: "Expression opérateur",
    desc: "Verbatim, irritants terrain, suggestions et signaux faibles.",
  },
};

const QUESTIONS = [
  { id: "q1", dim: "TMS", text: "Douleurs épaules, dos, poignets ou cervicales pendant ou après le poste." },
  { id: "q2", dim: "TMS", text: "Gestes répétitifs ou posture maintenue longtemps." },
  { id: "q3", dim: "RPS", text: "Pression temporelle ou difficulté à respecter la cadence prescrite." },
  { id: "q4", dim: "RPS", text: "Manque d'autonomie pour adapter la méthode réelle." },
  { id: "q5", dim: "Ambiances physiques", text: "Éclairage, température, bruit ou poussières gênent le travail." },
  { id: "q6", dim: "Fatigue", text: "Fatigue augmente en fin de poste avec perte de précision." },
  { id: "q7", dim: "Prevention", text: "Les micro-pauses et rotations sont suffisantes." },
  { id: "q8", dim: "Questions ouvertes", text: "Les opérateurs peuvent signaler les difficultés réelles." },
];

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(value) || 0));
}

function riskLabel(value) {
  if (value >= 75) return "Critique";
  if (value >= 60) return "Élevé";
  if (value >= 40) return "Modéré";
  return "Faible";
}

function Card({ children, style }) {
  return (
    <section
      style={{
        border: "1px solid rgba(15,23,42,.12)",
        borderRadius: 26,
        background: "rgba(255,255,255,.74)",
        boxShadow: "0 20px 60px rgba(15,23,42,.1)",
        padding: 20,
        ...style,
      }}
    >
      {children}
    </section>
  );
}

function Gauge({ value, label, color }) {
  const safe = clamp(value);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 8 }}>
        <strong>{label}</strong>
        <strong style={{ color }}>{safe}/100</strong>
      </div>
      <div style={{ height: 12, borderRadius: 999, background: "rgba(15,23,42,.08)", overflow: "hidden" }}>
        <div style={{ width: `${safe}%`, height: "100%", borderRadius: 999, background: color }} />
      </div>
    </div>
  );
}

export default function QuestionnaireBIPremiumModule() {
  const [answers, setAnswers] = useState(() => {
    return Object.fromEntries(QUESTIONS.map((q, index) => [q.id, index % 2 === 0 ? 70 : 45]));
  });

  const scores = useMemo(() => {
    const grouped = {};

    for (const q of QUESTIONS) {
      if (!grouped[q.dim]) grouped[q.dim] = [];
      grouped[q.dim].push(clamp(answers[q.id] ?? 0));
    }

    return Object.fromEntries(
      Object.entries(grouped).map(([dim, values]) => [
        dim,
        Math.round(values.reduce((a, b) => a + b, 0) / Math.max(1, values.length)),
      ])
    );
  }, [answers]);

  const globalScore = useMemo(() => {
    const values = Object.values(scores);
    return Math.round(values.reduce((a, b) => a + b, 0) / Math.max(1, values.length));
  }, [scores]);

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: 24,
        color: "#172033",
        fontFamily: "Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        background:
          "radial-gradient(circle at 15% 8%, rgba(56,189,248,.18), transparent 30%), radial-gradient(circle at 85% 10%, rgba(192,132,252,.16), transparent 28%), linear-gradient(135deg, #f8f5ec 0%, #f3efe4 55%, #fbfaf6 100%)",
      }}
    >
      <section style={{ maxWidth: 1420, margin: "0 auto", display: "grid", gap: 18 }}>
        <header
          style={{
            padding: 24,
            borderRadius: 32,
            border: "1px solid rgba(15,23,42,.12)",
            background: "rgba(255,255,255,.74)",
            boxShadow: "0 20px 60px rgba(15,23,42,.1)",
          }}
        >
          <p style={{ margin: 0, color: "#64748b", fontSize: 12, fontWeight: 950, letterSpacing: ".15em", textTransform: "uppercase" }}>
            SBM Tunisie · Questionnaire scientifique premium
          </p>
          <h1 style={{ margin: "8px 0 0", fontSize: "clamp(30px, 5vw, 56px)", lineHeight: .98, letterSpacing: "-.06em" }}>
            Psycho-Ergo BI Questionnaire
          </h1>
          <p style={{ margin: "12px 0 0", maxWidth: 860, color: "#475569", lineHeight: 1.7 }}>
            Module stable pour mesurer TMS, RPS, fatigue, ambiances physiques, prévention et expression opérateur.
          </p>
        </header>

        <section style={{ display: "grid", gridTemplateColumns: "320px minmax(0,1fr)", gap: 16 }}>
          <Card>
            <p style={{ margin: 0, color: "#64748b", fontSize: 12, fontWeight: 900, letterSpacing: ".12em", textTransform: "uppercase" }}>
              Score global
            </p>
            <div style={{ marginTop: 10, fontSize: 56, lineHeight: 1, fontWeight: 950, color: globalScore >= 70 ? "#e11d48" : "#0f766e" }}>
              {globalScore}/100
            </div>
            <p style={{ margin: "10px 0 0", color: "#475569", lineHeight: 1.6 }}>
              Niveau : <strong>{riskLabel(globalScore)}</strong>. Ce score sert à prioriser l’entretien terrain et les observations vidéo.
            </p>
          </Card>

          <Card>
            <h2 style={{ margin: 0, fontSize: 24 }}>Radar synthétique par dimension</h2>
            <div style={{ display: "grid", gap: 14, marginTop: 16 }}>
              {Object.entries(scores).map(([dim, value]) => (
                <Gauge key={dim} label={dim} value={value} color={COLORS[dim] || "#38bdf8"} />
              ))}
            </div>
          </Card>
        </section>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 14 }}>
          {Object.entries(DIM_META).map(([dim, meta]) => (
            <Card key={dim}>
              <div style={{ width: 42, height: 8, borderRadius: 999, background: COLORS[dim] || "#38bdf8", marginBottom: 12 }} />
              <h3 style={{ margin: 0, fontSize: 20 }}>{meta.title}</h3>
              <p style={{ margin: "8px 0 0", color: "#475569", lineHeight: 1.6 }}>{meta.desc}</p>
              <p style={{ margin: "12px 0 0", fontWeight: 950, color: COLORS[dim] || "#38bdf8" }}>
                Score : {scores[dim] ?? 0}/100
              </p>
            </Card>
          ))}
        </section>

        <Card>
          <h2 style={{ margin: 0, fontSize: 24 }}>Questions actives</h2>
          <div style={{ display: "grid", gap: 14, marginTop: 16 }}>
            {QUESTIONS.map((q) => (
              <div
                key={q.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "220px minmax(0,1fr) 80px",
                  gap: 12,
                  alignItems: "center",
                  padding: 14,
                  borderRadius: 18,
                  background: "rgba(15,23,42,.045)",
                  border: "1px solid rgba(15,23,42,.08)",
                }}
              >
                <strong style={{ color: COLORS[q.dim] || "#38bdf8" }}>{q.dim}</strong>
                <span style={{ color: "#334155", lineHeight: 1.5 }}>{q.text}</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={answers[q.id] ?? 0}
                  onChange={(e) =>
                    setAnswers((current) => ({
                      ...current,
                      [q.id]: clamp(e.target.value),
                    }))
                  }
                  style={{
                    width: "100%",
                    border: "1px solid rgba(15,23,42,.14)",
                    borderRadius: 12,
                    padding: "8px 10px",
                    fontWeight: 900,
                    color: "#172033",
                    background: "white",
                  }}
                />
              </div>
            ))}
          </div>
        </Card>
      </section>

      <style jsx>{`
        @media (max-width: 1050px) {
          section[style*="320px"] {
            grid-template-columns: 1fr !important;
          }

          section[style*="repeat(3"] {
            grid-template-columns: 1fr !important;
          }

          div[style*="220px"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </main>
  );
}