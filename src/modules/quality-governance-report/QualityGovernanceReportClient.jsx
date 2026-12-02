"use client";

import React, { useMemo, useState } from "react";

const BRAND_LOGO_URL = "/brand/sbm.logo.png.jpg";

const P = {
  ink: "#10151F",
  graphite: "#17202E",
  deep: "#07111F",
  ivory: "#FAF7EF",
  paper: "#FFFFFF",
  champagne: "#E8DCC4",
  gold: "#C9A227",
  goldDark: "#8C6F16",
  sage: "#7C8F6A",
  emerald: "#0F9F6E",
  teal: "#0E7490",
  blue: "#2563EB",
  amber: "#D97706",
  red: "#DC2626",
  violet: "#7C3AED",
  muted: "#6B7280",
  line: "#E5DED0",
  soft: "#F7F3EA"
};

const DEFAULT_INPUTS = {
  monthlyOutput: 1850,
  defectRate: 6.8,
  reworkRate: 72,
  scrapRate: 14,
  lateDetectionRate: 34,
  complaintRate: 1.8,

  reworkCost: 18,
  scrapCost: 31,
  complaintCost: 85,
  delayCostMonthly: 1350,
  inspectionCostMonthly: 780,
  fatigueAbsenceCostMonthly: 900,

  preventionInvestment: 5200,
  trainingInvestment: 1600,
  measurementInvestment: 1350,
  digitalQualityInvestment: 1800,

  expectedDefectReduction: 26,
  expectedLateDetectionReduction: 32,
  expectedComplaintReduction: 24,
  expectedFatigueReduction: 18,

  adoptionRate: 82,
  processMaturity: 64,
  governanceMaturity: 58,
  horizonMonths: 12,
  discountMonthly: 0.8
};

const GOVERNANCE_AXES = [
  {
    id: "leadership",
    title: "Leadership qualité",
    description: "Décision claire, arbitrage terrain, priorisation des risques qualité.",
    weight: 0.18
  },
  {
    id: "stakeholders",
    title: "Stakeholders",
    description: "Direction, production, qualité, HSE, opérateurs, maintenance.",
    weight: 0.15
  },
  {
    id: "communication",
    title: "Communication",
    description: "Information utile, traçable, au bon moment, au bon acteur.",
    weight: 0.14
  },
  {
    id: "process",
    title: "Process control",
    description: "Quality gates, auto-contrôle, détection précoce, standards.",
    weight: 0.2
  },
  {
    id: "learning",
    title: "Learning loop",
    description: "CAPA, QRQC, retour d’expérience et standardisation.",
    weight: 0.16
  },
  {
    id: "value",
    title: "Value realization",
    description: "Lien qualité → performance → prévention → valeur durable.",
    weight: 0.17
  }
];

const DEFAULT_GOVERNANCE = {
  leadership: 70,
  stakeholders: 66,
  communication: 62,
  process: 58,
  learning: 54,
  value: 60
};

const ACTIONS = [
  {
    id: "qgates",
    title: "Quality Gates en cours de flux",
    area: "Process control",
    impactDefect: 8,
    impactLate: 16,
    impactComplaint: 6,
    impactFatigue: 2,
    cost: 1200,
    human: "Moins de stress au contrôle final, défauts captés plus tôt."
  },
  {
    id: "qrqc",
    title: "QRQC terrain + rituel 15 minutes",
    area: "Learning loop",
    impactDefect: 10,
    impactLate: 8,
    impactComplaint: 7,
    impactFatigue: 3,
    cost: 900,
    human: "Problèmes traités sur faits terrain, pas par impression subjective."
  },
  {
    id: "visual",
    title: "Standards visuels + poka-yoke",
    area: "Process control",
    impactDefect: 9,
    impactLate: 5,
    impactComplaint: 6,
    impactFatigue: 2,
    cost: 850,
    human: "Moins d’ambiguïté opérateur, décision plus rapide."
  },
  {
    id: "training",
    title: "Formation qualité opérateurs / chefs d’atelier",
    area: "Stakeholders",
    impactDefect: 7,
    impactLate: 6,
    impactComplaint: 5,
    impactFatigue: 4,
    cost: 1600,
    human: "Renforce l’autonomie, la compétence et l’appropriation."
  },
  {
    id: "ergonomics",
    title: "Aménagement postes critiques",
    area: "Human-centered prevention",
    impactDefect: 7,
    impactLate: 4,
    impactComplaint: 5,
    impactFatigue: 14,
    cost: 5200,
    human: "Réduit fatigue, variabilité gestuelle et erreurs induites par charge réelle."
  },
  {
    id: "dashboard",
    title: "Mesure digitale COPQ / FPY / CAPA",
    area: "Value realization",
    impactDefect: 5,
    impactLate: 8,
    impactComplaint: 4,
    impactFatigue: 1,
    cost: 1800,
    human: "Décisions objectivées, traçabilité, pilotage mensuel."
  }
];

function num(v) {
  return Number(v) || 0;
}

function clamp(v, min = 0, max = 999999999) {
  return Math.max(min, Math.min(max, num(v)));
}

function money(v) {
  return `${Math.round(v).toLocaleString("fr-FR")} DT`;
}

function pct(v) {
  return `${Math.round(v)}%`;
}

function tone(v) {
  if (v >= 75) return P.emerald;
  if (v >= 50) return P.teal;
  if (v >= 20) return P.amber;
  return P.red;
}

