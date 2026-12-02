"use client";

import React, { useMemo, useState } from "react";

const V7_MARKER = "V7_VISIBLE_DEEP_MODULE";

const C = {
  ink: "#07111F",
  soft: "#F6F8FB",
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
  violet: "#7C3AED"
};

const INITIAL_ROWS = [
  {
    process: "Coupe textile",
    defect: "Erreur dimensionnelle",
    input: "Fiche dimensions client + tissu",
    output: "Pièce coupée conforme",
    qty: 12,
    severity: 5,
    occurrence: 7,
    detection: 8,
    cause: "Méthode",
    gate: "Final / Client",
    control: "Gabarit dimensionnel + double validation avant piquage",
    owner: "Qualité + Coupe",
    proof: "RPN élevé, détection tardive, contribution majeure au Pareto."
  },
  {
    process: "Piquage / couture",
    defect: "Bord / couture irrégulière",
    input: "Pièce coupée + standard couture",
    output: "Assemblage conforme",
    qty: 9,
    severity: 4,
    occurrence: 6,
    detection: 5,
    cause: "Machine / Main-d’œuvre",
    gate: "Final",
    control: "Réglage machine + auto-contrôle en cours de ligne",
    owner: "Production",
    proof: "Récurrence en fin de flux, contrôle in-process insuffisant."
  },
  {
    process: "Finition",
    defect: "Accessoire manquant",
    input: "Produit assemblé + accessoires",
    output: "Produit fini complet",
    qty: 7,
    severity: 4,
    occurrence: 5,
    detection: 7,
    cause: "Méthode",
    gate: "Final",
    control: "Kitting par commande + checklist sortie finition",
    owner: "Méthodes",
    proof: "Oublis liés à la préparation et à la vérification finale."
  },
  {
    process: "Repassage",
    defect: "Présentation non conforme",
    input: "Produit assemblé",
    output: "Présentation finale conforme",
    qty: 6,
    severity: 3,
    occurrence: 5,
    detection: 4,
    cause: "Milieu",
    gate: "In-process / Final",
    control: "Photo-standard + éclairage local + feedback opérateur",
    owner: "HSE + Qualité",
    proof: "Critères visuels instables, fatigue et ambiance thermique."
  }
];

function sum(rows, fn) {
  return rows.reduce((acc, row) => acc + fn(row), 0);
}

function colorRisk(value) {
  if (value >= 180) return C.red;
  if (value >= 100) return C.orange;
  if (value >= 60) return C.amber;
  return C.green;
}

function percent(value) {
  return `${Number(value || 0).toFixed(1)}%`;
}

function compute(rows) {
  const scored = rows.map((row) => {
    const rpn =
      Number(row.severity || 0) *
      Number(row.occurrence || 0) *
      Number(row.detection || 0);

    const lateFactor = String(row.gate).toLowerCase().includes("client")
      ? 1.5
      : String(row.gate).toLowerCase().includes("final")
        ? 1.2
        : 1;

    const weighted = Number(row.qty || 0) * Number(row.severity || 0) * lateFactor;
    const actionability = Math.round(
      Math.min(100, rpn / 3) * 0.45 +
      Math.min(100, weighted * 3) * 0.35 +
      (String(row.control || "").length > 12 ? 20 : 5)
    );

    return { ...row, rpn, weighted, actionability };
  });

  const totalWeighted = sum(scored, (row) => row.weighted) || 1;

  let cumulative = 0;
  const pareto = [...scored]
    .sort((a, b) => b.weighted - a.weighted)
    .map((row) => {
      const contribution = (row.weighted / totalWeighted) * 100;
      cumulative += contribution;
      return { ...row, contribution, cumulative };
    });

  const byCause = ["Méthode", "Matière", "Machine", "Milieu", "Main-d’œuvre"].map((cause) => {
    const filtered = scored.filter((row) => String(row.cause).includes(cause));
    return {
      cause,
      criticality: sum(filtered, (row) => row.weighted),
      qty: sum(filtered, (row) => Number(row.qty || 0))
    };
  }).sort((a, b) => b.criticality - a.criticality);

  const critical = [...scored].sort((a, b) => b.rpn - a.rpn)[0];
  const lateWeight = sum(scored.filter((row) => String(row.gate).toLowerCase().includes("client")), (row) => row.weighted);
  const lateRisk = (lateWeight / totalWeighted) * 100;
  const actionabilityAvg = Math.round(sum(scored, (row) => row.actionability) / Math.max(1, scored.length));

  return { scored, pareto, byCause, critical, lateRisk, actionabilityAvg };
}

