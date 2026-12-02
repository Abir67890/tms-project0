"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React, { useMemo, useState } from "react";

const LANGS = {
  fr: { label: "FR", dir: "ltr", title: "Français" },
  en: { label: "EN", dir: "ltr", title: "English" },
  ar: { label: "AR", dir: "rtl", title: "العربية" },
  tn: { label: "TN", dir: "rtl", title: "تونسي" },
};

const DIMENSIONS = [
  {
    id: "symptoms",
    icon: "🧍",
    color: "#ff4d6d",
    model: "Nordic",
    label: {
      fr: "Symptômes TMS",
      en: "MSD symptoms",
      ar: "أعراض TMS",
      tn: "أوجاع TMS",
    },
  },
  {
    id: "biomechanics",
    icon: "🦴",
    color: "#8b5cf6",
    model: "RULA / REBA",
    label: {
      fr: "Exposition biomécanique",
      en: "Biomechanical exposure",
      ar: "التعرض البيوميكانيكي",
      tn: "الحركات والوضعيات",
    },
  },
  {
    id: "prescrit_reel",
    icon: "📏",
    color: "#06b6d4",
    model: "Analyse de l’activité",
    label: {
      fr: "Prescrit / Réel",
      en: "Prescribed / Real",
      ar: "الموصوف / الحقيقي",
      tn: "المكتوب / الواقع",
    },
  },
  {
    id: "organization",
    icon: "🏭",
    color: "#f59e0b",
    model: "Organisation du travail",
    label: {
      fr: "Organisation",
      en: "Organization",
      ar: "تنظيم العمل",
      tn: "تنظيم الخدمة",
    },
  },
  {
    id: "environment",
    icon: "🌡️",
    color: "#22c55e",
    model: "Ambiances physiques",
    label: {
      fr: "Ambiances physiques",
      en: "Physical environment",
      ar: "الظروف الفيزيائية",
      tn: "الضو والحرارة والغبرة",
    },
  },
  {
    id: "satisfaction",
    icon: "😊",
    color: "#a3e635",
    model: "Satisfaction au travail",
    label: {
      fr: "Satisfaction",
      en: "Satisfaction",
      ar: "الرضا",
      tn: "الرضا",
    },
  },
  {
    id: "engagement",
    icon: "🔥",
    color: "#fb923c",
    model: "Engagement",
    label: {
      fr: "Engagement",
      en: "Engagement",
      ar: "الانخراط",
      tn: "الاندماج في الخدمة",
    },
  },
  {
    id: "stress",
    icon: "⚡",
    color: "#f43f5e",
    model: "Karasek",
    label: {
      fr: "Stress",
      en: "Stress",
      ar: "الضغط النفسي",
      tn: "الستراس",
    },
  },
  {
    id: "burnout",
    icon: "🕯️",
    color: "#ef4444",
    model: "Maslach",
    label: {
      fr: "Burnout / Épuisement",
      en: "Burnout / Exhaustion",
      ar: "الاحتراق الوظيفي",
      tn: "Burnout / تعب كبير",
    },
  },
  {
    id: "mental_load",
    icon: "🧠",
    color: "#ec4899",
    model: "Charge mentale",
    label: {
      fr: "Charge mentale",
      en: "Mental load",
      ar: "العبء الذهني",
      tn: "تعب المخ والتركيز",
    },
  },
  {
    id: "autonomy",
    icon: "🧭",
    color: "#14b8a6",
    model: "Karasek",
    label: {
      fr: "Autonomie",
      en: "Autonomy",
      ar: "الاستقلالية",
      tn: "حرية التصرف",
    },
  },
  {
    id: "social_support",
    icon: "🤝",
    color: "#7c3aed",
    model: "Karasek",
    label: {
      fr: "Soutien social",
      en: "Social support",
      ar: "الدعم الاجتماعي",
      tn: "المعاونة والسند",
    },
  },
];