function riskTone(v) {
  if (v >= 75) return P.red;
  if (v >= 50) return P.amber;
  if (v >= 25) return P.teal;
  return P.emerald;
}

function compute(inputs, governance, selectedActions) {
  const selected = ACTIONS.filter((a) => selectedActions.includes(a.id));
  const actionCost = selected.reduce((s, a) => s + a.cost, 0);

  const actionDefect = selected.reduce((s, a) => s + a.impactDefect, 0);
  const actionLate = selected.reduce((s, a) => s + a.impactLate, 0);
  const actionComplaint = selected.reduce((s, a) => s + a.impactComplaint, 0);
  const actionFatigue = selected.reduce((s, a) => s + a.impactFatigue, 0);

  const effectiveDefectReduction = clamp(inputs.expectedDefectReduction + actionDefect, 0, 85);
  const effectiveLateReduction = clamp(inputs.expectedLateDetectionReduction + actionLate, 0, 85);
  const effectiveComplaintReduction = clamp(inputs.expectedComplaintReduction + actionComplaint, 0, 85);
  const effectiveFatigueReduction = clamp(inputs.expectedFatigueReduction + actionFatigue, 0, 85);

  const governanceScore = GOVERNANCE_AXES.reduce(
    (s, axis) => s + (governance[axis.id] || 0) * axis.weight,
    0
  );

  const adoptionFactor = inputs.adoptionRate / 100;
  const processFactor = 0.7 + (inputs.processMaturity / 100) * 0.3;
  const governanceFactor = 0.72 + (governanceScore / 100) * 0.28;
  const realizationFactor = adoptionFactor * processFactor * governanceFactor;

  const monthlyDefects = inputs.monthlyOutput * (inputs.defectRate / 100);
  const reworkUnits = monthlyDefects * (inputs.reworkRate / 100);
  const scrapUnits = monthlyDefects * (inputs.scrapRate / 100);
  const lateUnits = monthlyDefects * (inputs.lateDetectionRate / 100);
  const complaintUnits = inputs.monthlyOutput * (inputs.complaintRate / 100);

  const reworkCost = reworkUnits * inputs.reworkCost;
  const scrapCost = scrapUnits * inputs.scrapCost;
  const lateDetectionCost = lateUnits * inputs.reworkCost * 0.85;
  const complaintCost = complaintUnits * inputs.complaintCost;

  const monthlyCOPQ =
    reworkCost +
    scrapCost +
    lateDetectionCost +
    complaintCost +
    inputs.delayCostMonthly +
    inputs.inspectionCostMonthly +
    inputs.fatigueAbsenceCostMonthly;

  const baseInvestment =
    inputs.preventionInvestment +
    inputs.trainingInvestment +
    inputs.measurementInvestment +
    inputs.digitalQualityInvestment;

  const totalInvestment = baseInvestment + actionCost;

  const monthlySavings =
    reworkCost * (effectiveDefectReduction / 100) * realizationFactor +
    scrapCost * (effectiveDefectReduction / 100) * realizationFactor +
    lateDetectionCost * (effectiveLateReduction / 100) * realizationFactor +
    complaintCost * (effectiveComplaintReduction / 100) * realizationFactor +
    inputs.delayCostMonthly * (effectiveDefectReduction / 100) * 0.45 * realizationFactor +
    inputs.fatigueAbsenceCostMonthly * (effectiveFatigueReduction / 100) * adoptionFactor;

  const horizonSavings = monthlySavings * inputs.horizonMonths;
  const horizonCOPQ = monthlyCOPQ * inputs.horizonMonths;
  const netGain = horizonSavings - totalInvestment;
  const roi = totalInvestment > 0 ? (netGain / totalInvestment) * 100 : 0;
  const payback = monthlySavings > 0 ? totalInvestment / monthlySavings : 999;
  const bcRatio = totalInvestment > 0 ? horizonSavings / totalInvestment : 0;
  const breakEvenReduction = horizonCOPQ > 0 ? (totalInvestment / horizonCOPQ) * 100 : 0;

  const cashflow = [];
  let npv = -totalInvestment;
  let cumulative = -totalInvestment;
  const discount = inputs.discountMonthly / 100;

  for (let m = 1; m <= inputs.horizonMonths; m++) {
    const ramp = m <= 3 ? m / 3 : 1;
    const benefit = monthlySavings * ramp;
    cumulative += benefit;
    npv += benefit / Math.pow(1 + discount, m);
    cashflow.push({ month: m, benefit, cumulative });
  }

  const scenarios = [
    { label: "Pessimiste", factor: 0.65 },
    { label: "Réaliste", factor: 1 },
    { label: "Optimiste", factor: 1.25 }
  ].map((s) => {
    const savings = horizonSavings * s.factor;
    const scenarioNet = savings - totalInvestment;
    return {
      ...s,
      savings,
      net: scenarioNet,
      roi: totalInvestment > 0 ? (scenarioNet / totalInvestment) * 100 : 0
    };
  });

  const decisionScore = clamp(
    Math.round(
      Math.min(100, Math.max(0, roi)) * 0.28 +
      Math.min(100, Math.max(0, 100 - payback * 8)) * 0.18 +
      inputs.adoptionRate * 0.17 +
      governanceScore * 0.18 +
      inputs.processMaturity * 0.12 +
      Math.min(100, effectiveDefectReduction * 2) * 0.07
    ),
    0,
    100
  );

  const copqBreakdown = [
    { label: "Rework", value: reworkCost, color: P.amber },
    { label: "Scrap", value: scrapCost, color: P.red },
    { label: "Late detection", value: lateDetectionCost, color: P.violet },
    { label: "Complaints", value: complaintCost, color: P.pink },
    { label: "Delay", value: inputs.delayCostMonthly, color: P.blue },
    { label: "Inspection", value: inputs.inspectionCostMonthly, color: P.teal },
    { label: "Fatigue / absence", value: inputs.fatigueAbsenceCostMonthly, color: P.emerald }
  ];

  const recommendations = [
    roi < 0
      ? "Réduire l’investissement initial ou lancer un pilote limité avant déploiement global."
      : roi < 30
      ? "Décision possible, mais à sécuriser par mesure avant/après et contrôle mensuel."
      : "Décision favorable : déploiement recommandé avec suivi COPQ, FPY, CAPA et adoption terrain.",
    inputs.adoptionRate < 70
      ? "Le risque principal est l’adoption terrain : intégrer opérateurs et chefs d’atelier dès la conception."
      : "Le niveau d’adoption est acceptable : maintenir formation courte, feedback et standards visuels.",
    governanceScore < 65
      ? "La gouvernance doit être renforcée : clarification owners, rituels QRQC, escalade et reporting mensuel."
      : "La gouvernance soutient correctement la valeur : renforcer la traçabilité des décisions."
  ];

  return {
    selected,
    actionCost,
    effectiveDefectReduction,
    effectiveLateReduction,
    effectiveComplaintReduction,
    effectiveFatigueReduction,
    governanceScore,
    realizationFactor,
    monthlyDefects,
    reworkUnits,
    scrapUnits,
    lateUnits,
    complaintUnits,
    reworkCost,
    scrapCost,
    lateDetectionCost,
    complaintCost,
    monthlyCOPQ,
    horizonCOPQ,
    baseInvestment,
    totalInvestment,
    monthlySavings,
    horizonSavings,
    netGain,
    roi,
    payback,
    bcRatio,
    breakEvenReduction,
    npv,
    cashflow,
    scenarios,
    decisionScore,
    copqBreakdown,
    recommendations
  };
}

