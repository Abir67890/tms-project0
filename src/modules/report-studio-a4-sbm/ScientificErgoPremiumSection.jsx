"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React, { useMemo, useState } from "react";

const C = {
  ink: "#111827",
  muted: "#64748b",
  line: "#d1d5db",
  soft: "#f8fafc",
  card: "#ffffff",
  green: "#84cc16",
  amber: "#f59e0b",
  red: "#ef4444",
  blue: "#2563eb",
};

function clamp(n, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(n) || 0));
}

function Bar({ label, value }) {
  const v = clamp(value);
  return (
    <div className="ergo-row">
      <span>{label}</span>
      <div className="ergo-track">
        <div className="ergo-fill" style={{ width: `${v}%` }} />
      </div>
      <b>{v}%</b>
    </div>
  );
}

function TmsSystemicModel() {
  const nodes = [
    ["Management", 90, 120],
    ["Organisation", 230, 70],
    ["Méthodes", 380, 105],
    ["Outils", 540, 75],
    ["Matière textile", 675, 125],
    ["Ambiance", 110, 390],
    ["Cadence", 270, 430],
    ["Compétences", 430, 405],
    ["Fatigue", 575, 430],
    ["Qualité", 710, 385],
  ];

  return (
    <svg className="ergo-svg" viewBox="0 0 880 540">
      <rect width="880" height="540" rx="28" fill="#f8fafc" />
      <ellipse cx="440" cy="275" rx="360" ry="210" fill="#eef2ff" stroke="#111827" strokeWidth="2" />
      <ellipse cx="295" cy="275" rx="140" ry="90" fill="#ffffff" stroke="#334155" strokeWidth="2" />
      <ellipse cx="585" cy="275" rx="140" ry="90" fill="#ffffff" stroke="#334155" strokeWidth="2" />
      <circle cx="440" cy="275" r="58" fill="#fee2e2" stroke="#991b1b" strokeWidth="3" />

      <text x="250" y="260" fontSize="17" fontWeight="700">Facteurs</text>
      <text x="232" y="285" fontSize="17" fontWeight="700">psychosociaux</text>
      <text x="545" y="260" fontSize="17" fontWeight="700">Facteurs</text>
      <text x="520" y="285" fontSize="17" fontWeight="700">biomécaniques</text>
      <text x="419" y="282" fontSize="23" fontWeight="900" fill="#7f1d1d">TMS</text>
      <text x="285" y="42" fontSize="23" fontWeight="900" fill="#111827">Système de déterminants du travail</text>

      {nodes.map(([t, x, y], index) => (
        <g key={t}>
          <path d={`M${x + 60} ${y + 20} C ${x + 120} ${y + 60}, 390 250, 440 275`} fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 7" />
          <rect x={x} y={y} width="125" height="42" rx="18" fill="#ffffff" stroke="#65a30d" strokeWidth="2" />
          <text x={x + 12} y={y + 26} fontSize="12" fontWeight="700" fill="#1f2937">{t}</text>
          <circle cx={x + 108} cy={y + 10} r="10" fill={index > 4 ? "#f59e0b" : "#84cc16"} opacity="0.85" />
        </g>
      ))}

      <rect x="245" y="470" width="390" height="38" rx="18" fill="#111827" />
      <text x="270" y="494" fontSize="14" fontWeight="800" fill="#ffffff">
        Plus les marges de manœuvre diminuent, plus le risque augmente
      </text>
    </svg>
  );
}