const QUESTIONS = [
  q("sym_neck_7d", "symptoms", "operator", 1.2, {
    fr: "Douleurs cervicales au cours des 7 derniers jours",
    en: "Neck pain during the last 7 days",
    ar: "هل شعرت بآلام في الرقبة خلال آخر 7 أيام؟",
    tn: "حسّيت بوجيعة في الرقبة في آخر 7 أيام؟",
  }),
  q("sym_shoulders_7d", "symptoms", "operator", 1.3, {
    fr: "Douleurs aux épaules au cours des 7 derniers jours",
    en: "Shoulder pain during the last 7 days",
    ar: "هل شعرت بآلام في الكتفين خلال آخر 7 أيام؟",
    tn: "وجعاتك كتافك في آخر 7 أيام؟",
  }),
  q("sym_wrists_hands", "symptoms", "operator", 1.5, {
    fr: "Douleurs aux poignets, mains ou doigts",
    en: "Pain in wrists, hands or fingers",
    ar: "هل توجد آلام في المعصم أو اليدين أو الأصابع؟",
    tn: "عندك وجيعة في المعصم، اليدين ولا الصوابع؟",
  }),
  q("sym_low_back", "symptoms", "operator", 1.4, {
    fr: "Douleurs lombaires au cours des 7 derniers jours",
    en: "Low-back pain during the last 7 days",
    ar: "هل شعرت بآلام أسفل الظهر خلال آخر 7 أيام؟",
    tn: "وجعاتك ظهرك لتحت في آخر 7 أيام؟",
  }),

  q("bio_trunk_flexion", "biomechanics", "observation", 1.5, {
    fr: "Tronc souvent penché vers l’avant pendant le travail",
    en: "Trunk often bent forward during work",
    ar: "هل يكون الجذع غالباً منحنياً إلى الأمام أثناء العمل؟",
    tn: "بدنك ديما مايل للقدام وقت الخدمة؟",
  }),
  q("bio_wrist_deviation", "biomechanics", "observation", 1.6, {
    fr: "Poignets souvent pliés, déviés ou en torsion",
    en: "Wrists often bent, deviated or twisted",
    ar: "هل يكون المعصم منثنياً أو منحرفاً أو ملتفاً؟",
    tn: "معصمك يتلوى ولا يتعوج برشا؟",
  }),
  q("bio_repetition", "biomechanics", "observation", 1.5, {
    fr: "Gestes répétitifs avec les mains ou les doigts",
    en: "Repetitive hand or finger movements",
    ar: "هل توجد حركات متكررة باليدين أو الأصابع؟",
    tn: "نفس الحركة باليدين ولا الصوابع تتعاود برشا؟",
  }),

  q("pr_match_operation_sheet", "prescrit_reel", "fiche operation", 1.4, {
    fr: "Le travail réel correspond à la fiche d’opération prescrite",
    en: "Real work corresponds to the prescribed operation sheet",
    ar: "هل يتطابق العمل الحقيقي مع بطاقة العملية الموصوفة؟",
    tn: "الخدمة في الواقع كيف اللي مكتوب في الفيـشة؟",
  }, true),
  q("pr_unplanned_adjustments", "prescrit_reel", "observation", 1.5, {
    fr: "Ajustements non prévus fréquents pendant l’activité",
    en: "Frequent unplanned adjustments during activity",
    ar: "هل توجد تعديلات غير مبرمجة بشكل متكرر أثناء النشاط؟",
    tn: "تصير تعديلات مش محسوبة برشا وقت الخدمة؟",
  }),
  q("pr_real_pace_high", "prescrit_reel", "video", 1.4, {
    fr: "La cadence réelle est supérieure à la cadence prescrite",
    en: "Real pace is higher than prescribed pace",
    ar: "هل النسق الحقيقي أسرع من النسق الموصوف؟",
    tn: "الرتم الحقيقي أسرع من اللي مكتوب؟",
  }),

  q("org_workload_time", "organization", "operator", 1.3, {
    fr: "Le volume de production est compatible avec le temps disponible",
    en: "Production volume is compatible with available time",
    ar: "هل حجم الإنتاج مناسب للوقت المتاح؟",
    tn: "كمية الخدمة مناسبة للوقت؟",
  }, true),
  q("org_rotation", "organization", "operator", 1.2, {
    fr: "Les rotations de poste sont suffisantes",
    en: "Workstation rotations are sufficient",
    ar: "هل دوران العاملين بين المحطات كافٍ؟",
    tn: "تبديل postes كافي؟",
  }, true),

  q("env_lighting", "environment", "mesure environnementale", 1.3, {
    fr: "L’éclairage est suffisant pour les tâches de précision",
    en: "Lighting is sufficient for precision tasks",
    ar: "هل الإضاءة كافية للمهام الدقيقة؟",
    tn: "الضو كافي للخدمة الدقيقة؟",
  }, true),
  q("env_temperature", "environment", "mesure environnementale", 1.2, {
    fr: "La température est inconfortable pendant le travail",
    en: "Temperature is uncomfortable during work",
    ar: "هل درجة الحرارة غير مريحة أثناء العمل؟",
    tn: "السخانة ولا البرد يقلقوك وقت الخدمة؟",
  }),
  q("env_dust_fibers", "environment", "operator", 1.3, {
    fr: "La poussière textile ou les fibres provoquent une gêne respiratoire",
    en: "Textile dust or fibers cause respiratory discomfort",
    ar: "هل يسبب غبار أو ألياف النسيج إزعاجاً تنفسياً؟",
    tn: "الغبرة ولا الفايبر متاع الثياب يقلقك في النفس؟",
  }),

  q("sat_general", "satisfaction", "operator", 1.2, {
    fr: "Je suis globalement satisfait(e) de mes conditions de travail",
    en: "I am generally satisfied with my working conditions",
    ar: "أنا راضٍ/راضية بشكل عام عن ظروف عملي",
    tn: "بصفة عامة راضي/راضية على ظروف الخدمة",
  }, true),
  q("eng_energy", "engagement", "operator", 1.2, {
    fr: "Je me sens énergique et impliqué(e) dans mon travail",
    en: "I feel energetic and involved in my work",
    ar: "أشعر بالنشاط والانخراط في عملي",
    tn: "نحس روحي ناشط/ة ومندمج/ة في خدمتي",
  }, true),

  q("stress_fast_work", "stress", "operator", 1.4, {
    fr: "Je dois travailler très vite",
    en: "I have to work very fast",
    ar: "يجب عليّ العمل بسرعة كبيرة",
    tn: "لازمني نخدم بسرعة برشا",
  }),
  q("stress_contradictory_demands", "stress", "operator", 1.3, {
    fr: "Je reçois parfois des demandes contradictoires",
    en: "I sometimes receive contradictory demands",
    ar: "أتلقى أحياناً طلبات متناقضة",
    tn: "مرات تجيني طلبات عكس بعضهم",
  }),

  q("burn_emotional_exhaustion", "burnout", "operator", 1.5, {
    fr: "Je me sens émotionnellement vidé(e) par mon travail",
    en: "I feel emotionally drained by my work",
    ar: "أشعر بأن عملي يستنزفني عاطفياً",
    tn: "نحس روحي مفرّغ/ة عاطفياً من الخدمة",
  }),
  q("burn_physical_exhaustion", "burnout", "operator", 1.5, {
    fr: "Je me sens physiquement épuisé(e) en fin de journée",
    en: "I feel physically exhausted at the end of the day",
    ar: "أشعر بالإرهاق الجسدي في نهاية اليوم",
    tn: "نحس روحي مهدود/ة بدنياً آخر النهار",
  }),

  q("mental_attention", "mental_load", "operator", 1.2, {
    fr: "Le travail demande une attention continue élevée",
    en: "The work requires high continuous attention",
    ar: "يتطلب العمل انتباهاً مستمراً وعالياً",
    tn: "الخدمة تتطلب تركيز كبير ومتواصل",
  }),
  q("auto_method", "autonomy", "operator", 1.2, {
    fr: "Je peux choisir la meilleure façon d’organiser ma tâche",
    en: "I can choose the best way to organize my task",
    ar: "يمكنني اختيار أفضل طريقة لتنظيم مهمتي",
    tn: "نجم نختار الطريقة الأنسب لتنظيم خدمتي",
  }, true),
  q("support_colleagues", "social_support", "operator", 1.2, {
    fr: "Je reçois une aide suffisante de mes collègues",
    en: "I receive sufficient help from my colleagues",
    ar: "أتلقى مساعدة كافية من زملائي",
    tn: "نلقى معاونة كافية من صحابي في الخدمة",
  }, true),
];

