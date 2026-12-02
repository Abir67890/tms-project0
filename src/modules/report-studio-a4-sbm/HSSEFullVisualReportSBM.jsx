"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React, { useMemo, useState } from "react";

const SST_MONTHS = [
  { month: "Janv", h: 2200, atStop: 0, atNoStop: 1, near: 0, dang: 1, lost: 0, safety: 4, epi: 2, medical: 1, corr: 1, cost: 150 },
  { month: "Févr", h: 2000, atStop: 1, atNoStop: 0, near: 1, dang: 0, lost: 5, safety: 2, epi: 1, medical: 0, corr: 2, cost: 850 },
  { month: "Mars", h: 2100, atStop: 0, atNoStop: 1, near: 0, dang: 0, lost: 0, safety: 4, epi: 2, medical: 1, corr: 1, cost: 200 },
  { month: "Avr", h: 2200, atStop: 1, atNoStop: 1, near: 0, dang: 1, lost: 10, safety: 2, epi: 2, medical: 2, corr: 3, cost: 1520 },
  { month: "Mai", h: 2200, atStop: 1, atNoStop: 0, near: 0, dang: 0, lost: 7, safety: 6, epi: 3, medical: 1, corr: 2, cost: 950 },
  { month: "Juin", h: 2100, atStop: 0, atNoStop: 1, near: 1, dang: 1, lost: 0, safety: 4, epi: 2, medical: 0, corr: 2, cost: 100 },
  { month: "Juil", h: 2300, atStop: 0, atNoStop: 0, near: 0, dang: 0, lost: 0, safety: 8, epi: 4, medical: 1, corr: 1, cost: 0 },
  { month: "Août", h: 2100, atStop: 0, atNoStop: 1, near: 0, dang: 1, lost: 0, safety: 2, epi: 2, medical: 0, corr: 1, cost: 100 },
  { month: "Sept", h: 2200, atStop: 0, atNoStop: 0, near: 1, dang: 0, lost: 0, safety: 6, epi: 3, medical: 1, corr: 1, cost: 0 },
  { month: "Oct", h: 2300, atStop: 0, atNoStop: 1, near: 0, dang: 1, lost: 0, safety: 4, epi: 2, medical: 1, corr: 2, cost: 120 },
  { month: "Nov", h: 2000, atStop: 0, atNoStop: 0, near: 0, dang: 0, lost: 0, safety: 4, epi: 2, medical: 1, corr: 1, cost: 0 },
  { month: "Déc", h: 2200, atStop: 0, atNoStop: 0, near: 0, dang: 0, lost: 0, safety: 4, epi: 2, medical: 1, corr: 1, cost: 0 },
];

const ENV_MONTHS = [
  { month: "Janv", electricity: 12500, water: 180, gas: 320, haz: 45, nonHaz: 850, co2: 8.2, discharge: 12, incident: 0, complaint: 0, training: 0, saving: 0, cost: 1200, recycle: 32 },
  { month: "Févr", electricity: 11800, water: 165, gas: 290, haz: 38, nonHaz: 780, co2: 7.8, discharge: 11, incident: 0, complaint: 0, training: 0, saving: 0, cost: 1100, recycle: 35 },
  { month: "Mars", electricity: 12200, water: 175, gas: 310, haz: 42, nonHaz: 810, co2: 8.0, discharge: 12, incident: 0, complaint: 0, training: 4, saving: 800, cost: 1150, recycle: 38 },
  { month: "Avr", electricity: 13100, water: 190, gas: 340, haz: 50, nonHaz: 920, co2: 8.6, discharge: 13, incident: 0, complaint: 0, training: 0, saving: 0, cost: 1250, recycle: 40 },
  { month: "Mai", electricity: 13400, water: 195, gas: 350, haz: 48, nonHaz: 940, co2: 8.8, discharge: 14, incident: 0, complaint: 0, training: 2, saving: 600, cost: 1300, recycle: 42 },
  { month: "Juin", electricity: 14200, water: 210, gas: 380, haz: 55, nonHaz: 1050, co2: 9.3, discharge: 15, incident: 1, complaint: 0, training: 0, saving: 0, cost: 1380, recycle: 44 },
  { month: "Juil", electricity: 14800, water: 220, gas: 395, haz: 58, nonHaz: 1100, co2: 9.7, discharge: 16, incident: 0, complaint: 0, training: 0, saving: 0, cost: 1450, recycle: 45 },
  { month: "Août", electricity: 13500, water: 200, gas: 360, haz: 52, nonHaz: 980, co2: 8.9, discharge: 14, incident: 0, complaint: 0, training: 0, saving: 0, cost: 1320, recycle: 45 },
  { month: "Sept", electricity: 12800, water: 185, gas: 330, haz: 44, nonHaz: 870, co2: 8.4, discharge: 12, incident: 0, complaint: 0, training: 4, saving: 900, cost: 1200, recycle: 48 },
  { month: "Oct", electricity: 12100, water: 175, gas: 305, haz: 40, nonHaz: 820, co2: 7.9, discharge: 11, incident: 0, complaint: 0, training: 0, saving: 0, cost: 1150, recycle: 50 },
  { month: "Nov", electricity: 11600, water: 168, gas: 285, haz: 36, nonHaz: 770, co2: 7.6, discharge: 10, incident: 0, complaint: 0, training: 2, saving: 500, cost: 1080, recycle: 52 },
  { month: "Déc", electricity: 12000, water: 172, gas: 295, haz: 39, nonHaz: 800, co2: 7.8, discharge: 11, incident: 0, complaint: 0, training: 0, saving: 0, cost: 1120, recycle: 52 },
];

