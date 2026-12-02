"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React, { useMemo, useState } from "react";

const SECTIONS = [
  {
    id: "executive",
    n: "01",
    family: "Direction",
    title: "Résumé exécutif",
    score: 94,
    confidence: 93,
    kpi: "Santé · qualité · performance",
    summary: "Vision globale du système ErgoAI_TMS pour SBM Tunisie : diagnostic TMS, écarts prescrit/réel, qualité produit, QRQC, ambiances physiques, questionnaires terrain et ROI prévention.",
    findings: [
      "Les défauts qualité, les écarts de temps et les TMS doivent être analysés ensemble.",
      "Les postes prioritaires sont coupe textile, assemblage, finition, repassage et emballage.",
      "Le rapport doit guider la décision : observer → mesurer → diagnostiquer → agir → vérifier."
    ],
    actions: [
      "Déclencher QRQC dès qu’un défaut qualité est associé à une contrainte TMS.",
      "Prioriser les actions avec un score fréquence × gravité.",
      "Suivre les preuves avant/après dans chaque chapitre du rapport global."
    ]
  },
  {
    id: "ast",
    n: "02",
    family: "Méthodologie",
    title: "AST · Analyse de Situation de Travail",
    score: 89,
    confidence: 91,
    kpi: "Tâches · opérations · conditions",
    summary: "Décomposition scientifique du poste : tâches, opérations, conditions, fréquence, complexité, importance, performance et compétences.",
    findings: [
      "L’AST rend visibles les ajustements non prescrits.",
      "Elle relie la fiche d’opération au travail réel observé.",
      "Elle structure le mémoire et le diagnostic ergonomique."
    ],
    actions: [
      "Créer une fiche AST par poste SBM.",
      "Associer chaque opération à un temps, un risque et un indicateur qualité.",
      "Ajouter fréquence, complexité et importance."
    ]
  },
  {
    id: "time",
    n: "03",
    family: "Performance",
    title: "Prescrit / Réel · Chronoanalyse",
    score: 87,
    confidence: 90,
    kpi: "Secondes · écarts · cadence",
    summary: "Analyse des écarts entre temps prescrits et temps réels pour chaque sous-tâche.",
    findings: [
      "Les écarts majeurs apparaissent sur étalement, mesure, contrôle qualité, droit fil, coupe et pliage.",
      "La variabilité matière et la fatigue augmentent les temps réels.",
      "Un écart supérieur à +10 secondes doit devenir un signal d’analyse."
    ],
    actions: [
      "Chronométrer 3 à 5 cycles par poste.",
      "Calculer performance = prescrit / réel × 100.",
      "Relier chaque dérive à une cause 5M."
    ]
  },
  {
    id: "tms",
    n: "04",
    family: "Santé",
    title: "TMS · RULA · REBA · OCRA",
    score: 85,
    confidence: 89,
    kpi: "Dos · épaules · poignets · cou",
    summary: "Évaluation biomécanique des postures, répétitivité, efforts, segments corporels et fatigue cumulative.",
    findings: [
      "Les segments les plus exposés sont dos, épaules, poignets, cou et avant-bras.",
      "Les tâches critiques sont manutention rouleau, étalement, coupe, pliage et évacuation.",
      "Le risque est cumulatif : posture + répétitivité + effort + cadence."
    ],
    actions: [
      "Réduire flexion tronc et portée bras.",
      "Adapter hauteur table, outils et supports.",
      "Introduire micro-pauses et rotation de tâches."
    ]
  },
  {
    id: "quality",
    n: "05",
    family: "Qualité",
    title: "Qualité Produit & Ergonomie intégrée",
    score: 91,
    confidence: 92,
    kpi: "QRQC · NC · défauts · actions",
    summary: "Lien intelligent défaut qualité ↔ geste réel ↔ segment corporel ↔ TMS ↔ écart prescrit/réel ↔ action corrective.",
    findings: [
      "Dimension incorrecte, couture irrégulière, plis mal formés et retouches répétées sont critiques.",
      "Un défaut qualité peut signaler fatigue, posture contrainte ou méthode instable.",
      "Le QRQC ergonomique traite qualité et santé dans une même boucle corrective."
    ],
    actions: [
      "Créer une fiche NC Qualité–TMS.",
      "Associer chaque défaut à un poste, un segment et un indicateur.",
      "Utiliser 5M, 5 Pourquoi, PDCA et DMAIC."
    ]
  },
  {
    id: "wrist",
    n: "06",
    family: "Biomécanique",
    title: "Main · Poignet · Canal carpien",
    score: 78,
    confidence: 84,
    kpi: "Canal carpien · tendons · ulnaire",
    summary: "Cartographie des zones de pression mécanique lors de l’usage d’outils manuels : canal carpien, tendons, tabatière anatomique, zone ulnaire et radiale.",
    findings: [
      "Les flexions/extensions répétées augmentent la compression du canal carpien.",
      "La force de préhension sollicite tendons et articulations.",
      "Coupe, agrafage, marquage et manipulation fine doivent être suivis."
    ],
    actions: [
      "Maintenir poignet neutre.",
      "Réduire force de préhension.",
      "Adapter outils et pauses courtes."
    ]
  },
  {
    id: "environment",
    n: "07",
    family: "Milieu",
    title: "Ambiances physiques industrielles",
    score: 82,
    confidence: 83,
    kpi: "Lux · température · bruit · espace",
    summary: "Analyse des facteurs environnementaux qui influencent fatigue, qualité, posture et performance.",
    findings: [
      "Un éclairage insuffisant augmente fatigue visuelle et erreurs dimensionnelles.",
      "Le froid peut accentuer crispation, douleur main/poignet et raideur.",
      "L’encombrement augmente torsions, déplacements et manutentions."
    ],
    actions: [
      "Cartographier lux/température par zone.",
      "Relier ambiances aux défauts qualité.",
      "Créer alertes environnementales dans le cockpit."
    ]
  },
  {
    id: "roi",
    n: "08",
    family: "ROI",
    title: "ROI Prévention",
    score: 80,
    confidence: 82,
    kpi: "Coût défaut · temps · santé",
    summary: "Estimation des coûts cachés : retouches, rebuts, ralentissements, micro-arrêts, fatigue, absentéisme et gains prévention.",
    findings: [
      "Les retouches et rebuts créent un coût qualité direct.",
      "Les écarts de temps créent un coût performance indirect.",
      "Le ROI devient fiable avec une mesure avant/après."
    ],
    actions: [
      "Calculer coût minute perdue × fréquence.",
      "Mesurer baisse retouches après action.",
      "Créer un indicateur Return on Prevention mensuel."
    ]
  }
];

