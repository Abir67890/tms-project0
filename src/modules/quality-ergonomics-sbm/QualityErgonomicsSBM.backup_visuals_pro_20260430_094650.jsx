"use client";

import React, { useMemo, useState } from "react";

const C = {
  bg: "#06110f",
  bg2: "#0b1714",
  ink: "#ecfff7",
  muted: "rgba(236,255,247,.70)",
  soft: "rgba(236,255,247,.48)",
  panel: "rgba(11, 29, 25, .86)",
  panel2: "rgba(16, 42, 36, .72)",
  line: "rgba(215,255,54,.20)",
  line2: "rgba(99,255,210,.22)",
  lime: "#d7ff36",
  mint: "#63ffd2",
  cyan: "#74dcff",
  red: "#ff5d73",
  orange: "#ff985c",
  amber: "#ffcc66",
  violet: "#b999ff",
  green: "#63ff9b",
};

const FLOW = [
  {
    id: "reception",
    name: "Réception",
    desc: "Contrôle matières, tissus, accessoires",
    checks: [
      "Vérifier conformité tissu/accessoires",
      "Contrôler référence, quantité et lot",
      "Photographier défaut matière visible",
      "Identifier écart fournisseur",
      "Isoler lot douteux",
      "Tracer preuve qualité",
    ],
  },
  {
    id: "approvisionnement",
    name: "Approvisionnement",
    desc: "Préparer et acheminer vers postes",
    checks: [
      "Vérifier conformité avant production",
      "Contrôler référence/quantité/lot",
      "Vérifier dimensions",
      "Identifier erreur approvisionnement",
      "Acheminer au bon poste",
      "Signaler rupture flux",
    ],
  },
  {
    id: "ligne",
    name: "Contrôle en ligne",
    desc: "Vérification pendant fabrication",
    checks: [
      "Contrôler première pièce",
      "Mesurer cadence réelle",
      "Observer posture opérateur",
      "Repérer retouche immédiate",
      "Identifier micro-arrêts",
      "Corriger avant série",
    ],
  },
  {
    id: "final",
    name: "Contrôle final",
    desc: "Inspection produit fini",
    checks: [
      "Contrôle esthétique",
      "Contrôle dimensionnel",
      "Contrôle fonctionnel",
      "Identifier défaut finition",
      "Décider retouche/rebut/blocage",
      "Tracer décision qualité",
    ],
  },
  {
    id: "nc",
    name: "Non-conformité",
    desc: "Isolement, analyse, action",
    checks: [
      "Isoler produit non conforme",
      "Qualifier défaut",
      "Associer poste source",
      "Relier geste réel et cause",
      "Déclencher action corrective",
      "Valider efficacité",
    ],
  },
  {
    id: "qrqc",
    name: "QRQC Ergo",
    desc: "Détecter, corriger, standardiser",
    checks: [
      "Détecter défaut/pic TMS",
      "Qualifier poste/segment/gravité",
      "Appliquer 5 Pourquoi + 5M",
      "Définir action immédiate",
      "Standardiser correction",
      "Vérifier baisse défauts/RULA/REBA",
    ],
  },
  {
    id: "reporting",
    name: "Reporting",
    desc: "Suivi journalier à annuel",
    checks: [
      "Suivre défauts récurrents",
      "Suivre retouches/rebuts",
      "Suivre réclamations",
      "Suivre actions ouvertes",
      "Analyser postes critiques",
      "Relier qualité aux TMS",
    ],
  },
];

