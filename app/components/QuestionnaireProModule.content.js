export const SUPPORTED_LANGS = ["fr", "ar", "tn"];
export const RTL_LANGS = new Set(["ar", "tn"]);

const d = (key, fr, ar, tn) => ({ key, label: { fr, ar, tn } });
const s = (key, fr, ar, tn) => ({ key, label: { fr, ar, tn } });
const q = (dimension, source, fr, ar, tn) => ({
  dimension,
  source,
  item: { fr, ar, tn },
});

export const UI_TEXT = {
  fr: {
    responseLanguage: "Langue",
    languageSupport: "FR · AR · TN",
    heroEyebrow: "QUESTIONNAIRE BI · POWER BI / DATA MART / RAPPORT GLOBAL",
    heroTitle: "Questionnaires, schemas et tableaux analytiques",
    heroDescription:
      "Banque robuste de questions, lecture BI par site, atelier, station et operateur, contrat Power BI, KPI direction/HSE et exports Excel, Word, PDF, JSON.",
    meanScore: "Score moyen",
    globalRisk: "Risque global",
    roiPrevention: "1 = très faible",
    inactionCost: "2 = faible",
    answeredQuestions: "Questions repondues",
    totalQuestions: "Questions",
    schemaEyebrow: "MODÈLES THÉORIQUES & ÉCHELLES D’ÉVALUATION",
    schemaTitle: "Modèles scientifiques d’analyse du travail",
    schemaDescription:
      "Chaque item est relié à un modèle théorique : Karasek, Siegrist, Maslach, Questionnaire Nordique, RULA/REBA, Prescrit/Réel et Ambiances physiques.",
    executiveTitle: "Lecture scientifique",
    executiveLead: "Synthese direction / HSE",
    executiveLeadText: "risque global, criticite et priorisation.",
    topSegments: "Top segments",
    workshopSite: "Atelier / site",
    workshopSiteText: "site, atelier, station, operateur.",
    currentMode: "Mode courant",
    currentModeText: "backend-local / browser-dev.",
    measuresTitle: "Échelle d’évaluation",
    expectedMeasures: [
      "0 = non évalué",
      "1 = très faible",
      "2 = faible",
      "3 = modéré",
      "4 = élevé",
      "5 = critique",
    ],
    powerBiTablesTitle: "Modèles et schémas d’interprétation",
    powerBiTablesDescription:
      "Cadre scientifique directement exploitable pour le diagnostic ergonomique, psychosocial et organisationnel.",
    tableName: "Table",
    tableGrain: "Granularite",
    tableKeys: "Cles",
    tableDescription: "Description",
    dimensionDashboardTitle: "Tableau analytique par dimension",
    questionsLabel: "Questions",
    criticalLabel: "Critiques",
    addQuestion: "Ajouter une question",
    restoreBank: "Restaurer la banque",
    importFile: "Importer Excel / Word / CSV",
    exportExcel: "Excel",
    exportWord: "Word",
    exportPdf: "PDF",
    exportJson: "JSON Power BI",
    insertGlobalReport: "Inserer au rapport global",
    searchPlaceholder: "Rechercher une question...",
    allDimensions: "Toutes les dimensions",
    allSources: "Toutes les sources",
    dimension: "Dimension",
    question: "Question",
    source: "Source",
    score: "Score",
    risk: "Risque",
    comment: "Commentaire",
    actions: "Actions",
    deleteRow: "Supprimer la ligne",
    commentPlaceholder:
      "Ajouter un commentaire, un constat terrain ou une nuance...",
    rowsUnit: "lignes",
    restored: "Banque robuste restauree.",
    popupBlocked: "Autorise les popups pour generer le PDF.",
    csvImportSuccess: "Import CSV reussi",
    noUsableLines: "Aucune ligne exploitable dans le fichier.",
    excelDetected:
      "Excel detecte. Exportez le fichier en CSV puis importez le CSV ici.",
    wordDetected:
      "Word detecte. Copiez les donnees en CSV ou saisissez les reponses manuellement.",
    unknownFormat:
      "Format non reconnu. Utilisez CSV, Excel exporte en CSV, Word ou la saisie manuelle.",
    reportInserted:
      "Questionnaire et schemas BI inseres dans le rapport global.",
    pendingCalculation: "a calculer",
    derived: "derive",
    potentialPercent: "% potentiel",
    potentialTnd: "TND potentiel",
    exportSections: {
      questionnaire: "QUESTIONNAIRE",
      summary: "SYNTHESE",
      dimensionStats: "STATS DIMENSIONS",
      biReading: "LECTURE BI",
    },
    riskLabels: {
      critical: "Tres eleve",
      high: "Eleve",
      moderate: "Modere",
      low: "Faible",
      none: "Non cote",
    },
    reportTitle: "Rapport questionnaire TMS / RPS / Power BI",
    reportSubtitle:
      "Questionnaire, lecture BI et contrat de donnees exportables.",
    starFact: "modèle central",
  },
  ar: {
    responseLanguage: "اللغة",
    languageSupport: "FR · AR · TN",
    heroEyebrow: "استبيان ذكاء الاعمال · Power BI / مخزن البيانات / التقرير الشامل",
    heroTitle: "الاستبيانات والمخططات والجداول التحليلية",
    heroDescription:
      "بنك اسئلة متين مع قراءة تحليلية حسب الموقع والورشة والمحطة والعاملة، مع عقد Power BI ومؤشرات للادارة وHSE وتصدير Excel وWord وPDF وJSON.",
    meanScore: "المتوسط",
    globalRisk: "الخطر العام",
    roiPrevention: "مردود الوقاية",
    inactionCost: "كلفة عدم التدخل",
    answeredQuestions: "الاسئلة المجاب عنها",
    totalQuestions: "الاسئلة",
    schemaEyebrow: "مخطط مخزن البيانات",
    schemaTitle: "نموذج نجمي لـ Power BI",
    schemaDescription:
      "جداول الوقائع في الوسط، وحولها ابعاد العاملة والمحطة والموقع والتاريخ ومصدر الدليل.",
    executiveTitle: "قراءة تنفيذية",
    executiveLead: "خلاصة الادارة / HSE",
    executiveLeadText: "الخطر العام ومستوى الحرج وترتيب الاولويات.",
    topSegments: "اهم المحاور",
    workshopSite: "الورشة / الموقع",
    workshopSiteText: "الموقع، الورشة، المحطة، العاملة.",
    currentMode: "الوضع الحالي",
    currentModeText: "محلي / متصفح تطوير.",
    measuresTitle: "المؤشرات المتوقعة",
    expectedMeasures: [
      "الدرجة المركبة لاضطرابات TMS",
      "مردود الوقاية",
      "كلفة عدم التدخل",
      "انجراف التعب",
      "الفارق بين الموصوف والفعلي",
      "حرجية الاجزاء الجسدية",
    ],
    powerBiTablesTitle: "جداول Power BI",
    powerBiTablesDescription:
      "عقد جداول نظيف وجاهز للاستعمال المباشر في الواجهة والتصدير.",
    tableName: "الجدول",
    tableGrain: "المستوى",
    tableKeys: "المفاتيح",
    tableDescription: "الوصف",
    dimensionDashboardTitle: "الجدول التحليلي حسب المحور",
    questionsLabel: "الاسئلة",
    criticalLabel: "حرجة",
    addQuestion: "اضافة سؤال",
    restoreBank: "استرجاع بنك الاسئلة",
    importFile: "استيراد Excel / Word / CSV",
    exportExcel: "Excel",
    exportWord: "Word",
    exportPdf: "PDF",
    exportJson: "JSON لـ Power BI",
    insertGlobalReport: "ادراج في التقرير الشامل",
    searchPlaceholder: "ابحثي عن سؤال...",
    allDimensions: "كل المحاور",
    allSources: "كل المصادر",
    dimension: "المحور",
    question: "السؤال",
    source: "المصدر",
    score: "الدرجة",
    risk: "الخطر",
    comment: "تعليق",
    actions: "اجراءات",
    deleteRow: "حذف السطر",
    commentPlaceholder: "اضيفي تعليقا او ملاحظة ميدانية او توضيحا...",
    rowsUnit: "اسطر",
    restored: "تمت استعادة بنك الاسئلة.",
    popupBlocked: "يرجى السماح بالنوافذ المنبثقة لانشاء ملف PDF.",
    csvImportSuccess: "تم استيراد CSV بنجاح",
    noUsableLines: "لا توجد اسطر قابلة للاستعمال في الملف.",
    excelDetected:
      "تم اكتشاف ملف Excel. صدريه الى CSV ثم استوردي ملف CSV هنا.",
    wordDetected:
      "تم اكتشاف ملف Word. انسخي البيانات الى CSV او ادخلي الاجابات يدويا.",
    unknownFormat:
      "صيغة غير معروفة. استخدمي CSV او Excel بعد تحويله الى CSV او Word او الادخال اليدوي.",
    reportInserted: "تم ادراج الاستبيان ومخططات BI في التقرير الشامل.",
    pendingCalculation: "قيد الحساب",
    derived: "مشتق",
    potentialPercent: "% محتمل",
    potentialTnd: "د.ت محتملة",
    exportSections: {
      questionnaire: "الاستبيان",
      summary: "الخلاصة",
      dimensionStats: "احصاءات المحاور",
      biReading: "قراءة BI",
    },
    riskLabels: {
      critical: "مرتفع جدا",
      high: "مرتفع",
      moderate: "متوسط",
      low: "منخفض",
      none: "غير مقيم",
    },
    reportTitle: "تقرير استبيان TMS / RPS / Power BI",
    reportSubtitle:
      "الاستبيان، القراءة التحليلية، وعقد البيانات القابل للتصدير.",
    starFact: "الجدول المركزي",
  },
  tn: {
    responseLanguage: "اللغة",
    languageSupport: "FR · AR · TN",
    heroEyebrow: "استبيان BI · Power BI / مخزن البيانات / التقرير الشامل",
    heroTitle: "الاستبيانات والمخططات والجداول التحليلية",
    heroDescription:
      "بنك اسئلة قوي مع قراءة حسب السيت والورشة والبوست والعاملة، ومعاه عقد Power BI ومؤشرات للادارة وHSE وتصدير Excel وWord وPDF وJSON.",
    meanScore: "المعدل",
    globalRisk: "الخطر العام",
    roiPrevention: "مردود الوقاية",
    inactionCost: "كلفة عدم التدخل",
    answeredQuestions: "الاسئلة المجاوب عليها",
    totalQuestions: "الاسئلة",
    schemaEyebrow: "مخطط مخزن البيانات",
    schemaTitle: "موديل نجمي لـ Power BI",
    schemaDescription:
      "الفاكت في الوسط، وحذاها ابعاد العاملة والمحطة والموقع والتاريخ ومصدر الدليل.",
    executiveTitle: "قراءة تنفيذية",
    executiveLead: "خلاصة الادارة / HSE",
    executiveLeadText: "الخطر العام، الحرجية وترتيب الاولويات.",
    topSegments: "اهم المحاور",
    workshopSite: "الورشة / السيت",
    workshopSiteText: "السيت، الورشة، البوست، العاملة.",
    currentMode: "الوضع الحالي",
    currentModeText: "محلي / متصفح تطوير.",
    measuresTitle: "المؤشرات المتوقعة",
    expectedMeasures: [
      "سكور مركب لـ TMS",
      "مردود الوقاية",
      "كلفة عدم التدخل",
      "انجراف التعب",
      "الفارق بين المفروض والحقيقي",
      "حرجية الاعضاء",
    ],
    powerBiTablesTitle: "جداول Power BI",
    powerBiTablesDescription:
      "عقد جداول نظيف وجاهز يتستعمل مباشرة في الواجهة والتصدير.",
    tableName: "الجدول",
    tableGrain: "المستوى",
    tableKeys: "المفاتيح",
    tableDescription: "الوصف",
    dimensionDashboardTitle: "الجدول التحليلي حسب المحور",
    questionsLabel: "الاسئلة",
    criticalLabel: "حرجة",
    addQuestion: "زيد سؤال",
    restoreBank: "رجع بنك الاسئلة",
    importFile: "ورد Excel / Word / CSV",
    exportExcel: "Excel",
    exportWord: "Word",
    exportPdf: "PDF",
    exportJson: "JSON لـ Power BI",
    insertGlobalReport: "ادراج في التقرير الشامل",
    searchPlaceholder: "قلب على سؤال...",
    allDimensions: "المحاور الكل",
    allSources: "المصادر الكل",
    dimension: "المحور",
    question: "السؤال",
    source: "المصدر",
    score: "الدرجة",
    risk: "الخطر",
    comment: "ملاحظة",
    actions: "اجراءات",
    deleteRow: "امسح السطر",
    commentPlaceholder: "زيد ملاحظة ولا تعليق ميداني ولا توضيح...",
    rowsUnit: "سطور",
    restored: "بنك الاسئلة رجع كيف كان.",
    popupBlocked: "سمح بالـ popups باش يخرج ملف PDF.",
    csvImportSuccess: "تم توريد CSV بنجاح",
    noUsableLines: "ما لقيناش اسطر صالحة للاستعمال في الملف.",
    excelDetected: "لقينا ملف Excel. صدرو CSV وبعد ورد ملف CSV لهنا.",
    wordDetected: "لقينا ملف Word. انسخ الداتا في CSV ولا دخل الاجابات باليد.",
    unknownFormat:
      "صيغة موش معروفة. استعمل CSV ولا Excel بعد تحويلو لـ CSV ولا Word ولا الادخال اليدوي.",
    reportInserted: "الاستبيان ومخططات BI تدخلو للتقرير الشامل.",
    pendingCalculation: "مازال يتحسب",
    derived: "مشتق",
    potentialPercent: "% محتمل",
    potentialTnd: "د.ت محتملة",
    exportSections: {
      questionnaire: "الاستبيان",
      summary: "الخلاصة",
      dimensionStats: "احصاءات المحاور",
      biReading: "قراءة BI",
    },
    riskLabels: {
      critical: "مرتفع برشة",
      high: "مرتفع",
      moderate: "متوسط",
      low: "ضعيف",
      none: "مازال ما تقيّمش",
    },
    reportTitle: "تقرير استبيان TMS / RPS / Power BI",
    reportSubtitle:
      "الاستبيان، القراءة التحليلية، وعقد البيانات القابل للتصدير.",
    starFact: "الفاكت المركزي",
  },
};

