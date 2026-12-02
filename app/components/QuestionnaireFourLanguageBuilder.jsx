"use client";

import { useMemo, useState } from "react";
import {
  QUESTION_BANK_4_LANG,
  QUESTIONNAIRE_DIMENSIONS_4_LANG,
  QUESTIONNAIRE_SCALE_4_LANG,
  getQuestionText,
  scoreToRisk,
  riskLabel,
} from "./questionnaireFourLanguageBank";
import { QUESTION_BANK_EXTRA_4_LANG } from "./questionnaireFourLanguageExtraBank";

const LANGS = [
  { id: "fr", label: "FR", name: "Français", dir: "ltr" },
  { id: "en", label: "EN", name: "English", dir: "ltr" },
  { id: "ar", label: "AR", name: "العربية", dir: "rtl" },
  { id: "tn", label: "TN", name: "تونسي", dir: "rtl" },
];

const MAX_SUBJECTS = 20;

const SOURCE_LABELS = {
  fr: {
    operator: "Opérateur",
    observation: "Observation",
    video: "Vidéo",
    measure: "Mesure",
    operation_sheet: "Fiche opération",
    ergonomic_interpretation: "Interprétation ergonomique",
  },
  en: {
    operator: "Operator",
    observation: "Observation",
    video: "Video",
    measure: "Measurement",
    operation_sheet: "Operation sheet",
    ergonomic_interpretation: "Ergonomic interpretation",
  },
  ar: {
    operator: "العامل",
    observation: "ملاحظة",
    video: "فيديو",
    measure: "قياس",
    operation_sheet: "بطاقة العملية",
    ergonomic_interpretation: "تفسير أرغونومي",
  },
  tn: {
    operator: "العامل",
    observation: "ملاحظة",
    video: "فيديو",
    measure: "قياس",
    operation_sheet: "فيشة الخدمة",
    ergonomic_interpretation: "تفسير ergonomique",
  },
};

const MODEL_EXPLAIN = {
  "Questionnaire Nordique": {
    fr: "Repérage des symptômes par zone corporelle : douleur, durée, gêne fonctionnelle et retentissement sur l’activité.",
    en: "Body-area symptom screening: pain, duration, functional discomfort and impact on work activity.",
    ar: "رصد الأعراض حسب أجزاء الجسم: الألم، المدة، الإزعاج الوظيفي وتأثيره على العمل.",
    tn: "رصد الأعراض حسب مناطق البدن: الوجيعة، المدة، التعطيل الوظيفي وتأثيرها على الخدمة.",
  },
  "RULA / REBA": {
    fr: "Lecture biomécanique : posture, force, répétition, durée, segments exposés et priorité d’action.",
    en: "Biomechanical reading: posture, force, repetition, duration, exposed segments and action priority.",
    ar: "قراءة بيوميكانيكية: الوضعية، القوة، التكرار، المدة، الأجزاء المعرّضة وأولوية التدخل.",
    tn: "قراءة بيوميكانيكية: الوضعية، القوة، التكرار، المدة، الأجزاء المعرضة وأولوية التدخل.",
  },
  "Analyse ergonomique de l’activité": {
    fr: "Comparaison entre travail prescrit et travail réel : écarts, ajustements, cadence, contraintes terrain.",
    en: "Comparison between prescribed work and real work: gaps, adjustments, pace and field constraints.",
    ar: "مقارنة بين العمل الموصوف والعمل الحقيقي: الفوارق، التعديلات، الوتيرة والقيود الميدانية.",
    tn: "مقارنة بين الخدمة المكتوبة والخدمة الحقيقية: الفوارق، التعديلات، الوتيرة والقيود الميدانية.",
  },
  "Organisation du travail": {
    fr: "Analyse des ressources, rotations, interruptions, flux matière, autonomie et coordination.",
    en: "Analysis of resources, rotations, interruptions, material flow, autonomy and coordination.",
    ar: "تحليل الموارد، التناوب، الانقطاعات، تدفق المواد، الاستقلالية والتنسيق.",
    tn: "تحليل الموارد، التناوب، الانقطاعات، تدفق المادة، الاستقلالية والتنسيق.",
  },
  Karasek: {
    fr: "Stress au travail : demande psychologique, latitude décisionnelle et soutien social.",
    en: "Work stress: psychological demand, decision latitude and social support.",
    ar: "ضغط العمل: المتطلبات النفسية، هامش القرار والدعم الاجتماعي.",
    tn: "ستراس الخدمة: الطلب النفسي، هامش القرار والدعم الاجتماعي.",
  },
  Siegrist: {
    fr: "Déséquilibre effort/récompense : reconnaissance, justice, satisfaction et engagement.",
    en: "Effort/reward imbalance: recognition, fairness, satisfaction and commitment.",
    ar: "اختلال الجهد/المكافأة: التقدير، العدالة، الرضا والالتزام.",
    tn: "اختلال الجهد والمكافأة: التقدير، العدالة، الرضا والالتزام.",
  },
  Maslach: {
    fr: "Burnout : épuisement émotionnel, distance/détachement et efficacité perçue.",
    en: "Burnout: emotional exhaustion, distance/detachment and perceived effectiveness.",
    ar: "الاحتراق المهني: الإرهاق العاطفي، التباعد/الانفصال والفعالية المتصورة.",
    tn: "الاحتراق المهني: الإرهاق العاطفي، التباعد والنجاعة المحسوسة.",
  },
  "Ambiances physiques": {
    fr: "Effets de l’éclairage, bruit, température, poussières textiles, ventilation et confort.",
    en: "Effects of lighting, noise, temperature, textile dust, ventilation and comfort.",
    ar: "تأثيرات الإضاءة، الضجيج، الحرارة، غبار النسيج، التهوية والراحة.",
    tn: "تأثيرات الضو، الضجيج، السخانة، غبرة النسيج، التهوية والراحة.",
  },
  "Prévention ergonomique": {
    fr: "Actions de réduction du risque : conception, organisation, pauses, outils, formation et participation.",
    en: "Risk reduction actions: design, organization, breaks, tools, training and participation.",
    ar: "إجراءات تقليل الخطر: التصميم، التنظيم، فترات الراحة، الأدوات، التكوين والمشاركة.",
    tn: "إجراءات تخفيض الخطر: التصميم، التنظيم، الراحات، الأدوات، التكوين والمشاركة.",
  },
  "Entretien ergonomique": {
    fr: "Questions ouvertes pour comprendre le réel, les contraintes cachées et les stratégies opératoires.",
    en: "Open questions to understand real work, hidden constraints and operating strategies.",
    ar: "أسئلة مفتوحة لفهم الواقع، القيود الخفية والاستراتيجيات التشغيلية.",
    tn: "أسئلة مفتوحة باش نفهمو الواقع، القيود الخفية والاستراتيجيات التشغيلية.",
  },
};

