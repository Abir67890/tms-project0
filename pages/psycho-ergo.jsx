import React, { useMemo, useState } from "react";

const C = {
  bg: "#020617",
  card: "rgba(15,23,42,.82)",
  card2: "rgba(2,6,23,.72)",
  border: "rgba(148,163,184,.24)",
  text: "#f8fafc",
  muted: "#94a3b8",
  cyan: "#38bdf8",
  violet: "#a855f7",
  blue: "#6366f1",
  green: "#22c55e",
  amber: "#f59e0b",
  red: "#ef4444",
  pink: "#ec4899",
};

const I18N = {
  fr: {
    title: "Scientific Psycho-Ergo BI Cockpit",
    subtitle: "Questionnaires scientifiques multilingues avec schémas, diagrammes, preuves terrain et analyse BI.",
    overview: "Vue globale",
    questionnaires: "Questionnaires",
    schemas: "Schémas",
    diagrams: "Diagrammes",
    photos: "Photos / Preuves",
    method: "Méthode",
    report: "Rapport",
    score: "Score",
    severity: "Gravité",
    exposure: "Exposition",
    evidence: "Preuve terrain",
  },
  en: {
    title: "Scientific Psycho-Ergo BI Cockpit",
    subtitle: "Multilingual scientific questionnaires with diagrams, visual evidence, field proof and BI analytics.",
    overview: "Overview",
    questionnaires: "Questionnaires",
    schemas: "Schemas",
    diagrams: "Diagrams",
    photos: "Photos / Evidence",
    method: "Method",
    report: "Report",
    score: "Score",
    severity: "Severity",
    exposure: "Exposure",
    evidence: "Field evidence",
  },
  ar: {
    title: "لوحة علمية نفسية-أرغونومية",
    subtitle: "استبيانات علمية متعددة اللغات مع مخططات وصور وأدلة ميدانية وتحليل BI.",
    overview: "نظرة عامة",
    questionnaires: "الاستبيانات",
    schemas: "المخططات",
    diagrams: "الرسوم البيانية",
    photos: "الصور / الأدلة",
    method: "المنهجية",
    report: "التقرير",
    score: "النتيجة",
    severity: "الخطورة",
    exposure: "التعرض",
    evidence: "دليل ميداني",
  },
  tn: {
    title: "Cockpit Psycho-Ergo Scientifique",
    subtitle: "أسئلة علمية بلغات مختلفة مع شيمات، دياگرام، تصاور، preuves وتحليل BI.",
    overview: "نظرة عامة",
    questionnaires: "الأسئلة",
    schemas: "الشيمات",
    diagrams: "الدياگرام",
    photos: "تصاور / أدلة",
    method: "الطريقة",
    report: "الرابور",
    score: "سكور",
    severity: "خطورة",
    exposure: "تعرض",
    evidence: "دليل من الخدمة",
  },
};

