"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React, { useMemo, useState } from "react";

const HSSE_SINGLE_SOURCE = {
  company: "SBM Tunisie",
  sector: "Industrie manufacturière textile sur-mesure",
  headcount: 13,
  annualHours: 27040,
  tfObjective: 10,
  tgObjective: 1,
  zeroSeriousAccident: true,
  sstBudget: 15000,
  envBudget: 8000,
  iso45001: "En cours",
  iso14001: "En cours",
};

const OIT_FORMULAS = [
  {
    id: "tf",
    title: "Taux de fréquence TF",
    formula: "TF = AT avec arrêt × 10⁶ / heures travaillées",
    meaning: "Mesure la fréquence des accidents avec arrêt rapportée au volume d'activité.",
    benchmark: "Objectif ≤ 10",
  },
  {
    id: "tg",
    title: "Taux de gravité TG",
    formula: "TG = jours perdus × 10³ / heures travaillées",
    meaning: "Mesure la gravité des accidents selon les jours perdus.",
    benchmark: "Objectif ≤ 1",
  },
  {
    id: "ti",
    title: "Taux d'incidence TI",
    formula: "TI = accidents × 10³ / effectif moyen",
    meaning: "Mesure l'incidence des accidents sur la population exposée.",
    benchmark: "À suivre mensuellement",
  },
];

const DOCUMENT_AUDIT_BLOCKS = [
  {
    code: "A",
    title: "Gestion HSE",
    possible: 28,
    checks: [
      "Politique SST affichée localement.",
      "Responsable sécurité désigné.",
      "Comité SST ou représentation du groupe de travail.",
      "Procédures d'exploitation sûres ou évaluations des risques.",
      "Règles de sécurité affichées dans les zones de travail.",
      "Incidents et accidents signalés et enregistrés.",
      "Système efficace pour signaler et corriger les dangers.",
      "Documents de sécurité classés et disponibles.",
    ],
  },
  {
    code: "B",
    title: "Formation",
    possible: 18,
    checks: [
      "Initiation générale à la sécurité.",
      "Formation annuelle sécurité incendie.",
      "Initiation locale pour nouveaux travailleurs.",
      "Formation spécifique au poste.",
      "Compétence validée pour la tâche.",
      "Managers impliqués dans la formation et les TBT.",
    ],
  },
  {
    code: "C",
    title: "Environnement de travail",
    possible: 18,
    checks: [
      "Ventilation générale suffisante.",
      "Évacuation locale des gaz, vapeurs, fumées et poussières.",
      "Systèmes d'extraction testés régulièrement.",
      "Exposition au bruit évitée ou maîtrisée.",
      "Programme de tests auditifs si exposition au bruit.",
      "Protection contre vibrations.",
      "Éclairage général et spécifique suffisant.",
      "Allées piétonnes adéquates.",
    ],
  },
  {
    code: "D",
    title: "Ergonomie",
    possible: 12,
    checks: [
      "Disposition de zone adaptée aux tâches.",
      "Contrôles de manutention manuelle appropriés.",
      "Tâches trop répétitives évitées.",
      "Équipement de manutention mécanique fourni.",
      "Sièges en bon état et adaptés.",
      "Évaluations ergonomiques réalisées.",
    ],
  },
  {
    code: "E",
    title: "Agréments et welfare",
    possible: 34,
    checks: [
      "Salles de repas propres et séparées.",
      "Eau potable facilement disponible.",
      "Installations sanitaires adéquates.",
      "Toilettes suffisantes selon effectif.",
      "Casiers ou cintres pour vêtements de travail.",
      "Zones de repos adaptées.",
      "Aliments stockés en zone hygiénique.",
      "Premiers secours disponibles et approvisionnés.",
    ],
  },
  {
    code: "F",
    title: "Équipements de protection individuelle",
    possible: 12,
    checks: [
      "Besoin EPI évalué.",
      "EPI fourni si requis.",
      "Formation à l'utilisation des EPI.",
      "EPI entretenu et stocké correctement.",
      "Bon EPI disponible pour la tâche.",
    ],
  },
];

