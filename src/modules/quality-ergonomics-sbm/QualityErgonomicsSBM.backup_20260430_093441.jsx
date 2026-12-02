"use client";

import React, { useMemo, useState } from "react";

const FLOW = [
  ["reception", "Réception", "Contrôle matières, tissus, accessoires", 0],
  ["approvisionnement", "Approvisionnement", "Préparer et acheminer vers postes", 0],
  ["production", "Contrôle en ligne", "Vérification pendant fabrication", 0],
  ["final", "Contrôle final", "Inspection produit fini", 0],
  ["nc", "Non-conformité", "Isolement, analyse, action", 0],
  ["qrqc", "QRQC Ergo", "Détecter, corriger, standardiser", 0],
  ["reporting", "Reporting", "Suivi journalier à annuel", 0],
];

const DEFECTS = [
  { name: "Dimension incorrecte", station: "Coupe textile", freq: 28, sev: 92, body: "Dos · Épaules · Cou", cause: "Flexion tronc, fatigue visuelle, repérage instable", action: "Table réglable + contrôle dimensionnel", method: "5M + PDCA" },
  { name: "Couture irrégulière", station: "Assemblage", freq: 22, sev: 86, body: "Poignet · Doigts · Cou", cause: "Fatigue poignet, cadence, manque micro-pauses", action: "Support avant-bras + rotation tâche", method: "DMAIC" },
  { name: "Plis mal formés", station: "Finition", freq: 18, sev: 78, body: "Main · Épaule · Cou", cause: "Gestes fins répétitifs, fatigue attentionnelle", action: "Standard visuel + formation geste", method: "PDCA" },
  { name: "Tache / salissure", station: "Repassage", freq: 13, sev: 70, body: "Épaules · Dos", cause: "Manipulation excessive, chariot encombré", action: "Flux propre-sale + chariot adapté", method: "5S + 5M" },
  { name: "Mauvais emballage", station: "Emballage", freq: 11, sev: 66, body: "Dos · Genoux · Épaules", cause: "Hauteur table, manque espace, flexion", action: "Réorganisation poste + standard emballage", method: "Lean 5S" },
  { name: "Retouche répétée", station: "Tous postes", freq: 8, sev: 95, body: "Fatigue globale", cause: "Défaut amont, surcharge, pression cadence", action: "QRQC + DMAIC + standardisation", method: "QRQC + DMAIC" },
];

const CHECKS = {
  reception: ["Vérifier référence matière", "Vérifier quantité reçue", "Contrôler couleur/lot/nuance", "Détecter défaut visible", "Enregistrer écart", "Décider conforme/NC/retour"],
  approvisionnement: ["Vérifier conformité avant production", "Contrôler référence/quantité/lot", "Vérifier dimensions", "Identifier erreur approvisionnement", "Acheminer au bon poste", "Signaler rupture flux"],
  production: ["Comparer réel avec fiche opératoire", "Contrôler coupe/couture/repassage", "Détecter anomalie", "Remonter au responsable", "Associer défaut à cause", "Vérifier lien fatigue/posture"],
  final: ["Contrôle esthétique", "Contrôle dimensionnel", "Contrôle fonctionnel", "Identifier défaut finition", "Décider retouche/rebut/blocage", "Tracer décision qualité"],
  nc: ["Identifier NC", "Isoler produit", "Créer fiche NC", "Analyser cause racine", "Définir action corrective", "Vérifier efficacité", "Standardiser"],
  qrqc: ["Détecter défaut/pic TMS", "Qualifier poste/segment/gravité", "Appliquer 5 Pourquoi + 5M", "Définir action immédiate", "Standardiser correction", "Vérifier baisse défauts/RULA/REBA"],
  reporting: ["Suivre défauts récurrents", "Suivre retouches/rebuts", "Suivre réclamations", "Suivre actions ouvertes", "Analyser postes critiques", "Relier qualité aux TMS"],
};

function c(score){ if(score>=85)return"#ff3b5c"; if(score>=70)return"#ff8a00"; if(score>=50)return"#facc15"; return"#38d996"; }
function lvl(score){ if(score>=85)return"CRITIQUE"; if(score>=70)return"ÉLEVÉ"; if(score>=50)return"MODÉRÉ"; return"MAÎTRISÉ"; }