const QUESTIONNAIRE_TYPES = [
  {
    id: "nordic",
    title: { fr: "Questionnaire Nordique TMS", en: "Nordic MSD Questionnaire", ar: "استبيان الآلام العضلية", tn: "أسئلة الوجيعة TMS" },
    model: "Nordic Questionnaire · Symptômes TMS",
    color: C.cyan,
    items: [
      ["Douleurs cervicales pendant les 7 derniers jours", "Neck pain during the last 7 days", "ألم في الرقبة خلال آخر 7 أيام", "وجيعة في الرقبة في آخر 7 أيام"],
      ["Douleurs épaules", "Shoulder pain", "ألم في الكتفين", "وجيعة في الكتاف"],
      ["Douleurs poignets / mains", "Wrist / hand pain", "ألم في المعصم أو اليد", "وجيعة في اليدين ولا المعصم"],
      ["Fourmillements ou perte de force", "Tingling or loss of strength", "تنميل أو نقص في القوة", "تنميل ولا نقص قوة"],
      ["Douleurs lombaires", "Low-back pain", "ألم أسفل الظهر", "وجيعة في الظهر"],
      ["Douleurs genoux / jambes", "Knee / leg pain", "ألم في الركب أو الساقين", "وجيعة في الركب ولا الساقين"],
    ],
  },
  {
    id: "biomech",
    title: { fr: "Exposition biomécanique", en: "Biomechanical exposure", ar: "التعرض البيوميكانيكي", tn: "الإجهاد الحركي" },
    model: "RULA · REBA · OCRA · ISO 11226",
    color: C.violet,
    items: [
      ["Tronc penché vers l’avant", "Forward trunk bending", "انحناء الجذع للأمام", "الظهر ملوّج للقدّام"],
      ["Cou fléchi ou tourné", "Neck flexed or rotated", "انحناء أو دوران الرقبة", "الرقبة محنية ولا دايرة"],
      ["Épaules élevées", "Elevated shoulders", "رفع الكتفين", "الكتاف طالعين"],
      ["Poignets déviés ou en torsion", "Wrist deviation or twisting", "التواء أو انحراف المعصم", "المعصم معوّج"],
      ["Gestes répétitifs mains/doigts", "Repetitive hand/finger movements", "حركات متكررة باليد أو الأصابع", "حركات تتعاود باليدين"],
      ["Manipulation de tissus lourds", "Handling heavy fabrics", "مناولة أقمشة ثقيلة", "جرّ ولا هزّ قماش ثقيل"],
    ],
  },
  {
    id: "karasek",
    title: { fr: "RPS · Karasek", en: "Psychosocial risks · Karasek", ar: "المخاطر النفسية الاجتماعية", tn: "الستراس متاع الخدمة" },
    model: "Demand · Control · Support",
    color: C.amber,
    items: [
      ["Devoir travailler très vite", "Having to work very fast", "ضرورة العمل بسرعة كبيرة", "لازم تخدم بسرعة برشا"],
      ["Travailler intensément longtemps", "Working intensely for long periods", "عمل مكثف لفترات طويلة", "خدمة قوية لمدة طويلة"],
      ["Temps suffisant pour bien faire", "Enough time to do the job well", "وقت كاف لإنجاز العمل", "عندك وقت كافي تخدم مليح"],
      ["Demandes contradictoires", "Conflicting demands", "طلبات متناقضة", "طلبات متناقضة"],
      ["Autonomie pour organiser le travail", "Autonomy to organize work", "استقلالية في تنظيم العمل", "حرية في تنظيم الخدمة"],
      ["Soutien du responsable", "Supervisor support", "دعم المسؤول", "المسؤول يعاونك"],
    ],
  },
  {
    id: "burnout",
    title: { fr: "Burnout / épuisement", en: "Burnout / exhaustion", ar: "الاحتراق النفسي", tn: "الحريق النفسي" },
    model: "Exhaustion · Cynicism · Reduced efficacy",
    color: C.red,
    items: [
      ["Se sentir vidé en fin de journée", "Feeling drained at the end of the day", "الشعور بالاستنزاف في نهاية اليوم", "تحس روحك فارغ آخر النهار"],
      ["Manque d’énergie pour continuer", "Lack of energy to continue", "نقص الطاقة للاستمرار", "ما عادش عندك طاقة"],
      ["Détachement mental du travail", "Mental detachment from work", "انفصال ذهني عن العمل", "تولي بعيد بذهنك على الخدمة"],
      ["Sentiment d’être moins efficace", "Feeling less effective", "الشعور بانخفاض الفعالية", "تحس روحك ناقص فعالية"],
      ["Perte d’envie de bien faire", "Loss of desire to do well", "فقدان الرغبة في الإتقان", "ما عادش عندك نفس تخدم مليح"],
    ],
  },
  {
    id: "motivation",
    title: { fr: "Motivation / satisfaction", en: "Motivation / satisfaction", ar: "الدافعية والرضا", tn: "الموتيفاسيون والرضا" },
    model: "Meaning · Recognition · Progression",
    color: C.green,
    items: [
      ["Le travail a du sens", "Work feels meaningful", "العمل له معنى", "الخدمة عندها معنى"],
      ["Reconnaissance des efforts", "Recognition of effort", "تقدير الجهود", "مجهودك متقدّر"],
      ["Possibilité d’apprendre", "Opportunity to learn", "فرصة للتعلم", "تنجم تتعلم وتزيد"],
      ["Satisfaction des outils", "Satisfaction with tools", "الرضا عن الأدوات", "راضي على الأدوات"],
      ["Équilibre cadence / qualité / santé", "Balance between pace, quality and health", "توازن بين السرعة والجودة والصحة", "توازن بين الكادونس والجودة والصحة"],
    ],
  },
  {
    id: "risk",
    title: { fr: "Perception du risque et danger", en: "Risk and danger perception", ar: "إدراك الخطر والمخاطر", tn: "إحساس بالخطر" },
    model: "Risk perception · Hazard perception · Safety culture",
    color: C.pink,
    items: [
      ["Identifier les gestes dangereux", "Identifying dangerous gestures", "تحديد الحركات الخطرة", "تعرف الحركات الخطيرة"],
      ["Savoir quand une posture devient risquée", "Knowing when posture becomes risky", "معرفة متى تصبح الوضعية خطرة", "تعرف وقتاش الوضعية تولي خطيرة"],
      ["Pouvoir signaler un risque sans peur", "Reporting risk without fear", "الإبلاغ عن الخطر دون خوف", "تنجم تقول على الخطر بلا خوف"],
      ["Danger lié aux machines/outils", "Danger from machines/tools", "خطر الآلات أو الأدوات", "خطر الماكينات والأدوات"],
      ["Danger lié à fatigue ou stress", "Danger from fatigue or stress", "خطر التعب أو الضغط", "خطر التعب والستراس"],
    ],
  },
];