const RISK_REGISTER = [
  {
    family: "Risques mécaniques",
    textileSituation: "ciseaux, machines de coupe, aiguilles, parties mobiles, coincement textile",
    damage: "coupure, piqûre, écrasement, coincement",
    controls: ["carters", "arrêt d'urgence", "maintenance", "consignation", "formation"],
    level: 58,
  },
  {
    family: "Risques physiques",
    textileSituation: "bruit machine, chaleur repassage, éclairage insuffisant, vibrations",
    damage: "fatigue, surdité, stress thermique, fatigue visuelle",
    controls: ["mesures bruit/lux/température", "ventilation", "éclairage local", "réduction à la source"],
    level: 66,
  },
  {
    family: "Manutentions manuelles",
    textileSituation: "grandes pièces de rideaux, tissu lourd, traction, pliage, port, étirement",
    damage: "lombalgie, épaules douloureuses, TMS poignets, fatigue",
    controls: ["aide manutention", "table réglable", "rotation", "réduction poids unitaire", "micro-pauses"],
    level: 88,
  },
  {
    family: "Risques chimiques",
    textileSituation: "colles, produits nettoyage, poussières textiles, fumées éventuelles",
    damage: "irritation, intoxication, allergies, gêne respiratoire",
    controls: ["FDS", "substitution", "ventilation", "stockage", "EPI adaptés"],
    level: 42,
  },
  {
    family: "Risques biologiques / hygiène",
    textileSituation: "locaux sociaux, déchets, eau, hygiène partagée",
    damage: "contamination, inconfort, absentéisme",
    controls: ["nettoyage", "eau potable", "sanitaires", "déchets éliminés quotidiennement"],
    level: 31,
  },
  {
    family: "Circulation et transport interne",
    textileSituation: "allées encombrées, stockage rouleaux, chariots, zones de passage",
    damage: "chute, heurt, collision, perte de temps",
    controls: ["5S", "marquage", "séparation flux", "stockage vertical sécurisé"],
    level: 54,
  },
  {
    family: "Risques psychosociaux",
    textileSituation: "cadence, qualité élevée, retouches, urgence client, faible marge de manoeuvre",
    damage: "stress, baisse vigilance, douleur amplifiée, erreurs qualité",
    controls: ["autonomie", "soutien supervision", "charge équilibrée", "pauses", "retour opérateur"],
    level: 63,
  },
];

function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(v) || 0));
}

