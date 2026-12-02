from pathlib import Path
import shutil

files = [
    Path("app/ergo-modules/QuestionnaireModule.jsx"),
    Path("app/ergo-modules/questionnaire/QuestionnaireModule.jsx"),
]

backup_dir = Path(".backup-ergo/questionnaire-force-ar-tn")
backup_dir.mkdir(parents=True, exist_ok=True)

patch = r'''
const QUESTION_FORCE_TRANSLATIONS = {
  fatigue_start: {
    ar: "هل تشعرين بالتعب في بداية فترة العمل؟",
    tn: "تحسّي بالتعب في بداية الشيفت؟",
    en: "Do you feel fatigue at the beginning of the shift?",
  },
  fatigue_end: {
    ar: "هل تشعرين بالتعب في نهاية فترة العمل؟",
    tn: "تحسّي بالتعب في آخر الشيفت؟",
    en: "Do you feel fatigue at the end of the shift?",
  },
  recovery: {
    ar: "هل تجدين صعوبة في الاسترجاع بعد العمل؟",
    tn: "عندك صعوبة باش ترتاحي بعد الخدمة؟",
    en: "Do you have difficulty recovering after work?",
  },
  repetition_hand: {
    ar: "هل تتكرر حركات اليد أو المعصم بسرعة؟",
    tn: "حركات اليد ولا المعصم تتعاود بسرعة؟",
    en: "Are hand/wrist movements repeated quickly?",
  },
  repetition_cycle: {
    ar: "هل تتكرر نفس الحركات في دورات قصيرة مع تنوع قليل؟",
    tn: "فمة سيكلات قصيرة ونفس الحركات تتعاود؟",
    en: "Are short cycles repeated with little variation?",
  },
  posture_static: {
    ar: "هل تبقى الوضعية ثابتة لمدة طويلة دون تغيير؟",
    tn: "تقعدي نفس الوضعية مدة طويلة بلا تبديل؟",
    en: "Is the posture maintained for a long time without change?",
  },
  posture_trunk: {
    ar: "هل يوجد انحناء أو دوران للجذع أثناء المهمة؟",
    tn: "فمة انحناء ولا دوران في الظهر وقت الخدمة؟",
    en: "Is there trunk bending or twisting during the task?",
  },
  posture_shoulder: {
    ar: "هل تكون الكتفين مرفوعتين أو الذراعان بعيدتين عن الجسم؟",
    tn: "الكتاف يطلعوا ولا اليدين يبعدوا على البدن؟",
    en: "Are shoulders raised or arms away from the body?",
  },
  posture_wrist: {
    ar: "هل يكون المعصم منحنياً أو منحرفاً أو ممدوداً لمدة طويلة؟",
    tn: "المعصم يكون معوّج ولا ممدود مدة طويلة؟",
    en: "Is the wrist bent, deviated, or extended for a long time?",
  },
  prescribed_real_gap: {
    ar: "هل يوجد فرق بين العمل المطلوب والعمل الحقيقي؟",
    tn: "فمة فرق بين الخدمة المكتوبة والخدمة اللي تصير في الحقيقة؟",
    en: "Is there a gap between prescribed work and real work?",
  },
  hidden_adjustments: {
    ar: "هل تقومين بتعديلات غير مكتوبة للوصول إلى الجودة المطلوبة؟",
    tn: "تعمل تعديلات موش مكتوبة باش توصل للجودة المطلوبة؟",
    en: "Do you make unplanned adjustments to reach expected quality?",
  },
  quality_pressure: {
    ar: "هل يوجد ضغط متعلق بالجودة أو خوف من الخطأ؟",
    tn: "فمة ضغط متاع جودة ولا خوف من الغلطة؟",
    en: "Is there quality pressure or fear of error?",
  },
  mental_load: {
    ar: "هل يوجد عبء ذهني مرتبط بالدقة والمراقبة؟",
    tn: "فمة تعب ذهني بسبب الدقة والكنترول؟",
    en: "Is there mental workload linked to precision and control?",
  },
  autonomy: {
    ar: "هل لديك هامش لتعديل طريقة العمل؟",
    tn: "عندك حرية تبدلي طريقة الخدمة؟",
    en: "Do you have room to adapt the work method?",
  },
  support: {
    ar: "هل يوجد دعم من الزملاء أو المسؤولين عند وجود صعوبة؟",
    tn: "فمة مساندة من الزملاء ولا المسؤولين وقت الصعوبة؟",
    en: "Is there support from colleagues or supervisors in case of difficulty?",
  },
  lighting: {
    ar: "هل الإضاءة كافية لرؤية التفاصيل والخياطة والعيوب؟",
    tn: "الضو كافي باش تشوفي التفاصيل والخياطة والديفوات؟",
    en: "Is lighting sufficient to see details, seams, or defects?",
  },
  noise: {
    ar: "هل يوجد ضجيج مزعج أو تعب سمعي؟",
    tn: "فمة صوت مزعج ولا تعب في السمع؟",
    en: "Is there annoying noise or auditory fatigue?",
  },
  space: {
    ar: "هل المساحة غير كافية للحركة أو لمناولة القماش؟",
    tn: "المساحة ناقصة للحركة ولا للتعامل مع القماش؟",
    en: "Is there insufficient space to move or handle textile?",
  },
  prevention_priority: {
    ar: "هل توجد حاجة عاجلة لتحسين مركز العمل؟",
    tn: "فمة حاجة مستعجلة لتحسين البوست؟",
    en: "Is there an urgent need to improve the workstation?",
  },
};

const DIMENSION_FORCE_TRANSLATIONS = {
  "Douleur TMS": { ar: "آلام العضلات والمفاصل", tn: "وجيعة البدن", en: "MSD pain" },
  "Fatigue": { ar: "التعب", tn: "التعب", en: "Fatigue" },
  "Répétitivité": { ar: "التكرار", tn: "التكرار", en: "Repetitiveness" },
  "Posture contrainte": { ar: "الوضعية المقيدة", tn: "وضعية متعبة", en: "Constrained posture" },
  "Écart prescrit/réel": { ar: "الفارق بين المطلوب والحقيقي", tn: "الفرق بين المكتوب والحقيقة", en: "Prescribed/real gap" },
  "Charge mentale": { ar: "العبء الذهني", tn: "التعب الذهني", en: "Mental workload" },
  "Autonomie": { ar: "الاستقلالية", tn: "حرية التصرف", en: "Autonomy" },
  "Soutien social": { ar: "الدعم الاجتماعي", tn: "المساندة", en: "Social support" },
  "Ambiance physique": { ar: "بيئة العمل", tn: "ظروف الخدمة", en: "Physical environment" },
  "Priorité prévention": { ar: "أولوية الوقاية", tn: "أولوية الوقاية", en: "Prevention priority" },
};

function getQuestionId(question) {
  if (Array.isArray(question)) return question[0];
  return question?.id || question?.key || "";
}

function getQuestionFrText(question) {
  if (Array.isArray(question)) return question[2] || "";
  return question?.fr || question?.text || question?.q || "";
}

function forceLocalizedQuestion(question, lang = "fr") {
  const id = getQuestionId(question);

  if (lang === "ar" || lang === "tn" || lang === "en") {
    return (
      QUESTION_FORCE_TRANSLATIONS[id]?.[lang] ||
      question?.[lang] ||
      ""
    );
  }

  return question?.fr || getQuestionFrText(question);
}

function forceLocalizedDimension(dimension, lang = "fr") {
  if (lang === "ar" || lang === "tn" || lang === "en") {
    return DIMENSION_FORCE_TRANSLATIONS[dimension]?.[lang] || "";
  }
  return dimension;
}
'''

