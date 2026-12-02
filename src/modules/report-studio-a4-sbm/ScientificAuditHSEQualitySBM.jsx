"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React, { useMemo, useState } from "react";

const AUDIT_ITEMS = [
  {
    id: "hse_zone",
    domain: "HSE",
    title: "Zone de travail dégagée",
    standard: "5S · Sécurité circulation",
    weight: 8,
    instruction: "Maintenir les passages dégagés, supprimer les obstacles et garantir l'accès aux issues.",
  },
  {
    id: "hse_epi",
    domain: "HSE",
    title: "EPI adaptés disponibles",
    standard: "HSE · Prévention",
    weight: 8,
    instruction: "Vérifier chaussures, gants adaptés, protection contre chaleur/bruit selon poste.",
  },
  {
    id: "hse_eclairage",
    domain: "Ambiance",
    title: "Éclairage suffisant",
    standard: "Ambiance physique · précision textile",
    weight: 7,
    instruction: "Renforcer l'éclairage local pour contrôle qualité, couture précise et coupe.",
  },
  {
    id: "hse_bruit",
    domain: "Ambiance",
    title: "Bruit maîtrisé",
    standard: "HSE · Ambiance sonore",
    weight: 6,
    instruction: "Mesurer le niveau sonore, réduire sources de bruit, organiser protections si nécessaire.",
  },
  {
    id: "ergo_posture",
    domain: "Ergonomie",
    title: "Posture neutre favorisée",
    standard: "ISO 11226 · RULA/REBA",
    weight: 10,
    instruction: "Adapter hauteur table, distance de prise, siège, pédale et zone de travail.",
  },
  {
    id: "ergo_repetition",
    domain: "Ergonomie",
    title: "Répétitivité contrôlée",
    standard: "OCRA · prévention TMS",
    weight: 9,
    instruction: "Introduire micro-pauses, rotation de tâches et alternance gestes fins/lourds.",
  },
  {
    id: "ergo_force",
    domain: "Ergonomie",
    title: "Effort de préhension réduit",
    standard: "INRS · biomécanique",
    weight: 8,
    instruction: "Réduire force manuelle, utiliser supports tissu, guides, outils à prise neutre.",
  },
  {
    id: "quality_control",
    domain: "Qualité",
    title: "Contrôle qualité structuré",
    standard: "QRQC · contrôle final",
    weight: 8,
    instruction: "Tracer défauts, retouches, causes et poste d'origine pour analyse Pareto.",
  },
  {
    id: "quality_nc",
    domain: "Qualité",
    title: "Non-conformités enregistrées",
    standard: "CAPA · amélioration continue",
    weight: 7,
    instruction: "Créer une fiche NC avec cause, action corrective, responsable et délai.",
  },
  {
    id: "instruction_work",
    domain: "Instruction",
    title: "Instruction de poste claire",
    standard: "Standard work · travail prescrit",
    weight: 7,
    instruction: "Afficher étapes, points critiques, risques TMS et gestes recommandés.",
  },
  {
    id: "instruction_real",
    domain: "Instruction",
    title: "Écarts prescrit/réel intégrés",
    standard: "Analyse activité réelle",
    weight: 9,
    instruction: "Ajouter les micro-ajustements et sous-tâches cachées dans la fiche opération.",
  },
  {
    id: "training",
    domain: "Formation",
    title: "Formation prévention TMS",
    standard: "Sensibilisation · ergonomie",
    weight: 7,
    instruction: "Former aux postures neutres, signaux précoces, pauses et remontée d'alerte.",
  },
];

const DEFAULT_STATUS = Object.fromEntries(
  AUDIT_ITEMS.map((item) => [item.id, item.id.includes("posture") || item.id.includes("repetition") ? "partial" : "ok"])
);

function statusScore(status) {
  if (status === "ok") return 100;
  if (status === "partial") return 55;
  return 0;
}

function statusLabel(status) {
  if (status === "ok") return "Conforme";
  if (status === "partial") return "Partiel";
  return "Non conforme";
}

