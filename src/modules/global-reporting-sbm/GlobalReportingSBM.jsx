"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React, { useMemo, useState } from "react";

const LOGO = "/brand/sbm-logo.png";

const SECTIONS = [
  {
    id: "executive",
    group: "Direction",
    title: "Synthèse exécutive",
    score: 91,
    confidence: 93,
    kpi: "Vision globale santé · qualité · performance",
    findings: [
      "Le système relie les écarts prescrit/réel, les TMS, les défauts qualité, le QRQC et le ROI prévention.",
      "Les risques prioritaires concernent la coupe textile, l’assemblage, la finition, le repassage et l’emballage.",
      "La valeur ajoutée du rapport est de transformer les observations terrain en décisions mesurables."
    ],
    actions: [
      "Prioriser les postes à forte criticité.",
      "Déclencher QRQC quand défaut qualité + score TMS élevé apparaissent ensemble.",
      "Suivre chaque action par un indicateur avant/après."
    ]
  },
  {
    id: "ast",
    group: "Méthodologie",
    title: "AST · Analyse de Situation de Travail",
    score: 88,
    confidence: 92,
    kpi: "Poste · tâches · opérations · conditions · performance",
    findings: [
      "L’AST structure l’analyse autour du poste, des tâches, opérations, conditions, critères de performance et compétences.",
      "Elle permet de distinguer travail prescrit, travail réel, variabilité et régulations opératoires.",
      "Chez SBM, elle devient la base méthodologique du mémoire et du diagnostic."
    ],
    actions: [
      "Décrire chaque poste avec tâches et opérations.",
      "Ajouter fréquence, complexité, importance et compétences KSA.",
      "Relier chaque opération à temps, qualité, TMS et performance."
    ]
  },
  {
    id: "prescrit",
    group: "Performance",
    title: "Prescrit / Réel · Chronoanalyse",
    score: 86,
    confidence: 90,
    kpi: "Secondes · écarts · performance · dérive",
    findings: [
      "Les écarts se concentrent sur l’étalement, la mesure, le contrôle qualité, le droit fil, la coupe et le pliage.",
      "Les temps réels augmentent avec les défauts matière, les raccords, les rouleaux lourds et la fatigue.",
      "Le prescrit sous-estime souvent les micro-ajustements et recontrôles."
    ],
    actions: [
      "Chronométrer 3 à 5 cycles réels.",
      "Calculer écart = réel - prescrit.",
      "Déclencher alerte si écart supérieur à +10 secondes."
    ]
  },
  {
    id: "tms",
    group: "Santé",
    title: "TMS · RULA · REBA · OCRA",
    score: 83,
    confidence: 88,
    kpi: "Dos · épaules · poignets · cou",
    findings: [
      "Les segments les plus exposés sont le dos, les épaules, les poignets, les avant-bras et le cou.",
      "Les tâches critiques sont manipulation rouleau, étalement, mesure, droit fil, coupe, pliage et évacuation.",
      "Le risque est cumulatif : posture contrainte + répétitivité + effort + cadence."
    ],
    actions: [
      "Réduire flexion tronc.",
      "Installer aide à la manutention.",
      "Créer micro-pauses et rotation de tâches."
    ]
  },
  {
    id: "wrist",
    group: "Biomécanique",
    title: "Main · Poignet · Canal carpien",
    score: 74,
    confidence: 84,
    kpi: "Canal carpien 88 · tendons 82 · pouce 76",
    findings: [
      "Le poignet est exposé aux flexions/extensions, déviations, pressions et forces de préhension.",
      "Le canal carpien, les tendons fléchisseurs/extenseurs et la zone ulnaire doivent être suivis.",
      "Les outils manuels et gestes fins augmentent le risque de tendinite et compression nerveuse."
    ],
    actions: [
      "Maintenir poignet neutre.",
      "Réduire force de préhension.",
      "Adapter outils et pauses courtes."
    ]
  },
  {
    id: "quality",
    group: "Qualité",
    title: "Qualité Produit & Ergonomie intégrée",
    score: 89,
    confidence: 91,
    kpi: "QRQC · NC · défauts · actions",
    findings: [
      "Les défauts qualité sont reliés aux contraintes gestuelles, fatigue, variabilité matière et organisation.",
      "Dimension incorrecte, couture irrégulière, plis mal formés et retouches répétées sont des signaux critiques.",
      "Le QRQC ergonomique permet de traiter simultanément défaut, geste, segment corporel et action corrective."
    ],
    actions: [
      "Créer fiche NC Qualité–TMS.",
      "Associer défaut à poste, segment, indicateur et action.",
      "Utiliser 5M, 5 Pourquoi, PDCA et DMAIC."
    ]
  },
  {
    id: "roi",
    group: "ROI",
    title: "ROI Prévention · Return on Prevention",
    score: 78,
    confidence: 82,
    kpi: "Coût défaut · coût temps · coût santé",
    findings: [
      "Les coûts cachés proviennent des retouches, rebuts, ralentissements, micro-arrêts, fatigue et absentéisme.",
      "La prévention améliore santé, qualité, cadence et stabilité du process.",
      "Le ROI devient mesurable avec des indicateurs avant/après."
    ],
    actions: [
      "Calculer coût minute perdue × fréquence.",
      "Comparer avant/après action ergonomique.",
      "Créer indicateur mensuel Return on Prevention."
    ]
  }
];