export const QUESTIONNAIRE_DIMENSIONS = [
  d("symptoms", "Symptomes TMS", "اعراض اضطرابات TMS", "اعراض TMS"),
  d("biomechanics", "Exposition biomecanique", "التعرض البيوميكانيكي", "التعرض البيوميكانيكي"),
  d("prescribed_real", "Prescrit/Reel", "الموصوف/الفعلي", "المفروض/الحقيقي"),
  d("organization", "Organisation", "التنظيم", "التنظيم"),
  d("rps", "RPS", "المخاطر النفسية والاجتماعية", "المخاطر النفسية والاجتماعية"),
  d("physical_env", "Ambiances physiques", "الظروف الفيزيائية", "الظروف الفيزيائية"),
  d("fatigue", "Fatigue", "الارهاق", "التعب"),
  d("prevention", "Prevention", "الوقاية", "الوقاية"),
  d("open_questions", "Questions ouvertes", "اسئلة مفتوحة", "اسئلة مفتوحة"),
];

export const QUESTIONNAIRE_SOURCES = [
  s("operator", "operateur", "العاملة", "العاملة"),
  s("observation", "observation", "الملاحظة", "الملاحظة"),
  s("video", "video", "الفيديو", "الفيديو"),
  s("operation_sheet", "fiche operation", "ورقة العملية", "fiche d'operation"),
  s("environment_measure", "mesure environnementale", "قياس بيئي", "قياس بيئي"),
  s("ergonomic_interpretation", "interpretation ergonomique", "تفسير ارغونومي", "تفسير ارغونومي"),
];

