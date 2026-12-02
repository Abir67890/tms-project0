"use client";

import React from "react";

const LANGS = [
  { key: "fr", label: "Français", dir: "ltr" },
  { key: "en", label: "English", dir: "ltr" },
  { key: "ar", label: "العربية", dir: "rtl" },
  { key: "tn", label: "تونسي", dir: "rtl" },
];

const TEXT = {
  fr: {
    title: "Questionnaire avancé TMS",
    subtitle: "Douleur, fatigue, répétitivité, posture, prescrit/réel, RPS, ambiance et prévention.",
    reset: "Réinitialiser",
    globalScore: "Score global",
    interpretation: "Interprétation",
    low: "Faible",
    moderate: "Modéré",
    high: "Élevé",
    critical: "Critique",
    scale: "Échelle : 0 = faible, 1 = léger, 2 = modéré, 3 = élevé.",
    unanswered: "Non répondu",
  },
  en: {
    title: "Advanced MSD Questionnaire",
    subtitle: "Pain, fatigue, repetitiveness, posture, prescribed/real work, psychosocial risks, environment and prevention.",
    reset: "Reset",
    globalScore: "Global score",
    interpretation: "Interpretation",
    low: "Low",
    moderate: "Moderate",
    high: "High",
    critical: "Critical",
    scale: "Scale: 0 = low, 1 = mild, 2 = moderate, 3 = high.",
    unanswered: "Unanswered",
  },
  ar: {
    title: "استبيان متقدم لاضطرابات العضلات والمفاصل",
    subtitle: "الألم، التعب، التكرار، الوضعية، الفرق بين المطلوب والحقيقي، المخاطر النفسية الاجتماعية، بيئة العمل والوقاية.",
    reset: "إعادة التعيين",
    globalScore: "المؤشر العام",
    interpretation: "التفسير",
    low: "منخفض",
    moderate: "متوسط",
    high: "مرتفع",
    critical: "حرج",
    scale: "السلم: 0 = ضعيف، 1 = خفيف، 2 = متوسط، 3 = مرتفع.",
    unanswered: "غير مجاب",
  },
  tn: {
    title: "استبيان TMS متقدم",
    subtitle: "الوجيعة، التعب، التكرار، الوضعية، الفرق بين المكتوب والحقيقة، الستراس، ظروف الخدمة والوقاية.",
    reset: "نعاود من الأول",
    globalScore: "السكور العام",
    interpretation: "التفسير",
    low: "ضعيف",
    moderate: "متوسط",
    high: "طالع",
    critical: "خطر",
    scale: "السلم: 0 = ضعيف، 1 = شوية، 2 = متوسط، 3 = برشة.",
    unanswered: "موش مجاوب",
  },
};

const DIMENSIONS = [
  {
    id: "tms",
    label: {
      fr: "Douleur TMS",
      en: "MSD pain",
      ar: "آلام العضلات والمفاصل",
      tn: "وجيعة البدن",
    },
  },
  {
    id: "fatigue",
    label: {
      fr: "Fatigue",
      en: "Fatigue",
      ar: "التعب",
      tn: "التعب",
    },
  },
  {
    id: "repetition",
    label: {
      fr: "Répétitivité",
      en: "Repetitiveness",
      ar: "التكرار",
      tn: "التكرار",
    },
  },
  {
    id: "posture",
    label: {
      fr: "Posture contrainte",
      en: "Constrained posture",
      ar: "الوضعية المقيدة",
      tn: "وضعية متعبة",
    },
  },
  {
    id: "prescrit_reel",
    label: {
      fr: "Écart prescrit/réel",
      en: "Prescribed/real gap",
      ar: "الفارق بين المطلوب والحقيقي",
      tn: "الفرق بين المكتوب والحقيقة",
    },
  },
  {
    id: "rps",
    label: {
      fr: "Charge mentale / RPS",
      en: "Mental workload / psychosocial risks",
      ar: "العبء الذهني / المخاطر النفسية الاجتماعية",
      tn: "التعب الذهني / الستراس",
    },
  },
  {
    id: "environment",
    label: {
      fr: "Ambiance physique",
      en: "Physical environment",
      ar: "بيئة العمل",
      tn: "ظروف الخدمة",
    },
  },
  {
    id: "prevention",
    label: {
      fr: "Priorité prévention",
      en: "Prevention priority",
      ar: "أولوية الوقاية",
      tn: "أولوية الوقاية",
    },
  },
];