const DEFECTS = [
  ["Dimension incorrecte", "Coupe textile", 28, 92, "Dos · Épaules · Cou", "Flexion tronc / fatigue visuelle", "Table réglable + contrôle dimensionnel"],
  ["Couture irrégulière", "Assemblage", 22, 86, "Poignet · Doigts · Cou", "Fatigue poignet / cadence", "Support avant-bras + rotation tâche"],
  ["Plis mal formés", "Finition", 18, 78, "Main · Épaule · Cou", "Gestes fins répétitifs", "Standard visuel + formation"],
  ["Tache / salissure", "Repassage", 13, 70, "Épaules · Dos", "Manipulation excessive", "Flux propre-sale + chariot adapté"],
  ["Mauvais emballage", "Emballage", 11, 66, "Dos · Genoux · Épaules", "Hauteur table / manque espace", "Réorganisation poste"],
  ["Retouche répétée", "Tous postes", 8, 95, "Fatigue globale", "Surcharge + pression cadence", "QRQC + DMAIC"]
];

function color(v) {
  if (v >= 90) return "#9EEA2F";
  if (v >= 84) return "#38BDF8";
  if (v >= 78) return "#FACC15";
  return "#FB7185";
}

function tone(v) {
  if (v >= 90) return "Stratégique";
  if (v >= 84) return "Élevé";
  if (v >= 78) return "À consolider";
  return "À surveiller";
}

