"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React, { useMemo, useState } from "react";

const MONTHS = ["Janv", "Févr", "Mars", "Avr", "Mai", "Juin", "Juil", "Août", "Sept", "Oct", "Nov", "Déc"];

const HSSE_PARAMETERS = {
  company: "SBM Tunisie",
  sector: "Industrie manufacturière textile sur-mesure",
  annualHeadcount: 13,
  annualHours: 27040,
  tfTarget: 10,
  tgTarget: 1,
  zeroSeriousAccident: "Oui",
  sstBudgetTnd: 15000,
  environmentBudgetTnd: 8000,
  iso45001: "En cours",
  iso14001: "En cours",
};

const MONTHLY_SST = [
  { month: "Janv", hours: 2200, atStop: 0, atNoStop: 1, commute: 0, occupationalDisease: 0, nearMiss: 0, dangerous: 1, lostDays: 0, safetyHours: 4, epi: 2, medical: 1, corrective: 1, cost: 150 },
  { month: "Févr", hours: 2000, atStop: 1, atNoStop: 0, commute: 0, occupationalDisease: 0, nearMiss: 1, dangerous: 0, lostDays: 5, safetyHours: 2, epi: 1, medical: 0, corrective: 2, cost: 850 },
  { month: "Mars", hours: 2100, atStop: 0, atNoStop: 1, commute: 0, occupationalDisease: 1, nearMiss: 0, dangerous: 0, lostDays: 0, safetyHours: 4, epi: 2, medical: 1, corrective: 1, cost: 200 },
  { month: "Avr", hours: 2200, atStop: 1, atNoStop: 1, commute: 0, occupationalDisease: 0, nearMiss: 0, dangerous: 1, lostDays: 10, safetyHours: 2, epi: 2, medical: 2, corrective: 3, cost: 1520 },
  { month: "Mai", hours: 2200, atStop: 1, atNoStop: 0, commute: 0, occupationalDisease: 0, nearMiss: 0, dangerous: 0, lostDays: 7, safetyHours: 6, epi: 3, medical: 1, corrective: 2, cost: 950 },
  { month: "Juin", hours: 2100, atStop: 0, atNoStop: 1, commute: 0, occupationalDisease: 0, nearMiss: 1, dangerous: 1, lostDays: 0, safetyHours: 4, epi: 2, medical: 0, corrective: 2, cost: 100 },
  { month: "Juil", hours: 2300, atStop: 0, atNoStop: 0, commute: 0, occupationalDisease: 0, nearMiss: 0, dangerous: 0, lostDays: 0, safetyHours: 8, epi: 4, medical: 1, corrective: 1, cost: 0 },
  { month: "Août", hours: 2100, atStop: 0, atNoStop: 1, commute: 0, occupationalDisease: 0, nearMiss: 0, dangerous: 1, lostDays: 0, safetyHours: 2, epi: 2, medical: 0, corrective: 1, cost: 100 },
  { month: "Sept", hours: 2200, atStop: 0, atNoStop: 0, commute: 0, occupationalDisease: 0, nearMiss: 1, dangerous: 0, lostDays: 0, safetyHours: 6, epi: 3, medical: 1, corrective: 1, cost: 0 },
  { month: "Oct", hours: 2300, atStop: 0, atNoStop: 1, commute: 0, occupationalDisease: 0, nearMiss: 0, dangerous: 1, lostDays: 0, safetyHours: 4, epi: 2, medical: 1, corrective: 2, cost: 120 },
  { month: "Nov", hours: 2000, atStop: 0, atNoStop: 0, commute: 0, occupationalDisease: 0, nearMiss: 0, dangerous: 0, lostDays: 0, safetyHours: 4, epi: 2, medical: 1, corrective: 1, cost: 0 },
  { month: "Déc", hours: 2200, atStop: 0, atNoStop: 0, commute: 0, occupationalDisease: 0, nearMiss: 0, dangerous: 0, lostDays: 0, safetyHours: 4, epi: 2, medical: 1, corrective: 1, cost: 0 },
];

const MONTHLY_ENV = [
  { month: "Janv", electricity: 12500, water: 180, gas: 320, hazWaste: 45, nonHazWaste: 850, co2: 8.2, discharge: 12, envIncident: 0, complaint: 0, envTraining: 0, saving: 0, envCost: 1200, recycle: 32 },
  { month: "Févr", electricity: 11800, water: 165, gas: 290, hazWaste: 38, nonHazWaste: 780, co2: 7.8, discharge: 11, envIncident: 0, complaint: 0, envTraining: 0, saving: 0, envCost: 1100, recycle: 35 },
  { month: "Mars", electricity: 12200, water: 175, gas: 310, hazWaste: 42, nonHazWaste: 810, co2: 8.0, discharge: 12, envIncident: 0, complaint: 0, envTraining: 4, saving: 800, envCost: 1150, recycle: 38 },
  { month: "Avr", electricity: 13100, water: 190, gas: 340, hazWaste: 50, nonHazWaste: 920, co2: 8.6, discharge: 13, envIncident: 0, complaint: 0, envTraining: 0, saving: 0, envCost: 1250, recycle: 40 },
  { month: "Mai", electricity: 13400, water: 195, gas: 350, hazWaste: 48, nonHazWaste: 940, co2: 8.8, discharge: 14, envIncident: 0, complaint: 0, envTraining: 2, saving: 600, envCost: 1300, recycle: 42 },
  { month: "Juin", electricity: 14200, water: 210, gas: 380, hazWaste: 55, nonHazWaste: 1050, co2: 9.3, discharge: 15, envIncident: 1, complaint: 0, envTraining: 0, saving: 0, envCost: 1380, recycle: 44 },
  { month: "Juil", electricity: 14800, water: 220, gas: 395, hazWaste: 58, nonHazWaste: 1100, co2: 9.7, discharge: 16, envIncident: 0, complaint: 0, envTraining: 0, saving: 0, envCost: 1450, recycle: 45 },
  { month: "Août", electricity: 13500, water: 200, gas: 360, hazWaste: 52, nonHazWaste: 980, co2: 8.9, discharge: 14, envIncident: 0, complaint: 0, envTraining: 0, saving: 0, envCost: 1320, recycle: 45 },
  { month: "Sept", electricity: 12800, water: 185, gas: 330, hazWaste: 44, nonHazWaste: 870, co2: 8.4, discharge: 12, envIncident: 0, complaint: 0, envTraining: 4, saving: 900, envCost: 1200, recycle: 48 },
  { month: "Oct", electricity: 12100, water: 175, gas: 305, hazWaste: 40, nonHazWaste: 820, co2: 7.9, discharge: 11, envIncident: 0, complaint: 0, envTraining: 0, saving: 0, envCost: 1150, recycle: 50 },
  { month: "Nov", electricity: 11600, water: 168, gas: 285, hazWaste: 36, nonHazWaste: 770, co2: 7.6, discharge: 10, envIncident: 0, complaint: 0, envTraining: 2, saving: 500, envCost: 1080, recycle: 52 },
  { month: "Déc", electricity: 12000, water: 172, gas: 295, hazWaste: 39, nonHazWaste: 800, co2: 7.8, discharge: 11, envIncident: 0, complaint: 0, envTraining: 0, saving: 0, envCost: 1120, recycle: 52 },
];