const OPTION_SETS = {
  intensity: {
    fr: ["Aucune", "Légère", "Modérée", "Forte"],
    en: ["None", "Mild", "Moderate", "Strong"],
    ar: ["لا يوجد", "خفيف", "متوسط", "قوي"],
    tn: ["ما فماش", "شوية", "متوسط", "برشة"],
  },
  frequency: {
    fr: ["Jamais", "Parfois", "Souvent", "Très souvent"],
    en: ["Never", "Sometimes", "Often", "Very often"],
    ar: ["أبداً", "أحياناً", "غالباً", "كثيراً جداً"],
    tn: ["عمري", "مرات", "برشة مرات", "ديما تقريباً"],
  },
  agreement: {
    fr: ["Pas du tout", "Peu", "Moyennement", "Beaucoup"],
    en: ["Not at all", "A little", "Moderately", "A lot"],
    ar: ["أبداً", "قليلاً", "متوسط", "كثيراً"],
    tn: ["لا", "شوية", "متوسط", "برشة"],
  },
};

const QUESTIONS = [
  {
    id: "pain_wrist",
    dimension: "tms",
    type: "intensity",
    weight: 1.2,
    text: {
      fr: "Intensité de douleur ou gêne au poignet / main dominante ?",
      en: "Intensity of pain or discomfort in the dominant wrist/hand?",
      ar: "ما شدة الألم أو الانزعاج في المعصم أو اليد المهيمنة؟",
      tn: "قداش الوجيعة ولا القلق في المعصم ولا اليد اللي تخدم بها؟",
    },
  },
  {
    id: "pain_shoulder",
    dimension: "tms",
    type: "intensity",
    weight: 1.1,
    text: {
      fr: "Fatigue, tension ou douleur aux épaules pendant le travail ?",
      en: "Fatigue, tension or shoulder pain during work?",
      ar: "هل يوجد تعب أو توتر أو ألم في الكتفين أثناء العمل؟",
      tn: "فمة تعب ولا تشنج ولا وجيعة في الكتاف وقت الخدمة؟",
    },
  },
  {
    id: "fatigue_start",
    dimension: "fatigue",
    type: "intensity",
    weight: 0.8,
    text: {
      fr: "Fatigue ressentie au début du poste ?",
      en: "Do you feel fatigue at the beginning of the shift?",
      ar: "هل تشعرين بالتعب في بداية فترة العمل؟",
      tn: "تحسّي بالتعب في بداية الشيفت؟",
    },
  },
  {
    id: "fatigue_end",
    dimension: "fatigue",
    type: "intensity",
    weight: 1.3,
    text: {
      fr: "Fatigue ressentie en fin de poste ?",
      en: "Do you feel fatigue at the end of the shift?",
      ar: "هل تشعرين بالتعب في نهاية فترة العمل؟",
      tn: "تحسّي بالتعب في آخر الشيفت؟",
    },
  },
  {
    id: "recovery",
    dimension: "fatigue",
    type: "frequency",
    weight: 1.2,
    text: {
      fr: "Difficulté à récupérer après le travail ?",
      en: "Difficulty recovering after work?",
      ar: "هل تجدين صعوبة في الاسترجاع بعد العمل؟",
      tn: "عندك صعوبة باش ترتاحي بعد الخدمة؟",
    },
  },
  {
    id: "repetition_hand",
    dimension: "repetition",
    type: "frequency",
    weight: 1.3,
    text: {
      fr: "Répétition rapide des gestes main / poignet ?",
      en: "Rapid repetition of hand/wrist gestures?",
      ar: "هل تتكرر حركات اليد أو المعصم بسرعة؟",
      tn: "حركات اليد ولا المعصم تتعاود بسرعة؟",
    },
  },
  {
    id: "repetition_cycle",
    dimension: "repetition",
    type: "frequency",
    weight: 1.2,
    text: {
      fr: "Cycles courts répétés avec peu de variation ?",
      en: "Short repeated cycles with little variation?",
      ar: "هل توجد دورات عمل قصيرة ومتكررة مع تنوع قليل؟",
      tn: "فمة سيكلات قصيرة ونفس الحركات تتعاود؟",
    },
  },
  {
    id: "posture_static",
    dimension: "posture",
    type: "frequency",
    weight: 1.1,
    text: {
      fr: "Posture maintenue longtemps sans changement ?",
      en: "Posture maintained for a long time without change?",
      ar: "هل تبقى الوضعية ثابتة لمدة طويلة دون تغيير؟",
      tn: "تقعدي نفس الوضعية مدة طويلة بلا تبديل؟",
    },
  },
  {
    id: "posture_trunk",
    dimension: "posture",
    type: "frequency",
    weight: 1.2,
    text: {
      fr: "Flexion ou rotation du tronc pendant la tâche ?",
      en: "Trunk bending or twisting during the task?",
      ar: "هل يوجد انحناء أو دوران للجذع أثناء المهمة؟",
      tn: "فمة انحناء ولا دوران في الظهر وقت الخدمة؟",
    },
  },
  {
    id: "posture_shoulder",
    dimension: "posture",
    type: "frequency",
    weight: 1.2,
    text: {
      fr: "Épaules élevées ou bras éloignés du corps ?",
      en: "Raised shoulders or arms away from the body?",
      ar: "هل تكون الكتفين مرفوعتين أو الذراعان بعيدتين عن الجسم؟",
      tn: "الكتاف يطلعوا ولا اليدين يبعدوا على البدن؟",
    },
  },
  {
    id: "posture_wrist",
    dimension: "posture",
    type: "frequency",
    weight: 1.2,
    text: {
      fr: "Poignet cassé, dévié ou en extension prolongée ?",
      en: "Bent, deviated or extended wrist for a prolonged time?",
      ar: "هل يكون المعصم منحنياً أو منحرفاً أو ممدوداً لمدة طويلة؟",
      tn: "المعصم يكون معوّج ولا ممدود مدة طويلة؟",
    },
  },
  {
    id: "prescribed_real_gap",
    dimension: "prescrit_reel",
    type: "agreement",
    weight: 1.4,
    text: {
      fr: "Écart entre la tâche prescrite et le travail réel ?",
      en: "Gap between prescribed task and real work?",
      ar: "هل يوجد فرق بين المهمة المطلوبة والعمل الحقيقي؟",
      tn: "فمة فرق بين الخدمة المكتوبة والخدمة اللي تصير في الحقيقة؟",
    },
  },
  {
    id: "hidden_adjustments",
    dimension: "prescrit_reel",
    type: "frequency",
    weight: 1.3,
    text: {
      fr: "Ajustements non prévus pour atteindre la qualité ?",
      en: "Unplanned adjustments to reach expected quality?",
      ar: "هل تقومين بتعديلات غير مكتوبة للوصول إلى الجودة المطلوبة؟",
      tn: "تعمل تعديلات موش مكتوبة باش توصل للجودة المطلوبة؟",
    },
  },
  {
    id: "quality_pressure",
    dimension: "rps",
    type: "frequency",
    weight: 1.2,
    text: {
      fr: "Pression qualité ou peur de l’erreur ?",
      en: "Quality pressure or fear of error?",
      ar: "هل يوجد ضغط متعلق بالجودة أو خوف من الخطأ؟",
      tn: "فمة ضغط متاع جودة ولا خوف من الغلطة؟",
    },
  },
  {
    id: "mental_load",
    dimension: "rps",
    type: "frequency",
    weight: 1.1,
    text: {
      fr: "Charge mentale liée à la précision et au contrôle ?",
      en: "Mental workload linked to precision and control?",
      ar: "هل يوجد عبء ذهني مرتبط بالدقة والمراقبة؟",
      tn: "فمة تعب ذهني بسبب الدقة والكنترول؟",
    },
  },
  {
    id: "autonomy",
    dimension: "rps",
    type: "agreement",
    weight: 1.0,
    reverse: true,
    text: {
      fr: "Marge de manœuvre pour adapter la méthode ?",
      en: "Room to adapt the work method?",
      ar: "هل لديك هامش لتعديل طريقة العمل؟",
      tn: "عندك حرية تبدلي طريقة الخدمة؟",
    },
  },
  {
    id: "support",
    dimension: "rps",
    type: "agreement",
    weight: 1.0,
    reverse: true,
    text: {
      fr: "Soutien des collègues ou responsables en cas de difficulté ?",
      en: "Support from colleagues or supervisors in case of difficulty?",
      ar: "هل يوجد دعم من الزملاء أو المسؤولين عند وجود صعوبة؟",
      tn: "فمة مساندة من الزملاء ولا المسؤولين وقت الصعوبة؟",
    },
  },
  {
    id: "lighting",
    dimension: "environment",
    type: "agreement",
    weight: 1.0,
    reverse: true,
    text: {
      fr: "Éclairage suffisant pour voir détails, coutures ou défauts ?",
      en: "Lighting sufficient to see details, seams or defects?",
      ar: "هل الإضاءة كافية لرؤية التفاصيل والخياطة والعيوب؟",
      tn: "الضو كافي باش تشوفي التفاصيل والخياطة والديفوات؟",
    },
  },
  {
    id: "noise",
    dimension: "environment",
    type: "frequency",
    weight: 0.9,
    text: {
      fr: "Bruit gênant ou fatigue auditive ?",
      en: "Annoying noise or auditory fatigue?",
      ar: "هل يوجد ضجيج مزعج أو تعب سمعي؟",
      tn: "فمة صوت مزعج ولا تعب في السمع؟",
    },
  },
  {
    id: "space",
    dimension: "environment",
    type: "agreement",
    weight: 1.1,
    reverse: true,
    text: {
      fr: "Espace suffisant pour circuler ou manipuler le textile ?",
      en: "Enough space to move or handle textile?",
      ar: "هل المساحة كافية للحركة أو لمناولة القماش؟",
      tn: "المساحة كافية للحركة ولا للتعامل مع القماش؟",
    },
  },
  {
    id: "prevention_priority",
    dimension: "prevention",
    type: "agreement",
    weight: 1.4,
    text: {
      fr: "Besoin urgent d’amélioration du poste ?",
      en: "Urgent need to improve the workstation?",
      ar: "هل توجد حاجة عاجلة لتحسين مركز العمل؟",
      tn: "فمة حاجة مستعجلة لتحسين البوست؟",
    },
  },
];

