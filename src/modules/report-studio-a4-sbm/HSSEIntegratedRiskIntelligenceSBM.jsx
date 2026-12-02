"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React, { useMemo, useState } from "react";

const MONTHS = ["Janv", "Févr", "Mars", "Avr", "Mai", "Juin", "Juil", "Août", "Sept", "Oct", "Nov", "Déc"];

const INCIDENTS = [
  { month: "Janv", hours: 2200, atStop: 0, atNoStop: 1, nearMiss: 0, dangerous: 1, lostDays: 0, cost: 150 },
  { month: "Févr", hours: 2000, atStop: 1, atNoStop: 0, nearMiss: 1, dangerous: 0, lostDays: 5, cost: 850 },
  { month: "Mars", hours: 2100, atStop: 0, atNoStop: 1, nearMiss: 0, dangerous: 0, lostDays: 0, cost: 200 },
  { month: "Avr", hours: 2200, atStop: 1, atNoStop: 1, nearMiss: 0, dangerous: 1, lostDays: 10, cost: 1520 },
  { month: "Mai", hours: 2200, atStop: 1, atNoStop: 0, nearMiss: 0, dangerous: 0, lostDays: 7, cost: 950 },
  { month: "Juin", hours: 2100, atStop: 0, atNoStop: 1, nearMiss: 1, dangerous: 1, lostDays: 0, cost: 100 },
  { month: "Juil", hours: 2300, atStop: 0, atNoStop: 0, nearMiss: 0, dangerous: 0, lostDays: 0, cost: 0 },
  { month: "Août", hours: 2100, atStop: 0, atNoStop: 1, nearMiss: 0, dangerous: 1, lostDays: 0, cost: 100 },
  { month: "Sept", hours: 2200, atStop: 0, atNoStop: 0, nearMiss: 1, dangerous: 0, lostDays: 0, cost: 0 },
  { month: "Oct", hours: 2300, atStop: 0, atNoStop: 1, nearMiss: 0, dangerous: 1, lostDays: 0, cost: 120 },
  { month: "Nov", hours: 2000, atStop: 0, atNoStop: 0, nearMiss: 0, dangerous: 0, lostDays: 0, cost: 0 },
  { month: "Déc", hours: 2200, atStop: 0, atNoStop: 0, nearMiss: 0, dangerous: 0, lostDays: 0, cost: 0 },
];

const ENVIRONMENT = [
  { month: "Janv", electricity: 12500, water: 180, gas: 320, co2: 8.2, hazardousWaste: 45, recycle: 32 },
  { month: "Févr", electricity: 11800, water: 165, gas: 290, co2: 7.8, hazardousWaste: 38, recycle: 35 },
  { month: "Mars", electricity: 12200, water: 175, gas: 310, co2: 8.0, hazardousWaste: 42, recycle: 38 },
  { month: "Avr", electricity: 13100, water: 190, gas: 340, co2: 8.6, hazardousWaste: 50, recycle: 40 },
  { month: "Mai", electricity: 13400, water: 195, gas: 350, co2: 8.8, hazardousWaste: 48, recycle: 42 },
  { month: "Juin", electricity: 14200, water: 210, gas: 380, co2: 9.3, hazardousWaste: 55, recycle: 44 },
  { month: "Juil", electricity: 14800, water: 220, gas: 395, co2: 9.7, hazardousWaste: 58, recycle: 45 },
  { month: "Août", electricity: 13500, water: 200, gas: 360, co2: 8.9, hazardousWaste: 52, recycle: 45 },
  { month: "Sept", electricity: 12800, water: 185, gas: 330, co2: 8.4, hazardousWaste: 44, recycle: 48 },
  { month: "Oct", electricity: 12100, water: 175, gas: 305, co2: 7.9, hazardousWaste: 40, recycle: 50 },
  { month: "Nov", electricity: 11600, water: 168, gas: 285, co2: 7.6, hazardousWaste: 36, recycle: 52 },
  { month: "Déc", electricity: 12000, water: 172, gas: 295, co2: 7.8, hazardousWaste: 39, recycle: 52 },
];