function flattenQuestions() {
  return QUESTIONNAIRE_TYPES.flatMap((type) =>
    type.items.map((q, i) => ({
      id: `${type.id}-${i + 1}`,
      typeId: type.id,
      type,
      q,
      score: 0,
      severity: 0,
      exposure: 0,
      evidence: "",
    }))
  );
}

function indexOf(q) {
  return Math.round(((q.score * 0.45 + q.severity * 0.3 + q.exposure * 0.25) / 5) * 100);
}

function riskColor(v) {
  if (v >= 75) return C.red;
  if (v >= 50) return C.amber;
  if (v > 0) return C.green;
  return C.muted;
}

function Card({ children, style }) {
  return (
    <section style={{
      border: `1px solid ${C.border}`,
      borderRadius: 28,
      background: `linear-gradient(135deg, ${C.card}, ${C.card2})`,
      padding: 22,
      boxShadow: "0 24px 80px rgba(0,0,0,.32)",
      ...style
    }}>
      {children}
    </section>
  );
}

function CausalSchema() {
  return (
    <Card>
      <h2>Schéma causal biopsychosocial</h2>
      <svg viewBox="0 0 1000 300" style={{ width: "100%", height: 300 }}>
        <defs>
          <marker id="arr" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
            <path d="M0,0 L0,6 L9,3 z" fill="#94a3b8" />
          </marker>
        </defs>
        {[
          ["Travail réel", 40, C.cyan],
          ["Contraintes", 245, C.violet],
          ["RPS / Stress", 455, C.amber],
          ["Fatigue", 665, C.pink],
          ["TMS / Défauts", 815, C.red],
        ].map(([t, x, color]) => (
          <g key={t}>
            <rect x={x} y="95" width="145" height="72" rx="20" fill="rgba(2,6,23,.75)" stroke={color} strokeWidth="2" />
            <text x={x + 72} y="136" textAnchor="middle" fill="#fff" fontWeight="900">{t}</text>
          </g>
        ))}
        {[190, 390, 600, 800].map((x) => (
          <line key={x} x1={x} y1="130" x2={x + 45} y2="130" stroke="#94a3b8" strokeWidth="2" markerEnd="url(#arr)" />
        ))}
        <path d="M110 180 C250 270, 650 270, 875 180" fill="none" stroke={C.cyan} strokeWidth="3" strokeDasharray="8 8" />
        <text x="390" y="265" fill={C.cyan} fontWeight="900">feedback : retouches · fatigue · prévention · apprentissage</text>
      </svg>
    </Card>
  );
}