const ISO_MATURITY = [
  { clause: "§4", title: "Contexte", score: 70, gap: "Analyse parties intéressées à finaliser" },
  { clause: "§5", title: "Leadership", score: 85, gap: "Renforcer pilotage terrain et présence managériale" },
  { clause: "§6", title: "Planification / DUERP", score: 65, gap: "Relier risques TMS, HSE et environnement dans une matrice unique" },
  { clause: "§7", title: "Support", score: 80, gap: "Tracer compétences, formation, ressources et communication" },
  { clause: "§8", title: "Opération", score: 72, gap: "Formaliser standards opérationnels, contrôles et instructions" },
  { clause: "§9", title: "Évaluation", score: 65, gap: "Ajouter audit, indicateurs, inspections, analyse mensuelle" },
  { clause: "§10", title: "Amélioration", score: 70, gap: "Fermer CAPA et vérifier efficacité terrain" },
];

const AUDIT_DEEP_BLOCKS = [
  {
    code: "A",
    domain: "Gestion HSE",
    possible: 28,
    controls: [
      "Politique SST visible et comprise.",
      "Responsable sécurité désigné avec rôle clair.",
      "Comité / représentation SST opérationnelle.",
      "Procédures d'exploitation sûres écrites.",
      "Évaluations des risques disponibles et à jour.",
      "Règles sécurité affichées dans les zones de travail.",
      "Qualifications et formations opérateurs contrôlées.",
      "Signalement accidents/incidents/presqu'accidents enregistré.",
      "Système de correction des dangers efficace.",
      "Documents sécurité classés, disponibles, maîtrisés.",
      "Promenade sécurité quotidienne enregistrée.",
      "Réunions sécurité quotidiennes/hebdomadaires tracées.",
    ],
  },
  {
    code: "B",
    domain: "Formation",
    possible: 18,
    controls: [
      "Induction générale sécurité obligatoire.",
      "Formation incendie annuelle.",
      "Induction locale pour nouveaux arrivants.",
      "Formation spécifique au poste de travail.",
      "Formation travail en hauteur si applicable.",
      "Compétence validée pour tâche particulière.",
      "TBT / causeries sécurité terminées et tracées.",
      "Encadrement impliqué dans la formation.",
      "Direction participe et anime les TBT.",
    ],
  },
  {
    code: "C",
    domain: "Environnement de travail",
    possible: 18,
    controls: [
      "Ventilation générale suffisante.",
      "Extraction locale pour gaz, vapeurs, fumées, poussières.",
      "Systèmes d'extraction testés régulièrement.",
      "Exposition au bruit évitée ou maîtrisée.",
      "Surveillance auditive si exposition au bruit.",
      "Protection contre vibrations.",
      "Éclairage général et spécifique suffisant.",
      "Équipements statiques éloignés des zones de repos.",
      "Allées piétonnières adéquates.",
    ],
  },
  {
    code: "D",
    domain: "Ergonomie",
    possible: 12,
    controls: [
      "Disposition du poste adaptée aux tâches.",
      "Contrôles de manutention manuelle appropriés.",
      "Tâches trop répétitives évitées.",
      "Équipement de manutention mécanique fourni.",
      "Sièges adaptés et en bon état.",
      "Évaluations ergonomiques réalisées.",
    ],
  },
  {
    code: "E",
    domain: "Agréments / Welfare",
    possible: 34,
    controls: [
      "Salles de repas séparées et propres.",
      "Eau potable disponible.",
      "Installations sanitaires adéquates.",
      "Toilettes suffisantes selon effectif.",
      "Casiers/cintres pour vêtements de travail.",
      "Équipements du personnel propres.",
      "Aires de repos disponibles.",
      "Aliments stockés en zone hygiénique.",
      "Installations adaptées au nombre de personnes.",
      "Zones fumeurs contrôlées si présentes.",
      "Refroidisseurs d'eau entretenus.",
      "Gobelets propres disponibles.",
      "Stations d'eau numérotées et contrôlées.",
      "Déchets alimentaires éliminés quotidiennement.",
      "Installations propres et en bon état.",
      "Premiers secours disponibles et approvisionnés.",
    ],
  },
  {
    code: "F",
    domain: "EPI",
    possible: 12,
    controls: [
      "Besoin EPI évalué.",
      "EPI fourni si requis.",
      "Formation à l'utilisation des EPI.",
      "EPI entretenu et stocké correctement.",
      "Bon EPI disponible pour chaque tâche.",
      "Port EPI vérifié sur terrain.",
    ],
  },
];