function getLabel(obj, lang) {
  return obj?.[lang] || obj?.fr || "";
}

function getLevel(score, lang) {
  const t = TEXT[lang] || TEXT.fr;
  if (score >= 75) return t.critical;
  if (score >= 55) return t.high;
  if (score >= 35) return t.moderate;
  return t.low;
}

function computeScores(answers) {
  const byDimension = Object.fromEntries(
    DIMENSIONS.map((d) => [d.id, { raw: 0, max: 0, answered: 0, total: 0, score: 0 }])
  );

  QUESTIONS.forEach((q) => {
    const bucket = byDimension[q.dimension];
    if (!bucket) return;
    bucket.total += 1;

    const value = answers[q.id];
    bucket.max += 3 * q.weight;

    if (value === undefined || value === null || value === "") return;

    const numeric = Number(value);
    const scored = q.reverse ? 3 - numeric : numeric;

    bucket.raw += scored * q.weight;
    bucket.answered += 1;
  });

  Object.values(byDimension).forEach((bucket) => {
    bucket.score = bucket.max ? Math.round((bucket.raw / bucket.max) * 100) : 0;
  });

  const totalRaw = Object.values(byDimension).reduce((sum, item) => sum + item.raw, 0);
  const totalMax = Object.values(byDimension).reduce((sum, item) => sum + item.max, 0);

  return {
    global: totalMax ? Math.round((totalRaw / totalMax) * 100) : 0,
    byDimension,
  };
}

