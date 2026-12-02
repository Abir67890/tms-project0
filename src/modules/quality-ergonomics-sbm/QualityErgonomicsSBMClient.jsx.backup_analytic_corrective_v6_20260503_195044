"use client";

import React, { useMemo, useState } from "react";

const BRAND_LOGO_URL = "/brand/sbm.logo.png.jpg";

const P = {
  night: "#05070B",
  navy: "#07111F",
  ink: "#0B1220",
  paper: "#FFFFFF",
  cloud: "#F6F8FB",
  line: "#D9E2EC",
  muted: "#64748B",
  lime: "#B7E300",
  limeDark: "#607A00",
  cyan: "#06B6D4",
  blue: "#2563EB",
  green: "#16A34A",
  amber: "#F59E0B",
  orange: "#EA580C",
  red: "#DC2626",
  violet: "#7C3AED",
  pink: "#DB2777"
};

const PROCESSES = [
  { id: "coupe", name: "Coupe textile", area: "Préparation matière", target: 96 },
  { id: "piquage", name: "Piquage / couture", area: "Assemblage", target: 97 },
  { id: "repassage", name: "Repassage", area: "Présentation produit", target: 98 },
  { id: "finition", name: "Finition", area: "Accessoires / finitions", target: 97 },
  { id: "controle", name: "Contrôle qualité", area: "Inspection conformité", target: 99 },
  { id: "emballage", name: "Emballage", area: "Sortie client", target: 98 }
];

const DEFECTS = [
  "Erreur dimensionnelle",
  "Bord / couture irrégulière",
  "Pli / tension textile",
  "Erreur marquage / étiquetage",
  "Accessoire manquant",
  "Présentation non conforme",
  "Détection tardive"
];

const SOURCES = ["Méthode", "Matière", "Machine", "Milieu", "Main-d’œuvre"];
const GATES = ["Incoming", "In-process", "Final", "Client / late"];
const SHIFTS = ["Matin", "Après-midi", "Soir"];

const INITIAL_PROD = {
  coupe: 620,
  piquage: 480,
  repassage: 340,
  finition: 410,
  controle: 390,
  emballage: 360
};

const INITIAL_ENV = {
  coupe: { lux: 460, temp: 28, noise: 74, order: 6 },
  piquage: { lux: 520, temp: 26, noise: 69, order: 7 },
  repassage: { lux: 510, temp: 31, noise: 65, order: 6 },
  finition: { lux: 500, temp: 27, noise: 68, order: 6 },
  controle: { lux: 720, temp: 25, noise: 60, order: 8 },
  emballage: { lux: 480, temp: 27, noise: 67, order: 7 }
};

const INITIAL_GAPS = {
  coupe: { standard: 46, trace: 34, selfCheck: 52, variability: 70 },
  piquage: { standard: 35, trace: 30, selfCheck: 40, variability: 56 },
  repassage: { standard: 30, trace: 24, selfCheck: 36, variability: 48 },
  finition: { standard: 42, trace: 31, selfCheck: 44, variability: 62 },
  controle: { standard: 26, trace: 20, selfCheck: 22, variability: 34 },
  emballage: { standard: 22, trace: 18, selfCheck: 26, variability: 26 }
};

const INITIAL_INCIDENTS = [
  { id: 1, process: "coupe", defect: "Erreur dimensionnelle", qty: 7, severity: 5, gate: "Final", source: "Méthode", shift: "Matin" },
  { id: 2, process: "coupe", defect: "Pli / tension textile", qty: 4, severity: 4, gate: "In-process", source: "Matière", shift: "Après-midi" },
  { id: 3, process: "piquage", defect: "Bord / couture irrégulière", qty: 6, severity: 4, gate: "Final", source: "Main-d’œuvre", shift: "Matin" },
  { id: 4, process: "repassage", defect: "Présentation non conforme", qty: 5, severity: 3, gate: "Final", source: "Milieu", shift: "Après-midi" },
  { id: 5, process: "finition", defect: "Accessoire manquant", qty: 4, severity: 4, gate: "Final", source: "Méthode", shift: "Soir" },
  { id: 6, process: "controle", defect: "Détection tardive", qty: 6, severity: 5, gate: "Client / late", source: "Méthode", shift: "Matin" },
  { id: 7, process: "emballage", defect: "Erreur marquage / étiquetage", qty: 5, severity: 3, gate: "Final", source: "Main-d’œuvre", shift: "Après-midi" },
  { id: 8, process: "coupe", defect: "Erreur dimensionnelle", qty: 5, severity: 5, gate: "Client / late", source: "Méthode", shift: "Soir" }
];

