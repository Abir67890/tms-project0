"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

const threshold = 70;


import React, { useMemo, useState } from "react";

import ReportPhotoEvidenceSBM from "./ReportPhotoEvidenceSBM";
import ErgonomicConceptSchemasSBM from "./ErgonomicConceptSchemasSBM";
import SBMRepresentativeSchemas from "./SBMRepresentativeSchemas";
import MultilingualQuestionnaireVisualReportSBM from "./MultilingualQuestionnaireVisualReportSBM";
import HSSEFullVisualReportSBM from "./HSSEFullVisualReportSBM";
import HSSEDeepPreventionIntelligenceSBM from "./HSSEDeepPreventionIntelligenceSBM";
import ScientificAuditHSEQualitySBM from "./ScientificAuditHSEQualitySBM";
import ScientificReportToolsSBM from "./ScientificReportToolsSBM";
import ScientificReportIntelligenceSBM from "./ScientificReportIntelligenceSBM";
const TASKS = [
  { id:"t1", station:"Coupe textile", task:"Préparation tissu", prescribed:12, real:18, trunk:24, shoulder:38, wrist:18, defect:"Aucun", severity:42, segment:"Dos", action:"Maintenir standard" },
  { id:"t2", station:"Coupe textile", task:"Mesure / repérage", prescribed:20, real:35, trunk:38, shoulder:58, wrist:26, defect:"Dimension incorrecte", severity:92, segment:"Dos · Épaules · Cou", action:"Table réglable + contrôle dimensionnel" },
  { id:"t3", station:"Coupe textile", task:"Droit fil", prescribed:18, real:31, trunk:34, shoulder:68, wrist:22, defect:"Dimension incorrecte", severity:88, segment:"Épaules · Cou", action:"Réduire portée bras + repère visuel" },
  { id:"t4", station:"Coupe textile", task:"Coupe", prescribed:30, real:44, trunk:30, shoulder:54, wrist:42, defect:"Bord irrégulier", severity:86, segment:"Poignet · Main", action:"Outil adapté + micro-pauses" },
  { id:"t5", station:"Assemblage", task:"Couture", prescribed:40, real:58, trunk:18, shoulder:46, wrist:45, defect:"Couture irrégulière", severity:86, segment:"Poignet · Doigts", action:"Support avant-bras + rotation tâche" },
  { id:"t6", station:"Finition", task:"Formation plis", prescribed:35, real:49, trunk:20, shoulder:60, wrist:36, defect:"Plis mal formés", severity:78, segment:"Main · Épaule · Cou", action:"Standard visuel + formation geste" },
  { id:"t7", station:"Repassage", task:"Manipulation / repassage", prescribed:45, real:63, trunk:32, shoulder:64, wrist:24, defect:"Tache / salissure", severity:70, segment:"Épaules · Dos", action:"Flux propre-sale + chariot adapté" },
  { id:"t8", station:"Emballage", task:"Pliage / emballage", prescribed:28, real:43, trunk:36, shoulder:52, wrist:28, defect:"Mauvais emballage", severity:66, segment:"Dos · Genoux · Épaules", action:"Réorganiser poste + réduire flexion" },
  { id:"t9", station:"Tous postes", task:"Retouche", prescribed:15, real:39, trunk:28, shoulder:56, wrist:39, defect:"Retouche répétée", severity:95, segment:"Fatigue globale", action:"QRQC + DMAIC + standardisation" }
];

const STATIONS = ["Tous", ...Array.from(new Set(TASKS.map(t => t.station)))];

function riskColor(v){
  if(v >= 85) return "#dc2626";
  if(v >= 70) return "#f97316";
  if(v >= 50) return "#facc15";
  return "#16a34a";
}