export default function QuestionnaireModule({ P = {}, lang: externalLang = "fr" }) {
  const [lang, setLang] = React.useState(externalLang || "fr");
  const [activeDimension, setActiveDimension] = React.useState("tms");
  const [answers, setAnswers] = React.useState({});

  React.useEffect(() => {
    if (externalLang && externalLang !== lang) setLang(externalLang);
  }, [externalLang]);

  const t = TEXT[lang] || TEXT.fr;
  const dir = LANGS.find((item) => item.key === lang)?.dir || "ltr";
  const scores = React.useMemo(() => computeScores(answers), [answers]);

  const activeQuestions = QUESTIONS.filter((q) => q.dimension === activeDimension);

  const colors = {
    bg: P.card || "#ffffff",
    paper: P.paper || "#f8fafc",
    ink: P.ink || "#0f172a",
    muted: P.muted || "#64748b",
    border: P.border || "#d9e2ec",
    accent: P.olive || P.accent || "#2563eb",
  };

  return (
    <section
      dir={dir}
      style={{
        background: colors.bg,
        color: colors.ink,
        border: `1px solid ${colors.border}`,
        borderRadius: 24,
        padding: 20,
        boxShadow: P.shadow || "0 14px 36px rgba(15,23,42,0.08)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 26 }}>{t.title}</h2>
          <p style={{ margin: "8px 0 0", color: colors.muted, lineHeight: 1.6 }}>
            {t.subtitle}
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-start" }}>
          {LANGS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setLang(item.key)}
              style={{
                border: `1px solid ${lang === item.key ? colors.accent : colors.border}`,
                background: lang === item.key ? colors.accent : colors.paper,
                color: lang === item.key ? "#fff" : colors.ink,
                borderRadius: 999,
                padding: "9px 12px",
                cursor: "pointer",
                fontWeight: 800,
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          marginTop: 18,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 12,
        }}
      >
        <div style={{ padding: 14, border: `1px solid ${colors.border}`, borderRadius: 18, background: colors.paper }}>
          <div style={{ color: colors.muted, fontSize: 12 }}>{t.globalScore}</div>
          <strong style={{ fontSize: 28 }}>{scores.global}/100</strong>
        </div>
        <div style={{ padding: 14, border: `1px solid ${colors.border}`, borderRadius: 18, background: colors.paper }}>
          <div style={{ color: colors.muted, fontSize: 12 }}>{t.interpretation}</div>
          <strong style={{ fontSize: 22 }}>{getLevel(scores.global, lang)}</strong>
        </div>
      </div>

      <p style={{ marginTop: 14, color: colors.muted, fontSize: 13 }}>{t.scale}</p>

      <div
        style={{
          marginTop: 18,
          display: "grid",
          gridTemplateColumns: "260px 1fr",
          gap: 16,
          alignItems: "start",
        }}
      >
        <div style={{ display: "grid", gap: 8 }}>
          {DIMENSIONS.map((dimension) => {
            const score = scores.byDimension[dimension.id]?.score || 0;
            const active = activeDimension === dimension.id;

            return (
              <button
                key={dimension.id}
                type="button"
                onClick={() => setActiveDimension(dimension.id)}
                style={{
                  textAlign: dir === "rtl" ? "right" : "left",
                  border: `1px solid ${active ? colors.accent : colors.border}`,
                  background: active ? `${colors.accent}18` : colors.paper,
                  color: colors.ink,
                  borderRadius: 16,
                  padding: 12,
                  cursor: "pointer",
                  fontWeight: 800,
                }}
              >
                {getLabel(dimension.label, lang)}
                <div style={{ marginTop: 6, color: colors.accent, fontSize: 12 }}>
                  {score}/100 · {getLevel(score, lang)}
                </div>
              </button>
            );
          })}
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          {activeQuestions.map((question, index) => {
            const options = OPTION_SETS[question.type]?.[lang] || OPTION_SETS[question.type]?.fr || [];
            const value = answers[question.id];

            return (
              <article
                key={question.id}
                style={{
                  border: `1px solid ${colors.border}`,
                  borderRadius: 18,
                  padding: 16,
                  background: colors.paper,
                }}
              >
                <div style={{ color: colors.muted, fontSize: 12, marginBottom: 8 }}>
                  {index + 1}. {getLabel(DIMENSIONS.find((d) => d.id === question.dimension)?.label, lang)}
                </div>

                <div style={{ fontWeight: 800, lineHeight: 1.6 }}>
                  {getLabel(question.text, lang)}
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
                  {options.map((option, optionIndex) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() =>
                        setAnswers((current) => ({
                          ...current,
                          [question.id]: optionIndex,
                        }))
                      }
                      style={{
                        border: `1px solid ${Number(value) === optionIndex ? colors.accent : colors.border}`,
                        background: Number(value) === optionIndex ? colors.accent : colors.bg,
                        color: Number(value) === optionIndex ? "#fff" : colors.ink,
                        borderRadius: 14,
                        padding: "9px 11px",
                        cursor: "pointer",
                        fontWeight: 700,
                      }}
                    >
                      {optionIndex}/3 · {option}
                    </button>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export { QuestionnaireModule };
