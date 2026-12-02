from pathlib import Path
import re
import shutil

files = [
    Path("app/ergo-modules/QuestionnaireModule.jsx"),
    Path("app/ergo-modules/questionnaire/QuestionnaireModule.jsx"),
]

backup_dir = Path(".backup-ergo/questionnaire-language-fix")
backup_dir.mkdir(parents=True, exist_ok=True)

question_i18n = {
    "fatigue_start": {
        "fr": "Fatigue ressentie au début du poste ?",
        "en": "Do you feel fatigue at the beginning of the shift?",
        "ar": "هل تشعرين بالتعب في بداية فترة العمل؟",
        "tn": "تحس بالتعب في بداية الشيفت؟",
        "dimension": {
            "fr": "Fatigue",
            "en": "Fatigue",
            "ar": "التعب",
            "tn": "التعب",
        },
    },
    "fatigue_end": {
        "fr": "Fatigue ressentie en fin de poste ?",
        "en": "Do you feel fatigue at the end of the shift?",
        "ar": "هل تشعرين بالتعب في نهاية فترة العمل؟",
        "tn": "تحس بالتعب في آخر الشيفت؟",
        "dimension": {
            "fr": "Fatigue",
            "en": "Fatigue",
            "ar": "التعب",
            "tn": "التعب",
        },
    },
    "recovery": {
        "fr": "Difficulté à récupérer après le travail ?",
        "en": "Do you have difficulty recovering after work?",
        "ar": "هل تجدين صعوبة في الاسترجاع بعد العمل؟",
        "tn": "عندك صعوبة باش ترتاح بعد الخدمة؟",
        "dimension": {
            "fr": "Fatigue",
            "en": "Fatigue",
            "ar": "التعب",
            "tn": "التعب",
        },
    },
    "prescribed_real_gap": {
        "fr": "Écart entre la tâche prescrite et le travail réel ?",
        "en": "Is there a gap between prescribed work and real work?",
        "ar": "هل يوجد فرق بين العمل المطلوب والعمل الحقيقي؟",
        "tn": "فمة فرق بين الخدمة المكتوبة والخدمة اللي تصير في الحقيقة؟",
        "dimension": {
            "fr": "Écart prescrit/réel",
            "en": "Prescribed/real gap",
            "ar": "الفارق بين المطلوب والحقيقي",
            "tn": "الفرق بين المكتوب والحقيقة",
        },
    },
    "hidden_adjustments": {
        "fr": "Ajustements non prévus pour atteindre la qualité ?",
        "en": "Do you make unplanned adjustments to reach expected quality?",
        "ar": "هل تقومين بتعديلات غير مكتوبة للوصول إلى الجودة المطلوبة؟",
        "tn": "تعمل تعديلات موش مكتوبة باش توصل للجودة المطلوبة؟",
        "dimension": {
            "fr": "Écart prescrit/réel",
            "en": "Prescribed/real gap",
            "ar": "الفارق بين المطلوب والحقيقي",
            "tn": "الفرق بين المكتوب والحقيقة",
        },
    },
}