const ISO_CLAUSES = [
  { clause: "§4", title: "Contexte de l'organisme", score: 70 },
  { clause: "§5", title: "Leadership", score: 85 },
  { clause: "§6", title: "Planification / DUERP", score: 65 },
  { clause: "§7", title: "Support", score: 80 },
  { clause: "§8", title: "Opération", score: 72 },
  { clause: "§9", title: "Évaluation", score: 65 },
  { clause: "§10", title: "Amélioration", score: 70 },
];

const RISK_FAMILIES = [
  {
    id: "mechanical",
    label: "Risques mécaniques",
    exposure: 61,
    examples: "machines, pièces en mouvement, coupure, coincement",
    prevention: "protecteurs, consignation, maintenance, formation opérateur",
  },
  {
    id: "physical",
    label: "Risques physiques",
    exposure: 58,
    examples: "bruit, vibrations, chaleur, éclairage, rayonnements",
    prevention: "mesures ambiance, protections, réduction à la source",
  },
  {
    id: "manualHandling",
    label: "Manutentions",
    exposure: 84,
    examples: "port de tissu, traction, flexion, manutention de grandes dimensions",
    prevention: "aides mécaniques, réduction charge, table réglable, rotation",
  },
  {
    id: "chemical",
    label: "Risques chimiques",
    exposure: 36,
    examples: "colles, solvants, poussières textiles, produits d'entretien",
    prevention: "FDS, ventilation, substitution, EPI, stockage sécurisé",
  },
  {
    id: "biological",
    label: "Risques biologiques",
    exposure: 22,
    examples: "contamination, hygiène, déchets, locaux sociaux",
    prevention: "nettoyage, hygiène, gestion déchets, eau potable",
  },
  {
    id: "traffic",
    label: "Circulation / transport",
    exposure: 47,
    examples: "allées, chariots, stockage, encombrement",
    prevention: "marquage au sol, séparation flux, 5S, plan circulation",
  },
  {
    id: "psychosocial",
    label: "Stress / RPS",
    exposure: 63,
    examples: "cadence, retouches, pression qualité, faible marge de manœuvre",
    prevention: "régulation charge, soutien management, autonomie, pauses",
  },
];

const HSE_AUDIT = [
  { domain: "Gestion", item: "Politique SST affichée et comprise", points: 2 },
  { domain: "Gestion", item: "Responsable sécurité désigné", points: 2 },
  { domain: "Gestion", item: "Procédures sûres ou évaluations des risques disponibles", points: 2 },
  { domain: "Gestion", item: "Incidents, accidents et presque accidents enregistrés", points: 2 },
  { domain: "Gestion", item: "Système de signalement et correction des dangers", points: 2 },

  { domain: "Formation", item: "Initiation sécurité générale", points: 2 },
  { domain: "Formation", item: "Formation incendie annuelle", points: 2 },
  { domain: "Formation", item: "Formation spécifique au poste", points: 2 },
  { domain: "Formation", item: "Managers impliqués dans les TBT / causeries sécurité", points: 2 },

  { domain: "Environnement", item: "Ventilation générale suffisante", points: 2 },
  { domain: "Environnement", item: "Éclairage général et spécifique suffisant", points: 2 },
  { domain: "Environnement", item: "Bruit évité ou maîtrisé", points: 2 },
  { domain: "Environnement", item: "Allées piétonnes adéquates", points: 2 },

  { domain: "Ergonomie", item: "Zone de travail adaptée aux tâches", points: 2 },
  { domain: "Ergonomie", item: "Contrôles de manutention manuelle en place", points: 2 },
  { domain: "Ergonomie", item: "Tâches trop répétitives évitées", points: 2 },
  { domain: "Ergonomie", item: "Équipement de manutention mécanique fourni", points: 2 },
  { domain: "Ergonomie", item: "Sièges adaptés et en bon état", points: 2 },
  { domain: "Ergonomie", item: "Évaluations ergonomiques réalisées", points: 2 },

  { domain: "Agréments", item: "Eau potable disponible", points: 2 },
  { domain: "Agréments", item: "Installations sanitaires suffisantes", points: 2 },
  { domain: "Agréments", item: "Zones de repos disponibles", points: 2 },
  { domain: "Agréments", item: "Premiers secours disponibles et approvisionnés", points: 2 },

  { domain: "EPI", item: "Besoin EPI évalué", points: 2 },
  { domain: "EPI", item: "EPI fourni si requis", points: 2 },
  { domain: "EPI", item: "Formation utilisation EPI", points: 2 },
  { domain: "EPI", item: "EPI entretenu et stocké correctement", points: 2 },
];