function statusColor(status) {
  if (status === "ok") return "#16a34a";
  if (status === "partial") return "#f59e0b";
  return "#ef4444";
}

function domainIcon(domain) {
  const map = {
    HSE: "🛡️",
    Ambiance: "🌡️",
    Ergonomie: "🦴",
    Qualité: "✅",
    Instruction: "📋",
    Formation: "🎓",
  };
  return map[domain] || "•";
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

function ScoreDonut({ value, label }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  const color = v >= 75 ? "#16a34a" : v >= 50 ? "#f59e0b" : "#ef4444";
  const dash = `${v} ${100 - v}`;

  return (
    <div className="ahq-donut">
      <svg viewBox="0 0 42 42">
        <circle cx="21" cy="21" r="15.9" fill="transparent" stroke="#e5e7eb" strokeWidth="4" />
        <circle
          cx="21"
          cy="21"
          r="15.9"
          fill="transparent"
          stroke={color}
          strokeWidth="4"
          strokeDasharray={dash}
          strokeDashoffset="25"
          strokeLinecap="round"
        />
        <text x="21" y="23" textAnchor="middle" fontSize="8" fontWeight="900" fill="#111827">{v}%</text>
      </svg>
      <b>{label}</b>
    </div>
  );
}

function HseRiskMatrix({ score }) {
  const nonCompliance = Math.max(1, Math.min(5, Math.ceil((100 - score) / 20)));
  const exposure = Math.max(1, Math.min(5, Math.ceil((110 - score) / 22)));

  return (
    <div className="ahq-matrix-wrap">
      <div className="ahq-matrix">
        {[5, 4, 3, 2, 1].map((g) =>
          [1, 2, 3, 4, 5].map((f) => {
            const val = g * f;
            const active = g === nonCompliance && f === exposure;
            const color = val >= 18 ? "#ef4444" : val >= 10 ? "#f59e0b" : "#84cc16";
            return (
              <div key={`${g}-${f}`} className={active ? "ahq-cell active" : "ahq-cell"} style={{ background: color }}>
                {active ? "●" : ""}
              </div>
            );
          })
        )}
      </div>
      <p>
        <b>Matrice HSE :</b> non-conformité {nonCompliance}/5 · exposition {exposure}/5
      </p>
    </div>
  );
}

function AuditRow({ item, value, onChange }) {
  return (
    <div className="ahq-audit-row">
      <div className="ahq-audit-main">
        <span className="ahq-domain">{domainIcon(item.domain)} {item.domain}</span>
        <b>{item.title}</b>
        <small>{item.standard}</small>
        <p>{item.instruction}</p>
      </div>

      <div className="ahq-status-group">
        {["ok", "partial", "ko"].map((status) => (
          <button
            key={status}
            type="button"
            className={value === status ? "active" : ""}
            style={value === status ? { background: statusColor(status), borderColor: statusColor(status) } : undefined}
            onClick={() => onChange(item.id, status)}
          >
            {statusLabel(status)}
          </button>
        ))}
      </div>
    </div>
  );
}

function ActionPlan({ items, status }) {
  const rows = items
    .filter((item) => status[item.id] !== "ok")
    .sort((a, b) => b.weight - a.weight)
    .map((item) => {
      const level = status[item.id] === "ko" ? "Critique" : "Prioritaire";
      const delay = status[item.id] === "ko" ? "0-15 jours" : "30-60 jours";
      return {
        domain: item.domain,
        level,
        action: item.instruction,
        owner: item.domain === "Qualité" ? "Responsable qualité" : item.domain === "HSE" ? "Responsable HSE" : "Ergonome / production",
        delay,
      };
    });

  return (
    <table>
      <thead>
        <tr>
          <th>Domaine</th>
          <th>Niveau</th>
          <th>Action CAPA proposée</th>
          <th>Responsable</th>
          <th>Délai</th>
        </tr>
      </thead>
      <tbody>
        {rows.length ? rows.map((row, index) => (
          <tr key={`${row.domain}-${index}`}>
            <td><b>{row.domain}</b></td>
            <td>{row.level}</td>
            <td>{row.action}</td>
            <td>{row.owner}</td>
            <td>{row.delay}</td>
          </tr>
        )) : (
          <tr>
            <td colSpan="5"><b>Audit conforme :</b> maintenir le suivi mensuel et la traçabilité.</td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

function InstructionModule({ selectedPoste }) {
  const instructions = {
    coupe: [
      "Préparer la surface de coupe et vérifier absence d'obstacle.",
      "Positionner le tissu avec aide/support pour limiter traction et flexion du tronc.",
      "Maintenir poignets neutres pendant la coupe.",
      "Contrôler dimensions sans répétition excessive des flexions.",
      "Signaler tissu lourd, glissant ou défaut matière.",
    ],
    repassage: [
      "Régler hauteur table pour éviter élévation épaule.",
      "Alterner bras et réduire pression excessive.",
      "Contrôler température, vapeur et chaleur ambiante.",
      "Prévoir micro-pauses pour épaules et lombaires.",
      "Éloigner câbles et obstacles de circulation.",
    ],
    assemblage: [
      "Régler chaise, pédale et distance machine.",
      "Maintenir nuque en position neutre autant que possible.",
      "Utiliser éclairage local pour limiter fatigue visuelle.",
      "Limiter déviation du poignet pendant guidage tissu.",
      "Tracer défauts couture et retouches associées.",
    ],
  };

  return (
    <div className="ahq-instructions">
      {(instructions[selectedPoste] || instructions.coupe).map((text, index) => (
        <div key={text} className="ahq-instruction">
          <span>{index + 1}</span>
          <p>{text}</p>
        </div>
      ))}
    </div>
  );
}

function QualityControlModule() {
  const defects = [
    ["Dimension non conforme", "Mesure / coupe", "Recontrôle gabarit + fiche opération"],
    ["Couture irrégulière", "Fatigue visuelle / guidage", "Éclairage local + réglage poste"],
    ["Retouche ourlet", "Micro-ajustement non prescrit", "Ajouter sous-tâche dans standard work"],
    ["Marque ou pli", "Manutention / repassage", "Support textile + contrôle chaleur"],
  ];

  return (
    <table>
      <thead>
        <tr>
          <th>Non-conformité</th>
          <th>Cause probable</th>
          <th>Instruction qualité</th>
        </tr>
      </thead>
      <tbody>
        {defects.map(([a, b, c]) => (
          <tr key={a}>
            <td><b>{a}</b></td>
            <td>{b}</td>
            <td>{c}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function ScientificAuditHSEQualitySBM() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [status, setStatus] = useState(DEFAULT_STATUS);
  const [poste, setPoste] = useState("coupe");
  const [filter, setFilter] = useState("Tous");

  const setItemStatus = (id, next) => {
    setStatus((prev) => ({ ...prev, [id]: next }));
  };

  const stats = useMemo(() => {
    const weightedMax = AUDIT_ITEMS.reduce((sum, item) => sum + item.weight * 100, 0);
    const weightedScore = AUDIT_ITEMS.reduce((sum, item) => sum + item.weight * statusScore(status[item.id]), 0);
    const global = weightedMax ? Math.round((weightedScore / weightedMax) * 100) : 0;

    const domains = {};
    for (const item of AUDIT_ITEMS) {
      if (!domains[item.domain]) domains[item.domain] = { score: 0, max: 0, count: 0 };
      domains[item.domain].score += item.weight * statusScore(status[item.id]);
      domains[item.domain].max += item.weight * 100;
      domains[item.domain].count += 1;
    }

    const domainScores = Object.fromEntries(
      Object.entries(domains).map(([domain, val]) => [domain, val.max ? Math.round((val.score / val.max) * 100) : 0])
    );

    const ok = AUDIT_ITEMS.filter((item) => status[item.id] === "ok").length;
    const partial = AUDIT_ITEMS.filter((item) => status[item.id] === "partial").length;
    const ko = AUDIT_ITEMS.filter((item) => status[item.id] === "ko").length;

    return { global, domainScores, ok, partial, ko };
  }, [status]);

  const visibleItems = AUDIT_ITEMS.filter((item) => filter === "Tous" || item.domain === filter);

  const exportPayload = {
    module: "ScientificAuditHSEQualitySBM",
    company: "SBM Tunisie",
    generatedAt: new Date().toISOString(),
    globalScore: stats.global,
    domainScores: stats.domainScores,
    status,
    auditItems: AUDIT_ITEMS,
  };

  const exportJson = () => {
    downloadText("sbm-audit-hse-quality.json", JSON.stringify(exportPayload, null, 2), "application/json;charset=utf-8");
  };

  const exportCsv = () => {
    const rows = [
      ["Domaine", "Exigence", "Standard", "Statut", "Poids", "Instruction"],
      ...AUDIT_ITEMS.map((item) => [
        item.domain,
        item.title,
        item.standard,
        statusLabel(status[item.id]),
        item.weight,
        item.instruction,
      ]),
    ];

    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";"))
      .join("\n");

    downloadText("sbm-audit-hse-quality.csv", csv, "text/csv;charset=utf-8");
  };

  const copySummary = async () => {
    const text = [
      "Audit HSE / Qualité / Ergonomie - SBM Tunisie",
      `Score global: ${stats.global}%`,
      `Conformes: ${stats.ok} | Partiels: ${stats.partial} | Non conformes: ${stats.ko}`,
      ...Object.entries(stats.domainScores).map(([domain, score]) => `${domain}: ${score}%`),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      alert("Synthèse audit copiée.");
    } catch {
      alert(text);
    }
  };

  return (
    <>
      <section className="page ahq-page">
        <p className="kicker">Audit Control Intelligence · HSE · Qualité · Instructions</p>
        <h2>Audit intégré sans doublage : HSE, ergonomie, qualité, instructions et CAPA</h2>

        <p>
          Ce module centralise les contrôles sans répéter les données des sections précédentes. Il utilise un registre
          unique d'exigences et calcule automatiquement conformité, risques, instructions et actions CAPA.
        </p>

        <div className="ahq-toolbar">
          <button type="button" onClick={exportJson}>Export JSON audit</button>
          <button type="button" onClick={exportCsv}>Export CSV audit</button>
          <button type="button" onClick={copySummary}>Copier synthèse</button>
        </div>

        <div className="ahq-kpi-grid">
          <div className="ahq-hero">
            <span>Score conformité global</span>
            <strong>{stats.global}%</strong>
            <small>
              {stats.global >= 80 ? "Système maîtrisé" : stats.global >= 60 ? "Actions prioritaires nécessaires" : "Plan correctif urgent"}
            </small>
          </div>

          <div className="ahq-mini-kpis">
            <div><b>{stats.ok}</b><span>Conformes</span></div>
            <div><b>{stats.partial}</b><span>Partiels</span></div>
            <div><b>{stats.ko}</b><span>Non conformes</span></div>
          </div>

          <HseRiskMatrix score={stats.global} />
        </div>

        <div className="ahq-domain-grid">
          {Object.entries(stats.domainScores).map(([domain, score]) => (
            <ScoreDonut key={domain} value={score} label={`${domainIcon(domain)} ${domain}`} />
          ))}
        </div>
      </section>

      <section className="page ahq-page">
        <p className="kicker">Registre d'audit actif</p>
        <h2>Contrôle HSE / Ergonomie / Qualité / Instructions</h2>

        <div className="ahq-filters">
          {["Tous", "HSE", "Ambiance", "Ergonomie", "Qualité", "Instruction", "Formation"].map((x) => (
            <button key={x} type="button" onClick={() => setFilter(x)} className={filter === x ? "active" : ""}>
              {x}
            </button>
          ))}
        </div>

        <div className="ahq-audit-list">
          {visibleItems.map((item) => (
            <AuditRow key={item.id} item={item} value={status[item.id]} onChange={setItemStatus} />
          ))}
        </div>
      </section>

      <section className="page ahq-page">
        <p className="kicker">Instructions opératoires</p>
        <h2>Instructions de poste contextualisées : coupe, repassage, assemblage</h2>

        <div className="ahq-filters">
          {[
            ["coupe", "Coupe textile"],
            ["repassage", "Repassage"],
            ["assemblage", "Assemblage"],
          ].map(([id, label]) => (
            <button key={id} type="button" onClick={() => setPoste(id)} className={poste === id ? "active" : ""}>
              {label}
            </button>
          ))}
        </div>

        <InstructionModule selectedPoste={poste} />

        <div className="grid2">
          <div className="box">
            <h3>Règles de sécurité terrain</h3>
            <ul>
              <li>Ne pas bloquer les zones de circulation.</li>
              <li>Déclarer immédiatement obstacle, câble, chaleur excessive ou bruit élevé.</li>
              <li>Adapter les EPI au poste et à la matière manipulée.</li>
              <li>Ne pas compenser un défaut d'outil par une posture extrême.</li>
            </ul>
          </div>
          <div className="box">
            <h3>Règles ergonomiques clés</h3>
            <ul>
              <li>Maintenir poignets neutres autant que possible.</li>
              <li>Limiter flexion tronc et élévation prolongée des épaules.</li>
              <li>Organiser les pièces lourdes près du corps.</li>
              <li>Déclencher micro-pause si douleur, fatigue ou perte de précision.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="page ahq-page">
        <p className="kicker">Module qualité et non-conformités</p>
        <h2>Contrôle qualité relié aux causes ergonomiques</h2>

        <QualityControlModule />

        <div className="grid2">
          <div className="box">
            <h3>Principe QRQC ergonomique</h3>
            <ul>
              <li>Chaque défaut doit être relié à un poste, une tâche et une condition de travail.</li>
              <li>La retouche est un signal qualité mais aussi un signal de charge corporelle.</li>
              <li>Le défaut répété impose une analyse 5M : matière, méthode, machine, main-d'œuvre, milieu.</li>
            </ul>
          </div>
          <div className="box">
            <h3>Données à tracer</h3>
            <ul>
              <li>Type de défaut, fréquence, poste d'origine.</li>
              <li>Temps de retouche et opérateur concerné.</li>
              <li>Contrainte ergonomique associée : posture, force, répétition, ambiance.</li>
              <li>Action corrective et vérification d'efficacité.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="page ahq-page">
        <p className="kicker">CAPA · Corrective and Preventive Actions</p>
        <h2>Plan d'action audit généré automatiquement</h2>

        <ActionPlan items={AUDIT_ITEMS} status={status} />
      </section>

      <style>{`
        .ahq-page {
          position: relative;
        }

        .ahq-toolbar,
        .ahq-filters {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin: 16px 0;
        }

        .ahq-toolbar button,
        .ahq-filters button {
          border: 1px solid #111827;
          background: #fff;
          color: #111827;
          border-radius: 999px;
          padding: 9px 14px;
          font-weight: 900;
          cursor: pointer;
        }

        .ahq-toolbar button {
          background: #111827;
          color: #fff;
        }

        .ahq-filters button.active {
          background: #111827;
          color: #fff;
        }

        .ahq-kpi-grid {
          display: grid;
          grid-template-columns: 1fr 1fr 1.1fr;
          gap: 16px;
          margin: 18px 0;
        }

        .ahq-hero {
          border-radius: 24px;
          padding: 20px;
          background: linear-gradient(135deg, #111827, #334155);
          color: #fff;
          box-shadow: 0 18px 40px rgba(15, 23, 42, .18);
        }

        .ahq-hero span,
        .ahq-hero small {
          display: block;
          opacity: .78;
          font-size: 12px;
          font-weight: 800;
        }

        .ahq-hero strong {
          display: block;
          font-size: 54px;
          line-height: 1;
          margin: 12px 0;
        }

        .ahq-mini-kpis {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
        }

        .ahq-mini-kpis div {
          border: 1px solid #d1d5db;
          border-radius: 20px;
          padding: 16px;
          background: #fff;
          display: grid;
          place-items: center;
          text-align: center;
          box-shadow: 0 12px 28px rgba(15, 23, 42, .08);
        }

        .ahq-mini-kpis b {
          font-size: 30px;
          color: #111827;
        }

        .ahq-mini-kpis span {
          color: #64748b;
          font-size: 12px;
          font-weight: 900;
        }

        .ahq-domain-grid {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 12px;
          margin: 18px 0;
        }

        .ahq-donut {
          border: 1px solid #d1d5db;
          border-radius: 20px;
          padding: 12px;
          background: #fff;
          text-align: center;
          box-shadow: 0 10px 24px rgba(15, 23, 42, .08);
        }

        .ahq-donut svg {
          width: 84px;
          height: 84px;
          display: block;
          margin: auto;
        }

        .ahq-donut b {
          display: block;
          font-size: 12px;
          color: #111827;
        }

        .ahq-matrix-wrap {
          border: 1px solid #d1d5db;
          border-radius: 22px;
          background: #fff;
          padding: 14px;
          box-shadow: 0 12px 28px rgba(15, 23, 42, .08);
        }

        .ahq-matrix {
          display: grid;
          grid-template-columns: repeat(5, 32px);
          grid-auto-rows: 32px;
          gap: 5px;
          justify-content: center;
        }

        .ahq-cell {
          border-radius: 9px;
          opacity: .55;
          display: grid;
          place-items: center;
          color: #fff;
          font-weight: 900;
        }

        .ahq-cell.active {
          opacity: 1;
          outline: 4px solid #111827;
        }

        .ahq-matrix-wrap p {
          text-align: center;
          font-size: 12px;
          color: #475569;
          margin: 10px 0 0;
        }

        .ahq-audit-list {
          display: grid;
          gap: 12px;
        }

        .ahq-audit-row {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 16px;
          align-items: center;
          border: 1px solid #d1d5db;
          border-radius: 22px;
          background: #fff;
          padding: 14px;
          box-shadow: 0 10px 24px rgba(15, 23, 42, .07);
        }

        .ahq-audit-main {
          display: grid;
          gap: 4px;
        }

        .ahq-domain {
          display: inline-flex;
          width: fit-content;
          border-radius: 999px;
          background: #f8fafc;
          border: 1px solid #e5e7eb;
          padding: 5px 9px;
          font-size: 11px;
          font-weight: 900;
          color: #475569;
        }

        .ahq-audit-main b {
          color: #111827;
          font-size: 15px;
        }

        .ahq-audit-main small {
          color: #64748b;
          font-weight: 800;
        }

        .ahq-audit-main p {
          margin: 3px 0 0;
          color: #475569;
          font-size: 12px;
          line-height: 1.45;
        }

        .ahq-status-group {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          min-width: 285px;
        }

        .ahq-status-group button {
          border: 1px solid #d1d5db;
          background: #fff;
          border-radius: 999px;
          padding: 8px 10px;
          font-size: 11px;
          font-weight: 900;
          cursor: pointer;
        }

        .ahq-status-group button.active {
          color: #fff;
        }

        .ahq-instructions {
          display: grid;
          gap: 12px;
          margin: 18px 0;
        }

        .ahq-instruction {
          display: grid;
          grid-template-columns: 42px 1fr;
          gap: 12px;
          align-items: center;
          border: 1px solid #d1d5db;
          border-radius: 18px;
          background: #fff;
          padding: 12px;
          box-shadow: 0 10px 24px rgba(15, 23, 42, .07);
        }

        .ahq-instruction span {
          display: grid;
          place-items: center;
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: #111827;
          color: #fff;
          font-weight: 900;
        }

        .ahq-instruction p {
          margin: 0;
          color: #374151;
          font-weight: 700;
          line-height: 1.45;
        }

        @media print {
          .ahq-toolbar,
          .ahq-filters,
          .ahq-status-group {
            display: none;
          }

          .ahq-page {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }

        @media (max-width: 900px) {
          .ahq-kpi-grid,
          .ahq-domain-grid,
          .ahq-audit-row {
            grid-template-columns: 1fr;
          }

          .ahq-status-group {
            min-width: 0;
          }
        }
      `}</style>
    </>
  );
}