def insert_helpers(text: str) -> str:
    helper = r'''
function getLocalizedDimensionName(dimension, lang = "fr") {
  if (dimension && typeof dimension === "object") {
    return dimension?.[lang] || dimension?.fr || dimension?.en || dimension?.ar || dimension?.tn || "";
  }

  const map = {
    "Douleur TMS": {
      fr: "Douleur TMS",
      en: "MSD pain",
      ar: "آلام العضلات والمفاصل",
      tn: "وجيعة البدن",
    },
    "Fatigue": {
      fr: "Fatigue",
      en: "Fatigue",
      ar: "التعب",
      tn: "التعب",
    },
    "Répétitivité": {
      fr: "Répétitivité",
      en: "Repetitiveness",
      ar: "التكرار",
      tn: "التكرار",
    },
    "Posture contrainte": {
      fr: "Posture contrainte",
      en: "Constrained posture",
      ar: "وضعية مقيدة",
      tn: "وضعية متعبة",
    },
    "Écart prescrit/réel": {
      fr: "Écart prescrit/réel",
      en: "Prescribed/real gap",
      ar: "الفارق بين المطلوب والحقيقي",
      tn: "الفرق بين المكتوب والحقيقة",
    },
    "Charge mentale": {
      fr: "Charge mentale",
      en: "Mental workload",
      ar: "العبء الذهني",
      tn: "الحمل الذهني",
    },
    "Autonomie": {
      fr: "Autonomie",
      en: "Autonomy",
      ar: "الاستقلالية",
      tn: "حرية التصرف",
    },
    "Soutien social": {
      fr: "Soutien social",
      en: "Social support",
      ar: "الدعم الاجتماعي",
      tn: "المساندة",
    },
    "Ambiance physique": {
      fr: "Ambiance physique",
      en: "Physical environment",
      ar: "بيئة العمل",
      tn: "ظروف الخدمة",
    },
    "Priorité prévention": {
      fr: "Priorité prévention",
      en: "Prevention priority",
      ar: "أولوية الوقاية",
      tn: "أولوية الوقاية",
    },
  };

  return map[dimension]?.[lang] || map[dimension]?.fr || dimension;
}

function normalizeQuestionRow(row) {
  if (!Array.isArray(row)) return row;

  const [id, dimension, frText, type, weight] = row;

  const i18n = QUESTION_I18N_PATCH[id] || {};
  const dim = i18n.dimension || dimension;

  return {
    id,
    dimension,
    dimensionI18n: dim,
    fr: i18n.fr || frText,
    en: i18n.en || frText,
    ar: i18n.ar || frText,
    tn: i18n.tn || frText,
    type,
    weight,
  };
}

const QUESTION_I18N_PATCH = {
  fatigue_start: {
    fr: "Fatigue ressentie au début du poste ?",
    en: "Do you feel fatigue at the beginning of the shift?",
    ar: "هل تشعرين بالتعب في بداية فترة العمل؟",
    tn: "تحس بالتعب في بداية الشيفت؟",
    dimension: { fr: "Fatigue", en: "Fatigue", ar: "التعب", tn: "التعب" },
  },
  fatigue_end: {
    fr: "Fatigue ressentie en fin de poste ?",
    en: "Do you feel fatigue at the end of the shift?",
    ar: "هل تشعرين بالتعب في نهاية فترة العمل؟",
    tn: "تحس بالتعب في آخر الشيفت؟",
    dimension: { fr: "Fatigue", en: "Fatigue", ar: "التعب", tn: "التعب" },
  },
  recovery: {
    fr: "Difficulté à récupérer après le travail ?",
    en: "Do you have difficulty recovering after work?",
    ar: "هل تجدين صعوبة في الاسترجاع بعد العمل؟",
    tn: "عندك صعوبة باش ترتاح بعد الخدمة؟",
    dimension: { fr: "Fatigue", en: "Fatigue", ar: "التعب", tn: "التعب" },
  },
  prescribed_real_gap: {
    fr: "Écart entre la tâche prescrite et le travail réel ?",
    en: "Is there a gap between prescribed work and real work?",
    ar: "هل يوجد فرق بين العمل المطلوب والعمل الحقيقي؟",
    tn: "فمة فرق بين الخدمة المكتوبة والخدمة اللي تصير في الحقيقة؟",
    dimension: { fr: "Écart prescrit/réel", en: "Prescribed/real gap", ar: "الفارق بين المطلوب والحقيقي", tn: "الفرق بين المكتوب والحقيقة" },
  },
  hidden_adjustments: {
    fr: "Ajustements non prévus pour atteindre la qualité ?",
    en: "Do you make unplanned adjustments to reach expected quality?",
    ar: "هل تقومين بتعديلات غير مكتوبة للوصول إلى الجودة المطلوبة؟",
    tn: "تعمل تعديلات موش مكتوبة باش توصل للجودة المطلوبة؟",
    dimension: { fr: "Écart prescrit/réel", en: "Prescribed/real gap", ar: "الفارق بين المطلوب والحقيقي", tn: "الفرق بين المكتوب والحقيقة" },
  },
};
'''
    if "function normalizeQuestionRow" not in text:
        text = text.replace("const DIMENSIONS", helper + "\n\nconst DIMENSIONS")
        text = text.replace("const QUESTIONNAIRE_ANALYSIS_DIMENSIONS", helper + "\n\nconst QUESTIONNAIRE_ANALYSIS_DIMENSIONS")
    return text

def patch_file(path: Path):
    if not path.exists():
        return

    shutil.copy2(path, backup_dir / path.name.replace(".jsx", ".before-lang-fix.jsx"))
    text = path.read_text(encoding="utf-8", errors="replace")

    text = insert_helpers(text)

    # Convertir ADVANCED_QUESTION_BANK en objets normalisés si c'est encore un tableau de lignes.
    text = re.sub(
        r"const\s+ADVANCED_QUESTION_BANK\s*=\s*\[",
        "const ADVANCED_QUESTION_BANK = [",
        text,
        count=1,
    )

    # Convertir les lignes simples dans la banque en normalizeQuestionRow([...])
    text = re.sub(
        r'(\s*)\["([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*([0-9.]+)\],',
        r'\1normalizeQuestionRow(["\2", "\3", "\4", "\5", \6]),',
        text,
    )

    # Patcher les accès q.dimension et les textes
    text = text.replace("QUESTIONNAIRE_ANALYSIS_DIMENSIONS.map(d =>", "QUESTIONNAIRE_ANALYSIS_DIMENSIONS.map(d =>")
    text = text.replace("{d}<div", "{getLocalizedDimensionName(d, lang)}<div")
    text = text.replace("{q.dimension}", "{getLocalizedDimensionName(q.dimensionI18n || q.dimension, lang)}")
    text = text.replace("{q.text}", "{getLocalizedQuestion(q, lang)}")
    text = text.replace("{q.fr}", "{getLocalizedQuestion(q, lang)}")
    text = text.replace("{item.fr}", "{getLocalizedQuestion(item, lang)}")
    text = text.replace("{question.fr}", "{getLocalizedQuestion(question, lang)}")

    # Si la banque crée des objets avec text: garder compatibilité
    text = text.replace("q.text ||", "getLocalizedQuestion(q, lang) ||")

    path.write_text(text, encoding="utf-8", newline="")
    print(f"PATCHED: {path}")

for f in files:
    patch_file(f)
