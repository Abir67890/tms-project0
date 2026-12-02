"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React, { useMemo, useState } from "react";

const LANGS = {
  fr: "Français",
  ar: "العربية",
  tn: "Tounsi",
  en: "English",
};

const DIMENSIONS = [
  "Synthèse",
  "Schémas",
  "Photos terrain",
  "Symptômes TMS",
  "Exposition biomécanique",
  "Prescrit/Réel",
  "Organisation",
  "RPS",
  "Ambiances physiques",
  "Fatigue",
  "Qualité",
  "HSE",
  "Prévention",
  "Questions ouvertes",
];

const QUESTIONS = [
  ["sym_neck", "Symptômes TMS", "Opérateur", "score", false, "Douleurs cervicales au cours des 7 derniers jours.", "هل شعرت بألم في الرقبة خلال آخر 7 أيام؟", "حسّيت بوجيعة في الرقبة في آخر 7 أيام؟", "Neck pain during the last 7 days."],
  ["sym_shoulder", "Symptômes TMS", "Opérateur", "score", false, "Douleurs aux épaules au cours des 7 derniers jours.", "هل شعرت بألم في الكتفين خلال آخر 7 أيام؟", "كتافك وجعوك في آخر 7 أيام؟", "Shoulder pain during the last 7 days."],
  ["sym_wrist", "Symptômes TMS", "Opérateur", "score", false, "Douleurs poignets, mains ou doigts.", "هل توجد آلام في المعصم أو اليد أو الأصابع؟", "عندك وجيعة في المعصم، اليد ولا الصوابع؟", "Pain in wrists, hands or fingers."],
  ["sym_back", "Symptômes TMS", "Opérateur", "score", false, "Douleurs lombaires au cours des 7 derniers jours.", "هل شعرت بألم أسفل الظهر خلال آخر 7 أيام؟", "حسّيت بوجيعة في أسفل الظهر في آخر 7 أيام؟", "Lower back pain during the last 7 days."],

  ["bio_trunk", "Exposition biomécanique", "Observation", "score", false, "Tronc souvent penché vers l’avant pendant le travail.", "الجذع يكون غالبًا منحنياً إلى الأمام أثناء العمل.", "بدنك غالبًا يولي مايل لقدّام وقت الخدمة.", "Trunk often bent forward during work."],
  ["bio_neck", "Exposition biomécanique", "Observation", "score", false, "Cou souvent fléchi ou tourné pour contrôler la précision.", "الرقبة غالبًا منحنية أو ملتوية لمراقبة الدقة.", "رقبتك برشة مرات مطوية ولا دايرة باش تراقب الدقة.", "Neck often bent or rotated for precision control."],
  ["bio_shoulder", "Exposition biomécanique", "Observation", "score", false, "Épaules souvent élevées ou bras éloignés du corps.", "الكتفان غالبًا مرفوعان أو الذراعان بعيدتان عن الجسم.", "كتافك يطلعوا ولا يديك تبعد على بدنك وقت الخدمة.", "Shoulders often raised or arms away from the body."],
  ["bio_wrist", "Exposition biomécanique", "Observation", "score", false, "Poignets souvent pliés, déviés ou en torsion.", "المعصمان غالبًا مثنيان أو منحرفان أو ملتويان.", "معصمك برشة مرات يتلوى ولا يخرج على الوضعية العادية.", "Wrists often bent, deviated or twisted."],
  ["bio_repeat", "Exposition biomécanique", "Observation", "score", false, "Gestes répétitifs avec mains ou doigts.", "حركات متكررة باليدين أو الأصابع.", "حركات تتعاود برشة باليدين ولا الصوابع.", "Repetitive hand or finger movements."],
  ["bio_fabric", "Exposition biomécanique", "Observation", "score", false, "Manipulation fréquente de tissus lourds ou volumineux.", "تداول متكرر لأقمشة ثقيلة أو كبيرة الحجم.", "تخدم برشة بقماش ثقيل ولا كبير.", "Frequent handling of heavy or bulky fabrics."],

  ["gap_standard", "Prescrit/Réel", "Fiche opération", "score", true, "Le travail réel correspond à la fiche d’opération prescrite.", "هل العمل الحقيقي مطابق لبطاقة العملية المحددة؟", "الخدمة الحقيقية كيف كيف مع fiche متاع العملية؟", "Real work matches the prescribed operation sheet."],
  ["gap_hidden", "Prescrit/Réel", "Observation", "score", false, "Ajustements non prévus fréquents.", "تعديلات غير مبرمجة تحدث بشكل متكرر.", "تبديلات موش مكتوبة تصير برشة.", "Frequent unplanned adjustments."],
  ["gap_dimensions", "Prescrit/Réel", "Observation", "score", false, "Dimensions variables modifiant fortement la méthode de travail.", "الأبعاد المتغيرة تغيّر طريقة العمل بشكل كبير.", "المقاسات تتبدل وتبدل معاها طريقة الخدمة.", "Variable dimensions strongly change the work method."],
  ["gap_cadence", "Prescrit/Réel", "Vidéo", "score", false, "Cadence réelle supérieure à la cadence prescrite.", "الإيقاع الحقيقي أسرع من الإيقاع المحدد.", "الرتم الحقيقي أسرع من الرتم المكتوب.", "Actual pace is higher than prescribed pace."],

  ["org_volume", "Organisation", "Opérateur", "score", true, "Volume de production compatible avec le temps disponible.", "هل حجم الإنتاج مناسب للوقت المتاح؟", "كمية الخدمة مناسبة للوقت الموجود؟", "Production volume is compatible with available time."],
  ["org_rotation", "Organisation", "Opérateur", "score", true, "Rotations de poste suffisantes.", "هل توجد دورات كافية بين المناصب؟", "فما تبديل postes كفاية؟", "Job rotation is sufficient."],
  ["org_space", "Organisation", "Observation", "score", false, "Espace insuffisant pour manipuler les grandes pièces textiles.", "المساحة غير كافية للتعامل مع القطع النسيجية الكبيرة.", "البلاصة موش كافية باش تخدم بالقماش الكبير.", "Insufficient space to handle large textile pieces."],

  ["rps_fast", "RPS", "Opérateur", "score", false, "Devoir travailler très vite.", "ضرورة العمل بسرعة كبيرة.", "لازم تخدم بسرعة برشة.", "Having to work very fast."],
  ["rps_contradictory", "RPS", "Opérateur", "score", false, "Demandes contradictoires.", "طلبات متناقضة.", "طلبات متناقضة.", "Contradictory demands."],
  ["rps_support", "RPS", "Opérateur", "score", true, "Soutien suffisant du responsable.", "دعم كافٍ من المسؤول.", "المسؤول يعاونك كفاية.", "Sufficient supervisor support."],

  ["env_light", "Ambiances physiques", "Mesure", "score", true, "Éclairage suffisant pour les tâches de précision.", "الإضاءة كافية للمهام الدقيقة.", "الضو كافي للخدمة الدقيقة؟", "Lighting is sufficient for precision tasks."],
  ["env_shadow", "Ambiances physiques", "Observation", "score", false, "Zones d’ombre gênantes sur le plan de travail.", "وجود مناطق ظل مزعجة على سطح العمل.", "فما ظلال تقلقك فوق بلاصة الخدمة.", "Disturbing shadow areas on the work surface."],
  ["env_temp", "Ambiances physiques", "Mesure", "score", false, "Température inconfortable pendant le travail.", "درجة الحرارة غير مريحة أثناء العمل.", "السخانة ولا البرد يقلقوك وقت الخدمة.", "Uncomfortable temperature during work."],
  ["env_dust", "Ambiances physiques", "Opérateur", "score", false, "Poussière textile ou fibres provoquant gêne respiratoire.", "غبار النسيج أو الألياف يسببان إزعاجًا تنفسيًا.", "غبرة القماش ولا الفيبر يضايقك في النفس.", "Textile dust or fibers cause respiratory discomfort."],

  ["fatigue_posture", "Fatigue", "Observation", "score", false, "Posture se dégradant en fin de poste.", "الوضعية تتدهور في نهاية الحصة.", "وقفتك/قعدتك تولي أخيب في آخر النهار.", "Posture deteriorates at the end of the shift."],
  ["fatigue_precision", "Fatigue", "Opérateur", "score", false, "Perte de précision en fin de poste.", "نقص في الدقة في نهاية الحصة.", "الدقة تنقص في آخر النهار.", "Loss of precision at the end of the shift."],
  ["fatigue_error", "Fatigue", "Opérateur", "score", false, "Fatigue augmentant le risque d’erreur ou de retouche.", "التعب يزيد خطر الخطأ أو إعادة العمل.", "التعب يزيد الغلط والرتوش.", "Fatigue increases the risk of error or rework."],

  ["quality_defects", "Qualité", "Qualité", "score", false, "Défauts qualité fréquents liés à la fatigue ou à la posture.", "عيوب الجودة متكررة ومرتبطة بالتعب أو الوضعية.", "العيوب تتعاود وتنجم تكون من التعب ولا الوقفة.", "Frequent quality defects linked to fatigue or posture."],
  ["quality_rework", "Qualité", "Qualité", "score", false, "Retouches augmentant la charge de travail réelle.", "إعادة العمل تزيد العبء الحقيقي.", "الرتوش تزيد الحمل الحقيقي متاع الخدمة.", "Rework increases the real workload."],
  ["quality_qrqc", "Qualité", "Qualité", "score", true, "Les causes des défauts sont analysées avec une logique QRQC / 5M.", "يتم تحليل أسباب العيوب بمنهج QRQC / 5M.", "أسباب العيوب تتحلل بطريقة QRQC / 5M.", "Defect causes are analyzed using QRQC / 5M logic."],

  ["hse_epi", "HSE", "Audit HSE", "score", true, "EPI adaptés disponibles, utilisés et entretenus.", "معدات الوقاية الفردية متوفرة ومستخدمة ومصانة.", "EPI موجودة، مستعملة ومصانة.", "Appropriate PPE is available, used and maintained."],
  ["hse_walkways", "HSE", "Audit HSE", "score", true, "Allées de circulation dégagées et sécurisées.", "ممرات الحركة واضحة وآمنة.", "الممرات محلولة وآمنة.", "Walkways are clear and safe."],
  ["hse_nearmiss", "HSE", "Audit HSE", "score", true, "Les presque accidents sont signalés et traités.", "يتم الإبلاغ عن الحوادث الوشيكة ومعالجتها.", "presque accidents يتقالوا ويتصلحوا.", "Near misses are reported and addressed."],

  ["prev_height", "Prévention", "Interprétation", "score", false, "Adapter la hauteur du poste réduirait les douleurs.", "تعديل ارتفاع محطة العمل يمكن أن يقلل الألم.", "تعديل علوّ البلاصة ينقص الوجيعة.", "Adjusting workstation height would reduce pain."],
  ["prev_handling", "Prévention", "Interprétation", "score", false, "Une aide à la manipulation des grandes pièces serait utile.", "وسيلة مساعدة للتعامل مع القطع الكبيرة ستكون مفيدة.", "معاونة في القماش الكبير تنفع.", "Assistance for handling large pieces would be useful."],
  ["prev_rotation", "Prévention", "Interprétation", "score", false, "Une rotation de poste mieux conçue réduirait la fatigue.", "تدوير أفضل للمناصب يقلل التعب.", "rotation أحسن تنقص التعب.", "Better job rotation would reduce fatigue."],

  ["open_task", "Questions ouvertes", "Opérateur", "text", false, "Quelle tâche semble la plus pénible physiquement et pourquoi ?", "ما هي المهمة الأكثر إرهاقًا جسديًا ولماذا؟", "شنية أكثر خدمة تتعبك بدنيًا وعلاش؟", "Which task is the most physically demanding and why?"],
  ["open_fatigue", "Questions ouvertes", "Opérateur", "text", false, "À quel moment de la journée ressentez-vous le plus de fatigue ?", "في أي وقت من اليوم تشعر بأكبر قدر من التعب؟", "وقتاش في النهار تحس بالتعب أكثر؟", "At what time of day do you feel the most fatigue?"],
  ["open_gap", "Questions ouvertes", "Opérateur", "text", false, "Quelle différence voyez-vous entre fiche d’opération et travail réel ?", "ما الفرق الذي تراه بين بطاقة العملية والعمل الحقيقي؟", "شنية الفرق بين fiche operation والخدمة الحقيقية؟", "What difference do you see between the operation sheet and real work?"],
].map(([id, dim, source, type, reverse, fr, ar, tn, en]) => ({ id, dim, source, type, reverse, fr, ar, tn, en }));