export default function QualityErgonomicsSBM(){
  const [active,setActive]=useState("approvisionnement");
  const [checked,setChecked]=useState({});
  const [selected,setSelected]=useState(DEFECTS[0].name);
  const [target,setTarget]=useState(30);
  const [cost,setCost]=useState(1.8);

  const defect=DEFECTS.find(d=>d.name===selected)||DEFECTS[0];

  const data=useMemo(()=>{
    const rows=FLOW.map(([id,name,desc])=>{
      const arr=CHECKS[id]||[];
      const done=arr.filter((_,i)=>checked[id+"-"+i]).length;
      const completion=Math.round(done/arr.length*100)||0;
      const risk=Math.min(100,100-completion+20);
      return {id,name,desc,done,total:arr.length,completion,risk};
    });
    const avg=Math.round(rows.reduce((s,r)=>s+r.completion,0)/rows.length);
    const risk=Math.round(rows.reduce((s,r)=>s+r.risk,0)/rows.length);
    const open=rows.reduce((s,r)=>s+(r.total-r.done),0);
    const weighted=Math.round(DEFECTS.reduce((s,d)=>s+d.freq*d.sev,0)/DEFECTS.reduce((s,d)=>s+d.freq,0));
    const roi=Math.round(DEFECTS.reduce((s,d)=>s+d.freq*d.sev*cost,0)*(target/100));
    return {rows,avg,risk,open,weighted,roi};
  },[checked,target,cost]);

  const payload={context:"SBM Qualité Produit Ergonomie intégrée",data,defects:DEFECTS,selected:defect,checked,generatedAt:new Date().toISOString()};

  function toggle(id,i){setChecked(p=>({...p,[id+"-"+i]:!p[id+"-"+i]}));}
  function download(name,content,type){const b=new Blob([content],{type});const u=URL.createObjectURL(b);const a=document.createElement("a");a.href=u;a.download=name;a.click();URL.revokeObjectURL(u);}
  function exportJSON(){download("SBM_Quality_Ergo_Report.json",JSON.stringify(payload,null,2),"application/json;charset=utf-8");}
  function exportExcel(){const rows=[["Défaut","Poste","Fréquence","Gravité","Cause","Action","Méthode"],...DEFECTS.map(d=>[d.name,d.station,d.freq,d.sev,d.cause,d.action,d.method])];download("SBM_Quality_Ergo_Report.csv",rows.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(";")).join("\n"),"text/csv;charset=utf-8");}
  function exportWord(){download("SBM_Quality_Ergo_Report.doc",`<html><meta charset="utf-8"><body><h1>SBM - Qualité Produit & Ergonomie intégrée</h1><p>Risque global ${data.risk}/100. Avancement ${data.avg}%.</p>${DEFECTS.map(d=>`<h2>${d.name}</h2><p>${d.station} - ${d.cause}</p><p><b>Action:</b> ${d.action}</p>`).join("")}</body></html>`,"application/msword;charset=utf-8");}
  function exportPDF(){window.print();}

  return <main style={S.page}>
    <section style={S.shell}>
      <header style={S.header}>
        <div>
          <p style={S.eyebrow}>SBM · Qualité Produit · Ergonomie intégrée</p>
          <h1 style={S.title}>Quality Ergonomics Intelligence</h1>
          <p style={S.sub}>Cockpit analytique réactif avec schémas SIPOC, Pareto, Ishikawa 5M, PDCA, DMAIC, matrice criticité, prédiction ROI et export rapport global.</p>
        </div>
        <div style={S.exports}>
          <button onClick={exportJSON} style={S.btn}>JSON</button><button onClick={exportPDF} style={S.btn}>PDF</button><button onClick={exportWord} style={S.btn}>Word</button><button onClick={exportExcel} style={S.btn}>Excel</button>
        </div>
      </header>

      <section style={S.kpis}>
        <KPI t="Avancement" v={data.avg+"%"} n="Checklist validée" col="#38d996"/>
        <KPI t="Risque Qualité-Ergo" v={data.risk+"/100"} n={lvl(data.risk)} col={c(data.risk)}/>
        <KPI t="Actions ouvertes" v={data.open} n="Points restants" col="#facc15"/>
        <KPI t="Gravité pondérée" v={data.weighted+"/100"} n="Défauts × fréquence" col={c(data.weighted)}/>
        <KPI t="ROI prédictif" v={data.roi+" u"} n="Gain potentiel" col="#7dd3fc"/>
      </section>

      <section style={S.sim}>
        <div><b>Simulation prévention</b><p>Réduction cible défauts/TMS : {target}%</p><input type="range" min="5" max="70" value={target} onChange={e=>setTarget(+e.target.value)} style={S.range}/></div>
        <div><b>Coût unitaire estimé</b><p>{cost.toFixed(1)} unité / point défaut</p><input type="range" min="0.5" max="8" step="0.1" value={cost} onChange={e=>setCost(+e.target.value)} style={S.range}/></div>
      </section>

      <section style={S.visuals}>
        <Panel title="SIPOC visuel · Flux qualité SBM"><Sipoc/></Panel>
        <Panel title="Pareto interactif · Défauts qualité ↔ TMS"><Pareto/></Panel>
      </section>

      <section style={S.visuals}>
        <Panel title="Ishikawa 5M · Cause racine ergonomique"><Fishbone/></Panel>
        <Panel title="PDCA + DMAIC · Amélioration continue"><Lean/></Panel>
      </section>

      <section style={S.flowGrid}>
        {data.rows.map(r=><button key={r.id} onClick={()=>setActive(r.id)} style={{...S.flow,borderColor:active===r.id?c(r.risk):"rgba(255,255,255,.12)"}}>
          <div style={S.flowTop}><b>{r.completion}%</b><span style={{color:c(r.risk)}}>{lvl(r.risk)}</span></div>
          <h3>{r.name}</h3><p>{r.desc}</p>
          <div style={S.track}><div style={{...S.fill,width:r.completion+"%",background:c(r.risk)}}/></div>
        </button>)}
      </section>

      <section style={S.two}>
        <Panel title={"Checklist active · "+(data.rows.find(r=>r.id===active)?.name||"")}>
          {(CHECKS[active]||[]).map((x,i)=><label key={x} style={S.check}><input type="checkbox" checked={!!checked[active+"-"+i]} onChange={()=>toggle(active,i)}/><span>{x}</span></label>)}
        </Panel>
        <Panel title="Diagnostic défaut sélectionné">
          <select value={selected} onChange={e=>setSelected(e.target.value)} style={S.input}>{DEFECTS.map(d=><option key={d.name}>{d.name}</option>)}</select>
          <div style={S.diag}>
            <h2>{defect.name}</h2>
            <p><b>Poste :</b> {defect.station}</p><p><b>Fréquence :</b> {defect.freq}% · <b>Gravité :</b> {defect.sev}/100</p>
            <p><b>Cause ergonomique :</b> {defect.cause}</p><p><b>Segment :</b> {defect.body}</p>
            <p><b>Méthode :</b> {defect.method}</p><p><b>Action corrective :</b> {defect.action}</p>
          </div>
        </Panel>
      </section>

      <Panel title="Matrice criticité · Fréquence × Gravité">
        <div style={S.matrix}>{DEFECTS.map(d=><div key={d.name} title={d.name} style={{...S.dot,left:d.freq*3+"%",bottom:d.sev+"%",background:c(d.sev)}}>{d.freq}%</div>)}</div>
      </Panel>

      <Panel title="Cartographie défaut qualité ↔ cause ergonomique ↔ action">
        <div style={{overflowX:"auto"}}><table style={S.table}><thead><tr><th>Défaut</th><th>Poste</th><th>Fréq.</th><th>Gravité</th><th>Segment</th><th>Cause ergonomique</th><th>Méthode</th><th>Action</th></tr></thead><tbody>{DEFECTS.map(d=><tr key={d.name}><td><b>{d.name}</b></td><td>{d.station}</td><td>{d.freq}%</td><td>{d.sev}/100</td><td>{d.body}</td><td>{d.cause}</td><td>{d.method}</td><td>{d.action}</td></tr>)}</tbody></table></div>
      </Panel>

      <Panel title="Insertion rapport global ErgoAI_TMS">
        <p>Chapitre prêt à intégrer après “Analyse prescrit/réel” et avant “Plan d’actions prévention”. Figures incluses : SIPOC, Pareto, Ishikawa 5M, PDCA, DMAIC, matrice criticité, fiche NC Qualité–TMS, tableau défaut ↔ cause ↔ action.</p>
      </Panel>
    </section>
  </main>
}