const TEXTILE_RISK_SCENARIOS = [
  {
    hazard: "Manutention de grandes pièces textiles",
    danger: "Charge volumineuse, traction, bras éloignés du corps",
    damage: "Lombalgies, épaules douloureuses, fatigue, baisse précision",
    prevention: "Support textile, table réglable, travail à deux, limitation portée, rotation",
    severity: 4,
    probability: 5,
  },
  {
    hazard: "Coupe manuelle ou semi-mécanisée",
    danger: "Lame, posture penchée, contrainte visuelle",
    damage: "Coupures, douleurs cervicales, TMS poignet/épaule",
    prevention: "Guide coupe, éclairage local, carter, formation, hauteur adaptée",
    severity: 4,
    probability: 4,
  },
  {
    hazard: "Piquage / assemblage répétitif",
    danger: "Micro-gestes rapides, poignet non neutre, nuque fléchie",
    damage: "TMS poignet, canal carpien, cervicalgies, fatigue visuelle",
    prevention: "Réglage siège/pédale, pauses, alternance tâches, éclairage, support avant-bras",
    severity: 3,
    probability: 5,
  },
  {
    hazard: "Repassage et finition",
    danger: "Chaleur, station debout, mouvements répétitifs épaule",
    damage: "Fatigue thermique, douleurs épaules, lombalgie, stress",
    prevention: "Ventilation, tapis antifatigue, table réglable, rotation, micro-pauses",
    severity: 3,
    probability: 4,
  },
  {
    hazard: "Stockage rouleaux / circulation",
    danger: "Encombrement, chariots, chute, heurt",
    damage: "Chutes, collisions, perte de temps, accident matériel",
    prevention: "5S, marquage sol, séparation flux, zones dédiées, audit quotidien",
    severity: 4,
    probability: 3,
  },
  {
    hazard: "Défauts qualité et retouches",
    danger: "Reprise, pression délai, répétition imprévue",
    damage: "Stress, fatigue, gestes supplémentaires, coût caché",
    prevention: "QRQC ergonomique, Pareto défauts, analyse cause racine, standard work",
    severity: 3,
    probability: 5,
  },
];

const CAPA_RULES = [
  { trigger: "TF > objectif", action: "Analyser AT avec arrêt, arbre des causes, action immédiate sur poste source.", owner: "HSE + Production", deadline: "15 jours" },
  { trigger: "TG > objectif", action: "Analyser gravité, jours perdus, retour au poste et prévention récidive.", owner: "HSE + Médecin travail", deadline: "15 jours" },
  { trigger: "Presqu'accidents faibles", action: "Renforcer culture remontée terrain : presque accident = opportunité de prévention.", owner: "Superviseur", deadline: "30 jours" },
  { trigger: "ISO §6 faible", action: "Mettre à jour DUERP avec TMS, HSSE, environnement, qualité et risques textile.", owner: "QHSE", deadline: "45 jours" },
  { trigger: "Audit ergonomie faible", action: "Faire observation activité réelle + mesures posture/force/répétition + plan technique.", owner: "Ergonome", deadline: "30 jours" },
  { trigger: "Éclairage insuffisant", action: "Mesurer lux, renforcer éclairage local sur couture, coupe et contrôle qualité.", owner: "Maintenance", deadline: "30 jours" },
  { trigger: "Déchets / CO₂ élevés", action: "Plan énergie, suivi CO₂, réduction déchets, recyclage matière textile.", owner: "Environnement", deadline: "60 jours" },
];

function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(v) || 0));
}

function riskScore(severity, probability) {
  return severity * probability * 4;
}

function riskColor(v) {
  const n = clamp(v);
  if (n >= 75) return "#ef4444";
  if (n >= 55) return "#f59e0b";
  if (n >= 35) return "#eab308";
  return "#84cc16";
}

function statusScore(status) {
  if (status === "ok") return 100;
  if (status === "partial") return 50;
  return 0;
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
    <div className={hero ? "deep-kpi hero" : "deep-kpi"}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}

function Bar({ label, value, inverse = false }) {
  const v = clamp(value);
  const color = inverse ? riskColor(100 - v) : riskColor(v);
  return (
    <div className="deep-bar">
      <span>{label}</span>
      <div><i style={{ width: `${v}%`, background: color }} /></div>
      <b>{Math.round(v)}%</b>
    </div>
  );
}

function Spark({ data, keyName, max, color }) {
  const safeMax = max || Math.max(...data.map((x) => Number(x[keyName]) || 0), 1);
  return (
    <div className="deep-spark">
      {data.map((item) => {
        const h = Math.max(5, ((Number(item[keyName]) || 0) / safeMax) * 100);
        return (
          <div className="deep-spark-item" key={item.month}>
            <div style={{ height: `${h}%`, background: color || "#2563eb" }} />
            <small>{item.month}</small>
          </div>
        );
      })}
    </div>
  );
}