function sensitivity(inputs, governance, selectedActions) {
  const base = compute(inputs, governance, selectedActions).roi;
  const variables = [
    ["defectRate", "Taux défauts"],
    ["expectedDefectReduction", "Réduction défauts"],
    ["lateDetectionRate", "Détection tardive"],
    ["adoptionRate", "Adoption terrain"],
    ["processMaturity", "Maturité process"],
    ["preventionInvestment", "Investissement prévention"],
    ["reworkCost", "Coût reprise"],
    ["complaintCost", "Coût réclamation"]
  ];

  return variables
    .map(([key, label]) => {
      const up = { ...inputs, [key]: inputs[key] * 1.1 };
      const down = { ...inputs, [key]: inputs[key] * 0.9 };
      const roiUp = compute(up, governance, selectedActions).roi;
      const roiDown = compute(down, governance, selectedActions).roi;
      return {
        key,
        label,
        impact: Math.abs(roiUp - roiDown),
        direction: roiUp >= base ? "positive" : "negative"
      };
    })
    .sort((a, b) => b.impact - a.impact);
}

export default function QualityGovernanceReportClient() {
  const [tab, setTab] = useState("executive");
  const [inputs, setInputs] = useState(DEFAULT_INPUTS);
  const [governance, setGovernance] = useState(DEFAULT_GOVERNANCE);
  const [selectedActions, setSelectedActions] = useState(["qgates", "qrqc", "visual", "ergonomics"]);

  const result = useMemo(() => compute(inputs, governance, selectedActions), [inputs, governance, selectedActions]);
  const sens = useMemo(() => sensitivity(inputs, governance, selectedActions), [inputs, governance, selectedActions]);

  function updateInput(key, value) {
    setInputs((prev) => ({ ...prev, [key]: clamp(value) }));
  }

  function updateGovernance(key, value) {
    setGovernance((prev) => ({ ...prev, [key]: clamp(value, 0, 100) }));
  }

  function toggleAction(id) {
    setSelectedActions((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  }

  function exportJson() {
    const payload = {
      title: "SBM Quality Governance Premium Analytics",
      generatedAt: new Date().toISOString(),
      inputs,
      governance,
      selectedActions,
      result,
      sensitivity: sens
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "SBM_quality_governance_premium_analytics.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <main className="qgShell">
      <style>{`
        * { box-sizing: border-box; }

        html, body {
          margin: 0;
          background:
            radial-gradient(circle at 10% 0%, rgba(201,162,39,.22), transparent 28%),
            radial-gradient(circle at 92% 8%, rgba(14,116,144,.18), transparent 34%),
            radial-gradient(circle at 66% 86%, rgba(124,143,106,.16), transparent 34%),
            linear-gradient(135deg, #07111F, #10151F 68%);
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }

        .qgShell {
          min-height: 100vh;
          padding: 20px;
          color: ${P.ink};
          font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif;
        }

        .wrap {
          max-width: 1760px;
          margin: 0 auto;
        }

        .hero {
          position: relative;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,.24);
          border-radius: 38px;
          background:
            linear-gradient(135deg, rgba(255,255,255,.98), rgba(250,247,239,.95)),
            radial-gradient(circle at top right, rgba(201,162,39,.18), transparent 42%);
          box-shadow: 0 38px 120px rgba(0,0,0,.42);
          padding: 30px;
          display: grid;
          grid-template-columns: 1.16fr .84fr;
          gap: 24px;
          margin-bottom: 18px;
        }

        .hero:before {
          content: "";
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(16,21,31,.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(16,21,31,.04) 1px, transparent 1px);
          background-size: 34px 34px;
          pointer-events: none;
        }

        .hero > * { position: relative; z-index: 1; }

        .brand {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 18px;
        }

        .brandLogo {
          width: 96px;
          height: 70px;
          object-fit: contain;
          border-radius: 20px;
          background: white;
          border: 1px solid ${P.line};
          padding: 8px;
          box-shadow: 0 10px 28px rgba(16,21,31,.08);
        }

        .brand strong {
          display: block;
          font-size: 35px;
          line-height: 1;
          letter-spacing: -1.5px;
          color: ${P.ink};
        }

        .brand span {
          display: block;
          color: ${P.muted};
          font-size: 10px;
          font-weight: 950;
          letter-spacing: 1.25px;
          text-transform: uppercase;
        }

        .badge {
          display: inline-flex;
          border-radius: 999px;
          padding: 8px 12px;
          background: rgba(201,162,39,.15);
          color: ${P.goldDark};
          border: 1px solid rgba(201,162,39,.35);
          font-size: 11px;
          font-weight: 950;
          text-transform: uppercase;
          letter-spacing: 1.1px;
        }

        h1 {
          margin: 16px 0 10px;
          font-size: clamp(38px, 5vw, 76px);
          line-height: .91;
          letter-spacing: -4.4px;
          color: ${P.ink};
        }

        .heroText {
          color: ${P.muted};
          line-height: 1.68;
          max-width: 980px;
          font-size: 15px;
        }

        .heroPanel {
          border: 1px solid ${P.line};
          border-radius: 32px;
          background:
            linear-gradient(145deg, #FFFFFF, #FAF7EF);
          padding: 18px;
          box-shadow: inset 0 1px 0 rgba(255,255,255,.88);
        }

        .tabs, .btnRow {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .tabs {
          margin-bottom: 18px;
        }

        button, input, select {
          font: inherit;
        }

        button {
          border: 1px solid ${P.line};
          border-radius: 14px;
          padding: 10px 13px;
          background: #FFFFFF;
          color: ${P.ink};
          font-weight: 900;
          cursor: pointer;
        }

        .activeTab,
        .primaryBtn {
          background: ${P.gold};
          border-color: ${P.goldDark};
          color: ${P.ink};
        }

        .grid6 {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 12px;
          margin-bottom: 18px;
        }

        .grid4 {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
          margin-bottom: 18px;
        }

        .grid3 {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
          margin-bottom: 18px;
        }

        .grid2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
          margin-bottom: 18px;
        }

        .card {
          border: 1px solid rgba(255,255,255,.22);
          border-radius: 30px;
          background: rgba(255,255,255,.975);
          box-shadow: 0 26px 84px rgba(0,0,0,.24);
          padding: 18px;
        }

        .card h2 {
          margin: 0 0 6px;
          font-size: 24px;
          letter-spacing: -1px;
          color: ${P.ink};
        }

        .muted {
          color: ${P.muted};
          font-size: 13px;
          line-height: 1.55;
        }

        .metric {
          border: 1px solid ${P.line};
          border-radius: 24px;
          background: white;
          padding: 14px;
          box-shadow: 0 8px 26px rgba(16,21,31,.06);
        }

        .metric span {
          display: block;
          color: ${P.muted};
          font-size: 10px;
          font-weight: 950;
          text-transform: uppercase;
          letter-spacing: .08em;
          margin-bottom: 8px;
        }

        .metric strong {
          display: block;
          font-size: 27px;
          line-height: 1;
        }

        .metric p {
          margin: 8px 0 0;
          color: ${P.muted};
          font-size: 12px;
          line-height: 1.45;
        }

        .field {
          border: 1px solid ${P.line};
          border-radius: 18px;
          background: ${P.soft};
          padding: 10px;
        }

        .field label {
          display: block;
          color: ${P.ink};
          font-size: 12px;
          font-weight: 850;
          margin-bottom: 7px;
        }

        .field input {
          width: 100%;
          border: 1px solid ${P.line};
          border-radius: 12px;
          padding: 8px 10px;
          background: white;
          color: ${P.ink};
          font-weight: 850;
        }

        .formGrid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 10px;
          margin-top: 12px;
        }

        .chartBox {
          border: 1px solid ${P.line};
          border-radius: 24px;
          background: white;
          padding: 12px;
          overflow: hidden;
          min-height: 430px;
        }

        .actionCard {
          border: 1px solid ${P.line};
          border-radius: 22px;
          background: #FFFFFF;
          padding: 14px;
          display: grid;
          grid-template-columns: 26px 1fr;
          gap: 10px;
        }

        .actionCard input {
          width: 18px;
          height: 18px;
          margin-top: 3px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
        }

        th {
          text-align: left;
          background: ${P.ink};
          color: white;
          padding: 10px 8px;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: .08em;
        }

        td {
          padding: 10px 8px;
          border-bottom: 1px solid ${P.line};
          color: ${P.muted};
          line-height: 1.45;
          vertical-align: top;
        }

        td:first-child {
          color: ${P.ink};
          font-weight: 900;
        }

        .insight {
          border-left: 6px solid ${P.gold};
          background: ${P.soft};
          border-radius: 0 22px 22px 0;
          padding: 16px;
          line-height: 1.58;
          color: ${P.ink};
        }

        @media print {
          html, body { background: white !important; }
          .qgShell { background: white !important; padding: 0 !important; }
          .tabs, .btnRow, button { display: none !important; }
          .hero, .card { box-shadow: none !important; border: 1px solid ${P.line} !important; }
        }

        @media (max-width: 1300px) {
          .hero, .grid2, .grid3, .grid4, .grid6, .formGrid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="wrap">
        <section className="hero">
          <div>
            <div className="brand">
              <BrandLogo />
              <div>
                <strong>SBM</strong>
                <span>Tunisie · Quality Governance Intelligence</span>
              </div>
            </div>

            <div className="badge">Premium Governance · COPQ · ROI · PMBOK Value · Human-Centered Decision</div>

            <h1>Quality Governance Report analytique</h1>

            <p className="heroText">
              Section gouvernance qualité avancée : coût de non-qualité, ROI, cashflow, scénario,
              sensibilité, gouvernance PMBOK orientée valeur, actions sélectionnables et rapport analytique
              interprétatif. Les calculs changent en temps réel selon les hypothèses.
            </p>

            <div className="btnRow" style={{ marginTop: 16 }}>
              <button onClick={exportJson}>Export JSON</button>
              <button className="primaryBtn" onClick={() => window.print()}>Export PDF</button>
            </div>
          </div>

          <div className="heroPanel">
            <Metric label="Decision score" value={`${result.decisionScore}/100`} color={tone(result.decisionScore)} note="ROI, payback, adoption, gouvernance, process et impact qualité." />
            <div style={{ marginTop: 14 }}>
              <Metric label="ROI projection" value={pct(result.roi)} color={tone(result.roi)} note={`Payback estimé : ${result.payback.toFixed(1)} mois.`} />
            </div>
          </div>
        </section>

        <section className="grid6">
          <Metric label="COPQ mensuel" value={money(result.monthlyCOPQ)} color={P.red} note="Coût mensuel de non-qualité." />
          <Metric label="Investissement" value={money(result.totalInvestment)} color={P.teal} note="Base + actions sélectionnées." />
          <Metric label="Économies horizon" value={money(result.horizonSavings)} color={P.emerald} note="Gains attendus sur l’horizon." />
          <Metric label="Bénéfice net" value={money(result.netGain)} color={result.netGain >= 0 ? P.emerald : P.red} note="Économies - investissement." />
          <Metric label="B/C ratio" value={result.bcRatio.toFixed(2)} color={result.bcRatio >= 1 ? P.emerald : P.red} note="Benefit / Cost." />
          <Metric label="Governance" value={`${Math.round(result.governanceScore)}/100`} color={tone(result.governanceScore)} note="Maturité gouvernance pondérée." />
        </section>

        <div className="tabs">
          {[
            ["executive", "Executive"],
            ["inputs", "Inputs"],
            ["actions", "Actions"],
            ["governance", "Governance"],
            ["scenarios", "Scenarios"],
            ["sensitivity", "Sensitivity"],
            ["cashflow", "Cashflow"],
            ["report", "Rapport analytique"]
          ].map(([id, label]) => (
            <button key={id} className={tab === id ? "activeTab" : ""} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </div>

        {tab === "executive" && (
          <section className="grid2">
            <Panel title="COPQ breakdown" text="Décomposition des pertes qualité converties en valeur mesurable.">
              <COPQChart rows={result.copqBreakdown} />
            </Panel>

            <Panel title="Governance value radar" text="Lecture synthétique de la capacité à transformer les actions en valeur réelle.">
              <RadarChart governance={governance} result={result} />
            </Panel>
          </section>
        )}

        {tab === "inputs" && (
          <section className="card">
            <h2>Inputs mesurables</h2>
            <p className="muted">Modifie les hypothèses : tout le modèle financier et analytique se recalcule.</p>

            <div className="formGrid">
              {[
                ["monthlyOutput", "Production mensuelle"],
                ["defectRate", "Taux défauts %"],
                ["reworkRate", "Taux reprise %"],
                ["scrapRate", "Taux scrap %"],
                ["lateDetectionRate", "Détection tardive %"],
                ["complaintRate", "Réclamation client %"],
                ["reworkCost", "Coût reprise / unité"],
                ["scrapCost", "Coût scrap / unité"],
                ["complaintCost", "Coût réclamation"],
                ["delayCostMonthly", "Coût retard / mois"],
                ["inspectionCostMonthly", "Coût inspection / mois"],
                ["fatigueAbsenceCostMonthly", "Fatigue / absence / mois"],
                ["preventionInvestment", "Investissement prévention"],
                ["trainingInvestment", "Investissement formation"],
                ["measurementInvestment", "Investissement mesure"],
                ["digitalQualityInvestment", "Investissement digital qualité"],
                ["expectedDefectReduction", "Réduction défauts attendue %"],
                ["expectedLateDetectionReduction", "Réduction late detection %"],
                ["expectedComplaintReduction", "Réduction réclamations %"],
                ["expectedFatigueReduction", "Réduction fatigue %"],
                ["adoptionRate", "Adoption terrain %"],
                ["processMaturity", "Maturité process %"],
                ["governanceMaturity", "Maturité gouvernance %"],
                ["horizonMonths", "Horizon mois"],
                ["discountMonthly", "Actualisation mensuelle %"]
              ].map(([key, label]) => (
                <Field key={key} label={label} value={inputs[key]} onChange={(v) => updateInput(key, v)} />
              ))}
            </div>
          </section>
        )}

        {tab === "actions" && (
          <>
            <section className="grid3">
              {ACTIONS.map((a) => (
                <label key={a.id} className="actionCard">
                  <input type="checkbox" checked={selectedActions.includes(a.id)} onChange={() => toggleAction(a.id)} />
                  <div>
                    <strong>{a.title}</strong>
                    <p className="muted">{a.area}</p>
                    <p className="muted">
                      Coût {money(a.cost)} · défauts -{a.impactDefect}% · late -{a.impactLate}% · plaintes -{a.impactComplaint}% · fatigue -{a.impactFatigue}%
                    </p>
                    <p className="muted"><b>Humain :</b> {a.human}</p>
                  </div>
                </label>
              ))}
            </section>

            <section className="grid4">
              <Metric label="Coût actions" value={money(result.actionCost)} color={P.teal} note="Actions cochées." />
              <Metric label="Réduction défauts effective" value={pct(result.effectiveDefectReduction)} color={P.emerald} note="Input + actions." />
              <Metric label="Réduction late effective" value={pct(result.effectiveLateReduction)} color={P.violet} note="Quality gates + QRQC." />
              <Metric label="Realization factor" value={pct(result.realizationFactor * 100)} color={tone(result.realizationFactor * 100)} note="Adoption × process × gouvernance." />
            </section>
          </>
        )}

        {tab === "governance" && (
          <section className="grid2">
            <div className="card">
              <h2>PMBOK / Value Governance</h2>
              <p className="muted">La valeur n’est pas produite par l’action seule : elle dépend de la gouvernance, des acteurs et de l’adoption.</p>

              <div className="formGrid">
                {GOVERNANCE_AXES.map((axis) => (
                  <Field key={axis.id} label={axis.title} value={governance[axis.id]} onChange={(v) => updateGovernance(axis.id, v)} />
                ))}
              </div>
            </div>

            <div className="card">
              <h2>Interprétation gouvernance</h2>
              <div className="insight">
                <strong>Score gouvernance : {Math.round(result.governanceScore)}/100.</strong><br />
                {result.governanceScore < 60
                  ? "La gouvernance est un frein : sans owners clairs, feedback terrain et rituels, le ROI théorique risque de ne pas se matérialiser."
                  : result.governanceScore < 75
                  ? "La gouvernance est acceptable mais fragile : renforcer la boucle QRQC, la clarté des rôles et le suivi CAPA."
                  : "La gouvernance soutient bien la création de valeur : maintenir le pilotage mensuel et la standardisation terrain."}
              </div>

              <div style={{ marginTop: 16 }}>
                <Table
                  headers={["Axe", "Score", "Rôle"]}
                  rows={GOVERNANCE_AXES.map((a) => [a.title, `${governance[a.id]}/100`, a.description])}
                />
              </div>
            </div>
          </section>
        )}

        {tab === "scenarios" && (
          <section className="grid2">
            <Panel title="Scénarios ROI" text="Pessimiste, réaliste, optimiste selon efficacité terrain et adoption.">
              <ScenarioChart rows={result.scenarios} />
            </Panel>

            <div className="card">
              <h2>Décision par scénario</h2>
              <Table
                headers={["Scénario", "Économies", "Net", "ROI", "Décision"]}
                rows={result.scenarios.map((s) => [
                  s.label,
                  money(s.savings),
                  money(s.net),
                  pct(s.roi),
                  s.roi >= 30 ? "Favorable" : s.roi >= 0 ? "Pilote contrôlé" : "À revoir"
                ])}
              />
            </div>
          </section>
        )}

        {tab === "sensitivity" && (
          <section className="grid2">
            <Panel title="Sensitivity analysis" text="Variables qui changent le plus le ROI quand elles varient de ±10%.">
              <SensitivityChart rows={sens} />
            </Panel>

            <div className="card">
              <h2>Lecture analytique</h2>
              <div className="insight">
                <strong>Variable la plus sensible : {sens[0]?.label}.</strong><br />
                Cette hypothèse doit être vérifiée par mesure terrain avant décision finale, car elle influence fortement la robustesse du ROI.
              </div>

              <div style={{ marginTop: 16 }}>
                <Table
                  headers={["Rang", "Variable", "Impact ROI", "Sens"]}
                  rows={sens.map((r, i) => [
                    i + 1,
                    r.label,
                    `${r.impact.toFixed(1)} pts`,
                    r.direction === "positive" ? "Augmente ROI" : "Réduit ROI"
                  ])}
                />
              </div>
            </div>
          </section>
        )}

        {tab === "cashflow" && (
          <section className="grid2">
            <Panel title="Cashflow cumulé" text="Projection mensuelle après investissement initial.">
              <CashflowChart rows={result.cashflow} />
            </Panel>

            <div className="card">
              <h2>Résultats calculés</h2>
              <Table
                headers={["Indicateur", "Valeur", "Interprétation"]}
                rows={[
                  ["COPQ mensuel", money(result.monthlyCOPQ), "Coût de non-qualité mensuel."],
                  ["COPQ horizon", money(result.horizonCOPQ), "COPQ projeté sur l’horizon."],
                  ["Investissement total", money(result.totalInvestment), "Base + actions sélectionnées."],
                  ["Économies mensuelles", money(result.monthlySavings), "Gains attendus par mois."],
                  ["Économies horizon", money(result.horizonSavings), "Gains totaux projetés."],
                  ["Bénéfice net", money(result.netGain), "Économies - investissement."],
                  ["ROI", pct(result.roi), "Bénéfice net / investissement."],
                  ["Payback", `${result.payback.toFixed(1)} mois`, "Investissement / économies mensuelles."],
                  ["Break-even", pct(result.breakEvenReduction), "Réduction minimale de COPQ requise."],
                  ["NPV simplifié", money(result.npv), "Cashflows actualisés - investissement."]
                ]}
              />
            </div>
          </section>
        )}

        {tab === "report" && (
          <section className="card">
            <h2>Rapport analytique gouvernance qualité</h2>
            <p className="muted">Rapport non décoratif : il transforme les chiffres en décision, conditions de succès et risques.</p>

            <section className="grid3">
              <Metric label="Décision" value={result.decisionScore >= 70 ? "Go" : result.decisionScore >= 50 ? "Pilot" : "Review"} color={tone(result.decisionScore)} note={`Decision score ${result.decisionScore}/100.`} />
              <Metric label="ROI" value={pct(result.roi)} color={tone(result.roi)} note={`Net ${money(result.netGain)}.`} />
              <Metric label="Payback" value={`${result.payback.toFixed(1)} mois`} color={result.payback <= 12 ? P.emerald : P.amber} note="Retour estimé." />
            </section>

            <div className="insight" style={{ marginBottom: 16 }}>
              <strong>Synthèse :</strong><br />
              {result.recommendations.map((r, i) => (
                <span key={i}>• {r}<br /></span>
              ))}
            </div>

            <Table
              headers={["Dimension", "Résultat", "Analyse corrective"]}
              rows={[
                ["COPQ", money(result.monthlyCOPQ), "Le coût de non-qualité est la base de décision. Il doit être suivi mensuellement."],
                ["Realization factor", pct(result.realizationFactor * 100), "Plus l’adoption, la maturité process et la gouvernance sont faibles, plus le ROI réel baisse."],
                ["Gouvernance", `${Math.round(result.governanceScore)}/100`, "Condition critique pour transformer les actions en résultats durables."],
                ["Action prioritaire", result.selected[0]?.title || "Aucune", "L’action doit être testée en pilote avec mesure avant/après."],
                ["Risque", result.roi < 0 ? "ROI négatif" : result.payback > 12 ? "Payback long" : "Risque contrôlable", "Ajuster périmètre, adoption et fréquence de mesure."]
              ]}
            />
          </section>
        )}
      </div>
    </main>
  );
}

function BrandLogo() {
  if (BRAND_LOGO_URL) {
    return <img className="brandLogo" src={BRAND_LOGO_URL} alt="SBM logo" />;
  }

  return (
    <svg className="brandLogo" viewBox="0 0 112 84">
      <rect x="4" y="6" width="104" height="72" rx="20" fill="#10151F" />
      <path d="M22 60 L43 22 L56 47 L68 30 L91 60 Z" fill="#C9A227" />
      <circle cx="77" cy="26" r="8" fill="#0E7490" />
      <path d="M23 64 H91" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity=".9" />
    </svg>
  );
}

function Metric({ label, value, note, color }) {
  return (
    <article className="metric">
      <span>{label}</span>
      <strong style={{ color }}>{value}</strong>
      <p>{note}</p>
    </article>
  );
}

function Field({ label, value, onChange }) {
  return (
    <div className="field">
      <label>{label}</label>
      <input type="number" value={value} onChange={(e) => onChange(e.target.value)} />
      <input
        type="range"
        min="0"
        max={label.toLowerCase().includes("production") ? 5000 : label.toLowerCase().includes("investissement") || label.toLowerCase().includes("coût") ? 25000 : 100}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ marginTop: 8 }}
      />
    </div>
  );
}

function Panel({ title, text, children }) {
  return (
    <div className="card">
      <h2>{title}</h2>
      <p className="muted">{text}</p>
      <div className="chartBox">{children}</div>
    </div>
  );
}

function Table({ headers, rows }) {
  return (
    <div style={{ overflowX: "auto", borderRadius: 18, border: `1px solid ${P.line}` }}>
      <table>
        <thead>
          <tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function COPQChart({ rows }) {
  const max = Math.max(...rows.map((r) => r.value), 1);

  return (
    <svg viewBox="0 0 760 420" width="100%" height="100%">
      <text x="22" y="32" fill={P.ink} fontSize="18" fontWeight="900">Cost of Poor Quality</text>
      {rows.map((r, i) => {
        const y = 68 + i * 46;
        const w = (r.value / max) * 390;
        return (
          <g key={r.label}>
            <text x="24" y={y + 15} fill={P.ink} fontSize="12" fontWeight="800">{r.label}</text>
            <rect x="250" y={y} width="390" height="20" rx="10" fill="#E8EDF3" />
            <rect x="250" y={y} width={w} height="20" rx="10" fill={r.color} />
            <text x="655" y={y + 16} fill={r.color} fontSize="12" fontWeight="900">{money(r.value)}</text>
          </g>
        );
      })}
    </svg>
  );
}

function ScenarioChart({ rows }) {
  const max = Math.max(...rows.map((r) => Math.abs(r.roi)), 1);

  return (
    <svg viewBox="0 0 760 420" width="100%" height="100%">
      <text x="22" y="32" fill={P.ink} fontSize="18" fontWeight="900">ROI scenarios</text>
      <line x1="60" y1="310" x2="700" y2="310" stroke={P.line} />
      {rows.map((r, i) => {
        const x = 110 + i * 210;
        const h = Math.max(12, (Math.abs(r.roi) / max) * 215);
        const y = r.roi >= 0 ? 310 - h : 310;
        const col = tone(r.roi);
        return (
          <g key={r.label}>
            <rect x={x} y={y} width="100" height={h} rx="22" fill={col} opacity=".92" />
            <text x={x + 50} y={y - 12} textAnchor="middle" fill={col} fontSize="18" fontWeight="950">{pct(r.roi)}</text>
            <text x={x + 50} y="346" textAnchor="middle" fill={P.ink} fontSize="13" fontWeight="900">{r.label}</text>
            <text x={x + 50} y="366" textAnchor="middle" fill={P.muted} fontSize="11">{money(r.savings)}</text>
          </g>
        );
      })}
    </svg>
  );
}

function SensitivityChart({ rows }) {
  const max = Math.max(...rows.map((r) => r.impact), 1);

  return (
    <svg viewBox="0 0 760 420" width="100%" height="100%">
      <text x="22" y="32" fill={P.ink} fontSize="18" fontWeight="900">ROI sensitivity ±10%</text>
      {rows.slice(0, 8).map((r, i) => {
        const y = 68 + i * 39;
        const w = (r.impact / max) * 390;
        const col = i < 2 ? P.red : i < 5 ? P.amber : P.teal;
        return (
          <g key={r.key}>
            <text x="24" y={y + 14} fill={P.ink} fontSize="12" fontWeight="800">{r.label}</text>
            <rect x="250" y={y} width="390" height="18" rx="9" fill="#E8EDF3" />
            <rect x="250" y={y} width={w} height="18" rx="9" fill={col} />
            <text x="655" y={y + 14} fill={col} fontSize="12" fontWeight="900">{r.impact.toFixed(1)}</text>
          </g>
        );
      })}
    </svg>
  );
}

function CashflowChart({ rows }) {
  const min = Math.min(...rows.map((r) => r.cumulative), 0);
  const max = Math.max(...rows.map((r) => r.cumulative), 1);
  const range = max - min || 1;

  const points = rows.map((r, i) => {
    const x = 55 + i * (650 / Math.max(1, rows.length - 1));
    const y = 325 - ((r.cumulative - min) / range) * 235;
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg viewBox="0 0 760 420" width="100%" height="100%">
      <text x="22" y="32" fill={P.ink} fontSize="18" fontWeight="900">Cashflow cumulé</text>
      <rect x="45" y="70" width="680" height="280" rx="22" fill="#FAF7EF" stroke={P.line} />
      <polyline points={points} fill="none" stroke={P.emerald} strokeWidth="4" />
      {rows.map((r, i) => {
        const x = 55 + i * (650 / Math.max(1, rows.length - 1));
        const y = 325 - ((r.cumulative - min) / range) * 235;
        return <circle key={r.month} cx={x} cy={y} r="4" fill={r.cumulative >= 0 ? P.emerald : P.red} />;
      })}
      <text x="55" y="375" fill={P.muted} fontSize="12">Mois 1</text>
      <text x="650" y="375" fill={P.muted} fontSize="12">Mois {rows.length}</text>
      <text x="55" y="58" fill={P.red} fontSize="12" fontWeight="900">Min {money(min)}</text>
      <text x="570" y="58" fill={P.emerald} fontSize="12" fontWeight="900">Max {money(max)}</text>
    </svg>
  );
}

function RadarChart({ governance, result }) {
  const axes = [
    ["ROI", Math.min(100, Math.max(0, result.roi))],
    ["Payback", Math.min(100, Math.max(0, 100 - result.payback * 8))],
    ["Adoption", result.realizationFactor * 100],
    ["Governance", result.governanceScore],
    ["Process", result.effectiveDefectReduction * 2],
    ["Decision", result.decisionScore]
  ];

  const cx = 360;
  const cy = 210;
  const radius = 130;

  function point(value, index, extra = 0) {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / axes.length;
    const r = radius * (value / 100) + extra;
    return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
  }

  const polygon = axes.map(([, value], i) => {
    const p = point(Math.min(100, value), i);
    return `${p.x},${p.y}`;
  }).join(" ");

  return (
    <svg viewBox="0 0 760 430" width="100%" height="100%">
      <text x="22" y="32" fill={P.ink} fontSize="18" fontWeight="900">Governance value radar</text>
      {[20, 40, 60, 80, 100].map((level) => {
        const pts = axes.map(([,], i) => {
          const p = point(level, i);
          return `${p.x},${p.y}`;
        }).join(" ");
        return <polygon key={level} points={pts} fill="none" stroke="#E5DED0" />;
      })}
      {axes.map(([label], i) => {
        const p = point(100, i);
        const lp = point(100, i, 28);
        return (
          <g key={label}>
            <line x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="#E5DED0" />
            <text x={lp.x} y={lp.y} fill={P.muted} fontSize="11" textAnchor="middle">{label}</text>
          </g>
        );
      })}
      <polygon points={polygon} fill="rgba(201,162,39,.22)" stroke={P.goldDark} strokeWidth="3" />
      {axes.map(([, value], i) => {
        const p = point(Math.min(100, value), i);
        return <circle key={i} cx={p.x} cy={p.y} r="5" fill={P.goldDark} />;
      })}
    </svg>
  );
}