function BowTieSchema() {
  return (
    <Card>
      <h2>Bow-Tie Risk Model</h2>
      <svg viewBox="0 0 960 340" style={{ width: "100%", height: 340 }}>
        <defs>
          <marker id="arr2" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
            <path d="M0,0 L0,6 L9,3 z" fill="#94a3b8" />
          </marker>
        </defs>
        <ellipse cx="480" cy="170" rx="100" ry="58" fill="rgba(239,68,68,.2)" stroke={C.red} strokeWidth="2" />
        <text x="480" y="168" textAnchor="middle" fill="#fff" fontWeight="900">Événement central</text>
        <text x="480" y="190" textAnchor="middle" fill="#94a3b8">douleur · erreur · incident</text>
        {["Posture contrainte", "Cadence élevée", "Tissu lourd", "Stress"].map((t, i) => {
          const y = 45 + i * 72;
          return (
            <g key={t}>
              <rect x="45" y={y} width="220" height="44" rx="15" fill="rgba(2,6,23,.72)" stroke={C.cyan} />
              <text x="155" y={y + 28} textAnchor="middle" fill="#fff" fontWeight="800">{t}</text>
              <line x1="265" y1={y + 22} x2="380" y2="170" stroke="#94a3b8" markerEnd="url(#arr2)" />
            </g>
          );
        })}
        {["TMS", "Défaut qualité", "Retouche / rebut", "Accident"].map((t, i) => {
          const y = 45 + i * 72;
          return (
            <g key={t}>
              <line x1="580" y1="170" x2="700" y2={y + 22} stroke="#94a3b8" markerEnd="url(#arr2)" />
              <rect x="700" y={y} width="220" height="44" rx="15" fill="rgba(2,6,23,.72)" stroke={C.amber} />
              <text x="810" y={y + 28} textAnchor="middle" fill="#fff" fontWeight="800">{t}</text>
            </g>
          );
        })}
      </svg>
    </Card>
  );
}

function DataMartSchema() {
  return (
    <Card>
      <h2>Schéma Data Mart Power BI</h2>
      <svg viewBox="0 0 720 360" style={{ width: "100%", height: 360 }}>
        {[
          ["dim_operator", 60, 40, C.cyan],
          ["dim_station", 500, 40, C.violet],
          ["dim_date", 60, 255, C.amber],
          ["dim_hazard", 500, 255, C.red],
        ].map(([t, x, y, color]) => (
          <g key={t}>
            <line x1={x + 80} y1={y + 35} x2="360" y2="180" stroke="#64748b" strokeDasharray="6 6" />
            <rect x={x} y={y} width="160" height="70" rx="18" fill="rgba(2,6,23,.78)" stroke={color} />
            <text x={x + 80} y={y + 43} textAnchor="middle" fill="#fff" fontWeight="900">{t}</text>
          </g>
        ))}
        <rect x="250" y="130" width="220" height="105" rx="24" fill="url(#g)" stroke={C.cyan} />
        <defs>
          <linearGradient id="g" x1="0" x2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        <text x="360" y="170" textAnchor="middle" fill="#fff" fontWeight="900">fact_questionnaire_tms</text>
        <text x="360" y="197" textAnchor="middle" fill="#fff">score · gravité · exposition</text>
      </svg>
    </Card>
  );
}

function Matrix({ questions }) {
  const cells = [];
  for (let g = 5; g >= 1; g--) {
    for (let e = 1; e <= 5; e++) {
      const count = questions.filter(q => q.severity === g && q.exposure === e).length;
      cells.push({ g, e, count, level: g * e });
    }
  }
  return (
    <Card>
      <h2>Matrice gravité × exposition</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 8 }}>
        {cells.map(c => (
          <div key={`${c.g}-${c.e}`} style={{
            minHeight: 76,
            borderRadius: 16,
            padding: 10,
            background: c.level >= 20 ? "rgba(239,68,68,.25)" : c.level >= 12 ? "rgba(245,158,11,.22)" : "rgba(56,189,248,.14)",
            border: `1px solid ${C.border}`
          }}>
            <div style={{ color: C.muted, fontSize: 12 }}>G{c.g} × E{c.e}</div>
            <strong style={{ fontSize: 24 }}>{c.count}</strong>
          </div>
        ))}
      </div>
    </Card>
  );
}