function ActivityRegulationModel() {
  return (
    <svg className="ergo-svg" viewBox="0 0 880 500">
      <rect width="880" height="500" rx="28" fill="#f8fafc" />

      <rect x="260" y="155" width="360" height="165" rx="34" fill="#dbeafe" stroke="#1e3a8a" strokeWidth="3" />
      <circle cx="440" cy="125" r="28" fill="#ffffff" stroke="#1e3a8a" strokeWidth="3" />
      <text x="366" y="215" fontSize="25" fontWeight="900" fill="#111827">Activité réelle</text>
      <text x="330" y="250" fontSize="16" fontWeight="700">Physique · Cognitive · Sociale</text>
      <text x="340" y="278" fontSize="15">Régulation selon contraintes et ressources</text>

      <rect x="35" y="55" width="250" height="70" rx="24" fill="#ffffff" stroke="#475569" strokeWidth="2" />
      <text x="60" y="84" fontSize="14" fontWeight="800">Conditions offertes</text>
      <text x="60" y="108" fontSize="12">outil · matière · espace · temps</text>

      <rect x="595" y="55" width="250" height="70" rx="24" fill="#ffffff" stroke="#475569" strokeWidth="2" />
      <text x="625" y="84" fontSize="14" fontWeight="800">Attentes</text>
      <text x="625" y="108" fontSize="12">qualité · délai · précision</text>

      <rect x="105" y="390" width="250" height="70" rx="24" fill="#ffffff" stroke="#16a34a" strokeWidth="2" />
      <text x="135" y="420" fontSize="14" fontWeight="800">Santé opérateur</text>
      <text x="135" y="444" fontSize="12">douleur · fatigue · récupération</text>

      <rect x="525" y="390" width="250" height="70" rx="24" fill="#ffffff" stroke="#ca8a04" strokeWidth="2" />
      <text x="555" y="420" fontSize="14" fontWeight="800">Production</text>
      <text x="555" y="444" fontSize="12">quantité · qualité · retouches</text>

      <path d="M285 95 C345 120 345 150 370 170" stroke="#111827" strokeWidth="4" fill="none" />
      <path d="M595 95 C535 120 535 150 510 170" stroke="#111827" strokeWidth="4" fill="none" />
      <path d="M365 320 C330 355 285 375 245 390" stroke="#111827" strokeWidth="4" fill="none" />
      <path d="M515 320 C560 355 610 375 650 390" stroke="#111827" strokeWidth="4" fill="none" />

      <circle cx="440" cy="360" r="26" fill="#fef3c7" stroke="#92400e" strokeWidth="2" />
      <text x="418" y="366" fontSize="14" fontWeight="900">Écart</text>
    </svg>
  );
}