const INITIAL_CAPA = [
  { id: 1, title: "Standard visuel dimensions client", process: "coupe", owner: "Qualité", priority: "P1", status: "Open" },
  { id: 2, title: "Quality gate en cours de piquage", process: "piquage", owner: "Production", priority: "P1", status: "In progress" },
  { id: 3, title: "Poka-yoke accessoires finition", process: "finition", owner: "Méthodes", priority: "P2", status: "Open" },
  { id: 4, title: "Boucle réclamation client / late claims", process: "controle", owner: "Qualité", priority: "P1", status: "Closed" }
];

function sum(arr, fn = (x) => x) {
  return arr.reduce((acc, item) => acc + fn(item), 0);
}

function avg(arr, fn = (x) => x) {
  return arr.length ? sum(arr, fn) / arr.length : 0;
}

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(value) || 0));
}

function processName(id) {
  return PROCESSES.find((p) => p.id === id)?.name || id;
}

function tone(v) {
  if (v >= 75) return P.red;
  if (v >= 55) return P.orange;
  if (v >= 35) return P.amber;
  return P.green;
}

function envRisk(e) {
  let risk = 0;
  if (e.lux < 500) risk += (500 - e.lux) * 0.09;
  if (e.temp > 26) risk += (e.temp - 26) * 4.5;
  if (e.noise > 70) risk += (e.noise - 70) * 3;
  risk += (10 - e.order) * 5;
  return clamp(Math.round(risk));
}

function compute({ incidents, production, env, gaps, capa }) {
  const totalProduction = sum(Object.values(production));
  const totalDefects = sum(incidents, (i) => i.qty);
  const severeDefects = sum(incidents.filter((i) => i.severity >= 4), (i) => i.qty);
  const lateDefects = sum(incidents.filter((i) => i.gate === "Client / late"), (i) => i.qty);
  const fpy = clamp(100 - (totalDefects / Math.max(1, totalProduction)) * 100);
  const lateRate = totalDefects ? (lateDefects / totalDefects) * 100 : 0;
  const capaClosure = capa.length ? (capa.filter((c) => c.status === "Closed").length / capa.length) * 100 : 0;

  const processRows = PROCESSES.map((p) => {
    const rows = incidents.filter((i) => i.process === p.id);
    const qty = sum(rows, (i) => i.qty);
    const weighted = sum(rows, (i) => i.qty * i.severity + (i.gate === "Client / late" ? i.qty * 3 : 0));
    const gapAvg = avg(Object.values(gaps[p.id]));
    const er = envRisk(env[p.id]);
    const prod = production[p.id] || 1;
    const defectRate = (qty / prod) * 100;
    const fpyLocal = clamp(100 - defectRate);
    const score = clamp(Math.round(defectRate * 8 + weighted * 0.85 + gapAvg * 0.26 + er * 0.22));
    return { ...p, qty, prod, weighted, gapAvg, envRisk: er, defectRate, fpy: fpyLocal, score };
  }).sort((a, b) => b.score - a.score);

  const pareto = DEFECTS.map((d) => {
    const rows = incidents.filter((i) => i.defect === d);
    return { label: d, qty: sum(rows, (i) => i.qty), severity: avg(rows, (i) => i.severity) };
  }).filter((r) => r.qty > 0).sort((a, b) => b.qty - a.qty);

  const gateRows = GATES.map((g) => ({
    label: g,
    qty: sum(incidents.filter((i) => i.gate === g), (i) => i.qty)
  }));

  const sourceRows = SOURCES.map((s) => ({
    label: s,
    qty: sum(incidents.filter((i) => i.source === s), (i) => i.qty)
  })).sort((a, b) => b.qty - a.qty);

  const fmea = DEFECTS.map((d) => {
    const rows = incidents.filter((i) => i.defect === d);
    const qty = sum(rows, (i) => i.qty);
    const severity = rows.length ? Math.max(1, Math.round(avg(rows, (i) => i.severity) * 2)) : 1;
    const occurrence = Math.min(10, Math.max(1, Math.round(qty / 2)));
    const late = sum(rows.filter((i) => i.gate === "Client / late"), (i) => i.qty);
    const detection = qty ? Math.max(1, Math.round(1 + (late / qty) * 9)) : 1;
    return { mode: d, qty, severity, occurrence, detection, rpn: severity * occurrence * detection };
  }).filter((r) => r.qty > 0).sort((a, b) => b.rpn - a.rpn);

  const maturity = clamp(Math.round(
    fpy * 0.25 +
    (100 - lateRate) * 0.25 +
    capaClosure * 0.18 +
    (100 - avg(processRows, (p) => p.envRisk)) * 0.16 +
    (100 - avg(processRows, (p) => p.gapAvg)) * 0.16
  ));

  return {
    totalProduction,
    totalDefects,
    severeDefects,
    lateDefects,
    fpy,
    lateRate,
    capaClosure,
    processRows,
    pareto,
    gateRows,
    sourceRows,
    fmea,
    maturity,
    critical: processRows[0],
    dominant: pareto[0]
  };
}