function download(name, content, type){
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportStudioA4SBM(){
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [station, setStation] = useState("Tous");
  const [threshold, setThreshold] = useState(10);

  const rows = useMemo(() => {
    return TASKS
      .filter(t => station === "Tous" || t.station === station)
      .map(t => {
        const delta = t.real - t.prescribed;
        const performance = Math.round((t.prescribed / t.real) * 100);
        const biomech = Math.round((t.trunk + t.shoulder + t.wrist) / 3);
        const priority = t.severity >= 85 || delta > threshold || biomech >= 45 ? "P1" : t.severity >= 70 ? "P2" : "P3";
        return { ...t, delta, performance, biomech, priority };
      });
  }, [station, threshold]);

  const metrics = useMemo(() => {
    const n = rows.length || 1;
    const avgDelta = Math.round(rows.reduce((s,r)=>s+r.delta,0)/n);
    const avgPerf = Math.round(rows.reduce((s,r)=>s+r.performance,0)/n);
    const risk = Math.round(rows.reduce((s,r)=>s+r.severity,0)/n);
    const p1 = rows.filter(r=>r.priority==="P1").length;
    const totalLost = rows.reduce((s,r)=>s+Math.max(0,r.delta),0);
    return { avgDelta, avgPerf, risk, p1, totalLost };
  }, [rows]);

  const report = { station, threshold, metrics, rows, generatedAt:new Date().toISOString() };

  function exportJSON(){ download("SBM_ReportStudio_DataDriven.json", JSON.stringify(report,null,2), "application/json;charset=utf-8"); }
  function exportExcel(){
    const header = ["Station","Sous-tâche","Prescrit","Réel","Écart","Performance","Tronc","Épaule","Poignet","Défaut","Gravité","Priorité","Action"];
    const body = rows.map(r=>[r.station,r.task,r.prescribed,r.real,r.delta,r.performance,r.trunk,r.shoulder,r.wrist,r.defect,r.severity,r.priority,r.action]);
    download("SBM_ReportStudio_DataDriven.csv", [header,...body].map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(";")).join("\n"), "text/csv;charset=utf-8");
  }
  function exportWord(){
    const html = document.querySelector("#report")?.innerHTML || "";
    download("SBM_ReportStudio_DataDriven.doc", `<html><meta charset="utf-8"><body>${html}</body></html>`, "application/msword;charset=utf-8");
  }

  return (
    <main>
      <style suppressHydrationWarning>{`
        body{margin:0;background:#e5e7eb;color:#111827;font-family:Times New Roman,serif}
        .toolbar{position:sticky;top:0;z-index:50;background:#111827;color:white;padding:12px 18px;display:flex;justify-content:space-between;align-items:center;font-family:Segoe UI,Arial}
        .toolbar button,.toolbar select,.toolbar input{border:0;border-radius:10px;padding:9px 12px;font-weight:800}
        .toolbar button{background:#b7ff39;color:#111827;cursor:pointer}
        .toolbar label{font-size:13px;margin-right:8px}
        .wrap{padding:24px;display:grid;gap:22px;justify-content:center}
        .page{width:210mm;min-height:297mm;background:#fff;padding:17mm;box-shadow:0 18px 45px rgba(0,0,0,.18);page-break-after:always;break-after:page;overflow:hidden}
        .cover{border-top:12px solid #6b8e23;background:linear-gradient(180deg,#fff,#f7fbef)}
        .logoBox{width:190px;height:115px;border:1px solid #d1d5db;display:grid;place-items:center;padding:10px;background:white;margin-bottom:28px}
        .logo{max-width:100%;max-height:100%;object-fit:contain}
        .kicker{font-family:Segoe UI,Arial;color:#6b8e23;font-size:12px;letter-spacing:.16em;text-transform:uppercase;font-weight:900;margin:0 0 10px}
        h1{font-size:42px;line-height:1.05;margin:10px 0 18px}
        h2{font-size:27px;border-bottom:2px solid #6b8e23;padding-bottom:8px;margin-top:0}
        h3{font-size:18px;color:#374151}
        p,li{font-size:14.5px;line-height:1.65}
        .grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:18px 0}
        .grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:16px 0}
        .box,.kpi,.schema{border:1px solid #cfd8c0;background:#f9fbf6;padding:12px;border-left:5px solid #6b8e23}
        .kpi strong{display:block;font-size:22px}
        .flow{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
        .flow div{border:1px solid #9ca3af;background:white;text-align:center;padding:8px;font-size:12px}
        table{width:100%;border-collapse:collapse;margin-top:12px;font-size:11.5px}
        th{background:#6b8e23;color:white;padding:7px;text-align:left}
        td{border:1px solid #d1d5db;padding:6px;vertical-align:top}
        .bar{height:9px;background:#e5e7eb;border-radius:999px;overflow:hidden}
        .fill{height:100%;border-radius:999px}
        svg{width:100%;height:auto}
        .slideTitle{font-family:Segoe UI,Arial;font-size:22px;font-weight:900;color:#1f2937}
        @media print{
          @page{size:A4 portrait;margin:0}
          .toolbar{display:none}
          .wrap{padding:0;display:block}
          .page{box-shadow:none;margin:0}
          table{font-size:10px}
        }
      `}</style>

      <div className="toolbar">
        <strong>SBM · Report Studio Data-Driven</strong>
        <div>
          <label>Poste</label>
          <select value={station} onChange={e=>setStation(e.target.value)}>
            {STATIONS.map(s=><option key={s}>{s}</option>)}
          </select>{" "}
          <label>Seuil écart</label>
          <input type="number" value={threshold} onChange={e=>setThreshold(Number(e.target.value)||0)} style={{width:70}} />{" "}
          <button onClick={()=>window.print()}>PDF</button>{" "}
          <button onClick={exportWord}>Word</button>{" "}
          <button onClick={exportExcel}>Excel</button>{" "}
          <button onClick={exportJSON}>JSON</button>
        </div>
      </div>

      <div id="report" className="wrap">
        <section className="page cover">
          <div className="logoBox"><img className="logo" src="/brand/sbm-logo.png" /></div>
          <p className="kicker">SBM Tunisie · Rapport actif basé données</p>
          <h1>Rapport global data-driven : activité réelle, vidéo, qualité produit et prévention TMS</h1>
          <p>
            Cette version supprime les schémas décoratifs et les doublons. Les tableaux, cartes, priorités
            et décisions sont calculés à partir des sous-tâches SBM, des temps prescrit/réel, des angles
            biomécaniques et des défauts qualité.
          </p>
          <div className="grid4">
            <div className="box"><strong>Poste filtré</strong><br/>{station}</div>
            <div className="box"><strong>Seuil écart</strong><br/>{threshold} s</div>
            <div className="box"><strong>Données</strong><br/>{rows.length} sous-tâches</div>
            <div className="box"><strong>Exports</strong><br/>PDF · Word · Excel · JSON</div>
          </div>
        </section>

                <ReportPhotoEvidenceSBM />
        <ErgonomicConceptSchemasSBM />
        <SBMRepresentativeSchemas />
        <MultilingualQuestionnaireVisualReportSBM />
        <HSSEFullVisualReportSBM />
<section className="page">
          <p className="kicker">Dashboard actif personnalisé SBM</p>
          <h2>Tableau de bord calculé selon le filtre sélectionné</h2>
          <div className="grid4">
            <KPI label="Écart moyen" value={`${metrics.avgDelta} s`} color={riskColor(metrics.avgDelta*5)} />
            <KPI label="Performance" value={`${metrics.avgPerf}%`} color={metrics.avgPerf < 75 ? "#dc2626" : "#16a34a"} />
            <KPI label="Risque moyen" value={`${metrics.risk}/100`} color={riskColor(metrics.risk)} />
            <KPI label="Priorités P1" value={metrics.p1} color={metrics.p1 ? "#dc2626" : "#16a34a"} />
          </div>
          <ActiveDashboard rows={rows} />
        </section>

        <section className="page">
          <p className="kicker">Analyse vidéo · biomécanique réelle</p>
          <h2>Mannequin et angles issus des données de sous-tâches</h2>
          <div className="grid2">
            <BiomechFigure rows={rows} />
            <div className="box">
              <h3>Interprétation</h3>
              <ul>
                <li>Le mannequin utilise les moyennes tronc / épaule / poignet du poste filtré.</li>
                <li>Les couleurs changent selon les seuils de risque.</li>
                <li>Les segments critiques deviennent directement des priorités d’action.</li>
                <li>Ce schéma doit remplacer les images statiques inutiles.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="page">
          <p className="kicker">Timeline réelle prescrit / réel</p>
          <h2>Décomposition temporelle des sous-tâches</h2>
          <Timeline rows={rows} />
        </section>

        <section className="page">
          <p className="kicker">Qualité · Ergonomie · Décision</p>
          <h2>Tableau dynamique des risques et actions</h2>
          <DecisionTable rows={rows} />
        </section>

        <section className="page">
          <p className="kicker">Lean QRQC personnalisé</p>
          <h2>5M dynamique basé sur les causes dominantes</h2>
          <Dynamic5M rows={rows} />
        </section>

        <section className="page">
          <p className="kicker">Plan d’action généré</p>
          <h2>Priorités automatiques P1 / P2 / P3</h2>
          <ActionPlan rows={rows} />
        </section>
      </div>
            <ScientificReportIntelligenceSBM />
        <ScientificReportToolsSBM />
        <ScientificAuditHSEQualitySBM />
        <HSSEDeepPreventionIntelligenceSBM />
      </main>
  );
}