const DEFECTS = [
  {
    id: "dimension",
    name: "Dimension incorrecte",
    station: "Coupe textile",
    freq: 28,
    sev: 92,
    body: "Dos · Épaules · Cou",
    cause: "Flexion tronc, fatigue visuelle, repérage instable, ajustements répétés.",
    action: "Table réglable + gabarit dimensionnel + double contrôle.",
    method: "SIPOC + 5M + PDCA",
    prevention: "Réduire flexion tronc, stabiliser les repères, améliorer éclairage local.",
  },
  {
    id: "couture",
    name: "Couture irrégulière",
    station: "Assemblage",
    freq: 22,
    sev: 86,
    body: "Poignet · Doigts · Cou",
    cause: "Fatigue poignet, cadence élevée, tension fil, manque micro-pauses.",
    action: "Support avant-bras + réglage machine + rotation tâche.",
    method: "DMAIC",
    prevention: "Poignet neutre, alternance gestuelle, micro-pauses 30–60 secondes.",
  },
  {
    id: "plis",
    name: "Plis mal formés",
    station: "Finition",
    freq: 18,
    sev: 78,
    body: "Main · Épaule · Cou",
    cause: "Gestes fins répétitifs, fatigue attentionnelle, standard visuel insuffisant.",
    action: "Standard photo + formation geste + auto-contrôle première pièce.",
    method: "PDCA + standard visuel",
    prevention: "Réduire reprises, stabiliser geste, augmenter feedback opérateur.",
  },
  {
    id: "tache",
    name: "Tache / salissure",
    station: "Repassage",
    freq: 13,
    sev: 70,
    body: "Épaules · Dos",
    cause: "Manipulation excessive, flux propre-sale mélangé, chariot encombré.",
    action: "Flux propre-sale + chariot adapté + zone d’attente dédiée.",
    method: "5S + 5M",
    prevention: "Réduire manutention inutile, torsion et reprise produit.",
  },
  {
    id: "emballage",
    name: "Mauvais emballage",
    station: "Emballage",
    freq: 11,
    sev: 66,
    body: "Dos · Genoux · Épaules",
    cause: "Hauteur table non adaptée, manque espace, flexion et torsion.",
    action: "Réorganisation poste + table à bonne hauteur + standard colisage.",
    method: "Lean 5S",
    prevention: "Réduire flexion lombaire et déplacement inutile.",
  },
  {
    id: "retouche",
    name: "Retouche répétée",
    station: "Tous postes",
    freq: 8,
    sev: 95,
    body: "Fatigue globale",
    cause: "Défaut amont, surcharge, pression cadence, absence QRQC rapide.",
    action: "QRQC quotidien + preuve photo + analyse amont + standardisation.",
    method: "QRQC + DMAIC",
    prevention: "Réduire reprises, charge mentale et fatigue cumulée en fin de poste.",
  },
];

const QRQC = [
  "Détecter défaut",
  "Isoler NC",
  "Relier au geste réel",
  "Identifier cause 5M",
  "Corriger poste",
  "Standardiser",
  "Suivre ROI",
];

function riskColor(score) {
  if (score >= 85) return C.red;
  if (score >= 70) return C.orange;
  if (score >= 50) return C.amber;
  return C.green;
}

function riskLabel(score) {
  if (score >= 85) return "CRITIQUE";
  if (score >= 70) return "ÉLEVÉ";
  if (score >= 50) return "MODÉRÉ";
  return "MAÎTRISÉ";
}