const PHOTO_EVIDENCE = [
  ["Posture opérateur", "Cou, épaule, dos, poignet", "Angle · durée · fréquence"],
  ["Outil / machine", "Ciseaux, machine, pédale, fer", "Force · prise · vibration"],
  ["Éclairage", "Lux, ombre, précision visuelle", "Lux · défauts · fatigue"],
  ["Zone circulation", "Allée, chariot, stockage rouleaux", "5S · obstacle · chute"],
  ["Défaut qualité", "Retouche, erreur, reprise", "Pareto · QRQC · 5M"],
  ["Ambiance physique", "Chaleur, bruit, poussière textile", "°C · dB · poussière"],
];

function clamp(n, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(n) || 0));
}

function riskColor(score) {
  const s = clamp(score);
  if (s >= 75) return "#ef4444";
  if (s >= 55) return "#f59e0b";
  if (s >= 35) return "#eab308";
  return "#22c55e";
}

function riskLabel(score) {
  const s = clamp(score);
  if (s >= 75) return "Critique";
  if (s >= 55) return "Élevé";
  if (s >= 35) return "Modéré";
  return "Faible";
}

function scoreValue(question, raw) {
  if (raw === undefined || raw === null || raw === "") return null;
  const v = Number(raw);
  if (!Number.isFinite(v)) return null;
  const normalized = question.reverse ? 5 - v : v;
  return clamp((normalized / 5) * 100);
}