function KPI({label,value,color}){
  return <div className="kpi"><span>{label}</span><strong style={{color}}>{value}</strong></div>;
}

function ActiveDashboard({rows}){
  return (
    <div className="schema">
      <h3>Écarts par sous-tâche</h3>
      {rows.map(r=>(
        <div key={r.id} style={{marginBottom:10}}>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:13}}>
            <span>{r.task}</span><b>{r.delta > 0 ? "+" : ""}{r.delta}s · {r.priority}</b>
          </div>
          <div className="bar"><div className="fill" style={{width:Math.min(100,Math.abs(r.delta)*5)+"%",background:riskColor(r.severity)}} /></div>
        </div>
      ))}
      <QualityDonut rows={rows} />
    </div>
  );
}

function QualityDonut({rows}){
  const risk = Math.round(rows.reduce((s,r)=>s+r.severity,0)/(rows.length||1));
  const dash = `${Math.round(risk*2.2)} 240`;
  return <svg viewBox="0 0 260 160">
    <circle cx="80" cy="80" r="52" fill="none" stroke="#e5e7eb" strokeWidth="22"/>
    <circle cx="80" cy="80" r="52" fill="none" stroke={riskColor(risk)} strokeWidth="22" strokeDasharray={dash} transform="rotate(-90 80 80)"/>
    <text x="55" y="87" fontSize="20" fontWeight="700">{risk}</text>
    <text x="150" y="70" fontSize="14">Risque pondéré</text>
    <text x="150" y="95" fontSize="12">calculé par défauts et gravité</text>
  </svg>
}