export const QUESTION_BANK = [
  q("symptoms", "operator", "Douleurs cervicales au cours des 7 derniers jours", "الام في الرقبة خلال الايام السبعة الاخيرة", "وجيعة في الرقبة خلال السبعة ايام اللي فاتوا"),
  q("symptoms", "operator", "Douleurs epaules au cours des 7 derniers jours", "الام في الكتفين خلال الايام السبعة الاخيرة", "وجيعة في الكتاف خلال السبعة ايام اللي فاتوا"),
  q("symptoms", "operator", "Douleurs poignets ou mains", "الام في المعصمين او اليدين", "وجيعة في المعاصم ولا اليدين"),
  q("symptoms", "operator", "Fourmillements, engourdissements ou perte de force dans la main", "تنميل او خدر او ضعف في اليد", "تنميل ولا خدر ولا نقص في القوة في اليد"),
  q("symptoms", "operator", "Douleurs lombaires au cours des 7 derniers jours", "الام اسفل الظهر خلال الايام السبعة الاخيرة", "وجيعة في اسفل الظهر خلال السبعة ايام اللي فاتوا"),
  q("symptoms", "operator", "Fatigue generale importante en fin de journee", "ارهاق عام واضح في نهاية اليوم", "تعب عام كبير في اخر النهار"),
  q("biomechanics", "observation", "Tronc souvent penche vers l'avant pendant le travail", "الجذع يميل كثيرا الى الامام اثناء العمل", "الجذع يميل لقدام برشة وقت الخدمة"),
  q("biomechanics", "observation", "Cou souvent flechi ou tourne pour controler la precision", "الرقبة تنحني او تلتف كثيرا للتحكم في الدقة", "الرقبة تنحني ولا تدور برشة باش تتحكم في الدقة"),
  q("biomechanics", "observation", "Epaules souvent elevees ou bras eloignes du corps", "الكتفان مرتفعان كثيرا او الذراعان بعيدتان عن الجسم", "الكتاف يطلعوا برشة ولا الذراعين يبعدوا على البدن"),
  q("biomechanics", "observation", "Poignets souvent plies, devies ou en torsion", "المعصمان منثنيان او منحرفان او ملتويان كثيرا", "المعاصم تتثنى ولا تنحرف ولا تتلوى برشة"),
  q("biomechanics", "observation", "Gestes repetitifs avec mains ou doigts", "حركات متكررة باليدين او الاصابع", "حركات متكررة باليدين ولا الصوابع"),
  q("biomechanics", "observation", "Manipulation frequente de tissus lourds ou volumineux", "مناولة متكررة لاقمشة ثقيلة او كبيرة الحجم", "مناولة متكررة لقماش ثقيل ولا كبير"),
  q("biomechanics", "observation", "Tirer, pousser ou reajuster de grandes pieces textiles", "سحب او دفع او اعادة ضبط قطع نسيجية كبيرة", "شد ولا دفع ولا تعديل قطع قماش كبار"),
  q("biomechanics", "observation", "Hauteur du plan de travail inadaptee a la taille", "ارتفاع سطح العمل غير مناسب للقامة", "علو سطح الخدمة موش مناسب للطول"),
  q("biomechanics", "observation", "Distance d'atteinte excessive pour tissus, outils ou accessoires", "مسافة الوصول الى الاقمشة او الادوات او اللوازم كبيرة جدا", "مسافة الوصول للقماش ولا للادوات ولا للوازم بعيدة برشة"),
  q("biomechanics", "observation", "Pauses insuffisantes pour recuperer physiquement", "الاستراحات غير كافية للتعافي البدني", "الاستراحات موش كافية باش البدن يرتاح"),
  q("prescribed_real", "operation_sheet", "Le travail reel correspond a la fiche d'operation prescrite", "العمل الفعلي يطابق ورقة العملية الموصوفة", "الخدمة الحقيقية توافق fiche d'operation المفروضة"),
  q("prescribed_real", "operation_sheet", "Les temps prescrits sont realistes par rapport au travail reel", "الازمنة الموصوفة واقعية مقارنة بالعمل الفعلي", "الاوقات المفروضة واقعية مقارنة بالخدمة الحقيقية"),
  q("prescribed_real", "observation", "Ajustements non prevus frequents", "تعديلات غير متوقعة ومتكررة", "تعديلات موش مبرمجة وتتعاود برشة"),
  q("prescribed_real", "observation", "Dimensions variables modifiant fortement la methode de travail", "تغير الابعاد يبدل طريقة العمل بشكل كبير", "تبدل الابعاد يبدل برشة طريقة الخدمة"),
  q("prescribed_real", "observation", "Poids ou rigidite du tissu modifiant la posture", "وزن القماش او صلابته يغير الوضعية", "وزن القماش ولا قساوتو يبدل الوضعية"),
  q("prescribed_real", "video", "Cadence reelle superieure a la cadence prescrite", "النسق الفعلي اعلى من النسق الموصوف", "النسق الحقيقي اعلى من النسق المفروض"),
  q("prescribed_real", "video", "Micro-pauses reelles inferieures aux pauses prevues", "الاستراحات القصيرة الفعلية اقل من الاستراحات المخططة", "الاستراحات الصغيرة الحقيقية اقل من اللي متخططلهم"),
  q("organization", "operator", "Volume de production compatible avec le temps disponible", "حجم الانتاج متوافق مع الوقت المتاح", "حجم الانتاج مناسب للوقت الموجود"),
  q("organization", "observation", "Cadence variable selon les commandes", "النسق يتغير حسب الطلبات", "النسق يتبدل حسب الكوموندات"),
  q("organization", "operator", "Autonomie suffisante pour organiser la tache", "هناك استقلالية كافية لتنظيم المهمة", "فما استقلالية كافية باش تنظم الخدمة"),
  q("organization", "operator", "Rotations de poste suffisantes", "تبديل المحطات كاف", "التناوب بين البوستات كافي"),
  q("organization", "observation", "Espace insuffisant pour manipuler les grandes pieces textiles", "المساحة غير كافية لمناولة القطع النسيجية الكبيرة", "المساحة موش كافية باش تتناول القطع الكبار"),
  q("rps", "operator", "Devoir travailler tres vite", "ضرورة العمل بسرعة كبيرة", "يلزم الخدمة تكون بسرعة برشة"),
  q("rps", "operator", "Travailler intensement pendant de longues periodes", "العمل بكثافة لفترات طويلة", "الخدمة بكثافة لمدة طويلة"),
  q("rps", "operator", "Temps suffisant pour terminer correctement le travail", "يوجد وقت كاف لانهاء العمل بشكل صحيح", "فما وقت كافي باش تكمل الخدمة بالباهي"),
  q("rps", "operator", "Demandes contradictoires", "طلبات متناقضة", "طلبات متناقضة"),
  q("rps", "operator", "Possibilite de decider comment organiser son travail", "امكانية تقرير كيفية تنظيم العمل", "امكانية تقرير كيفاش تنظم خدمتك"),
  q("rps", "operator", "Aide suffisante des collegues", "مساعدة الزملاء كافية", "مساعدة الزملاء كافية"),
  q("rps", "operator", "Soutien suffisant du responsable", "دعم المسؤول كاف", "دعم المسؤول كافي"),
  q("rps", "operator", "Fatigue ou stress poussant a adopter de mauvaises postures", "التعب او الضغط يدفعان الى تبني وضعيات سيئة", "التعب ولا الستراس يخليوك تاخذ وضعيات خايبة"),
  q("physical_env", "environment_measure", "Eclairage suffisant pour les taches de precision", "الاضاءة كافية لمهام الدقة", "الضو كافي لخدمة الدقة"),
  q("physical_env", "observation", "Zones d'ombre genantes sur le plan de travail", "مناطق ظل مزعجة على سطح العمل", "مناطق ظل تقلق على سطح الخدمة"),
  q("physical_env", "environment_measure", "Temperature inconfortable pendant le travail", "الحرارة غير مريحة اثناء العمل", "الحرارة موش مريحة وقت الخدمة"),
  q("physical_env", "operator", "Froid augmentant raideur mains ou poignets", "البرد يزيد من تيبس اليدين او المعصمين", "البرد يزيد يقسي اليدين ولا المعاصم"),
  q("physical_env", "operator", "Chaleur augmentant la fatigue en fin de poste", "الحر يزيد التعب في نهاية الحصة", "السخانة تزيد التعب في اخر الشيفت"),
  q("physical_env", "operator", "Poussiere textile ou fibres provoquant gene respiratoire", "غبار النسيج او الالياف يسبب انزعاجا تنفسيا", "غبرة القماش ولا الالياف تعمل قلق في التنفس"),
  q("fatigue", "observation", "Posture se degradant en fin de poste", "الوضعية تتدهور في نهاية الحصة", "الوضعية تضعف في اخر الشيفت"),
  q("fatigue", "operator", "Perte de precision en fin de poste", "فقدان الدقة في نهاية الحصة", "تنقص الدقة في اخر الشيفت"),
  q("fatigue", "observation", "Fatigue augmentant les gestes compensatoires", "التعب يزيد من الحركات التعويضية", "التعب يزيد في الحركات التعويضية"),
  q("fatigue", "operator", "Pauses permettant une recuperation musculaire reelle", "الاستراحات تسمح باسترجاع عضلي حقيقي", "الاستراحات تعطي راحة عضلية حقيقية"),
  q("fatigue", "operator", "Fatigue augmentant risque d'erreur ou de retouche", "التعب يزيد من خطر الخطا او اعادة العمل", "التعب يزيد خطر الغلطة ولا التعديل من جديد"),
  q("prevention", "ergonomic_interpretation", "Adaptation de la hauteur du poste reduirait les douleurs", "تعديل ارتفاع المحطة قد يخفف الالام", "تعديل علو البوست ينقص الوجيعة"),
  q("prevention", "ergonomic_interpretation", "Aide a la manipulation des grandes pieces serait utile", "المساعدة في مناولة القطع الكبيرة ستكون مفيدة", "المساعدة في مناولة القطع الكبار تكون مفيدة"),
  q("prevention", "ergonomic_interpretation", "Meilleure organisation des pauses serait utile", "تنظيم افضل للاستراحات سيكون مفيدا", "تنظيم خير للاستراحات يكون مفيد"),
  q("prevention", "ergonomic_interpretation", "Rotation de poste mieux concue reduirait la fatigue", "تدوير محطات افضل تصميما سيقلل التعب", "تناوب بوستات احسن ينقص التعب"),
  q("prevention", "ergonomic_interpretation", "Outils plus adaptes reduiraient contraintes poignets/mains", "ادوات اكثر ملاءمة ستقلل اجهاد المعصمين واليدين", "ادوات انسب تنقص الضغط على المعاصم واليدين"),
  q("open_questions", "operator", "Quelle tache semble la plus penible physiquement et pourquoi ?", "ما المهمة التي تبدو الاكثر اجهادا بدنيا؟ ولماذا؟", "شنوة اكثر خدمة متعبة بدنيا؟ وعلاش؟"),
  q("open_questions", "operator", "A quel moment de la journee ressentez-vous le plus de fatigue ?", "في اي وقت من اليوم تشعرين باكبر قدر من التعب؟", "في اي وقت من النهار تحسي باكثر تعب؟"),
  q("open_questions", "operator", "Quel geste ou posture semble le plus a risque ?", "ما الحركة او الوضعية التي تبدو الاكثر خطورة؟", "شنوة الحركة ولا الوضعية اللي تبدو اخطر؟"),
  q("open_questions", "operator", "Quelle difference voyez-vous entre fiche d'operation et travail reel ?", "ما الفرق الذي ترينه بين ورقة العملية والعمل الفعلي؟", "شنوة الفرق اللي تشوفيه بين fiche d'operation والخدمة الحقيقية؟"),
  q("open_questions", "operator", "Quelle amelioration simple pourrait reduire douleurs ou fatigue ?", "ما التحسين البسيط الذي قد يقلل الالام او التعب؟", "شنوة التحسين البسيط اللي ينقص الوجيعة ولا التعب؟"),
];