function KPI({t,v,n,col}){return <article style={S.kpi}><span>{t}</span><strong style={{color:col}}>{v}</strong><small>{n}</small></article>}
function Panel({title,children}){return <article style={S.panel}><p style={S.eyebrow}>{title}</p>{children}</article>}

function Sipoc(){return <div style={S.sipoc}>{["Suppliers","Inputs","Process","Outputs","Customers"].map((x,i)=><div key={x} style={S.sipocBox}><b>{x}</b><span>{["Fournisseurs tissu/accessoires","Tissu · bon · outils · opérateurs","Réception → Production → QRQC","Produit conforme · standards","Client · atelier · direction"][i]}</span></div>)}</div>}
function Pareto(){const total=DEFECTS.reduce((s,d)=>s+d.freq,0);let cum=0;return <div>{DEFECTS.map(d=>{cum+=d.freq;return <div key={d.name} style={S.pareto}><span>{d.name}</span><b>{d.freq}% · cum {Math.round(cum/total*100)}%</b><div style={S.track}><div style={{...S.fill,width:d.freq*3+"%",background:c(d.sev)}}/></div></div>})}</div>}
function Fishbone(){return <svg viewBox="0 0 780 280" style={S.svg}><line x1="90" y1="140" x2="680" y2="140" stroke="#b7ff39" strokeWidth="4"/><polygon points="680,140 635,115 635,165" fill="#b7ff39"/>{["Main-d’œuvre","Méthode","Machine","Matière","Milieu"].map((m,i)=><g key={m}><line x1={190+i*95} y1="140" x2={140+i*95} y2={i%2?230:50} stroke="#7dd3fc" strokeWidth="3"/><text x={90+i*95} y={i%2?250:42} fill="#fff" fontSize="18">{m}</text></g>)}<text x="690" y="147" fill="#fff" fontSize="18">Défaut qualité + TMS</text></svg>}
function Lean(){return <div style={S.lean}><div style={S.cycle}>PDCA<br/>Plan · Do<br/>Check · Act</div><div style={S.pipe}>{["Define","Measure","Analyze","Improve","Control"].map(x=><span key={x}>{x}</span>)}</div></div>}