function downloadText(filename, text, type = "text/plain;charset=utf-8") {
  if (typeof window === "undefined") return;
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function Kpi({ label, value, note, hero }) {
  return (
    <div className={hero ? "mqu-kpi hero" : "mqu-kpi"}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}

function Bar({ label, value }) {
  const safe = value == null ? 0 : clamp(value);
  return (
    <div className="mqu-bar">
      <span>{label}</span>
      <div><i style={{ width: `${safe}%`, background: riskColor(safe) }} /></div>
      <b>{value == null ? "NR" : `${Math.round(safe)}%`}</b>
    </div>
  );
}

function SchemaCard({ title, children }) {
  return (
    <div className="mqu-schema-card">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

function DataMartSchema() {
  return (
    <svg className="mqu-svg" viewBox="0 0 980 520">
      <rect width="980" height="520" rx="30" fill="#f8fafc" />
      <text x="310" y="46" fontSize="24" fontWeight="900" fill="#111827">Data Mart Power BI · modèle unique</text>
      <rect x="350" y="195" width="280" height="125" rx="28" fill="#111827" />
      <text x="490" y="238" textAnchor="middle" fontSize="18" fontWeight="900" fill="#fff">fact_questionnaire_tms</text>
      <text x="490" y="266" textAnchor="middle" fontSize="12" fill="#d1d5db">score · dimension · langue · source</text>
      {[
        ["dim_operator",80,90,"#dbeafe"],["dim_station",80,340,"#ecfccb"],["dim_site",680,90,"#fef3c7"],
        ["dim_date",680,340,"#ede9fe"],["fact_video_analysis",350,72,"#fee2e2"],["fact_prescrit_reel",350,360,"#cffafe"]
      ].map(([label,x,y,fill]) => (
        <g key={label}>
          <rect x={x} y={y} width="220" height="72" rx="20" fill={fill} stroke="#94a3b8" strokeWidth="2" />
          <text x={x+110} y={y+34} textAnchor="middle" fontSize="14" fontWeight="900" fill="#111827">{label}</text>
          <text x={x+110} y={y+55} textAnchor="middle" fontSize="11" fill="#64748b">table analytique</text>
          <path d={`M${x+110} ${y+72} C 390 220, 420 245, 490 258`} stroke="#64748b" strokeWidth="2" fill="none" strokeDasharray="6 6" />
        </g>
      ))}
    </svg>
  );
}

function FlowSchema() {
  return (
    <svg className="mqu-svg" viewBox="0 0 980 430">
      <rect width="980" height="430" rx="30" fill="#f8fafc" />
      <text x="280" y="45" fontSize="24" fontWeight="900" fill="#111827">Flux unique · questionnaire vers action</text>
      {[
        ["1","Question","FR · AR · TN · EN",60,"#dbeafe"],["2","Observation","posture · geste",250,"#ecfccb"],
        ["3","Score","0–5 → 0–100",440,"#fef3c7"],["4","BI","fact_* · dim_*",630,"#ede9fe"],["5","CAPA","preuve · suivi",820,"#fee2e2"]
      ].map(([n,title,sub,x,fill], i) => (
        <g key={title}>
          <rect x={x} y="150" width="140" height="105" rx="22" fill={fill} stroke="#94a3b8" strokeWidth="2" />
          <circle cx={x+70} cy="130" r="24" fill="#111827" />
          <text x={x+70} y="138" textAnchor="middle" fontSize="18" fontWeight="900" fill="#fff">{n}</text>
          <text x={x+70} y="190" textAnchor="middle" fontSize="15" fontWeight="900" fill="#111827">{title}</text>
          <text x={x+70} y="218" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">{sub}</text>
          {i < 4 && <path d={`M${x+145} 202 L${x+180} 202`} stroke="#111827" strokeWidth="4" />}
        </g>
      ))}
    </svg>
  );
}

function BodySchema({ scores }) {
  const symptom = scores["Symptômes TMS"] ?? 0;
  const bio = scores["Exposition biomécanique"] ?? 0;
  const fatigue = scores["Fatigue"] ?? 0;
  const quality = scores["Qualité"] ?? 0;
  const global = Math.max(symptom, bio, fatigue, quality);
  return (
    <svg className="mqu-svg" viewBox="0 0 380 480">
      <rect width="380" height="480" rx="28" fill="#f8fafc" />
      <text x="190" y="36" textAnchor="middle" fontSize="18" fontWeight="900" fill="#111827">Carte corporelle TMS</text>
      <circle cx="190" cy="82" r="34" fill="#e5e7eb" stroke="#111827" />
      <rect x="155" y="118" width="70" height="34" rx="17" fill={riskColor(symptom)} opacity="0.78" stroke="#111827" />
      <rect x="135" y="154" width="110" height="135" rx="45" fill={riskColor(bio)} opacity="0.65" stroke="#111827" />
      <rect x="82" y="160" width="62" height="150" rx="28" fill={riskColor(Math.max(bio,fatigue))} opacity="0.68" stroke="#111827" />
      <rect x="236" y="160" width="62" height="150" rx="28" fill={riskColor(Math.max(bio,fatigue))} opacity="0.68" stroke="#111827" />
      <rect x="88" y="300" width="56" height="46" rx="20" fill={riskColor(Math.max(symptom,quality))} opacity="0.78" stroke="#111827" />
      <rect x="236" y="300" width="56" height="46" rx="20" fill={riskColor(Math.max(symptom,quality))} opacity="0.78" stroke="#111827" />
      <rect x="150" y="294" width="48" height="118" rx="22" fill={riskColor(global*0.65)} opacity="0.5" stroke="#111827" />
      <rect x="202" y="294" width="48" height="118" rx="22" fill={riskColor(global*0.65)} opacity="0.5" stroke="#111827" />
    </svg>
  );
}

function WorkstationSchema() {
  return (
    <svg className="mqu-svg" viewBox="0 0 980 520">
      <rect width="980" height="520" rx="30" fill="#f8fafc" />
      <text x="300" y="45" fontSize="24" fontWeight="900" fill="#111827">Poste textile · points de preuve</text>
      <rect x="190" y="300" width="600" height="34" rx="10" fill="#94a3b8" />
      <rect x="275" y="250" width="430" height="50" rx="14" fill="#dbeafe" stroke="#2563eb" />
      <text x="490" y="280" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1e3a8a">Grande pièce textile / rideau</text>
      <circle cx="500" cy="145" r="28" fill="#e5e7eb" stroke="#111827" />
      <path d="M500 174 L500 255" stroke="#111827" strokeWidth="12" strokeLinecap="round" />
      <path d="M500 200 L420 260" stroke="#111827" strokeWidth="10" strokeLinecap="round" />
      <path d="M500 200 L585 260" stroke="#111827" strokeWidth="10" strokeLinecap="round" />
      <path d="M500 255 L455 330" stroke="#111827" strokeWidth="10" strokeLinecap="round" />
      <path d="M500 255 L550 330" stroke="#111827" strokeWidth="10" strokeLinecap="round" />
      {[
        ["Cou fléchi",530,120,650,105],["Épaule élevée",590,245,730,220],["Poignet dévié",420,260,250,220],
        ["Hauteur table",730,315,845,350],["Éclairage / ombre",350,80,190,95]
      ].map(([label,x1,y1,x2,y2]) => (
        <g key={label}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#ef4444" strokeWidth="3" strokeDasharray="6 5" />
          <rect x={x2-70} y={y2-20} width="140" height="38" rx="18" fill="#fff" stroke="#ef4444" />
          <text x={x2} y={y2+5} textAnchor="middle" fontSize="12" fontWeight="900" fill="#991b1b">{label}</text>
        </g>
      ))}
    </svg>
  );
}

function IshikawaSchema() {
  return (
    <svg className="mqu-svg" viewBox="0 0 980 500">
      <rect width="980" height="500" rx="30" fill="#f8fafc" />
      <text x="300" y="45" fontSize="24" fontWeight="900" fill="#111827">Ishikawa 5M · retouches et TMS</text>
      <line x1="120" y1="250" x2="760" y2="250" stroke="#111827" strokeWidth="5" />
      <polygon points="760,230 850,250 760,270" fill="#111827" />
      <rect x="780" y="205" width="150" height="90" rx="20" fill="#fee2e2" stroke="#ef4444" />
      <text x="855" y="242" textAnchor="middle" fontSize="14" fontWeight="900" fill="#991b1b">Défaut +</text>
      <text x="855" y="262" textAnchor="middle" fontSize="14" fontWeight="900" fill="#991b1b">surcharge</text>
      {[
        ["Méthode","écarts prescrit/réel",230,130,330,250],["Main-d’œuvre","fatigue · douleur",360,130,430,250],
        ["Machine","réglage · outil",520,130,530,250],["Matière","tissu lourd · glissant",270,370,350,250],
        ["Milieu","lumière · chaleur",450,370,500,250],["Management","cadence · urgence",620,370,610,250]
      ].map(([a,b,x,y,x2,y2]) => (
        <g key={a}>
          <line x1={x} y1={y} x2={x2} y2={y2} stroke="#475569" strokeWidth="3" />
          <rect x={x-90} y={y-35} width="180" height="60" rx="16" fill="#fff" stroke="#94a3b8" />
          <text x={x} y={y-10} textAnchor="middle" fontSize="13" fontWeight="900" fill="#111827">{a}</text>
          <text x={x} y={y+10} textAnchor="middle" fontSize="11" fill="#64748b">{b}</text>
        </g>
      ))}
    </svg>
  );
}

function PdcaSchema() {
  return (
    <svg className="mqu-svg" viewBox="0 0 760 520">
      <rect width="760" height="520" rx="30" fill="#f8fafc" />
      <text x="230" y="45" fontSize="24" fontWeight="900" fill="#111827">PDCA / CAPA</text>
      {[
        ["PLAN","diagnostic · score",380,130,"#dbeafe"],["DO","action terrain",560,260,"#ecfccb"],
        ["CHECK","mesure avant/après",380,390,"#fef3c7"],["ACT","standardiser",200,260,"#fee2e2"]
      ].map(([t,s,x,y,c]) => (
        <g key={t}>
          <circle cx={x} cy={y} r="72" fill={c} stroke="#94a3b8" strokeWidth="2" />
          <text x={x} y={y-6} textAnchor="middle" fontSize="18" fontWeight="900" fill="#111827">{t}</text>
          <text x={x} y={y+18} textAnchor="middle" fontSize="12" fill="#475569">{s}</text>
        </g>
      ))}
      <path d="M440 150 C520 170 560 210 565 250" stroke="#111827" strokeWidth="4" fill="none" />
      <path d="M535 320 C500 370 460 392 405 395" stroke="#111827" strokeWidth="4" fill="none" />
      <path d="M320 395 C260 380 210 335 202 285" stroke="#111827" strokeWidth="4" fill="none" />
      <path d="M205 235 C220 175 290 140 335 130" stroke="#111827" strokeWidth="4" fill="none" />
    </svg>
  );
}

function RiskMatrix({ score }) {
  const s = clamp(score);
  const severity = Math.max(1, Math.min(5, Math.ceil(s / 20)));
  const frequency = Math.max(1, Math.min(5, Math.ceil((s + 10) / 22)));
  return (
    <div className="mqu-matrix-wrap">
      <div className="mqu-matrix">
        {[5,4,3,2,1].map((g) =>
          [1,2,3,4,5].map((f) => {
            const val = g*f*4;
            const active = g === severity && f === frequency;
            return <div key={`${g}-${f}`} className={active ? "mqu-cell active" : "mqu-cell"} style={{ background: riskColor(val) }}>{active ? "●" : ""}</div>;
          })
        )}
      </div>
      <p>Gravité {severity}/5 · Fréquence {frequency}/5</p>
    </div>
  );
}

function PhotoEvidence() {
  return (
    <div className="mqu-photo-module">
      <div className="mqu-photo-grid">
        {PHOTO_EVIDENCE.map(([title, detail, metric]) => (
          <div className="mqu-photo-card" key={title}>
            <div className="mqu-photo-placeholder">
              <svg viewBox="0 0 240 150">
                <rect width="240" height="150" rx="18" fill="#f8fafc" />
                <circle cx="64" cy="52" r="20" fill="#cbd5e1" />
                <path d="M30 122 L88 78 L126 108 L160 70 L214 122 Z" fill="#94a3b8" />
                <rect x="18" y="18" width="204" height="114" rx="14" fill="none" stroke="#64748b" strokeDasharray="8 6" />
              </svg>
              <span>PHOTO</span>
            </div>
            <h4>{title}</h4>
            <p>{detail}</p>
            <small>{metric}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MultilingualQuestionnaireVisualReportSBM() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [lang, setLang] = useState("fr");
  const [activeDim, setActiveDim] = useState("Synthèse");
  const [answers, setAnswers] = useState({});
  const [comments, setComments] = useState({});

  const scoreQuestions = QUESTIONS.filter((q) => q.type === "score");

  const dimensionScores = useMemo(() => {
    const output = {};
    for (const dim of DIMENSIONS) {
      const qs = scoreQuestions.filter((q) => q.dim === dim);
      const values = qs.map((q) => scoreValue(q, answers[q.id])).filter((v) => v != null);
      output[dim] = values.length ? values.reduce((s, v) => s + v, 0) / values.length : null;
    }
    return output;
  }, [answers]);

  const globalScore = useMemo(() => {
    const values = Object.entries(dimensionScores)
      .filter(([dim]) => !["Questions ouvertes","Schémas","Photos terrain","Synthèse"].includes(dim))
      .map(([, value]) => value)
      .filter((v) => v != null);
    return values.length ? values.reduce((s, v) => s + v, 0) / values.length : null;
  }, [dimensionScores]);

  const answeredScoreCount = scoreQuestions.filter((q) => scoreValue(q, answers[q.id]) != null).length;
  const answeredTextCount = QUESTIONS.filter((q) => q.type === "text" && String(answers[q.id] || "").trim()).length;
  const criticalCount = scoreQuestions.filter((q) => {
    const value = scoreValue(q, answers[q.id]);
    return value != null && value >= 75;
  }).length;

  const fillDemo = () => {
    const demo = {};
    scoreQuestions.forEach((q, index) => {
      demo[q.id] = [1,2,3,4,2,5][index % 6];
    });
    setAnswers(demo);
  };

  const exportJson = () => {
    downloadText("sbm-questionnaire-no-doublure.json", JSON.stringify({
      module: "MultilingualQuestionnaireVisualReportSBM",
      generatedAt: new Date().toISOString(),
      lang,
      globalScore,
      dimensionScores,
      answers,
      comments,
      questions: QUESTIONS,
      photoEvidence: PHOTO_EVIDENCE,
      powerBi: {
        factTables: ["fact_questionnaire_tms", "fact_analyses_tms", "fact_prescrit_reel", "fact_fatigue_timeline"],
        dimensions: ["dim_operator", "dim_station", "dim_site", "dim_date"],
        grain: "1 questionnaire response",
      },
    }, null, 2), "application/json;charset=utf-8");
  };

  const visibleQuestions = QUESTIONS.filter((q) => q.dim === activeDim);
  const scoreText = globalScore == null ? "Non renseigné" : `${Math.round(globalScore)}%`;
  const riskText = globalScore == null ? "À compléter" : riskLabel(globalScore);

  return (
    <>
      <section className="page mqu-page">
        <p className="kicker">QUESTIONNAIRE BI · NO DOUBLURE · SCHÉMAS · PHOTOS</p>
        <h2>Module unique : questions, schémas, photos terrain, scoring fiable</h2>
        <p>
          Cette version centralise les données et évite la duplication : une seule banque de questions,
          une seule liste photos, des schémas dédiés et une navigation par onglets.
        </p>

        <div className="mqu-toolbar">
          {Object.entries(LANGS).map(([key, label]) => (
            <button key={key} type="button" className={lang === key ? "active" : ""} onClick={() => setLang(key)}>
              {label}
            </button>
          ))}
          <button type="button" onClick={fillDemo}>Remplir démo</button>
          <button type="button" onClick={exportJson}>Export JSON</button>
        </div>

        <div className="mqu-kpi-grid">
          <Kpi hero label="Score global" value={scoreText} note={riskText} />
          <Kpi label="Réponses scorées" value={`${answeredScoreCount}/${scoreQuestions.length}`} note="NR ignoré dans le calcul" />
          <Kpi label="Questions ouvertes" value={answeredTextCount} note="Verbatim opérateur" />
          <Kpi label="Alertes critiques" value={criticalCount} note="Score ≥ 75%" />
          <Kpi label="Questions uniques" value={QUESTIONS.length} note="sans doublure" />
          <Kpi label="Schémas" value="6" note="BI · flux · corps · poste · 5M · PDCA" />
          <Kpi label="Photos prévues" value={PHOTO_EVIDENCE.length} note="preuves terrain" />
          <Kpi label="Power BI" value="Ready" note="fact_* + dim_*" />
        </div>

        <div className="mqu-tabs">
          {DIMENSIONS.map((dim) => (
            <button key={dim} type="button" className={activeDim === dim ? "active" : ""} onClick={() => setActiveDim(dim)}>
              {dim}
            </button>
          ))}
        </div>
      </section>

      {activeDim === "Synthèse" && (
        <section className="page mqu-page">
          <p className="kicker">Synthèse visuelle</p>
          <h2>Scores, carte corporelle, matrice et preuves</h2>
          <div className="mqu-visual-grid">
            <div className="mqu-panel">
              <h3>Scores par dimension</h3>
              {DIMENSIONS.filter((d) => !["Synthèse","Questions ouvertes","Schémas","Photos terrain"].includes(d)).map((dim) => (
                <Bar key={dim} label={dim} value={dimensionScores[dim]} />
              ))}
            </div>
            <div className="mqu-panel"><h3>Carte TMS</h3><BodySchema scores={dimensionScores} /></div>
            <div className="mqu-panel"><h3>Matrice risque</h3><RiskMatrix score={globalScore ?? 0} /></div>
            <div className="mqu-panel">
              <h3>Règles anti-doublure</h3>
              <ul>
                <li>Une seule source : <b>QUESTIONS</b>.</li>
                <li>Une seule liste : <b>PHOTO_EVIDENCE</b>.</li>
                <li>Les traductions sont dans chaque question, non répétées en pages multiples.</li>
                <li>Les questions non répondues restent <b>NR</b>.</li>
              </ul>
            </div>
          </div>
        </section>
      )}

      {activeDim === "Schémas" && (
        <>
          <section className="page mqu-page">
            <p className="kicker">Schémas BI et décisionnels</p>
            <h2>Architecture, flux, causes et amélioration continue</h2>
            <SchemaCard title="1. Data Mart Power BI"><DataMartSchema /></SchemaCard>
            <SchemaCard title="2. Flux questionnaire → CAPA"><FlowSchema /></SchemaCard>
          </section>

          <section className="page mqu-page">
            <p className="kicker">Schémas ergonomiques</p>
            <h2>Corps, poste textile, Ishikawa et PDCA</h2>
            <div className="mqu-visual-grid">
              <SchemaCard title="3. Carte corporelle TMS"><BodySchema scores={dimensionScores} /></SchemaCard>
              <SchemaCard title="4. Poste textile"><WorkstationSchema /></SchemaCard>
              <SchemaCard title="5. Ishikawa 5M"><IshikawaSchema /></SchemaCard>
              <SchemaCard title="6. PDCA / CAPA"><PdcaSchema /></SchemaCard>
            </div>
          </section>
        </>
      )}

      {activeDim === "Photos terrain" && (
        <section className="page mqu-page">
          <p className="kicker">Photos terrain</p>
          <h2>Preuves visuelles structurées, sans doublons</h2>
          <PhotoEvidence />
          <table>
            <thead>
              <tr><th>Photo</th><th>Pourquoi</th><th>Indicateur</th><th>Action associée</th></tr>
            </thead>
            <tbody>
              <tr><td>Posture</td><td>Vérifier flexion, élévation, torsion</td><td>Angle + durée</td><td>Réglage poste</td></tr>
              <tr><td>Outil</td><td>Observer prise, effort, vibration</td><td>Force + répétition</td><td>Outil neutre</td></tr>
              <tr><td>Éclairage</td><td>Repérer ombres et fatigue visuelle</td><td>Lux + défauts</td><td>Éclairage local</td></tr>
              <tr><td>Qualité</td><td>Relier retouches et surcharge</td><td>Pareto défauts</td><td>QRQC ergonomique</td></tr>
            </tbody>
          </table>
        </section>
      )}

      {activeDim !== "Synthèse" && activeDim !== "Schémas" && activeDim !== "Photos terrain" && (
        <section className="page mqu-page">
          <p className="kicker">Questionnaire actif · {activeDim}</p>
          <h2>{activeDim}</h2>
          <div className="mqu-question-grid">
            {visibleQuestions.map((q) => {
              const value = scoreValue(q, answers[q.id]);
              return (
                <div key={q.id} className="mqu-question-card">
                  <div className="mqu-question-head">
                    <span>{q.source}</span>
                    <b>{q.reverse ? "Inversée" : "Directe"}</b>
                  </div>
                  <h3 dir={lang === "ar" || lang === "tn" ? "rtl" : "ltr"}>{q[lang]}</h3>
                  <details>
                    <summary>Traductions</summary>
                    <p><b>FR:</b> {q.fr}</p>
                    <p dir="rtl"><b>AR:</b> {q.ar}</p>
                    <p dir="rtl"><b>TN:</b> {q.tn}</p>
                    <p><b>EN:</b> {q.en}</p>
                  </details>
                  {q.type === "score" ? (
                    <>
                      <div className="mqu-score-row">
                        {[0,1,2,3,4,5].map((n) => (
                          <button key={n} type="button" className={Number(answers[q.id]) === n ? "active" : ""} onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: n }))}>
                            {n}
                          </button>
                        ))}
                      </div>
                      <Bar label={value == null ? "Non répondu" : riskLabel(value)} value={value} />
                    </>
                  ) : (
                    <textarea value={answers[q.id] || ""} onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))} placeholder="Réponse ouverte..." />
                  )}
                  <textarea value={comments[q.id] || ""} onChange={(e) => setComments((prev) => ({ ...prev, [q.id]: e.target.value }))} placeholder="Commentaire terrain, preuve, action recommandée..." />
                </div>
              );
            })}
          </div>
        </section>
      )}

      <style>{`
        .mqu-page{position:relative}
        .mqu-toolbar,.mqu-tabs{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0}
        .mqu-toolbar button,.mqu-tabs button,.mqu-score-row button{border:1px solid #111827;border-radius:999px;background:#fff;color:#111827;padding:9px 14px;font-weight:900;cursor:pointer}
        .mqu-toolbar button.active,.mqu-tabs button.active,.mqu-score-row button.active{background:#111827;color:#fff}
        .mqu-kpi-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:18px 0}
        .mqu-kpi{border:1px solid #d1d5db;border-radius:18px;padding:14px;background:#fff;box-shadow:0 10px 24px rgba(15,23,42,.08);min-height:105px}
        .mqu-kpi.hero{background:linear-gradient(135deg,#111827,#334155);color:#fff}
        .mqu-kpi span{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.08em;opacity:.72;font-weight:900}
        .mqu-kpi strong{display:block;font-size:24px;margin:8px 0;line-height:1.1}
        .mqu-kpi small{display:block;font-size:11px;opacity:.76;line-height:1.35}
        .mqu-visual-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:18px 0}
        .mqu-panel,.mqu-question-card,.mqu-photo-module,.mqu-schema-card{border:1px solid #d1d5db;border-radius:22px;padding:16px;background:#fff;box-shadow:0 14px 30px rgba(15,23,42,.08)}
        .mqu-svg{width:100%;display:block;border:1px solid #e5e7eb;border-radius:24px;background:#fff;box-shadow:0 14px 35px rgba(15,23,42,.08);margin:18px 0}
        .mqu-bar{display:grid;grid-template-columns:160px 1fr 52px;gap:10px;align-items:center;margin:10px 0;font-size:12px;font-weight:800}
        .mqu-bar div{height:12px;background:#e5e7eb;border-radius:999px;overflow:hidden}
        .mqu-bar i{display:block;height:100%;border-radius:999px}
        .mqu-matrix{display:grid;grid-template-columns:repeat(5,42px);grid-auto-rows:42px;gap:6px;justify-content:center;margin:24px auto}
        .mqu-cell{border-radius:12px;opacity:.58;display:grid;place-items:center;color:white;font-weight:900}
        .mqu-cell.active{opacity:1;outline:4px solid #111827}
        .mqu-matrix-wrap p{text-align:center;color:#475569;font-size:12px;font-weight:900}
        .mqu-photo-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:16px 0}
        .mqu-photo-card{border:1px solid #d1d5db;border-radius:20px;padding:12px;background:#f8fafc;box-shadow:0 10px 24px rgba(15,23,42,.06)}
        .mqu-photo-placeholder{position:relative;border-radius:18px;overflow:hidden;background:#fff;border:1px dashed #94a3b8}
        .mqu-photo-placeholder svg{width:100%;display:block}
        .mqu-photo-placeholder span{position:absolute;right:10px;bottom:10px;background:#ef4444;color:#fff;border-radius:999px;padding:5px 9px;font-size:11px;font-weight:900}
        .mqu-photo-card h4{margin:10px 0 4px;color:#111827}
        .mqu-photo-card p{color:#64748b;font-size:12px;line-height:1.35;margin:0 0 10px}
        .mqu-photo-card small{display:inline-flex;border:1px solid #cbd5e1;border-radius:999px;background:#fff;padding:5px 8px;font-size:11px;color:#475569;font-weight:800}
        .mqu-question-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:18px 0}
        .mqu-question-head{display:flex;justify-content:space-between;gap:12px;align-items:center}
        .mqu-question-head span,.mqu-question-head b{display:inline-flex;border-radius:999px;background:#f8fafc;border:1px solid #e5e7eb;padding:5px 9px;font-size:11px;font-weight:900;color:#475569}
        .mqu-question-card h3{color:#111827;font-size:18px;margin:12px 0;line-height:1.35}
        .mqu-question-card details{border:1px solid #e5e7eb;border-radius:14px;padding:10px;background:#f8fafc;margin:10px 0;color:#475569;font-size:12px}
        .mqu-question-card summary{cursor:pointer;font-weight:900;color:#111827}
        .mqu-score-row{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
        .mqu-score-row button{width:40px;height:40px;padding:0}
        .mqu-question-card textarea{width:100%;min-height:70px;border:1px solid #cbd5e1;border-radius:14px;padding:10px;font-weight:700;resize:vertical;margin-top:10px}
        @media print{.mqu-toolbar,.mqu-tabs,.mqu-score-row,details{display:none}.mqu-page{break-inside:avoid;page-break-inside:avoid}}
        @media(max-width:900px){.mqu-kpi-grid,.mqu-visual-grid,.mqu-question-grid,.mqu-photo-grid{grid-template-columns:1fr}}
      `}</style>
    </>
  );
}