const ISO = [
  { clause: "§4", title: "Contexte de l'organisme", score: 70, action: "Finaliser analyse contexte et parties intéressées." },
  { clause: "§5", title: "Leadership", score: 85, action: "Renforcer présence managériale terrain et causeries sécurité." },
  { clause: "§6", title: "Planification / DUERP", score: 65, action: "Relier TMS, HSE, qualité, environnement et risques textile." },
  { clause: "§7", title: "Support", score: 80, action: "Tracer compétences, ressources, communication et preuves." },
  { clause: "§8", title: "Opération", score: 72, action: "Formaliser instructions, contrôles opérationnels et standards." },
  { clause: "§9", title: "Évaluation", score: 65, action: "Ajouter audit, inspections, indicateurs et revue mensuelle." },
  { clause: "§10", title: "Amélioration", score: 70, action: "Fermer CAPA et vérifier efficacité avant/après." },
];

const AUDIT_BLOCKS = [
  {
    code: "A",
    domain: "Gestion HSE",
    possible: 28,
    checks: [
      "Politique SST affichée localement.",
      "Responsable sécurité désigné.",
      "Comité SST ou représentation du personnel.",
      "Procédures sûres et évaluations des risques.",
      "Règles sécurité affichées dans les zones de travail.",
      "Qualifications et formations contrôlées.",
      "Incidents, accidents et presque accidents enregistrés.",
      "Système de signalement et correction des dangers.",
      "Documents sécurité classés et disponibles.",
      "Promenades sécurité quotidiennes enregistrées.",
      "Réunions sécurité quotidiennes/hebdomadaires tracées.",
      "Responsabilités SST connues par l'encadrement.",
    ],
  },
  {
    code: "B",
    domain: "Formation",
    possible: 18,
    checks: [
      "Initiation générale sécurité obligatoire.",
      "Formation annuelle incendie.",
      "Initiation locale des nouveaux travailleurs.",
      "Formation spécifique au poste.",
      "Travailleurs compétents pour la tâche.",
      "TBT / causeries sécurité tracées.",
      "Managers impliqués dans la formation.",
      "Direction présente dans les TBT.",
    ],
  },
  {
    code: "C",
    domain: "Environnement de travail",
    possible: 18,
    checks: [
      "Ventilation générale suffisante.",
      "Extraction locale gaz, vapeurs, fumées, poussières.",
      "Extraction testée régulièrement.",
      "Exposition au bruit évitée ou maîtrisée.",
      "Tests auditifs si exposition au bruit.",
      "Protection contre vibrations.",
      "Éclairage général et spécifique suffisant.",
      "Allées piétonnes adéquates.",
    ],
  },
  {
    code: "D",
    domain: "Ergonomie",
    possible: 12,
    checks: [
      "Disposition du poste adaptée aux tâches.",
      "Contrôles de manutention manuelle.",
      "Tâches trop répétitives évitées.",
      "Équipement de manutention mécanique disponible.",
      "Sièges adaptés et en bon état.",
      "Évaluations ergonomiques réalisées.",
    ],
  },
  {
    code: "E",
    domain: "Agréments / Welfare",
    possible: 34,
    checks: [
      "Salles de repas propres et séparées.",
      "Eau potable disponible.",
      "Installations sanitaires adéquates.",
      "Toilettes suffisantes.",
      "Casiers ou cintres disponibles.",
      "Zones de repos adaptées.",
      "Aliments stockés en zone hygiénique.",
      "Stations d'eau contrôlées.",
      "Déchets alimentaires éliminés quotidiennement.",
      "Premiers secours disponibles et approvisionnés.",
    ],
  },
  {
    code: "F",
    domain: "EPI",
    possible: 12,
    checks: [
      "Besoin EPI évalué.",
      "EPI fourni si requis.",
      "Formation utilisation EPI.",
      "EPI entretenu et stocké correctement.",
      "Bon EPI disponible pour la tâche.",
      "Port EPI vérifié terrain.",
    ],
  },
];

