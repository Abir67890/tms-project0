"use client";

import React, { useMemo, useState } from "react";

const P = {
  ink: "#07111F",
  paper: "#FFFFFF",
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

const DEFAULT_DATA = [
  {
    process: "Coupe textile",
    defect: "Erreur dimensionnelle",
    qty: 12,
    severity: 5,
    occurrence: 7,
    detection: 8,
    source: "Méthode",
    gate: "Final / Client",
    evidence: "Défauts dimensionnels concentrés sur coupe et détectés tardivement."
  },
  {
    process: "Piquage / couture",
    defect: "Bord / couture irrégulière",
    qty: 9,
    severity: 4,
    occurrence: 6,
    detection: 5,
    source: "Machine / Main-d’œuvre",
    gate: "Final",
    evidence: "Irrégularités de couture après assemblage, contrôle en process insuffisant."
  },
  {
    process: "Finition",
    defect: "Accessoire manquant",
    qty: 7,
    severity: 4,
    occurrence: 5,
    detection: 7,
    source: "Méthode",
    gate: "Final",
    evidence: "Oublis accessoires liés au kitting et à la checklist de sortie."
  },
  {
    process: "Repassage",
    defect: "Présentation non conforme",
    qty: 6,
    severity: 3,
    occurrence: 5,
    detection: 4,
    source: "Milieu",
    gate: "In-process / Final",
    evidence: "Chaleur, fatigue et critères visuels non stabilisés."
  }
];

function sum(arr, fn = (x) => x) {
  return arr.reduce((acc, item) => acc + fn(item), 0);
}

function tone(v) {
  if (v >= 180) return P.red;
  if (v >= 100) return P.orange;
  if (v >= 60) return P.amber;
  return P.green;
}

function pct(v) {
  return `${Number(v || 0).toFixed(1)}%`;
}

function actionFor(row) {
  if (row.defect.includes("dimension")) {
    return "Ajouter quality gate dimensionnel en coupe, gabarit visuel, double validation avant piquage.";
  }
  if (row.defect.includes("couture")) {
    return "Renforcer contrôle en cours de piquage, réglage machine, standard visuel d’acceptation.";
  }
  if (row.defect.includes("Accessoire")) {
    return "Créer kitting par commande, checklist sortie finition, poka-yoke accessoires.";
  }
  if (row.defect.includes("Présentation")) {
    return "Définir critères photo-standard, améliorer éclairage local et feedback opérateur.";
  }
  return "Analyse 5M + QRQC terrain + CAPA avec vérification d’efficacité.";
}

function compute(rows) {
  const withRpn = rows.map((r) => ({
    ...r,
    rpn: Number(r.severity) * Number(r.occurrence) * Number(r.detection),
    weighted: Number(r.qty) * Number(r.severity) * (r.gate.includes("Client") ? 1.5 : 1)
  }));

  const totalWeighted = sum(withRpn, (r) => r.weighted) || 1;

  let cumulative = 0;
  const pareto = [...withRpn]
    .sort((a, b) => b.weighted - a.weighted)
    .map((r) => {
      cumulative += r.weighted;
      return {
        ...r,
        contribution: (r.weighted / totalWeighted) * 100,
        cumulative: (cumulative / totalWeighted) * 100
      };
    });

  const rpnAvg = sum(withRpn, (r) => r.rpn) / Math.max(1, withRpn.length);
  const critical = [...withRpn].sort((a, b) => b.rpn - a.rpn)[0];
  const lateWeighted = sum(withRpn.filter((r) => r.gate.includes("Client")), (r) => r.weighted);
  const lateRisk = (lateWeighted / totalWeighted) * 100;

  return { rows: withRpn, pareto, rpnAvg, critical, lateRisk };
}

export default function QualityAnalyticsCorrectiveAddon() {
  const [rows, setRows] = useState(DEFAULT_DATA);
  const data = useMemo(() => compute(rows), [rows]);

  function update(index, key, value) {
    setRows((prev) =>
      prev.map((row, i) =>
        i === index ? { ...row, [key]: value } : row
      )
    );
  }

  function addRow() {
    setRows((prev) => [
      ...prev,
      {
        process: "Nouveau poste",
        defect: "Nouveau défaut",
        qty: 1,
        severity: 3,
        occurrence: 3,
        detection: 3,
        source: "Méthode",
        gate: "In-process",
        evidence: "Observation terrain à compléter."
      }
    ]);
  }

  function removeRow(index) {
    setRows((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <section className="qaAddon">
      <style>{`
        .qaAddon {
          margin: 22px auto;
          max-width: 1740px;
          padding: 0 18px 32px;
          color: ${P.ink};
          font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif;
        }

        .qaAddonHero {
          border: 1px solid rgba(255,255,255,.22);
          border-radius: 34px;
          background:
            linear-gradient(135deg, rgba(255,255,255,.98), rgba(248,250,252,.95)),
            radial-gradient(circle at top right, rgba(183,227,0,.16), transparent 38%);
          box-shadow: 0 32px 100px rgba(0,0,0,.30);
          padding: 24px;
          margin-bottom: 18px;
        }

        .qaAddonBadge {
          display: inline-flex;
          border-radius: 999px;
          padding: 8px 12px;
          background: rgba(183,227,0,.16);
          color: ${P.limeDark};
          border: 1px solid rgba(183,227,0,.36);
          font-size: 11px;
          font-weight: 950;
          text-transform: uppercase;
          letter-spacing: 1.1px;
        }

        .qaAddonTitle {
          margin: 14px 0 8px;
          font-size: clamp(28px, 3.8vw, 56px);
          line-height: .95;
          letter-spacing: -2.8px;
          color: ${P.ink};
        }

        .qaAddonText {
          color: ${P.muted};
          line-height: 1.65;
          max-width: 980px;
          font-size: 14px;
        }

        .qaGrid4 {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
          margin-bottom: 18px;
        }

        .qaGrid2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
          margin-bottom: 18px;
        }

        .qaCard {
          border: 1px solid ${P.line};
          border-radius: 26px;
          background: white;
          padding: 16px;
          box-shadow: 0 18px 60px rgba(15,23,42,.10);
        }

        .qaCard h3 {
          margin: 0 0 6px;
          font-size: 21px;
          letter-spacing: -.8px;
        }

        .qaMuted {
          color: ${P.muted};
          font-size: 13px;
          line-height: 1.55;
        }

        .qaMetric {
          border: 1px solid ${P.line};
          border-radius: 22px;
          background: white;
          padding: 14px;
        }

        .qaMetric span {
          display: block;
          color: ${P.muted};
          font-size: 10px;
          font-weight: 950;
          text-transform: uppercase;
          letter-spacing: .08em;
          margin-bottom: 8px;
        }

        .qaMetric strong {
          display: block;
          font-size: 25px;
          line-height: 1;
        }

        .qaMetric p {
          margin: 8px 0 0;
          color: ${P.muted};
          font-size: 12px;
          line-height: 1.45;
        }

        .qaTable {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
        }

        .qaTable th {
          text-align: left;
          background: ${P.ink};
          color: white;
          padding: 10px 8px;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: .08em;
        }

        .qaTable td {
          padding: 8px;
          border-bottom: 1px solid ${P.line};
          vertical-align: top;
          color: ${P.muted};
        }

        .qaTable td:first-child {
          color: ${P.ink};
          font-weight: 900;
        }

        .qaInput {
          width: 100%;
          border: 1px solid ${P.line};
          border-radius: 10px;
          padding: 7px 8px;
          background: ${P.soft};
          color: ${P.ink};
        }

        .qaBtn {
          border: 1px solid ${P.line};
          border-radius: 12px;
          padding: 8px 11px;
          background: white;
          color: ${P.ink};
          font-weight: 900;
          cursor: pointer;
        }

        .qaPrimary {
          background: ${P.lime};
          border-color: ${P.limeDark};
        }

        .qaInsight {
          border-left: 6px solid ${P.lime};
          background: ${P.soft};
          border-radius: 0 20px 20px 0;
          padding: 14px;
          line-height: 1.55;
          color: ${P.ink};
        }

        @media (max-width: 1200px) {
          .qaGrid2, .qaGrid4 { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="qaAddonHero">
        <div className="qaAddonBadge">Additive module · no deletion · corrective analytics</div>
        <h2 className="qaAddonTitle">Module analytique correctif ajouté</h2>
        <p className="qaAddonText">
          Ce bloc est ajouté sans remplacer ton cockpit existant. Il apporte une couche analytique mesurable :
          Pareto pondéré, AMDEC/FMEA, RPN, contribution cumulée, criticité, preuve terrain et action corrective.
        </p>
        <button className="qaBtn qaPrimary" onClick={addRow}>Ajouter une ligne d’analyse</button>
      </div>

      <div className="qaGrid4">
        <Metric label="Défaut critique" value={data.critical?.defect || "-"} color={tone(data.critical?.rpn || 0)} note={`RPN ${data.critical?.rpn || 0}`} />
        <Metric label="RPN moyen" value={Math.round(data.rpnAvg)} color={tone(data.rpnAvg)} note="Moyenne AMDEC des défauts." />
        <Metric label="Late risk" value={pct(data.lateRisk)} color={data.lateRisk > 35 ? P.red : P.green} note="Poids des défauts détectés tardivement." />
        <Metric label="Vital few" value={data.pareto.filter((r) => r.cumulative <= 80).length} color={P.violet} note="Défauts dans la zone 80/20." />
      </div>

      <div className="qaGrid2">
        <div className="qaCard">
          <h3>Pareto analytique pondéré</h3>
          <p className="qaMuted">Poids = quantité × sévérité, avec pondération de la détection tardive.</p>
          <ParetoSvg rows={data.pareto} />
        </div>

        <div className="qaCard">
          <h3>Rapport correctif automatique</h3>
          <div className="qaInsight">
            <strong>Priorité :</strong> {data.critical?.defect || "-"} sur {data.critical?.process || "-"}.
            <br />
            <strong>Preuve :</strong> RPN {data.critical?.rpn || 0}, source dominante {data.critical?.source || "-"}, gate {data.critical?.gate || "-"}.
            <br />
            <strong>Action :</strong> {data.critical ? actionFor(data.critical) : "Aucune action calculée."}
          </div>
        </div>
      </div>

      <div className="qaCard">
        <h3>Données AMDEC éditables</h3>
        <p className="qaMuted">
          Modifie les valeurs : le Pareto, le RPN, la priorité et le rapport correctif changent immédiatement.
        </p>

        <div style={{ overflowX: "auto" }}>
          <table className="qaTable">
            <thead>
              <tr>
                <th>Process</th>
                <th>Défaut</th>
                <th>Qty</th>
                <th>S</th>
                <th>O</th>
                <th>D</th>
                <th>RPN</th>
                <th>Source</th>
                <th>Gate</th>
                <th>Preuve</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => {
                const rpn = Number(row.severity) * Number(row.occurrence) * Number(row.detection);
                return (
                  <tr key={i}>
                    <td><input className="qaInput" value={row.process} onChange={(e) => update(i, "process", e.target.value)} /></td>
                    <td><input className="qaInput" value={row.defect} onChange={(e) => update(i, "defect", e.target.value)} /></td>
                    <td><input className="qaInput" type="number" value={row.qty} onChange={(e) => update(i, "qty", Number(e.target.value) || 0)} /></td>
                    <td><input className="qaInput" type="number" value={row.severity} onChange={(e) => update(i, "severity", Number(e.target.value) || 0)} /></td>
                    <td><input className="qaInput" type="number" value={row.occurrence} onChange={(e) => update(i, "occurrence", Number(e.target.value) || 0)} /></td>
                    <td><input className="qaInput" type="number" value={row.detection} onChange={(e) => update(i, "detection", Number(e.target.value) || 0)} /></td>
                    <td style={{ color: tone(rpn), fontWeight: 950 }}>{rpn}</td>
                    <td><input className="qaInput" value={row.source} onChange={(e) => update(i, "source", e.target.value)} /></td>
                    <td><input className="qaInput" value={row.gate} onChange={(e) => update(i, "gate", e.target.value)} /></td>
                    <td><input className="qaInput" value={row.evidence} onChange={(e) => update(i, "evidence", e.target.value)} /></td>
                    <td><button className="qaBtn" onClick={() => removeRow(i)}>Supprimer</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value, note, color }) {
  return (
    <article className="qaMetric">
      <span>{label}</span>
      <strong style={{ color }}>{value}</strong>
      <p>{note}</p>
    </article>
  );
}


function ParetoSvg({ rows }) {
  const max = Math.max(...rows.map((r) => r.weighted), 1);

  return (
    <svg viewBox="0 0 760 420" width="100%" height="100%">
      <text x="22" y="32" fill={P.ink} fontSize="18" fontWeight="900">
        Pareto pondéré + cumul
      </text>
      <line x1="250" y1="345" x2="680" y2="345" stroke={P.line} />
      <line x1="250" y1="95" x2="680" y2="95" stroke={P.red} strokeDasharray="6 6" />
      <text x="690" y="99" fill={P.red} fontSize="11" fontWeight="900">80%</text>

      {rows.slice(0, 7).map((r, i) => {
        const x = 265 + i * 58;
        const h = (r.weighted / max) * 215;
        const y = 345 - h;
        const cy = 345 - (r.cumulative / 100) * 250;
        const col = r.cumulative <= 80 ? P.red : P.cyan;

        return (
          <g key={`${r.defect}-${i}`}>
            <rect x={x} y={y} width="38" height={h} rx="10" fill={col} opacity=".9" />
            <circle cx={x + 19} cy={cy} r="5" fill={P.violet} />
            <text x={x + 19} y={cy - 10} textAnchor="middle" fill={P.violet} fontSize="10" fontWeight="900">
              {r.cumulative.toFixed(0)}%
            </text>
            <text x={x + 19} y="375" textAnchor="middle" fill={P.muted} fontSize="10">
              {i + 1}
            </text>
          </g>
        );
      })}

      {rows.slice(0, 7).map((r, i) => (
        <text key={`${r.defect}-label`} x="22" y={72 + i * 22} fill={r.cumulative <= 80 ? P.red : P.ink} fontSize="11" fontWeight={r.cumulative <= 80 ? "900" : "700"}>
          {i + 1}. {r.defect.slice(0, 31)} · {r.contribution.toFixed(1)}%
        </text>
      ))}
    </svg>
  );
}
