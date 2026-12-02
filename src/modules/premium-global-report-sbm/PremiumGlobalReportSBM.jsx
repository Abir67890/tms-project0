"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React, { useMemo, useState } from "react";

const CHAPTERS = [
  {
    id: "executive",
    title: "Résumé exécutif",
    score: 91,
    content: "Synthèse globale SBM : TMS, qualité produit, écarts prescrit/réel, QRQC, ROI prévention et recommandations prioritaires.",
    kpis: ["Score global 87/100", "Confiance analytique 91%", "Priorités critiques 6", "ROI prévention élevé"],
  },
  {
    id: "ast",
    title: "Méthodologie AST",
    score: 88,
    content: "Analyse de Situation de Travail : poste, tâches, opérations, conditions, performance, fréquence, complexité, importance et compétences.",
    kpis: ["Poste coupe textile", "Tâches décomposées", "KSA identifié", "Méthode terrain"],
  },
  {
    id: "prescrit",
    title: "Analyse Prescrit / Réel",
    score: 86,
    content: "Comparaison des secondes prescrites et réelles par sous-tâche : étalement, contrôle qualité, mesure, droit fil, coupe, pliage et évacuation.",
    kpis: ["Écart moyen +35 s", "Performance calculée", "Dérive temporelle", "Causes 5M"],
  },
  {
    id: "tms",
    title: "TMS · RULA · REBA · OCRA",
    score: 83,
    content: "Analyse biomécanique des segments exposés : dos, épaules, poignets, cou, avant-bras et fatigue cumulative.",
    kpis: ["RULA 6–7", "REBA 8–10", "Fatigue index", "Carte corporelle"],
  },
  {
    id: "quality",
    title: "Qualité Produit & Ergonomie intégrée",
    score: 89,
    content: "Lien défaut qualité ↔ geste réel ↔ contrainte TMS ↔ action corrective : dimension incorrecte, couture irrégulière, retouche répétée, etc.",
    kpis: ["QRQC ergonomique", "5M", "PDCA", "DMAIC"],
  },
  {
    id: "roi",
    title: "ROI Prévention",
    score: 78,
    content: "Calcul du coût caché : retouches, rebuts, ralentissements, micro-arrêts, fatigue, absentéisme et bénéfices des actions ergonomiques.",
    kpis: ["Coût minute", "Gain prévention", "Avant/après", "Return on Prevention"],
  },
];

const DEFECTS = [
  ["Dimension incorrecte", "Coupe textile", "92/100", "Dos · Épaules · Cou", "Table réglable + contrôle dimensionnel"],
  ["Couture irrégulière", "Assemblage", "86/100", "Poignet · Doigts · Cou", "Support avant-bras + micro-pauses"],
  ["Plis mal formés", "Finition", "78/100", "Main · Épaule · Cou", "Standard visuel + formation"],
  ["Tache / salissure", "Repassage", "70/100", "Épaules · Dos", "Flux propre-sale + chariot adapté"],
  ["Retouche répétée", "Tous postes", "95/100", "Fatigue globale", "QRQC + DMAIC"],
];