const RISKS = [
  {
    family: "Risques mécaniques",
    textile: "Machines de coupe, aiguilles, ciseaux, pièces mobiles, coincement textile.",
    damage: "Coupure, piqûre, écrasement, coincement.",
    prevention: "Carter, arrêt urgence, consignation, maintenance, formation.",
    level: 58,
  },
  {
    family: "Risques physiques",
    textile: "Bruit machine, chaleur repassage, éclairage insuffisant, vibrations.",
    damage: "Fatigue, surdité, stress thermique, fatigue visuelle.",
    prevention: "Mesures bruit/lux/température, ventilation, éclairage local, réduction source.",
    level: 66,
  },
  {
    family: "Manutentions",
    textile: "Rideaux lourds, grands tissus, traction, pliage, port, étirement.",
    damage: "Lombalgies, douleurs épaules, TMS poignets, fatigue.",
    prevention: "Support textile, table réglable, travail à deux, rotation, micro-pauses.",
    level: 88,
  },
  {
    family: "Risques chimiques",
    textile: "Colles, produits nettoyage, poussières textiles, fumées éventuelles.",
    damage: "Irritation, intoxication, allergies, gêne respiratoire.",
    prevention: "FDS, substitution, ventilation, stockage sécurisé, EPI adaptés.",
    level: 42,
  },
  {
    family: "Risques biologiques / hygiène",
    textile: "Locaux sociaux, déchets, eau, hygiène partagée.",
    damage: "Contamination, inconfort, absentéisme.",
    prevention: "Nettoyage, eau potable, sanitaires, élimination quotidienne déchets.",
    level: 31,
  },
  {
    family: "Circulation / transport interne",
    textile: "Allées encombrées, stockage rouleaux, chariots, zones de passage.",
    damage: "Chute, heurt, collision, perte de temps.",
    prevention: "5S, marquage sol, séparation flux, stockage vertical sécurisé.",
    level: 54,
  },
  {
    family: "Stress / RPS",
    textile: "Cadence, urgence client, retouches, exigences qualité, faible marge de manœuvre.",
    damage: "Stress, baisse vigilance, douleurs amplifiées, erreurs qualité.",
    prevention: "Autonomie, soutien supervision, charge équilibrée, pauses, feedback opérateur.",
    level: 63,
  },
];

const TEXTILE_SCENARIOS = [
  {
    title: "Coupe textile grandes dimensions",
    danger: "Flexion tronc, traction tissu, bras éloignés, précision dimensionnelle.",
    effects: "Dos, épaules, poignets, fatigue visuelle.",
    controls: "Table réglable, support tissu, éclairage local, gabarits, binôme sur pièces lourdes.",
    g: 4,
    p: 5,
  },
  {
    title: "Piquage / assemblage",
    danger: "Micro-gestes, poignet dévié, nuque fléchie, cadence répétitive.",
    effects: "Canal carpien, tendinites, cervicalgies, fatigue mentale.",
    controls: "Réglage siège/pédale, support avant-bras, pauses, rotation, éclairage.",
    g: 3,
    p: 5,
  },
  {
    title: "Repassage / finition",
    danger: "Chaleur, station debout, mouvements épaule, pression qualité.",
    effects: "Fatigue thermique, épaules, lombaires, stress.",
    controls: "Ventilation, tapis antifatigue, table réglable, pauses, alternance tâches.",
    g: 3,
    p: 4,
  },
  {
    title: "Contrôle qualité / retouches",
    danger: "Reprise non prévue, pression délai, répétition supplémentaire.",
    effects: "Fatigue, stress, gestes additionnels, coût caché.",
    controls: "QRQC ergonomique, Pareto défauts, cause racine 5M, standard work réel.",
    g: 3,
    p: 5,
  },
  {
    title: "Stockage et circulation",
    danger: "Rouleaux, chariots, allées encombrées, manutention.",
    effects: "Chutes, heurts, collisions, retards.",
    controls: "5S, marquage au sol, séparation flux, rangement vertical, audit quotidien.",
    g: 4,
    p: 3,
  },
];

function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(v) || 0));
}

function color(v) {
  const n = clamp(v);
  if (n >= 75) return "#ef4444";
  if (n >= 55) return "#f59e0b";
  if (n >= 35) return "#eab308";
  return "#22c55e";
}