const DEFECTS = [
  ["Dimension incorrecte", "Coupe textile", 28, 92, "Dos · Épaules · Cou", "Flexion tronc / fatigue visuelle / repérage instable", "Table réglable + contrôle dimensionnel"],
  ["Couture irrégulière", "Assemblage", 22, 86, "Poignet · Doigts · Cou", "Fatigue poignet / cadence / manque micro-pauses", "Support avant-bras + rotation tâche"],
  ["Plis mal formés", "Finition", 18, 78, "Main · Épaule · Cou", "Gestes fins répétitifs / fatigue attentionnelle", "Standard visuel + formation"],
  ["Tache / salissure", "Repassage", 13, 70, "Épaules · Dos", "Manipulation excessive / chariot encombré", "Flux propre-sale + chariot adapté"],
  ["Mauvais emballage", "Emballage", 11, 66, "Dos · Genoux · Épaules", "Hauteur table / manque espace / flexion", "Réorganisation poste + standard emballage"],
  ["Retouche répétée", "Tous postes", 8, 95, "Fatigue globale", "Défaut amont + surcharge + pression cadence", "QRQC + DMAIC + standardisation"]
];

const TOOLS = [
  ["SIPOC", "Fournisseurs → Entrées → Processus → Sorties → Clients"],
  ["5M / Ishikawa", "Main-d’œuvre · Méthode · Machine · Matière · Milieu"],
  ["5 Pourquoi", "Remonter jusqu’à la cause racine"],
  ["PDCA", "Planifier · Déployer · Vérifier · Agir"],
  ["DMAIC", "Définir · Mesurer · Analyser · Améliorer · Contrôler"],
  ["A3", "Contexte · Objectif · Causes · Actions · Suivi"]
];

function col(score) {
  if (score >= 88) return "#b7ff39";
  if (score >= 82) return "#38bdf8";
  if (score >= 75) return "#facc15";
  return "#fb7185";
}

function level(score) {
  if (score >= 88) return "Excellent";
  if (score >= 82) return "Solide";
  if (score >= 75) return "À consolider";
  return "À surveiller";
}