export const POWER_BI_TABLES = [
  { table: "Karasek · stress au travail", grain: { fr: "1 reponse questionnaire", ar: "اجابة استبيان واحدة", tn: "اجابة استبيان وحدة" }, keys: "response_id, operator_id, station_id, site_id, datetime_id", description: { fr: "Reponses scorees, commentaires, source de donnee et dimension ergonomique.", ar: "اجابات مسجلة بالدرجات مع التعليقات ومصدر البيانات والمحور الارغونومي.", tn: "اجابات فيها سكور وملاحظات ومصدر الداتا والمحور الارغونومي." } },
  { table: "Siegrist · effort / récompense", grain: { fr: "1 analyse video / observation", ar: "تحليل فيديو او ملاحظة واحدة", tn: "تحليل فيديو ولا ملاحظة وحدة" }, keys: "analysis_id, operator_id, station_id, site_id, datetime_id", description: { fr: "Table centrale pour scores TMS, syntheses derivees et indicateurs globaux.", ar: "الجدول المركزي لدرجات TMS والخلاصات المشتقة والمؤشرات العامة.", tn: "الفاكت المركزي لسكورات TMS والخلاصات المشتقة والمؤشرات العامة." } },
  { table: "Analyse prescrit / réel", grain: { fr: "1 sous-tache mesuree", ar: "مهمة فرعية مقاسة واحدة", tn: "تاسك فرعية مقاسة وحدة" }, keys: "task_id, analysis_id, operator_id, station_id", description: { fr: "Comparaison temps prescrit, temps reel, performance, ecart et causes probables.", ar: "مقارنة الزمن الموصوف والزمن الفعلي والاداء والفارق والاسباب المحتملة.", tn: "مقارنة بين الوقت المفروض والوقت الحقيقي والاداء والفارق والاسباب المحتملة." } },
  { table: "Maslach · burnout / fatigue", grain: { fr: "1 bucket temporel", ar: "وحدة زمنية واحدة", tn: "وحدة وقت وحدة" }, keys: "timeline_bucket_id, analysis_id, operator_id", description: { fr: "Derive de fatigue, micro-pauses, segments degrades et vigilance par phase.", ar: "انجراف التعب والاستراحات القصيرة والاجزاء المتدهورة والانتباه حسب المرحلة.", tn: "انجراف التعب والميكرو-باوزات والاجزاء اللي تضعفت والانتباه حسب الفازة." } },
  { table: "Questionnaire Nordique · symptômes TMS", grain: { fr: "1 operateur / operatrice", ar: "عاملة واحدة", tn: "عاملة وحدة" }, keys: "operator_id", description: { fr: "Profil operateur, anciennete, polyvalence et segmentation BI.", ar: "ملف العاملة والاقدمية والتعدد الوظيفي والتقسيم التحليلي.", tn: "بروفايل العاملة والاقدمية والبوليفالونس والتقسيم التحليلي." } },
  { table: "RULA / REBA · charge posturale", grain: { fr: "1 station / poste", ar: "محطة او منصب واحد", tn: "محطة ولا بوست واحد" }, keys: "station_id", description: { fr: "Referentiel stations, ateliers, familles de postes et contraintes dominantes.", ar: "مرجع المحطات والورشات وعائلات المناصب والقيود الغالبة.", tn: "مرجع المحطات والورشات وعائلات البوستات والقيود الغالبة." } },
  { table: "Ambiances physiques · environnement", grain: { fr: "1 site / atelier", ar: "موقع او ورشة واحدة", tn: "سيت ولا ورشة وحدة" }, keys: "site_id", description: { fr: "Structure multi-sites, multi-ateliers et lecture direction / HSE / management.", ar: "بنية متعددة المواقع والورشات مع قراءة للادارة وHSE والتسيير.", tn: "هيكلة متعددة السايتات والورشات مع قراءة للادارة وHSE والتسيير." } },
];