function color(score) {
  if (score >= 88) return "#b7ff39";
  if (score >= 80) return "#38bdf8";
  if (score >= 70) return "#facc15";
  return "#fb7185";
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

export default function PremiumGlobalReportSBM() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [active, setActive] = useState("executive");
  const chapter = CHAPTERS.find(c => c.id === active) || CHAPTERS[0];

  const global = useMemo(() => {
    const score = Math.round(CHAPTERS.reduce((s,c)=>s+c.score,0)/CHAPTERS.length);
    return { score, chapters: CHAPTERS.length, defects: DEFECTS.length };
  }, []);

  const payload = {
    company: "SBM Tunisie",
    report: "Rapport global ErgoAI_TMS",
    generatedAt: new Date().toISOString(),
    chapters: CHAPTERS,
    defects: DEFECTS,
    global,
  };

  function exportJSON() {
    download("SBM_Rapport_Global_ErgoAI.json", JSON.stringify(payload, null, 2), "application/json;charset=utf-8");
  }

  function exportExcel() {
    const rows = [
      ["Chapitre", "Score", "Contenu", "KPIs"],
      ...CHAPTERS.map(c => [c.title, c.score, c.content, c.kpis.join(" | ")]),
      [],
      ["Défaut", "Poste", "Gravité", "Segment", "Action"],
      ...DEFECTS
    ];
    download(
      "SBM_Rapport_Global_ErgoAI.csv",
      rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(";")).join("\n"),
      "text/csv;charset=utf-8"
    );
  }

  function exportWord() {
    const html = `
      <html><head><meta charset="utf-8"></head>
      <body style="font-family:Times New Roman,serif">
        <h1>SBM Tunisie - Rapport global ErgoAI_TMS</h1>
        <p><b>Score global :</b> ${global.score}/100</p>
        <p>Ce rapport intègre AST, Prescrit/Réel, TMS, Qualité Produit, QRQC, Lean Six Sigma et ROI Prévention.</p>
        ${CHAPTERS.map(c => `
          <h2>${c.title}</h2>
          <p><b>Score :</b> ${c.score}/100</p>
          <p>${c.content}</p>
          <ul>${c.kpis.map(k => `<li>${k}</li>`).join("")}</ul>
        `).join("")}
        <h2>Défauts qualité liés à l’ergonomie</h2>
        <table border="1" cellspacing="0" cellpadding="6">
          <tr><th>Défaut</th><th>Poste</th><th>Gravité</th><th>Segment</th><th>Action</th></tr>
          ${DEFECTS.map(d => `<tr>${d.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}
        </table>
      </body></html>`;
    download("SBM_Rapport_Global_ErgoAI.doc", html, "application/msword;charset=utf-8");
  }

  function exportPDF() {
    window.print();
  }

  return (
    <main style={S.page}>
      <section style={S.shell}>
        <header style={S.header}>
          <div>
            <p style={S.eyebrow}>SBM · Rapport Global · ErgoAI_TMS</p>
            <h1 style={S.title}>Scientific Executive Report</h1>
            <p style={S.sub}>
              Rapport global professionnel : AST, prescrit/réel, TMS, qualité produit,
              QRQC, Lean Six Sigma, ROI prévention, exports PDF/Word/Excel/JSON.
            </p>
          </div>

          <div style={S.exports}>
            <button onClick={exportPDF} style={S.btn}>PDF</button>
            <button onClick={exportWord} style={S.btn}>Word</button>
            <button onClick={exportExcel} style={S.btn}>Excel</button>
            <button onClick={exportJSON} style={S.btn}>JSON</button>
          </div>
        </header>

        <section style={S.kpis}>
          <KPI label="Score global" value={`${global.score}/100`} />
          <KPI label="Chapitres" value={global.chapters} />
          <KPI label="Défauts intégrés" value={global.defects} />
          <KPI label="Exports" value="4 formats" />
        </section>

        <section style={S.layout}>
          <aside style={S.nav}>
            {CHAPTERS.map(c => (
              <button
                key={c.id}
                onClick={() => setActive(c.id)}
                style={{
                  ...S.navItem,
                  borderColor: active === c.id ? color(c.score) : "rgba(255,255,255,.12)"
                }}
              >
                <strong>{c.title}</strong>
                <span>{c.score}/100</span>
                <div style={S.track}><div style={{...S.fill,width:`${c.score}%`,background:color(c.score)}} /></div>
              </button>
            ))}
          </aside>

          <article style={S.panel}>
            <p style={S.eyebrow}>Chapitre actif</p>
            <h2 style={S.h2}>{chapter.title}</h2>
            <p style={S.text}>{chapter.content}</p>

            <div style={S.scoreBox}>
              <div>
                <span>Score</span>
                <strong style={{color:color(chapter.score)}}>{chapter.score}/100</strong>
              </div>
              <div>
                <span>Fiabilité</span>
                <strong>Élevée</strong>
              </div>
              <div>
                <span>Rapport</span>
                <strong>Intégrable</strong>
              </div>
            </div>

            <h3>Indicateurs clés</h3>
            <div style={S.tags}>
              {chapter.kpis.map(k => <span key={k}>{k}</span>)}
            </div>

            <h3>Schéma analytique</h3>
            <div style={S.flow}>
              {["Donnée terrain", "Analyse", "Diagnostic", "Action", "Rapport"].map(x => <div key={x}>{x}</div>)}
            </div>
          </article>
        </section>

        <section style={S.panel}>
          <p style={S.eyebrow}>Cartographie défaut qualité ↔ ergonomie</p>
          <h2 style={S.h2}>Tableau intégré au rapport</h2>
          <div style={{overflowX:"auto"}}>
            <table style={S.table}>
              <thead><tr><th>Défaut</th><th>Poste</th><th>Gravité</th><th>Segment</th><th>Action</th></tr></thead>
              <tbody>
                {DEFECTS.map(d => (
                  <tr key={d[0]}>{d.map(x => <td key={x}>{x}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section style={S.panel}>
          <p style={S.eyebrow}>Insertion rapport global</p>
          <h2 style={S.h2}>Structure prête mémoire / direction</h2>
          <p style={S.text}>
            Cette page ne remplace pas tes autres modules. Elle les synthétise dans un rapport global,
            exportable et exploitable pour mémoire, diagnostic, direction, prévention et suivi qualité-santé.
          </p>
        </section>
      </section>
    </main>
  );
}

function KPI({label,value}) {
  return <article style={S.kpi}><span>{label}</span><strong>{value}</strong></article>;
}

const S = {
  page:{minHeight:"100vh",padding:24,color:"#f8fafc",background:"radial-gradient(circle at top left,rgba(183,255,57,.16),transparent 30%),#050816",fontFamily:"Inter,Segoe UI,Arial,sans-serif"},
  shell:{maxWidth:1450,margin:"0 auto"},
  header:{display:"flex",justifyContent:"space-between",gap:20,alignItems:"center",marginBottom:18},
  eyebrow:{color:"#b7ff39",textTransform:"uppercase",letterSpacing:".15em",fontSize:12,fontWeight:900,margin:0},
  title:{fontSize:46,margin:"8px 0"},
  sub:{color:"rgba(248,250,252,.72)",maxWidth:900,lineHeight:1.6},
  exports:{display:"flex",gap:8,flexWrap:"wrap"},
  btn:{padding:"12px 14px",borderRadius:14,border:"1px solid rgba(183,255,57,.45)",background:"rgba(183,255,57,.12)",color:"#b7ff39",fontWeight:900,cursor:"pointer"},
  kpis:{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:18},
  kpi:{padding:18,borderRadius:22,background:"rgba(15,23,42,.78)",border:"1px solid rgba(255,255,255,.12)",display:"grid",gap:6},
  layout:{display:"grid",gridTemplateColumns:"360px 1fr",gap:18,marginBottom:18},
  nav:{display:"grid",gap:12},
  navItem:{padding:16,borderRadius:20,background:"rgba(15,23,42,.78)",color:"#fff",border:"1px solid",textAlign:"left",cursor:"pointer",display:"grid",gap:8},
  panel:{padding:22,borderRadius:26,background:"rgba(15,23,42,.78)",border:"1px solid rgba(255,255,255,.12)",marginBottom:18},
  h2:{fontSize:32,margin:"8px 0"},
  text:{color:"rgba(248,250,252,.75)",lineHeight:1.7},
  track:{height:8,borderRadius:999,background:"rgba(255,255,255,.08)",overflow:"hidden"},
  fill:{height:"100%",borderRadius:999},
  scoreBox:{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,margin:"18px 0"},
  tags:{display:"flex",gap:8,flexWrap:"wrap"},
  flow:{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:10},
  table:{width:"100%",minWidth:900,borderCollapse:"collapse"}
};