function downloadFile(name, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function Card({ children, style }) {
  return (
    <section
      style={{
        border: `1px solid ${C.line}`,
        borderRadius: 28,
        padding: 18,
        background: "linear-gradient(145deg, rgba(17,43,37,.88), rgba(6,17,15,.84))",
        boxShadow: "0 24px 80px rgba(0,0,0,.34), inset 0 1px 0 rgba(255,255,255,.06)",
        position: "relative",
        overflow: "hidden",
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(circle at 10% 0%, rgba(215,255,54,.10), transparent 35%), radial-gradient(circle at 90% 10%, rgba(99,255,210,.10), transparent 35%)",
        }}
      />
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </section>
  );
}

function KPI({ label, value, note, score }) {
  const col = riskColor(score ?? 0);
  return (
    <Card style={{ minHeight: 126 }}>
      <div style={{ color: C.muted, fontSize: 12, fontWeight: 900 }}>{label}</div>
      <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", gap: 12 }}>
        <div>
          <div style={{ fontSize: 32, fontWeight: 950, letterSpacing: "-.04em" }}>{value}</div>
          <div style={{ color: C.soft, fontSize: 12 }}>{note}</div>
        </div>
        {score != null && (
          <div
            style={{
              width: 62,
              height: 62,
              borderRadius: "50%",
              display: "grid",
              placeItems: "center",
              background: `conic-gradient(${col} ${Math.min(100, score) * 3.6}deg, rgba(255,255,255,.08) 0deg)`,
            }}
          >
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                background: C.bg,
                color: col,
                fontWeight: 950,
                fontSize: 11,
              }}
            >
              {Math.round(score)}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

function Sipoc() {
  const items = [
    ["S", "Suppliers", "Fournisseurs tissu/accessoires"],
    ["I", "Inputs", "Tissu · bon · outils · opérateurs"],
    ["P", "Process", "Réception → Production → QRQC"],
    ["O", "Outputs", "Produit conforme · standards"],
    ["C", "Customers", "Client · atelier · direction"],
  ];

  return (
    <Card>
      <h3 style={h3}>SIPOC réel · Flux qualité textile SBM</h3>
      <svg viewBox="0 0 980 230" style={{ width: "100%", height: "auto" }}>
        <defs>
          <marker id="arr-sipoc-sbm" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
            <path d="M0,0 L0,6 L9,3 z" fill={C.lime} />
          </marker>
        </defs>
        {items.map((it, i) => {
          const x = 24 + i * 188;
          return (
            <g key={it[0]}>
              <rect x={x} y="45" width="150" height="118" rx="24" fill="rgba(255,255,255,.055)" stroke={i === 2 ? C.lime : C.mint} />
              <text x={x + 75} y="84" textAnchor="middle" fill={i === 2 ? C.lime : C.mint} fontSize="28" fontWeight="950">{it[0]}</text>
              <text x={x + 75} y="112" textAnchor="middle" fill={C.ink} fontSize="14" fontWeight="900">{it[1]}</text>
              <text x={x + 75} y="138" textAnchor="middle" fill={C.muted} fontSize="12">{it[2]}</text>
              {i < 4 && <line x1={x + 154} y1="104" x2={x + 184} y2="104" stroke={C.lime} strokeWidth="4" markerEnd="url(#arr-sipoc-sbm)" />}
            </g>
          );
        })}
        <path d="M112 190 C310 222, 655 222, 858 190" fill="none" stroke={C.cyan} strokeWidth="3" strokeDasharray="9 9" opacity=".52" />
        <text x="490" y="214" textAnchor="middle" fill={C.muted} fontSize="13">
          Retour QRQC : défaut → cause ergonomique → action → standard
        </text>
      </svg>
    </Card>
  );
}

function Pareto({ selected, setSelected }) {
  let cum = 0;
  const total = DEFECTS.reduce((s, d) => s + d.freq, 0);

  return (
    <Card>
      <h3 style={h3}>Pareto interactif · Défauts qualité ↔ TMS</h3>
      <svg viewBox="0 0 760 330" style={{ width: "100%", height: "auto" }}>
        <line x1="50" y1="270" x2="710" y2="270" stroke={C.line} />
        <line x1="50" y1="40" x2="50" y2="270" stroke={C.line} />
        {DEFECTS.map((d, i) => {
          cum += d.freq;
          const cumulative = Math.round((cum / total) * 100);
          const x = 82 + i * 100;
          const h = d.freq * 5.8;
          const active = selected.id === d.id;

          return (
            <g key={d.id} onClick={() => setSelected(d)} style={{ cursor: "pointer" }}>
              <rect x={x} y={270 - h} width="54" height={h} rx="12" fill={active ? C.lime : C.mint} opacity={active ? ".95" : ".45"} />
              <circle cx={x + 27} cy={270 - cumulative * 2.1} r={active ? 8 : 5} fill={active ? C.red : C.lime} />
              <text x={x + 27} y={258 - h} textAnchor="middle" fill={C.ink} fontSize="12" fontWeight="950">{d.freq}%</text>
              <text x={x + 27} y="294" textAnchor="middle" fill={C.muted} fontSize="10">{d.name.split(" ")[0]}</text>
              <text x={x + 27} y="312" textAnchor="middle" fill={C.soft} fontSize="10">cum {cumulative}%</text>
            </g>
          );
        })}
      </svg>
    </Card>
  );
}

function Ishikawa({ selected }) {
  const branches = [
    ["Main-d’œuvre", "fatigue · cadence"],
    ["Méthode", selected.method],
    ["Machine", "réglage · outil"],
    ["Matière", "poids · glisse tissu"],
    ["Milieu", "lumière · espace"],
  ];

  return (
    <Card>
      <h3 style={h3}>Ishikawa 5M · Cause racine qualité-ergo</h3>
      <svg viewBox="0 0 880 350" style={{ width: "100%", height: "auto" }}>
        <defs>
          <marker id="fish-sbm" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
            <path d="M0,0 L0,6 L9,3 z" fill={C.red} />
          </marker>
        </defs>
        <line x1="90" y1="175" x2="710" y2="175" stroke={C.red} strokeWidth="5" markerEnd="url(#fish-sbm)" />
        <ellipse cx="785" cy="175" rx="76" ry="48" fill="rgba(255,93,115,.12)" stroke={C.red} />
        <text x="785" y="170" textAnchor="middle" fill={C.ink} fontSize="14" fontWeight="950">Défaut</text>
        <text x="785" y="192" textAnchor="middle" fill={C.red} fontSize="13">+ TMS</text>

        {branches.map((b, i) => {
          const x = 165 + i * 108;
          const top = i % 2 === 0;

          return (
            <g key={b[0]}>
              <line x1={x} y1="175" x2={x + 82} y2={top ? 70 : 282} stroke={i === 1 ? C.lime : C.mint} strokeWidth="3" />
              <rect x={x - 18} y={top ? 22 : 280} width="164" height="56" rx="17" fill="rgba(255,255,255,.055)" stroke={i === 1 ? C.lime : C.line2} />
              <text x={x + 64} y={top ? 45 : 303} textAnchor="middle" fill={i === 1 ? C.lime : C.ink} fontSize="13" fontWeight="950">{b[0]}</text>
              <text x={x + 64} y={top ? 65 : 323} textAnchor="middle" fill={C.muted} fontSize="11">{b[1]}</text>
            </g>
          );
        })}

        <foreignObject x="92" y="214" width="540" height="70">
          <div style={{ color: C.muted, fontSize: 13, lineHeight: 1.45 }}>
            Cause active : <b style={{ color: C.ink }}>{selected.cause}</b>
          </div>
        </foreignObject>
      </svg>
    </Card>
  );
}

function LeanRoadmap({ progress }) {
  const steps = ["Define", "Measure", "Analyze", "Improve", "Control"];
  const active = Math.min(4, Math.floor(progress / 20));

  return (
    <Card>
      <h3 style={h3}>PDCA + DMAIC · Amélioration continue</h3>
      <div style={{ display: "grid", gridTemplateColumns: "250px 1fr", gap: 18, alignItems: "center" }}>
        <svg viewBox="0 0 260 260" style={{ width: "100%" }}>
          <circle cx="130" cy="130" r="82" fill="none" stroke={C.line} strokeWidth="26" />
          <path d="M130 48 A82 82 0 0 1 212 130" fill="none" stroke={C.lime} strokeWidth="26" strokeLinecap="round" />
          <path d="M212 130 A82 82 0 0 1 130 212" fill="none" stroke={C.mint} strokeWidth="26" strokeLinecap="round" />
          <path d="M130 212 A82 82 0 0 1 48 130" fill="none" stroke={C.amber} strokeWidth="26" strokeLinecap="round" />
          <path d="M48 130 A82 82 0 0 1 130 48" fill="none" stroke={C.cyan} strokeWidth="26" strokeLinecap="round" />
          <text x="130" y="122" textAnchor="middle" fill={C.ink} fontSize="28" fontWeight="950">PDCA</text>
          <text x="130" y="148" textAnchor="middle" fill={C.muted} fontSize="12">Plan · Do</text>
          <text x="130" y="168" textAnchor="middle" fill={C.muted} fontSize="12">Check · Act</text>
        </svg>

        <div style={{ display: "grid", gap: 12 }}>
          {steps.map((s, i) => (
            <div key={s} style={{ display: "grid", gridTemplateColumns: "80px 1fr 54px", gap: 10, alignItems: "center" }}>
              <div style={{ color: i <= active ? C.lime : C.muted, fontWeight: 950 }}>{s}</div>
              <div style={{ height: 12, borderRadius: 999, background: "rgba(255,255,255,.07)", overflow: "hidden" }}>
                <div
                  style={{
                    width: `${i < active ? 100 : i === active ? (progress % 20) * 5 : 0}%`,
                    height: "100%",
                    background: "linear-gradient(90deg, rgba(215,255,54,.95), rgba(99,255,210,.88))",
                  }}
                />
              </div>
              <div style={{ color: C.muted, fontSize: 12, textAlign: "right" }}>
                {i < active ? "100%" : i === active ? `${(progress % 20) * 5}%` : "0%"}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

function Criticality({ selected, setSelected }) {
  return (
    <Card>
      <h3 style={h3}>Matrice criticité · Fréquence × Gravité</h3>
      <svg viewBox="0 0 580 380" style={{ width: "100%", height: "auto" }}>
        <defs>
          <linearGradient id="risk-sbm" x1="0" x2="1">
            <stop offset="0%" stopColor={C.green} stopOpacity=".16" />
            <stop offset="55%" stopColor={C.amber} stopOpacity=".18" />
            <stop offset="100%" stopColor={C.red} stopOpacity=".24" />
          </linearGradient>
        </defs>
        <rect x="70" y="35" width="430" height="285" rx="22" fill="url(#risk-sbm)" stroke={C.line} />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <line x1={70 + i * 107.5} y1="35" x2={70 + i * 107.5} y2="320" stroke="rgba(255,255,255,.08)" />
            <line x1="70" y1={35 + i * 71.25} x2="500" y2={35 + i * 71.25} stroke="rgba(255,255,255,.08)" />
          </g>
        ))}

        {DEFECTS.map((d) => {
          const x = 70 + d.freq * 14;
          const y = 320 - d.sev * 2.75;
          const active = d.id === selected.id;

          return (
            <g key={d.id} onClick={() => setSelected(d)} style={{ cursor: "pointer" }}>
              <circle cx={x} cy={y} r={active ? 18 : 11} fill={active ? C.red : C.lime} opacity={active ? ".95" : ".65"} />
              <text x={x + 15} y={y - 12} fill={C.ink} fontSize="11" fontWeight="900">{d.freq}%</text>
            </g>
          );
        })}

        <text x="285" y="356" textAnchor="middle" fill={C.muted} fontSize="13">Fréquence défauts</text>
        <text x="18" y="178" transform="rotate(-90 18 178)" textAnchor="middle" fill={C.muted} fontSize="13">Gravité ergonomique</text>
      </svg>
    </Card>
  );
}

export default function QualityErgonomicsSBM() {
  const [activeFlow, setActiveFlow] = useState("approvisionnement");
  const [checked, setChecked] = useState({});
  const [selected, setSelected] = useState(DEFECTS[0]);
  const [target, setTarget] = useState(30);
  const [cost, setCost] = useState(1.8);
  const [progress, setProgress] = useState(48);
  const [activeQrqc, setActiveQrqc] = useState(2);

  const active = FLOW.find((f) => f.id === activeFlow) || FLOW[0];

  const data = useMemo(() => {
    const rows = FLOW.map((f) => {
      const total = f.checks.length;
      const done = f.checks.filter((_, i) => checked[f.id + "-" + i]).length;
      const completion = Math.round((done / total) * 100) || 0;
      const risk = Math.min(100, 100 - completion + 20);
      return { ...f, total, done, completion, risk };
    });

    const avg = Math.round(rows.reduce((s, r) => s + r.completion, 0) / rows.length);
    const risk = Math.round(rows.reduce((s, r) => s + r.risk, 0) / rows.length);
    const open = rows.reduce((s, r) => s + (r.total - r.done), 0);
    const weighted = Math.round(
      DEFECTS.reduce((s, d) => s + d.freq * d.sev, 0) / DEFECTS.reduce((s, d) => s + d.freq, 0)
    );
    const roi = Math.round(DEFECTS.reduce((s, d) => s + d.freq * d.sev * cost, 0) * (target / 100));
    return { rows, avg, risk, open, weighted, roi };
  }, [checked, target, cost]);

  const payload = {
    context: "SBM Qualité Produit Ergonomie intégrée",
    data,
    defects: DEFECTS,
    selected,
    checked,
    target,
    cost,
    progress,
    generatedAt: new Date().toISOString(),
  };

  function toggle(id, i) {
    setChecked((p) => ({ ...p, [id + "-" + i]: !p[id + "-" + i] }));
  }

  function exportJSON() {
    downloadFile("SBM_Quality_Ergo_Report.json", JSON.stringify(payload, null, 2), "application/json;charset=utf-8");
  }

  function exportExcel() {
    const rows = [
      ["Défaut", "Poste", "Fréquence", "Gravité", "Segment", "Cause", "Action", "Méthode"],
      ...DEFECTS.map((d) => [d.name, d.station, d.freq, d.sev, d.body, d.cause, d.action, d.method]),
    ];
    downloadFile(
      "SBM_Quality_Ergo_Report.csv",
      rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(";")).join("\n"),
      "text/csv;charset=utf-8"
    );
  }

  function exportWord() {
    downloadFile(
      "SBM_Quality_Ergo_Report.doc",
      `<html><meta charset="utf-8"><body><h1>SBM - Qualité Produit & Ergonomie intégrée</h1><p>Risque global ${data.risk}/100. Avancement ${data.avg}%.</p>${DEFECTS.map((d) => `<h2>${d.name}</h2><p>${d.station} - ${d.cause}</p><p><b>Action:</b> ${d.action}</p>`).join("")}</body></html>`,
      "application/msword;charset=utf-8"
    );
  }

  function exportPDF() {
    window.print();
  }

  return (
    <main style={S.page}>
      <div style={S.shell}>
        <header style={S.hero}>
          <div style={S.heroGlow} />
          <div style={S.heroContent}>
            <div>
              <p style={S.eyebrow}>SBM · Qualité Produit · Ergonomie intégrée</p>
              <h1 style={S.title}>Quality Ergonomics Intelligence</h1>
              <p style={S.sub}>
                Cockpit analytique réactif reliant défauts qualité, gestes réels, risques TMS,
                non-conformités, causes racines 5M, QRQC, actions correctives et ROI prévention.
              </p>
            </div>

            <div style={S.actions}>
              <button onClick={exportJSON} style={S.btn}>JSON</button>
              <button onClick={exportPDF} style={S.btn}>PDF</button>
              <button onClick={exportWord} style={S.btn}>Word</button>
              <button onClick={exportExcel} style={S.btn}>Excel</button>
            </div>
          </div>

          <div style={S.kpis}>
            <KPI label="Avancement" value={data.avg + "%"} note="Checklist validée" score={data.avg} />
            <KPI label="Risque Qualité-Ergo" value={data.risk + "/100"} note={riskLabel(data.risk)} score={data.risk} />
            <KPI label="Actions ouvertes" value={data.open} note="Points restants" score={100 - data.avg} />
            <KPI label="Gravité pondérée" value={data.weighted + "/100"} note="Défauts × fréquence" score={data.weighted} />
            <KPI label="ROI prédictif" value={data.roi + " u"} note="Gain potentiel" score={Math.min(100, data.roi / 55)} />
          </div>
        </header>

        <Card>
          <h3 style={h3}>Simulation prévention mesurable</h3>
          <div style={S.simGrid}>
            <label style={S.label}>
              Réduction cible défauts/TMS : <b>{target}%</b>
              <input type="range" min="0" max="80" value={target} onChange={(e) => setTarget(Number(e.target.value))} />
            </label>
            <label style={S.label}>
              Coût unitaire estimé : <b>{cost.toFixed(1)} unité / point défaut</b>
              <input type="range" min="0.5" max="5" step="0.1" value={cost} onChange={(e) => setCost(Number(e.target.value))} />
            </label>
            <label style={S.label}>
              Avancement DMAIC / QRQC : <b>{progress}%</b>
              <input type="range" min="0" max="100" value={progress} onChange={(e) => setProgress(Number(e.target.value))} />
            </label>
          </div>
        </Card>

        <div style={S.two}>
          <Sipoc />
          <Pareto selected={selected} setSelected={setSelected} />
        </div>

        <div style={S.two}>
          <Ishikawa selected={selected} />
          <LeanRoadmap progress={progress} />
        </div>

        <Card>
          <h3 style={h3}>Flux QRQC actif · Sélection étape terrain</h3>
          <div style={S.flowGrid}>
            {data.rows.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setActiveFlow(r.id)}
                style={{
                  ...S.flowBtn,
                  borderColor: activeFlow === r.id ? C.lime : C.line,
                  background: activeFlow === r.id ? "rgba(215,255,54,.12)" : "rgba(255,255,255,.045)",
                }}
              >
                <div style={{ fontSize: 24, fontWeight: 950 }}>{r.completion}%</div>
                <div style={{ color: riskColor(r.risk), fontWeight: 950 }}>{riskLabel(r.risk)}</div>
                <div style={{ marginTop: 8, fontWeight: 900 }}>{r.name}</div>
                <div style={{ color: C.soft, fontSize: 12, lineHeight: 1.35 }}>{r.desc}</div>
              </button>
            ))}
          </div>
        </Card>

        <div style={S.twoUneven}>
          <Card>
            <h3 style={h3}>Checklist active · {active.name}</h3>
            <div style={{ display: "grid", gap: 10 }}>
              {active.checks.map((item, i) => {
                const key = active.id + "-" + i;
                return (
                  <label
                    key={item}
                    style={{
                      ...S.check,
                      background: checked[key] ? "rgba(215,255,54,.12)" : "rgba(255,255,255,.045)",
                      borderColor: checked[key] ? C.line : "rgba(255,255,255,.10)",
                    }}
                  >
                    <input type="checkbox" checked={!!checked[key]} onChange={() => toggle(active.id, i)} />
                    <span>{item}</span>
                  </label>
                );
              })}
            </div>
          </Card>

          <Card>
            <h3 style={h3}>Diagnostic défaut sélectionné</h3>
            <div style={S.diagnostic}>
              <div>
                <div style={{ ...S.pill, color: riskColor(selected.sev), borderColor: riskColor(selected.sev) }}>
                  {riskLabel(selected.sev)}
                </div>
                <h2 style={S.defectTitle}>{selected.name}</h2>
                <p style={p}><b>Poste :</b> {selected.station}</p>
                <p style={p}><b>Fréquence :</b> {selected.freq}% · <b>Gravité :</b> {selected.sev}/100</p>
                <p style={p}><b>Segment corporel :</b> {selected.body}</p>
                <p style={p}><b>Cause ergonomique :</b> {selected.cause}</p>
                <p style={p}><b>Méthode :</b> {selected.method}</p>
                <p style={p}><b>Action corrective :</b> {selected.action}</p>
                <p style={p}><b>Prévention :</b> {selected.prevention}</p>
              </div>

              <div style={{ ...S.bigGauge, background: `conic-gradient(${riskColor(selected.sev)} ${selected.sev * 3.6}deg, rgba(255,255,255,.08) 0deg)` }}>
                <div style={S.bigGaugeInner}>
                  <strong>{selected.sev}</strong>
                  <span>gravité</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div style={S.twoUnevenReverse}>
          <Criticality selected={selected} setSelected={setSelected} />

          <Card>
            <h3 style={h3}>QRQC dynamique · Détection → Action → Standardisation</h3>
            <div style={S.qrqc}>
              {QRQC.map((step, i) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => setActiveQrqc(i)}
                  style={{
                    ...S.qrqcStep,
                    borderColor: i <= activeQrqc ? C.lime : C.line,
                    background: i <= activeQrqc ? "rgba(215,255,54,.12)" : "rgba(255,255,255,.045)",
                  }}
                >
                  <b>{i + 1}</b>
                  <span>{step}</span>
                </button>
              ))}
            </div>
          </Card>
        </div>

        <Card>
          <h3 style={h3}>Cartographie défaut qualité ↔ cause ergonomique ↔ action</h3>
          <div style={{ overflowX: "auto" }}>
            <table style={S.table}>
              <thead>
                <tr>
                  {["Défaut", "Poste", "Fréq.", "Gravité", "Segment", "Cause ergonomique", "Méthode", "Action"].map((x) => (
                    <th key={x} style={S.th}>{x}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DEFECTS.map((d) => (
                  <tr
                    key={d.id}
                    onClick={() => setSelected(d)}
                    style={{
                      cursor: "pointer",
                      background: selected.id === d.id ? "rgba(215,255,54,.12)" : "rgba(255,255,255,.045)",
                    }}
                  >
                    <td style={S.td}>{d.name}</td>
                    <td style={S.td}>{d.station}</td>
                    <td style={S.td}>{d.freq}%</td>
                    <td style={{ ...S.td, color: riskColor(d.sev), fontWeight: 950 }}>{d.sev}/100</td>
                    <td style={S.td}>{d.body}</td>
                    <td style={S.td}>{d.cause}</td>
                    <td style={S.td}>{d.method}</td>
                    <td style={S.td}>{d.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <h3 style={h3}>Insertion rapport global ErgoAI_TMS</h3>
          <p style={p}>
            Chapitre prêt à intégrer après “Analyse prescrit/réel” et avant “Plan d’actions prévention”.
            Figures incluses : SIPOC, Pareto, Ishikawa 5M, PDCA, DMAIC, matrice criticité,
            fiche NC Qualité–TMS, tableau défaut ↔ cause ↔ action, ROI prévention et checklist terrain validée.
          </p>
        </Card>
      </div>
    </main>
  );
}

const h3 = { margin: "0 0 14px", fontSize: 18, letterSpacing: "-.02em" };
const p = { color: C.muted, lineHeight: 1.6, margin: "7px 0" };

const S = {
  page: {
    minHeight: "100vh",
    padding: 24,
    color: C.ink,
    background:
      "radial-gradient(circle at 0% 0%, rgba(215,255,54,.14), transparent 32%), radial-gradient(circle at 100% 0%, rgba(99,255,210,.12), transparent 30%), linear-gradient(135deg, #06110f, #0b1714 52%, #050d0c)",
    fontFamily: "Inter, ui-sans-serif, system-ui, Segoe UI, Arial, sans-serif",
  },
  shell: { maxWidth: 1500, margin: "0 auto", display: "grid", gap: 18 },
  hero: {
    border: `1px solid ${C.line}`,
    borderRadius: 36,
    padding: 26,
    background: "linear-gradient(135deg, rgba(15,38,32,.95), rgba(6,17,15,.88))",
    boxShadow: "0 34px 120px rgba(0,0,0,.42)",
    position: "relative",
    overflow: "hidden",
  },
  heroGlow: {
    position: "absolute",
    right: -90,
    top: -120,
    width: 360,
    height: 360,
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(215,255,54,.22), transparent 64%)",
  },
  heroContent: { position: "relative", zIndex: 1, display: "flex", justifyContent: "space-between", gap: 18, flexWrap: "wrap" },
  eyebrow: { margin: 0, color: C.lime, fontWeight: 950, letterSpacing: ".08em", textTransform: "uppercase", fontSize: 12 },
  title: { margin: "10px 0 8px", fontSize: "clamp(36px, 5vw, 76px)", lineHeight: .9, letterSpacing: "-.065em" },
  sub: { margin: 0, maxWidth: 980, color: C.muted, lineHeight: 1.65 },
  actions: { display: "flex", gap: 10, alignItems: "flex-start", flexWrap: "wrap" },
  btn: {
    border: `1px solid ${C.line}`,
    color: C.ink,
    background: "rgba(255,255,255,.055)",
    borderRadius: 999,
    padding: "10px 14px",
    fontWeight: 900,
    cursor: "pointer",
  },
  kpis: { marginTop: 20, display: "grid", gridTemplateColumns: "repeat(5, minmax(150px,1fr))", gap: 14 },
  simGrid: { display: "grid", gridTemplateColumns: "repeat(3, minmax(180px, 1fr))", gap: 18 },
  label: { display: "grid", gap: 9, color: C.muted, fontWeight: 850 },
  two: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 },
  twoUneven: { display: "grid", gridTemplateColumns: "420px 1fr", gap: 18 },
  twoUnevenReverse: { display: "grid", gridTemplateColumns: "520px 1fr", gap: 18 },
  flowGrid: { display: "grid", gridTemplateColumns: "repeat(7, minmax(118px, 1fr))", gap: 12 },
  flowBtn: {
    textAlign: "left",
    border: `1px solid ${C.line}`,
    color: C.ink,
    borderRadius: 22,
    padding: 14,
    cursor: "pointer",
    minHeight: 128,
  },
  check: {
    display: "flex",
    gap: 10,
    alignItems: "center",
    padding: 12,
    borderRadius: 16,
    border: "1px solid rgba(255,255,255,.10)",
    color: C.muted,
    cursor: "pointer",
    fontWeight: 750,
  },
  diagnostic: { display: "grid", gridTemplateColumns: "1fr 210px", gap: 18, alignItems: "center" },
  pill: { display: "inline-flex", border: "1px solid", borderRadius: 999, padding: "8px 12px", fontWeight: 950 },
  defectTitle: { margin: "12px 0 8px", fontSize: 34 },
  bigGauge: { height: 210, borderRadius: "50%", display: "grid", placeItems: "center" },
  bigGaugeInner: {
    width: 152,
    height: 152,
    borderRadius: "50%",
    background: C.bg,
    display: "grid",
    placeItems: "center",
    textAlign: "center",
  },
  qrqc: { display: "grid", gridTemplateColumns: "repeat(7, minmax(100px, 1fr))", gap: 12 },
  qrqcStep: {
    border: `1px solid ${C.line}`,
    color: C.ink,
    borderRadius: 20,
    padding: 14,
    minHeight: 104,
    display: "grid",
    gap: 8,
    textAlign: "left",
    cursor: "pointer",
  },
  table: { width: "100%", borderCollapse: "separate", borderSpacing: "0 10px", minWidth: 1080 },
  th: { textAlign: "left", color: C.muted, fontSize: 12, padding: "0 10px" },
  td: {
    padding: "13px 10px",
    color: C.muted,
    fontSize: 13,
    borderTop: `1px solid ${C.line}`,
    borderBottom: `1px solid ${C.line}`,
  },
};