const DEFAULT_STATUS = Object.fromEntries(
  HSE_AUDIT.map((x, index) => [index, index % 5 === 0 ? "partial" : index % 9 === 0 ? "ko" : "ok"])
);

function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(v) || 0));
}

function statusScore(status) {
  if (status === "ok") return 100;
  if (status === "partial") return 50;
  return 0;
}

function statusLabel(status) {
  if (status === "ok") return "Oui";
  if (status === "partial") return "Partiel";
  return "Non";
}

function statusColor(status) {
  if (status === "ok") return "#16a34a";
  if (status === "partial") return "#f59e0b";
  return "#ef4444";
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

function Kpi({ label, value, note, tone = "dark" }) {
  return (
    <div className={`hsse-kpi ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}

function Bar({ label, value }) {
  const v = clamp(value);
  const color = v >= 75 ? "#ef4444" : v >= 50 ? "#f59e0b" : "#84cc16";
  return (
    <div className="hsse-bar-row">
      <span>{label}</span>
      <div className="hsse-track">
        <div className="hsse-fill" style={{ width: `${v}%`, background: color }} />
      </div>
      <b>{Math.round(v)}%</b>
    </div>
  );
}

function SparkBars({ data, keyName, max, color = "#2563eb" }) {
  const safeMax = max || Math.max(...data.map((x) => Number(x[keyName]) || 0), 1);
  return (
    <div className="hsse-spark">
      {data.map((item) => {
        const h = Math.max(5, ((Number(item[keyName]) || 0) / safeMax) * 100);
        return (
          <div key={item.month} className="hsse-spark-item">
            <div className="hsse-spark-bar" style={{ height: `${h}%`, background: color }} />
            <small>{item.month}</small>
          </div>
        );
      })}
    </div>
  );
}

function IsoClauseChart() {
  return (
    <div className="hsse-panel">
      <h3>Conformité ISO 45001 / 14001 par clause</h3>
      {ISO_CLAUSES.map((c) => (
        <Bar key={c.clause} label={`${c.clause} ${c.title}`} value={c.score} />
      ))}
    </div>
  );
}

function RiskFamilyMap() {
  return (
    <div className="hsse-risk-grid">
      {RISK_FAMILIES.map((risk) => (
        <div key={risk.id} className="hsse-risk-card">
          <div className="hsse-risk-head">
            <b>{risk.label}</b>
            <span>{risk.exposure}/100</span>
          </div>
          <div className="hsse-risk-line">
            <div style={{ width: `${risk.exposure}%` }} />
          </div>
          <p><b>Exemples :</b> {risk.examples}</p>
          <p><b>Prévention :</b> {risk.prevention}</p>
        </div>
      ))}
    </div>
  );
}

function HseAuditTable({ status, setStatus, filter }) {
  const rows = HSE_AUDIT
    .map((item, index) => ({ ...item, index }))
    .filter((item) => filter === "Tous" || item.domain === filter);

  return (
    <div className="hsse-audit-list">
      {rows.map((item) => (
        <div className="hsse-audit-row" key={`${item.domain}-${item.index}`}>
          <div>
            <span>{item.domain}</span>
            <b>{item.item}</b>
            <small>Points possibles : {item.points}</small>
          </div>
          <div className="hsse-status">
            {["ok", "partial", "ko"].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus((prev) => ({ ...prev, [item.index]: s }))}
                className={status[item.index] === s ? "active" : ""}
                style={status[item.index] === s ? { background: statusColor(s), borderColor: statusColor(s) } : undefined}
              >
                {statusLabel(s)}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function CorrectiveActions({ status }) {
  const actions = HSE_AUDIT
    .map((item, index) => ({ ...item, index, status: status[index] }))
    .filter((item) => item.status !== "ok")
    .map((item) => {
      const urgency = item.status === "ko" ? "Urgent" : "Prioritaire";
      const delay = item.status === "ko" ? "0-15 jours" : "30-60 jours";
      const action =
        item.domain === "Ergonomie"
          ? "Réaliser observation poste + mesure posture/force/répétitivité + correction technique."
          : item.domain === "Environnement"
          ? "Mesurer ambiance physique et mettre en place correction à la source."
          : item.domain === "Formation"
          ? "Planifier formation ciblée et tracer présence/compétence."
          : item.domain === "EPI"
          ? "Réévaluer besoin EPI, disponibilité, formation et stockage."
          : "Mettre à jour procédure, responsable, preuve et vérification d'efficacité.";

      return { domain: item.domain, issue: item.item, urgency, action, delay };
    });

  return (
    <table>
      <thead>
        <tr>
          <th>Domaine</th>
          <th>Écart constaté</th>
          <th>Priorité</th>
          <th>Action corrective proposée</th>
          <th>Délai</th>
        </tr>
      </thead>
      <tbody>
        {actions.length ? actions.map((a) => (
          <tr key={`${a.domain}-${a.issue}`}>
            <td><b>{a.domain}</b></td>
            <td>{a.issue}</td>
            <td>{a.urgency}</td>
            <td>{a.action}</td>
            <td>{a.delay}</td>
          </tr>
        )) : (
          <tr>
            <td colSpan="5">Aucun écart actif. Maintenir le contrôle mensuel.</td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

function PreventionPyramid() {
  return (
    <svg className="hsse-svg" viewBox="0 0 900 460" role="img" aria-label="Pyramide prévention">
      <rect width="900" height="460" rx="30" fill="#f8fafc" />
      <text x="285" y="45" fontSize="24" fontWeight="900" fill="#111827">Hiérarchie de prévention des risques</text>

      {[
        ["Élimination du danger", 170, 85, 560, 54, "#16a34a"],
        ["Substitution / réduction à la source", 210, 150, 480, 54, "#84cc16"],
        ["Protection collective", 250, 215, 400, 54, "#eab308"],
        ["Organisation / instruction / formation", 290, 280, 320, 54, "#f59e0b"],
        ["EPI et contrôle individuel", 330, 345, 240, 54, "#ef4444"],
      ].map(([label, x, y, w, h, color]) => (
        <g key={label}>
          <rect x={x} y={y} width={w} height={h} rx="16" fill={color} opacity="0.9" />
          <text x={450} y={y + 34} textAnchor="middle" fontSize="16" fontWeight="900" fill="#ffffff">{label}</text>
        </g>
      ))}

      <text x="230" y="430" fontSize="13" fontWeight="800" fill="#475569">
        Principe : agir en amont avant l'accident ou la maladie, puis vérifier l'efficacité terrain.
      </text>
    </svg>
  );
}

export default function HSSEIntegratedRiskIntelligenceSBM() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [status, setStatus] = useState(DEFAULT_STATUS);
  const [filter, setFilter] = useState("Tous");

  const stats = useMemo(() => {
    const totalHours = INCIDENTS.reduce((s, x) => s + x.hours, 0);
    const atStop = INCIDENTS.reduce((s, x) => s + x.atStop, 0);
    const atNoStop = INCIDENTS.reduce((s, x) => s + x.atNoStop, 0);
    const nearMiss = INCIDENTS.reduce((s, x) => s + x.nearMiss, 0);
    const lostDays = INCIDENTS.reduce((s, x) => s + x.lostDays, 0);
    const cost = INCIDENTS.reduce((s, x) => s + x.cost, 0);

    const tf = totalHours ? (atStop * 1000000) / totalHours : 0;
    const tg = totalHours ? (lostDays * 1000) / totalHours : 0;

    const electricity = ENVIRONMENT.reduce((s, x) => s + x.electricity, 0);
    const water = ENVIRONMENT.reduce((s, x) => s + x.water, 0);
    const co2 = ENVIRONMENT.reduce((s, x) => s + x.co2, 0);
    const waste = ENVIRONMENT.reduce((s, x) => s + x.hazardousWaste, 0);
    const recycleAvg = ENVIRONMENT.reduce((s, x) => s + x.recycle, 0) / ENVIRONMENT.length;

    const possible = HSE_AUDIT.reduce((s, x) => s + x.points, 0);
    const achieved = HSE_AUDIT.reduce((s, x, index) => s + x.points * (statusScore(status[index]) / 100), 0);
    const auditScore = possible ? Math.round((achieved / possible) * 100) : 0;

    const domainMap = {};
    HSE_AUDIT.forEach((item, index) => {
      if (!domainMap[item.domain]) domainMap[item.domain] = { possible: 0, achieved: 0 };
      domainMap[item.domain].possible += item.points;
      domainMap[item.domain].achieved += item.points * (statusScore(status[index]) / 100);
    });

    const domains = Object.fromEntries(
      Object.entries(domainMap).map(([domain, value]) => [
        domain,
        value.possible ? Math.round((value.achieved / value.possible) * 100) : 0,
      ])
    );

    const isoAvg = Math.round(ISO_CLAUSES.reduce((s, x) => s + x.score, 0) / ISO_CLAUSES.length);
    const envScore = Math.round(100 - Math.min(45, (co2 / 120) * 25 + (waste / 650) * 20));
    const hsseComposite = Math.round(auditScore * 0.4 + isoAvg * 0.25 + envScore * 0.15 + Math.max(0, 100 - tf / 2) * 0.2);

    return {
      totalHours,
      atStop,
      atNoStop,
      nearMiss,
      lostDays,
      cost,
      tf,
      tg,
      electricity,
      water,
      co2,
      waste,
      recycleAvg,
      auditScore,
      domains,
      isoAvg,
      envScore,
      hsseComposite,
    };
  }, [status]);

  const exportPayload = {
    module: "HSSEIntegratedRiskIntelligenceSBM",
    company: "SBM Tunisie",
    generatedAt: new Date().toISOString(),
    stats,
    incidents: INCIDENTS,
    environment: ENVIRONMENT,
    isoClauses: ISO_CLAUSES,
    riskFamilies: RISK_FAMILIES,
    auditStatus: status,
  };

  const exportJson = () => {
    downloadText("sbm-hsse-integrated-risk-intelligence.json", JSON.stringify(exportPayload, null, 2), "application/json;charset=utf-8");
  };

  const exportCsv = () => {
    const rows = [
      ["Metric", "Value"],
      ["TF", stats.tf.toFixed(2)],
      ["TG", stats.tg.toFixed(3)],
      ["AT avec arrêt", stats.atStop],
      ["AT sans arrêt", stats.atNoStop],
      ["Presqu'accidents", stats.nearMiss],
      ["Jours perdus", stats.lostDays],
      ["Coût AT", stats.cost],
      ["Electricité kWh", stats.electricity],
      ["Eau m3", stats.water],
      ["CO2 t", stats.co2.toFixed(1)],
      ["Score audit", stats.auditScore],
      ["Score ISO", stats.isoAvg],
      ["Composite HSSE", stats.hsseComposite],
    ];
    downloadText("sbm-hsse-kpis.csv", rows.map((r) => r.join(";")).join("\n"), "text/csv;charset=utf-8");
  };

  return (
    <>
      <section className="page hsse-page">
        <p className="kicker">HSSE Intelligence · Source unique de vérité</p>
        <h2>Scorecard instantané SST, environnement, ISO, audit et risques professionnels</h2>

        <p>
          Ce module reprend la logique de source unique de vérité HSSE : les incidents, heures travaillées,
          jours perdus, coûts AT, consommations environnementales, conformité ISO et audits se regroupent
          dans un cockpit unique pour piloter la prévention.
        </p>

        <div className="hsse-toolbar">
          <button type="button" onClick={exportJson}>Export JSON HSSE</button>
          <button type="button" onClick={exportCsv}>Export CSV KPIs</button>
        </div>

        <div className="hsse-kpi-grid">
          <Kpi label="Composite HSSE" value={`${stats.hsseComposite}%`} note="Audit + ISO + SST + environnement" tone="hero" />
          <Kpi label="TF OIT" value={stats.tf.toFixed(2)} note="AT avec arrêt × 10⁶ / heures travaillées" />
          <Kpi label="TG OIT" value={stats.tg.toFixed(3)} note="Jours perdus × 10³ / heures travaillées" />
          <Kpi label="Jours perdus" value={stats.lostDays} note="Cumul annuel accidents" />
          <Kpi label="Coût AT" value={`${stats.cost.toFixed(0)} TND`} note="Coût accident estimé" />
          <Kpi label="Audit HSE" value={`${stats.auditScore}%`} note="Gestion + formation + environnement + ergonomie" />
          <Kpi label="ISO moyen" value={`${stats.isoAvg}%`} note="ISO 45001 / ISO 14001" />
          <Kpi label="CO₂ annuel" value={`${stats.co2.toFixed(1)} t`} note="Empreinte environnementale" />
        </div>
      </section>

      <section className="page hsse-page">
        <p className="kicker">AT · Incidents · Presque accidents</p>
        <h2>Analyse mensuelle des accidents, incidents et jours perdus</h2>

        <div className="hsse-chart-grid">
          <div className="hsse-panel">
            <h3>AT avec arrêt</h3>
            <SparkBars data={INCIDENTS} keyName="atStop" max={2} color="#ef4444" />
          </div>
          <div className="hsse-panel">
            <h3>Jours perdus</h3>
            <SparkBars data={INCIDENTS} keyName="lostDays" max={10} color="#f59e0b" />
          </div>
          <div className="hsse-panel">
            <h3>Presqu'accidents</h3>
            <SparkBars data={INCIDENTS} keyName="nearMiss" max={2} color="#2563eb" />
          </div>
          <div className="hsse-panel">
            <h3>Coûts AT</h3>
            <SparkBars data={INCIDENTS} keyName="cost" max={1600} color="#111827" />
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Mois</th>
              <th>Heures</th>
              <th>AT arrêt</th>
              <th>AT sans arrêt</th>
              <th>Presqu'acc.</th>
              <th>Sit. dangereuses</th>
              <th>J. perdus</th>
              <th>Coût</th>
            </tr>
          </thead>
          <tbody>
            {INCIDENTS.map((x) => (
              <tr key={x.month}>
                <td><b>{x.month}</b></td>
                <td>{x.hours}</td>
                <td>{x.atStop}</td>
                <td>{x.atNoStop}</td>
                <td>{x.nearMiss}</td>
                <td>{x.dangerous}</td>
                <td>{x.lostDays}</td>
                <td>{x.cost} TND</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="page hsse-page">
        <p className="kicker">Environnement · ISO 14001</p>
        <h2>Consommations, CO₂, déchets dangereux et recyclage</h2>

        <div className="hsse-kpi-grid mini">
          <Kpi label="Électricité" value={`${stats.electricity.toFixed(0)} kWh`} note="Cumul annuel" />
          <Kpi label="Eau" value={`${stats.water.toFixed(0)} m³`} note="Cumul annuel" />
          <Kpi label="Déchets dangereux" value={`${stats.waste.toFixed(0)} kg`} note="Cumul annuel" />
          <Kpi label="Recyclage moyen" value={`${stats.recycleAvg.toFixed(0)}%`} note="Tendance annuelle" />
        </div>

        <div className="hsse-chart-grid">
          <div className="hsse-panel">
            <h3>Électricité</h3>
            <SparkBars data={ENVIRONMENT} keyName="electricity" color="#2563eb" />
          </div>
          <div className="hsse-panel">
            <h3>Eau</h3>
            <SparkBars data={ENVIRONMENT} keyName="water" color="#06b6d4" />
          </div>
          <div className="hsse-panel">
            <h3>CO₂</h3>
            <SparkBars data={ENVIRONMENT} keyName="co2" color="#64748b" />
          </div>
          <div className="hsse-panel">
            <h3>% Recyclage</h3>
            <SparkBars data={ENVIRONMENT} keyName="recycle" max={60} color="#16a34a" />
          </div>
        </div>
      </section>

      <section className="page hsse-page">
        <p className="kicker">Risques professionnels · Cartographie prévention</p>
        <h2>Familles de risques à intégrer au projet TMS</h2>

        <RiskFamilyMap />

        <div className="grid2">
          <div className="box">
            <h3>Ce qu'il faut ajouter au cockpit</h3>
            <ul>
              <li>Cartographie des risques professionnels par poste.</li>
              <li>Association risques TMS + risques physiques + risques environnementaux.</li>
              <li>Registre des situations dangereuses et presque accidents.</li>
              <li>Plan de prévention par hiérarchie : suppression, réduction, collectif, organisation, EPI.</li>
            </ul>
          </div>
          <div className="box">
            <h3>Adaptation textile SBM</h3>
            <ul>
              <li>Manutention de grands tissus : risque prioritaire.</li>
              <li>Éclairage et précision : lien avec défauts qualité et fatigue visuelle.</li>
              <li>Répétitivité couture/finition : lien direct avec TMS membre supérieur.</li>
              <li>Circulation et stockage : risque 5S, chute, encombrement et perte de temps.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="page hsse-page">
        <p className="kicker">Audit interne HSE mensuel</p>
        <h2>Checklist dynamique : gestion, formation, environnement, ergonomie, EPI</h2>

        <div className="hsse-filters">
          {["Tous", "Gestion", "Formation", "Environnement", "Ergonomie", "Agréments", "EPI"].map((x) => (
            <button key={x} type="button" className={filter === x ? "active" : ""} onClick={() => setFilter(x)}>
              {x}
            </button>
          ))}
        </div>

        <HseAuditTable status={status} setStatus={setStatus} filter={filter} />
      </section>

      <section className="page hsse-page">
        <p className="kicker">Conformité et prévention</p>
        <h2>ISO 45001 / ISO 14001 et hiérarchie de maîtrise des risques</h2>

        <div className="hsse-two">
          <IsoClauseChart />
          <div className="hsse-panel">
            <h3>Scores audit par domaine</h3>
            {Object.entries(stats.domains).map(([domain, score]) => (
              <Bar key={domain} label={domain} value={score} />
            ))}
          </div>
        </div>

        <PreventionPyramid />
      </section>

      <section className="page hsse-page">
        <p className="kicker">CAPA · Actions correctives et préventives</p>
        <h2>Plan d'action généré depuis l'audit HSE</h2>

        <CorrectiveActions status={status} />
      </section>

      <style>{`
        .hsse-page {
          position: relative;
        }

        .hsse-toolbar,
        .hsse-filters {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin: 16px 0;
        }

        .hsse-toolbar button,
        .hsse-filters button {
          border: 1px solid #111827;
          border-radius: 999px;
          padding: 9px 14px;
          font-weight: 900;
          cursor: pointer;
        }

        .hsse-toolbar button {
          background: #111827;
          color: white;
        }

        .hsse-filters button {
          background: white;
          color: #111827;
        }

        .hsse-filters button.active {
          background: #111827;
          color: white;
        }

        .hsse-kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
          margin: 18px 0;
        }

        .hsse-kpi-grid.mini {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }

        .hsse-kpi {
          border: 1px solid #d1d5db;
          border-radius: 18px;
          padding: 14px;
          background: #ffffff;
          box-shadow: 0 10px 24px rgba(15, 23, 42, .08);
          min-height: 110px;
        }

        .hsse-kpi.hero {
          background: linear-gradient(135deg, #111827, #334155);
          color: white;
        }

        .hsse-kpi span {
          display: block;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: .08em;
          opacity: .72;
          font-weight: 900;
        }

        .hsse-kpi strong {
          display: block;
          font-size: 25px;
          margin: 8px 0;
          line-height: 1.1;
        }

        .hsse-kpi small {
          display: block;
          font-size: 11px;
          opacity: .76;
          line-height: 1.35;
        }

        .hsse-chart-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
          margin: 18px 0;
        }

        .hsse-panel {
          border: 1px solid #d1d5db;
          border-radius: 22px;
          background: white;
          padding: 16px;
          box-shadow: 0 14px 30px rgba(15, 23, 42, .08);
        }

        .hsse-spark {
          height: 170px;
          display: grid;
          grid-template-columns: repeat(12, 1fr);
          gap: 6px;
          align-items: end;
          padding-top: 12px;
        }

        .hsse-spark-item {
          height: 100%;
          display: grid;
          grid-template-rows: 1fr auto;
          gap: 6px;
          align-items: end;
        }

        .hsse-spark-bar {
          width: 100%;
          border-radius: 8px 8px 3px 3px;
          min-height: 4px;
        }

        .hsse-spark-item small {
          font-size: 9px;
          color: #64748b;
          transform: rotate(-45deg);
          transform-origin: top left;
          height: 24px;
        }

        .hsse-risk-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
          margin: 18px 0;
        }

        .hsse-risk-card {
          border: 1px solid #d1d5db;
          border-radius: 20px;
          padding: 15px;
          background: #fff;
          box-shadow: 0 10px 24px rgba(15, 23, 42, .08);
        }

        .hsse-risk-head {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          font-weight: 900;
          color: #111827;
        }

        .hsse-risk-head span {
          color: #ef4444;
        }

        .hsse-risk-line {
          height: 10px;
          border-radius: 999px;
          background: #e5e7eb;
          overflow: hidden;
          margin: 10px 0;
        }

        .hsse-risk-line div {
          height: 100%;
          border-radius: 999px;
          background: linear-gradient(90deg, #84cc16, #f59e0b, #ef4444);
        }

        .hsse-risk-card p {
          font-size: 12px;
          color: #475569;
          line-height: 1.45;
          margin: 6px 0;
        }

        .hsse-audit-list {
          display: grid;
          gap: 12px;
        }

        .hsse-audit-row {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 16px;
          align-items: center;
          border: 1px solid #d1d5db;
          border-radius: 20px;
          padding: 14px;
          background: #fff;
          box-shadow: 0 10px 24px rgba(15, 23, 42, .07);
        }

        .hsse-audit-row div:first-child {
          display: grid;
          gap: 5px;
        }

        .hsse-audit-row span {
          width: fit-content;
          padding: 5px 9px;
          border-radius: 999px;
          background: #f8fafc;
          border: 1px solid #e5e7eb;
          font-size: 11px;
          font-weight: 900;
          color: #475569;
        }

        .hsse-audit-row b {
          color: #111827;
        }

        .hsse-audit-row small {
          color: #64748b;
          font-weight: 700;
        }

        .hsse-status {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          min-width: 230px;
        }

        .hsse-status button {
          border: 1px solid #d1d5db;
          background: white;
          border-radius: 999px;
          padding: 8px 10px;
          cursor: pointer;
          font-weight: 900;
          font-size: 11px;
        }

        .hsse-status button.active {
          color: white;
        }

        .hsse-two {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin: 18px 0;
        }

        .hsse-bar-row {
          display: grid;
          grid-template-columns: 170px 1fr 45px;
          gap: 10px;
          align-items: center;
          margin: 12px 0;
          font-size: 12px;
          font-weight: 800;
        }

        .hsse-track {
          height: 12px;
          border-radius: 999px;
          background: #e5e7eb;
          overflow: hidden;
        }

        .hsse-fill {
          height: 100%;
          border-radius: 999px;
        }

        .hsse-svg {
          width: 100%;
          display: block;
          margin: 18px 0;
          border: 1px solid #e5e7eb;
          border-radius: 24px;
          box-shadow: 0 14px 35px rgba(15, 23, 42, .08);
          background: #fff;
        }

        @media print {
          .hsse-toolbar,
          .hsse-filters,
          .hsse-status {
            display: none;
          }

          .hsse-page {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }

        @media (max-width: 900px) {
          .hsse-kpi-grid,
          .hsse-chart-grid,
          .hsse-risk-grid,
          .hsse-two,
          .hsse-audit-row {
            grid-template-columns: 1fr;
          }

          .hsse-status {
            min-width: 0;
          }
        }
      `}</style>
    </>
  );
}