for path in files:
    if not path.exists():
        continue

    shutil.copy2(path, backup_dir / path.name.replace(".jsx", ".before-force-ar-tn.jsx"))
    text = path.read_text(encoding="utf-8", errors="replace")

    if "const QUESTION_FORCE_TRANSLATIONS" not in text:
        if '"use client";' in text:
            text = text.replace('"use client";', '"use client";\n\n' + patch, 1)
        else:
            text = patch + "\n\n" + text

    # Force le helper existant à ne plus retomber en FR pour ar/tn/en
    start = text.find("function getLocalizedQuestion(")
    if start != -1:
        brace = text.find("{", start)
        if brace != -1:
            depth = 0
            end = None
            for i in range(brace, len(text)):
                if text[i] == "{":
                    depth += 1
                elif text[i] == "}":
                    depth -= 1
                    if depth == 0:
                        end = i + 1
                        break
            if end:
                text = text[:start] + '''function getLocalizedQuestion(question, lang = "fr") {
  return forceLocalizedQuestion(question, lang);
}''' + text[end:]

    start = text.find("function getLocalizedDimensionName(")
    if start != -1:
        brace = text.find("{", start)
        if brace != -1:
            depth = 0
            end = None
            for i in range(brace, len(text)):
                if text[i] == "{":
                    depth += 1
                elif text[i] == "}":
                    depth -= 1
                    if depth == 0:
                        end = i + 1
                        break
            if end:
                text = text[:start] + '''function getLocalizedDimensionName(dimension, lang = "fr") {
  return forceLocalizedDimension(dimension, lang);
}''' + text[end:]

    # Remplace les rendus FR directs les plus courants
    replacements = {
        "{q.fr}": "{forceLocalizedQuestion(q, lang)}",
        "{q.text}": "{forceLocalizedQuestion(q, lang)}",
        "{question.fr}": "{forceLocalizedQuestion(question, lang)}",
        "{question.text}": "{forceLocalizedQuestion(question, lang)}",
        "{item.fr}": "{forceLocalizedQuestion(item, lang)}",
        "{item.text}": "{forceLocalizedQuestion(item, lang)}",
        "{q.dimension}": "{forceLocalizedDimension(q.dimension, lang)}",
        "{question.dimension}": "{forceLocalizedDimension(question.dimension, lang)}",
        "{item.dimension}": "{forceLocalizedDimension(item.dimension, lang)}",
        "{d}<div": "{forceLocalizedDimension(d, lang)}<div",
        ">{d}<": ">{forceLocalizedDimension(d, lang)}<",
    }

    for old, new in replacements.items():
        text = text.replace(old, new)

    path.write_text(text, encoding="utf-8", newline="")
    print("PATCHED", path)