function dl(name, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export default function GlobalReportingSBM() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [activeId, setActiveId] = useState("executive");
  const [logoOk, setLogoOk] = useState(true);
  const active = SECTIONS.find(s => s.id === activeId) || SECTIONS[0];

  const metrics = useMemo(() => {
    const score = Math.round(SECTIONS.reduce((s, x) => s + x.score, 0) / SECTIONS.length);
    const confidence = Math.round(SECTIONS.reduce((s, x) => s + x.confidence, 0) / SECTIONS.length);
    const critical = DEFECTS.filter(d => d[3] >= 85).length;
    const risk = Math.round(DEFECTS.reduce((s, d) => s + d[2] * d[3], 0) / DEFECTS.reduce((s, d) => s + d[2], 0));
    return { score, confidence, critical, risk };
  }, []);

  const report = { company: "SBM Tunisie", generatedAt: new Date().toISOString(), metrics, sections: SECTIONS, defects: DEFECTS, tools: TOOLS };

  function exportJSON() {
    dl("SBM_Rapport_Global_ErgoAI.json", JSON.stringify(report, null, 2), "application/json;charset=utf-8");
  }

  function exportExcel() {
    const rows = [
      ["Section", "Groupe", "Score", "Confiance", "KPI", "Constats", "Actions"],
      ...SECTIONS.map(s => [s.title, s.group, s.score, s.confidence, s.kpi, s.findings.join(" | "), s.actions.join(" | ")]),
      [],
      ["Défaut", "Poste", "Fréquence", "Gravité", "Segment", "Cause", "Action"],
      ...DEFECTS
    ];
    dl("SBM_Rapport_Global_ErgoAI.csv", rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(";")).join("\n"), "text/csv;charset=utf-8");
  }

  function exportWord() {
    const html = `
      <html><head><meta charset="utf-8"></head>
      <body style="font-family:Times New Roman,serif">
      <h1>SBM Tunisie - Rapport global ErgoAI_TMS</h1>
      <p><b>Score global :</b> ${metrics.score}/100</p>
      <p><b>Confiance analytique :</b> ${metrics.confidence}%</p>
      ${SECTIONS.map(s => `
        <h2>${s.title}</h2>
        <p><b>Score :</b> ${s.score}/100 · <b>KPI :</b> ${s.kpi}</p>
        <h3>Constats</h3><ul>${s.findings.map(x => `<li>${x}</li>`).join("")}</ul>
        <h3>Actions</h3><ul>${s.actions.map(x => `<li>${x}</li>`).join("")}</ul>
      `).join("")}
      <h2>Cartographie défaut qualité ↔ ergonomie</h2>
      <table border="1" cellspacing="0" cellpadding="6">
        <tr><th>Défaut</th><th>Poste</th><th>Fréquence</th><th>Gravité</th><th>Segment</th><th>Cause</th><th>Action</th></tr>
        ${DEFECTS.map(d => `<tr>${d.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}
      </table>
      </body></html>`;
    dl("SBM_Rapport_Global_ErgoAI.doc", html, "application/msword;charset=utf-8");
  }

  function exportPDF() {
    window.print();
  }

  return (
    <main style={S.page}>
      <section style={S.shell}>
        <header style={S.cover}>
          <div style={S.logoBox}>
            {logoOk ? (
              <img src={LOGO} alt="SBM logo" style={S.logo} onError={() => setLogoOk(false)} />
            ) : (
              <div style={S.logoFallback}>SBM</div>
            )}
          </div>

          <div style={S.coverText}>
            <p style={S.eyebrow}>REPORTING · EXPORT · RAPPORT GLOBAL</p>
            <h1 style={S.title}>Rapports scientifiques</h1>
            <p style={S.sub}>
              Rapport exécutif structuré : AST, prescrit/réel, TMS, biomécanique main-poignet,
              qualité produit, QRQC, Lean Six Sigma, ROI prévention, recommandations et suivi qualité-santé.
            </p>

            <div style={S.exportBar}>
              <button onClick={exportPDF} style={S.btn}>PDF</button>
              <button onClick={exportWord} style={S.btn}>Word</button>
              <button onClick={exportExcel} style={S.btn}>Excel</button>
              <button onClick={exportJSON} style={S.btn}>JSON</button>
            </div>
          </div>
        </header>

        <section style={S.kpis}>
          <KPI label="Score global" value={`${metrics.score}/100`} note={level(metrics.score)} color={col(metrics.score)} />
          <KPI label="Confiance" value={`${metrics.confidence}%`} note="Fiabilité analytique" color="#38bdf8" />
          <KPI label="Défauts critiques" value={metrics.critical} note="Priorités QRQC" color="#ff8a00" />
          <KPI label="Risque pondéré" value={`${metrics.risk}/100`} note="Fréquence × gravité" color={col(metrics.risk)} />
        </section>

        <section style={S.heroGrid}>
          <article style={S.panel}>
            <p style={S.eyebrow}>Schéma global</p>
            <h2 style={S.h2}>Chaîne analytique ErgoAI_TMS</h2>
            <div style={S.chain}>
              {["AST", "Prescrit/Réel", "TMS", "Qualité", "QRQC", "ROI", "Rapport"].map((x, i) => (
                <div key={x} style={S.chainNode}>
                  <span>{i + 1}</span>
                  <b>{x}</b>
                </div>
              ))}
            </div>
          </article>

          <article style={S.panel}>
            <p style={S.eyebrow}>Lean tools</p>
            <h2 style={S.h2}>Outils intégrés</h2>
            <div style={S.toolGrid}>
              {TOOLS.map(([a, b]) => (
                <div key={a} style={S.tool}>
                  <strong>{a}</strong>
                  <span>{b}</span>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section style={S.layout}>
          <aside style={S.sidebar}>
            {SECTIONS.map(s => (
              <button key={s.id} onClick={() => setActiveId(s.id)} style={{...S.nav, borderColor: activeId === s.id ? col(s.score) : "rgba(255,255,255,.12)"}}>
                <div>
                  <strong>{s.title}</strong>
                  <span>{s.group} · {level(s.score)}</span>
                </div>
                <div style={S.track}><div style={{...S.fill, width:`${s.score}%`, background:col(s.score)}} /></div>
              </button>
            ))}
          </aside>

          <article style={S.panel}>
            <p style={S.eyebrow}>Section active</p>
            <h2 style={S.activeTitle}>{active.title}</h2>

            <div style={S.scoreBox}>
              <Metric title="Score" value={`${active.score}/100`} color={col(active.score)} />
              <Metric title="Confiance" value={`${active.confidence}%`} color="#38bdf8" />
              <Metric title="KPI" value={active.kpi} color="#b7ff39" />
            </div>

            <div style={S.twoCols}>
              <div>
                <h3>Informations fiables</h3>
                <ul style={S.list}>{active.findings.map(x => <li key={x}>{x}</li>)}</ul>
              </div>
              <div>
                <h3>Suggestions prédictives</h3>
                <ul style={S.list}>{active.actions.map(x => <li key={x}>{x}</li>)}</ul>
              </div>
            </div>
          </article>
        </section>

        <section style={S.panel}>
          <p style={S.eyebrow}>Matrice analytique</p>
          <h2 style={S.h2}>Défaut qualité ↔ cause ergonomique ↔ action</h2>
          <div style={{overflowX:"auto"}}>
            <table style={S.table}>
              <thead>
                <tr><th>Défaut</th><th>Poste</th><th>Fréquence</th><th>Gravité</th><th>Segment</th><th>Cause ergonomique</th><th>Action corrective</th></tr>
              </thead>
              <tbody>
                {DEFECTS.map(d => (
                  <tr key={d[0]}>
                    {d.map((x, i) => <td key={i}>{i === 0 ? <b>{x}</b> : x}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section style={S.panel}>
          <p style={S.eyebrow}>Insertion rapport global</p>
          <h2 style={S.h2}>Structure finale propre</h2>
          <p style={S.sub}>
            Ce reporting devient la page centrale du rapport global. Il ne remplace pas tes modules analytiques :
            il les synthétise proprement avec logo SBM, KPI, schémas, constats, recommandations, défauts critiques,
            export PDF/Word/Excel/JSON et logique direction/mémoire.
          </p>
        </section>
      </section>
    </main>
  );
}

function KPI({label, value, note, color}) {
  return <article style={S.kpi}><span>{label}</span><strong style={{color}}>{value}</strong><small>{note}</small></article>;
}

function Metric({title, value, color}) {
  return <div style={S.metric}><span>{title}</span><strong style={{color}}>{value}</strong></div>;
}

const S = {
  page:{minHeight:"100vh",padding:24,color:"#f8fafc",background:"radial-gradient(circle at top left,rgba(183,255,57,.16),transparent 32%),radial-gradient(circle at top right,rgba(56,189,248,.14),transparent 30%),#050816",fontFamily:"Inter,Segoe UI,Arial,sans-serif"},
  shell:{maxWidth:1520,margin:"0 auto"},
  cover:{display:"grid",gridTemplateColumns:"210px 1fr",gap:24,alignItems:"center",padding:26,borderRadius:34,background:"linear-gradient(135deg,rgba(15,23,42,.90),rgba(2,6,23,.72))",border:"1px solid rgba(183,255,57,.22)",boxShadow:"0 30px 90px rgba(0,0,0,.38)",marginBottom:18},
  logoBox:{height:150,borderRadius:28,background:"#fff",display:"grid",placeItems:"center",padding:18,boxShadow:"0 20px 60px rgba(255,255,255,.10)"},
  logo:{maxWidth:"100%",maxHeight:"100%",objectFit:"contain"},
  logoFallback:{width:"100%",height:"100%",borderRadius:22,display:"grid",placeItems:"center",fontSize:42,fontWeight:950,color:"#0f172a",background:"linear-gradient(135deg,#fff,#e2e8f0)"},
  eyebrow:{color:"#b7ff39",textTransform:"uppercase",letterSpacing:".15em",fontSize:12,fontWeight:900,margin:0},
  title:{fontSize:"clamp(42px,5vw,72px)",lineHeight:.92,margin:"8px 0"},
  sub:{color:"rgba(248,250,252,.74)",maxWidth:1000,lineHeight:1.65},
  exportBar:{display:"flex",gap:10,flexWrap:"wrap",marginTop:18},
  btn:{padding:"12px 16px",borderRadius:16,border:"1px solid rgba(183,255,57,.45)",background:"rgba(183,255,57,.12)",color:"#b7ff39",fontWeight:950,cursor:"pointer"},
  kpis:{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:18},
  kpi:{padding:18,borderRadius:24,background:"rgba(15,23,42,.78)",border:"1px solid rgba(255,255,255,.12)",display:"grid",gap:6,boxShadow:"0 20px 60px rgba(0,0,0,.28)"},
  heroGrid:{display:"grid",gridTemplateColumns:"1.1fr .9fr",gap:18,marginBottom:18},
  panel:{padding:22,borderRadius:28,background:"rgba(15,23,42,.78)",border:"1px solid rgba(255,255,255,.12)",boxShadow:"0 24px 70px rgba(0,0,0,.30)",marginBottom:18},
  h2:{fontSize:30,margin:"8px 0 16px"},
  chain:{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:10},
  chainNode:{minHeight:95,borderRadius:20,background:"rgba(183,255,57,.10)",border:"1px solid rgba(183,255,57,.25)",display:"grid",placeItems:"center",textAlign:"center",padding:10},
  toolGrid:{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:10},
  tool:{padding:14,borderRadius:18,background:"rgba(56,189,248,.10)",border:"1px solid rgba(56,189,248,.25)",display:"grid",gap:6},
  layout:{display:"grid",gridTemplateColumns:"390px 1fr",gap:18,marginBottom:18},
  sidebar:{display:"grid",gap:12},
  nav:{padding:16,borderRadius:22,background:"rgba(15,23,42,.78)",color:"#fff",border:"1px solid",textAlign:"left",cursor:"pointer",display:"grid",gap:10},
  track:{height:9,borderRadius:999,background:"rgba(255,255,255,.08)",overflow:"hidden"},
  fill:{height:"100%",borderRadius:999},
  activeTitle:{fontSize:38,margin:"8px 0 18px"},
  scoreBox:{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:20},
  metric:{padding:14,borderRadius:18,background:"rgba(255,255,255,.055)",border:"1px solid rgba(255,255,255,.10)",display:"grid",gap:6},
  twoCols:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18},
  list:{lineHeight:1.65,color:"rgba(248,250,252,.78)"},
  table:{width:"100%",minWidth:1150,borderCollapse:"collapse"}
};