const DIMENSION_BY_KEY = Object.fromEntries(QUESTIONNAIRE_DIMENSIONS.map((item) => [item.key, item]));
const SOURCE_BY_KEY = Object.fromEntries(QUESTIONNAIRE_SOURCES.map((item) => [item.key, item]));

export function normalizeText(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function coerceLocalizedText(value) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const fr = String(value.fr ?? value.ar ?? value.tn ?? "");
    const ar = String(value.ar ?? value.fr ?? value.tn ?? "");
    const tn = String(value.tn ?? value.ar ?? value.fr ?? "");
    return { fr, ar, tn };
  }
  const text = String(value ?? "");
  return { fr: text, ar: text, tn: text };
}

export function localizeText(value, lang) {
  const localized = coerceLocalizedText(value);
  return localized[lang] ?? localized.fr ?? "";
}

export function dimensionLabel(key, lang) {
  return localizeText(DIMENSION_BY_KEY[key]?.label ?? key, lang);
}

export function sourceLabel(key, lang) {
  return localizeText(SOURCE_BY_KEY[key]?.label ?? key, lang);
}

export function buildRows() {
  return QUESTION_BANK.map((entry, index) => ({
    id: `q${index + 1}`,
    dimension: entry.dimension,
    source: entry.source,
    item: coerceLocalizedText(entry.item),
    score: 0,
    comment: { fr: "", ar: "", tn: "" },
  }));
}