export default function QualityErgonomicsSBMClient() {
  const [tab, setTab] = useState("overview");
  const [selected, setSelected] = useState("coupe");
  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS);
  const [production, setProduction] = useState(INITIAL_PROD);
  const [env, setEnv] = useState(INITIAL_ENV);
  const [gaps, setGaps] = useState(INITIAL_GAPS);
  const [capa, setCapa] = useState(INITIAL_CAPA);

  const [draft, setDraft] = useState({
    process: "coupe",
    defect: "Erreur dimensionnelle",
    qty: 2,
    severity: 4,
    gate: "In-process",
    source: "Méthode",
    shift: "Matin"
  });

  const data = useMemo(
    () => compute({ incidents, production, env, gaps, capa }),
    [incidents, production, env, gaps, capa]
  );

  const selectedRow = data.processRows.find((p) => p.id === selected) || data.processRows[0];

  function addIncident() {
    setIncidents((prev) => [{ ...draft, id: Date.now() }, ...prev]);
  }

  function removeIncident(id) {
    setIncidents((prev) => prev.filter((i) => i.id !== id));
  }

  function updateProduction(id, value) {
    setProduction((p) => ({ ...p, [id]: Number(value) || 0 }));
  }

  function updateEnv(id, key, value) {
    setEnv((p) => ({ ...p, [id]: { ...p[id], [key]: Number(value) || 0 } }));
  }

  function updateGap(id, key, value) {
    setGaps((p) => ({ ...p, [id]: { ...p[id], [key]: Number(value) || 0 } }));
  }

  function updateCapa(id, status) {
    setCapa((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
  }

  function exportJson() {
    const payload = {
      title: "SBM Premium Quality Intelligence Cockpit",
      generatedAt: new Date().toISOString(),
      production,
      env,
      gaps,
      incidents,
      capa,
      metrics: data
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "SBM_quality_premium_cockpit.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <main className="qeShell">
      <style>{`
        * { box-sizing: border-box; }
        html, body {
          margin: 0;
          background:
            radial-gradient(circle at 10% 0%, rgba(183,227,0,.18), transparent 28%),
            radial-gradient(circle at 92% 6%, rgba(6,182,212,.20), transparent 32%),
            radial-gradient(circle at 72% 86%, rgba(124,58,237,.13), transparent 34%),
            linear-gradient(135deg, #07111F, #04070D 70%);
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .qeShell {
          min-height: 100vh;
          padding: 18px;
          color: #0B1220;
          font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif;
        }
        .qeWrap { max-width: 1740px; margin: 0 auto; }
        .qeHero {
          border: 1px solid rgba(255,255,255,.22);
          border-radius: 36px;
          background:
            linear-gradient(135deg, rgba(255,255,255,.98), rgba(248,250,252,.94)),
            radial-gradient(circle at top right, rgba(183,227,0,.15), transparent 38%);
          box-shadow: 0 36px 120px rgba(0,0,0,.40);
          padding: 28px;
          display: grid;
          grid-template-columns: 1.25fr .75fr;
          gap: 22px;
          margin-bottom: 18px;
          position: relative;
          overflow: hidden;
        }
        .qeHero:before {
          content: "";
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(15,23,42,.045) 1px, transparent 1px),
            linear-gradient(90deg, rgba(15,23,42,.045) 1px, transparent 1px);
          background-size: 34px 34px;
          pointer-events: none;
        }
        .qeHero > * { position: relative; z-index: 1; }
        .brandRow {
          display: flex;
          gap: 12px;
          align-items: center;
          margin-bottom: 18px;
        }
        .brandLogo {
          width: 92px;
          height: 68px;
          object-fit: contain;
          border-radius: 18px;
          background: white;
          border: 1px solid #D9E2EC;
          padding: 8px;
        }
        .brandName strong {
          display: block;
          font-size: 34px;
          color: #0B1220;
          line-height: 1;
          letter-spacing: -1.4px;
        }
        .brandName span {
          display: block;
          color: #64748B;
          font-size: 10px;
          font-weight: 950;
          letter-spacing: 1.25px;
          text-transform: uppercase;
        }
        .badge {
          display: inline-flex;
          border-radius: 999px;
          padding: 8px 12px;
          background: rgba(183,227,0,.16);
          color: #607A00;
          border: 1px solid rgba(183,227,0,.38);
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
          color: #0B1220;
        }
        .heroText {
          color: #64748B;
          line-height: 1.65;
          max-width: 980px;
          font-size: 15px;
        }
        .heroPanel {
          border: 1px solid #D9E2EC;
          border-radius: 30px;
          background:
            linear-gradient(135deg,#F8FAFC,#FFFFFF);
          padding: 18px;
          box-shadow: inset 0 1px 0 rgba(255,255,255,.8);
        }
        .tabs, .btnRow {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .tabs { margin-bottom: 18px; }
        button, select, input { font: inherit; }
        button {
          border: 1px solid #D9E2EC;
          border-radius: 14px;
          padding: 10px 13px;
          background: #FFFFFF;
          color: #0B1220;
          font-weight: 900;
          cursor: pointer;
        }
        .activeTab, .primaryBtn {
          background: #B7E300;
          border-color: #607A00;
          color: #0B1220;
        }
        .grid6 { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; margin-bottom: 18px; }
        .grid4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 18px; }
        .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 18px; }
        .layout { display: grid; grid-template-columns: 330px minmax(0,1fr); gap: 18px; }
        .card {
          border: 1px solid rgba(255,255,255,.20);
          border-radius: 30px;
          background: rgba(255,255,255,.975);
          box-shadow: 0 26px 84px rgba(0,0,0,.23);
          padding: 18px;
        }
        .card h2 { margin: 0 0 6px; color: #0B1220; font-size: 24px; letter-spacing: -1px; }
        .muted { color: #64748B; font-size: 13px; line-height: 1.55; }
        .metric {
          border: 1px solid #D9E2EC;
          border-radius: 24px;
          background: white;
          padding: 14px;
          box-shadow: 0 8px 26px rgba(15,23,42,.06);
        }
        .metric span {
          display: block;
          color: #64748B;
          font-size: 10px;
          font-weight: 950;
          text-transform: uppercase;
          letter-spacing: .08em;
          margin-bottom: 8px;
        }
        .metric strong { display: block; font-size: 27px; line-height: 1; }
        .metric p { margin: 8px 0 0; color: #64748B; font-size: 12px; line-height: 1.45; }
        .processBtn {
          width: 100%;
          text-align: left;
          border-radius: 20px;
          margin-bottom: 8px;
          padding: 12px;
        }
        .processBtn.active {
          border-color: #607A00;
          background: rgba(183,227,0,.15);
        }
        .bar { height: 8px; border-radius: 999px; background: #E8EDF3; overflow: hidden; margin-top: 7px; }
        .bar > i { display: block; height: 100%; border-radius: 999px; }
        .formGrid { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 10px; margin-top: 12px; }
        .field {
          border: 1px solid #D9E2EC;
          border-radius: 18px;
          background: #F6F8FB;
          padding: 10px;
        }
        .field label {
          display: block;
          color: #0B1220;
          font-size: 12px;
          font-weight: 850;
          margin-bottom: 7px;
        }
        .field input, .field select {
          width: 100%;
          border: 1px solid #D9E2EC;
          border-radius: 12px;
          padding: 8px 10px;
          background: white;
          color: #0B1220;
        }
        .chartBox {
          border: 1px solid #D9E2EC;
          border-radius: 24px;
          background: white;
          padding: 12px;
          overflow: hidden;
          min-height: 430px;
        }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th {
          text-align: left;
          background: #0B1220;
          color: white;
          padding: 10px 8px;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: .08em;
        }
        td {
          padding: 10px 8px;
          border-bottom: 1px solid #D9E2EC;
          color: #64748B;
          line-height: 1.4;
          vertical-align: top;
        }
        td:first-child { color: #0B1220; font-weight: 900; }
        .pill {
          display: inline-flex;
          padding: 4px 8px;
          border-radius: 999px;
          font-size: 10px;
          font-weight: 900;
          border: 1px solid #D9E2EC;
        }
        @media print {
          html, body { background: white !important; }
          .qeShell { background: white !important; padding: 0 !important; }
          .tabs, .btnRow, button { display: none !important; }
          .qeHero, .card { box-shadow: none !important; border: 1px solid #D9E2EC !important; }
        }
        @media (max-width: 1300px) {
          .qeHero, .layout, .grid2, .grid4, .grid6, .formGrid { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="qeWrap">
        <section className="qeHero">
          <div>
            <div className="brandRow">
              <BrandLogo />
              <div className="brandName">
                <strong>SBM</strong>
                <span>Tunisie · Textile Quality Intelligence</span>
              </div>
            </div>

            <div className="badge">Premium Industrial Quality Cockpit · SPC · Pareto · FMEA · CAPA</div>
            <h1>Qualité activité & détection intelligente des défauts</h1>
            <p className="heroText">
              Cockpit qualité industriel premium : incidents modifiables, calculs temps réel, FPY,
              détection tardive, Pareto, 5M, AMDEC/FMEA, SPC, Quality Gates, CAPA, ambiances atelier
              et écarts prescrit/réel. Le design est plus clair, plus élégant, et centré décision terrain.
            </p>

            <div className="btnRow" style={{ marginTop: 16 }}>
              <button onClick={exportJson}>Export JSON</button>
              <button className="primaryBtn" onClick={() => window.print()}>Export PDF</button>
            </div>
          </div>

          <div className="heroPanel">
            <Metric label="Quality maturity" value={`${data.maturity}/100`} color={tone(100 - data.maturity)} note="FPY, late detection, CAPA, environnement et conformité." />
            <div style={{ marginTop: 14 }}>
              <Metric label="Critical process" value={data.critical?.name || "-"} color={tone(data.critical?.score || 0)} note={`Risk score ${data.critical?.score || 0}/100`} small />
            </div>
          </div>
        </section>

        <section className="grid6">
          <Metric label="Production" value={Math.round(data.totalProduction)} color={P.blue} note="Volume total." />
          <Metric label="NC / defects" value={data.totalDefects} color={P.red} note="Quantité totale." />
          <Metric label="Severe defects" value={data.severeDefects} color={P.orange} note="Sévérité ≥ 4." />
          <Metric label="FPY" value={`${data.fpy.toFixed(1)}%`} color={tone(100 - data.fpy)} note="First Pass Yield." />
          <Metric label="Late detection" value={`${data.lateRate.toFixed(1)}%`} color={tone(data.lateRate)} note="Client / late." />
          <Metric label="CAPA closure" value={`${data.capaClosure.toFixed(1)}%`} color={tone(100 - data.capaClosure)} note="Actions fermées." />
        </section>

        <section className="layout">
          <aside className="card">
            <h2>Postes SBM</h2>
            <p className="muted">Risque calculé depuis incidents, volume, écarts et environnement.</p>

            {data.processRows.map((p) => (
              <button key={p.id} className={`processBtn ${selected === p.id ? "active" : ""}`} onClick={() => setSelected(p.id)}>
                <strong>{p.name}</strong>
                <div className="muted">{p.area} · Prod {p.prod} · NC {p.qty}</div>
                <div className="bar"><i style={{ width: `${p.score}%`, background: tone(p.score) }} /></div>
                <div style={{ color: tone(p.score), fontWeight: 900, marginTop: 6 }}>
                  Risk {p.score}/100 · FPY {p.fpy.toFixed(1)}%
                </div>
              </button>
            ))}
          </aside>

          <main>
            <div className="tabs">
              {[
                ["overview", "Executive"],
                ["incidents", "Incident Console"],
                ["spc", "SPC"],
                ["pareto", "Pareto & 5M"],
                ["fmea", "FMEA"],
                ["control", "Process Control"],
                ["environment", "Environment"],
                ["capa", "CAPA"]
              ].map(([id, label]) => (
                <button key={id} className={tab === id ? "activeTab" : ""} onClick={() => setTab(id)}>
                  {label}
                </button>
              ))}
            </div>

            {tab === "overview" && (
              <div className="grid2">
                <Panel title="Process risk map" text="Risques par poste calculés avec incidents, volume, écarts et environnement.">
                  <ProcessRiskChart rows={data.processRows} />
                </Panel>
                <Panel title="Quality gates" text="La qualité industrielle performante détecte tôt, pas seulement au contrôle final.">
                  <GateChart rows={data.gateRows} />
                </Panel>
              </div>
            )}

            {tab === "incidents" && (
              <div className="card">
                <h2>Incident Console</h2>
                <p className="muted">Ajoute ou supprime des non-conformités : tous les calculs changent instantanément.</p>

                <div className="formGrid">
                  <SelectField label="Poste" value={draft.process} onChange={(v) => setDraft({ ...draft, process: v })} options={PROCESSES.map((p) => [p.id, p.name])} />
                  <SelectField label="Défaut" value={draft.defect} onChange={(v) => setDraft({ ...draft, defect: v })} options={DEFECTS.map((d) => [d, d])} />
                  <NumberField label="Quantité" value={draft.qty} onChange={(v) => setDraft({ ...draft, qty: v })} />
                  <NumberField label="Sévérité 1-5" value={draft.severity} onChange={(v) => setDraft({ ...draft, severity: v })} />
                  <SelectField label="Quality gate" value={draft.gate} onChange={(v) => setDraft({ ...draft, gate: v })} options={GATES.map((g) => [g, g])} />
                  <SelectField label="Source 5M" value={draft.source} onChange={(v) => setDraft({ ...draft, source: v })} options={SOURCES.map((s) => [s, s])} />
                  <SelectField label="Shift" value={draft.shift} onChange={(v) => setDraft({ ...draft, shift: v })} options={SHIFTS.map((s) => [s, s])} />
                </div>

                <div className="btnRow" style={{ marginTop: 12 }}>
                  <button className="primaryBtn" onClick={addIncident}>Ajouter NC</button>
                </div>

                <div style={{ marginTop: 16, overflowX: "auto" }}>
                  <table>
                    <thead>
                      <tr>
                        <th>Poste</th><th>Défaut</th><th>Qty</th><th>Sev</th><th>Gate</th><th>5M</th><th>Shift</th><th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {incidents.map((i) => (
                        <tr key={i.id}>
                          <td>{processName(i.process)}</td>
                          <td>{i.defect}</td>
                          <td>{i.qty}</td>
                          <td>{i.severity}</td>
                          <td>{i.gate}</td>
                          <td>{i.source}</td>
                          <td>{i.shift}</td>
                          <td><button onClick={() => removeIncident(i.id)}>Supprimer</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "spc" && (
              <div className="grid2">
                <Panel title="SPC defect rate" text="Carte simple : taux de défaut par poste vs cible FPY.">
                  <SPCChart rows={data.processRows} />
                </Panel>
                <div className="card">
                  <h2>Poste sélectionné</h2>
                  <section className="grid4">
                    <Metric label="Poste" value={selectedRow?.name || "-"} color={tone(selectedRow?.score || 0)} note={selectedRow?.area || ""} small />
                    <Metric label="Risk" value={`${selectedRow?.score || 0}/100`} color={tone(selectedRow?.score || 0)} note="Score global." />
                    <Metric label="FPY" value={`${selectedRow?.fpy.toFixed(1) || 0}%`} color={tone(100 - (selectedRow?.fpy || 0))} note="First Pass Yield." />
                    <Metric label="Env risk" value={`${selectedRow?.envRisk || 0}/100`} color={tone(selectedRow?.envRisk || 0)} note="Ambiances." />
                  </section>
                </div>
              </div>
            )}

            {tab === "pareto" && (
              <div className="grid2">
                <Panel title="Pareto defects" text="Priorisation automatique des familles de défauts.">
                  <ParetoChart rows={data.pareto} />
                </Panel>
                <Panel title="5M source map" text="Méthode, Matière, Machine, Milieu, Main-d’œuvre.">
                  <SourceChart rows={data.sourceRows} />
                </Panel>
              </div>
            )}

            {tab === "fmea" && (
              <div className="card">
                <h2>FMEA / AMDEC qualité</h2>
                <p className="muted">RPN = Severity × Occurrence × Detection. Plus RPN est haut, plus l’action qualité est prioritaire.</p>

                <div style={{ overflowX: "auto" }}>
                  <table>
                    <thead>
                      <tr>
                        <th>Mode de défaillance</th><th>Qty</th><th>Severity</th><th>Occurrence</th><th>Detection</th><th>RPN</th><th>Décision</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.fmea.map((r) => (
                        <tr key={r.mode}>
                          <td>{r.mode}</td>
                          <td>{r.qty}</td>
                          <td>{r.severity}</td>
                          <td>{r.occurrence}</td>
                          <td>{r.detection}</td>
                          <td style={{ color: tone(Math.min(100, r.rpn / 4)), fontWeight: 950 }}>{r.rpn}</td>
                          <td>{r.rpn >= 160 ? "QRQC immédiat + CAPA P1" : r.rpn >= 80 ? "Analyse 5M + action P2" : "Surveillance standard"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "control" && (
              <div className="grid2">
                <div className="card">
                  <h2>Volumes & écarts prescrit / réel</h2>
                  <p className="muted">Modifie les données par poste : le risque et la maturité changent.</p>

                  {PROCESSES.map((p) => (
                    <div key={p.id} style={{ marginBottom: 18 }}>
                      <h3>{p.name}</h3>
                      <div className="formGrid">
                        <NumberField label="Production" value={production[p.id]} onChange={(v) => updateProduction(p.id, v)} />
                        <NumberField label="Standard gap" value={gaps[p.id].standard} onChange={(v) => updateGap(p.id, "standard", v)} />
                        <NumberField label="Traceability gap" value={gaps[p.id].trace} onChange={(v) => updateGap(p.id, "trace", v)} />
                        <NumberField label="Self-check gap" value={gaps[p.id].selfCheck} onChange={(v) => updateGap(p.id, "selfCheck", v)} />
                        <NumberField label="Variability gap" value={gaps[p.id].variability} onChange={(v) => updateGap(p.id, "variability", v)} />
                      </div>
                    </div>
                  ))}
                </div>

                <Panel title="Conformance chart" text="La conformité diminue quand les écarts prescrit/réel augmentent.">
                  <ConformanceChart rows={data.processRows} />
                </Panel>
              </div>
            )}

            {tab === "environment" && (
              <div className="grid2">
                <div className="card">
                  <h2>Ambiances qualité atelier</h2>
                  <p className="muted">Lux, chaleur, bruit et ordre du poste peuvent augmenter les erreurs et la détection tardive.</p>

                  {PROCESSES.map((p) => (
                    <div key={p.id} style={{ marginBottom: 18 }}>
                      <h3>{p.name}</h3>
                      <div className="formGrid">
                        <NumberField label="Lux" value={env[p.id].lux} onChange={(v) => updateEnv(p.id, "lux", v)} />
                        <NumberField label="Température" value={env[p.id].temp} onChange={(v) => updateEnv(p.id, "temp", v)} />
                        <NumberField label="Bruit dB" value={env[p.id].noise} onChange={(v) => updateEnv(p.id, "noise", v)} />
                        <NumberField label="Ordre 0-10" value={env[p.id].order} onChange={(v) => updateEnv(p.id, "order", v)} />
                      </div>
                    </div>
                  ))}
                </div>

                <Panel title="Environment quality risk" text="Risque calculé par lux insuffisant, chaleur, bruit et organisation.">
                  <EnvironmentChart rows={data.processRows} />
                </Panel>
              </div>
            )}

            {tab === "capa" && (
              <div className="grid2">
                <div className="card">
                  <h2>CAPA board</h2>
                  <p className="muted">Change le statut : le taux de clôture et la maturité changent.</p>

                  <table>
                    <thead>
                      <tr>
                        <th>Action</th><th>Process</th><th>Owner</th><th>Priority</th><th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {capa.map((c) => (
                        <tr key={c.id}>
                          <td>{c.title}</td>
                          <td>{processName(c.process)}</td>
                          <td>{c.owner}</td>
                          <td><span className="pill">{c.priority}</span></td>
                          <td>
                            <select value={c.status} onChange={(e) => updateCapa(c.id, e.target.value)}>
                              <option>Open</option>
                              <option>In progress</option>
                              <option>Closed</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="card">
                  <h2>CAPA maturity impact</h2>
                  <section className="grid4">
                    <Metric label="Closure" value={`${data.capaClosure.toFixed(1)}%`} color={tone(100 - data.capaClosure)} note="Actions closed." />
                    <Metric label="Open" value={capa.filter((c) => c.status === "Open").length} color={P.orange} note="À traiter." />
                    <Metric label="Progress" value={capa.filter((c) => c.status === "In progress").length} color={P.cyan} note="En cours." />
                    <Metric label="Closed" value={capa.filter((c) => c.status === "Closed").length} color={P.green} note="Clôturées." />
                  </section>
                </div>
              </div>
            )}
          </main>
        </section>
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
      <rect x="4" y="6" width="104" height="72" rx="20" fill="#0F172A" />
      <path d="M22 60 L43 22 L56 47 L68 30 L91 60 Z" fill="#B7E300" />
      <circle cx="77" cy="26" r="8" fill="#22D3EE" />
      <path d="M23 64 H91" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity=".9" />
    </svg>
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

function Metric({ label, value, note, color, small = false }) {
  return (
    <article className="metric">
      <span>{label}</span>
      <strong style={{ color, fontSize: small ? 21 : 27 }}>{value}</strong>
      <p>{note}</p>
    </article>
  );
}

function NumberField({ label, value, onChange }) {
  return (
    <div className="field">
      <label>{label}</label>
      <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value) || 0)} />
    </div>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <div className="field">
      <label>{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}

function HorizontalBars({ title, rows, labelKey, valueKey, colorFn }) {
  const max = Math.max(...rows.map((r) => r[valueKey]), 1);

  return (
    <svg viewBox="0 0 760 410" width="100%" height="100%">
      <text x="22" y="32" fill={P.ink} fontSize="18" fontWeight="900">{title}</text>
      {rows.map((r, i) => {
        const y = 68 + i * 46;
        const w = (r[valueKey] / max) * 400;
        const col = colorFn ? colorFn(r[valueKey], r, i) : P.cyan;

        return (
          <g key={`${r[labelKey]}-${i}`}>
            <text x="24" y={y + 15} fill={P.ink} fontSize="12" fontWeight="800">{r[labelKey]}</text>
            <rect x="255" y={y} width="400" height="20" rx="10" fill="#E8EDF3" />
            <rect x="255" y={y} width={w} height="20" rx="10" fill={col} />
            <text x="674" y={y + 16} fill={col} fontSize="12" fontWeight="900">{Math.round(r[valueKey])}</text>
          </g>
        );
      })}
    </svg>
  );
}

function ProcessRiskChart({ rows }) {
  return <HorizontalBars title="Process quality risk" rows={rows} labelKey="name" valueKey="score" colorFn={(v) => tone(v)} />;
}

function ParetoChart({ rows }) {
  return <HorizontalBars title="Pareto defects" rows={rows} labelKey="label" valueKey="qty" colorFn={(v, r, i) => i < 2 ? P.red : i < 4 ? P.orange : P.cyan} />;
}

function SourceChart({ rows }) {
  return <HorizontalBars title="5M source map" rows={rows} labelKey="label" valueKey="qty" colorFn={(v, r, i) => [P.violet, P.blue, P.orange, P.cyan, P.green][i % 5]} />;
}

function EnvironmentChart({ rows }) {
  const envRows = rows.map((r) => ({ label: r.name, value: r.envRisk }));
  return <HorizontalBars title="Environment risk by process" rows={envRows} labelKey="label" valueKey="value" colorFn={(v) => tone(v)} />;
}

function ConformanceChart({ rows }) {
  const conf = rows.map((r) => ({ label: r.name, value: Math.max(0, 100 - r.gapAvg) }));
  return <HorizontalBars title="Conformance by process" rows={conf} labelKey="label" valueKey="value" colorFn={(v) => tone(100 - v)} />;
}

function GateChart({ rows }) {
  return (
    <svg viewBox="0 0 760 410" width="100%" height="100%">
      <text x="22" y="32" fill={P.ink} fontSize="18" fontWeight="900">Quality gates distribution</text>
      <line x1="40" y1="315" x2="720" y2="315" stroke={P.line} />
      {rows.map((r, i) => {
        const x = 70 + i * 165;
        const h = Math.max(12, r.qty * 16);
        const y = 315 - h;
        const col = r.label === "Client / late" ? P.red : r.label === "Final" ? P.orange : P.green;

        return (
          <g key={r.label}>
            <rect x={x} y={y} width="90" height={h} rx="20" fill={col} opacity=".9" />
            <text x={x + 45} y={y - 10} textAnchor="middle" fill={col} fontSize="16" fontWeight="950">{r.qty}</text>
            <text x={x + 45} y="350" textAnchor="middle" fill={P.ink} fontSize="12" fontWeight="900">{r.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function SPCChart({ rows }) {
  return (
    <svg viewBox="0 0 760 410" width="100%" height="100%">
      <text x="22" y="32" fill={P.ink} fontSize="18" fontWeight="900">SPC defect rate by process</text>
      <rect x="50" y="62" width="660" height="260" rx="20" fill="#F8FAFC" stroke={P.line} />
      <line x1="60" y1="262" x2="700" y2="262" stroke={P.green} strokeDasharray="6 6" />
      <text x="604" y="252" fill={P.green} fontSize="11" fontWeight="900">Target zone</text>

      {rows.map((r, i) => {
        const x = 85 + i * 100;
        const y = 312 - Math.min(220, r.defectRate * 30);
        const col = r.defectRate > 4 ? P.red : r.defectRate > 2 ? P.orange : P.green;
        return (
          <g key={r.id}>
            <circle cx={x} cy={y} r="10" fill={col} />
            <text x={x} y={y - 16} textAnchor="middle" fill={col} fontSize="11" fontWeight="900">{r.defectRate.toFixed(1)}%</text>
            <text x={x} y="352" textAnchor="middle" fill={P.muted} fontSize="10">{r.name.split(" ")[0]}</text>
          </g>
        );
      })}
    </svg>
  );
}