function download(name, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ExecutiveReportingSBM() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [activeId, setActiveId] = useState("executive");
  const active = SECTIONS.find((s) => s.id === activeId) || SECTIONS[0];

  const metrics = useMemo(() => {
    const score = Math.round(SECTIONS.reduce((s, x) => s + x.score, 0) / SECTIONS.length);
    const confidence = Math.round(SECTIONS.reduce((s, x) => s + x.confidence, 0) / SECTIONS.length);
    const risk = Math.round(DEFECTS.reduce((s, d) => s + d[2] * d[3], 0) / DEFECTS.reduce((s, d) => s + d[2], 0));
    const critical = DEFECTS.filter((d) => d[3] >= 85).length;
    return { score, confidence, risk, critical };
  }, []);

  const report = { company: "SBM Tunisie", generatedAt: new Date().toISOString(), metrics, sections: SECTIONS, defects: DEFECTS };

  function exportJSON() {
    download("SBM_Global_Executive_Report.json", JSON.stringify(report, null, 2), "application/json;charset=utf-8");
  }

  function exportExcel() {
    const rows = [
      ["Section", "Famille", "Score", "Confiance", "KPI", "Résumé", "Constats", "Actions"],
      ...SECTIONS.map((s) => [s.title, s.family, s.score, s.confidence, s.kpi, s.summary, s.findings.join(" | "), s.actions.join(" | ")]),
      [],
      ["Défaut", "Poste", "Fréquence", "Gravité", "Segment", "Cause", "Action"],
      ...DEFECTS
    ];
    download("SBM_Global_Executive_Report.csv", rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(";")).join("\n"), "text/csv;charset=utf-8");
  }

  function exportWord() {
    const html = `
      <html><head><meta charset="utf-8"></head>
      <body style="font-family:Times New Roman,serif">
        <h1>SBM Tunisie - Rapport global ErgoAI_TMS</h1>
        <p><b>Score global :</b> ${metrics.score}/100</p>
        <p><b>Confiance :</b> ${metrics.confidence}%</p>
        ${SECTIONS.map((s) => `
          <h2>${s.n}. ${s.title}</h2>
          <p><b>Score :</b> ${s.score}/100 · <b>KPI :</b> ${s.kpi}</p>
          <p>${s.summary}</p>
          <h3>Constats</h3><ul>${s.findings.map((x) => `<li>${x}</li>`).join("")}</ul>
          <h3>Actions</h3><ul>${s.actions.map((x) => `<li>${x}</li>`).join("")}</ul>
        `).join("")}
      </body></html>`;
    download("SBM_Global_Executive_Report.doc", html, "application/msword;charset=utf-8");
  }

  return (
    <main className="page">
      <style>{`
        *{box-sizing:border-box}
        body{margin:0}
        .page{min-height:100vh;background:#060910;color:#F8FAFC;font-family:Inter,Segoe UI,Arial,sans-serif;padding:24px}
        .shell{max-width:1580px;margin:0 auto}
        .cover{position:relative;overflow:hidden;display:grid;grid-template-columns:260px 1fr;gap:28px;align-items:center;padding:34px;border-radius:38px;background:linear-gradient(135deg,#111827,#050816 60%,#111827);border:1px solid rgba(158,234,47,.28);box-shadow:0 35px 120px rgba(0,0,0,.48);margin-bottom:18px}
        .cover:before{content:"";position:absolute;inset:-40%;background:radial-gradient(circle at 20% 20%,rgba(158,234,47,.18),transparent 28%),radial-gradient(circle at 80% 30%,rgba(56,189,248,.18),transparent 28%);pointer-events:none}
        .cover>*{position:relative;z-index:1}
        .logoBox{height:185px;border-radius:32px;background:#fff;display:grid;place-items:center;padding:20px;box-shadow:0 22px 70px rgba(255,255,255,.10)}
        .logo{max-width:100%;max-height:145px;object-fit:contain}
        .eyebrow{margin:0 0 8px;color:#9EEA2F;text-transform:uppercase;letter-spacing:.16em;font-size:12px;font-weight:950}
        h1{font-size:clamp(46px,5vw,78px);line-height:.9;margin:0 0 14px}
        .sub{max-width:1020px;color:rgba(248,250,252,.78);font-size:17px;line-height:1.7}
        .exports{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
        .btn{border:1px solid rgba(158,234,47,.45);background:rgba(158,234,47,.12);color:#9EEA2F;border-radius:16px;padding:12px 18px;font-weight:950;cursor:pointer}
        .kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:18px}
        .kpi{padding:18px;border-radius:26px;background:rgba(15,23,42,.82);border:1px solid rgba(255,255,255,.12);box-shadow:0 20px 70px rgba(0,0,0,.28)}
        .kpi span{display:block;color:rgba(248,250,252,.62);font-size:13px}.kpi strong{display:block;font-size:30px;margin-top:6px}.kpi small{color:rgba(248,250,252,.55)}
        .toc{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin-bottom:18px}
        .toc button{min-height:124px;border-radius:24px;text-align:left;padding:16px;background:rgba(15,23,42,.78);border:1px solid rgba(255,255,255,.12);color:#fff;cursor:pointer;transition:.15s}
        .toc button:hover{transform:translateY(-2px)}
        .toc .num{font-weight:950;color:#9EEA2F}.toc strong{display:block;margin:8px 0;font-size:17px}.toc small{color:rgba(248,250,252,.62)}
        .grid2{display:grid;grid-template-columns:1.1fr .9fr;gap:18px;margin-bottom:18px}
        .panel{border-radius:30px;padding:22px;background:rgba(15,23,42,.82);border:1px solid rgba(255,255,255,.12);box-shadow:0 26px 85px rgba(0,0,0,.33);overflow:hidden}
        .panelTitle{margin:0 0 16px;color:#9EEA2F;text-transform:uppercase;letter-spacing:.14em;font-size:12px;font-weight:950}
        .flow{display:grid;grid-template-columns:repeat(7,1fr);gap:10px}.flow div{min-height:110px;border-radius:22px;background:rgba(158,234,47,.10);border:1px solid rgba(158,234,47,.25);display:grid;place-items:center;text-align:center;padding:10px}
        .svg{width:100%;height:250px;background:rgba(2,6,23,.35);border-radius:22px;border:1px solid rgba(255,255,255,.10)}
        .layout{display:grid;grid-template-columns:390px minmax(0,1fr);gap:18px;margin-bottom:18px}
        .side{display:grid;gap:10px}.side button{border-radius:20px;background:rgba(15,23,42,.78);border:1px solid rgba(255,255,255,.12);color:#fff;text-align:left;padding:14px;cursor:pointer}
        .track{height:9px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:8px}.fill{height:100%;border-radius:999px}
        .activeTitle{font-size:40px;line-height:1.05;margin:0 0 12px}.summary{font-size:17px;line-height:1.72;color:rgba(248,250,252,.78)}
        .metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:18px 0}.metric{border-radius:18px;padding:14px;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.10)}.metric span{display:block;color:rgba(248,250,252,.62);font-size:12px}.metric strong{display:block;margin-top:6px}
        .cols{display:grid;grid-template-columns:1fr 1fr;gap:18px}li{line-height:1.65;margin-bottom:8px;color:rgba(248,250,252,.78)}
        .lean{display:grid;grid-template-columns:210px 1fr;gap:20px;align-items:center}.cycle{width:190px;height:190px;border-radius:50%;display:grid;place-items:center;text-align:center;background:conic-gradient(#9EEA2F,#38BDF8,#A78BFA,#9EEA2F);color:#020617;font-weight:950}.pipe{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.pipe span{border-radius:16px;background:rgba(56,189,248,.10);border:1px solid rgba(56,189,248,.25);padding:18px;text-align:center;font-weight:900}
        .pareto{margin-bottom:14px}.paretoTop{display:flex;justify-content:space-between;font-size:13px;color:rgba(248,250,252,.72)}
        .matrix{position:relative;height:330px;border-radius:24px;background:linear-gradient(180deg,rgba(251,113,133,.22),rgba(250,204,21,.12),rgba(56,217,150,.10));border:1px solid rgba(255,255,255,.12);overflow:hidden}.dot{position:absolute;transform:translate(-50%,50%);padding:8px 10px;border-radius:999px;color:#020617;font-size:12px;font-weight:950}
        table{width:100%;min-width:1150px;border-collapse:separate;border-spacing:0 8px;font-size:13px}th{text-align:left;color:#9EEA2F;padding:8px}td{background:rgba(255,255,255,.055);padding:11px;border-top:1px solid rgba(255,255,255,.08);border-bottom:1px solid rgba(255,255,255,.08);color:rgba(248,250,252,.82)}
        @media(max-width:1000px){.cover,.grid2,.layout,.cols{grid-template-columns:1fr}.kpis,.metrics{grid-template-columns:repeat(2,1fr)}.flow{grid-template-columns:repeat(2,1fr)}}
        @media print{.page{background:#fff!important;color:#111!important}.exports,button{display:none!important}.cover,.panel,.kpi{box-shadow:none!important;break-inside:avoid}.grid2,.layout,.cols{grid-template-columns:1fr!important}table{font-size:10px!important;min-width:0!important}td,th{padding:5px!important;color:#111!important}}
      `}</style>

      <section className="shell">
        <header className="cover">
          <div className="logoBox">
            <img className="logo" src="/brand/sbm-logo.png" alt="SBM logo" />
          </div>
          <div>
            <p className="eyebrow">SBM Tunisie · ErgoAI_TMS · Global Executive Report</p>
            <h1>Ergonomics Intelligence Report</h1>
            <p className="sub">
              Rapport global scientifique, actif et exploitable : AST, prescrit/réel, TMS, qualité produit,
              biomécanique main-poignet, ambiances physiques, ROI prévention, QRQC et exports multi-formats.
            </p>
            <div className="exports">
              <button className="btn" onClick={() => window.print()}>PDF</button>
              <button className="btn" onClick={exportWord}>Word</button>
              <button className="btn" onClick={exportExcel}>Excel</button>
              <button className="btn" onClick={exportJSON}>JSON</button>
            </div>
          </div>
        </header>

        <section className="kpis">
          <KPI label="Score global" value={`${metrics.score}/100`} note={tone(metrics.score)} accent={color(metrics.score)} />
          <KPI label="Confiance" value={`${metrics.confidence}%`} note="Données consolidées" accent="#38BDF8" />
          <KPI label="Risque pondéré" value={`${metrics.risk}/100`} note="Fréquence × gravité" accent={color(metrics.risk)} />
          <KPI label="Défauts critiques" value={metrics.critical} note="Priorités QRQC" accent="#FACC15" />
        </section>

        <section className="toc">
          {SECTIONS.map((s) => (
            <button key={s.id} onClick={() => setActiveId(s.id)} style={{ borderColor: activeId === s.id ? color(s.score) : "rgba(255,255,255,.12)" }}>
              <span className="num">{s.n}</span>
              <strong>{s.title}</strong>
              <small>{s.family} · {s.kpi}</small>
            </button>
          ))}
        </section>

        <section className="grid2">
          <Panel title="Chaîne analytique globale">
            <div className="flow">{["AST","Prescrit/Réel","TMS","Qualité","QRQC","ROI","Rapport"].map((x,i)=><div key={x}><b>{i+1}</b><span>{x}</span></div>)}</div>
          </Panel>
          <Panel title="Ishikawa 5M">
            <Fishbone />
          </Panel>
        </section>

        <section className="grid2">
          <Panel title="PDCA + DMAIC">
            <div className="lean"><div className="cycle">PDCA<br/>Plan · Do<br/>Check · Act</div><div className="pipe">{["Define","Measure","Analyze","Improve","Control"].map(x=><span key={x}>{x}</span>)}</div></div>
          </Panel>
          <Panel title="Body map TMS">
            {["Dos 92","Épaules 86","Poignets 88","Cou 78","Fatigue 95"].map(x=>{const v=Number(x.split(" ")[1]);return <div className="pareto" key={x}><div className="paretoTop"><span>{x}</span><b>{v}/100</b></div><div className="track"><div className="fill" style={{width:v+"%",background:color(v)}}/></div></div>})}
          </Panel>
        </section>

        <section className="layout">
          <aside className="side">
            {SECTIONS.map((s)=><button key={s.id} onClick={()=>setActiveId(s.id)}><strong>{s.n}. {s.title}</strong><small>{s.kpi}</small><div className="track"><div className="fill" style={{width:s.score+"%",background:color(s.score)}}/></div></button>)}
          </aside>

          <Panel title={`Chapitre actif · ${active.n}`}>
            <h2 className="activeTitle">{active.title}</h2>
            <p className="summary">{active.summary}</p>
            <div className="metrics">
              <Metric label="Score" value={`${active.score}/100`} accent={color(active.score)} />
              <Metric label="Confiance" value={`${active.confidence}%`} accent="#38BDF8" />
              <Metric label="Famille" value={active.family} accent="#9EEA2F" />
              <Metric label="KPI" value={active.kpi} accent="#FACC15" />
            </div>
            <div className="cols">
              <div><h3>Informations fiables</h3><ul>{active.findings.map(x=><li key={x}>{x}</li>)}</ul></div>
              <div><h3>Actions / décisions</h3><ul>{active.actions.map(x=><li key={x}>{x}</li>)}</ul></div>
            </div>
          </Panel>
        </section>

        <section className="grid2">
          <Panel title="Pareto défauts qualité">
            {DEFECTS.map(d=><div className="pareto" key={d[0]}><div className="paretoTop"><span>{d[0]}</span><b>{d[2]}%</b></div><div className="track"><div className="fill" style={{width:d[2]*3+"%",background:color(d[3])}}/></div></div>)}
          </Panel>
          <Panel title="Matrice gravité × fréquence">
            <div className="matrix">{DEFECTS.map(d=><span key={d[0]} className="dot" style={{left:d[2]*3+"%",bottom:d[3]+"%",background:color(d[3])}}>{d[2]}%</span>)}</div>
          </Panel>
        </section>

        <Panel title="Matrice défaut qualité ↔ cause ergonomique ↔ action">
          <div style={{overflowX:"auto"}}>
            <table>
              <thead><tr><th>Défaut</th><th>Poste</th><th>Fréq.</th><th>Gravité</th><th>Segment</th><th>Cause</th><th>Action</th></tr></thead>
              <tbody>{DEFECTS.map(r=><tr key={r[0]}>{r.map((x,i)=><td key={i}>{i===0?<b>{x}</b>:x}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </Panel>
      </section>
    </main>
  );
}

function KPI({label,value,note,accent}) {
  return <article className="kpi"><span>{label}</span><strong style={{color:accent}}>{value}</strong><small>{note}</small></article>;
}

function Metric({label,value,accent}) {
  return <div className="metric"><span>{label}</span><strong style={{color:accent}}>{value}</strong></div>;
}

function Panel({title,children}) {
  return <article className="panel"><p className="panelTitle">{title}</p>{children}</article>;
}

function Fishbone() {
  return <svg viewBox="0 0 760 270" className="svg">
    <line x1="80" y1="135" x2="650" y2="135" stroke="#9EEA2F" strokeWidth="4"/>
    <polygon points="650,135 610,110 610,160" fill="#9EEA2F"/>
    {["Main-d’œuvre","Méthode","Machine","Matière","Milieu"].map((m,i)=><g key={m}>
      <line x1={180+i*90} y1="135" x2={130+i*90} y2={i%2?220:55} stroke="#38BDF8" strokeWidth="3"/>
      <text x={78+i*92} y={i%2?240:45} fill="#F8FAFC" fontSize="16">{m}</text>
    </g>)}
    <text x="660" y="142" fill="#F8FAFC">Défaut + TMS</text>
  </svg>;
}