export default function QualityDeepIndustrialAnalyticsAddon() {
  const [rows, setRows] = useState(INITIAL_ROWS);
  const [tab, setTab] = useState("report");

  const data = useMemo(() => compute(rows), [rows]);

  function update(index, key, value) {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [key]: value } : row))
    );
  }

  function addRow() {
    setRows((prev) => [
      ...prev,
      {
        process: "Nouveau poste",
        defect: "Nouveau défaut",
        input: "Input à définir",
        output: "Output à définir",
        qty: 1,
        severity: 3,
        occurrence: 3,
        detection: 3,
        cause: "Méthode",
        gate: "In-process",
        control: "Action corrective à définir",
        owner: "Qualité",
        proof: "Preuve terrain à compléter."
      }
    ]);
  }

  function removeRow(index) {
    setRows((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <section className="v7DeepQa" data-marker={V7_MARKER}>
      <style>{`
        .v7DeepQa {
          max-width: 1740px;
          margin: 28px auto 52px;
          padding: 0 18px 42px;
          color: ${C.ink};
          font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif;
        }

        .v7Hero {
          position: relative;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,.26);
          border-radius: 38px;
          background:
            linear-gradient(135deg, rgba(255,255,255,.98), rgba(248,250,252,.95)),
            radial-gradient(circle at 96% 0%, rgba(6,182,212,.16), transparent 34%),
            radial-gradient(circle at 0% 0%, rgba(183,227,0,.20), transparent 32%);
          box-shadow: 0 36px 120px rgba(0,0,0,.30);
          padding: 28px;
          margin-bottom: 18px;
        }

        .v7Hero:before {
          content: "";
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(15,23,42,.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(15,23,42,.04) 1px, transparent 1px);
          background-size: 34px 34px;
          pointer-events: none;
        }

        .v7Hero > * {
          position: relative;
          z-index: 1;
        }

        .v7Badge {
          display: inline-flex;
          border-radius: 999px;
          padding: 8px 12px;
          background: rgba(183,227,0,.18);
          color: ${C.limeDark};
          border: 1px solid rgba(183,227,0,.38);
          font-size: 11px;
          font-weight: 950;
          letter-spacing: 1.1px;
          text-transform: uppercase;
        }

        .v7Title {
          margin: 14px 0 8px;
          font-size: clamp(30px, 4vw, 64px);
          line-height: .93;
          letter-spacing: -3.2px;
        }

        .v7Text {
          max-width: 1120px;
          color: ${C.muted};
          line-height: 1.65;
          font-size: 14px;
        }

        .v7Tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 16px;
        }

        .v7Btn {
          border: 1px solid ${C.line};
          border-radius: 14px;
          padding: 9px 12px;
          background: white;
          color: ${C.ink};
          font-weight: 900;
          cursor: pointer;
        }

        .v7BtnActive,
        .v7Primary {
          background: ${C.lime};
          border-color: ${C.limeDark};
        }

        .v7Grid4 {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
          margin-bottom: 18px;
        }

        .v7Grid2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
          margin-bottom: 18px;
        }

        .v7Metric,
        .v7Card {
          border: 1px solid ${C.line};
          border-radius: 28px;
          background: white;
          padding: 16px;
          box-shadow: 0 20px 70px rgba(15,23,42,.10);
        }

        .v7Metric span {
          display: block;
          color: ${C.muted};
          font-size: 10px;
          font-weight: 950;
          text-transform: uppercase;
          letter-spacing: .08em;
          margin-bottom: 8px;
        }

        .v7Metric strong {
          display: block;
          font-size: 25px;
          line-height: 1;
        }

        .v7Metric p {
          margin: 8px 0 0;
          color: ${C.muted};
          font-size: 12px;
          line-height: 1.45;
        }

        .v7Card h3 {
          margin: 0 0 6px;
          font-size: 22px;
          letter-spacing: -.8px;
        }

        .v7Muted {
          color: ${C.muted};
          font-size: 13px;
          line-height: 1.55;
        }

        .v7Chart {
          border: 1px solid ${C.line};
          border-radius: 24px;
          background: white;
          padding: 12px;
          overflow: hidden;
          min-height: 430px;
        }

        .v7Insight {
          border-left: 6px solid ${C.lime};
          border-radius: 0 22px 22px 0;
          background: ${C.soft};
          padding: 14px;
          line-height: 1.55;
          color: ${C.ink};
        }

        .v7Table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
        }

        .v7Table th {
          text-align: left;
          background: ${C.ink};
          color: white;
          padding: 10px 8px;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: .08em;
        }

        .v7Table td {
          padding: 8px;
          border-bottom: 1px solid ${C.line};
          color: ${C.muted};
          vertical-align: top;
        }

        .v7Table td:first-child {
          color: ${C.ink};
          font-weight: 900;
        }

        .v7Input {
          width: 100%;
          border: 1px solid ${C.line};
          border-radius: 10px;
          padding: 7px 8px;
          background: ${C.soft};
          color: ${C.ink};
        }

        @media (max-width: 1200px) {
          .v7Grid2,
          .v7Grid4 {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="v7Hero">
        <div className="v7Badge">V7 visible · added below existing report · no deletion</div>
        <h2 className="v7Title">Analyse industrielle corrective avancée</h2>
        <p className="v7Text">
          Ce bloc doit être visible en bas de ton rapport. Il ajoute une couche plus industrielle :
          Pareto pondéré, SIPOC, Ishikawa 5M, QRQC, matrice détection/criticité, plan de contrôle et rapport correctif.
        </p>

        <div className="v7Tabs">
          {[
            ["report", "Rapport correctif"],
            ["pareto", "Pareto"],
            ["sipoc", "SIPOC"],
            ["ishikawa", "Ishikawa 5M"],
            ["matrix", "Matrice"],
            ["data", "Données"]
          ].map(([id, label]) => (
            <button key={id} className={`v7Btn ${tab === id ? "v7BtnActive" : ""}`} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
          <button className="v7Btn v7Primary" onClick={addRow}>Ajouter donnée</button>
        </div>
      </div>

      <div className="v7Grid4">
        <Metric label="Défaut prioritaire" value={data.critical?.defect || "-"} color={colorRisk(data.critical?.rpn || 0)} note={`${data.critical?.process || ""} · RPN ${data.critical?.rpn || 0}`} />
        <Metric label="Late risk" value={percent(data.lateRisk)} color={data.lateRisk > 35 ? C.red : C.green} note="Poids des défauts détectés trop tard." />
        <Metric label="Actionability" value={`${data.actionabilityAvg}/100`} color={data.actionabilityAvg >= 70 ? C.green : C.orange} note="Preuve + action + contrôle." />
        <Metric label="Vital few" value={data.pareto.filter((r) => r.cumulative <= 80).length} color={C.violet} note="Défauts dans la zone 80/20." />
      </div>

      {tab === "report" && (
        <div className="v7Grid2">
          <div className="v7Card">
            <h3>Rapport correctif actionnable</h3>
            <div className="v7Insight">
              <strong>Problème prioritaire :</strong> {data.critical?.defect} sur {data.critical?.process}.
              <br />
              <strong>Preuve :</strong> RPN {data.critical?.rpn}, gate {data.critical?.gate}, cause {data.critical?.cause}.
              <br />
              <strong>Action corrective :</strong> {data.critical?.control}.
              <br />
              <strong>Owner :</strong> {data.critical?.owner}.
            </div>
          </div>

          <div className="v7Card">
            <h3>QRQC structuré</h3>
            <table className="v7Table">
              <thead>
                <tr>
                  <th>Rang</th>
                  <th>Problème</th>
                  <th>Preuve</th>
                  <th>Cause</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {data.pareto.slice(0, 4).map((row, index) => (
                  <tr key={`${row.defect}-${index}`}>
                    <td>{index + 1}</td>
                    <td>{row.defect}</td>
                    <td>{row.proof}</td>
                    <td>{row.cause}</td>
                    <td>{row.control}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "pareto" && (
        <div className="v7Grid2">
          <Panel title="Pareto pondéré 80/20" text="Poids = quantité × sévérité × pénalité détection tardive.">
            <ParetoSvg rows={data.pareto} />
          </Panel>
          <Panel title="Plan de contrôle associé" text="Chaque défaut prioritaire doit avoir un contrôle, un owner et une preuve.">
            <ControlPlanSvg rows={data.pareto} />
          </Panel>
        </div>
      )}

      {tab === "sipoc" && (
        <div className="v7Grid2">
          <Panel title="SIPOC du défaut prioritaire" text="Relie input, process, output et client pour comprendre où le défaut se crée.">
            <SipocSvg row={data.critical} />
          </Panel>
          <div className="v7Card">
            <h3>Lecture SIPOC</h3>
            <p className="v7Muted">
              Le défaut prioritaire vient de <b>{data.critical?.process}</b>. L’input critique est
              <b> {data.critical?.input}</b>. L’output attendu est <b>{data.critical?.output}</b>.
              Le contrôle doit être : <b>{data.critical?.control}</b>.
            </p>
          </div>
        </div>
      )}

      {tab === "ishikawa" && (
        <div className="v7Grid2">
          <Panel title="Ishikawa 5M analytique" text="Causes pondérées par poids qualité, pas par décoration.">
            <IshikawaSvg rows={data.pareto} />
          </Panel>
          <Panel title="Causes pondérées" text="Rang des causes selon la criticité cumulée.">
            <CauseBars rows={data.pareto} />
          </Panel>
        </div>
      )}

      {tab === "matrix" && (
        <div className="v7Grid2">
          <Panel title="Matrice détection / criticité" text="Les défauts en haut à droite sont les plus dangereux.">
            <MatrixSvg rows={data.scored} />
          </Panel>
          <div className="v7Card">
            <h3>Interprétation</h3>
            <p className="v7Muted">
              Les défauts détectés en final ou client doivent être déplacés vers l’in-process.
              L’objectif n’est pas seulement de compter les défauts, mais de réduire la détection tardive
              et de vérifier l’efficacité des CAPA.
            </p>
          </div>
        </div>
      )}

      {tab === "data" && (
        <div className="v7Card">
          <h3>Données analytiques éditables</h3>
          <p className="v7Muted">Modifie les lignes : tout le module V7 se recalcule.</p>
          <div style={{ overflowX: "auto" }}>
            <table className="v7Table">
              <thead>
                <tr>
                  <th>Process</th>
                  <th>Défaut</th>
                  <th>Qty</th>
                  <th>S</th>
                  <th>O</th>
                  <th>D</th>
                  <th>RPN</th>
                  <th>Cause</th>
                  <th>Gate</th>
                  <th>Control</th>
                  <th>Owner</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => {
                  const rpn = Number(row.severity) * Number(row.occurrence) * Number(row.detection);
                  return (
                    <tr key={i}>
                      <td><input className="v7Input" value={row.process} onChange={(e) => update(i, "process", e.target.value)} /></td>
                      <td><input className="v7Input" value={row.defect} onChange={(e) => update(i, "defect", e.target.value)} /></td>
                      <td><input className="v7Input" type="number" value={row.qty} onChange={(e) => update(i, "qty", Number(e.target.value) || 0)} /></td>
                      <td><input className="v7Input" type="number" value={row.severity} onChange={(e) => update(i, "severity", Number(e.target.value) || 0)} /></td>
                      <td><input className="v7Input" type="number" value={row.occurrence} onChange={(e) => update(i, "occurrence", Number(e.target.value) || 0)} /></td>
                      <td><input className="v7Input" type="number" value={row.detection} onChange={(e) => update(i, "detection", Number(e.target.value) || 0)} /></td>
                      <td style={{ color: colorRisk(rpn), fontWeight: 950 }}>{rpn}</td>
                      <td><input className="v7Input" value={row.cause} onChange={(e) => update(i, "cause", e.target.value)} /></td>
                      <td><input className="v7Input" value={row.gate} onChange={(e) => update(i, "gate", e.target.value)} /></td>
                      <td><input className="v7Input" value={row.control} onChange={(e) => update(i, "control", e.target.value)} /></td>
                      <td><input className="v7Input" value={row.owner} onChange={(e) => update(i, "owner", e.target.value)} /></td>
                      <td><button className="v7Btn" onClick={() => removeRow(i)}>Supprimer</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

function Metric({ label, value, note, color }) {
  return (
    <article className="v7Metric">
      <span>{label}</span>
      <strong style={{ color }}>{value}</strong>
      <p>{note}</p>
    </article>
  );
}

function Panel({ title, text, children }) {
  return (
    <div className="v7Card">
      <h3>{title}</h3>
      <p className="v7Muted">{text}</p>
      <div className="v7Chart">{children}</div>
    </div>
  );
}

function ParetoSvg({ rows }) {
  const max = Math.max(...rows.map((row) => row.weighted), 1);

  return (
    <svg viewBox="0 0 820 430" width="100%" height="100%">
      <text x="24" y="34" fill={C.ink} fontSize="18" fontWeight="900">Pareto pondéré + cumul</text>
      <line x1="280" y1="350" x2="720" y2="350" stroke={C.line} />
      <line x1="280" y1="110" x2="720" y2="110" stroke={C.red} strokeDasharray="6 6" />
      <text x="730" y="114" fill={C.red} fontSize="11" fontWeight="900">80%</text>

      {rows.slice(0, 7).map((row, i) => {
        const x = 295 + i * 58;
        const h = (row.weighted / max) * 215;
        const y = 350 - h;
        const cy = 350 - (row.cumulative / 100) * 250;
        const col = row.cumulative <= 80 ? C.red : C.cyan;

        return (
          <g key={`${row.defect}-${i}`}>
            <rect x={x} y={y} width="38" height={h} rx="10" fill={col} opacity=".9" />
            <circle cx={x + 19} cy={cy} r="5" fill={C.violet} />
            <text x={x + 19} y={cy - 10} textAnchor="middle" fill={C.violet} fontSize="10" fontWeight="900">{row.cumulative.toFixed(0)}%</text>
            <text x={x + 19} y="380" textAnchor="middle" fill={C.muted} fontSize="10">{i + 1}</text>
          </g>
        );
      })}

      {rows.slice(0, 7).map((row, i) => (
        <text key={`${row.defect}-label`} x="24" y={72 + i * 22} fill={row.cumulative <= 80 ? C.red : C.ink} fontSize="11" fontWeight={row.cumulative <= 80 ? "900" : "700"}>
          {i + 1}. {String(row.defect).slice(0, 31)} · {row.contribution.toFixed(1)}%
        </text>
      ))}
    </svg>
  );
}

function SipocSvg({ row }) {
  const items = [
    ["S", "Supplier", "Commande client / atelier amont"],
    ["I", "Input", row?.input || "Input"],
    ["P", "Process", row?.process || "Process"],
    ["O", "Output", row?.output || "Output"],
    ["C", "Customer", "Contrôle qualité / client"]
  ];

  return (
    <svg viewBox="0 0 840 430" width="100%" height="100%">
      <text x="24" y="34" fill={C.ink} fontSize="18" fontWeight="900">SIPOC analytique</text>
      {items.map(([letter, title, text], i) => {
        const x = 38 + i * 158;
        const active = i === 2;
        return (
          <g key={letter}>
            <rect x={x} y="118" width="132" height="168" rx="24" fill={active ? "rgba(183,227,0,.18)" : "#F8FAFC"} stroke={active ? C.limeDark : C.line} strokeWidth="2" />
            <text x={x + 66} y="158" textAnchor="middle" fill={active ? C.limeDark : C.cyan} fontSize="30" fontWeight="950">{letter}</text>
            <text x={x + 66} y="186" textAnchor="middle" fill={C.ink} fontSize="13" fontWeight="900">{title}</text>
            <foreignObject x={x + 14} y="204" width="104" height="70">
              <div style={{ color: C.muted, fontSize: 11, lineHeight: 1.35, textAlign: "center" }}>{text}</div>
            </foreignObject>
          </g>
        );
      })}
    </svg>
  );
}

function IshikawaSvg({ rows }) {
  const causes = ["Méthode", "Matière", "Machine", "Milieu", "Main-d’œuvre"];

  return (
    <svg viewBox="0 0 840 430" width="100%" height="100%">
      <text x="24" y="34" fill={C.ink} fontSize="18" fontWeight="900">Ishikawa 5M analytique</text>
      <line x1="150" y1="230" x2="620" y2="230" stroke={C.ink} strokeWidth="4" />
      <polygon points="620,218 620,242 660,230" fill={C.ink} />
      <rect x="660" y="190" width="150" height="82" rx="20" fill="rgba(220,38,38,.08)" stroke={C.red} />
      <text x="680" y="224" fill={C.ink} fontSize="13" fontWeight="900">Défaut</text>
      <text x="680" y="246" fill={C.red} fontSize="12" fontWeight="900">{rows[0]?.defect || "-"}</text>

      {causes.map((cause, i) => {
        const top = i < 3;
        const x1 = 210 + i * 85;
        const y2 = top ? 100 : 352;
        const x2 = 130 + i * 135;
        const active = rows.some((row) => String(row.cause).includes(cause));
        const col = active ? [C.red, C.orange, C.violet, C.cyan, C.green][i] : C.line;

        return (
          <g key={cause}>
            <line x1={x1} y1="230" x2={x2} y2={y2} stroke={col} strokeWidth="3" />
            <text x={x2} y={top ? y2 - 12 : y2 + 18} fill={col} fontSize="13" fontWeight="900">{cause}</text>
          </g>
        );
      })}
    </svg>
  );
}

function CauseBars({ rows }) {
  const causes = ["Méthode", "Matière", "Machine", "Milieu", "Main-d’œuvre"].map((cause) => {
    const criticality = rows
      .filter((row) => String(row.cause).includes(cause))
      .reduce((acc, row) => acc + row.weighted, 0);

    return { cause, criticality };
  }).sort((a, b) => b.criticality - a.criticality);

  const max = Math.max(...causes.map((row) => row.criticality), 1);

  return (
    <svg viewBox="0 0 820 430" width="100%" height="100%">
      <text x="24" y="34" fill={C.ink} fontSize="18" fontWeight="900">Causes 5M pondérées</text>
      {causes.map((row, i) => {
        const y = 78 + i * 58;
        const w = (row.criticality / max) * 430;
        const col = [C.red, C.orange, C.violet, C.cyan, C.green][i];

        return (
          <g key={row.cause}>
            <text x="28" y={y + 17} fill={C.ink} fontSize="13" fontWeight="800">{row.cause}</text>
            <rect x="220" y={y} width="440" height="24" rx="12" fill="#E8EDF3" />
            <rect x="220" y={y} width={w} height="24" rx="12" fill={col} />
            <text x="678" y={y + 18} fill={col} fontSize="12" fontWeight="900">{Math.round(row.criticality)}</text>
          </g>
        );
      })}
    </svg>
  );
}

function MatrixSvg({ rows }) {
  return (
    <svg viewBox="0 0 820 430" width="100%" height="100%">
      <text x="24" y="34" fill={C.ink} fontSize="18" fontWeight="900">Detection vs criticality matrix</text>
      <rect x="90" y="72" width="640" height="300" rx="24" fill="#F8FAFC" stroke={C.line} />
      <line x1="410" y1="72" x2="410" y2="372" stroke={C.line} />
      <line x1="90" y1="222" x2="730" y2="222" stroke={C.line} />
      <text x="108" y="96" fill={C.green} fontSize="12" fontWeight="900">Critique / détecté tôt</text>
      <text x="430" y="96" fill={C.red} fontSize="12" fontWeight="900">Critique / détecté tard</text>
      <text x="108" y="354" fill={C.cyan} fontSize="12" fontWeight="900">Surveillance</text>
      <text x="430" y="354" fill={C.orange} fontSize="12" fontWeight="900">Quality gate à déplacer</text>

      {rows.map((row, i) => {
        const detection = String(row.gate).toLowerCase().includes("client") ? 90 : String(row.gate).toLowerCase().includes("final") ? 68 : 35;
        const x = 110 + (detection / 100) * 590;
        const y = 352 - Math.min(260, row.weighted * 4);
        const col = detection > 70 && row.weighted > 35 ? C.red : row.weighted > 35 ? C.orange : C.cyan;

        return (
          <g key={`${row.defect}-${i}`}>
            <circle cx={x} cy={y} r={10 + Math.min(8, row.qty)} fill={col} opacity=".82" />
            <text x={x} y={y - 16} textAnchor="middle" fill={col} fontSize="10" fontWeight="900">{i + 1}</text>
          </g>
        );
      })}
    </svg>
  );
}

function ControlPlanSvg({ rows }) {
  return (
    <svg viewBox="0 0 820 430" width="100%" height="100%">
      <text x="24" y="34" fill={C.ink} fontSize="18" fontWeight="900">Control plan linkage</text>
      {rows.slice(0, 4).map((row, i) => {
        const y = 76 + i * 78;
        const col = row.cumulative <= 80 ? C.red : C.cyan;

        return (
          <g key={`${row.defect}-${i}`}>
            <rect x="34" y={y} width="740" height="58" rx="18" fill="#F8FAFC" stroke={C.line} />
            <circle cx="64" cy={y + 29} r="14" fill={col} />
            <text x="64" y={y + 34} textAnchor="middle" fill="white" fontSize="11" fontWeight="900">{i + 1}</text>
            <text x="92" y={y + 23} fill={C.ink} fontSize="13" fontWeight="900">{row.defect}</text>
            <text x="92" y={y + 43} fill={C.muted} fontSize="11">{row.control}</text>
            <text x="620" y={y + 33} fill={col} fontSize="12" fontWeight="900">RPN {row.rpn}</text>
          </g>
        );
      })}
    </svg>
  );
}