function RiskBowTie({ scenario }) {
  return (
    <svg className="deep-svg" viewBox="0 0 920 500">
      <rect width="920" height="500" rx="30" fill="#f8fafc" />
      <text x="285" y="45" fontSize="24" fontWeight="900" fill="#111827">Bow-tie risk model textile</text>

      <rect x="360" y="200" width="200" height="86" rx="24" fill="#fee2e2" stroke="#991b1b" strokeWidth="3" />
      <text x="460" y="234" textAnchor="middle" fontSize="16" fontWeight="900" fill="#7f1d1d">Événement</text>
      <text x="460" y="258" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7f1d1d">{scenario.hazard}</text>

      <rect x="60" y="95" width="230" height="74" rx="20" fill="#fff" stroke="#475569" />
      <text x="175" y="124" textAnchor="middle" fontSize="14" fontWeight="900">Danger</text>
      <text x="175" y="148" textAnchor="middle" fontSize="11">{scenario.danger}</text>

      <rect x="60" y="325" width="230" height="74" rx="20" fill="#fff" stroke="#475569" />
      <text x="175" y="354" textAnchor="middle" fontSize="14" fontWeight="900">Causes</text>
      <text x="175" y="378" textAnchor="middle" fontSize="11">organisation · méthode · matière · cadence</text>

      <rect x="635" y="95" width="230" height="74" rx="20" fill="#fff" stroke="#475569" />
      <text x="750" y="124" textAnchor="middle" fontSize="14" fontWeight="900">Dommages</text>
      <text x="750" y="148" textAnchor="middle" fontSize="11">{scenario.damage}</text>

      <rect x="635" y="325" width="230" height="74" rx="20" fill="#fff" stroke="#475569" />
      <text x="750" y="354" textAnchor="middle" fontSize="14" fontWeight="900">Barrières</text>
      <text x="750" y="378" textAnchor="middle" fontSize="11">{scenario.prevention}</text>

      <path d="M290 132 C330 160 340 195 360 220" stroke="#111827" strokeWidth="4" fill="none" />
      <path d="M290 362 C330 335 340 285 360 260" stroke="#111827" strokeWidth="4" fill="none" />
      <path d="M560 220 C590 190 610 160 635 132" stroke="#111827" strokeWidth="4" fill="none" />
      <path d="M560 260 C590 300 610 335 635 362" stroke="#111827" strokeWidth="4" fill="none" />

      <circle cx="460" cy="365" r="42" fill={riskColor(riskScore(scenario.severity, scenario.probability))} />
      <text x="460" y="360" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff">Risque</text>
      <text x="460" y="382" textAnchor="middle" fontSize="18" fontWeight="900" fill="#fff">
        {riskScore(scenario.severity, scenario.probability)}/100
      </text>
    </svg>
  );
}

