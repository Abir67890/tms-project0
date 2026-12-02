from pathlib import Path
import shutil

files = [
    Path("app/ergo-modules/QuestionnaireModule.jsx"),
    Path("app/ergo-modules/questionnaire/QuestionnaireModule.jsx"),
]

backup_dir = Path(".backup-ergo/questionnaire-ar-full-fix")
backup_dir.mkdir(parents=True, exist_ok=True)

patch = r'''
const QUESTION_TEXT_BY_ID = {
  fatigue_start: {
    fr: "Fatigue ressentie au début du poste ?",
    en: "Do you feel fatigue at the beginning of the shift?",
    ar: "هل تشعرين بالتعب في بداية فترة العمل؟",
    tn: "تحسّي بالتعب في بداية الشيفت؟",
  },
  fatigue_end: {
    fr: "Fatigue ressentie en fin de poste ?",
    en: "Do you feel fatigue at the end of the shift?",
    ar: "هل تشعرين بالتعب في نهاية فترة العمل؟",
    tn: "تحسّي بالتعب في آخر الشيفت؟",
  },
  recovery: {
    fr: "Difficulté à récupérer après le travail ?",
    en: "Do you have difficulty recovering after work?",
    ar: "هل تجدين صعوبة في الاسترجاع بعد العمل؟",
    tn: "عندك صعوبة باش ترتاحي بعد الخدمة؟",
  },
  repetition_hand: {
    fr: "Répétition rapide des gestes main / poignet ?",
    en: "Rapid repetition of hand/wrist gestures?",
    ar: "هل تتكرر حركات اليد أو المعصم بسرعة؟",
    tn: "حركات اليد ولا المعصم تتعاود بسرعة؟",
  },
  repetition_cycle: {
    fr: "Cycles courts répétés avec peu de variation ?",
    en: "Short repeated cycles with little variation?",
    ar: "هل توجد دورات عمل قصيرة ومتكررة مع تنوع قليل؟",
    tn: "فمة سيكلات قصيرة تتعاود وبرشة نفس الحركات؟",
  },
  posture_static: {
    fr: "Posture maintenue longtemps sans changement ?",
    en: "Posture maintained for a long time without change?",
    ar: "هل تبقى الوضعية ثابتة لمدة طويلة دون تغيير؟",
    tn: "تقعدي نفس الوضعية مدة طويلة بلا تبديل؟",
  },
  posture_trunk: {
    fr: "Flexion ou rotation du tronc pendant la tâche ?",
    en: "Trunk bending or twisting during the task?",
    ar: "هل يوجد انحناء أو دوران للجذع أثناء المهمة؟",
    tn: "فمة انحناء ولا دوران في الظهر وقت الخدمة؟",
  },
  posture_shoulder: {
    fr: "Épaules élevées ou bras éloignés du corps ?",
    en: "Raised shoulders or arms away from the body?",
    ar: "هل تكون الكتفين مرفوعتين أو الذراعان بعيدتين عن الجسم؟",
    tn: "الكتاف يطلعوا ولا اليدين يبعدوا على البدن؟",
  },
  posture_wrist: {
    fr: "Poignet cassé, dévié ou en extension prolongée ?",
    en: "Bent, deviated, or extended wrist for a prolonged time?",
    ar: "هل يكون المعصم منحنياً أو منحرفاً أو ممدوداً لمدة طويلة؟",
    tn: "المعصم يكون معوّج ولا ممدود مدة طويلة؟",
  },
  prescribed_real_gap: {
    fr: "Écart entre la tâche prescrite et le travail réel ?",
    en: "Gap between prescribed task and real work?",
    ar: "هل يوجد فرق بين المهمة المطلوبة والعمل الحقيقي؟",
    tn: "فمة فرق بين الخدمة المكتوبة والخدمة اللي تصير في الحقيقة؟",
  },
  hidden_adjustments: {
    fr: "Ajustements non prévus pour atteindre la qualité ?",
    en: "Unplanned adjustments to reach expected quality?",
    ar: "هل تقومين بتعديلات غير مكتوبة للوصول إلى الجودة المطلوبة؟",
    tn: "تعمل تعديلات موش مكتوبة باش توصل للجودة المطلوبة؟",
  },
  quality_pressure: {
    fr: "Pression qualité ou peur de l’erreur ?",
    en: "Quality pressure or fear of error?",
    ar: "هل يوجد ضغط متعلق بالجودة أو خوف من الخطأ؟",
    tn: "فمة ضغط متاع جودة ولا خوف من الغلطة؟",
  },
  mental_load: {
    fr: "Charge mentale liée à la précision et au contrôle ?",
    en: "Mental workload linked to precision and control?",
    ar: "هل يوجد عبء ذهني مرتبط بالدقة والمراقبة؟",
    tn: "فمة تعب ذهني بسبب الدقة والكنترول؟",
  },
  autonomy: {
    fr: "Marge de manœuvre pour adapter la méthode ?",
    en: "Room to adapt the work method?",
    ar: "هل لديك هامش لتعديل طريقة العمل؟",
    tn: "عندك حرية تبدلي طريقة الخدمة؟",
  },
  support: {
    fr: "Soutien des collègues ou responsables en cas de difficulté ?",
    en: "Support from colleagues or supervisors in case of difficulty?",
    ar: "هل يوجد دعم من الزملاء أو المسؤولين عند وجود صعوبة؟",
    tn: "فمة مساندة من الزملاء ولا المسؤولين وقت الصعوبة؟",
  },
  lighting: {
    fr: "Éclairage suffisant pour voir détails, coutures ou défauts ?",
    en: "Is lighting sufficient to see details, seams, or defects?",
    ar: "هل الإضاءة كافية لرؤية التفاصيل والخياطة والعيوب؟",
    tn: "الضو كافي باش تشوفي التفاصيل والخياطة والديفوات؟",
  },
  noise: {
    fr: "Bruit gênant ou fatigue auditive ?",
    en: "Annoying noise or auditory fatigue?",
    ar: "هل يوجد ضجيج مزعج أو تعب سمعي؟",
    tn: "فمة صوت مزعج ولا تعب في السمع؟",
  },
  space: {
    fr: "Espace insuffisant pour circuler ou manipuler le textile ?",
    en: "Insufficient space to move or handle textile?",
    ar: "هل المساحة غير كافية للحركة أو لمناولة القماش؟",
    tn: "المساحة ناقصة للحركة ولا للتعامل مع القماش؟",
  },
  prevention_priority: {
    fr: "Besoin urgent d’amélioration du poste ?",
    en: "Urgent need to improve the workstation?",
    ar: "هل توجد حاجة عاجلة لتحسين مركز العمل؟",
    tn: "فمة حاجة مستعجلة لتحسين البوست؟",
  },
};

const DIMENSION_TEXT_BY_LANG = {
  "Douleur TMS": { fr: "Douleur TMS", en: "MSD pain", ar: "آلام العضلات والمفاصل", tn: "وجيعة البدن" },
  "Fatigue": { fr: "Fatigue", en: "Fatigue", ar: "التعب", tn: "التعب" },
  "Répétitivité": { fr: "Répétitivité", en: "Repetitiveness", ar: "التكرار", tn: "التكرار" },
  "Posture contrainte": { fr: "Posture contrainte", en: "Constrained posture", ar: "الوضعية المقيدة", tn: "وضعية متعبة" },
  "Écart prescrit/réel": { fr: "Écart prescrit/réel", en: "Prescribed/real gap", ar: "الفارق بين المطلوب والحقيقي", tn: "الفرق بين المكتوب والحقيقة" },
  "Charge mentale": { fr: "Charge mentale", en: "Mental workload", ar: "العبء الذهني", tn: "التعب الذهني" },
  "Autonomie": { fr: "Autonomie", en: "Autonomy", ar: "الاستقلالية", tn: "حرية التصرف" },
  "Soutien social": { fr: "Soutien social", en: "Social support", ar: "الدعم الاجتماعي", tn: "المساندة" },
  "Ambiance physique": { fr: "Ambiance physique", en: "Physical environment", ar: "بيئة العمل", tn: "ظروف الخدمة" },
  "Priorité prévention": { fr: "Priorité prévention", en: "Prevention priority", ar: "أولوية الوقاية", tn: "أولوية الوقاية" },
};

function localizeQuestionText(q, lang = "fr") {
  const id = q?.id || q?.[0];
  const patched = QUESTION_TEXT_BY_ID[id]?.[lang];
  if (patched) return patched;

  if (q && typeof q === "object" && !Array.isArray(q)) {
    return q?.[lang] || q?.fr || q?.text || q?.q || "";
  }

  if (Array.isArray(q)) return q[2] || "";

  return "";
}

function localizeDimensionText(dimension, lang = "fr") {
  if (dimension && typeof dimension === "object") {
    return dimension?.[lang] || dimension?.fr || dimension?.en || dimension?.ar || dimension?.tn || "";
  }
  return DIMENSION_TEXT_BY_LANG[dimension]?.[lang] || dimension;
}
'''