function riskColor(v) {
  const n = clamp(v);
  if (n >= 75) return "#ef4444";
  if (n >= 55) return "#f59e0b";
  if (n >= 35) return "#eab308";
  return "#84cc16";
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

function Bar({ label, value }) {
  return (
    <div className="docx-bar">
      <span>{label}</span>
      <div>
        <i style={{ width: `${clamp(value)}%`, background: riskColor(value) }} />
      </div>
      <b>{Math.round(value)}%</b>
    </div>
  );
}

function BlockCard({ block, status, setStatus }) {
  const score = useMemo(() => {
    const values = block.checks.map((_, i) => status[`${block.code}-${i}`] || "partial");
    const total = values.reduce((s, v) => s + (v === "ok" ? 100 : v === "partial" ? 50 : 0), 0);
    return Math.round(total / values.length);
  }, [block, status]);

  return (
    <div className="docx-block-card">
      <div className="docx-block-head">
        <div>
          <span>Bloc {block.code}</span>
          <h3>{block.title}</h3>
          <small>{block.possible} points possibles</small>
        </div>
        <strong style={{ color: riskColor(100 - score) }}>{score}%</strong>
      </div>

      <div className="docx-checks">
        {block.checks.map((check, index) => {
          const key = `${block.code}-${index}`;
          const value = status[key] || "partial";
          return (
            <div className="docx-check" key={key}>
              <p>{check}</p>
              <div>
                {["ok", "partial", "ko"].map((x) => (
                  <button
                    key={x}
                    type="button"
                    className={value === x ? "active" : ""}
                    onClick={() => setStatus((prev) => ({ ...prev, [key]: x }))}
                  >
                    {x === "ok" ? "Oui" : x === "partial" ? "Partiel" : "Non"}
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

function RiskTable() {
  return (
    <table>
      <thead>
        <tr>
          <th>Famille</th>
          <th>Situation textile</th>
          <th>Dommage possible</th>
          <th>Prévention</th>
          <th>Niveau</th>
        </tr>
      </thead>
      <tbody>
        {RISK_REGISTER.map((r) => (
          <tr key={r.family}>
            <td><b>{r.family}</b></td>
            <td>{r.textileSituation}</td>
            <td>{r.damage}</td>
            <td>{r.controls.join(" · ")}</td>
            <td><b style={{ color: riskColor(r.level) }}>{r.level}/100</b></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function PreventionHierarchy() {
  return (
    <svg className="docx-svg" viewBox="0 0 920 500">
      <rect width="920" height="500" rx="30" fill="#f8fafc" />
      <text x="265" y="48" fontSize="25" fontWeight="900" fill="#111827">
        Hiérarchie de prévention intégrée au cockpit
      </text>

      {[
        ["1. Supprimer le danger", "Supprimer la manutention inutile, retirer obstacle, éliminer situation dangereuse", 160, 95, 600, "#16a34a"],
        ["2. Réduire à la source", "Réduire poids, effort, cadence excessive, bruit, chaleur, poussière", 200, 165, 520, "#84cc16"],
        ["3. Protection collective", "Guides, supports textile, ventilation, éclairage local, séparation flux", 240, 235, 440, "#eab308"],
        ["4. Organisation", "Rotation, micro-pauses, standard work, TBT, audit mensuel", 280, 305, 360, "#f59e0b"],
        ["5. EPI", "Gants, protections auditives, chaussures, stockage et formation", 320, 375, 280, "#ef4444"],
      ].map(([title, subtitle, x, y, w, color]) => (
        <g key={title}>
          <rect x={x} y={y} width={w} height="54" rx="18" fill={color} />
          <text x={460} y={y + 23} textAnchor="middle" fontSize="15" fontWeight="900" fill="#ffffff">{title}</text>
          <text x={460} y={y + 42} textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">{subtitle}</text>
        </g>
      ))}
    </svg>
  );
}

export default function DocumentDrivenHSSEExtensionSBM() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [status, setStatus] = useState({});

  const computed = useMemo(() => {
    const allChecks = DOCUMENT_AUDIT_BLOCKS.flatMap((b) => b.checks.map((_, i) => `${b.code}-${i}`));
    const auditScore = Math.round(
      allChecks.reduce((s, key) => {
        const v = status[key] || "partial";
        return s + (v === "ok" ? 100 : v === "partial" ? 50 : 0);
      }, 0) / allChecks.length
    );

    const avgRisk = Math.round(RISK_REGISTER.reduce((s, x) => s + x.level, 0) / RISK_REGISTER.length);
    const priorityRisk = [...RISK_REGISTER].sort((a, b) => b.level - a.level)[0];

    const maturity = Math.round(auditScore * 0.55 + (100 - avgRisk) * 0.2 + 72 * 0.25);

    return { auditScore, avgRisk, priorityRisk, maturity };
  }, [status]);

  const exportJson = () => {
    downloadText(
      "sbm-document-driven-hsse-extension.json",
      JSON.stringify(
        {
          source: "HSE / HSSE / Risk uploaded documents",
          singleSource: HSSE_SINGLE_SOURCE,
          formulas: OIT_FORMULAS,
          auditBlocks: DOCUMENT_AUDIT_BLOCKS,
          riskRegister: RISK_REGISTER,
          status,
          computed,
        },
        null,
        2
      ),
      "application/json;charset=utf-8"
    );
  };

  return (
    <>
      <section className="page docx-page">
        <p className="kicker">Extension documentaire · HSE / HSSE / Risques professionnels</p>
        <h2>Module enrichi depuis les documents : audit, prévention, risques et source unique de vérité</h2>

        <p>
          Cette extension ajoute les éléments issus des documents HSE : scorecard SST et environnement,
          audit interne mensuel, familles de risques professionnels, formules OIT, conformité ISO et logique
          de prévention en amont.
        </p>

        <button type="button" className="docx-export" onClick={exportJson}>
          Export JSON extension documentaire
        </button>

        <div className="docx-kpis">
          <div className="docx-kpi hero">
            <span>Maturité prévention</span>
            <strong>{computed.maturity}%</strong>
            <small>Audit + risque + conformité documentaire</small>
          </div>
          <div className="docx-kpi">
            <span>Audit documentaire</span>
            <strong>{computed.auditScore}%</strong>
            <small>Gestion, formation, environnement, ergonomie, welfare, EPI</small>
          </div>
          <div className="docx-kpi">
            <span>Risque moyen</span>
            <strong>{computed.avgRisk}/100</strong>
            <small>Familles de risques professionnels</small>
          </div>
          <div className="docx-kpi">
            <span>Risque prioritaire</span>
            <strong>{computed.priorityRisk.family}</strong>
            <small>{computed.priorityRisk.textileSituation}</small>
          </div>
        </div>
      </section>

      <section className="page docx-page">
        <p className="kicker">Source unique de vérité HSSE</p>
        <h2>Paramètres entreprise, objectifs SST et environnement</h2>

        <table>
          <tbody>
            <tr><td><b>Entreprise</b></td><td>{HSSE_SINGLE_SOURCE.company}</td></tr>
            <tr><td><b>Secteur</b></td><td>{HSSE_SINGLE_SOURCE.sector}</td></tr>
            <tr><td><b>Effectif moyen</b></td><td>{HSSE_SINGLE_SOURCE.headcount} personnes</td></tr>
            <tr><td><b>Heures travaillées annuelles</b></td><td>{HSSE_SINGLE_SOURCE.annualHours} h</td></tr>
            <tr><td><b>Objectif TF</b></td><td>≤ {HSSE_SINGLE_SOURCE.tfObjective}</td></tr>
            <tr><td><b>Objectif TG</b></td><td>≤ {HSSE_SINGLE_SOURCE.tgObjective}</td></tr>
            <tr><td><b>Budget SST</b></td><td>{HSSE_SINGLE_SOURCE.sstBudget} TND</td></tr>
            <tr><td><b>Budget environnement</b></td><td>{HSSE_SINGLE_SOURCE.envBudget} TND</td></tr>
            <tr><td><b>ISO 45001</b></td><td>{HSSE_SINGLE_SOURCE.iso45001}</td></tr>
            <tr><td><b>ISO 14001</b></td><td>{HSSE_SINGLE_SOURCE.iso14001}</td></tr>
          </tbody>
        </table>
      </section>

      <section className="page docx-page">
        <p className="kicker">Formules OIT intégrées</p>
        <h2>Indicateurs SST à calculer automatiquement</h2>

        <div className="docx-formulas">
          {OIT_FORMULAS.map((f) => (
            <div className="docx-formula" key={f.id}>
              <h3>{f.title}</h3>
              <code>{f.formula}</code>
              <p>{f.meaning}</p>
              <b>{f.benchmark}</b>
            </div>
          ))}
        </div>
      </section>

      <section className="page docx-page">
        <p className="kicker">Audit interne mensuel approfondi</p>
        <h2>Blocs d’audit repris : gestion, formation, environnement, ergonomie, agréments, EPI</h2>

        <div className="docx-blocks">
          {DOCUMENT_AUDIT_BLOCKS.map((block) => (
            <BlockCard key={block.code} block={block} status={status} setStatus={setStatus} />
          ))}
        </div>
      </section>

      <section className="page docx-page">
        <p className="kicker">Registre des risques professionnels textile</p>
        <h2>Familles de risques, situations SBM, dommages et mesures de prévention</h2>

        <RiskTable />
      </section>

      <section className="page docx-page">
        <p className="kicker">Prévention en amont</p>
        <h2>Hiérarchie de maîtrise des risques</h2>

        <PreventionHierarchy />

        <div className="grid2">
          <div className="box">
            <h3>Pourquoi l’ajouter au projet TMS</h3>
            <ul>
              <li>Le TMS devient une partie du système global de prévention.</li>
              <li>Le cockpit relie accident, maladie, ergonomie, qualité et environnement.</li>
              <li>Les actions ne restent pas descriptives : elles deviennent auditables.</li>
            </ul>
          </div>
          <div className="box">
            <h3>Fonctions futures utiles</h3>
            <ul>
              <li>Importer un fichier Excel HSSE source unique.</li>
              <li>Mapper les risques par poste : coupe, piquage, repassage, contrôle.</li>
              <li>Calculer automatiquement TF, TG, TI et coût AT.</li>
              <li>Associer chaque retouche qualité à un risque ergonomique possible.</li>
            </ul>
          </div>
        </div>
      </section>

      <style>{`
        .docx-page {
          position: relative;
        }

        .docx-export {
          border: 1px solid #111827;
          background: #111827;
          color: #ffffff;
          border-radius: 999px;
          padding: 10px 14px;
          font-weight: 900;
          cursor: pointer;
          margin: 16px 0;
        }

        .docx-kpis {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
          margin: 18px 0;
        }

        .docx-kpi {
          border: 1px solid #d1d5db;
          border-radius: 18px;
          background: white;
          padding: 14px;
          box-shadow: 0 10px 24px rgba(15, 23, 42, .08);
          min-height: 110px;
        }

        .docx-kpi.hero {
          background: linear-gradient(135deg, #111827, #334155);
          color: white;
        }

        .docx-kpi span {
          display: block;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: .08em;
          opacity: .72;
          font-weight: 900;
        }

        .docx-kpi strong {
          display: block;
          margin: 8px 0;
          font-size: 24px;
          line-height: 1.1;
        }

        .docx-kpi small {
          font-size: 11px;
          opacity: .76;
          line-height: 1.35;
        }

        .docx-formulas {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
          margin: 18px 0;
        }

        .docx-formula {
          border: 1px solid #d1d5db;
          border-radius: 20px;
          padding: 16px;
          background: #fff;
          box-shadow: 0 10px 24px rgba(15, 23, 42, .08);
        }

        .docx-formula code {
          display: block;
          padding: 10px;
          background: #111827;
          color: #fff;
          border-radius: 12px;
          font-weight: 900;
          margin: 10px 0;
          white-space: normal;
        }

        .docx-formula p {
          color: #475569;
          font-size: 12px;
          line-height: 1.45;
        }

        .docx-formula b {
          color: #16a34a;
          font-size: 12px;
        }

        .docx-blocks {
          display: grid;
          gap: 16px;
          margin: 18px 0;
        }

        .docx-block-card {
          border: 1px solid #d1d5db;
          border-radius: 22px;
          background: #fff;
          padding: 16px;
          box-shadow: 0 12px 28px rgba(15, 23, 42, .08);
        }

        .docx-block-head {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          align-items: start;
          border-bottom: 1px solid #e5e7eb;
          padding-bottom: 12px;
          margin-bottom: 12px;
        }

        .docx-block-head span {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: .08em;
          color: #64748b;
          font-weight: 900;
        }

        .docx-block-head h3 {
          margin: 4px 0;
        }

        .docx-block-head strong {
          font-size: 34px;
        }

        .docx-checks {
          display: grid;
          gap: 10px;
        }

        .docx-check {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 14px;
          align-items: center;
          border: 1px solid #e5e7eb;
          border-radius: 16px;
          padding: 10px;
          background: #f8fafc;
        }

        .docx-check p {
          margin: 0;
          font-size: 12px;
          color: #374151;
          font-weight: 700;
          line-height: 1.35;
        }

        .docx-check div {
          display: flex;
          gap: 6px;
        }

        .docx-check button {
          border: 1px solid #cbd5e1;
          background: #fff;
          border-radius: 999px;
          padding: 7px 10px;
          font-size: 11px;
          font-weight: 900;
          cursor: pointer;
        }

        .docx-check button.active {
          background: #111827;
          color: white;
          border-color: #111827;
        }

        .docx-bar {
          display: grid;
          grid-template-columns: 180px 1fr 48px;
          align-items: center;
          gap: 10px;
          margin: 10px 0;
          font-size: 12px;
          font-weight: 800;
        }

        .docx-bar div {
          height: 12px;
          border-radius: 999px;
          background: #e5e7eb;
          overflow: hidden;
        }

        .docx-bar i {
          display: block;
          height: 100%;
          border-radius: 999px;
        }

        .docx-svg {
          width: 100%;
          display: block;
          margin: 18px 0;
          border: 1px solid #e5e7eb;
          border-radius: 24px;
          box-shadow: 0 14px 35px rgba(15, 23, 42, .08);
          background: #fff;
        }

        @media print {
          .docx-export,
          .docx-check div {
            display: none;
          }

          .docx-page {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }

        @media (max-width: 900px) {
          .docx-kpis,
          .docx-formulas,
          .docx-check {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}