function q(id, dimension, source, weight, text, reverse = false) {
  return { id, dimension, source, type: "scale", weight, text, reverse };
}

function riskFromValue(value, reverse) {
  const n = Number(value || 0);
  if (!n) return 0;
  return reverse ? Math.max(0, (5 - n) * 25) : n * 20;
}

function labelRisk(score, lang) {
  if (score >= 80) return { fr: "Critique", en: "Critical", ar: "حرج", tn: "خطر برشا" }[lang];
  if (score >= 60) return { fr: "Élevé", en: "High", ar: "مرتفع", tn: "عالي" }[lang];
  if (score >= 40) return { fr: "Modéré", en: "Moderate", ar: "متوسط", tn: "متوسط" }[lang];
  if (score > 0) return { fr: "Faible", en: "Low", ar: "ضعيف", tn: "ضعيف" }[lang];
  return { fr: "Non évalué", en: "Not assessed", ar: "غير مقيّم", tn: "مازال" }[lang];
}

export default function QuestionnaireBIMultilang() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [lang, setLang] = useState("fr");
  const [activeDimension, setActiveDimension] = useState("all");
  const [answers, setAnswers] = useState({});
  const [comments, setComments] = useState({});

  const filtered = useMemo(() => {
    return QUESTIONS.filter((item) => activeDimension === "all" || item.dimension === activeDimension);
  }, [activeDimension]);

  const scores = useMemo(() => {
    const result = {};
    DIMENSIONS.forEach((dim) => {
      const items = QUESTIONS.filter((q) => q.dimension === dim.id);
      const vals = items.map((item) => riskFromValue(answers[item.id], item.reverse));
      const answered = vals.filter((v) => v > 0);
      result[dim.id] = answered.length
        ? Math.round(answered.reduce((a, b) => a + b, 0) / answered.length)
        : 0;
    });
    result.global = Math.round(
      DIMENSIONS.map((d) => result[d.id]).reduce((a, b) => a + b, 0) / DIMENSIONS.length
    );
    return result;
  }, [answers]);

  const dir = LANGS[lang].dir;

  return (
    <section className="qbiRoot" dir={dir}>
      <style>{`
        .qbiRoot {
          min-height: 100vh;
          padding: 26px;
          color: #ecfeff;
          background:
            radial-gradient(circle at top left, rgba(34,211,238,.20), transparent 34%),
            radial-gradient(circle at top right, rgba(163,230,53,.16), transparent 32%),
            linear-gradient(135deg, #061019 0%, #0f172a 48%, #111827 100%);
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .qbiHero, .qbiCard {
          border: 1px solid rgba(255,255,255,.13);
          background: linear-gradient(180deg, rgba(255,255,255,.095), rgba(255,255,255,.045));
          border-radius: 28px;
          box-shadow: 0 24px 80px rgba(0,0,0,.34);
          backdrop-filter: blur(18px);
        }
        .qbiHero {
          padding: 24px;
          margin-bottom: 18px;
        }
        .qbiHero h1 {
          margin: 10px 0 8px;
          font-size: clamp(30px, 4vw, 56px);
          line-height: .98;
          letter-spacing: -.055em;
        }
        .qbiHero p {
          margin: 0;
          max-width: 980px;
          color: rgba(236,254,255,.72);
          line-height: 1.6;
        }
        .langRow, .tabRow {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin-top: 16px;
        }
        .pillBtn {
          border: 1px solid rgba(255,255,255,.15);
          color: #ecfeff;
          background: rgba(255,255,255,.07);
          border-radius: 16px;
          padding: 10px 13px;
          cursor: pointer;
          font-weight: 900;
        }
        .pillBtn.active {
          background: linear-gradient(135deg, #22d3ee, #a3e635);
          color: #061019;
        }
        .grid {
          display: grid;
          grid-template-columns: 410px minmax(0, 1fr);
          gap: 18px;
          align-items: start;
        }
        .stack {
          display: grid;
          gap: 16px;
        }
        .qbiCard {
          padding: 18px;
        }
        .kpis {
          display: grid;
          grid-template-columns: repeat(2, minmax(0,1fr));
          gap: 10px;
        }
        .kpi {
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.06);
          border-radius: 20px;
          padding: 14px;
        }
        .kpi span {
          display: block;
          color: rgba(236,254,255,.65);
          font-size: 12px;
          margin-bottom: 6px;
        }
        .kpi strong {
          font-size: 28px;
        }
        .dimItem {
          padding: 13px;
          border-radius: 18px;
          border: 1px solid rgba(255,255,255,.11);
          background: rgba(255,255,255,.055);
          cursor: pointer;
          margin-bottom: 8px;
        }
        .bar {
          height: 9px;
          border-radius: 999px;
          background: rgba(255,255,255,.10);
          overflow: hidden;
          margin-top: 8px;
        }
        .bar i {
          height: 100%;
          display: block;
          border-radius: inherit;
        }
        .scaleTable {
          display: grid;
          gap: 7px;
        }
        .scaleRow {
          display: grid;
          grid-template-columns: 42px 105px 1fr;
          gap: 8px;
          align-items: center;
          border-radius: 14px;
          padding: 9px;
          border: 1px solid rgba(255,255,255,.10);
        }
        .modelsGrid {
          display: grid;
          gap: 12px;
        }
        .modelCard {
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.055);
          border-radius: 22px;
          padding: 14px;
        }
        .questionCard {
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.06);
          border-radius: 22px;
          padding: 16px;
          margin-bottom: 12px;
        }
        .qTop {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          align-items: flex-start;
        }
        .qTitle {
          font-weight: 950;
          line-height: 1.42;
        }
        .tag {
          display: inline-flex;
          padding: 6px 10px;
          border-radius: 999px;
          background: rgba(255,255,255,.08);
          border: 1px solid rgba(255,255,255,.12);
          color: rgba(236,254,255,.73);
          font-size: 12px;
          margin: 8px 6px 0 0;
        }
        .scaleBtns {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 8px;
          margin: 14px 0;
        }
        .scaleBtns button {
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(255,255,255,.06);
          color: #ecfeff;
          border-radius: 14px;
          padding: 10px;
          cursor: pointer;
          font-weight: 950;
        }
        .scaleBtns button.active {
          background: linear-gradient(135deg, #22d3ee, #a3e635);
          color: #061019;
        }
        textarea {
          width: 100%;
          min-height: 70px;
          resize: vertical;
          box-sizing: border-box;
          border: 1px solid rgba(255,255,255,.12);
          border-radius: 16px;
          padding: 12px;
          color: #ecfeff;
          background: rgba(2,6,23,.55);
          outline: none;
        }
        @media (max-width: 1100px) {
          .grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <header className="qbiHero">
        <div style={{ fontWeight: 950, color: "#a3e635", letterSpacing: ".08em", fontSize: 12 }}>
          SBM Tunisie · Questionnaire scientifique · TMS · RPS · Ergonomie
        </div>
        <h1>
          {lang === "en"
            ? "Multilingual questionnaire with theoretical models"
            : lang === "ar"
            ? "استبيان متعدد اللغات مع نماذج نظرية"
            : lang === "tn"
            ? "Questionnaire بلغات متعددة مع موديلات علمية"
            : "Questionnaire multilingue avec modèles théoriques"}
        </h1>
        <p>
          {lang === "en"
            ? "The technical Data Mart block has been replaced by scientific interpretation models, visual schemas and a clear 0–5 evaluation scale for each item."
            : lang === "ar"
            ? "تم تعويض جزء Data Mart التقني بنماذج علمية، مخططات تفسيرية وسلم تقييم واضح من 0 إلى 5 لكل عنصر."
            : lang === "tn"
            ? "نحّينا Data Mart وعوضناه بموديلات علمية، schémas، وسلم تقييم واضح من 0 لـ 5."
            : "Le bloc technique Data Mart est remplacé par des modèles scientifiques, des schémas explicatifs et une échelle d’évaluation claire de 0 à 5 pour chaque item."}
        </p>

        <div className="langRow">
          {Object.entries(LANGS).map(([key, item]) => (
            <button
              key={key}
              type="button"
              className={`pillBtn ${lang === key ? "active" : ""}`}
              onClick={() => setLang(key)}
            >
              {item.label} · {item.title}
            </button>
          ))}
        </div>
      </header>

      <div className="grid">
        <aside className="stack">
          <section className="qbiCard kpis">
            <div className="kpi">
              <span>Score global</span>
              <strong>{scores.global}/100</strong>
            </div>
            <div className="kpi">
              <span>Classe</span>
              <strong>{labelRisk(scores.global, lang)}</strong>
            </div>
          </section>

          <section className="qbiCard">
            <h2 style={{ marginTop: 0 }}>Échelle d’évaluation</h2>
            <p style={{ color: "rgba(236,254,255,.72)", lineHeight: 1.55 }}>
              Chaque item est coté de 0 à 5. Le score est transformé en niveau de risque.
              Pour les items inversés, une bonne réponse diminue automatiquement le risque.
            </p>
            <div className="scaleTable">
              {[
                ["0", "Non évalué", "Aucune réponse ou preuve disponible.", "rgba(148,163,184,.35)"],
                ["1", "Très faible", "Exposition rare, gêne faible, situation acceptable.", "rgba(34,197,94,.35)"],
                ["2", "Faible", "Exposition présente mais maîtrisée.", "rgba(132,204,22,.35)"],
                ["3", "Modéré", "Exposition régulière nécessitant une prévention.", "rgba(245,158,11,.42)"],
                ["4", "Élevé", "Risque important, action corrective prioritaire.", "rgba(249,115,22,.45)"],
                ["5", "Critique", "Situation critique, intervention rapide nécessaire.", "rgba(239,68,68,.55)"],
              ].map((row) => (
                <div key={row[0]} className="scaleRow" style={{ background: row[3] }}>
                  <strong>{row[0]}</strong>
                  <b>{row[1]}</b>
                  <span style={{ fontSize: 12, color: "rgba(255,255,255,.82)" }}>{row[2]}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="qbiCard">
            <h2 style={{ marginTop: 0 }}>Dimensions</h2>
            <button
              type="button"
              className={`pillBtn ${activeDimension === "all" ? "active" : ""}`}
              onClick={() => setActiveDimension("all")}
              style={{ marginBottom: 10 }}
            >
              Toutes les dimensions
            </button>
            {DIMENSIONS.map((dim) => (
              <div
                key={dim.id}
                className="dimItem"
                onClick={() => setActiveDimension(dim.id)}
                style={{ outline: activeDimension === dim.id ? `2px solid ${dim.color}` : "none" }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <b>{dim.icon} {dim.label[lang]}</b>
                  <span>{scores[dim.id]}/100</span>
                </div>
                <small style={{ color: "rgba(236,254,255,.65)" }}>Modèle : {dim.model}</small>
                <div className="bar"><i style={{ width: `${scores[dim.id]}%`, background: dim.color }} /></div>
              </div>
            ))}
          </section>
        </aside>

        <main className="stack">
          <TheoreticalModels lang={lang} />
          <section className="qbiCard">
            <h2 style={{ marginTop: 0 }}>
              {lang === "en" ? "Question items" : lang === "ar" ? "عناصر الاستبيان" : lang === "tn" ? "أسئلة" : "Items du questionnaire"}
            </h2>

            {filtered.map((item) => {
              const dim = DIMENSIONS.find((d) => d.id === item.dimension);
              const value = Number(answers[item.id] || 0);
              const risk = riskFromValue(value, item.reverse);
              return (
                <article className="questionCard" key={item.id}>
                  <div className="qTop">
                    <div>
                      <div className="qTitle">{item.text[lang]}</div>
                      <span className="tag">{dim?.icon} {dim?.label[lang]}</span>
                      <span className="tag">Modèle : {dim?.model}</span>
                      <span className="tag">Source : {item.source}</span>
                      {item.reverse ? <span className="tag">Item inversé</span> : null}
                    </div>
                    <span className="tag">{labelRisk(risk, lang)} · {Math.round(risk)}/100</span>
                  </div>

                  <div className="scaleBtns">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        className={value === n ? "active" : ""}
                        onClick={() => setAnswers((prev) => ({ ...prev, [item.id]: n }))}
                      >
                        {n}
                      </button>
                    ))}
                  </div>

                  <textarea
                    value={comments[item.id] || ""}
                    onChange={(e) => setComments((prev) => ({ ...prev, [item.id]: e.target.value }))}
                    placeholder="Commentaire, preuve terrain, photo, timestamp vidéo, explication opérateur..."
                  />
                </article>
              );
            })}
          </section>
        </main>
      </div>
    </section>
  );
}

function TheoreticalModels({ lang }) {
  const models = [
    {
      icon: "🧠",
      title: "Karasek · Demande / Autonomie / Soutien",
      color: "#f43f5e",
      text:
        "Le stress est élevé lorsque la demande psychologique est forte, la latitude décisionnelle faible et le soutien social insuffisant. Ce modèle explique les items stress, autonomie, charge mentale et soutien social.",
      a: "Demande",
      b: "Autonomie",
      c: "Soutien",
    },
    {
      icon: "⚖️",
      title: "Siegrist · Effort / Récompense",
      color: "#fb923c",
      text:
        "Le risque psychosocial augmente lorsque les efforts demandés sont élevés mais que la reconnaissance, la sécurité, le salaire symbolique ou la récompense sont faibles.",
      a: "Effort",
      b: "Récompense",
      c: "Équilibre",
    },
    {
      icon: "🕯️",
      title: "Maslach · Burnout",
      color: "#ef4444",
      text:
        "Le burnout est lu par trois dimensions : épuisement émotionnel, distance ou cynisme, et baisse du sentiment d’efficacité professionnelle.",
      a: "Épuisement",
      b: "Distance",
      c: "Efficacité",
    },
    {
      icon: "🧍",
      title: "Questionnaire Nordique · Symptômes TMS",
      color: "#06b6d4",
      text:
        "Il permet de localiser les douleurs par région corporelle : cou, épaules, coudes, poignets/mains, dos, lombaires, genoux et chevilles.",
      a: "Zone",
      b: "Durée",
      c: "Gêne",
    },
    {
      icon: "🦴",
      title: "RULA / REBA · Charge posturale",
      color: "#8b5cf6",
      text:
        "Ces méthodes relient posture, répétitivité, force, durée et segments corporels exposés pour prioriser les actions ergonomiques.",
      a: "Posture",
      b: "Force",
      c: "Répétition",
    },
    {
      icon: "📏",
      title: "Prescrit / Réel · Analyse de l’activité",
      color: "#22c55e",
      text:
        "L’analyse compare ce qui est prévu dans la fiche d’opération avec les ajustements réels imposés par les contraintes de terrain.",
      a: "Fiche",
      b: "Réel",
      c: "Écart",
    },
    {
      icon: "🌡️",
      title: "Ambiances physiques · Environnement de travail",
      color: "#a3e635",
      text:
        "Éclairage, bruit, température, humidité et poussières textiles peuvent augmenter fatigue, erreurs, gêne respiratoire et contraintes posturales.",
      a: "Lux",
      b: "Bruit",
      c: "Température",
    },
  ];

  return (
    <section className="qbiCard">
      <h2 style={{ marginTop: 0 }}>
        {lang === "en"
          ? "Theoretical models and schemas"
          : lang === "ar"
          ? "النماذج النظرية والمخططات"
          : lang === "tn"
          ? "موديلات علمية وschemas"
          : "Modèles théoriques et schémas"}
      </h2>

      <div className="modelsGrid">
        {models.map((model) => (
          <div className="modelCard" key={model.title}>
            <b>{model.icon} {model.title}</b>
            <p style={{ color: "rgba(236,254,255,.72)", lineHeight: 1.5 }}>
              {model.text}
            </p>
            <svg viewBox="0 0 560 150" style={{ width: "100%" }}>
              <defs>
                <linearGradient id={`g-${model.title}`} x1="0" x2="1">
                  <stop offset="0%" stopColor={model.color} />
                  <stop offset="100%" stopColor="#22d3ee" />
                </linearGradient>
              </defs>
              <rect x="10" y="16" width="540" height="118" rx="24" fill="rgba(2,6,23,.32)" stroke="rgba(255,255,255,.13)" />
              <circle cx="110" cy="75" r="36" fill={model.color} opacity=".35" stroke={model.color} strokeWidth="2" />
              <text x="110" y="80" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800">{model.a}</text>
              <line x1="148" y1="75" x2="238" y2="75" stroke={`url(#g-${model.title})`} strokeWidth="6" strokeLinecap="round" />
              <circle cx="280" cy="75" r="38" fill="rgba(34,211,238,.24)" stroke="#22d3ee" strokeWidth="2" />
              <text x="280" y="80" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800">{model.b}</text>
              <line x1="320" y1="75" x2="410" y2="75" stroke={`url(#g-${model.title})`} strokeWidth="6" strokeLinecap="round" />
              <circle cx="450" cy="75" r="36" fill="rgba(163,230,53,.22)" stroke="#a3e635" strokeWidth="2" />
              <text x="450" y="80" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800">{model.c}</text>
            </svg>
          </div>
        ))}
      </div>
    </section>
  );
}