def patch_file(path: Path):
    if not path.exists():
        return

    shutil.copy2(path, backup_dir / path.name.replace(".jsx", ".before-ar-i18n.jsx"))
    text = path.read_text(encoding="utf-8", errors="replace")

    if "const QUESTION_TEXT_BY_ID" not in text:
        # après "use client"; ou avant DIMENSIONS
        if '"use client";' in text:
            text = text.replace('"use client";', '"use client";\n\n' + patch, 1)
        else:
            text = patch + "\n\n" + text

    # remplacer les rendus les plus fréquents
    replacements = {
        "{q.fr}": "{localizeQuestionText(q, lang)}",
        "{q.text}": "{localizeQuestionText(q, lang)}",
        "{question.fr}": "{localizeQuestionText(question, lang)}",
        "{question.text}": "{localizeQuestionText(question, lang)}",
        "{item.fr}": "{localizeQuestionText(item, lang)}",
        "{item.text}": "{localizeQuestionText(item, lang)}",
        "{q.dimension}": "{localizeDimensionText(q.dimension, lang)}",
        "{question.dimension}": "{localizeDimensionText(question.dimension, lang)}",
        "{item.dimension}": "{localizeDimensionText(item.dimension, lang)}",
        "{d}<div": "{localizeDimensionText(d, lang)}<div",
        ">{d}<": ">{localizeDimensionText(d, lang)}<",
    }

    for bad, good in replacements.items():
        text = text.replace(bad, good)

    # Si le fichier mappe des lignes tableau en objets, rendre compatible
    text = text.replace("q[2]", "localizeQuestionText(q, lang)")
    text = text.replace("row[2]", "localizeQuestionText(row, lang)")

    path.write_text(text, encoding="utf-8", newline="")
    print(f"PATCHED {path}")

for path in files:
    patch_file(path)