function buildAliasMap(definitions) {
  const pairs = [];
  definitions.forEach((definition) => {
    pairs.push([normalizeText(definition.key), definition.key]);
    pairs.push([normalizeText(definition.key.replace(/_/g, " ")), definition.key]);
    SUPPORTED_LANGS.forEach((lang) => {
      pairs.push([normalizeText(localizeText(definition.label, lang)), definition.key]);
    });
  });
  return new Map(pairs);
}

const DIMENSION_ALIAS_MAP = buildAliasMap(QUESTIONNAIRE_DIMENSIONS);
const SOURCE_ALIAS_MAP = buildAliasMap(QUESTIONNAIRE_SOURCES);

export function normalizeDimensionKey(value) {
  return DIMENSION_ALIAS_MAP.get(normalizeText(value)) || QUESTIONNAIRE_DIMENSIONS[0].key;
}

export function normalizeSourceKey(value) {
  return SOURCE_ALIAS_MAP.get(normalizeText(value)) || QUESTIONNAIRE_SOURCES[0].key;
}

/* =========================
   ADVANCED SCIENTIFIC BANK
========================= */

export const ADVANCED_DIMENSIONS = [
  "TMS",
  "BIOMECHANIQUE",
  "RPS",
  "BURNOUT",
  "MOTIVATION",
  "SATISFACTION",
  "PERCEPTION_RISQUE",
  "PERCEPTION_DANGER",
  "SECURITE",
  "ENVIRONNEMENT",
  "PRESCRIT_REEL"
];