function sum(arr, key) {
  return arr.reduce((s, x) => s + Number(x[key] || 0), 0);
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

function Kpi({ label, value, note, hero }) {
  return (
    <div className={hero ? "hv-kpi hero" : "hv-kpi"}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}

function Bar({ label, value, inverse }) {
  const v = clamp(value);
  return (
    <div className="hv-bar">
      <span>{label}</span>
      <div><i style={{ width: `${v}%`, background: inverse ? color(100 - v) : color(v) }} /></div>
      <b>{Math.round(v)}%</b>
    </div>
  );
}

function Spark({ data, keyName, max, tone }) {
  const m = max || Math.max(...data.map((x) => Number(x[keyName]) || 0), 1);
  return (
    <div className="hv-spark">
      {data.map((x) => {
        const h = Math.max(4, ((Number(x[keyName]) || 0) / m) * 100);
        return (
          <div key={x.month} className="hv-spark-item">
            <div style={{ height: `${h}%`, background: tone || "#2563eb" }} />
            <small>{x.month}</small>
          </div>
        );
      })}
    </div>
  );
}

function Donut({ value, label }) {
  const v = clamp(value);
  return (
    <div className="hv-donut">
      <svg viewBox="0 0 42 42">
        <circle cx="21" cy="21" r="15.9" fill="none" stroke="#e5e7eb" strokeWidth="4" />
        <circle
          cx="21"
          cy="21"
          r="15.9"
          fill="none"
          stroke={color(100 - v)}
          strokeWidth="4"
          strokeDasharray={`${v} ${100 - v}`}
          strokeDashoffset="25"
          strokeLinecap="round"
        />
        <text x="21" y="23" textAnchor="middle" fontSize="8" fontWeight="900">{Math.round(v)}%</text>
      </svg>
      <b>{label}</b>
    </div>
  );
}

function Matrix({ scenario }) {
  const activeG = scenario.g;
  const activeP = scenario.p;
  return (
    <div className="hv-matrix-wrap">
      <div className="hv-matrix">
        {[5, 4, 3, 2, 1].map((g) =>
          [1, 2, 3, 4, 5].map((p) => {
            const val = g * p * 4;
            const active = g === activeG && p === activeP;
            return (
              <div key={`${g}-${p}`} className={active ? "hv-cell active" : "hv-cell"} style={{ background: color(val) }}>
                {active ? "●" : ""}
              </div>
            );
          })
        )}
      </div>
      <p>Gravité {activeG}/5 · Probabilité {activeP}/5 · Score {activeG * activeP * 4}/100</p>
    </div>
  );
}

function BowTie({ scenario }) {
  const score = scenario.g * scenario.p * 4;
  return (
    <svg className="hv-svg" viewBox="0 0 920 500">
      <rect width="920" height="500" rx="30" fill="#f8fafc" />
      <text x="310" y="45" fontSize="24" fontWeight="900" fill="#111827">Bow-tie visuel du risque textile</text>

      <rect x="355" y="200" width="210" height="90" rx="26" fill="#fee2e2" stroke="#991b1b" strokeWidth="3" />
      <text x="460" y="232" textAnchor="middle" fontSize="16" fontWeight="900" fill="#7f1d1d">Événement critique</text>
      <text x="460" y="258" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7f1d1d">{scenario.title}</text>

      <rect x="55" y="92" width="245" height="86" rx="22" fill="#fff" stroke="#475569" />
      <text x="177" y="121" textAnchor="middle" fontSize="15" fontWeight="900">Danger / exposition</text>
      <foreignObject x="75" y="132" width="205" height="40">
        <div className="hv-fo">{scenario.danger}</div>
      </foreignObject>

      <rect x="55" y="325" width="245" height="86" rx="22" fill="#fff" stroke="#475569" />
      <text x="177" y="354" textAnchor="middle" fontSize="15" fontWeight="900">Causes racines</text>
      <text x="177" y="380" textAnchor="middle" fontSize="11">5M · méthode · matière · milieu · cadence</text>

      <rect x="620" y="92" width="245" height="86" rx="22" fill="#fff" stroke="#475569" />
      <text x="742" y="121" textAnchor="middle" fontSize="15" fontWeight="900">Dommages</text>
      <foreignObject x="640" y="132" width="205" height="40">
        <div className="hv-fo">{scenario.effects}</div>
      </foreignObject>

      <rect x="620" y="325" width="245" height="86" rx="22" fill="#fff" stroke="#475569" />
      <text x="742" y="354" textAnchor="middle" fontSize="15" fontWeight="900">Barrières prévention</text>
      <foreignObject x="640" y="365" width="205" height="40">
        <div className="hv-fo">{scenario.controls}</div>
      </foreignObject>

      <path d="M300 135 C335 160 340 195 355 222" stroke="#111827" strokeWidth="4" fill="none" />
      <path d="M300 368 C335 335 340 285 355 260" stroke="#111827" strokeWidth="4" fill="none" />
      <path d="M565 222 C590 195 600 160 620 135" stroke="#111827" strokeWidth="4" fill="none" />
      <path d="M565 260 C590 292 600 335 620 368" stroke="#111827" strokeWidth="4" fill="none" />

      <circle cx="460" cy="375" r="44" fill={color(score)} />
      <text x="460" y="370" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff">Score</text>
      <text x="460" y="393" textAnchor="middle" fontSize="18" fontWeight="900" fill="#fff">{score}/100</text>
    </svg>
  );
}

function PreventionPyramid() {
  return (
    <svg className="hv-svg" viewBox="0 0 920 500">
      <rect width="920" height="500" rx="30" fill="#f8fafc" />
      <text x="250" y="48" fontSize="24" fontWeight="900" fill="#111827">Hiérarchie efficace de prévention</text>

      {[
        ["1", "Éliminer", "Supprimer danger avant exposition", 150, 90, 620, "#16a34a"],
        ["2", "Réduire à la source", "Réduire charge, cadence, bruit, chaleur, poussières", 195, 160, 530, "#84cc16"],
        ["3", "Protection collective", "Support textile, ventilation, éclairage, séparation flux", 240, 230, 440, "#eab308"],
        ["4", "Organisation", "Rotation, micro-pauses, audit, instruction, formation", 285, 300, 350, "#f59e0b"],
        ["5", "EPI", "Dernière barrière : gants, chaussures, protection auditive", 330, 370, 260, "#ef4444"],
      ].map(([n, title, sub, x, y, w, c]) => (
        <g key={title}>
          <rect x={x} y={y} width={w} height="58" rx="20" fill={c} />
          <circle cx={x + 34} cy={y + 29} r="20" fill="#fff" opacity="0.95" />
          <text x={x + 34} y={y + 36} textAnchor="middle" fontSize="18" fontWeight="900" fill="#111827">{n}</text>
          <text x={x + 70} y={y + 25} fontSize="15" fontWeight="900" fill="#fff">{title}</text>
          <text x={x + 70} y={y + 44} fontSize="11" fontWeight="700" fill="#fff">{sub}</text>
        </g>
      ))}
    </svg>
  );
}

function AuditBlock({ block }) {
  const score = block.domain === "Ergonomie" ? 58 : block.domain === "Environnement de travail" ? 64 : block.domain === "Gestion HSE" ? 72 : block.domain === "Formation" ? 68 : block.domain === "EPI" ? 76 : 70;
  return (
    <div className="hv-audit-card">
      <div className="hv-audit-head">
        <div>
          <span>Bloc {block.code}</span>
          <h3>{block.domain}</h3>
          <small>{block.possible} points possibles</small>
        </div>
        <strong style={{ color: color(100 - score) }}>{score}%</strong>
      </div>
      <ul>
        {block.checks.map((x) => <li key={x}>{x}</li>)}
      </ul>
    </div>
  );
}

export default function HSSEFullVisualReportSBM() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [scenarioIndex, setScenarioIndex] = useState(0);
  const scenario = TEXTILE_SCENARIOS[scenarioIndex];

  const stats = useMemo(() => {
    const hours = sum(SST_MONTHS, "h");
    const atStop = sum(SST_MONTHS, "atStop");
    const atNoStop = sum(SST_MONTHS, "atNoStop");
    const near = sum(SST_MONTHS, "near");
    const dang = sum(SST_MONTHS, "dang");
    const lost = sum(SST_MONTHS, "lost");
    const cost = sum(SST_MONTHS, "cost");
    const safety = sum(SST_MONTHS, "safety");
    const epi = sum(SST_MONTHS, "epi");
    const medical = sum(SST_MONTHS, "medical");
    const corr = sum(SST_MONTHS, "corr");

    const tf = hours ? (atStop * 1000000) / hours : 0;
    const tg = hours ? (lost * 1000) / hours : 0;
    const ti = ((atStop + atNoStop) * 1000) / 13;

    const electricity = sum(ENV_MONTHS, "electricity");
    const water = sum(ENV_MONTHS, "water");
    const gas = sum(ENV_MONTHS, "gas");
    const haz = sum(ENV_MONTHS, "haz");
    const nonHaz = sum(ENV_MONTHS, "nonHaz");
    const co2 = sum(ENV_MONTHS, "co2");
    const discharge = sum(ENV_MONTHS, "discharge");
    const incident = sum(ENV_MONTHS, "incident");
    const complaint = sum(ENV_MONTHS, "complaint");
    const training = sum(ENV_MONTHS, "training");
    const saving = sum(ENV_MONTHS, "saving");
    const envCost = sum(ENV_MONTHS, "cost");
    const recycle = ENV_MONTHS.reduce((s, x) => s + x.recycle, 0) / ENV_MONTHS.length;

    const isoAvg = ISO.reduce((s, x) => s + x.score, 0) / ISO.length;
    const riskAvg = RISKS.reduce((s, x) => s + x.level, 0) / RISKS.length;
    const auditAvg = 68;

    const sstScore = clamp(100 - Math.max(0, tf - 10) * 0.7 - Math.max(0, tg - 1) * 15);
    const envScore = clamp(100 - (co2 / 120) * 18 - (haz / 650) * 18 - incident * 8 + recycle * 0.25);
    const composite = Math.round(sstScore * 0.25 + envScore * 0.2 + isoAvg * 0.2 + auditAvg * 0.2 + (100 - riskAvg) * 0.15);

    return { hours, atStop, atNoStop, near, dang, lost, cost, safety, epi, medical, corr, tf, tg, ti, electricity, water, gas, haz, nonHaz, co2, discharge, incident, complaint, training, saving, envCost, recycle, isoAvg, riskAvg, auditAvg, sstScore, envScore, composite };
  }, []);

  const exportJson = () => {
    downloadText(
      "sbm-hsse-full-visual-report.json",
      JSON.stringify({ stats, SST_MONTHS, ENV_MONTHS, ISO, AUDIT_BLOCKS, RISKS, TEXTILE_SCENARIOS }, null, 2),
      "application/json;charset=utf-8"
    );
  };

  return (
    <>
      <section className="page hv-page">
        <p className="kicker">HSSE FULL VISUAL REPORT · SBM Tunisie</p>
        <h2>Rapport visuel complet : SST, environnement, ISO, audit HSE, risques professionnels et TMS</h2>

        <p>
          Cette section synthétise les informations efficaces issues des documents HSE / HSSE / Risques :
          source unique de vérité, indicateurs OIT, audit interne mensuel, environnement ISO 14001,
          conformité ISO 45001, familles de risques professionnels, prévention et adaptation textile SBM.
        </p>

        <button type="button" className="hv-export" onClick={exportJson}>Export JSON rapport visuel</button>

        <div className="hv-kpi-grid">
          <Kpi hero label="Composite HSSE" value={`${stats.composite}%`} note="SST + environnement + ISO + audit + risque" />
          <Kpi label="TF OIT" value={stats.tf.toFixed(2)} note="AT arrêt × 10⁶ / heures travaillées" />
          <Kpi label="TG OIT" value={stats.tg.toFixed(3)} note="Jours perdus × 10³ / heures travaillées" />
          <Kpi label="TI" value={stats.ti.toFixed(2)} note="Accidents × 10³ / effectif moyen" />
          <Kpi label="AT avec arrêt" value={stats.atStop} note="Cumul annuel" />
          <Kpi label="AT sans arrêt" value={stats.atNoStop} note="Cumul annuel" />
          <Kpi label="Presqu'accidents" value={stats.near} note="Signalement prévention" />
          <Kpi label="Jours perdus" value={stats.lost} note="Gravité accidentologie" />
          <Kpi label="Coût AT" value={`${stats.cost} TND`} note="Coût direct estimé" />
          <Kpi label="Heures sécurité" value={`${stats.safety} h`} note="Sensibilisation SST" />
          <Kpi label="EPI distribués" value={stats.epi} note="Protection individuelle" />
          <Kpi label="Actions correctives" value={stats.corr} note="Interventions terrain" />
        </div>
      </section>

      <section className="page hv-page">
        <p className="kicker">Scorecard SST mensuelle</p>
        <h2>Accidents, presque accidents, jours perdus, coûts et corrections</h2>

        <div className="hv-chart-grid">
          <div className="hv-panel"><h3>AT avec arrêt</h3><Spark data={SST_MONTHS} keyName="atStop" max={2} tone="#ef4444" /></div>
          <div className="hv-panel"><h3>Jours perdus</h3><Spark data={SST_MONTHS} keyName="lost" max={10} tone="#f59e0b" /></div>
          <div className="hv-panel"><h3>Coût AT</h3><Spark data={SST_MONTHS} keyName="cost" max={1600} tone="#111827" /></div>
          <div className="hv-panel"><h3>Actions correctives</h3><Spark data={SST_MONTHS} keyName="corr" max={4} tone="#2563eb" /></div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Mois</th><th>H.</th><th>AT arrêt</th><th>AT sans arrêt</th><th>Presqu'acc.</th><th>Sit. dang.</th><th>J. perdus</th><th>H. sécu</th><th>EPI</th><th>Vis. méd.</th><th>Actions</th><th>Coût</th>
            </tr>
          </thead>
          <tbody>
            {SST_MONTHS.map((m) => (
              <tr key={m.month}>
                <td><b>{m.month}</b></td><td>{m.h}</td><td>{m.atStop}</td><td>{m.atNoStop}</td><td>{m.near}</td><td>{m.dang}</td><td>{m.lost}</td><td>{m.safety}</td><td>{m.epi}</td><td>{m.medical}</td><td>{m.corr}</td><td>{m.cost}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="page hv-page">
        <p className="kicker">Environnement · ISO 14001</p>
        <h2>Consommations, déchets, CO₂, rejets, incidents, formation et recyclage</h2>

        <div className="hv-kpi-grid small">
          <Kpi label="Électricité" value={`${stats.electricity} kWh`} note="Cumul annuel" />
          <Kpi label="Eau" value={`${stats.water} m³`} note="Cumul annuel" />
          <Kpi label="Gaz" value={`${stats.gas} m³`} note="Cumul annuel" />
          <Kpi label="CO₂" value={`${stats.co2.toFixed(1)} t`} note="Cumul annuel" />
          <Kpi label="Déchets dangereux" value={`${stats.haz} kg`} note="Cumul annuel" />
          <Kpi label="Déchets non dangereux" value={`${stats.nonHaz} kg`} note="Cumul annuel" />
          <Kpi label="Recyclage moyen" value={`${stats.recycle.toFixed(1)}%`} note="Progression annuelle" />
          <Kpi label="Économies" value={`${stats.saving} TND`} note="Actions environnement" />
        </div>

        <div className="hv-chart-grid">
          <div className="hv-panel"><h3>CO₂ mensuel</h3><Spark data={ENV_MONTHS} keyName="co2" max={10} tone="#64748b" /></div>
          <div className="hv-panel"><h3>Déchets dangereux</h3><Spark data={ENV_MONTHS} keyName="haz" max={60} tone="#ef4444" /></div>
          <div className="hv-panel"><h3>Recyclage</h3><Spark data={ENV_MONTHS} keyName="recycle" max={60} tone="#16a34a" /></div>
          <div className="hv-panel"><h3>Coûts environnement</h3><Spark data={ENV_MONTHS} keyName="cost" max={1500} tone="#111827" /></div>
        </div>
      </section>

      <section className="page hv-page">
        <p className="kicker">Conformité ISO 45001 / ISO 14001</p>
        <h2>Clauses, maturité, écarts et actions prioritaires</h2>

        <div className="hv-iso-grid">
          {ISO.map((c) => (
            <div className="hv-iso-card" key={c.clause}>
              <div className="hv-iso-head">
                <div><span>{c.clause}</span><h3>{c.title}</h3></div>
                <strong style={{ color: color(100 - c.score) }}>{c.score}%</strong>
              </div>
              <Bar label="Conformité" value={c.score} inverse />
              <p>{c.action}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="page hv-page">
        <p className="kicker">Audit interne HSE mensuel</p>
        <h2>Gestion, formation, environnement de travail, ergonomie, agréments et EPI</h2>

        <div className="hv-donut-grid">
          {AUDIT_BLOCKS.map((b) => (
            <Donut key={b.code} label={`${b.code} · ${b.domain}`} value={b.domain === "Ergonomie" ? 58 : b.domain === "Environnement de travail" ? 64 : b.domain === "Formation" ? 68 : b.domain === "EPI" ? 76 : 70} />
          ))}
        </div>

        <div className="hv-audit-grid">
          {AUDIT_BLOCKS.map((b) => <AuditBlock key={b.code} block={b} />)}
        </div>
      </section>

      <section className="page hv-page">
        <p className="kicker">Registre des risques professionnels</p>
        <h2>Familles de risques, situations textiles, dommages et prévention</h2>

        <div className="hv-risk-grid">
          {RISKS.map((r) => (
            <div className="hv-risk-card" key={r.family}>
              <div className="hv-risk-head"><b>{r.family}</b><span style={{ color: color(r.level) }}>{r.level}/100</span></div>
              <Bar label="Exposition" value={r.level} />
              <p><b>Situation textile :</b> {r.textile}</p>
              <p><b>Dommage :</b> {r.damage}</p>
              <p><b>Prévention :</b> {r.prevention}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="page hv-page">
        <p className="kicker">Analyse visuelle des risques textile SBM</p>
        <h2>Bow-tie + matrice gravité / probabilité</h2>

        <div className="hv-scenario-selector">
          {TEXTILE_SCENARIOS.map((s, i) => (
            <button key={s.title} type="button" className={i === scenarioIndex ? "active" : ""} onClick={() => setScenarioIndex(i)}>
              {s.title}
            </button>
          ))}
        </div>

        <div className="hv-two">
          <div><BowTie scenario={scenario} /></div>
          <div className="hv-panel">
            <h3>Matrice gravité × probabilité</h3>
            <Matrix scenario={scenario} />
            <div className="hv-scenario-card">
              <h3>{scenario.title}</h3>
              <p><b>Danger :</b> {scenario.danger}</p>
              <p><b>Effets :</b> {scenario.effects}</p>
              <p><b>Contrôles :</b> {scenario.controls}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="page hv-page">
        <p className="kicker">Prévention et CAPA</p>
        <h2>Hiérarchie de maîtrise + plan d’action efficace</h2>

        <PreventionPyramid />

        <table>
          <thead>
            <tr><th>Déclencheur</th><th>Action corrective / préventive</th><th>Responsable</th><th>Délai</th><th>Preuve d'efficacité</th></tr>
          </thead>
          <tbody>
            <tr><td><b>TF supérieur objectif</b></td><td>Arbre des causes AT, correction poste source, briefing équipe.</td><td>HSE + Production</td><td>15 jours</td><td>AT récurrent supprimé, photo, audit</td></tr>
            <tr><td><b>TG ou jours perdus élevés</b></td><td>Analyse gravité, retour au poste, adaptation poste et suivi médical.</td><td>HSE + Médecin travail</td><td>15 jours</td><td>Baisse jours perdus, aptitude, action validée</td></tr>
            <tr><td><b>Ergonomie audit faible</b></td><td>Observation activité réelle, mesure posture/force/répétition, correction technique.</td><td>Ergonome</td><td>30 jours</td><td>Avant/après RULA/REBA/OCRA</td></tr>
            <tr><td><b>ISO §6 faible</b></td><td>Mettre à jour DUERP avec TMS, HSSE, qualité, environnement.</td><td>QHSE</td><td>45 jours</td><td>Matrice risques validée</td></tr>
            <tr><td><b>CO₂ / déchets élevés</b></td><td>Plan énergie, recyclage textile, réduction déchets dangereux.</td><td>Environnement</td><td>60 jours</td><td>kWh, CO₂, déchets réduits</td></tr>
            <tr><td><b>Retouches qualité</b></td><td>QRQC ergonomique, Pareto défauts, 5M, standard work réel.</td><td>Qualité + Ergonomie</td><td>30 jours</td><td>Baisse retouches et temps perdu</td></tr>
          </tbody>
        </table>
      </section>

      <style>{`
        .hv-page { position: relative; }

        .hv-export,
        .hv-scenario-selector button {
          border: 1px solid #111827;
          border-radius: 999px;
          padding: 9px 14px;
          font-weight: 900;
          cursor: pointer;
        }

        .hv-export {
          background: #111827;
          color: white;
          margin: 16px 0;
        }

        .hv-kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
          margin: 18px 0;
        }

        .hv-kpi-grid.small {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }

        .hv-kpi {
          border: 1px solid #d1d5db;
          border-radius: 18px;
          padding: 14px;
          background: #fff;
          box-shadow: 0 10px 24px rgba(15, 23, 42, .08);
          min-height: 110px;
        }

        .hv-kpi.hero {
          background: linear-gradient(135deg, #111827, #334155);
          color: #fff;
        }

        .hv-kpi span {
          display: block;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: .08em;
          opacity: .72;
          font-weight: 900;
        }

        .hv-kpi strong {
          display: block;
          font-size: 24px;
          margin: 8px 0;
          line-height: 1.1;
        }

        .hv-kpi small {
          display: block;
          font-size: 11px;
          opacity: .78;
          line-height: 1.35;
        }

        .hv-chart-grid,
        .hv-iso-grid,
        .hv-risk-grid,
        .hv-audit-grid,
        .hv-two {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
          margin: 18px 0;
        }

        .hv-panel,
        .hv-iso-card,
        .hv-risk-card,
        .hv-audit-card,
        .hv-scenario-card {
          border: 1px solid #d1d5db;
          border-radius: 22px;
          background: #fff;
          padding: 16px;
          box-shadow: 0 14px 30px rgba(15, 23, 42, .08);
        }

        .hv-spark {
          height: 170px;
          display: grid;
          grid-template-columns: repeat(12, 1fr);
          gap: 6px;
          align-items: end;
          padding-top: 12px;
        }

        .hv-spark-item {
          height: 100%;
          display: grid;
          grid-template-rows: 1fr auto;
          gap: 6px;
          align-items: end;
        }

        .hv-spark-item div {
          width: 100%;
          border-radius: 8px 8px 3px 3px;
          min-height: 4px;
        }

        .hv-spark-item small {
          font-size: 9px;
          color: #64748b;
          transform: rotate(-45deg);
          transform-origin: top left;
          height: 24px;
        }

        .hv-iso-head,
        .hv-risk-head,
        .hv-audit-head {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          align-items: start;
        }

        .hv-iso-head span,
        .hv-audit-head span {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: .08em;
          color: #64748b;
          font-weight: 900;
        }

        .hv-iso-head h3,
        .hv-audit-head h3 {
          margin: 4px 0;
        }

        .hv-iso-head strong,
        .hv-audit-head strong {
          font-size: 34px;
        }

        .hv-bar {
          display: grid;
          grid-template-columns: 150px 1fr 48px;
          gap: 10px;
          align-items: center;
          margin: 10px 0;
          font-size: 12px;
          font-weight: 800;
        }

        .hv-bar div {
          height: 12px;
          background: #e5e7eb;
          border-radius: 999px;
          overflow: hidden;
        }

        .hv-bar i {
          display: block;
          height: 100%;
          border-radius: 999px;
        }

        .hv-donut-grid {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 12px;
          margin: 18px 0;
        }

        .hv-donut {
          border: 1px solid #d1d5db;
          border-radius: 18px;
          background: #fff;
          padding: 12px;
          text-align: center;
          box-shadow: 0 10px 24px rgba(15, 23, 42, .08);
        }

        .hv-donut svg {
          width: 85px;
          height: 85px;
          display: block;
          margin: auto;
        }

        .hv-donut b {
          display: block;
          font-size: 11px;
          color: #111827;
        }

        .hv-audit-card ul {
          margin: 12px 0 0;
          padding-left: 18px;
          color: #374151;
          font-size: 12px;
          line-height: 1.45;
        }

        .hv-risk-card p,
        .hv-scenario-card p {
          color: #475569;
          font-size: 12px;
          line-height: 1.45;
        }

        .hv-scenario-selector {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin: 16px 0;
        }

        .hv-scenario-selector button {
          background: #fff;
          color: #111827;
        }

        .hv-scenario-selector button.active {
          background: #111827;
          color: #fff;
        }

        .hv-svg {
          width: 100%;
          display: block;
          margin: 18px 0;
          border: 1px solid #e5e7eb;
          border-radius: 24px;
          background: #fff;
          box-shadow: 0 14px 35px rgba(15, 23, 42, .08);
        }

        .hv-fo {
          font-size: 11px;
          line-height: 1.25;
          text-align: center;
          color: #374151;
          font-weight: 700;
        }

        .hv-matrix {
          display: grid;
          grid-template-columns: repeat(5, 40px);
          grid-auto-rows: 40px;
          gap: 6px;
          justify-content: center;
          margin: 18px auto;
        }

        .hv-cell {
          border-radius: 10px;
          opacity: .55;
          display: grid;
          place-items: center;
          color: white;
          font-weight: 900;
        }

        .hv-cell.active {
          opacity: 1;
          outline: 4px solid #111827;
        }

        .hv-matrix-wrap p {
          text-align: center;
          color: #475569;
          font-size: 12px;
          font-weight: 800;
        }

        @media print {
          .hv-export,
          .hv-scenario-selector {
            display: none;
          }

          .hv-page {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }

        @media (max-width: 900px) {
          .hv-kpi-grid,
          .hv-chart-grid,
          .hv-iso-grid,
          .hv-risk-grid,
          .hv-audit-grid,
          .hv-two,
          .hv-donut-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}