const UI_TEXT = {
  fr: {
    yes: "Oui",
    no: "Non",
    subjectUnit: "Sujet",
    kicker: "Questionnaire cockpit · 4 langues · TMS/RPS",
    title: "Questionnaire scientifique interactif",
    lead: "Une interface orientée diagnostic : sélection par modèle, scoring actif, inspecteur de question, preuves terrain, actions correctives et exports.",
    reset: "Reset",
    globalScore: "Score global",
    globalLevel: "Niveau global",
    completion: "Complétude",
    criticalQuestions: "Questions critiques",
    subjects: "Sujets",
    subjectsDescription: "Ajoute jusqu'à 20 sujets. Chaque sujet garde ses réponses, et l'export Excel les regroupe ensemble.",
    addSubject: "Ajouter sujet",
    activeSubject: "Sujet actif",
    position: "Position",
    excelLabel: "Excel",
    allSubjects: "Tous les sujets",
    dimensions: "Dimensions",
    dimensionsDescription: "Navigation par modèle, risque moyen et complétude.",
    defaultExplanation: "Lecture scientifique des réponses terrain.",
    activeAnalysis: "Analyse active",
    activeAnalysisDescription: "Sélectionne une question, cote de 0 à 5, ajoute la preuve terrain et l’action corrective. Les résultats se mettent à jour automatiquement.",
    dimension: "Dimension",
    model: "Modèle",
    activeQuestion: "Question active",
    none: "Aucune",
    risk: "Risque",
    action: "Action",
    actionFilled: "Renseignée",
    actionPending: "À compléter",
    filters: {
      all: "Toutes",
      unanswered: "Non répondues",
      high: "Risque élevé",
      critical: "Critiques",
      open: "Ouvertes",
    },
    searchPlaceholder: "Rechercher une question, un item ou un mot-clé...",
    closeAdd: "Fermer ajout",
    add: "Ajouter",
    newQuestion: "Nouvelle question",
    newQuestionDescription: "Ajout manuel en 4 langues, sans modifier le code.",
    source: "Source",
    manualItemPlaceholder: "Item / thème de la question",
    questionFrPlaceholder: "Question en français",
    questionEnPlaceholder: "Question in English",
    questionArPlaceholder: "السؤال بالعربية",
    questionTnPlaceholder: "السؤال بالتونسي",
    reverseHint: "Item inversé : une réponse élevée diminue le risque",
    addQuestion: "Ajouter la question",
    hideTranslations: "Masquer traductions",
    showTranslations: "Afficher traductions",
    collapse: "Réduire",
    expandFirst: "Déplier première question",
    reverseItem: "Item inversé",
    directRisk: "Risque direct",
    evidencePlaceholder: "Preuve terrain : observation, verbatim, vidéo, mesure...",
    proposedActionPlaceholder: "Action proposée : poste, outil, pause, rotation, organisation...",
    inspector: "Inspecteur",
    inspectorDescription: "Lecture détaillée de la question sélectionnée.",
    automaticPriority: "Priorité automatique",
    automaticPriorityDescription: "Les questions à risque élevé ou critique apparaissent ici pour guider le plan d’action sans chercher dans toute la liste.",
    stepModel: "Modèle",
    stepSource: "Source",
    stepReading: "Lecture",
    stepAction: "Action",
    protectiveReading: "Item protecteur : une valeur élevée réduit le risque.",
    directReading: "Item de risque direct : une valeur élevée augmente le risque.",
    noActionYet: "Aucune action saisie pour le moment.",
    openQuestion: "Ouvrir cette question",
    selectQuestionPrompt: "Sélectionne une question pour afficher son analyse.",
    popupBlocked: "Popup bloquée. Autorise les popups pour générer le PDF.",
    exportFormats: {
      excel: "Excel",
      word: "Word",
      pdf: "PDF",
    },
    exports: {
      generatedAt: "Généré le",
      activeLanguage: "Langue active",
      exportFormat: "Format d'export",
      globalScore: "Score global",
      globalLevel: "Niveau global",
      completion: "Complétude",
      totalSubjects: "Total sujets",
      completedSubjects: "Sujets complétés",
      detailedQuestions: "Questions détaillées",
      subjectSummary: "Résumé par sujet",
      detailedAnswers: "Réponses détaillées",
      subject: "Sujet",
      dimension: "Dimension",
      item: "Item",
      source: "Source",
      reversed: "Inversé",
      score: "Score",
      risk: "Risque",
      level: "Niveau",
      evidence: "Preuve terrain",
      proposedAction: "Action proposée",
      criticalQuestions: "Questions critiques",
      subjectsExported: "Sujets exportés",
      singleNote: "Document généré depuis le questionnaire scientifique multilingue SBM Tunisie. Les scores doivent être interprétés avec les preuves terrain.",
      multiNote: "Export multi-sujets du questionnaire scientifique multilingue SBM Tunisie. Chaque sujet conserve ses propres réponses et l'Excel regroupe tous les résultats.",
    },
  },
  en: {
    yes: "Yes",
    no: "No",
    subjectUnit: "Subject",
    kicker: "Questionnaire cockpit · 4 languages · MSD/PSR",
    title: "Interactive scientific questionnaire",
    lead: "A diagnostic-oriented interface: model selection, live scoring, question inspector, field evidence, corrective actions and exports.",
    reset: "Reset",
    globalScore: "Global score",
    globalLevel: "Global level",
    completion: "Completion",
    criticalQuestions: "Critical questions",
    subjects: "Subjects",
    subjectsDescription: "Add up to 20 subjects. Each subject keeps its own answers, and the Excel export groups them together.",
    addSubject: "Add subject",
    activeSubject: "Active subject",
    position: "Position",
    excelLabel: "Excel",
    allSubjects: "All subjects",
    dimensions: "Dimensions",
    dimensionsDescription: "Navigation by model, average risk and completion.",
    defaultExplanation: "Scientific reading of field responses.",
    activeAnalysis: "Active analysis",
    activeAnalysisDescription: "Select a question, rate it from 0 to 5, add field evidence and a corrective action. Results update automatically.",
    dimension: "Dimension",
    model: "Model",
    activeQuestion: "Active question",
    none: "None",
    risk: "Risk",
    action: "Action",
    actionFilled: "Filled in",
    actionPending: "To complete",
    filters: {
      all: "All",
      unanswered: "Unanswered",
      high: "High risk",
      critical: "Critical",
      open: "Open",
    },
    searchPlaceholder: "Search a question, item or keyword...",
    closeAdd: "Close add",
    add: "Add",
    newQuestion: "New question",
    newQuestionDescription: "Manual 4-language addition without changing the code.",
    source: "Source",
    manualItemPlaceholder: "Item / topic",
    questionFrPlaceholder: "Question in French",
    questionEnPlaceholder: "Question in English",
    questionArPlaceholder: "Question in Arabic",
    questionTnPlaceholder: "Question in Tunisian",
    reverseHint: "Reverse item: a high answer reduces risk",
    addQuestion: "Add question",
    hideTranslations: "Hide translations",
    showTranslations: "Show translations",
    collapse: "Collapse",
    expandFirst: "Expand first question",
    reverseItem: "Reverse item",
    directRisk: "Direct risk",
    evidencePlaceholder: "Field evidence: observation, verbatim, video, measurement...",
    proposedActionPlaceholder: "Proposed action: workstation, tool, break, rotation, organization...",
    inspector: "Inspector",
    inspectorDescription: "Detailed reading of the selected question.",
    automaticPriority: "Automatic priority",
    automaticPriorityDescription: "High-risk or critical questions appear here to guide the action plan without searching through the full list.",
    stepModel: "Model",
    stepSource: "Source",
    stepReading: "Reading",
    stepAction: "Action",
    protectiveReading: "Protective item: a high value reduces risk.",
    directReading: "Direct risk item: a high value increases risk.",
    noActionYet: "No action entered yet.",
    openQuestion: "Open this question",
    selectQuestionPrompt: "Select a question to display its analysis.",
    popupBlocked: "Popup blocked. Allow popups to generate the PDF.",
    exportFormats: {
      excel: "Excel",
      word: "Word",
      pdf: "PDF",
    },
    exports: {
      generatedAt: "Generated at",
      activeLanguage: "Active language",
      exportFormat: "Export format",
      globalScore: "Global score",
      globalLevel: "Global level",
      completion: "Completion",
      totalSubjects: "Total subjects",
      completedSubjects: "Completed subjects",
      detailedQuestions: "Detailed questions",
      subjectSummary: "Summary by subject",
      detailedAnswers: "Detailed answers",
      subject: "Subject",
      dimension: "Dimension",
      item: "Item",
      source: "Source",
      reversed: "Reversed",
      score: "Score",
      risk: "Risk",
      level: "Level",
      evidence: "Field evidence",
      proposedAction: "Proposed action",
      criticalQuestions: "Critical questions",
      subjectsExported: "Subjects exported",
      singleNote: "Document generated from the SBM Tunisia multilingual scientific questionnaire. Scores must be interpreted together with field evidence.",
      multiNote: "Multi-subject export of the SBM Tunisia multilingual scientific questionnaire. Each subject keeps its own answers and Excel groups all results together.",
    },
  },
  ar: {
    yes: "نعم",
    no: "لا",
    subjectUnit: "الموضوع",
    kicker: "لوحة الاستبيان · 4 لغات · اضطرابات عضلية هيكلية ومخاطر نفسية اجتماعية",
    title: "استبيان علمي تفاعلي",
    lead: "واجهة موجّهة للتشخيص: اختيار النموذج، تنقيط مباشر، فاحص للسؤال، أدلة ميدانية، إجراءات تصحيحية وتصدير.",
    reset: "إعادة الضبط",
    globalScore: "النتيجة العامة",
    globalLevel: "المستوى العام",
    completion: "نسبة الإكمال",
    criticalQuestions: "الأسئلة الحرجة",
    subjects: "المواضيع",
    subjectsDescription: "أضف حتى 20 موضوعاً. كل موضوع يحتفظ بإجاباته الخاصة، وملف Excel يجمعها معاً.",
    addSubject: "إضافة موضوع",
    activeSubject: "الموضوع النشط",
    position: "الترتيب",
    excelLabel: "إكسل",
    allSubjects: "كل المواضيع",
    dimensions: "الأبعاد",
    dimensionsDescription: "تنقل حسب النموذج، ومتوسط الخطر، ونسبة الإكمال.",
    defaultExplanation: "قراءة علمية للإجابات الميدانية.",
    activeAnalysis: "التحليل النشط",
    activeAnalysisDescription: "اختر سؤالاً، قيّمه من 0 إلى 5، أضف الدليل الميداني والإجراء التصحيحي. يتم تحديث النتائج تلقائياً.",
    dimension: "البعد",
    model: "النموذج",
    activeQuestion: "السؤال النشط",
    none: "لا يوجد",
    risk: "الخطر",
    action: "الإجراء",
    actionFilled: "تمت تعبئته",
    actionPending: "يحتاج إكمالاً",
    filters: {
      all: "الكل",
      unanswered: "غير المجاب عنها",
      high: "خطر مرتفع",
      critical: "حرجة",
      open: "مفتوحة",
    },
    searchPlaceholder: "ابحث عن سؤال أو عنصر أو كلمة مفتاحية...",
    closeAdd: "إغلاق الإضافة",
    add: "إضافة",
    newQuestion: "سؤال جديد",
    newQuestionDescription: "إضافة يدوية بأربع لغات دون تعديل الكود.",
    source: "المصدر",
    manualItemPlaceholder: "العنصر / موضوع السؤال",
    questionFrPlaceholder: "السؤال بالفرنسية",
    questionEnPlaceholder: "السؤال بالإنجليزية",
    questionArPlaceholder: "السؤال بالعربية",
    questionTnPlaceholder: "السؤال بالتونسي",
    reverseHint: "عنصر عكسي: الإجابة المرتفعة تقلل الخطر",
    addQuestion: "إضافة السؤال",
    hideTranslations: "إخفاء الترجمات",
    showTranslations: "إظهار الترجمات",
    collapse: "طيّ",
    expandFirst: "فتح السؤال الأول",
    reverseItem: "عنصر عكسي",
    directRisk: "خطر مباشر",
    evidencePlaceholder: "الدليل الميداني: ملاحظة، تصريح، فيديو، قياس...",
    proposedActionPlaceholder: "الإجراء المقترح: محطة العمل، الأداة، الاستراحة، التناوب، التنظيم...",
    inspector: "الفاحص",
    inspectorDescription: "قراءة مفصلة للسؤال المحدد.",
    automaticPriority: "أولوية تلقائية",
    automaticPriorityDescription: "تظهر هنا الأسئلة ذات الخطر المرتفع أو الحرج لتوجيه خطة العمل دون البحث في كامل القائمة.",
    stepModel: "النموذج",
    stepSource: "المصدر",
    stepReading: "القراءة",
    stepAction: "الإجراء",
    protectiveReading: "عنصر وقائي: القيمة المرتفعة تقلل الخطر.",
    directReading: "عنصر خطر مباشر: القيمة المرتفعة تزيد الخطر.",
    noActionYet: "لا يوجد إجراء مُدخل حالياً.",
    openQuestion: "فتح هذا السؤال",
    selectQuestionPrompt: "اختر سؤالاً لعرض تحليله.",
    popupBlocked: "تم حظر النافذة المنبثقة. اسمح بالنوافذ المنبثقة لتوليد PDF.",
    exportFormats: {
      excel: "إكسل",
      word: "وورد",
      pdf: "PDF",
    },
    exports: {
      generatedAt: "تاريخ الإنشاء",
      activeLanguage: "اللغة النشطة",
      exportFormat: "صيغة التصدير",
      globalScore: "النتيجة العامة",
      globalLevel: "المستوى العام",
      completion: "نسبة الإكمال",
      totalSubjects: "إجمالي المواضيع",
      completedSubjects: "المواضيع المكتملة",
      detailedQuestions: "الأسئلة المفصلة",
      subjectSummary: "ملخص حسب الموضوع",
      detailedAnswers: "الإجابات المفصلة",
      subject: "الموضوع",
      dimension: "البعد",
      item: "العنصر",
      source: "المصدر",
      reversed: "عكسي",
      score: "النتيجة",
      risk: "الخطر",
      level: "المستوى",
      evidence: "الدليل الميداني",
      proposedAction: "الإجراء المقترح",
      criticalQuestions: "الأسئلة الحرجة",
      subjectsExported: "المواضيع المصدّرة",
      singleNote: "تم إنشاء هذا المستند من الاستبيان العلمي متعدد اللغات الخاص بـ SBM تونس. يجب تفسير النتائج مع الأدلة الميدانية.",
      multiNote: "تصدير متعدد المواضيع من الاستبيان العلمي متعدد اللغات الخاص بـ SBM تونس. يحتفظ كل موضوع بإجاباته الخاصة ويجمع Excel جميع النتائج.",
    },
  },
  tn: {
    yes: "إي",
    no: "لا",
    subjectUnit: "الموضوع",
    kicker: "لوحة الاستبيان · 4 لغات · TMS/RPS",
    title: "استبيان علمي تفاعلي",
    lead: "واجهة موجهة للتشخيص: اختيار المودال، تنقيط مباشر، تفقد السؤال، أدلة ميدانية، إجراءات تصحيحية وإخراجات.",
    reset: "إعادة الضبط",
    globalScore: "السكور العام",
    globalLevel: "المستوى العام",
    completion: "نسبة الإكمال",
    criticalQuestions: "الأسئلة الحرجة",
    subjects: "المواضيع",
    subjectsDescription: "تنجم تزيد حتى لـ20 موضوع. كل موضوع يحتفظ بإجاباتو، وExcel يجمعهم الكل.",
    addSubject: "إضافة موضوع",
    activeSubject: "الموضوع الحالي",
    position: "الترتيب",
    excelLabel: "إكسل",
    allSubjects: "المواضيع الكل",
    dimensions: "الأبعاد",
    dimensionsDescription: "تنقل حسب المودال، متوسط الخطر ونسبة الإكمال.",
    defaultExplanation: "قراءة علمية للإجابات الميدانية.",
    activeAnalysis: "التحليل الحالي",
    activeAnalysisDescription: "اختار سؤال، قيّمو من 0 حتى 5، وزيد الدليل الميداني والإجراء التصحيحي. النتائج تتحدّث وحدها.",
    dimension: "البعد",
    model: "المودال",
    activeQuestion: "السؤال الحالي",
    none: "ما فماش",
    risk: "الخطر",
    action: "الإجراء",
    actionFilled: "متعبي",
    actionPending: "يلزم يكمل",
    filters: {
      all: "الكل",
      unanswered: "من غير إجابة",
      high: "خطر عالي",
      critical: "حرجة",
      open: "مفتوحة",
    },
    searchPlaceholder: "قلّب على سؤال ولا عنصر ولا كلمة مفتاحية...",
    closeAdd: "سكر الإضافة",
    add: "إضافة",
    newQuestion: "سؤال جديد",
    newQuestionDescription: "إضافة يدوية بـ4 لغات من غير ما تبدل الكود.",
    source: "المصدر",
    manualItemPlaceholder: "العنصر / موضوع السؤال",
    questionFrPlaceholder: "السؤال بالفرنسي",
    questionEnPlaceholder: "السؤال بالإنجليزي",
    questionArPlaceholder: "السؤال بالعربي",
    questionTnPlaceholder: "السؤال بالتونسي",
    reverseHint: "عنصر عكسي: كل ما تعلى الإجابة يهبط الخطر",
    addQuestion: "إضافة السؤال",
    hideTranslations: "إخفاء الترجمات",
    showTranslations: "إظهار الترجمات",
    collapse: "طيّ",
    expandFirst: "حلّ السؤال الأول",
    reverseItem: "عنصر عكسي",
    directRisk: "خطر مباشر",
    evidencePlaceholder: "الدليل الميداني: ملاحظة، تصريح، فيديو، قياس...",
    proposedActionPlaceholder: "الإجراء المقترح: poste، outil، pause، rotation، organisation...",
    inspector: "المتفقد",
    inspectorDescription: "قراءة مفصلة للسؤال المختار.",
    automaticPriority: "أولوية أوتوماتيكية",
    automaticPriorityDescription: "الأسئلة اللي فيها خطر عالي ولا حرج تظهر لهنا باش تعاون في خطة العمل من غير ما تقلب في الليستة الكل.",
    stepModel: "المودال",
    stepSource: "المصدر",
    stepReading: "القراءة",
    stepAction: "الإجراء",
    protectiveReading: "عنصر وقائي: كي تعلى القيمة يهبط الخطر.",
    directReading: "عنصر خطر مباشر: كي تعلى القيمة يعلى الخطر.",
    noActionYet: "ما ثماش إجراء مدخل توة.",
    openQuestion: "حلّ هالسؤال",
    selectQuestionPrompt: "اختار سؤال باش تشوف التحليل متاعو.",
    popupBlocked: "البوباب تسكرت. اسمح بالنوافذ المنبثقة باش يخرج الـ PDF.",
    exportFormats: {
      excel: "إكسل",
      word: "وورد",
      pdf: "PDF",
    },
    exports: {
      generatedAt: "تاريخ الإنشاء",
      activeLanguage: "اللغة الحالية",
      exportFormat: "صيغة الإخراج",
      globalScore: "السكور العام",
      globalLevel: "المستوى العام",
      completion: "نسبة الإكمال",
      totalSubjects: "عدد المواضيع",
      completedSubjects: "المواضيع المكملة",
      detailedQuestions: "الأسئلة المفصلة",
      subjectSummary: "ملخص حسب الموضوع",
      detailedAnswers: "الإجابات المفصلة",
      subject: "الموضوع",
      dimension: "البعد",
      item: "العنصر",
      source: "المصدر",
      reversed: "عكسي",
      score: "السكور",
      risk: "الخطر",
      level: "المستوى",
      evidence: "الدليل الميداني",
      proposedAction: "الإجراء المقترح",
      criticalQuestions: "الأسئلة الحرجة",
      subjectsExported: "المواضيع المصدرة",
      singleNote: "الوثيقة هاذي تخرّجت من الاستبيان العلمي متعدد اللغات متاع SBM تونس. لازم النتائج تتقرا مع الأدلة الميدانية.",
      multiNote: "إخراج multi-sujets من الاستبيان العلمي متعدد اللغات متاع SBM تونس. كل موضوع يحتفظ بإجاباتو وExcel يجمع النتائج الكل.",
    },
  },
};