export const ADVANCED_QUESTIONS = [
  q("TMS","operator","Douleur cervicale","Neck pain","ألم الرقبة"),
  q("TMS","operator","Douleur épaules","Shoulder pain","ألم الكتفين"),
  q("TMS","operator","Douleur poignets","Wrist pain","ألم المعصم"),

  q("BIOMECHANIQUE","observation","Posture penchée","Forward bending","انحناء الجسم"),
  q("BIOMECHANIQUE","observation","Rotation du cou","Neck rotation","دوران الرقبة"),
  q("BIOMECHANIQUE","observation","Effort bras élevé","Raised arms","رفع الذراع"),

  q("RPS","operator","Pression de temps","Time pressure","ضغط الوقت"),
  q("RPS","operator","Charge mentale","Mental load","الضغط الذهني"),

  q("BURNOUT","operator","Fatigue extrême","Extreme fatigue","إرهاق شديد"),
  q("BURNOUT","operator","Perte motivation","Loss motivation","فقدان الدافع"),

  q("MOTIVATION","operator","Travail a du sens","Work meaningful","العمل له معنى"),
  q("SATISFACTION","operator","Satisfaction outils","Tools satisfaction","الرضا عن الأدوات"),

  q("PERCEPTION_RISQUE","operator","Reconnaît gestes dangereux","Recognize risk","إدراك الخطر"),
  q("PERCEPTION_DANGER","operator","Danger machine","Machine danger","خطر الآلة"),

  q("SECURITE","management","Culture sécurité","Safety culture","ثقافة السلامة"),

  q("ENVIRONNEMENT","measurement","Température élevée","High temperature","حرارة مرتفعة"),
  q("ENVIRONNEMENT","measurement","Eclairage faible","Low lighting","إضاءة ضعيفة"),

  q("PRESCRIT_REEL","observation","Ecart tâche réelle","Real vs prescribed gap","فرق بين العمل الفعلي والمطلوب")
];