const S={
 page:{minHeight:"100vh",padding:24,color:"#f8fafc",background:"radial-gradient(circle at top left,rgba(183,255,57,.16),transparent 30%),radial-gradient(circle at top right,rgba(56,189,248,.14),transparent 30%),#050816",fontFamily:"Inter,Segoe UI,Arial,sans-serif"},
 shell:{maxWidth:1600,margin:"0 auto"},header:{display:"flex",justifyContent:"space-between",gap:18,alignItems:"center",marginBottom:18},
 eyebrow:{color:"#7dd3fc",textTransform:"uppercase",letterSpacing:".15em",fontSize:12,fontWeight:900,margin:0},title:{fontSize:46,margin:"8px 0"},sub:{color:"rgba(248,250,252,.72)",maxWidth:1000,lineHeight:1.6},
 exports:{display:"flex",gap:8,flexWrap:"wrap"},btn:{padding:"12px 14px",borderRadius:14,border:"1px solid rgba(183,255,57,.45)",background:"rgba(183,255,57,.12)",color:"#b7ff39",fontWeight:900,cursor:"pointer"},
 kpis:{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:14,marginBottom:18},kpi:{padding:16,borderRadius:24,background:"rgba(15,23,42,.78)",border:"1px solid rgba(255,255,255,.12)",boxShadow:"0 20px 60px rgba(0,0,0,.3)",display:"grid",gap:6},
 sim:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:18},range:{width:"100%"},visuals:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18,marginBottom:18},
 panel:{padding:20,borderRadius:28,background:"rgba(15,23,42,.78)",border:"1px solid rgba(125,211,252,.2)",boxShadow:"0 24px 70px rgba(0,0,0,.32)",marginBottom:18},
 sipoc:{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:10},sipocBox:{padding:16,borderRadius:18,background:"rgba(183,255,57,.10)",border:"1px solid rgba(183,255,57,.25)",display:"grid",gap:8,minHeight:120},
 pareto:{marginBottom:12,display:"grid",gap:4},track:{height:10,borderRadius:999,background:"rgba(255,255,255,.08)",overflow:"hidden"},fill:{height:"100%",borderRadius:999},
 svg:{width:"100%",height:260,background:"rgba(2,6,23,.35)",borderRadius:18},lean:{display:"grid",gridTemplateColumns:"220px 1fr",gap:20,alignItems:"center"},cycle:{width:190,height:190,borderRadius:"50%",display:"grid",placeItems:"center",textAlign:"center",background:"conic-gradient(#b7ff39,#38bdf8,#a78bfa,#b7ff39)",color:"#020617",fontWeight:950},pipe:{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:8}, 
 flowGrid:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))",gap:14,marginBottom:18},flow:{padding:16,borderRadius:24,background:"rgba(15,23,42,.75)",color:"#fff",border:"1px solid",textAlign:"left",cursor:"pointer"},flowTop:{display:"flex",justifyContent:"space-between"},
 two:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18},check:{display:"flex",gap:10,alignItems:"center",padding:12,borderRadius:16,background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.08)",marginTop:10},
 input:{width:"100%",padding:12,borderRadius:14,background:"rgba(2,6,23,.8)",color:"#fff",border:"1px solid rgba(255,255,255,.12)"},diag:{marginTop:12,padding:16,borderRadius:18,background:"rgba(183,255,57,.08)",border:"1px solid rgba(183,255,57,.22)"},
 matrix:{position:"relative",height:360,borderRadius:22,background:"linear-gradient(180deg,rgba(255,59,92,.18),rgba(250,204,21,.12),rgba(56,217,150,.10))",border:"1px solid rgba(255,255,255,.12)",overflow:"hidden"},dot:{position:"absolute",transform:"translate(-50%,50%)",padding:"8px 10px",borderRadius:999,color:"#020617",fontWeight:950,fontSize:12},
 table:{width:"100%",minWidth:1200,borderCollapse:"collapse"}
};