function avg(rows,key){ return Math.round(rows.reduce((s,r)=>s+(r[key]||0),0)/(rows.length||1)); }

function BiomechFigure({rows}){
  const trunk = avg(rows,"trunk");
  const shoulder = avg(rows,"shoulder");
  const wrist = avg(rows,"wrist");
  return <svg viewBox="0 0 360 500">
    <rect width="360" height="500" fill="#f9fbf6" stroke="#cfd8c0"/>
    <circle cx="180" cy="70" r="26" fill="#fff" stroke="#111"/>
    <line x1="180" y1="98" x2="165" y2="225" stroke={riskColor(trunk*2)} strokeWidth="12" strokeLinecap="round"/>
    <line x1="170" y1="135" x2="95" y2="190" stroke={riskColor(shoulder)} strokeWidth="10" strokeLinecap="round"/>
    <line x1="95" y1="190" x2="70" y2="270" stroke={riskColor(wrist*2)} strokeWidth="9" strokeLinecap="round"/>
    <line x1="170" y1="135" x2="250" y2="190" stroke={riskColor(shoulder)} strokeWidth="10" strokeLinecap="round"/>
    <line x1="165" y1="225" x2="130" y2="360" stroke="#64748b" strokeWidth="10" strokeLinecap="round"/>
    <line x1="165" y1="225" x2="220" y2="360" stroke="#64748b" strokeWidth="10" strokeLinecap="round"/>
    <text x="20" y="30" fontSize="15" fontWeight="700">Mannequin calculé</text>
    <text x="220" y="135" fontSize="13">Tronc {trunk}°</text>
    <text x="235" y="190" fontSize="13">Épaule {shoulder}°</text>
    <text x="25" y="280" fontSize="13">Poignet {wrist}°</text>
  </svg>
}