function PhotoEvidence() {
  return (
    <Card>
      <h2>Photos · images · preuves terrain</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: 16 }}>
        {[
          ["Photo poste", "poste textile / machine / table"],
          ["Capture vidéo", "frame posture critique"],
          ["Schéma anatomique", "main · poignet · dos · épaule"],
          ["Défaut qualité", "retouche · rebut · NC produit"],
          ["Ambiance physique", "éclairage · poussière · température"],
          ["Action prévention", "avant / après amélioration"],
        ].map(([t, d]) => (
          <div key={t} style={{
            minHeight: 190,
            borderRadius: 24,
            border: "1px dashed rgba(56,189,248,.55)",
            background: "radial-gradient(circle at 50% 20%, rgba(56,189,248,.22), rgba(2,6,23,.72))",
            display: "grid",
            placeItems: "center",
            textAlign: "center",
            padding: 18
          }}>
            <div>
              <div style={{ fontSize: 44 }}>📷</div>
              <h3>{t}</h3>
              <p style={{ color: C.muted }}>{d}</p>
              <input type="file" accept="image/*" style={{ maxWidth: 190 }} />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function PsychoErgoCockpit() {
  const [lang, setLang] = useState("fr");
  const [tab, setTab] = useState("overview");
  const [typeId, setTypeId] = useState("all");
  const [questions, setQuestions] = useState(flattenQuestions());

  const T = I18N[lang];
  const langIndex = lang === "fr" ? 0 : lang === "en" ? 1 : lang === "ar" ? 2 : 3;

  const visibleQuestions = typeId === "all" ? questions : questions.filter(q => q.typeId === typeId);

  const stats = useMemo(() => {
    const answered = questions.filter(q => q.score || q.severity || q.exposure);
    const avg = answered.length ? Math.round(answered.reduce((s, q) => s + indexOf(q), 0) / answered.length) : 0;
    return { avg, answered: answered.length, total: questions.length, critical: questions.filter(q => indexOf(q) >= 70).length };
  }, [questions]);

  function update(id, patch) {
    setQuestions(prev => prev.map(q => q.id === id ? { ...q, ...patch } : q));
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify({ lang, stats, questions }, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "psycho-ergo-questionnaires-multilang.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main dir={lang === "ar" ? "rtl" : "ltr"} style={{
      minHeight: "100vh",
      padding: 28,
      background: "radial-gradient(circle at 10% 10%, rgba(56,189,248,.24), transparent 30%), radial-gradient(circle at 90% 0%, rgba(168,85,247,.22), transparent 35%), #020617",
      color: C.text,
      fontFamily: "Inter, Arial, sans-serif"
    }}>
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 18, flexWrap: "wrap" }}>
          <div>
            <div style={{ color: C.cyan, fontWeight: 900, letterSpacing: ".14em" }}>ERGOAI_TMS · MULTILANGUAGE SCIENTIFIC QUESTIONNAIRES</div>
            <h1 style={{ fontSize: 58, lineHeight: 1, margin: "14px 0" }}>{T.title}</h1>
            <p style={{ color: C.muted, fontSize: 18, maxWidth: 980, lineHeight: 1.7 }}>{T.subtitle}</p>
          </div>
          <div style={{ minWidth: 260 }}>
            <select value={lang} onChange={e => setLang(e.target.value)} style={select}>
              <option value="fr">FR · Français</option>
              <option value="en">EN · English</option>
              <option value="ar">AR · العربية</option>
              <option value="tn">TN · Tounsi</option>
            </select>
            <button onClick={exportJson} style={primaryBtn}>Export JSON</button>
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 20 }}>
          {[
            ["overview", T.overview],
            ["questionnaires", T.questionnaires],
            ["schemas", T.schemas],
            ["diagrams", T.diagrams],
            ["photos", T.photos],
            ["method", T.method],
            ["report", T.report],
          ].map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} style={tab === id ? activeTab : tabBtn}>{label}</button>
          ))}
        </div>
      </Card>

      {tab === "overview" && (
        <div style={{ marginTop: 20, display: "grid", gap: 18 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 16 }}>
            {[
              ["Index global", stats.avg + "/100", riskColor(stats.avg)],
              ["Questions", `${stats.answered}/${stats.total}`, C.cyan],
              ["Critiques", stats.critical, C.red],
              ["Types", QUESTIONNAIRE_TYPES.length, C.violet],
            ].map(([a,b,c]) => <Card key={a}><div style={{ color:C.muted }}>{a}</div><div style={{ fontSize:32, fontWeight:900, color:c }}>{b}</div></Card>)}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(270px,1fr))", gap: 16 }}>
            {QUESTIONNAIRE_TYPES.map(t => (
              <Card key={t.id}>
                <h3 style={{ color: t.color }}>{t.title[lang]}</h3>
                <p style={{ color: C.muted }}>{t.model}</p>
                <strong>{t.items.length} questions</strong>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "questionnaires" && (
        <Card style={{ marginTop: 20 }}>
          <div style={{ display:"flex", gap:12, flexWrap:"wrap", alignItems:"center", marginBottom: 16 }}>
            <select value={typeId} onChange={e => setTypeId(e.target.value)} style={select}>
              <option value="all">All questionnaires</option>
              {QUESTIONNAIRE_TYPES.map(t => <option key={t.id} value={t.id}>{t.title[lang]}</option>)}
            </select>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 10px" }}>
              <thead>
                <tr style={{ color: C.muted, textAlign: "left" }}>
                  <th>Type</th><th>Question</th><th>{T.score}</th><th>{T.severity}</th><th>{T.exposure}</th><th>Index</th><th>{T.evidence}</th>
                </tr>
              </thead>
              <tbody>
                {visibleQuestions.map(q => (
                  <tr key={q.id}>
                    <td style={td}><strong style={{ color:q.type.color }}>{q.type.title[lang]}</strong><br/><small>{q.type.model}</small></td>
                    <td style={{ ...td, minWidth: 390 }}>{q.q[langIndex]}</td>
                    {["score","severity","exposure"].map(k => (
                      <td key={k} style={{ ...td, minWidth: 130 }}>
                        <input type="range" min="0" max="5" value={q[k]} onChange={e => update(q.id, { [k]: Number(e.target.value) })} />
                        <strong>{q[k]}/5</strong>
                      </td>
                    ))}
                    <td style={td}><strong style={{ color:riskColor(indexOf(q)) }}>{indexOf(q)}</strong></td>
                    <td style={{ ...td, minWidth: 260 }}>
                      <input value={q.evidence} onChange={e => update(q.id, { evidence:e.target.value })} placeholder={T.evidence} style={input} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "schemas" && <div style={{ marginTop:20, display:"grid", gap:18 }}><CausalSchema/><BowTieSchema/><DataMartSchema/></div>}
      {tab === "diagrams" && <div style={{ marginTop:20, display:"grid", gap:18 }}><Matrix questions={questions}/><CausalSchema/></div>}
      {tab === "photos" && <div style={{ marginTop:20 }}><PhotoEvidence/></div>}
      {tab === "method" && (
        <Card style={{ marginTop:20 }}>
          <h2>Méthode de conception</h2>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))", gap:14 }}>
            {["Observer", "Questionner", "Mesurer", "Analyser", "Prévenir", "Suivre"].map((x,i) => (
              <div key={x} style={{ padding:18, borderRadius:22, border:`1px solid ${C.border}`, background:"rgba(2,6,23,.55)" }}>
                <div style={{ width:44, height:44, borderRadius:16, display:"grid", placeItems:"center", background:"linear-gradient(135deg,#38bdf8,#a855f7)", fontWeight:900 }}>{i+1}</div>
                <h3>{x}</h3>
                <p style={{ color:C.muted }}>terrain · vidéo · questionnaire · BI · prévention</p>
              </div>
            ))}
          </div>
        </Card>
      )}
      {tab === "report" && (
        <Card style={{ marginTop:20 }}>
          <h2>Rapport global</h2>
          <p style={{ color:C.muted, lineHeight:1.8 }}>Index global: {stats.avg}/100 · Questions répondues: {stats.answered}/{stats.total} · Critiques: {stats.critical}</p>
          <pre style={{ padding:18, borderRadius:18, background:"rgba(2,6,23,.7)", color:C.muted, overflowX:"auto" }}>{JSON.stringify({ lang, stats, sample: questions.slice(0,4) }, null, 2)}</pre>
        </Card>
      )}
    </main>
  );
}

const select = { width:"100%", padding:12, borderRadius:14, background:"#020617", color:"#fff", border:`1px solid ${C.border}` };
const primaryBtn = { marginTop:10, width:"100%", padding:13, borderRadius:16, border:0, color:"#fff", background:"linear-gradient(135deg,#38bdf8,#6366f1)", fontWeight:900 };
const tabBtn = { padding:"11px 15px", borderRadius:16, border:`1px solid ${C.border}`, color:C.text, background:"rgba(255,255,255,.05)", fontWeight:800, cursor:"pointer" };
const activeTab = { ...tabBtn, border:`1px solid ${C.cyan}`, background:"rgba(56,189,248,.18)" };
const td = { padding:12, background:"rgba(2,6,23,.55)", borderTop:`1px solid ${C.border}`, borderBottom:`1px solid ${C.border}`, verticalAlign:"top" };
const input = { width:"100%", padding:10, borderRadius:12, border:`1px solid ${C.border}`, background:"#020617", color:"#fff" };
