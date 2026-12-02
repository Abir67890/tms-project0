"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React, { useMemo, useState } from "react";

const DEFAULT_INPUTS = {
  operators: 12,
  hourlyCost: 7,
  defectsPerWeek: 28,
  minutesLostPerDefect: 18,
  absenceDaysMonth: 4,
  preventionBudget: 1800,
  expectedReduction: 32,
  lux: 420,
  noise: 78,
  temperature: 27,
  repetition: 76,
  force: 64,
  posture: 82,
  recovery: 38,
  psychosocial: 61,
};

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(value) || 0));
}

function number(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function riskLevel(score) {
  const s = clamp(score);
  if (s >= 80) return { label: "Critique", color: "#ef4444", advice: "Action immédiate" };
  if (s >= 60) return { label: "Élevé", color: "#f59e0b", advice: "Action prioritaire" };
  if (s >= 40) return { label: "Modéré", color: "#eab308", advice: "Surveillance renforcée" };
  return { label: "Acceptable", color: "#84cc16", advice: "Maintien + suivi" };
}

function downloadText(filename, text, type = "text/plain;charset=utf-8") {
  if (typeof window === "undefined") return;
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function InputBox({ label, value, onChange, suffix, min = 0, max = 9999 }) {
  return (
    <label className="sbt-input">
      <span>{label}</span>
      <div>
        <input
          type="number"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(number(e.target.value))}
        />
        {suffix ? <b>{suffix}</b> : null}
      </div>
    </label>
  );
}

function SliderBox({ label, value, onChange }) {
  const lvl = riskLevel(value);
  return (
    <label className="sbt-slider">
      <div className="sbt-slider-head">
        <span>{label}</span>
        <b style={{ color: lvl.color }}>{value}/100</b>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={value}
        onChange={(e) => onChange(number(e.target.value))}
      />
    </label>
  );
}

function MetricCard({ label, value, note, color }) {
  return (
    <div className="sbt-metric" style={{ borderTopColor: color || "#111827" }}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}

function Bar({ label, value }) {
  const lvl = riskLevel(value);
  return (
    <div className="sbt-bar-row">
      <span>{label}</span>
      <div className="sbt-bar-track">
        <div className="sbt-bar-fill" style={{ width: `${clamp(value)}%`, background: lvl.color }} />
      </div>
      <b>{Math.round(clamp(value))}</b>
    </div>
  );
}

function GravityFrequencyMatrix({ globalRisk }) {
  const severity = Math.max(1, Math.min(5, Math.ceil(globalRisk / 20)));
  const frequency = Math.max(1, Math.min(5, Math.ceil((globalRisk + 8) / 20)));

  return (
    <div className="sbt-matrix-wrap">
      <div className="sbt-matrix">
        {[5, 4, 3, 2, 1].map((g) =>
          [1, 2, 3, 4, 5].map((f) => {
            const active = g === severity && f === frequency;
            const v = g * f * 4;
            const lvl = riskLevel(v);
            return (
              <div
                key={`${g}-${f}`}
                className={active ? "sbt-matrix-cell active" : "sbt-matrix-cell"}
                style={{ background: lvl.color }}
              >
                {active ? "●" : ""}
              </div>
            );
          })
        )}
      </div>
      <div className="sbt-matrix-caption">
        <b>Matrice gravité × fréquence</b>
        <span>Gravité estimée : {severity}/5 · Fréquence estimée : {frequency}/5</span>
      </div>
    </div>
  );
}

function MiniRadar({ scores }) {
  const size = 280;
  const center = 140;
  const radius = 96;
  const items = Object.entries(scores);
  const points = items.map(([label, value], i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / items.length;
    const r = radius * clamp(value) / 100;
    return {
      label,
      value,
      x: center + Math.cos(angle) * r,
      y: center + Math.sin(angle) * r,
      lx: center + Math.cos(angle) * (radius + 25),
      ly: center + Math.sin(angle) * (radius + 25),
    };
  });
  const polygon = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <svg className="sbt-radar" viewBox={`0 0 ${size} ${size}`}>
      <rect width={size} height={size} rx="24" fill="#f8fafc" />
      {[0.25, 0.5, 0.75, 1].map((scale) => (
        <circle key={scale} cx={center} cy={center} r={radius * scale} fill="none" stroke="#cbd5e1" />
      ))}
      {points.map((p) => (
        <line key={p.label} x1={center} y1={center} x2={p.lx} y2={p.ly} stroke="#cbd5e1" />
      ))}
      <polygon points={polygon} fill="#ef4444" opacity="0.25" stroke="#ef4444" strokeWidth="3" />
      {points.map((p) => (
        <g key={p.label}>
          <circle cx={p.x} cy={p.y} r="4" fill="#111827" />
          <text x={p.lx - 22} y={p.ly} fontSize="10" fontWeight="800" fill="#111827">
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function ToolChecklist({ scores }) {
  const items = [
    ["Hauteur table réglable", scores.posture >= 65],
    ["Support tissu / aide manutention", scores.force >= 55],
    ["Outil à prise neutre", scores.force >= 60],
    ["Éclairage local renforcé", scores.environment >= 45],
    ["Rotation tâches fines/lourdes", scores.repetition >= 65],
    ["Micro-pauses ciblées", scores.recovery >= 55],
    ["QRQC ergonomique retouches", scores.quality >= 45],
    ["Formation gestes neutres", scores.posture >= 50],
  ];

  return (
    <div className="sbt-checklist">
      {items.map(([label, active]) => (
        <div key={label} className={active ? "sbt-check active" : "sbt-check"}>
          <span>{active ? "✓" : "○"}</span>
          <b>{label}</b>
        </div>
      ))}
    </div>
  );
}

function ActionGenerator({ scores }) {
  const actions = [];

  if (scores.posture >= 65) actions.push(["Posture", "Réduire flexion tronc / élévation épaule par réglage hauteur poste.", "0-30 jours"]);
  if (scores.force >= 55) actions.push(["Force", "Ajouter aide de manipulation textile et réduire effort de préhension.", "0-45 jours"]);
  if (scores.repetition >= 65) actions.push(["Répétitivité", "Introduire rotation de tâches et micro-pauses actives.", "30-60 jours"]);
  if (scores.environment >= 45) actions.push(["Ambiance", "Contrôler lux, bruit, température et corriger les écarts.", "30-60 jours"]);
  if (scores.quality >= 45) actions.push(["Qualité", "Relier défauts et retouches aux contraintes ergonomiques via QRQC.", "Immédiat"]);
  if (scores.psychosocial >= 55) actions.push(["RPS", "Analyser charge mentale, autonomie, soutien et pression délai.", "60-90 jours"]);

  if (!actions.length) actions.push(["Suivi", "Maintenir surveillance mensuelle et comparaison avant/après.", "Mensuel"]);

  return (
    <table>
      <thead>
        <tr>
          <th>Axe</th>
          <th>Action recommandée</th>
          <th>Horizon</th>
        </tr>
      </thead>
      <tbody>
        {actions.map(([a, b, c]) => (
          <tr key={`${a}-${b}`}>
            <td><b>{a}</b></td>
            <td>{b}</td>
            <td>{c}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function ScientificReportToolsSBM() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [inputs, setInputs] = useState(DEFAULT_INPUTS);

  const set = (key) => (value) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  const computed = useMemo(() => {
    const weeklyHiddenCost =
      inputs.defectsPerWeek *
      inputs.minutesLostPerDefect *
      (inputs.hourlyCost / 60);

    const monthlyHiddenCost = weeklyHiddenCost * 4.33;
    const absenceCost = inputs.absenceDaysMonth * 8 * inputs.hourlyCost;
    const totalMonthlyCost = monthlyHiddenCost + absenceCost;

    const expectedSaving = totalMonthlyCost * (inputs.expectedReduction / 100);
    const annualSaving = expectedSaving * 12;
    const roi = inputs.preventionBudget > 0
      ? ((annualSaving - inputs.preventionBudget) / inputs.preventionBudget) * 100
      : 0;

    const environmentRisk =
      (inputs.lux < 500 ? 28 : 8) +
      (inputs.noise > 80 ? 32 : inputs.noise > 70 ? 18 : 8) +
      (inputs.temperature > 26 ? 24 : inputs.temperature < 18 ? 20 : 8);

    const biomechRisk =
      inputs.repetition * 0.25 +
      inputs.force * 0.22 +
      inputs.posture * 0.28 +
      (100 - inputs.recovery) * 0.15 +
      inputs.psychosocial * 0.10;

    const qualityRisk = clamp((inputs.defectsPerWeek / 40) * 100);
    const globalRisk = clamp(biomechRisk * 0.58 + environmentRisk * 0.18 + qualityRisk * 0.16 + inputs.psychosocial * 0.08);

    const rula = Math.min(7, Math.max(1, Math.ceil((inputs.posture * 0.55 + inputs.force * 0.25 + inputs.repetition * 0.2) / 14)));
    const reba = Math.min(15, Math.max(1, Math.ceil((inputs.posture * 0.45 + inputs.force * 0.25 + inputs.repetition * 0.2 + environmentRisk * 0.1) / 7)));
    const ocra = Math.round((inputs.repetition * 0.45 + inputs.force * 0.25 + (100 - inputs.recovery) * 0.2 + inputs.posture * 0.1) / 10 * 10) / 10;

    return {
      weeklyHiddenCost,
      monthlyHiddenCost,
      absenceCost,
      totalMonthlyCost,
      expectedSaving,
      annualSaving,
      roi,
      environmentRisk: clamp(environmentRisk),
      biomechRisk: clamp(biomechRisk),
      qualityRisk,
      globalRisk,
      rula,
      reba,
      ocra,
    };
  }, [inputs]);

  const level = riskLevel(computed.globalRisk);

  const scores = {
    posture: inputs.posture,
    force: inputs.force,
    repetition: inputs.repetition,
    recovery: 100 - inputs.recovery,
    environment: computed.environmentRisk,
    quality: computed.qualityRisk,
    psychosocial: inputs.psychosocial,
  };

  const exportPayload = {
    module: "ScientificReportToolsSBM",
    company: "SBM Tunisie",
    generatedAt: new Date().toISOString(),
    inputs,
    computed,
    decision: level,
  };

  const exportJson = () => {
    downloadText(
      "sbm-scientific-tools-report.json",
      JSON.stringify(exportPayload, null, 2),
      "application/json;charset=utf-8"
    );
  };

  const exportCsv = () => {
    const rows = [
      ["Metric", "Value"],
      ["Global risk", Math.round(computed.globalRisk)],
      ["Biomechanical risk", Math.round(computed.biomechRisk)],
      ["Environment risk", Math.round(computed.environmentRisk)],
      ["Quality risk", Math.round(computed.qualityRisk)],
      ["RULA", computed.rula],
      ["REBA", computed.reba],
      ["OCRA", computed.ocra],
      ["Monthly hidden cost", computed.totalMonthlyCost.toFixed(2)],
      ["Expected monthly saving", computed.expectedSaving.toFixed(2)],
      ["Annual saving", computed.annualSaving.toFixed(2)],
      ["ROI percent", computed.roi.toFixed(1)],
    ];
    downloadText("sbm-scientific-tools-report.csv", rows.map((r) => r.join(";")).join("\n"), "text/csv;charset=utf-8");
  };

  const copyDiagnostic = async () => {
    const text = [
      "Diagnostic SBM Tunisie - Outils ergonomiques",
      `Risque global: ${Math.round(computed.globalRisk)}/100 (${level.label})`,
      `RULA: ${computed.rula} | REBA: ${computed.reba} | OCRA: ${computed.ocra}`,
      `Coût caché mensuel estimé: ${computed.totalMonthlyCost.toFixed(2)}`,
      `Gain mensuel attendu: ${computed.expectedSaving.toFixed(2)}`,
      `ROI annuel prévention: ${computed.roi.toFixed(1)}%`,
      `Décision: ${level.advice}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      alert("Diagnostic copié.");
    } catch {
      alert(text);
    }
  };

  return (
    <>
      <section className="page sbt-page">
        <p className="kicker">Outils opérationnels · Calculs actifs</p>
        <h2>Toolbox ergonomique : ROI prévention, scores TMS, ambiances physiques et plan d’action</h2>

        <p>
          Cette section transforme le rapport en outil décisionnel : elle calcule les coûts cachés,
          simule le gain prévention, estime les scores ergonomiques et génère un plan d’action priorisé.
        </p>

        <div className="sbt-toolbar">
          <button type="button" onClick={exportJson}>Export JSON</button>
          <button type="button" onClick={exportCsv}>Export CSV</button>
          <button type="button" onClick={copyDiagnostic}>Copier diagnostic</button>
        </div>

        <div className="sbt-grid">
          <MetricCard label="Risque global" value={`${Math.round(computed.globalRisk)}/100`} note={`${level.label} · ${level.advice}`} color={level.color} />
          <MetricCard label="RULA estimé" value={computed.rula} note="Score simplifié posture/force/répétition" color={riskLevel(computed.rula * 14).color} />
          <MetricCard label="REBA estimé" value={computed.reba} note="Score simplifié corps entier" color={riskLevel(computed.reba * 7).color} />
          <MetricCard label="OCRA estimé" value={computed.ocra} note="Répétitivité membre supérieur" color={riskLevel(computed.ocra * 10).color} />
          <MetricCard label="Coût caché mensuel" value={`${computed.totalMonthlyCost.toFixed(0)} DT`} note="Retouches + absence estimées" color="#111827" />
          <MetricCard label="Gain mensuel attendu" value={`${computed.expectedSaving.toFixed(0)} DT`} note="Selon réduction attendue" color="#16a34a" />
          <MetricCard label="Économie annuelle" value={`${computed.annualSaving.toFixed(0)} DT`} note="Projection prévention" color="#2563eb" />
          <MetricCard label="ROI annuel" value={`${computed.roi.toFixed(1)}%`} note="Return on Prevention" color={computed.roi > 0 ? "#16a34a" : "#ef4444"} />
        </div>
      </section>

      <section className="page sbt-page">
        <p className="kicker">Paramétrage · Données terrain</p>
        <h2>Entrées de simulation : production, qualité, coûts et prévention</h2>

        <div className="sbt-form-grid">
          <InputBox label="Nombre opérateurs" value={inputs.operators} onChange={set("operators")} suffix="op." />
          <InputBox label="Coût horaire estimé" value={inputs.hourlyCost} onChange={set("hourlyCost")} suffix="DT/h" />
          <InputBox label="Défauts / semaine" value={inputs.defectsPerWeek} onChange={set("defectsPerWeek")} suffix="def." />
          <InputBox label="Minutes perdues / défaut" value={inputs.minutesLostPerDefect} onChange={set("minutesLostPerDefect")} suffix="min" />
          <InputBox label="Absence / mois" value={inputs.absenceDaysMonth} onChange={set("absenceDaysMonth")} suffix="jours" />
          <InputBox label="Budget prévention" value={inputs.preventionBudget} onChange={set("preventionBudget")} suffix="DT" />
          <InputBox label="Réduction attendue" value={inputs.expectedReduction} onChange={set("expectedReduction")} suffix="%" />
        </div>

        <div className="sbt-form-grid">
          <InputBox label="Éclairage" value={inputs.lux} onChange={set("lux")} suffix="lux" />
          <InputBox label="Bruit" value={inputs.noise} onChange={set("noise")} suffix="dB" />
          <InputBox label="Température" value={inputs.temperature} onChange={set("temperature")} suffix="°C" />
        </div>

        <div className="sbt-slider-grid">
          <SliderBox label="Répétitivité" value={inputs.repetition} onChange={set("repetition")} />
          <SliderBox label="Force / préhension" value={inputs.force} onChange={set("force")} />
          <SliderBox label="Posture contrainte" value={inputs.posture} onChange={set("posture")} />
          <SliderBox label="Récupération / pauses" value={inputs.recovery} onChange={set("recovery")} />
          <SliderBox label="Charge psychosociale" value={inputs.psychosocial} onChange={set("psychosocial")} />
        </div>
      </section>

      <section className="page sbt-page">
        <p className="kicker">Analyse multidimensionnelle</p>
        <h2>Radar, matrice gravité/fréquence et indicateurs de risque</h2>

        <div className="sbt-analysis-grid">
          <div className="sbt-panel">
            <h3>Radar ergonomique</h3>
            <MiniRadar scores={scores} />
          </div>

          <div className="sbt-panel">
            <h3>Matrice décisionnelle</h3>
            <GravityFrequencyMatrix globalRisk={computed.globalRisk} />
          </div>

          <div className="sbt-panel">
            <h3>Décomposition du risque</h3>
            <Bar label="Biomécanique" value={computed.biomechRisk} />
            <Bar label="Ambiance physique" value={computed.environmentRisk} />
            <Bar label="Qualité / retouches" value={computed.qualityRisk} />
            <Bar label="Psychosocial" value={inputs.psychosocial} />
            <Bar label="Risque global" value={computed.globalRisk} />
          </div>

          <div className="sbt-panel">
            <h3>Checklist outils et méthode</h3>
            <ToolChecklist scores={scores} />
          </div>
        </div>
      </section>

      <section className="page sbt-page">
        <p className="kicker">Plan d’action généré automatiquement</p>
        <h2>Actions priorisées selon les risques calculés</h2>

        <ActionGenerator scores={scores} />

        <div className="grid2">
          <div className="box">
            <h3>Outils recommandés</h3>
            <ul>
              <li>Support textile mobile pour grandes dimensions.</li>
              <li>Éclairage local réglable pour contrôle qualité.</li>
              <li>Gabarits de positionnement pour réduire les micro-ajustements.</li>
              <li>Outils à prise neutre pour réduire déviation poignet.</li>
              <li>Table réglable pour coupe, finition et contrôle.</li>
            </ul>
          </div>
          <div className="box">
            <h3>Fonctions à connecter au cockpit</h3>
            <ul>
              <li>Import CSV qualité : défauts, retouches, postes.</li>
              <li>Import mesures ambiance : lux, température, bruit.</li>
              <li>Export JSON pour backend FastAPI.</li>
              <li>Comparaison avant/après prévention.</li>
              <li>Historique mensuel ROI prévention.</li>
            </ul>
          </div>
        </div>
      </section>

      <style>{`
        .sbt-page {
          position: relative;
        }

        .sbt-toolbar {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin: 18px 0;
        }

        .sbt-toolbar button {
          border: 1px solid #111827;
          background: #111827;
          color: #fff;
          border-radius: 999px;
          padding: 10px 14px;
          font-weight: 900;
          cursor: pointer;
        }

        .sbt-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
          margin: 18px 0;
        }

        .sbt-metric {
          border: 1px solid #d1d5db;
          border-top: 5px solid #111827;
          border-radius: 18px;
          padding: 14px;
          background: #fff;
          box-shadow: 0 10px 24px rgba(15, 23, 42, .08);
          min-height: 105px;
        }

        .sbt-metric span {
          display: block;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: .08em;
          color: #64748b;
          font-weight: 900;
        }

        .sbt-metric strong {
          display: block;
          font-size: 24px;
          margin: 8px 0;
          line-height: 1.1;
          color: #111827;
        }

        .sbt-metric small {
          display: block;
          font-size: 11px;
          color: #64748b;
          line-height: 1.35;
        }

        .sbt-form-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
          margin: 14px 0;
        }

        .sbt-input {
          display: grid;
          gap: 7px;
          border: 1px solid #d1d5db;
          background: #fff;
          border-radius: 16px;
          padding: 12px;
        }

        .sbt-input span {
          font-size: 12px;
          color: #64748b;
          font-weight: 900;
        }

        .sbt-input div {
          display: grid;
          grid-template-columns: 1fr auto;
          align-items: center;
          gap: 8px;
        }

        .sbt-input input {
          min-width: 0;
          border: 1px solid #cbd5e1;
          border-radius: 12px;
          padding: 9px;
          font-weight: 900;
        }

        .sbt-input b {
          font-size: 12px;
          color: #111827;
        }

        .sbt-slider-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          margin-top: 18px;
        }

        .sbt-slider {
          border: 1px solid #d1d5db;
          background: #fff;
          border-radius: 16px;
          padding: 12px;
        }

        .sbt-slider-head {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 8px;
          font-size: 12px;
          font-weight: 900;
        }

        .sbt-slider input {
          width: 100%;
        }

        .sbt-analysis-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin: 18px 0;
        }

        .sbt-panel {
          border: 1px solid #d1d5db;
          border-radius: 22px;
          padding: 16px;
          background: #fff;
          box-shadow: 0 14px 30px rgba(15, 23, 42, .08);
        }

        .sbt-radar {
          width: 100%;
          max-width: 330px;
          display: block;
          margin: auto;
        }

        .sbt-matrix-wrap {
          display: grid;
          gap: 12px;
        }

        .sbt-matrix {
          display: grid;
          grid-template-columns: repeat(5, 42px);
          grid-auto-rows: 42px;
          gap: 6px;
          justify-content: center;
        }

        .sbt-matrix-cell {
          border-radius: 12px;
          opacity: .55;
          display: grid;
          place-items: center;
          color: #fff;
          font-weight: 900;
        }

        .sbt-matrix-cell.active {
          opacity: 1;
          outline: 4px solid #111827;
        }

        .sbt-matrix-caption {
          display: grid;
          gap: 4px;
          text-align: center;
          color: #475569;
          font-size: 12px;
        }

        .sbt-matrix-caption b {
          color: #111827;
        }

        .sbt-bar-row {
          display: grid;
          grid-template-columns: 120px 1fr 40px;
          align-items: center;
          gap: 10px;
          margin: 12px 0;
          font-size: 12px;
          font-weight: 800;
        }

        .sbt-bar-track {
          height: 12px;
          border-radius: 999px;
          background: #e5e7eb;
          overflow: hidden;
        }

        .sbt-bar-fill {
          height: 100%;
          border-radius: 999px;
        }

        .sbt-checklist {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 9px;
        }

        .sbt-check {
          display: flex;
          align-items: center;
          gap: 8px;
          border: 1px solid #d1d5db;
          border-radius: 14px;
          padding: 10px;
          background: #f8fafc;
          color: #64748b;
        }

        .sbt-check.active {
          background: #ecfccb;
          color: #365314;
          border-color: #84cc16;
        }

        .sbt-check span {
          display: grid;
          place-items: center;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: #fff;
          font-weight: 900;
        }

        .sbt-check b {
          font-size: 12px;
        }

        @media print {
          .sbt-toolbar,
          .sbt-slider input {
            display: none;
          }

          .sbt-page {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }

        @media (max-width: 900px) {
          .sbt-grid,
          .sbt-form-grid,
          .sbt-slider-grid,
          .sbt-analysis-grid {
            grid-template-columns: 1fr;
          }

          .sbt-checklist {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}