function Timeline({rows}){
  let t = 0;
  return <table>
    <thead><tr><th>Début estimé</th><th>Sous-tâche</th><th>Prescrit</th><th>Réel</th><th>Écart</th><th>Signal</th></tr></thead>
    <tbody>{rows.map(r=>{ const start=t; t+=r.real; return (
      <tr key={r.id}>
        <td>{start}s</td><td><strong>{r.task}</strong></td><td>{r.prescribed}s</td><td>{r.real}s</td>
        <td style={{color:r.delta>threshold ? "#dc2626" : "#111827",fontWeight:900}}>+{r.delta}s</td>
        <td>{r.delta>10 ? "Dérive prescrit/réel" : "Acceptable"}</td>
      </tr>
    )})}</tbody>
  </table>
}

function DecisionTable({rows}){
  return <table>
    <thead><tr><th>Station</th><th>Sous-tâche</th><th>Défaut</th><th>Segment</th><th>Gravité</th><th>Priorité</th><th>Action</th></tr></thead>
    <tbody>{rows.map(r=>(
      <tr key={r.id}>
        <td>{r.station}</td><td><strong>{r.task}</strong></td><td>{r.defect}</td><td>{r.segment}</td>
        <td style={{color:riskColor(r.severity),fontWeight:900}}>{r.severity}/100</td><td>{r.priority}</td><td>{r.action}</td>
      </tr>
    ))}</tbody>
  </table>
}

function Dynamic5M({rows}){
  const high = rows.filter(r=>r.priority==="P1");
  return <div>
    <div className="grid2">
      <div className="box"><h3>Main-d’œuvre</h3><p>Fatigue, micro-pauses insuffisantes, précision gestuelle. Cas critiques : {high.length}</p></div>
      <div className="box"><h3>Méthode</h3><p>Écarts prescrit/réel, recontrôles, reprises et manque de standard visuel.</p></div>
      <div className="box"><h3>Machine / outil</h3><p>Hauteur table, support avant-bras, outil de coupe, chariot et poste.</p></div>
      <div className="box"><h3>Matière / milieu</h3><p>Tissu glissant, défaut matière, éclairage, encombrement et flux.</p></div>
    </div>
  </div>
}

function ActionPlan({rows}){
  return <table>
    <thead><tr><th>Priorité</th><th>Problème</th><th>Action</th><th>Indicateur avant/après</th><th>Responsable</th></tr></thead>
    <tbody>{rows.filter(r=>r.priority!=="P3").map(r=>(
      <tr key={r.id}>
        <td><strong>{r.priority}</strong></td><td>{r.defect} · {r.task}</td><td>{r.action}</td>
        <td>Écart {r.delta}s · gravité {r.severity}/100 · performance {r.performance}%</td><td>Qualité + Ergonomie + Production</td>
      </tr>
    ))}</tbody>
  </table>
}