const ANALYSIS_TEXT = {
  fr: {
    title: "Analyse statistique",
    description:
      "Lecture automatique des réponses du sujet actif : tendance centrale, dispersion, criticité, dimensions dominantes et état des preuves/actions.",
    reportTitle: "Visualisation du rapport questionnaire",
    reportDescription:
      "Cette vue montre les réponses déjà renseignées et les éléments qui partiront dans le rapport Word/PDF du sujet actif.",
    significanceTitle: "Signification 0 à 5",
    averageScore: "Moyenne",
    medianScore: "Médiane",
    deviation: "Dispersion",
    responseRate: "Taux de réponse",
    highRiskShare: "Part élevée/critique",
    criticalShare: "Part critique",
    topDimension: "Dimension dominante",
    topSource: "Source dominante",
    answered: "Répondues",
    distributionTitle: "Répartition des scores",
    dimensionsTitle: "Lecture par dimension",
    sourcesTitle: "Lecture par source",
    interpretationTitle: "Interprétation",
    completedAnswers: "Réponses renseignées",
    withEvidence: "Preuves terrain",
    withActions: "Actions proposées",
    activeSubject: "Sujet analysé",
    noAnsweredData: "Aucune réponse renseignée pour le moment. Cote les questions pour afficher l’analyse et la visualisation du rapport.",
    noEvidence: "Aucune preuve terrain",
    noAction: "Aucune action proposée",
    question: "Question",
    evidence: "Preuve",
    action: "Action",
    scoreMeaning: "Signification",
    riskBand: "Niveau",
    subjectSummary: "Lecture synthétique",
    summaryLow: "Le niveau global reste faible. Les réponses pointent plutôt vers un suivi de routine et une confirmation terrain.",
    summaryModerate: "Le profil est intermédiaire. Il faut confirmer les écarts avec les preuves terrain et prioriser les dimensions les plus exposées.",
    summaryHigh: "Le profil montre un niveau élevé. Les dimensions dominantes doivent alimenter le plan d’action rapidement.",
    summaryCritical: "Le profil est critique. Une action ergonomique prioritaire est recommandée sur les questions les plus exposées.",
    spreadLow: "Les réponses sont homogènes : les signaux vont dans le même sens.",
    spreadMedium: "Les réponses sont contrastées : certaines situations sont nettement plus exposées que d’autres.",
    spreadHigh: "Les réponses sont très dispersées : il existe des écarts importants entre situations ou perceptions.",
    responseLow: "Le taux de réponse reste limité. L’interprétation doit être consolidée avec plus de réponses.",
    responseGood: "Le taux de réponse est suffisant pour une lecture comparative du sujet actif.",
    noTopDimension: "Aucune dimension dominante pour l’instant.",
    noTopSource: "Aucune source dominante pour l’instant.",
  },
  en: {
    title: "Statistical analysis",
    description:
      "Automatic reading of the active subject answers: central tendency, dispersion, criticality, dominant dimensions and evidence/action status.",
    reportTitle: "Questionnaire report preview",
    reportDescription:
      "This view shows the answers already filled in and the information that will be sent to the active subject Word/PDF report.",
    significanceTitle: "0 to 5 meaning",
    averageScore: "Average",
    medianScore: "Median",
    deviation: "Dispersion",
    responseRate: "Response rate",
    highRiskShare: "High/critical share",
    criticalShare: "Critical share",
    topDimension: "Top dimension",
    topSource: "Top source",
    answered: "Answered",
    distributionTitle: "Score distribution",
    dimensionsTitle: "Reading by dimension",
    sourcesTitle: "Reading by source",
    interpretationTitle: "Interpretation",
    completedAnswers: "Answered items",
    withEvidence: "Field evidence",
    withActions: "Proposed actions",
    activeSubject: "Analysed subject",
    noAnsweredData: "No answered data yet. Score the questions to display the analysis and report preview.",
    noEvidence: "No field evidence",
    noAction: "No proposed action",
    question: "Question",
    evidence: "Evidence",
    action: "Action",
    scoreMeaning: "Meaning",
    riskBand: "Level",
    subjectSummary: "Synthetic reading",
    summaryLow: "The overall level remains low. Answers mainly support routine follow-up and field confirmation.",
    summaryModerate: "The profile is intermediate. Gaps should be confirmed with field evidence and the most exposed dimensions prioritized.",
    summaryHigh: "The profile is high. Dominant dimensions should feed the action plan quickly.",
    summaryCritical: "The profile is critical. Priority ergonomic action is recommended on the most exposed questions.",
    spreadLow: "Answers are homogeneous: signals point in the same direction.",
    spreadMedium: "Answers are contrasted: some situations are much more exposed than others.",
    spreadHigh: "Answers are highly dispersed: there are large gaps between situations or perceptions.",
    responseLow: "The response rate remains limited. Interpretation should be strengthened with more answers.",
    responseGood: "The response rate is sufficient for a comparative reading of the active subject.",
    noTopDimension: "No dominant dimension yet.",
    noTopSource: "No dominant source yet.",
  },
  ar: {
    title: "التحليل الإحصائي",
    description:
      "قراءة آلية لإجابات الموضوع النشط: النزعة المركزية، التشتت، الحرجية، الأبعاد المهيمنة ووضع الأدلة والإجراءات.",
    reportTitle: "معاينة تقرير الاستبيان",
    reportDescription:
      "تعرض هذه الواجهة الإجابات المدخلة فعلاً والعناصر التي ستظهر في تقرير Word/PDF الخاص بالموضوع النشط.",
    significanceTitle: "معنى الدرجات من 0 إلى 5",
    averageScore: "المتوسط",
    medianScore: "الوسيط",
    deviation: "التشتت",
    responseRate: "نسبة الإجابة",
    highRiskShare: "حصة المرتفع/الحرج",
    criticalShare: "الحصة الحرجة",
    topDimension: "البعد المهيمن",
    topSource: "المصدر المهيمن",
    answered: "المجاب عنها",
    distributionTitle: "توزيع الدرجات",
    dimensionsTitle: "قراءة حسب البعد",
    sourcesTitle: "قراءة حسب المصدر",
    interpretationTitle: "التفسير",
    completedAnswers: "الإجابات المدخلة",
    withEvidence: "الأدلة الميدانية",
    withActions: "الإجراءات المقترحة",
    activeSubject: "الموضوع المحلل",
    noAnsweredData: "لا توجد إجابات مدخلة حالياً. قيّم الأسئلة لإظهار التحليل ومعاينة التقرير.",
    noEvidence: "لا توجد أدلة ميدانية",
    noAction: "لا توجد إجراءات مقترحة",
    question: "السؤال",
    evidence: "الدليل",
    action: "الإجراء",
    scoreMeaning: "المعنى",
    riskBand: "المستوى",
    subjectSummary: "قراءة موجزة",
    summaryLow: "يبقى المستوى العام منخفضاً. تشير الإجابات إلى متابعة روتينية مع تأكيد ميداني.",
    summaryModerate: "الملف متوسط. يجب تأكيد الفوارق بالأدلة الميدانية وترتيب الأبعاد الأكثر تعرضاً.",
    summaryHigh: "الملف مرتفع. يجب أن تغذي الأبعاد المهيمنة خطة العمل بسرعة.",
    summaryCritical: "الملف حرج. يوصى بإجراء أرغونومي ذي أولوية على الأسئلة الأكثر تعرضاً.",
    spreadLow: "الإجابات متجانسة: الإشارات تسير في نفس الاتجاه.",
    spreadMedium: "الإجابات متباينة: بعض الحالات أكثر تعرضاً من غيرها بوضوح.",
    spreadHigh: "الإجابات شديدة التشتت: توجد فروق كبيرة بين الحالات أو التصورات.",
    responseLow: "نسبة الإجابة ما زالت محدودة. يجب تدعيم التفسير بمزيد من الإجابات.",
    responseGood: "نسبة الإجابة كافية لقراءة مقارنة للموضوع النشط.",
    noTopDimension: "لا يوجد بعد مهيمن حالياً.",
    noTopSource: "لا يوجد مصدر مهيمن حالياً.",
  },
  tn: {
    title: "التحليل الإحصائي",
    description:
      "قراءة أوتوماتيكية لإجابات الموضوع الحالي: المعدل، التشتت، الحرجية، الأبعاد المهيمنة ووضعية الأدلة والإجراءات.",
    reportTitle: "معاينة تقرير الاستبيان",
    reportDescription:
      "الواجهة هاذي توري الإجابات المعبّاية فعلاً والمعطيات اللي باش تمشي لتقرير Word/PDF متاع الموضوع الحالي.",
    significanceTitle: "معنى السكور من 0 حتى 5",
    averageScore: "المعدل",
    medianScore: "الوسيط",
    deviation: "التشتت",
    responseRate: "نسبة الإجابة",
    highRiskShare: "حصة العالي/الحرج",
    criticalShare: "الحصة الحرجة",
    topDimension: "البعد المهيمن",
    topSource: "المصدر المهيمن",
    answered: "المجاوب عليهم",
    distributionTitle: "توزيع السكورات",
    dimensionsTitle: "قراءة حسب البعد",
    sourcesTitle: "قراءة حسب المصدر",
    interpretationTitle: "التفسير",
    completedAnswers: "الإجابات المعمّرة",
    withEvidence: "الأدلة الميدانية",
    withActions: "الإجراءات المقترحة",
    activeSubject: "الموضوع المحلل",
    noAnsweredData: "ما فماش إجابات معمّرة لتو. قيّم الأسئلة باش يظهر التحليل ومعاينة التقرير.",
    noEvidence: "ما فماش دليل ميداني",
    noAction: "ما فماش إجراء مقترح",
    question: "السؤال",
    evidence: "الدليل",
    action: "الإجراء",
    scoreMeaning: "المعنى",
    riskBand: "المستوى",
    subjectSummary: "قراءة مختصرة",
    summaryLow: "المستوى العام مازال ضعيف. الإجابات توجّه أكثر للمتابعة العادية مع تثبيت ميداني.",
    summaryModerate: "البروفيل متوسط. لازمنا نثبتو الفوارق بالأدلة الميدانية ونرتبو الأبعاد الأكثر تعرض.",
    summaryHigh: "البروفيل عالي. الأبعاد المهيمنة لازم تدخل بسرعة في خطة العمل.",
    summaryCritical: "البروفيل حرج. يلزم تدخل ergonomique بالأولوية على الأسئلة الأكثر تعرض.",
    spreadLow: "الإجابات متجانسة: الإشارات ماشية في نفس الاتجاه.",
    spreadMedium: "الإجابات متفرقة: بعض الوضعيات أكثر تعرض من غيرها بوضوح.",
    spreadHigh: "الإجابات برشة متشتتة: فما فروقات كبيرة بين الوضعيات أو التصورات.",
    responseLow: "نسبة الإجابة مازالت محدودة. التفسير يلزمو يتقوى بإجابات أكثر.",
    responseGood: "نسبة الإجابة كافية باش نقارنو قراءة الموضوع الحالي.",
    noTopDimension: "ما فماش بعد مهيمن لتو.",
    noTopSource: "ما فماش مصدر مهيمن لتو.",
  },
};

function dimensionLabel(dimension, lang) {
  return dimension?.[lang] || dimension?.fr || dimension?.id || "";
}

function getUi(lang) {
  return UI_TEXT[lang] || UI_TEXT.fr;
}

function getAnalysisUi(lang) {
  return ANALYSIS_TEXT[lang] || ANALYSIS_TEXT.fr;
}

function getModelExplain(model, lang) {
  const row = MODEL_EXPLAIN[model];
  return row?.[lang] || row?.fr || "";
}

function sourceLabel(source, lang) {
  const labels = SOURCE_LABELS[lang] || SOURCE_LABELS.fr;
  return labels?.[source] || source;
}

function getSubjectName(subject, lang, fallbackOrder = 1) {
  const ui = getUi(lang);
  const number = subject?.number || fallbackOrder;
  return subject?.name?.trim() || `${ui.subjectUnit} ${number}`;
}

function scaleLabel(value, lang) {
  const row = QUESTIONNAIRE_SCALE_4_LANG.find((s) => Number(s.value) === Number(value));
  if (!row) return "";
  return row[lang] || row.fr;
}

function scaleMeaning(value, lang) {
  const row = QUESTIONNAIRE_SCALE_4_LANG.find((s) => Number(s.value) === Number(value));
  if (!row) return "";
  return row[`meaning_${lang}`] || row.meaning_fr || "";
}