function AuditBlock({ block, status, setStatus }) {
  const score = useMemo(() => {
    const values = block.controls.map((_, i) => status[`${block.code}-${i}`] || "partial");
    const total = values.reduce((s, v) => s + statusScore(v), 0);
    return Math.round(total / values.length);
  }, [block, status]);

  return (
    <div className="deep-audit-block">
      <div className="deep-audit-head">
        <div>
          <span>Bloc {block.code}</span>
          <h3>{block.domain}</h3>
          <small>{block.possible} points possibles</small>
        </div>
        <strong style={{ color: riskColor(100 - score) }}>{score}%</strong>
      </div>

      <div className="deep-controls">
        {block.controls.map((control, index) => {
          const key = `${block.code}-${index}`;
          const value = status[key] || "partial";
          return (
            <div className="deep-control" key={key}>
              <p>{control}</p>
              <div>
                {[
                  ["ok", "Oui"],
                  ["partial", "Partiel"],
                  ["ko", "Non"],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className={value === id ? "active" : ""}
                    onClick={() => setStatus((prev) => ({ ...prev, [key]: id }))}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PreventionHierarchy() {
  return (
    <svg className="deep-svg" viewBox="0 0 920 500">
      <rect width="920" height="500" rx="30" fill="#f8fafc" />
      <text x="250" y="48" fontSize="24" fontWeight="900" fill="#111827">Hiérarchie efficace de prévention</text>

      {[
        ["1", "Éliminer", "Supprimer la situation dangereuse avant exposition", 150, 90, 620, "#16a34a"],
        ["2", "Substituer / réduire", "Réduire charge, bruit, chaleur, poussière, effort", 195, 160, 530, "#84cc16"],
        ["3", "Protection collective", "Support textile, ventilation, éclairage, séparation flux", 240, 230, 440, "#eab308"],
        ["4", "Organisation", "Rotation, pauses, standard work, TBT, audit", 285, 300, 350, "#f59e0b"],
        ["5", "EPI", "Protection individuelle seulement après mesures amont", 330, 370, 260, "#ef4444"],
      ].map(([n, title, sub, x, y, w, color]) => (
        <g key={title}>
          <rect x={x} y={y} width={w} height="58" rx="20" fill={color} />
          <circle cx={x + 34} cy={y + 29} r="20" fill="#fff" opacity="0.92" />
          <text x={x + 34} y={y + 36} textAnchor="middle" fontSize="18" fontWeight="900" fill="#111827">{n}</text>
          <text x={x + 70} y={y + 25} fontSize="15" fontWeight="900" fill="#fff">{title}</text>
          <text x={x + 70} y={y + 44} fontSize="11" fontWeight="700" fill="#fff">{sub}</text>
        </g>
      ))}
    </svg>
  );
}

function CapaTable({ stats, isoWeak }) {
  const dynamic = [
    stats.tf > HSSE_PARAMETERS.tfTarget && CAPA_RULES[0],
    stats.tg > HSSE_PARAMETERS.tgTarget && CAPA_RULES[1],
    stats.nearMiss < 6 && CAPA_RULES[2],
    isoWeak && CAPA_RULES.find((x) => x.trigger.includes("ISO")),
    ...CAPA_RULES.slice(4),
  ].filter(Boolean);

  return (
    <table>
      <thead>
        <tr>
          <th>Déclencheur</th>
          <th>Action efficace</th>
          <th>Responsable</th>
          <th>Délai</th>
          <th>Preuve attendue</th>
        </tr>
      </thead>
      <tbody>
        {dynamic.map((row, i) => (
          <tr key={`${row.trigger}-${i}`}>
            <td><b>{row.trigger}</b></td>
            <td>{row.action}</td>
            <td>{row.owner}</td>
            <td>{row.deadline}</td>
            <td>Photo / mesure / fiche signée / indicateur avant-après</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function HSSEDeepPreventionIntelligenceSBM() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [status, setStatus] = useState({});
  const [scenarioIndex, setScenarioIndex] = useState(0);

  const stats = useMemo(() => {
    const hours = MONTHLY_SST.reduce((s, x) => s + x.hours, 0);
    const atStop = MONTHLY_SST.reduce((s, x) => s + x.atStop, 0);
    const atNoStop = MONTHLY_SST.reduce((s, x) => s + x.atNoStop, 0);
    const nearMiss = MONTHLY_SST.reduce((s, x) => s + x.nearMiss, 0);
    const dangerous = MONTHLY_SST.reduce((s, x) => s + x.dangerous, 0);
    const lostDays = MONTHLY_SST.reduce((s, x) => s + x.lostDays, 0);
    const sstCost = MONTHLY_SST.reduce((s, x) => s + x.cost, 0);
    const safetyHours = MONTHLY_SST.reduce((s, x) => s + x.safetyHours, 0);
    const epi = MONTHLY_SST.reduce((s, x) => s + x.epi, 0);
    const medical = MONTHLY_SST.reduce((s, x) => s + x.medical, 0);
    const corrective = MONTHLY_SST.reduce((s, x) => s + x.corrective, 0);

    const tf = hours ? (atStop * 1000000) / hours : 0;
    const tg = hours ? (lostDays * 1000) / hours : 0;
    const ti = HSSE_PARAMETERS.annualHeadcount ? ((atStop + atNoStop) * 1000) / HSSE_PARAMETERS.annualHeadcount : 0;

    const electricity = MONTHLY_ENV.reduce((s, x) => s + x.electricity, 0);
    const water = MONTHLY_ENV.reduce((s, x) => s + x.water, 0);
    const gas = MONTHLY_ENV.reduce((s, x) => s + x.gas, 0);
    const co2 = MONTHLY_ENV.reduce((s, x) => s + x.co2, 0);
    const hazWaste = MONTHLY_ENV.reduce((s, x) => s + x.hazWaste, 0);
    const nonHazWaste = MONTHLY_ENV.reduce((s, x) => s + x.nonHazWaste, 0);
    const envIncident = MONTHLY_ENV.reduce((s, x) => s + x.envIncident, 0);
    const complaints = MONTHLY_ENV.reduce((s, x) => s + x.complaint, 0);
    const envTraining = MONTHLY_ENV.reduce((s, x) => s + x.envTraining, 0);
    const envSaving = MONTHLY_ENV.reduce((s, x) => s + x.saving, 0);
    const envCost = MONTHLY_ENV.reduce((s, x) => s + x.envCost, 0);
    const recycleAvg = MONTHLY_ENV.reduce((s, x) => s + x.recycle, 0) / MONTHLY_ENV.length;

    const auditKeys = AUDIT_DEEP_BLOCKS.flatMap((b) => b.controls.map((_, i) => `${b.code}-${i}`));
    const auditScore = Math.round(auditKeys.reduce((s, key) => s + statusScore(status[key] || "partial"), 0) / auditKeys.length);

    const isoAvg = Math.round(ISO_MATURITY.reduce((s, x) => s + x.score, 0) / ISO_MATURITY.length);
    const isoWeak = ISO_MATURITY.filter((x) => x.score < 70);

    const sstScore = clamp(100 - Math.max(0, tf - HSSE_PARAMETERS.tfTarget) * 0.8 - Math.max(0, tg - HSSE_PARAMETERS.tgTarget) * 12);
    const envScore = clamp(100 - (co2 / 120) * 20 - (hazWaste / 650) * 18 - envIncident * 8 + recycleAvg * 0.35);
    const preventionMaturity = Math.round(auditScore * 0.35 + isoAvg * 0.25 + sstScore * 0.2 + envScore * 0.2);

    return {
      hours, atStop, atNoStop, nearMiss, dangerous, lostDays, sstCost, safetyHours, epi, medical, corrective,
      tf, tg, ti,
      electricity, water, gas, co2, hazWaste, nonHazWaste, envIncident, complaints, envTraining, envSaving, envCost, recycleAvg,
      auditScore, isoAvg, isoWeak, sstScore, envScore, preventionMaturity,
    };
  }, [status]);

  const scenario = TEXTILE_RISK_SCENARIOS[scenarioIndex];

  const exportJson = () => {
    downloadText(
      "sbm-hsse-deep-prevention-intelligence.json",
      JSON.stringify(
        {
          parameters: HSSE_PARAMETERS,
          monthlySst: MONTHLY_SST,
          monthlyEnvironment: MONTHLY_ENV,
          isoMaturity: ISO_MATURITY,
          auditBlocks: AUDIT_DEEP_BLOCKS,
          textileRiskScenarios: TEXTILE_RISK_SCENARIOS,
          capaRules: CAPA_RULES,
          auditStatus: status,
          stats,
        },
        null,
        2
      ),
      "application/json;charset=utf-8"
    );
  };

  const exportCsv = () => {
    const rows = [
      ["Indicateur", "Valeur"],
      ["TF", stats.tf.toFixed(2)],
      ["TG", stats.tg.toFixed(3)],
      ["TI", stats.ti.toFixed(2)],
      ["AT avec arrêt", stats.atStop],
      ["AT sans arrêt", stats.atNoStop],
      ["Presqu'accidents", stats.nearMiss],
      ["Situations dangereuses", stats.dangerous],
      ["Jours perdus", stats.lostDays],
      ["Coût SST", stats.sstCost],
      ["Heures sécurité", stats.safetyHours],
      ["EPI distribués", stats.epi],
      ["Visites médicales", stats.medical],
      ["Actions correctives", stats.corrective],
      ["Électricité", stats.electricity],
      ["Eau", stats.water],
      ["Gaz", stats.gas],
      ["CO2", stats.co2.toFixed(1)],
      ["Déchets dangereux", stats.hazWaste],
      ["Déchets non dangereux", stats.nonHazWaste],
      ["Incidents environnement", stats.envIncident],
      ["Plaintes", stats.complaints],
      ["Formation environnement", stats.envTraining],
      ["Économies environnement", stats.envSaving],
      ["Coûts environnement", stats.envCost],
      ["Recyclage moyen", stats.recycleAvg.toFixed(1)],
      ["Score audit", stats.auditScore],
      ["Score ISO", stats.isoAvg],
      ["Maturité prévention", stats.preventionMaturity],
    ];

    downloadText("sbm-hsse-deep-kpis.csv", rows.map((r) => r.join(";")).join("\n"), "text/csv;charset=utf-8");
  };

  return (
    <>
      <section className="page deep-page">
        <p className="kicker">HSSE Deep Prevention Intelligence · Données efficaces</p>
        <h2>Analyse profonde : SST, environnement, ISO, audit, risques professionnels et prévention TMS</h2>

        <p>
          Ce module transforme les informations les plus efficaces des documents HSE/HSSE/Risques en système
          opérationnel : indicateurs OIT, audit mensuel, conformité ISO, environnement, CAPA, bow-tie risk model,
          hiérarchie de prévention et adaptation textile SBM.
        </p>

        <div className="deep-toolbar">
          <button type="button" onClick={exportJson}>Export JSON complet</button>
          <button type="button" onClick={exportCsv}>Export CSV KPIs</button>
        </div>

        <div className="deep-kpi-grid">
          <Kpi hero label="Maturité prévention" value={`${stats.preventionMaturity}%`} note="Audit + ISO + SST + environnement" />
          <Kpi label="TF OIT" value={stats.tf.toFixed(2)} note="AT arrêt × 10⁶ / heures travaillées" />
          <Kpi label="TG OIT" value={stats.tg.toFixed(3)} note="Jours perdus × 10³ / heures travaillées" />
          <Kpi label="TI" value={stats.ti.toFixed(2)} note="Accidents × 10³ / effectif moyen" />
          <Kpi label="AT arrêt" value={stats.atStop} note="Accidents avec arrêt" />
          <Kpi label="Jours perdus" value={stats.lostDays} note="Gravité annuelle" />
          <Kpi label="Presqu'accidents" value={stats.nearMiss} note="Culture de remontée terrain" />
          <Kpi label="Situations dangereuses" value={stats.dangerous} note="Prévention en amont" />
          <Kpi label="Coût SST" value={`${stats.sstCost} TND`} note="Coûts accidents estimés" />
          <Kpi label="Heures sécurité" value={`${stats.safetyHours} h`} note="Sensibilisation annuelle" />
          <Kpi label="Audit HSE" value={`${stats.auditScore}%`} note="Contrôles terrain" />
          <Kpi label="ISO moyen" value={`${stats.isoAvg}%`} note="45001 / 14001" />
        </div>
      </section>

      <section className="page deep-page">
        <p className="kicker">Source unique de vérité</p>
        <h2>Paramètres entreprise et objectifs de pilotage</h2>

        <div className="deep-param-grid">
          {Object.entries(HSSE_PARAMETERS).map(([key, value]) => (
            <div key={key} className="deep-param">
              <span>{key}</span>
              <b>{String(value)}</b>
            </div>
          ))}
        </div>

        <div className="grid2">
          <div className="box">
            <h3>Formules OIT à intégrer</h3>
            <ul>
              <li><b>TF</b> = AT avec arrêt × 10⁶ / heures travaillées.</li>
              <li><b>TG</b> = jours perdus × 10³ / heures travaillées.</li>
              <li><b>TI</b> = accidents × 10³ / effectif moyen.</li>
            </ul>
          </div>
          <div className="box">
            <h3>Logique cockpit</h3>
            <ul>
              <li>Une seule source alimente scorecards, audits, ISO, environnement et CAPA.</li>
              <li>Chaque indicateur doit déclencher une action si seuil dépassé.</li>
              <li>Chaque action doit avoir preuve, responsable et vérification d’efficacité.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="page deep-page">
        <p className="kicker">Scorecard SST mensuelle</p>
        <h2>Accidents, incidents, jours perdus, coûts, EPI et actions correctives</h2>

        <div className="deep-chart-grid">
          <div className="deep-panel"><h3>AT avec arrêt</h3><Spark data={MONTHLY_SST} keyName="atStop" max={2} color="#ef4444" /></div>
          <div className="deep-panel"><h3>Jours perdus</h3><Spark data={MONTHLY_SST} keyName="lostDays" max={10} color="#f59e0b" /></div>
          <div className="deep-panel"><h3>Coûts AT</h3><Spark data={MONTHLY_SST} keyName="cost" max={1600} color="#111827" /></div>
          <div className="deep-panel"><h3>Actions correctives</h3><Spark data={MONTHLY_SST} keyName="corrective" max={4} color="#2563eb" /></div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Mois</th><th>H</th><th>AT arrêt</th><th>AT sans arrêt</th><th>MP</th><th>Presqu'acc.</th><th>Sit. dang.</th><th>J. perdus</th><th>H. sécu</th><th>EPI</th><th>Vis. méd.</th><th>Actions</th><th>Coût</th>
            </tr>
          </thead>
          <tbody>
            {MONTHLY_SST.map((m) => (
              <tr key={m.month}>
                <td><b>{m.month}</b></td>
                <td>{m.hours}</td>
                <td>{m.atStop}</td>
                <td>{m.atNoStop}</td>
                <td>{m.occupationalDisease}</td>
                <td>{m.nearMiss}</td>
                <td>{m.dangerous}</td>
                <td>{m.lostDays}</td>
                <td>{m.safetyHours}</td>
                <td>{m.epi}</td>
                <td>{m.medical}</td>
                <td>{m.corrective}</td>
                <td>{m.cost}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="page deep-page">
        <p className="kicker">ISO 14001 · Environnement</p>
        <h2>Électricité, eau, gaz, déchets, CO₂, incidents, formation et recyclage</h2>

        <div className="deep-kpi-grid small">
          <Kpi label="Électricité" value={`${stats.electricity} kWh`} note="Cumul annuel" />
          <Kpi label="Eau" value={`${stats.water} m³`} note="Cumul annuel" />
          <Kpi label="Gaz" value={`${stats.gas} m³`} note="Cumul annuel" />
          <Kpi label="CO₂" value={`${stats.co2.toFixed(1)} t`} note="Cumul annuel" />
          <Kpi label="Déchets dangereux" value={`${stats.hazWaste} kg`} note="Cumul annuel" />
          <Kpi label="Déchets non dangereux" value={`${stats.nonHazWaste} kg`} note="Cumul annuel" />
          <Kpi label="Recyclage moyen" value={`${stats.recycleAvg.toFixed(1)}%`} note="Tendance annuelle" />
          <Kpi label="Économies env." value={`${stats.envSaving} TND`} note="Gains environnement" />
        </div>

        <div className="deep-chart-grid">
          <div className="deep-panel"><h3>CO₂ mensuel</h3><Spark data={MONTHLY_ENV} keyName="co2" max={10} color="#64748b" /></div>
          <div className="deep-panel"><h3>Déchets dangereux</h3><Spark data={MONTHLY_ENV} keyName="hazWaste" max={60} color="#ef4444" /></div>
          <div className="deep-panel"><h3>Recyclage</h3><Spark data={MONTHLY_ENV} keyName="recycle" max={60} color="#16a34a" /></div>
          <div className="deep-panel"><h3>Coûts environnement</h3><Spark data={MONTHLY_ENV} keyName="envCost" max={1500} color="#111827" /></div>
        </div>
      </section>

      <section className="page deep-page">
        <p className="kicker">Conformité ISO 45001 / 14001</p>
        <h2>Maturité par clause et écarts à traiter</h2>

        <div className="deep-iso-grid">
          {ISO_MATURITY.map((c) => (
            <div key={c.clause} className="deep-iso-card">
              <div>
                <span>{c.clause}</span>
                <h3>{c.title}</h3>
              </div>
              <strong style={{ color: riskColor(100 - c.score) }}>{c.score}%</strong>
              <Bar label="Conformité" value={c.score} inverse />
              <p>{c.gap}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="page deep-page">
        <p className="kicker">Audit HSE mensuel profond</p>
        <h2>Contrôles efficaces : gestion, formation, environnement, ergonomie, agréments, EPI</h2>

        <div className="deep-audit-list">
          {AUDIT_DEEP_BLOCKS.map((block) => (
            <AuditBlock key={block.code} block={block} status={status} setStatus={setStatus} />
          ))}
        </div>
      </section>

      <section className="page deep-page">
        <p className="kicker">Risques professionnels textile</p>
        <h2>Danger, exposition, dommage, probabilité, gravité et prévention</h2>

        <div className="deep-scenario-selector">
          {TEXTILE_RISK_SCENARIOS.map((s, i) => (
            <button key={s.hazard} type="button" className={i === scenarioIndex ? "active" : ""} onClick={() => setScenarioIndex(i)}>
              {s.hazard}
            </button>
          ))}
        </div>

        <RiskBowTie scenario={scenario} />

        <table>
          <thead>
            <tr>
              <th>Situation</th>
              <th>Danger</th>
              <th>Dommage</th>
              <th>Prévention</th>
              <th>G×P</th>
            </tr>
          </thead>
          <tbody>
            {TEXTILE_RISK_SCENARIOS.map((s) => (
              <tr key={s.hazard}>
                <td><b>{s.hazard}</b></td>
                <td>{s.danger}</td>
                <td>{s.damage}</td>
                <td>{s.prevention}</td>
                <td><b style={{ color: riskColor(riskScore(s.severity, s.probability)) }}>{riskScore(s.severity, s.probability)}/100</b></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="page deep-page">
        <p className="kicker">Prévention efficace</p>
        <h2>Hiérarchie de maîtrise + CAPA automatique</h2>

        <PreventionHierarchy />

        <CapaTable stats={stats} isoWeak={stats.isoWeak.length > 0} />

        <div className="grid2">
          <div className="box">
            <h3>À connecter au cockpit TMS</h3>
            <ul>
              <li>Chaque posture critique doit créer une situation dangereuse.</li>
              <li>Chaque retouche qualité doit créer une hypothèse de surcharge.</li>
              <li>Chaque écart prescrit/réel doit alimenter le DUERP.</li>
              <li>Chaque action doit avoir une preuve avant/après.</li>
            </ul>
          </div>
          <div className="box">
            <h3>Sorties de rapport recommandées</h3>
            <ul>
              <li>Score HSSE composite.</li>
              <li>Score TMS par poste.</li>
              <li>Carte des risques professionnels.</li>
              <li>Plan CAPA hiérarchisé.</li>
              <li>Preuve d’efficacité et ROI prévention.</li>
            </ul>
          </div>
        </div>
      </section>

      <style>{`
        .deep-page { position: relative; }

        .deep-toolbar,
        .deep-scenario-selector {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin: 16px 0;
        }

        .deep-toolbar button,
        .deep-scenario-selector button {
          border: 1px solid #111827;
          border-radius: 999px;
          padding: 9px 14px;
          font-weight: 900;
          cursor: pointer;
        }

        .deep-toolbar button,
        .deep-scenario-selector button.active {
          background: #111827;
          color: white;
        }

        .deep-scenario-selector button {
          background: white;
          color: #111827;
        }

        .deep-kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
          margin: 18px 0;
        }

        .deep-kpi-grid.small {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }

        .deep-kpi {
          border: 1px solid #d1d5db;
          border-radius: 18px;
          padding: 14px;
          background: white;
          box-shadow: 0 10px 24px rgba(15, 23, 42, .08);
          min-height: 110px;
        }

        .deep-kpi.hero {
          background: linear-gradient(135deg, #111827, #334155);
          color: white;
        }

        .deep-kpi span {
          display: block;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: .08em;
          opacity: .72;
          font-weight: 900;
        }

        .deep-kpi strong {
          display: block;
          font-size: 24px;
          line-height: 1.1;
          margin: 8px 0;
        }

        .deep-kpi small {
          display: block;
          font-size: 11px;
          opacity: .75;
          line-height: 1.35;
        }

        .deep-param-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
          margin: 18px 0;
        }

        .deep-param {
          border: 1px solid #d1d5db;
          border-radius: 16px;
          padding: 12px;
          background: #fff;
          box-shadow: 0 10px 24px rgba(15, 23, 42, .06);
        }

        .deep-param span {
          display: block;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: .07em;
          color: #64748b;
          font-weight: 900;
        }

        .deep-param b {
          display: block;
          margin-top: 7px;
          color: #111827;
        }

        .deep-chart-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
          margin: 18px 0;
        }

        .deep-panel,
        .deep-iso-card,
        .deep-audit-block {
          border: 1px solid #d1d5db;
          border-radius: 22px;
          padding: 16px;
          background: #fff;
          box-shadow: 0 14px 30px rgba(15, 23, 42, .08);
        }

        .deep-spark {
          height: 170px;
          display: grid;
          grid-template-columns: repeat(12, 1fr);
          gap: 6px;
          align-items: end;
          padding-top: 12px;
        }

        .deep-spark-item {
          height: 100%;
          display: grid;
          grid-template-rows: 1fr auto;
          gap: 6px;
          align-items: end;
        }

        .deep-spark-item div {
          width: 100%;
          border-radius: 8px 8px 3px 3px;
          min-height: 4px;
        }

        .deep-spark-item small {
          font-size: 9px;
          color: #64748b;
          transform: rotate(-45deg);
          transform-origin: top left;
          height: 24px;
        }

        .deep-iso-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
          margin: 18px 0;
        }

        .deep-iso-card {
          display: grid;
          gap: 8px;
        }

        .deep-iso-card div:first-child {
          display: flex;
          justify-content: space-between;
          gap: 12px;
        }

        .deep-iso-card span {
          font-size: 12px;
          font-weight: 900;
          color: #64748b;
        }

        .deep-iso-card h3 {
          margin: 0;
        }

        .deep-iso-card strong {
          font-size: 34px;
        }

        .deep-iso-card p {
          color: #475569;
          font-size: 12px;
          line-height: 1.45;
        }

        .deep-bar {
          display: grid;
          grid-template-columns: 180px 1fr 48px;
          gap: 10px;
          align-items: center;
          margin: 9px 0;
          font-size: 12px;
          font-weight: 800;
        }

        .deep-bar div {
          height: 12px;
          background: #e5e7eb;
          border-radius: 999px;
          overflow: hidden;
        }

        .deep-bar i {
          display: block;
          height: 100%;
          border-radius: 999px;
        }

        .deep-audit-list {
          display: grid;
          gap: 16px;
          margin: 18px 0;
        }

        .deep-audit-head {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          align-items: start;
          border-bottom: 1px solid #e5e7eb;
          padding-bottom: 12px;
          margin-bottom: 12px;
        }

        .deep-audit-head span {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: .08em;
          color: #64748b;
          font-weight: 900;
        }

        .deep-audit-head h3 {
          margin: 4px 0;
        }

        .deep-audit-head strong {
          font-size: 34px;
        }

        .deep-controls {
          display: grid;
          gap: 10px;
        }

        .deep-control {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 14px;
          align-items: center;
          border: 1px solid #e5e7eb;
          border-radius: 16px;
          background: #f8fafc;
          padding: 10px;
        }

        .deep-control p {
          margin: 0;
          font-size: 12px;
          color: #374151;
          line-height: 1.35;
          font-weight: 700;
        }

        .deep-control div {
          display: flex;
          gap: 6px;
        }

        .deep-control button {
          border: 1px solid #cbd5e1;
          background: #fff;
          border-radius: 999px;
          padding: 7px 10px;
          font-size: 11px;
          font-weight: 900;
          cursor: pointer;
        }

        .deep-control button.active {
          background: #111827;
          color: #fff;
          border-color: #111827;
        }

        .deep-svg {
          width: 100%;
          display: block;
          margin: 18px 0;
          border: 1px solid #e5e7eb;
          border-radius: 24px;
          box-shadow: 0 14px 35px rgba(15, 23, 42, .08);
          background: white;
        }

        @media print {
          .deep-toolbar,
          .deep-scenario-selector,
          .deep-control div {
            display: none;
          }

          .deep-page {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }

        @media (max-width: 900px) {
          .deep-kpi-grid,
          .deep-param-grid,
          .deep-chart-grid,
          .deep-iso-grid,
          .deep-control {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}