function QualityBoard() {
  return (
    <div className="ergo-method-board">
      <div className="ergo-method-card">
        <h3>SIPOC ergonomique</h3>
        <div className="sipoc">
          {[
            ["Suppliers", "Matière"],
            ["Inputs", "Tissu / fiche"],
            ["Process", "Coupe · Piquage · Finition"],
            ["Outputs", "Produit conforme"],
            ["Customers", "Client / qualité"],
          ].map(([a, b]) => (
            <div className="sipoc-cell" key={a}>
              <b>{a}</b>
              <span>{b}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="ergo-method-card">
        <h3>Pareto risque / qualité</h3>
        <Bar label="Retouches" value={82} />
        <Bar label="Posture" value={68} />
        <Bar label="Tissu lourd" value={55} />
        <Bar label="Éclairage" value={38} />
        <Bar label="Outil" value={30} />
      </div>

      <div className="ergo-method-card">
        <h3>Ishikawa 5M</h3>
        <svg className="mini-svg" viewBox="0 0 760 230">
          <line x1="80" y1="115" x2="650" y2="115" stroke="#111827" strokeWidth="4" />
          <polygon points="650,95 710,115 650,135" fill="#111827" />
          <text x="615" y="75" fontSize="16" fontWeight="900">TMS / Défaut</text>

          {[
            ["Matière", 155, 45, -1],
            ["Méthode", 275, 45, -1],
            ["Machine", 395, 45, -1],
            ["Main-d’œuvre", 215, 185, 1],
            ["Milieu", 350, 185, 1],
          ].map(([t, x, y, dir]) => (
            <g key={t}>
              <line x1={x} y1={115} x2={x + 75} y2={y} stroke="#64748b" strokeWidth="3" />
              <rect x={x + 45} y={dir < 0 ? y - 28 : y - 5} width="120" height="32" rx="14" fill="#fff" stroke="#94a3b8" />
              <text x={x + 60} y={dir < 0 ? y - 8 : y + 16} fontSize="13" fontWeight="800">{t}</text>
            </g>
          ))}
        </svg>
      </div>

      <div className="ergo-method-card">
        <h3>PDCA + DMAIC</h3>
        <div className="pipeline">
          {["Plan", "Do", "Check", "Act", "Define", "Measure", "Analyze", "Improve", "Control"].map((x) => (
            <span key={x}>{x}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ScientificErgoPremiumSection() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [scenario, setScenario] = useState("coupe");

  const data = useMemo(() => {
    const map = {
      coupe: { risk: 86, gap: 31, roi: 74, title: "Poste Coupe Textile" },
      repassage: { risk: 78, gap: 24, roi: 66, title: "Poste Repassage" },
      assemblage: { risk: 71, gap: 19, roi: 58, title: "Poste Assemblage" },
    };
    return map[scenario] || map.coupe;
  }, [scenario]);

  return (
    <>
      <section className="page scientific-ergo-premium">
        <p className="kicker">Module scientifique interactif · SBM Tunisie</p>
        <h2>Analyse TMS systémique, qualité, prescrit/réel et ROI prévention</h2>

        <div className="selector">
          {[
            ["coupe", "Coupe textile"],
            ["repassage", "Repassage"],
            ["assemblage", "Assemblage"],
          ].map(([id, label]) => (
            <button key={id} type="button" onClick={() => setScenario(id)} className={scenario === id ? "active" : ""}>
              {label}
            </button>
          ))}
        </div>

        <div className="kpi-grid">
          <div className="kpi-card hot">
            <span>Poste analysé</span>
            <strong>{data.title}</strong>
            <small>Contexte textile sur-mesure</small>
          </div>
          <div className="kpi-card">
            <span>Risque TMS</span>
            <strong>{data.risk}/100</strong>
            <small>Composite biomécanique + organisation</small>
          </div>
          <div className="kpi-card">
            <span>Écart prescrit/réel</span>
            <strong>+{data.gap}%</strong>
            <small>Temps caché et régulations</small>
          </div>
          <div className="kpi-card">
            <span>ROI prévention</span>
            <strong>{data.roi}%</strong>
            <small>Potentiel mensuel estimé</small>
          </div>
        </div>

        <TmsSystemicModel />

        <div className="grid2">
          <div className="box">
            <h3>Diagnostic scientifique</h3>
            <ul>
              <li>Les TMS ne viennent pas uniquement du geste visible.</li>
              <li>Le risque augmente avec la répétitivité, la variabilité textile et la réduction des marges de manœuvre.</li>
              <li>Les retouches qualité sont des signaux de surcharge invisible.</li>
            </ul>
          </div>
          <div className="box">
            <h3>Mesures cockpit nécessaires</h3>
            <ul>
              <li>Angles articulaires critiques par segment.</li>
              <li>Durée d’exposition par sous-tâche.</li>
              <li>Écart cycle prescrit/réel.</li>
              <li>Retouches, défauts, reprises et fatigue drift.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="page">
        <p className="kicker">Activité réelle · Régulation opératoire</p>
        <h2>Modèle personne · activité · santé · production</h2>
        <ActivityRegulationModel />

        <table>
          <thead>
            <tr>
              <th>Élément observé</th>
              <th>Signification ergonomique</th>
              <th>Indicateur</th>
              <th>Action cockpit</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Micro-ajustements</td>
              <td>Tâche réelle plus complexe que la fiche prescrite.</td>
              <td>Nombre / cycle</td>
              <td>Timeline prescrit-réel.</td>
            </tr>
            <tr>
              <td>Retouches</td>
              <td>Fatigue, imprécision ou contrainte matière.</td>
              <td>Retouches / poste</td>
              <td>QRQC ergonomique.</td>
            </tr>
            <tr>
              <td>Postures prolongées</td>
              <td>Risque lombaire, épaule ou poignet.</td>
              <td>Angle × durée</td>
              <td>Heatmap segmentaire.</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="page">
        <p className="kicker">Qualité · Amélioration continue</p>
        <h2>SIPOC · Ishikawa 5M · Pareto · PDCA · DMAIC</h2>
        <QualityBoard />
      </section>

      <style>{`
        .scientific-ergo-premium .selector{
          display:flex;
          flex-wrap:wrap;
          gap:8px;
          margin:14px 0 18px;
        }
        .scientific-ergo-premium .selector button{
          border:1px solid #cbd5e1;
          border-radius:999px;
          background:#fff;
          padding:9px 14px;
          font-weight:800;
          cursor:pointer;
        }
        .scientific-ergo-premium .selector button.active{
          background:#111827;
          color:#fff;
          border-color:#111827;
        }
        .kpi-grid{
          display:grid;
          grid-template-columns:repeat(4,minmax(0,1fr));
          gap:12px;
          margin:18px 0;
        }
        .kpi-card{
          border:1px solid #d1d5db;
          border-radius:18px;
          padding:14px;
          background:#fff;
          box-shadow:0 10px 24px rgba(15,23,42,.08);
        }
        .kpi-card.hot{
          background:linear-gradient(135deg,#111827,#374151);
          color:white;
        }
        .kpi-card span{
          display:block;
          font-size:11px;
          text-transform:uppercase;
          letter-spacing:.08em;
          opacity:.72;
        }
        .kpi-card strong{
          display:block;
          font-size:22px;
          margin:6px 0;
        }
        .kpi-card small{
          display:block;
          font-size:11px;
          opacity:.75;
        }
        .ergo-svg{
          width:100%;
          height:auto;
          display:block;
          margin:18px 0;
          border:1px solid #e5e7eb;
          border-radius:24px;
          box-shadow:0 14px 35px rgba(15,23,42,.08);
          background:#fff;
        }
        .ergo-method-board{
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:16px;
          margin:18px 0;
        }
        .ergo-method-card{
          border:1px solid #d1d5db;
          border-radius:22px;
          padding:16px;
          background:#fff;
          box-shadow:0 14px 30px rgba(15,23,42,.08);
        }
        .sipoc{
          display:grid;
          grid-template-columns:repeat(5,1fr);
          gap:8px;
        }
        .sipoc-cell{
          border:1px solid #cbd5e1;
          border-radius:14px;
          padding:10px;
          background:#f8fafc;
          min-height:74px;
        }
        .sipoc-cell b{
          display:block;
          font-size:12px;
          color:#111827;
        }
        .sipoc-cell span{
          display:block;
          margin-top:8px;
          font-size:11px;
          color:#475569;
        }
        .mini-svg{
          width:100%;
          height:auto;
          display:block;
        }
        .ergo-row{
          display:grid;
          grid-template-columns:95px 1fr 45px;
          gap:10px;
          align-items:center;
          font-size:12px;
          margin:10px 0;
        }
        .ergo-track{
          height:12px;
          background:#e5e7eb;
          border-radius:99px;
          overflow:hidden;
        }
        .ergo-fill{
          height:100%;
          background:linear-gradient(90deg,#84cc16,#f59e0b,#ef4444);
          border-radius:99px;
        }
        .pipeline{
          display:flex;
          flex-wrap:wrap;
          gap:8px;
        }
        .pipeline span{
          padding:9px 12px;
          border-radius:999px;
          background:#f8fafc;
          border:1px solid #cbd5e1;
          font-size:12px;
          font-weight:800;
        }
        @media print{
          .scientific-ergo-premium .selector{ display:none; }
        }
      `}</style>
    </>
  );
}