function average(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function median(values) {
  if (!values.length) return 0;
  const ordered = [...values].sort((a, b) => a - b);
  const middle = Math.floor(ordered.length / 2);
  return ordered.length % 2 === 0
    ? (ordered[middle - 1] + ordered[middle]) / 2
    : ordered[middle];
}

function stdDeviation(values) {
  if (!values.length) return 0;
  const mean = average(values);
  const variance = average(values.map((value) => (value - mean) ** 2));
  return Math.sqrt(variance);
}

function percentage(part, total) {
  if (!total) return 0;
  return (part / total) * 100;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function downloadTextFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function createSubject(index) {
  return {
    id: `subject_${index}`,
    name: "",
    number: index,
    answers: {},
    evidence: {},
    actions: {},
  };
}

function buildRows(allQuestions, answers, evidence, actions, lang) {
  const ui = getUi(lang);
  return allQuestions.map((q, index) => {
    const score = Number(answers[q.id] || 0);
    const risk = scoreToRisk(score, q.reverse);
    return {
      index: index + 1,
      id: q.id,
      dimension: q.dimension,
      dimension_label: dimensionLabel(
        QUESTIONNAIRE_DIMENSIONS_4_LANG.find((dim) => dim.id === q.dimension),
        lang
      ),
      item: q.item,
      source: q.source,
      source_label: sourceLabel(q.source, lang),
      reverse: q.reverse ? ui.yes : ui.no,
      question_fr: q.fr || "",
      question_en: q.en || "",
      question_ar: q.ar || "",
      question_tn: q.tn || "",
      active_question: getQuestionText(q, lang),
      score,
      score_label: scaleLabel(score, lang),
      score_meaning: scaleMeaning(score, lang),
      risk,
      risk_label: riskLabel(risk, lang),
      evidence: evidence[q.id] || "",
      action: actions[q.id] || "",
    };
  });
}

function computeAnalytics(allQuestions, answers, lang = "fr") {
  const dimRows = QUESTIONNAIRE_DIMENSIONS_4_LANG.map((dim) => {
    const rows = allQuestions.filter((q) => q && q.dimension === dim.id);
    const answeredScores = rows
      .map((q) => Number(answers[q.id] || 0))
      .filter((score) => score > 0);
    const risks = rows
      .map((q) => scoreToRisk(answers[q.id], q.reverse))
      .filter((n) => n > 0);

    const avg = risks.length
      ? Math.round(risks.reduce((a, b) => a + b, 0) / risks.length)
      : 0;

    return {
      ...dim,
      count: rows.length,
      answered: answeredScores.length,
      completion: completionForQuestions(rows, answers),
      avg,
      meanScore: average(answeredScores),
      medianScore: median(answeredScores),
      critical: rows.filter((q) => scoreToRisk(answers[q.id], q.reverse) >= 80).length,
      label: dimensionLabel(dim, lang),
    };
  });

  const scoreValues = allQuestions
    .map((q) => Number(answers[q.id] || 0))
    .filter((score) => score > 0);
  const allRisks = allQuestions
    .map((q) => scoreToRisk(answers[q.id], q.reverse))
    .filter((n) => n > 0);

  const global = allRisks.length
    ? Math.round(allRisks.reduce((a, b) => a + b, 0) / allRisks.length)
    : 0;

  const completion = completionForQuestions(allQuestions, answers);
  const answeredCount = scoreValues.length;
  const critical = allQuestions.filter((q) => scoreToRisk(answers[q.id], q.reverse) >= 80).length;
  const highRiskCount = allQuestions.filter((q) => scoreToRisk(answers[q.id], q.reverse) >= 60).length;
  const sourceKeys = Object.keys(SOURCE_LABELS.fr || {});
  const sourceRows = sourceKeys
    .map((key) => {
      const rows = allQuestions.filter((q) => q.source === key);
      const answeredScores = rows
        .map((q) => Number(answers[q.id] || 0))
        .filter((score) => score > 0);
      const risks = rows
        .map((q) => scoreToRisk(answers[q.id], q.reverse))
        .filter((risk) => risk > 0);

      return {
        key,
        label: sourceLabel(key, lang),
        count: rows.length,
        answered: answeredScores.length,
        avg: risks.length ? Math.round(average(risks)) : 0,
        meanScore: average(answeredScores),
        critical: rows.filter((q) => scoreToRisk(answers[q.id], q.reverse) >= 80).length,
      };
    })
    .filter((row) => row.count > 0);

  const scoreDistribution = [0, 1, 2, 3, 4, 5].map((value) => {
    const count =
      value === 0
        ? allQuestions.filter((q) => Number(answers[q.id] || 0) === 0).length
        : allQuestions.filter((q) => Number(answers[q.id] || 0) === value).length;

    return {
      value,
      label: scaleLabel(value, lang),
      meaning: scaleMeaning(value, lang),
      count,
      percent: percentage(count, allQuestions.length),
    };
  });

  const rankedDimensions = [...dimRows]
    .filter((row) => row.answered > 0)
    .sort((a, b) => b.avg - a.avg || b.answered - a.answered);

  const rankedSources = [...sourceRows]
    .filter((row) => row.answered > 0)
    .sort((a, b) => b.avg - a.avg || b.answered - a.answered);

  return {
    dimRows,
    global,
    completion,
    critical,
    answeredCount,
    totalQuestions: allQuestions.length,
    meanScore: average(scoreValues),
    medianScore: median(scoreValues),
    stdDevScore: stdDeviation(scoreValues),
    q3Score: median([...scoreValues].sort((a, b) => a - b).slice(Math.ceil(scoreValues.length / 2))),
    highRiskCount,
    highRiskShare: percentage(highRiskCount, answeredCount || allQuestions.length),
    criticalShare: percentage(critical, answeredCount || allQuestions.length),
    scoreDistribution,
    sourceRows,
    rankedDimensions,
    rankedSources,
    topDimension: rankedDimensions[0] || null,
    lowestDimension: rankedDimensions[rankedDimensions.length - 1] || null,
    topSource: rankedSources[0] || null,
  };
}

function hasSubjectData(subject) {
  const answered = Object.values(subject.answers || {}).some((value) => Number(value) > 0);
  const evidenceFilled = Object.values(subject.evidence || {}).some((value) => String(value || "").trim());
  const actionsFilled = Object.values(subject.actions || {}).some((value) => String(value || "").trim());
  return answered || evidenceFilled || actionsFilled;
}

function buildExportHtml({ title, rows, analytics, lang, format, subjectName }) {
  const now = new Date().toLocaleString();
  const ui = getUi(lang);
  const analysisUi = getAnalysisUi(lang);
  const exportUi = ui.exports;
  const dir = LANGS.find((item) => item.id === lang)?.dir || "ltr";
  const answeredRows = rows.filter(
    (row) => Number(row.score) > 0 || String(row.evidence || "").trim() || String(row.action || "").trim()
  );
  const analysisSummary =
    analytics.global >= 80
      ? analysisUi.summaryCritical
      : analytics.global >= 60
        ? analysisUi.summaryHigh
        : analytics.global >= 40
          ? analysisUi.summaryModerate
          : analysisUi.summaryLow;
  const spreadSummary =
    analytics.stdDevScore >= 1.2
      ? analysisUi.spreadHigh
      : analytics.stdDevScore >= 0.6
        ? analysisUi.spreadMedium
        : analysisUi.spreadLow;
  const responseSummary = analytics.completion < 50 ? analysisUi.responseLow : analysisUi.responseGood;

  const tr = rows
    .map(
      (row) => `
      <tr>
        <td>${row.index}</td>
        <td>${escapeHtml(row.dimension_label || row.dimension)}</td>
        <td>${escapeHtml(row.item)}</td>
        <td>${escapeHtml(row.source_label || row.source)}</td>
        <td>${escapeHtml(row.reverse)}</td>
        <td>${escapeHtml(row.question_fr)}</td>
        <td>${escapeHtml(row.question_en)}</td>
        <td dir="rtl">${escapeHtml(row.question_ar)}</td>
        <td dir="rtl">${escapeHtml(row.question_tn)}</td>
        <td>${row.score}</td>
        <td>${row.risk}</td>
        <td>${escapeHtml(row.risk_label)}</td>
        <td>${escapeHtml(row.evidence)}</td>
        <td>${escapeHtml(row.action)}</td>
      </tr>`
    )
    .join("");

  const answeredTr = answeredRows.length
    ? answeredRows
        .map(
          (row) => `
      <tr>
        <td>${row.index}</td>
        <td>${escapeHtml(row.dimension_label || row.dimension)}</td>
        <td>${escapeHtml(row.item)}</td>
        <td>${escapeHtml(row.source_label || row.source)}</td>
        <td>${row.score}</td>
        <td>${escapeHtml(row.score_meaning || "")}</td>
        <td>${row.risk}</td>
        <td>${escapeHtml(row.risk_label)}</td>
        <td>${escapeHtml(row.evidence || analysisUi.noEvidence)}</td>
        <td>${escapeHtml(row.action || analysisUi.noAction)}</td>
      </tr>`
        )
        .join("")
    : `
      <tr>
        <td colspan="10">${escapeHtml(analysisUi.noAnsweredData)}</td>
      </tr>`;

  const distributionTr = analytics.scoreDistribution
    .map(
      (row) => `
      <tr>
        <td>${row.value}</td>
        <td>${escapeHtml(row.label)}</td>
        <td>${escapeHtml(row.meaning)}</td>
        <td>${row.count}</td>
        <td>${Math.round(row.percent)}%</td>
      </tr>`
    )
    .join("");

  const dimensionTr = analytics.rankedDimensions.length
    ? analytics.rankedDimensions
        .map(
          (row) => `
      <tr>
        <td>${escapeHtml(row.label)}</td>
        <td>${row.answered}/${row.count}</td>
        <td>${row.avg}/100</td>
        <td>${escapeHtml(riskLabel(row.avg, lang))}</td>
        <td>${row.meanScore.toFixed(2)}/5</td>
        <td>${row.critical}</td>
      </tr>`
        )
        .join("")
    : "";

  const sourceTr = analytics.rankedSources.length
    ? analytics.rankedSources
        .map(
          (row) => `
      <tr>
        <td>${escapeHtml(row.label)}</td>
        <td>${row.answered}/${row.count}</td>
        <td>${row.avg}/100</td>
        <td>${escapeHtml(riskLabel(row.avg, lang))}</td>
        <td>${row.meanScore.toFixed(2)}/5</td>
        <td>${row.critical}</td>
      </tr>`
        )
        .join("")
    : "";

  return `<!doctype html>
<html lang="${escapeHtml(lang === "tn" ? "ar" : lang)}" dir="${dir}">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>
  body { font-family: ${dir === "rtl" ? '"Tahoma", Arial, sans-serif' : '"Times New Roman", Arial, sans-serif'}; margin: 24px; color: #111827; background: #fff; direction: ${dir}; }
  h1 { margin: 0 0 8px; font-size: 26px; }
  h2 { margin: 22px 0 10px; font-size: 18px; }
  .meta { color: #4b5563; line-height: 1.5; margin-bottom: 18px; }
  .kpis { display: table; width: 100%; border-collapse: collapse; margin-bottom: 18px; }
  .kpis div { display: table-cell; padding: 10px; border: 1px solid #d1d5db; background: #f8f5ec; }
  .kpis strong { display: block; font-size: 20px; color: #111827; }
  table { width: 100%; border-collapse: collapse; font-size: ${format === "excel" ? "11px" : "10px"}; }
  th { background: #172033; color: #fff; border: 1px solid #374151; padding: 7px; text-align: start; }
  td { border: 1px solid #d1d5db; padding: 6px; vertical-align: top; }
  tr:nth-child(even) td { background: #f9fafb; }
  .summary-list { margin: 0 0 16px; padding-${dir === "rtl" ? "right" : "left"}: 20px; color: #374151; line-height: 1.6; }
  .note { margin-top: 18px; color: #4b5563; font-size: 12px; }
  @media print {
    body { margin: 12mm; }
    table { page-break-inside: auto; }
    tr { page-break-inside: avoid; page-break-after: auto; }
  }
</style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <div class="meta">
    ${escapeHtml(exportUi.generatedAt)}: ${escapeHtml(now)}<br/>
    ${escapeHtml(exportUi.activeLanguage)}: ${escapeHtml(lang)}<br/>
    ${escapeHtml(exportUi.exportFormat)}: ${escapeHtml(ui.exportFormats[format] || format)}<br/>
    ${escapeHtml(analysisUi.activeSubject)}: ${escapeHtml(subjectName || "-")}
  </div>
  <div class="kpis">
    <div><span>${escapeHtml(exportUi.globalScore)}</span><strong>${analytics.global}/100</strong></div>
    <div><span>${escapeHtml(exportUi.globalLevel)}</span><strong>${escapeHtml(riskLabel(analytics.global, lang))}</strong></div>
    <div><span>${escapeHtml(exportUi.completion)}</span><strong>${analytics.completion}%</strong></div>
    <div><span>${escapeHtml(analysisUi.averageScore)}</span><strong>${analytics.meanScore.toFixed(2)}/5</strong></div>
    <div><span>${escapeHtml(analysisUi.medianScore)}</span><strong>${analytics.medianScore.toFixed(2)}/5</strong></div>
    <div><span>${escapeHtml(analysisUi.criticalShare)}</span><strong>${Math.round(analytics.criticalShare)}%</strong></div>
  </div>
  <h2>${escapeHtml(analysisUi.interpretationTitle)}</h2>
  <ul class="summary-list">
    <li>${escapeHtml(analysisSummary)}</li>
    <li>${escapeHtml(spreadSummary)}</li>
    <li>${escapeHtml(responseSummary)}</li>
    <li>${escapeHtml(analysisUi.topDimension)}: ${escapeHtml(analytics.topDimension?.label || analysisUi.noTopDimension)}</li>
    <li>${escapeHtml(analysisUi.topSource)}: ${escapeHtml(analytics.topSource?.label || analysisUi.noTopSource)}</li>
  </ul>
  <h2>${escapeHtml(analysisUi.distributionTitle)}</h2>
  <table>
    <thead>
      <tr>
        <th>${escapeHtml(exportUi.score)}</th><th>${escapeHtml(exportUi.level)}</th><th>${escapeHtml(analysisUi.scoreMeaning)}</th><th>${escapeHtml(analysisUi.answered)}</th><th>%</th>
      </tr>
    </thead>
    <tbody>${distributionTr}</tbody>
  </table>
  <h2>${escapeHtml(analysisUi.dimensionsTitle)}</h2>
  <table>
    <thead>
      <tr>
        <th>${escapeHtml(exportUi.dimension)}</th><th>${escapeHtml(analysisUi.answered)}</th><th>${escapeHtml(exportUi.risk)}</th><th>${escapeHtml(analysisUi.riskBand)}</th><th>${escapeHtml(analysisUi.averageScore)}</th><th>${escapeHtml(exportUi.criticalQuestions)}</th>
      </tr>
    </thead>
    <tbody>${dimensionTr}</tbody>
  </table>
  <h2>${escapeHtml(analysisUi.sourcesTitle)}</h2>
  <table>
    <thead>
      <tr>
        <th>${escapeHtml(exportUi.source)}</th><th>${escapeHtml(analysisUi.answered)}</th><th>${escapeHtml(exportUi.risk)}</th><th>${escapeHtml(analysisUi.riskBand)}</th><th>${escapeHtml(analysisUi.averageScore)}</th><th>${escapeHtml(exportUi.criticalQuestions)}</th>
      </tr>
    </thead>
    <tbody>${sourceTr}</tbody>
  </table>
  <h2>${escapeHtml(analysisUi.reportTitle)}</h2>
  <div class="kpis">
    <div><span>${escapeHtml(analysisUi.completedAnswers)}</span><strong>${answeredRows.filter((row) => Number(row.score) > 0).length}</strong></div>
    <div><span>${escapeHtml(analysisUi.withEvidence)}</span><strong>${answeredRows.filter((row) => String(row.evidence || "").trim()).length}</strong></div>
    <div><span>${escapeHtml(analysisUi.withActions)}</span><strong>${answeredRows.filter((row) => String(row.action || "").trim()).length}</strong></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>#</th><th>${escapeHtml(exportUi.dimension)}</th><th>${escapeHtml(analysisUi.question)}</th><th>${escapeHtml(exportUi.source)}</th><th>${escapeHtml(exportUi.score)}</th><th>${escapeHtml(analysisUi.scoreMeaning)}</th><th>${escapeHtml(exportUi.risk)}</th><th>${escapeHtml(analysisUi.riskBand)}</th><th>${escapeHtml(analysisUi.evidence)}</th><th>${escapeHtml(analysisUi.action)}</th>
      </tr>
    </thead>
    <tbody>${answeredTr}</tbody>
  </table>
  <table>
    <thead>
      <tr>
        <th>#</th><th>${escapeHtml(exportUi.dimension)}</th><th>${escapeHtml(exportUi.item)}</th><th>${escapeHtml(exportUi.source)}</th><th>${escapeHtml(exportUi.reversed)}</th>
        <th>FR</th><th>EN</th><th>AR</th><th>TN</th>
        <th>${escapeHtml(exportUi.score)}</th><th>${escapeHtml(exportUi.risk)}</th><th>${escapeHtml(exportUi.level)}</th><th>${escapeHtml(exportUi.evidence)}</th><th>${escapeHtml(exportUi.proposedAction)}</th>
      </tr>
    </thead>
    <tbody>${tr}</tbody>
  </table>
  <div class="note">
    ${escapeHtml(exportUi.singleNote)}
  </div>
</body>
</html>`;
}

function buildMultiSubjectExcelHtml({ title, subjectSummaries, rows, lang }) {
  const now = new Date().toLocaleString();
  const ui = getUi(lang);
  const exportUi = ui.exports;

  const summaryRows = subjectSummaries
    .map(
      (subject) => `
      <tr>
        <td>${subject.order}</td>
        <td>${escapeHtml(subject.displayName || subject.name)}</td>
        <td>${subject.analytics.global}</td>
        <td>${escapeHtml(riskLabel(subject.analytics.global, lang))}</td>
        <td>${subject.analytics.completion}%</td>
        <td>${subject.analytics.critical}</td>
      </tr>`
    )
    .join("");

  const detailRows = rows
    .map(
      (row) => `
      <tr>
        <td>${escapeHtml(row.subject_name)}</td>
        <td>${row.index}</td>
        <td>${escapeHtml(row.dimension_label || row.dimension)}</td>
        <td>${escapeHtml(row.item)}</td>
        <td>${escapeHtml(row.source_label || row.source)}</td>
        <td>${escapeHtml(row.reverse)}</td>
        <td>${escapeHtml(row.question_fr)}</td>
        <td>${escapeHtml(row.question_en)}</td>
        <td dir="rtl">${escapeHtml(row.question_ar)}</td>
        <td dir="rtl">${escapeHtml(row.question_tn)}</td>
        <td>${row.score}</td>
        <td>${row.risk}</td>
        <td>${escapeHtml(row.risk_label)}</td>
        <td>${escapeHtml(row.evidence)}</td>
        <td>${escapeHtml(row.action)}</td>
      </tr>`
    )
    .join("");

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>
  body { font-family: "Times New Roman", Arial, sans-serif; margin: 24px; color: #111827; background: #fff; }
  h1 { margin: 0 0 8px; font-size: 26px; }
  h2 { margin: 22px 0 10px; font-size: 18px; }
  .meta { color: #4b5563; line-height: 1.5; margin-bottom: 18px; }
  .kpis { display: table; width: 100%; border-collapse: collapse; margin-bottom: 18px; }
  .kpis div { display: table-cell; padding: 10px; border: 1px solid #d1d5db; background: #f8f5ec; }
  .kpis strong { display: block; font-size: 20px; color: #111827; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 18px; }
  th { background: #172033; color: #fff; border: 1px solid #374151; padding: 7px; text-align: left; }
  td { border: 1px solid #d1d5db; padding: 6px; vertical-align: top; }
  tr:nth-child(even) td { background: #f9fafb; }
  .note { margin-top: 18px; color: #4b5563; font-size: 12px; }
</style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <div class="meta">
    ${escapeHtml(exportUi.generatedAt)}: ${escapeHtml(now)}<br/>
    ${escapeHtml(exportUi.activeLanguage)}: ${escapeHtml(lang)}<br/>
    ${escapeHtml(exportUi.subjectsExported)}: ${subjectSummaries.length}
  </div>
  <div class="kpis">
    <div><span>${escapeHtml(exportUi.totalSubjects)}</span><strong>${subjectSummaries.length}</strong></div>
    <div><span>${escapeHtml(exportUi.completedSubjects)}</span><strong>${subjectSummaries.filter((subject) => subject.analytics.completion > 0).length}</strong></div>
    <div><span>${escapeHtml(exportUi.detailedQuestions)}</span><strong>${rows.length}</strong></div>
  </div>
  <h2>${escapeHtml(exportUi.subjectSummary)}</h2>
  <table>
    <thead>
      <tr>
        <th>#</th><th>${escapeHtml(exportUi.subject)}</th><th>${escapeHtml(exportUi.globalScore)}</th><th>${escapeHtml(exportUi.level)}</th><th>${escapeHtml(exportUi.completion)}</th><th>${escapeHtml(exportUi.criticalQuestions)}</th>
      </tr>
    </thead>
    <tbody>${summaryRows}</tbody>
  </table>
  <h2>${escapeHtml(exportUi.detailedAnswers)}</h2>
  <table>
    <thead>
      <tr>
        <th>${escapeHtml(exportUi.subject)}</th><th>#</th><th>${escapeHtml(exportUi.dimension)}</th><th>${escapeHtml(exportUi.item)}</th><th>${escapeHtml(exportUi.source)}</th><th>${escapeHtml(exportUi.reversed)}</th>
        <th>FR</th><th>EN</th><th>AR</th><th>TN</th>
        <th>${escapeHtml(exportUi.score)}</th><th>${escapeHtml(exportUi.risk)}</th><th>${escapeHtml(exportUi.level)}</th><th>${escapeHtml(exportUi.evidence)}</th><th>${escapeHtml(exportUi.proposedAction)}</th>
      </tr>
    </thead>
    <tbody>${detailRows}</tbody>
  </table>
  <div class="note">
    ${escapeHtml(exportUi.multiNote)}
  </div>
</body>
</html>`;
}

function riskClass(risk) {
  if (risk >= 80) return "critical";
  if (risk >= 60) return "high";
  if (risk >= 40) return "moderate";
  if (risk > 0) return "low";
  return "empty";
}

function completionForQuestions(questions, answers) {
  if (!questions.length) return 0;
  return Math.round((questions.filter((q) => Number(answers[q.id]) > 0).length / questions.length) * 100);
}

export default function QuestionnaireFourLanguageBuilder({ lang: controlledLang, onLangChange }) {
  const [internalLang, setInternalLang] = useState(controlledLang || "fr");
  const [activeDimension, setActiveDimension] = useState("symptoms");
  const [search, setSearch] = useState("");
  const [viewFilter, setViewFilter] = useState("all");
  const [subjects, setSubjects] = useState([createSubject(1)]);
  const [activeSubjectId, setActiveSubjectId] = useState("subject_1");
  const [selectedId, setSelectedId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [showTranslations, setShowTranslations] = useState(true);
  const [manual, setManual] = useState({
    dimension: "symptoms",
    item: "",
    fr: "",
    en: "",
    ar: "",
    tn: "",
    source: "operator",
    reverse: false,
  });
  const [manualQuestions, setManualQuestions] = useState([]);

  const lang = controlledLang ?? internalLang;
  const setLang = onLangChange || setInternalLang;
  const ui = getUi(lang);
  const analysisUi = getAnalysisUi(lang);
  const sourceLabels = SOURCE_LABELS[lang] || SOURCE_LABELS.fr;
  const filterOptions = [
    ["all", ui.filters.all],
    ["unanswered", ui.filters.unanswered],
    ["high", ui.filters.high],
    ["critical", ui.filters.critical],
    ["open", ui.filters.open],
  ];

  const allQuestions = useMemo(
    () =>
      [...manualQuestions, ...QUESTION_BANK_EXTRA_4_LANG, ...QUESTION_BANK_4_LANG].filter(
        (q) =>
          q &&
          typeof q === "object" &&
          q.id &&
          q.dimension &&
          (q.fr || q.en || q.ar || q.tn)
      ),
    [manualQuestions]
  );

  const activeSubject = useMemo(
    () => subjects.find((subject) => subject.id === activeSubjectId) || subjects[0] || createSubject(1),
    [subjects, activeSubjectId]
  );

  const answers = activeSubject?.answers || {};
  const evidence = activeSubject?.evidence || {};
  const actions = activeSubject?.actions || {};

  const activeDim = useMemo(
    () =>
      QUESTIONNAIRE_DIMENSIONS_4_LANG.find((d) => d.id === activeDimension) ||
      QUESTIONNAIRE_DIMENSIONS_4_LANG[0] ||
      { id: "unknown", fr: "Dimension", en: "Dimension", ar: "البعد", tn: "Dimension", model: "N/A" },
    [activeDimension]
  );

  const filteredQuestions = useMemo(() => {
    return allQuestions.filter((question) => {
      if (!question || !question.dimension) return false;
      if (question.dimension !== activeDimension) return false;

      const currentScore = Number(answers[question.id] || 0);
      const currentRisk = scoreToRisk(currentScore, question.reverse);

      if (viewFilter === "unanswered" && currentScore > 0) return false;
      if (viewFilter === "high" && currentRisk < 60) return false;
      if (viewFilter === "critical" && currentRisk < 80) return false;
      if (viewFilter === "open" && !question.open) return false;

      const haystack = [question.item, question.fr, question.en, question.ar, question.tn]
        .join(" ")
        .toLowerCase();

      return !search || haystack.includes(search.toLowerCase());
    });
  }, [allQuestions, activeDimension, search, viewFilter, answers]);

  const selectedQuestion = useMemo(() => {
    return (
      allQuestions.find((q) => q.id === selectedId) ||
      filteredQuestions[0] ||
      allQuestions[0] ||
      null
    );
  }, [allQuestions, selectedId, filteredQuestions]);

  const analytics = useMemo(() => computeAnalytics(allQuestions, answers, lang), [allQuestions, answers, lang]);

  const subjectSummaries = useMemo(
    () =>
      subjects.map((subject, index) => ({
        ...subject,
        order: index + 1,
        displayName: getSubjectName(subject, lang, index + 1),
        analytics: computeAnalytics(allQuestions, subject.answers || {}, lang),
      })),
    [subjects, allQuestions, lang]
  );

  const exportRows = useMemo(
    () => buildRows(allQuestions, answers, evidence, actions, lang),
    [allQuestions, answers, evidence, actions, lang]
  );

  const answeredReportRows = useMemo(
    () =>
      exportRows.filter(
        (row) => Number(row.score) > 0 || String(row.evidence || "").trim() || String(row.action || "").trim()
      ),
    [exportRows]
  );

  const reportPreviewRows = useMemo(() => answeredReportRows.slice(0, 12), [answeredReportRows]);

  const interpretationPoints = useMemo(() => {
    if (!analytics.answeredCount) {
      return [analysisUi.noAnsweredData];
    }

    const summaryPoint =
      analytics.global >= 80
        ? analysisUi.summaryCritical
        : analytics.global >= 60
          ? analysisUi.summaryHigh
          : analytics.global >= 40
            ? analysisUi.summaryModerate
            : analysisUi.summaryLow;

    const spreadPoint =
      analytics.stdDevScore >= 1.2
        ? analysisUi.spreadHigh
        : analytics.stdDevScore >= 0.6
          ? analysisUi.spreadMedium
          : analysisUi.spreadLow;

    const responsePoint = analytics.completion < 50 ? analysisUi.responseLow : analysisUi.responseGood;

    const dimensionPoint = analytics.topDimension
      ? `${analysisUi.topDimension}: ${analytics.topDimension.label} · ${analytics.topDimension.avg}/100 · ${riskLabel(analytics.topDimension.avg, lang)}`
      : `${analysisUi.topDimension}: ${analysisUi.noTopDimension}`;

    const sourcePoint = analytics.topSource
      ? `${analysisUi.topSource}: ${analytics.topSource.label} · ${analytics.topSource.avg}/100 · ${riskLabel(analytics.topSource.avg, lang)}`
      : `${analysisUi.topSource}: ${analysisUi.noTopSource}`;

    return [summaryPoint, spreadPoint, responsePoint, dimensionPoint, sourcePoint];
  }, [analytics, analysisUi, lang]);

  const dir = LANGS.find((l) => l.id === lang)?.dir || "ltr";
  const activeSubjectIndex = Math.max(
    1,
    subjectSummaries.findIndex((subject) => subject.id === activeSubjectId) + 1
  );
  const activeSubjectName =
    subjectSummaries.find((subject) => subject.id === activeSubjectId)?.displayName ||
    getSubjectName(activeSubject, lang, activeSubjectIndex);

  function scrollToQuestion(questionId, attempt = 0) {
    const element = document.querySelector(`[data-question-id="${questionId}"]`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (attempt < 8) {
      window.setTimeout(() => scrollToQuestion(questionId, attempt + 1), 80);
    }
  }

  function updateActiveSubjectField(field, updater) {
    setSubjects((prev) =>
      prev.map((subject) => {
        if (subject.id !== activeSubjectId) return subject;
        const currentValue = subject[field] || {};
        const nextValue = typeof updater === "function" ? updater(currentValue, subject) : updater;
        return { ...subject, [field]: nextValue };
      })
    );
  }

  function setScore(id, value) {
    updateActiveSubjectField("answers", (prev) => ({ ...prev, [id]: value }));
    setSelectedId(id);
  }

  function openQuestionById(questionId, dimensionId) {
    setActiveDimension(dimensionId);
    setSelectedId(questionId);
    setExpandedId(questionId);
    window.setTimeout(() => scrollToQuestion(questionId), 80);
  }

  function addSubject() {
    if (subjects.length >= MAX_SUBJECTS) return;
    const nextSubject = createSubject(subjects.length + 1);
    setSubjects((prev) => [...prev, nextSubject]);
    setActiveSubjectId(nextSubject.id);
    setExpandedId(null);
  }

  function addManualQuestion() {
    if (!manual.item.trim() || !manual.fr.trim()) return;

    const id = `manual_${Date.now()}`;

    setManualQuestions((prev) => [
      {
        id,
        dimension: manual.dimension,
        item: manual.item.trim(),
        source: manual.source,
        reverse: manual.reverse,
        fr: manual.fr.trim(),
        en: manual.en.trim() || manual.fr.trim(),
        ar: manual.ar.trim() || manual.fr.trim(),
        tn: manual.tn.trim() || manual.ar.trim() || manual.fr.trim(),
      },
      ...prev,
    ]);

    setActiveDimension(manual.dimension);
    setSelectedId(id);
    setExpandedId(id);
    setManualOpen(false);

    setManual({
      dimension: manual.dimension,
      item: "",
      fr: "",
      en: "",
      ar: "",
      tn: "",
      source: manual.source,
      reverse: false,
    });
  }

  function resetAll() {
    updateActiveSubjectField("answers", {});
    updateActiveSubjectField("evidence", {});
    updateActiveSubjectField("actions", {});
  }

  function getExportRows() {
    return exportRows;
  }

  function exportJson() {
    const payload = {
      generated_at: new Date().toISOString(),
      language: lang,
      global_score: analytics.global,
      global_label: riskLabel(analytics.global, lang),
      completion: analytics.completion,
      statistics: {
        answered_count: analytics.answeredCount,
        total_questions: analytics.totalQuestions,
        average_score: Number(analytics.meanScore.toFixed(2)),
        median_score: Number(analytics.medianScore.toFixed(2)),
        std_deviation: Number(analytics.stdDevScore.toFixed(2)),
        high_risk_share: Math.round(analytics.highRiskShare),
        critical_share: Math.round(analytics.criticalShare),
      },
      dimensions: analytics.dimRows.map((d) => ({
        id: d.id,
        label: dimensionLabel(d, lang),
        model: d.model,
        count: d.count,
        answered: d.answered,
        average_risk: d.avg,
        risk_label: riskLabel(d.avg, lang),
      })),
      sources: analytics.sourceRows.map((source) => ({
        key: source.key,
        label: source.label,
        count: source.count,
        answered: source.answered,
        average_risk: source.avg,
        average_score: Number(source.meanScore.toFixed(2)),
        critical_questions: source.critical,
      })),
      score_distribution: analytics.scoreDistribution,
      interpretation: interpretationPoints,
      answers: getExportRows(),
    };

    downloadTextFile(
      "questionnaire-sbm-4-langues.json",
      JSON.stringify(payload, null, 2),
      "application/json;charset=utf-8"
    );
  }

  function exportExcel() {
    const subjectsForExport = subjectSummaries.filter(hasSubjectData);
    const effectiveSubjects = subjectsForExport.length ? subjectsForExport : subjectSummaries.slice(0, 1);
    const html = buildMultiSubjectExcelHtml({
      title: `${ui.title} - ${ui.exportFormats.excel}`,
      subjectSummaries: effectiveSubjects,
      rows: effectiveSubjects.flatMap((subject) =>
        buildRows(
          allQuestions,
          subject.answers || {},
          subject.evidence || {},
          subject.actions || {},
          lang
        ).map((row) => ({
          ...row,
          subject_name: subject.displayName,
        }))
      ),
      lang,
    });

    downloadTextFile(
      "questionnaire-sbm-4-langues.xls",
      html,
      "application/vnd.ms-excel;charset=utf-8"
    );
  }

  function exportWord() {
    const html = buildExportHtml({
      title: `${ui.title} - ${ui.exportFormats.word}`,
      rows: getExportRows(),
      analytics,
      lang,
      format: "word",
      subjectName: activeSubjectName,
    });

    downloadTextFile(
      "questionnaire-sbm-4-langues.doc",
      html,
      "application/msword;charset=utf-8"
    );
  }

  function exportPdf() {
    const html = buildExportHtml({
      title: `${ui.title} - ${ui.exportFormats.pdf}`,
      rows: getExportRows(),
      analytics,
      lang,
      format: "pdf",
      subjectName: activeSubjectName,
    });

    const popup = window.open("", "_blank", "width=1200,height=900");
    if (!popup) {
      alert(ui.popupBlocked);
      return;
    }

    popup.document.open();
    popup.document.write(html);
    popup.document.close();

    setTimeout(() => {
      popup.focus();
      popup.print();
    }, 450);
  }

  const selectedRisk = selectedQuestion
    ? scoreToRisk(answers[selectedQuestion.id], selectedQuestion.reverse)
    : 0;

  const priorityQuestions = useMemo(() => {
    return allQuestions
      .map((q) => ({
        ...q,
        risk: scoreToRisk(answers[q.id], q.reverse),
        score: Number(answers[q.id] || 0),
      }))
      .filter((q) => q.risk >= 60)
      .sort((a, b) => b.risk - a.risk)
      .slice(0, 6);
  }, [allQuestions, answers]);

  const inspectorQuestion = useMemo(() => {
    const selectedPriority = priorityQuestions.find((q) => q.id === selectedId);
    return selectedPriority || priorityQuestions[0] || selectedQuestion || null;
  }, [priorityQuestions, selectedQuestion, selectedId]);

  const inspectorDimension = useMemo(() => {
    if (!inspectorQuestion?.dimension) return activeDim;
    return (
      QUESTIONNAIRE_DIMENSIONS_4_LANG.find((dim) => dim.id === inspectorQuestion.dimension) ||
      activeDim
    );
  }, [inspectorQuestion, activeDim]);

  const inspectorRisk = inspectorQuestion
    ? scoreToRisk(answers[inspectorQuestion.id], inspectorQuestion.reverse)
    : 0;

  return (
    <section className="qx" dir={dir}>
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .qx {
          min-height: 100%;
          color: #172033;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }

        .qx * { box-sizing: border-box; }

        .qx-shell {
          display: grid;
          gap: 18px;
        }

        .qx-hero {
          position: relative;
          overflow: hidden;
          border-radius: 34px;
          padding: 26px;
          background:
            radial-gradient(circle at 8% 0%, rgba(122, 146, 188, .28), transparent 32%),
            radial-gradient(circle at 90% 12%, rgba(229, 187, 116, .20), transparent 30%),
            linear-gradient(135deg, #f9f6ef 0%, #eee8da 50%, #fbfaf6 100%);
          border: 1px solid rgba(23,32,51,.12);
          box-shadow: 0 28px 90px rgba(23,32,51,.14);
        }

        .qx-hero::after {
          content: "";
          position: absolute;
          right: -120px;
          top: -120px;
          width: 360px;
          height: 360px;
          border-radius: 999px;
          background: conic-gradient(from 140deg, rgba(23,32,51,.08), rgba(205,222,255,.6), rgba(229,187,116,.25), rgba(23,32,51,.08));
          filter: blur(.2px);
          opacity: .8;
        }

        .qx-hero-content {
          position: relative;
          z-index: 2;
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 20px;
          align-items: start;
        }

        .qx-kicker {
          font-size: 11px;
          font-weight: 950;
          letter-spacing: .14em;
          text-transform: uppercase;
          color: #667085;
        }

        .qx-title {
          margin: 8px 0 10px;
          color: #111827;
          font-size: clamp(30px, 4.5vw, 62px);
          line-height: .92;
          letter-spacing: -.06em;
          max-width: 900px;
        }

        .qx-lead {
          margin: 0;
          max-width: 980px;
          color: #4b5563;
          line-height: 1.65;
          font-size: 14px;
        }

        .qx-toolbar {
          display: grid;
          gap: 10px;
          min-width: 360px;
        }

        .qx-lang {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px;
          padding: 7px;
          border-radius: 18px;
          background: rgba(255,255,255,.62);
          border: 1px solid rgba(23,32,51,.10);
        }

        .qx-btn {
          border: 0;
          border-radius: 14px;
          padding: 10px 12px;
          cursor: pointer;
          font-weight: 900;
          color: #fff;
          background: #172033;
          transition: transform .16s ease, box-shadow .16s ease, background .16s ease;
        }

        .qx-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 12px 26px rgba(23,32,51,.16);
        }

        .qx-btn:disabled {
          opacity: .45;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        .qx-btn.secondary {
          background: rgba(255,255,255,.76);
          color: #172033;
          border: 1px solid rgba(23,32,51,.12);
        }

        .qx-btn.ghost {
          background: transparent;
          color: #172033;
          border: 1px solid rgba(23,32,51,.12);
        }

        .qx-btn.active {
          background: #172033;
          color: #fff;
        }

        .qx-export-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 8px;
        }

        .qx-subjects {
          display: grid;
          gap: 12px;
        }

        .qx-subject-head {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          align-items: center;
          flex-wrap: wrap;
        }

        .qx-subject-list {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .qx-subject {
          min-width: 140px;
          text-align: left;
          border: 1px solid rgba(23,32,51,.10);
          background: rgba(255,255,255,.72);
          color: #172033;
          border-radius: 18px;
          padding: 12px;
          cursor: pointer;
          transition: transform .14s ease, box-shadow .14s ease, background .14s ease;
        }

        .qx-subject:hover {
          transform: translateY(-1px);
          box-shadow: 0 12px 24px rgba(23,32,51,.10);
        }

        .qx-subject.active {
          background: #172033;
          color: #fff;
          box-shadow: 0 16px 36px rgba(23,32,51,.18);
        }

        .qx-subject b {
          display: block;
          font-size: 13px;
          margin-bottom: 4px;
        }

        .qx-subject small {
          display: block;
          opacity: .78;
          line-height: 1.35;
        }

        .qx-kpis {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
        }

        .qx-kpi {
          position: relative;
          overflow: hidden;
          padding: 16px;
          border-radius: 24px;
          background: rgba(255,255,255,.78);
          border: 1px solid rgba(23,32,51,.10);
          box-shadow: 0 16px 42px rgba(23,32,51,.09);
        }

        .qx-kpi::after {
          content: "";
          position: absolute;
          inset: auto 0 0 0;
          height: 4px;
          background: linear-gradient(90deg, #172033, #7c8da6, #d6a756);
        }

        .qx-kpi span {
          display: block;
          font-size: 12px;
          color: #667085;
          margin-bottom: 8px;
        }

        .qx-kpi strong {
          color: #111827;
          font-size: 30px;
          line-height: 1;
          letter-spacing: -.045em;
        }

        .qx-analysis-shell {
          display: grid;
          gap: 14px;
        }

        .qx-analysis-head {
          display: flex;
          justify-content: space-between;
          gap: 14px;
          align-items: start;
          flex-wrap: wrap;
        }

        .qx-score-ref {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .qx-score-ref span {
          display: inline-flex;
          align-items: center;
          padding: 8px 10px;
          border-radius: 999px;
          background: rgba(23,32,51,.06);
          border: 1px solid rgba(23,32,51,.10);
          color: #4b5563;
          font-size: 11px;
          font-weight: 800;
        }

        .qx-analysis-kpis,
        .qx-report-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 10px;
        }

        .qx-analysis-kpi,
        .qx-report-metric {
          padding: 14px;
          border-radius: 18px;
          background: rgba(248,245,236,.82);
          border: 1px solid rgba(23,32,51,.09);
        }

        .qx-analysis-kpi span,
        .qx-report-metric span {
          display: block;
          color: #667085;
          font-size: 12px;
          margin-bottom: 8px;
        }

        .qx-analysis-kpi strong,
        .qx-report-metric strong {
          color: #111827;
          font-size: 24px;
          line-height: 1.05;
          letter-spacing: -.035em;
        }

        .qx-analysis-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .qx-analysis-panel {
          padding: 14px;
          border-radius: 20px;
          background: rgba(255,255,255,.66);
          border: 1px solid rgba(23,32,51,.09);
          box-shadow: inset 0 1px 0 rgba(255,255,255,.55);
        }

        .qx-analysis-panel h4 {
          margin: 0 0 10px;
          color: #111827;
          font-size: 14px;
          letter-spacing: -.02em;
        }

        .qx-dist-list,
        .qx-rank-list,
        .qx-answer-list {
          display: grid;
          gap: 10px;
        }

        .qx-dist-row {
          display: grid;
          grid-template-columns: minmax(86px, 132px) minmax(0, 1fr) auto;
          gap: 10px;
          align-items: center;
        }

        .qx-dist-row span,
        .qx-dist-row small {
          color: #4b5563;
          font-size: 12px;
        }

        .qx-dist-track {
          height: 10px;
          border-radius: 999px;
          background: rgba(23,32,51,.10);
          overflow: hidden;
        }

        .qx-dist-track i {
          display: block;
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #d6a756, #7c8da6, #172033);
        }

        .qx-rank-row,
        .qx-answer-row {
          padding: 12px;
          border-radius: 18px;
          border: 1px solid rgba(23,32,51,.09);
          background: rgba(248,245,236,.76);
        }

        .qx-rank-row {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 12px;
          align-items: start;
        }

        .qx-rank-row strong,
        .qx-answer-title strong {
          display: block;
          color: #111827;
          margin-bottom: 4px;
          font-size: 13px;
        }

        .qx-rank-row small,
        .qx-answer-title small {
          display: block;
          color: #667085;
          line-height: 1.45;
        }

        .qx-rank-meta {
          text-align: end;
        }

        .qx-rank-meta b {
          display: block;
          color: #111827;
          font-size: 13px;
          margin-bottom: 4px;
        }

        .qx-interpret-list {
          margin: 0;
          padding-inline-start: 18px;
          color: #4b5563;
          line-height: 1.55;
        }

        .qx-interpret-list li + li {
          margin-top: 8px;
        }

        .qx-answer-top {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 12px;
          align-items: start;
        }

        .qx-answer-score {
          min-width: 110px;
          padding: 10px;
          border-radius: 16px;
          text-align: center;
          background: rgba(255,255,255,.82);
          border: 1px solid rgba(23,32,51,.09);
        }

        .qx-answer-score strong {
          display: block;
          color: #111827;
          font-size: 20px;
          line-height: 1;
        }

        .qx-answer-score span {
          display: block;
          margin-top: 4px;
          color: #667085;
          font-size: 11px;
        }

        .qx-answer-meta {
          display: flex;
          gap: 7px;
          flex-wrap: wrap;
          margin-top: 8px;
        }

        .qx-answer-meta span {
          display: inline-flex;
          padding: 6px 9px;
          border-radius: 999px;
          background: rgba(23,32,51,.06);
          border: 1px solid rgba(23,32,51,.08);
          color: #4b5563;
          font-size: 11px;
          font-weight: 800;
        }

        .qx-answer-blocks {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-top: 10px;
        }

        .qx-answer-block {
          padding: 10px;
          border-radius: 16px;
          background: rgba(255,255,255,.78);
          border: 1px solid rgba(23,32,51,.08);
        }

        .qx-answer-block b {
          display: block;
          color: #111827;
          font-size: 12px;
          margin-bottom: 5px;
        }

        .qx-answer-block p {
          margin: 0;
          color: #4b5563;
          font-size: 12px;
          line-height: 1.5;
          white-space: pre-wrap;
        }

        .qx-empty {
          padding: 16px;
          border-radius: 18px;
          background: rgba(248,245,236,.82);
          border: 1px dashed rgba(23,32,51,.14);
          color: #667085;
          line-height: 1.55;
        }

        .qx-stage {
          display: grid;
          grid-template-columns: 310px minmax(0, 1fr) 330px;
          gap: 18px;
          align-items: start;
        }

        .qx-panel {
          border-radius: 28px;
          background: rgba(255,255,255,.78);
          border: 1px solid rgba(23,32,51,.10);
          box-shadow: 0 16px 42px rgba(23,32,51,.09);
          overflow: hidden;
        }

        .qx-panel-head {
          padding: 16px 16px 12px;
          border-bottom: 1px solid rgba(23,32,51,.08);
          background: rgba(248,245,236,.82);
        }

        .qx-panel-head h3 {
          margin: 0;
          color: #111827;
          letter-spacing: -.025em;
        }

        .qx-panel-head p {
          margin: 6px 0 0;
          color: #667085;
          line-height: 1.45;
          font-size: 12px;
        }

        .qx-panel-body {
          padding: 14px;
        }

        .qx-dim-list {
          display: grid;
          gap: 9px;
        }

        .qx-dim {
          text-align: inherit;
          border: 1px solid rgba(23,32,51,.09);
          background: rgba(255,255,255,.62);
          border-radius: 18px;
          padding: 12px;
          cursor: pointer;
          color: #172033;
          transition: transform .15s ease, background .15s ease, box-shadow .15s ease;
        }

        .qx-dim:hover {
          transform: translateY(-1px);
          box-shadow: 0 12px 24px rgba(23,32,51,.10);
        }

        .qx-dim.active {
          background: #172033;
          color: #fff;
          box-shadow: 0 16px 36px rgba(23,32,51,.20);
        }

        .qx-dim-main {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          align-items: start;
        }

        .qx-dim b {
          display: block;
          font-size: 13px;
          margin-bottom: 5px;
        }

        .qx-dim small {
          display: block;
          opacity: .72;
          line-height: 1.35;
        }

        .qx-dim-score {
          font-weight: 950;
          font-size: 14px;
        }

        .qx-bar {
          height: 8px;
          border-radius: 999px;
          background: rgba(23,32,51,.10);
          overflow: hidden;
          margin-top: 10px;
        }

        .qx-dim.active .qx-bar {
          background: rgba(255,255,255,.18);
        }

        .qx-bar i {
          display: block;
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #d6a756, #7c8da6, #172033);
        }

        .qx-search-row {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 10px;
          margin-bottom: 14px;
        }

        .qx-input,
        .qx-select,
        .qx-textarea {
          width: 100%;
          border: 1px solid rgba(23,32,51,.13);
          background: rgba(255,255,255,.90);
          color: #172033;
          border-radius: 16px;
          padding: 12px 13px;
          outline: none;
          font: inherit;
        }

        .qx-textarea {
          min-height: 82px;
          resize: vertical;
        }

        .qx-active-head {
          padding: 16px;
          border-radius: 22px;
          background:
            linear-gradient(135deg, rgba(23,32,51,.06), rgba(214,167,86,.08));
          border: 1px solid rgba(23,32,51,.08);
          margin-bottom: 14px;
        }

        .qx-active-head h2 {
          margin: 0 0 6px;
          color: #111827;
          letter-spacing: -.035em;
        }

        .qx-active-head p {
          margin: 0;
          color: #4b5563;
          line-height: 1.55;
          font-size: 13px;
        }

        .qx-questions {
          display: grid;
          gap: 12px;
          max-height: 980px;
          overflow: auto;
          padding-right: 4px;
        }

        .qx-question {
          position: relative;
          border-radius: 24px;
          border: 1px solid rgba(23,32,51,.10);
          background: rgba(255,255,255,.86);
          padding: 15px;
          transition: transform .16s ease, box-shadow .16s ease, border-color .16s ease;
        }

        .qx-question:hover {
          transform: translateY(-1px);
          box-shadow: 0 14px 32px rgba(23,32,51,.10);
        }

        .qx-question.selected {
          border-color: rgba(23,32,51,.45);
          box-shadow: 0 16px 40px rgba(23,32,51,.14);
        }

        .qx-question::before {
          content: "";
          position: absolute;
          left: 0;
          top: 18px;
          bottom: 18px;
          width: 4px;
          border-radius: 0 999px 999px 0;
          background: #cbd5e1;
        }

        .qx-question.low::before { background: #84a98c; }
        .qx-question.moderate::before { background: #d6a756; }
        .qx-question.high::before { background: #d9822b; }
        .qx-question.critical::before { background: #b42318; }

        [dir="rtl"] .qx-question::before {
          left: auto;
          right: 0;
          border-radius: 999px 0 0 999px;
        }

        .qx-question-top {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 12px;
          align-items: start;
        }

        .qx-item {
          font-size: 11px;
          font-weight: 950;
          color: #667085;
          letter-spacing: .08em;
          text-transform: uppercase;
          margin-bottom: 6px;
        }

        .qx-question-title {
          color: #111827;
          font-size: 16px;
          line-height: 1.5;
          font-weight: 850;
        }

        .qx-risk-pill {
          min-width: 112px;
          padding: 10px;
          border-radius: 18px;
          text-align: center;
          background: rgba(248,245,236,.86);
          border: 1px solid rgba(23,32,51,.09);
        }

        .qx-risk-pill strong {
          display: block;
          color: #111827;
          font-size: 22px;
          line-height: 1;
        }

        .qx-risk-pill span {
          display: block;
          margin-top: 4px;
          color: #667085;
          font-size: 12px;
        }

        .qx-tags {
          display: flex;
          gap: 7px;
          flex-wrap: wrap;
          margin-top: 9px;
        }

        .qx-tag {
          display: inline-flex;
          padding: 6px 9px;
          border-radius: 999px;
          background: rgba(23,32,51,.06);
          border: 1px solid rgba(23,32,51,.09);
          color: #4b5563;
          font-size: 11px;
          font-weight: 750;
        }

        .qx-scale {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 7px;
          margin: 14px 0 0;
        }

        .qx-scale button {
          border: 1px solid rgba(23,32,51,.10);
          background: rgba(248,245,236,.82);
          color: #172033;
          border-radius: 14px;
          padding: 9px 6px;
          cursor: pointer;
          font-weight: 950;
          transition: transform .14s ease, background .14s ease, color .14s ease;
        }

        .qx-scale button:hover {
          transform: translateY(-1px);
        }

        .qx-scale button.active {
          background: #172033;
          color: #fff;
        }

        .qx-expand {
          margin-top: 12px;
          display: grid;
          gap: 10px;
          border-top: 1px dashed rgba(23,32,51,.13);
          padding-top: 12px;
        }

        .qx-translations {
          display: grid;
          gap: 6px;
          padding: 12px;
          border-radius: 16px;
          background: rgba(248,245,236,.82);
          border: 1px solid rgba(23,32,51,.08);
        }

        .qx-translations div {
          color: #4b5563;
          font-size: 12px;
          line-height: 1.45;
        }

        .qx-translations b {
          color: #111827;
        }

        .qx-q-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        .qx-inspector {
          position: sticky;
          top: 106px;
        }

        .qx-model-box {
          display: grid;
          gap: 12px;
        }

        .qx-gauge {
          width: 172px;
          height: 172px;
          border-radius: 999px;
          margin: 4px auto 8px;
          display: grid;
          place-items: center;
          background:
            conic-gradient(#172033 ${inspectorRisk * 3.6}deg, rgba(23,32,51,.10) 0deg);
          box-shadow: inset 0 0 0 1px rgba(23,32,51,.10), 0 16px 34px rgba(23,32,51,.12);
        }

        .qx-gauge-inner {
          width: 126px;
          height: 126px;
          border-radius: 999px;
          background: #fbfaf6;
          display: grid;
          place-items: center;
          text-align: center;
          border: 1px solid rgba(23,32,51,.10);
        }

        .qx-gauge-inner strong {
          display: block;
          font-size: 30px;
          color: #111827;
          line-height: 1;
        }

        .qx-gauge-inner span {
          display: block;
          font-size: 12px;
          color: #667085;
          margin-top: 4px;
        }

        .qx-stepper {
          display: grid;
          gap: 8px;
        }

        .qx-step {
          display: grid;
          grid-template-columns: 34px 1fr;
          gap: 10px;
          align-items: start;
          padding: 10px;
          border-radius: 16px;
          background: rgba(248,245,236,.78);
          border: 1px solid rgba(23,32,51,.08);
        }

        .qx-step i {
          width: 28px;
          height: 28px;
          border-radius: 999px;
          display: grid;
          place-items: center;
          background: #172033;
          color: #fff;
          font-style: normal;
          font-weight: 900;
          font-size: 12px;
        }

        .qx-step b {
          display: block;
          color: #111827;
          font-size: 13px;
          margin-bottom: 2px;
        }

        .qx-step span {
          color: #4b5563;
          font-size: 12px;
          line-height: 1.4;
        }

        .qx-manual {
          display: grid;
          gap: 10px;
        }

        .qx-manual-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        .qx-check {
          display: flex;
          gap: 8px;
          align-items: center;
          color: #4b5563;
          font-size: 13px;
        }

        .qx-filter-bar {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          padding: 10px;
          border-radius: 20px;
          background: rgba(255,255,255,.62);
          border: 1px solid rgba(23,32,51,.10);
          margin-bottom: 14px;
        }

        .qx-filter {
          border: 1px solid rgba(23,32,51,.10);
          background: rgba(248,245,236,.86);
          color: #172033;
          border-radius: 999px;
          padding: 8px 11px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 900;
          transition: transform .14s ease, background .14s ease, color .14s ease;
        }

        .qx-filter:hover {
          transform: translateY(-1px);
        }

        .qx-filter.active {
          background: #172033;
          color: #fff;
        }

        .qx-pathway {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 8px;
          margin-bottom: 14px;
        }

        .qx-path {
          position: relative;
          padding: 11px;
          border-radius: 18px;
          background: rgba(255,255,255,.72);
          border: 1px solid rgba(23,32,51,.10);
          min-height: 74px;
        }

        .qx-path span {
          display: block;
          color: #667085;
          font-size: 10px;
          font-weight: 950;
          letter-spacing: .08em;
          text-transform: uppercase;
          margin-bottom: 5px;
        }

        .qx-path b {
          display: block;
          color: #111827;
          font-size: 12px;
          line-height: 1.35;
        }

        .qx-priority-list {
          display: grid;
          gap: 8px;
        }

        .qx-priority {
          width: 100%;
          text-align: inherit;
          border: 1px solid rgba(23,32,51,.10);
          background: rgba(248,245,236,.78);
          color: #172033;
          border-radius: 16px;
          padding: 10px;
          cursor: pointer;
          transition: transform .14s ease, box-shadow .14s ease;
        }

        .qx-priority:hover {
          transform: translateY(-1px);
          box-shadow: 0 12px 24px rgba(23,32,51,.10);
        }

        .qx-priority.active {
          border-color: rgba(23,32,51,.38);
          box-shadow: 0 14px 28px rgba(23,32,51,.12);
          background: rgba(214,167,86,.14);
        }

        .qx-priority-top {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          align-items: start;
        }

        .qx-priority b {
          display: block;
          font-size: 12px;
          color: #111827;
          line-height: 1.35;
        }

        .qx-priority strong {
          color: #b42318;
          font-size: 14px;
        }

        .qx-priority small {
          display: block;
          color: #667085;
          margin-top: 5px;
          line-height: 1.35;
        }

        .qx-heatmap {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 7px;
          margin-top: 12px;
        }

        .qx-heat {
          height: 38px;
          border-radius: 12px;
          border: 1px solid rgba(23,32,51,.10);
          background: rgba(23,32,51,.06);
          position: relative;
          overflow: hidden;
        }

        .qx-heat i {
          position: absolute;
          inset: auto 0 0 0;
          display: block;
          background: linear-gradient(180deg, #d6a756, #b42318);
        }

        .qx-heat span {
          position: relative;
          z-index: 2;
          display: grid;
          place-items: center;
          height: 100%;
          font-size: 10px;
          font-weight: 900;
          color: #111827;
        }

        .qx-focus-card {
          padding: 14px;
          border-radius: 20px;
          background:
            radial-gradient(circle at top left, rgba(214,167,86,.18), transparent 42%),
            rgba(248,245,236,.86);
          border: 1px solid rgba(23,32,51,.10);
        }

        .qx-focus-card h4 {
          margin: 0 0 7px;
          color: #111827;
          letter-spacing: -.02em;
        }

        .qx-focus-card p {
          margin: 0;
          color: #4b5563;
          line-height: 1.5;
          font-size: 13px;
        }

        .qx-question {
          animation: qxRise .22s ease both;
        }

        @keyframes qxRise {
          from { opacity: .0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 1280px) {
          .qx-stage {
            grid-template-columns: 280px minmax(0, 1fr);
          }
          .qx-inspector {
            position: static;
            grid-column: 1 / -1;
          }
        }

        @media (max-width: 980px) {
          .qx-hero-content,
          .qx-stage,
          .qx-kpis,
          .qx-analysis-kpis,
          .qx-report-grid,
          .qx-analysis-grid,
          .qx-answer-blocks,
          .qx-q-grid,
          .qx-manual-grid,
          .qx-search-row {
            grid-template-columns: 1fr;
          }

          .qx-toolbar {
            min-width: 0;
          }

          .qx-export-grid,
          .qx-lang {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .qx-scale,
          .qx-pathway {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
      `,
        }}
      />

      <div className="qx-shell">
        <section className="qx-hero">
          <div className="qx-hero-content">
            <div>
              <div className="qx-kicker">{ui.kicker}</div>
              <h1 className="qx-title">{ui.title}</h1>
              <p className="qx-lead">{ui.lead}</p>
            </div>

            <div className="qx-toolbar">
              <div className="qx-lang">
                {LANGS.map((l) => (
                  <button
                    type="button"
                    key={l.id}
                    className={`qx-btn ${lang === l.id ? "active" : "secondary"}`}
                    onClick={() => setLang(l.id)}
                  >
                    {l.label}
                  </button>
                ))}
              </div>

              <div className="qx-export-grid">
                <button type="button" className="qx-btn secondary" onClick={resetAll}>{ui.reset}</button>
                <button type="button" className="qx-btn secondary" onClick={exportExcel}>{ui.exportFormats.excel}</button>
                <button type="button" className="qx-btn secondary" onClick={exportWord}>{ui.exportFormats.word}</button>
                <button type="button" className="qx-btn secondary" onClick={exportPdf}>{ui.exportFormats.pdf}</button>
                <button type="button" className="qx-btn" onClick={exportJson}>JSON</button>
              </div>
            </div>
          </div>
        </section>

        <section className="qx-kpis">
          <div className="qx-kpi">
            <span>{ui.globalScore}</span>
            <strong>{analytics.global}/100</strong>
          </div>
          <div className="qx-kpi">
            <span>{ui.globalLevel}</span>
            <strong>{riskLabel(analytics.global, lang)}</strong>
          </div>
          <div className="qx-kpi">
            <span>{ui.completion}</span>
            <strong>{analytics.completion}%</strong>
          </div>
          <div className="qx-kpi">
            <span>{ui.criticalQuestions}</span>
            <strong>{analytics.critical}</strong>
          </div>
        </section>

        <section className="qx-panel">
          <div className="qx-panel-head">
            <h3>{ui.subjects}</h3>
            <p>{ui.subjectsDescription}</p>
          </div>
          <div className="qx-panel-body qx-subjects">
            <div className="qx-subject-head">
              <div className="qx-subject-list">
                {subjectSummaries.map((subject) => (
                  <button
                    type="button"
                    key={subject.id}
                    className={`qx-subject ${activeSubjectId === subject.id ? "active" : ""}`}
                    onClick={() => setActiveSubjectId(subject.id)}
                  >
                    <b>{subject.displayName}</b>
                    <small>{subject.analytics.completion}% {ui.completion}</small>
                    <small>{subject.analytics.global}/100 · {riskLabel(subject.analytics.global, lang)}</small>
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="qx-btn"
                onClick={addSubject}
                disabled={subjects.length >= MAX_SUBJECTS}
              >
                {ui.addSubject}
              </button>
            </div>

            <div className="qx-pathway" style={{ marginBottom: 0 }}>
              <div className="qx-path">
                <span>{ui.activeSubject}</span>
                <b>{activeSubjectName}</b>
              </div>
              <div className="qx-path">
                <span>{ui.position}</span>
                <b>{activeSubjectIndex}/{MAX_SUBJECTS}</b>
              </div>
              <div className="qx-path">
                <span>{ui.completion}</span>
                <b>{analytics.completion}%</b>
              </div>
              <div className="qx-path">
                <span>{ui.globalScore}</span>
                <b>{analytics.global}/100</b>
              </div>
              <div className="qx-path">
                <span>{ui.excelLabel}</span>
                <b>{ui.allSubjects}</b>
              </div>
            </div>
          </div>
        </section>

        <section className="qx-panel">
          <div className="qx-panel-head">
            <h3>{analysisUi.title}</h3>
            <p>{analysisUi.description}</p>
          </div>
          <div className="qx-panel-body qx-analysis-shell">
            <div className="qx-analysis-head">
              <div className="qx-score-ref">
                {QUESTIONNAIRE_SCALE_4_LANG.map((scale) => (
                  <span key={scale.value}>
                    {scale.value} · {scaleLabel(scale.value, lang)} · {scaleMeaning(scale.value, lang)}
                  </span>
                ))}
              </div>
              <div className="qx-focus-card" style={{ maxWidth: 420 }}>
                <h4>{analysisUi.subjectSummary}</h4>
                <p>{activeSubjectName} · {analytics.answeredCount}/{analytics.totalQuestions} {analysisUi.answered}</p>
              </div>
            </div>

            {analytics.answeredCount > 0 ? (
              <>
                <div className="qx-analysis-kpis">
                  <div className="qx-analysis-kpi">
                    <span>{analysisUi.averageScore}</span>
                    <strong>{analytics.meanScore.toFixed(2)}/5</strong>
                  </div>
                  <div className="qx-analysis-kpi">
                    <span>{analysisUi.medianScore}</span>
                    <strong>{analytics.medianScore.toFixed(2)}/5</strong>
                  </div>
                  <div className="qx-analysis-kpi">
                    <span>{analysisUi.deviation}</span>
                    <strong>{analytics.stdDevScore.toFixed(2)}</strong>
                  </div>
                  <div className="qx-analysis-kpi">
                    <span>{analysisUi.responseRate}</span>
                    <strong>{analytics.completion}%</strong>
                  </div>
                  <div className="qx-analysis-kpi">
                    <span>{analysisUi.highRiskShare}</span>
                    <strong>{Math.round(analytics.highRiskShare)}%</strong>
                  </div>
                  <div className="qx-analysis-kpi">
                    <span>{analysisUi.criticalShare}</span>
                    <strong>{Math.round(analytics.criticalShare)}%</strong>
                  </div>
                  <div className="qx-analysis-kpi">
                    <span>{analysisUi.topDimension}</span>
                    <strong>{analytics.topDimension?.label || analysisUi.noTopDimension}</strong>
                  </div>
                  <div className="qx-analysis-kpi">
                    <span>{analysisUi.topSource}</span>
                    <strong>{analytics.topSource?.label || analysisUi.noTopSource}</strong>
                  </div>
                </div>

                <div className="qx-analysis-grid">
                  <div className="qx-analysis-panel">
                    <h4>{analysisUi.distributionTitle}</h4>
                    <div className="qx-dist-list">
                      {analytics.scoreDistribution.map((row) => (
                        <div className="qx-dist-row" key={row.value}>
                          <span>{row.value} · {row.label}</span>
                          <div className="qx-dist-track">
                            <i style={{ width: `${Math.max(4, Math.round(row.percent))}%` }} />
                          </div>
                          <small>{row.count} · {Math.round(row.percent)}%</small>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="qx-analysis-panel">
                    <h4>{analysisUi.interpretationTitle}</h4>
                    <ul className="qx-interpret-list">
                      {interpretationPoints.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="qx-analysis-grid">
                  <div className="qx-analysis-panel">
                    <h4>{analysisUi.dimensionsTitle}</h4>
                    <div className="qx-rank-list">
                      {analytics.rankedDimensions.slice(0, 6).map((row) => (
                        <div className="qx-rank-row" key={row.id}>
                          <div>
                            <strong>{row.label}</strong>
                            <small>{row.model}</small>
                            <small>{row.meanScore.toFixed(2)}/5 · {riskLabel(row.avg, lang)}</small>
                          </div>
                          <div className="qx-rank-meta">
                            <b>{row.avg}/100</b>
                            <small>{row.answered}/{row.count} · {row.critical} {ui.criticalQuestions}</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="qx-analysis-panel">
                    <h4>{analysisUi.sourcesTitle}</h4>
                    <div className="qx-rank-list">
                      {analytics.rankedSources.slice(0, 6).map((row) => (
                        <div className="qx-rank-row" key={row.key}>
                          <div>
                            <strong>{row.label}</strong>
                            <small>{row.meanScore.toFixed(2)}/5 · {riskLabel(row.avg, lang)}</small>
                          </div>
                          <div className="qx-rank-meta">
                            <b>{row.avg}/100</b>
                            <small>{row.answered}/{row.count} · {row.critical} {ui.criticalQuestions}</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="qx-empty">{analysisUi.noAnsweredData}</div>
            )}
          </div>
        </section>

        <section className="qx-panel">
          <div className="qx-panel-head">
            <h3>{analysisUi.reportTitle}</h3>
            <p>{analysisUi.reportDescription}</p>
          </div>
          <div className="qx-panel-body qx-analysis-shell">
            <div className="qx-report-grid">
              <div className="qx-report-metric">
                <span>{analysisUi.activeSubject}</span>
                <strong>{activeSubjectName}</strong>
              </div>
              <div className="qx-report-metric">
                <span>{analysisUi.completedAnswers}</span>
                <strong>{answeredReportRows.filter((row) => Number(row.score) > 0).length}</strong>
              </div>
              <div className="qx-report-metric">
                <span>{analysisUi.withEvidence}</span>
                <strong>{answeredReportRows.filter((row) => String(row.evidence || "").trim()).length}</strong>
              </div>
              <div className="qx-report-metric">
                <span>{analysisUi.withActions}</span>
                <strong>{answeredReportRows.filter((row) => String(row.action || "").trim()).length}</strong>
              </div>
            </div>

            {answeredReportRows.length > 0 ? (
              <div className="qx-answer-list">
                {reportPreviewRows.map((row) => (
                  <article className="qx-answer-row" key={`report_${row.id}`}>
                    <div className="qx-answer-top">
                      <div className="qx-answer-title">
                        <strong>{row.item}</strong>
                        <small>{row.active_question}</small>
                        <div className="qx-answer-meta">
                          <span>{row.dimension_label}</span>
                          <span>{row.source_label}</span>
                          <span>{row.score}/5 · {row.score_label}</span>
                          <span>{row.risk}/100 · {row.risk_label}</span>
                        </div>
                      </div>

                      <div className="qx-answer-score">
                        <strong>{row.risk}</strong>
                        <span>{row.score_meaning || row.risk_label}</span>
                      </div>
                    </div>

                    <div className="qx-answer-blocks">
                      <div className="qx-answer-block">
                        <b>{analysisUi.evidence}</b>
                        <p>{row.evidence || analysisUi.noEvidence}</p>
                      </div>
                      <div className="qx-answer-block">
                        <b>{analysisUi.action}</b>
                        <p>{row.action || analysisUi.noAction}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="qx-empty">{analysisUi.noAnsweredData}</div>
            )}
          </div>
        </section>

        <div className="qx-stage">
          <aside className="qx-panel">
            <div className="qx-panel-head">
              <h3>{ui.dimensions}</h3>
              <p>{ui.dimensionsDescription}</p>
            </div>
            <div className="qx-panel-body">
              <div className="qx-dim-list">
                {analytics.dimRows.map((dim) => (
                  <button
                    type="button"
                    key={dim.id}
                    className={`qx-dim ${activeDimension === dim.id ? "active" : ""}`}
                    onClick={() => {
                      setActiveDimension(dim.id);
                      setExpandedId(null);
                    }}
                  >
                    <div className="qx-dim-main">
                      <div>
                        <b>{dimensionLabel(dim, lang)}</b>
                        <small>{dim.model}</small>
                        <small>{dim.answered}/{dim.count} · {riskLabel(dim.avg, lang)}</small>
                      </div>
                      <div className="qx-dim-score">{dim.avg}</div>
                    </div>
                    <div className="qx-bar">
                      <i style={{ width: `${dim.avg}%` }} />
                    </div>
                  </button>
                ))}
              </div>

              <div className="qx-heatmap">
                {analytics.dimRows.slice(0, 10).map((dim) => (
                  <button
                    key={dim.id}
                    type="button"
                    className="qx-heat"
                    title={`${dimensionLabel(dim, lang)} · ${dim.avg}/100`}
                    onClick={() => setActiveDimension(dim.id)}
                  >
                    <i style={{ height: `${Math.max(6, dim.avg)}%` }} />
                    <span>{dim.avg}</span>
                  </button>
                ))}
              </div>

              <div className="qx-heatmap">
                {analytics.dimRows.slice(0, 10).map((dim) => (
                  <button
                    key={dim.id}
                    type="button"
                    className="qx-heat"
                    title={`${dimensionLabel(dim, lang)} · ${dim.avg}/100`}
                    onClick={() => setActiveDimension(dim.id)}
                  >
                    <i style={{ height: `${Math.max(6, dim.avg)}%` }} />
                    <span>{dim.avg}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <main className="qx-panel">
            <div className="qx-panel-head">
              <h3>{dimensionLabel(activeDim, lang)}</h3>
              <p>{activeDim.model} · {getModelExplain(activeDim.model, lang) || ui.defaultExplanation}</p>
            </div>

            <div className="qx-panel-body">
              <div className="qx-active-head">
                <h2>{ui.activeAnalysis}</h2>
                <p>{ui.activeAnalysisDescription}</p>
              </div>

              <div className="qx-pathway">
                <div className="qx-path">
                  <span>{ui.dimension}</span>
                  <b>{dimensionLabel(activeDim, lang)}</b>
                </div>
                <div className="qx-path">
                  <span>{ui.model}</span>
                  <b>{activeDim.model}</b>
                </div>
                <div className="qx-path">
                  <span>{ui.activeQuestion}</span>
                  <b>{selectedQuestion ? selectedQuestion.item : ui.none}</b>
                </div>
                <div className="qx-path">
                  <span>{ui.risk}</span>
                  <b>{selectedRisk}/100 · {riskLabel(selectedRisk, lang)}</b>
                </div>
                <div className="qx-path">
                  <span>{ui.action}</span>
                  <b>{selectedQuestion && actions[selectedQuestion.id] ? ui.actionFilled : ui.actionPending}</b>
                </div>
              </div>

              <div className="qx-filter-bar">
                {filterOptions.map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className={`qx-filter ${viewFilter === id ? "active" : ""}`}
                    onClick={() => setViewFilter(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="qx-pathway">
                <div className="qx-path">
                  <span>{ui.dimension}</span>
                  <b>{dimensionLabel(activeDim, lang)}</b>
                </div>
                <div className="qx-path">
                  <span>{ui.model}</span>
                  <b>{activeDim.model}</b>
                </div>
                <div className="qx-path">
                  <span>{ui.activeQuestion}</span>
                  <b>{selectedQuestion ? selectedQuestion.item : ui.none}</b>
                </div>
                <div className="qx-path">
                  <span>{ui.risk}</span>
                  <b>{selectedRisk}/100 · {riskLabel(selectedRisk, lang)}</b>
                </div>
                <div className="qx-path">
                  <span>{ui.action}</span>
                  <b>{selectedQuestion && actions[selectedQuestion.id] ? ui.actionFilled : ui.actionPending}</b>
                </div>
              </div>

              <div className="qx-filter-bar">
                {filterOptions.map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className={`qx-filter ${viewFilter === id ? "active" : ""}`}
                    onClick={() => setViewFilter(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="qx-search-row">
                <input
                  className="qx-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={ui.searchPlaceholder}
                />
                <button type="button" className="qx-btn secondary" onClick={() => setManualOpen((v) => !v)}>
                  {manualOpen ? ui.closeAdd : ui.add}
                </button>
              </div>

              {manualOpen && (
                <section className="qx-panel" style={{ marginBottom: 14 }}>
                  <div className="qx-panel-head">
                    <h3>{ui.newQuestion}</h3>
                    <p>{ui.newQuestionDescription}</p>
                  </div>
                  <div className="qx-panel-body qx-manual">
                    <div className="qx-manual-grid">
                      <select
                        className="qx-select"
                        value={manual.dimension}
                        onChange={(e) => setManual((p) => ({ ...p, dimension: e.target.value }))}
                      >
                        {QUESTIONNAIRE_DIMENSIONS_4_LANG.map((dim) => (
                          <option key={dim.id} value={dim.id}>
                            {dimensionLabel(dim, lang)}
                          </option>
                        ))}
                      </select>

                      <select
                        className="qx-select"
                        value={manual.source}
                        onChange={(e) => setManual((p) => ({ ...p, source: e.target.value }))}
                      >
                        <option value="operator">{sourceLabels.operator}</option>
                        <option value="observation">{sourceLabels.observation}</option>
                        <option value="video">{sourceLabels.video}</option>
                        <option value="measure">{sourceLabels.measure}</option>
                        <option value="operation_sheet">{sourceLabels.operation_sheet}</option>
                      </select>
                    </div>

                    <input
                      className="qx-input"
                      value={manual.item}
                      onChange={(e) => setManual((p) => ({ ...p, item: e.target.value }))}
                      placeholder={ui.manualItemPlaceholder}
                    />

                    <div className="qx-manual-grid">
                      <textarea className="qx-textarea" value={manual.fr} onChange={(e) => setManual((p) => ({ ...p, fr: e.target.value }))} placeholder={ui.questionFrPlaceholder} />
                      <textarea className="qx-textarea" value={manual.en} onChange={(e) => setManual((p) => ({ ...p, en: e.target.value }))} placeholder={ui.questionEnPlaceholder} />
                      <textarea className="qx-textarea" value={manual.ar} onChange={(e) => setManual((p) => ({ ...p, ar: e.target.value }))} placeholder={ui.questionArPlaceholder} dir="rtl" />
                      <textarea className="qx-textarea" value={manual.tn} onChange={(e) => setManual((p) => ({ ...p, tn: e.target.value }))} placeholder={ui.questionTnPlaceholder} dir="rtl" />
                    </div>

                    <label className="qx-check">
                      <input type="checkbox" checked={manual.reverse} onChange={(e) => setManual((p) => ({ ...p, reverse: e.target.checked }))} />
                      {ui.reverseHint}
                    </label>

                    <button type="button" className="qx-btn" onClick={addManualQuestion}>
                      {ui.addQuestion}
                    </button>
                  </div>
                </section>
              )}

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
                <button type="button" className="qx-btn ghost" onClick={() => setShowTranslations((v) => !v)}>
                  {showTranslations ? ui.hideTranslations : ui.showTranslations}
                </button>
                <button type="button" className="qx-btn ghost" onClick={() => setExpandedId(expandedId ? null : filteredQuestions[0]?.id)}>
                  {expandedId ? ui.collapse : ui.expandFirst}
                </button>
              </div>

              <div className="qx-questions">
                {filteredQuestions.map((question) => {
                  const score = Number(answers[question.id] || 0);
                  const risk = scoreToRisk(score, question.reverse);
                  const qText = getQuestionText(question, lang);
                  const expanded = expandedId === question.id;
                  const selected = selectedQuestion?.id === question.id;

                  return (
                    <article
                      className={`qx-question ${riskClass(risk)} ${selected ? "selected" : ""}`}
                      key={question.id}
                      data-question-id={question.id}
                      onClick={() => setSelectedId(question.id)}
                    >
                      <div className="qx-question-top">
                        <div>
                          <div className="qx-item">{question.item}</div>
                          <div className="qx-question-title">{qText}</div>

                          <div className="qx-tags">
                            <span className="qx-tag">
                              {sourceLabels[question.source] || question.source}
                            </span>
                            <span className="qx-tag">{question.reverse ? ui.reverseItem : ui.directRisk}</span>
                            <span className="qx-tag">{activeDim.model}</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="qx-risk-pill"
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedId(expanded ? null : question.id);
                          }}
                        >
                          <strong>{risk}</strong>
                          <span>{riskLabel(risk, lang)}</span>
                        </button>
                      </div>

                      <div className="qx-scale">
                        {[0, 1, 2, 3, 4, 5].map((value) => (
                          <button
                            key={value}
                            type="button"
                            className={score === value ? "active" : ""}
                            title={scaleMeaning(value, lang)}
                            onClick={(e) => {
                              e.stopPropagation();
                              setScore(question.id, value);
                            }}
                          >
                            {value}
                            <br />
                            <small>{scaleLabel(value, lang)}</small>
                          </button>
                        ))}
                      </div>

                      {expanded && (
                        <div className="qx-expand">
                          {showTranslations && (
                            <div className="qx-translations">
                              <div><b>FR</b> · {question.fr}</div>
                              <div><b>EN</b> · {question.en}</div>
                              <div dir="rtl"><b>AR</b> · {question.ar}</div>
                              <div dir="rtl"><b>TN</b> · {question.tn}</div>
                            </div>
                          )}

                          <div className="qx-q-grid">
                            <textarea
                              className="qx-textarea"
                              value={evidence[question.id] || ""}
                              onChange={(e) =>
                                updateActiveSubjectField("evidence", (prev) => ({
                                  ...prev,
                                  [question.id]: e.target.value,
                                }))
                              }
                              placeholder={ui.evidencePlaceholder}
                            />
                            <textarea
                              className="qx-textarea"
                              value={actions[question.id] || ""}
                              onChange={(e) =>
                                updateActiveSubjectField("actions", (prev) => ({
                                  ...prev,
                                  [question.id]: e.target.value,
                                }))
                              }
                              placeholder={ui.proposedActionPlaceholder}
                            />
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          </main>

          <aside className="qx-panel qx-inspector">
            <div className="qx-panel-head">
              <h3>{ui.inspector}</h3>
              <p>{ui.inspectorDescription}</p>
            </div>

            <div className="qx-panel-body qx-model-box">
              <div className="qx-gauge">
                <div className="qx-gauge-inner">
                  <div>
                    <strong>{inspectorRisk}</strong>
                    <span>{riskLabel(inspectorRisk, lang)}</span>
                  </div>
                </div>
              </div>

              <div className="qx-focus-card">
                <h4>{ui.automaticPriority}</h4>
                <p>{ui.automaticPriorityDescription}</p>
              </div>

              {priorityQuestions.length > 0 && (
                <div className="qx-priority-list">
                  {priorityQuestions.map((q) => (
                    <button
                      type="button"
                      key={q.id}
                      className={`qx-priority ${inspectorQuestion?.id === q.id ? "active" : ""}`}
                      onClick={() => openQuestionById(q.id, q.dimension)}
                    >
                      <div className="qx-priority-top">
                        <b>{q.item}</b>
                        <strong>{q.risk}</strong>
                      </div>
                      <small>{getQuestionText(q, lang)}</small>
                    </button>
                  ))}
                </div>
              )}

              {inspectorQuestion ? (
                <>
                  <div className="qx-active-head">
                    <h2 style={{ fontSize: 18 }}>{inspectorQuestion.item}</h2>
                    <p>{getQuestionText(inspectorQuestion, lang)}</p>
                  </div>

                  <div className="qx-stepper">
                    <div className="qx-step">
                      <i>1</i>
                      <div>
                        <b>{ui.stepModel}</b>
                        <span>{inspectorDimension.model}</span>
                      </div>
                    </div>
                    <div className="qx-step">
                      <i>2</i>
                      <div>
                        <b>{ui.stepSource}</b>
                        <span>{sourceLabels[inspectorQuestion.source] || inspectorQuestion.source}</span>
                      </div>
                    </div>
                    <div className="qx-step">
                      <i>3</i>
                      <div>
                        <b>{ui.stepReading}</b>
                        <span>{inspectorQuestion.reverse ? ui.protectiveReading : ui.directReading}</span>
                      </div>
                    </div>
                    <div className="qx-step">
                      <i>4</i>
                      <div>
                        <b>{ui.stepAction}</b>
                        <span>{actions[inspectorQuestion.id] || ui.noActionYet}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="qx-btn"
                    onClick={() => openQuestionById(inspectorQuestion.id, inspectorQuestion.dimension)}
                  >
                    {ui.openQuestion}
                  </button>
                </>
              ) : (
                <p style={{ color: "#667085", lineHeight: 1.55 }}>
                  {ui.selectQuestionPrompt}
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}


