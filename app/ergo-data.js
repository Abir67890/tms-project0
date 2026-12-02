export const STORAGE_KEY = "ergoai-tms-dashboard-state-v2";
export const VIEW_TABS = ["Vue globale", "Couture", "Découpe", "Repassage"];
export const VIEW_ROLE_FILTERS = [null, "couture", "decoupe", "repassage"];
export const DEFAULT_Q_ANSWERS = { 0: 1, 1: 1, 2: 1, 3: 1, 4: 2 };
export const RISK_LABELS = { rh: "HAUT", rm: "MOYEN", rl: "BAS" };
export const SECTION_IDS = [
  "overview",
  "questionnaires",
  "video-analysis",
  "evaluation",
  "reports",
  "longitudinal",
  "overview",
  "compliance",
  "operators"
];

export const OPERATORS = [
  {
    id: "SD",
    name: "Sophie Dubois",
    role: "Couture — P12",
    risk: "rh",
    label: "HAUT",
    bg: "linear-gradient(135deg,#1e5fa8,#2979d4)",
    age: 34,
    seniority: 8,
    notes: ""
  },
  {
    id: "FB",
    name: "Fatima Ben Ali",
    role: "Decoupe — P07",
    risk: "rm",
    label: "MOYEN",
    bg: "linear-gradient(135deg,#0d8c7a,#1ab89e)",
    age: 29,
    seniority: 5,
    notes: ""
  },
  {
    id: "NK",
    name: "Nadia Karoui",
    role: "Repassage — P03",
    risk: "rm",
    label: "MOYEN",
    bg: "linear-gradient(135deg,#d97706,#f59e0b)",
    age: 31,
    seniority: 6,
    notes: ""
  },
  {
    id: "LK",
    name: "Leila Khouja",
    role: "Finition — P09",
    risk: "rl",
    label: "BAS",
    bg: "linear-gradient(135deg,#1e7e4e,#27ae60)",
    age: 37,
    seniority: 10,
    notes: ""
  },
  {
    id: "MG",
    name: "Mona Guesmi",
    role: "Couture — P15",
    risk: "rh",
    label: "HAUT",
    bg: "linear-gradient(135deg,#4b5563,#111827)",
    age: 26,
    seniority: 3,
    notes: ""
  }
];

export const NAV_ITEMS = [
  "Dashboard Principal",
  "Questionnaires",
  "Analyse vidéo IA",
  "Bibliothèques Ergo",
  "Rapports Hub",
  "Suivi Longitudinal",
  "AI Agent Center",
  "Integrations",
  "Administration"
];

export const MICRO_QUESTIONS = [
  {
    q: "Douleurs au niveau du poignet en fin de poste ",
    opts: ["Aucune", "Légère", "Modérée", "Intense"]
  },
  {
    q: "Fatigue et tension aux epaules durant le travail ",
    opts: ["Faible", "Modérée", "Élevée", "Très élevée"]
  },
  {
    q: "Peur de l'erreur ou vigilance constante ",
    opts: ["Non", "Parfois", "Souvent", "Toujours"],
    border: "var(--red)"
  },
  {
    q: "Fatigue générale ressentie en fin de journée ",
    opts: ["Légère", "Modérée", "Importante"]
  },
  {
    q: "Pression temporelle liée aux délais de production ",
    opts: ["Rare", "Occasionnelle", "Fréquente", "Permanente"],
    border: "var(--amber)"
  }
];

export const STEPS = [
  ["1. Saisie tissu", "4.2s", "5.1s", "+0.9s", "over"],
  ["2. Positionnement", "6.0s", "7.4s", "+1.4s", "over"],
  ["3. Couture principale", "18.0s", "20.2s", "+2.2s", "over"],
  ["4. Vérification qualité", "4.0s", "6.8s", "+2.8s", "over"],
  ["5. Repositionnement", "3.0s", "4.1s", "+1.1s", "over"],
  ["6. Correction defaut", "2.5s", "2.4s", "-0.1s", "ok"],
  ["7. Fixation fil", "2.8s", "3.2s", "+0.4s", "over"],
  ["8. Depot piece", "1.5s", "1.8s", "+0.3s", "over"]
];

export const ROADMAP_ITEMS = [
  {
    cls: "rm-q",
    phase: "Quick Win — Semaine 1",
    title: "Gants ergonomiques de support poignet",
    detail: "Réduction extension poignet de 12 deg. Coût : 2 000 TND. Impact : -1.5 pts RULA.",
    pct: 100,
    color: "var(--green)",
    avLbl: "Avant",
    avVal: "4.0/7",
    apLbl: "Après",
    apVal: "2.5/7"
  },
  {
    cls: "rm-s",
    phase: "Court Terme — Mois 1",
    title: "Ajustement hauteur plan de travail",
    detail: "Rehausser table de 8 cm. Coût : 4 000 TND. Impact : -1.2 pts REBA lombaire.",
    pct: 75,
    color: "var(--accent)",
    avLbl: "Avant REBA",
    avVal: "7.8/10",
    apLbl: "Après REBA",
    apVal: "4.2/10"
  },
  {
    cls: "rm-m",
    phase: "Moyen Terme — T2 2026",
    title: "Rotation poste Couture / Découpe",
    detail: "Rotation toutes les 2h. Coût : 5 500 TND. Impact : -0.8 OCRA, -15% TMS.",
    pct: 50,
    color: "var(--amber)",
    avLbl: "OCRA Avant",
    avVal: "3.5",
    apLbl: "OCRA Après",
    apVal: "2.7"
  },
  {
    cls: "rm-l",
    phase: "Long Terme — H2 2026",
    title: "Table semi-auto + sieges ergonomiques",
    detail: "Automatisation partielle. Coût : 18 000 TND. Impact : -40% risque TMS global.",
    pct: 25,
    color: "var(--teal)",
    avLbl: "Risque Avant",
    avVal: "15.2 cumul",
    apLbl: "Risque Après",
    apVal: "9.1 cumul"
  }
];

export const COST_ROWS = [
  { label: "Arrets de travail", pct: 52, grad: "linear-gradient(90deg,#c0392b,#e74c3c)", val: "18 k TND" },
  { label: "Non-qualité", pct: 34, grad: "linear-gradient(90deg,#e67e22,#f39c12)", val: "12 k TND" },
  { label: "Turnover / remplacement", pct: 22, grad: "linear-gradient(90deg,#d97706,#f59e0b)", val: "7 k TND" },
  { label: "Reprises qualité", pct: 18, grad: "linear-gradient(90deg,#7d6608,#a58a0a)", val: "5 k TND" }
];

export const JOINTS = [
  { name: "Lombaire", pct: 88, color: "#b71c1c", val: "8.8" },
  { name: "Cervical", pct: 72, color: "#e53935", val: "7.2" },
  { name: "Epaule G.", pct: 65, color: "#fb8c00", val: "6.5" },
  { name: "Poignet D.", pct: 58, color: "#fb8c00", val: "5.8" },
  { name: "Genou G.", pct: 34, color: "var(--green)", val: "3.4" },
  { name: "Cheville", pct: 22, color: "var(--green)", val: "2.2" }
];

export const PROG_ITEMS = [
  { name: "Reglage postes hauteur", pct: 75, color: "var(--blue)" },
  { name: "Formation gestes sécurisés", pct: 40, color: "var(--amber)" },
  { name: "Outils ergonomiques", pct: 90, color: "var(--green)" },
  { name: "Rotation des tâches", pct: 25, color: "var(--red-lt)" }
];

export const GAUGES = [
  { id: "gauge1", pct: 92, color: "#1e7e4e", label: "ISO 11228", status: "Conforme", statusColor: "var(--green)" },
  { id: "gauge2", pct: 78, color: "#d97706", label: "EN 1005-3", status: "Surveiller", statusColor: "var(--amber)" },
  { id: "gauge3", pct: 85, color: "#1e5fa8", label: "OHSAS", status: "En cours", statusColor: "var(--blue)" }
];

export const QUESTIONNAIRE_DEFS = {
  nasa_tlx: {
    title: "NASA-TLX — Charge mentale perçue",
    scaleMin: 0,
    scaleMax: 100,
    dimensions: [
      "Exigence mentale",
      "Exigence physique",
      "Exigence temporelle",
      "Performance perçue",
      "Effort",
      "Frustration"
    ]
  },
  stress: {
    title: "Stress perçu au poste",
    scaleMin: 1,
    scaleMax: 5,
    dimensions: [
      "Pression temporelle",
      "Vigilance constante",
      "Incertitude / variabilité",
      "Tension psychologique",
      "Peur de l'erreur"
    ]
  },
  satisfaction_engagement: {
    title: "Satisfaction et engagement",
    scaleMin: 1,
    scaleMax: 5,
    dimensions: [
      "Satisfaction globale",
      "Fierté du travail",
      "Sentiment d'utilité",
      "Soutien hiérarchique",
      "Envie de rester",
      "Implication au travail"
    ]
  },
  motivation: {
    title: "Motivation",
    scaleMin: 1,
    scaleMax: 5,
    dimensions: [
      "Motivation intrinsèque",
      "Reconnaissance",
      "Autonomie",
      "Apprentissage",
      "Sens du travail"
    ]
  },
  burnout: {
    title: "Burnout — dépistage terrain",
    scaleMin: 0,
    scaleMax: 6,
    dimensions: [
      "Épuisement",
      "Détachement / cynisme",
      "Baisse d'efficacité perçue"
    ]
  },
  cognitive_load: {
    title: "Charge cognitive",
    scaleMin: 1,
    scaleMax: 5,
    dimensions: [
      "Mémoire de travail",
      "Attention soutenue",
      "Détection d'erreur",
      "Multitâche",
      "Interruptions",
      "Replanification"
    ]
  },
  reward: {
    title: "Récompenses et reconnaissance",
    scaleMin: 1,
    scaleMax: 5,
    dimensions: [
      "Reconnaissance du travail",
      "Équité perçue",
      "Feedback hiérarchique",
      "Valorisation des compétences",
      "Perspectives d'évolution"
    ]
  },
  prescribed_vs_real: {
    title: "Prescrit vs réel",
    scaleMin: 1,
    scaleMax: 5,
    dimensions: [
      "Écart de cadence",
      "Écart de posture",
      "Écart de séquence opératoire",
      "Micro-pauses réelles",
      "Compensations gestuelles",
      "Variabilité matière"
    ]
  }
};

export const QUESTIONNAIRE_SCALES = {
  likert_1_5: {
    values: [1, 2, 3, 4, 5],
    labels: {
      fr: ["Pas du tout", "Peu", "Moyennement", "Beaucoup", "Énormément"],
      ar: ["أبدًا", "قليلًا", "بشكل متوسط", "كثيرًا", "كثيرًا جدًا"],
      tn: ["جملة", "شوية", "متوسط", "برشة", "برشة برشة"]
    }
  },
  frequency_0_6: {
    values: [0, 1, 2, 3, 4, 5, 6],
    labels: {
      fr: [
        "Jamais",
        "Quelques fois par an",
        "Une fois par mois",
        "Quelques fois par mois",
        "Une fois par semaine",
        "Quelques fois par semaine",
        "Tous les jours"
      ],
      ar: [
        "أبدًا",
        "بضع مرات ي السنة",
        "مرة ي الشهر",
        "بضع مرات ي الشهر",
        "مرة ي الأسبوع",
        "بضع مرات ي الأسبوع",
        "كل يوم"
      ],
      tn: [
        "جملة",
        "مرات ي العام",
        "مرة ي الشهر",
        "مرات ي الشهر",
        "مرة ي السيمانة",
        "مرات ي السيمانة",
        "كل نهار"
      ]
    }
  },
  nasa_0_100: {
    values: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
    labels: {
      fr: [
        "Très faible",
        "Faible",
        "Plutôt faible",
        "Modérée",
        "Assez modérée",
        "Moyenne",
        "Assez élevée",
        "Élevée",
        "Très élevée",
        "Extrêmement élevée",
        "Maximale"
      ],
      ar: [
        "منخفضة جدًا",
        "منخفضة",
        "منخفضة نوعًا ما",
        "متوسطة",
        "متوسطة إلى حد ما",
        "متوسطة",
        "مرتفعة نوعًا ما",
        "مرتفعة",
        "مرتفعة جدًا",
        "مرتفعة للغاية",
        "قصوى"
      ],
      tn: [
        "ضعيفة برشة",
        "ضعيفة",
        "ضعيفة شوية",
        "متوسطة",
        "متوسطة شوية",
        "متوسطة",
        "مرتفعة شوية",
        "مرتفعة",
        "مرتفعة برشة",
        "مرتفعة برشة برشة",
        "قصوى"
      ]
    }
  }
};

export const QUESTIONNAIRE_I18N = {
  nasa_tlx: {
    key: "nasa_tlx",
    scale: "nasa_0_100",
    title: {
      fr: "NASA-TLX - Charge mentale perçue",
      ar: "NASA-TLX - العبء الذهني المدرك",
      tn: "NASA-TLX - الحمولة الذهنية كيما حسّيتي بيها"
    },
    questions: [
      {
        id: "mental_demand",
        fr: "Quel a été le niveau d'exigence mentale de votre tâche ?",
        ar: "ما مستوى المتطلبات الذهنية في هذه المهمة؟",
        tn: "قدّاش كانت الخدمة هاذي طالبة منك مجهود ذهني؟"
      },
      {
        id: "physical_demand",
        fr: "Quel a été le niveau d'exigence physique de votre tâche ?",
        ar: "ما مستوى المتطلبات البدنية في هذه المهمة؟",
        tn: "قدّاش كانت الخدمة هاذي طالبة منك مجهود بدني؟"
      },
      {
        id: "temporal_demand",
        fr: "À quel point vous êtes-vous sentie pressée par le temps ",
        ar: "إلى أي مدى شعرتِ بضغط الوقت أثناء العمل؟",
        tn: "قدّاش حسّيتي روحك مستعجلة بالوقت وإنت تخدمي؟"
      },
      {
        id: "performance",
        fr: "À quel point pensez-vous avoir bien réussi la tâche ?",
        ar: "إلى أي مدى تعتقدين أنك أنجزتِ المهمة بشكل جيد؟",
        tn: "قدّاش تحسّي إليك نجحتي في الخدمة بالباهي؟"
      },
      {
        id: "effort",
        fr: "Quel niveau d'effort avez-vous fourni pour accomplir cette tâche ?",
        ar: "ما مقدار الجهد الذي بذلتِه لإنجاز هذه المهمة؟",
        tn: "قدّاش من مجهود عملتي باش تكمّل الخدمة هاذي؟"
      },
      {
        id: "frustration",
        fr: "À quel point vous êtes-vous sentie frustrée, stressée ou irritée pendant la tâche ?",
        ar: "إلى أي مدى شعرتِ بالإحباط أو التوتر أو الانزعاج أثناء المهمة؟",
        tn: "قدّاش حسّيتي روحك مقلقة ولا مضغوطة ولا متغششة وقت الخدمة؟"
      }
    ]
  },
  stress: {
    key: "stress",
    scale: "likert_1_5",
    title: {
      fr: "Stress perçu au poste",
      ar: "الضغط المدرك ي المنصب",
      tn: "الستراس اللي تحسّيتي بيه ي البوست"
    },
    questions: [
      {
        id: "time_pressure",
        fr: "Je travaille sous une forte pression temporelle.",
        ar: "أعمل تحت ضغط زمني كبير.",
        tn: "نخدم تحت ضغط وقت كبير."
      },
      {
        id: "constant_vigilance",
        fr: "Je dois rester constamment vigilante pour éviter les erreurs.",
        ar: "يجب أن أبقى يقظة باستمرار لتادي الأخطاء.",
        tn: "يلزمني نبقى ديما مركّزة باش ما نغلطش."
      },
      {
        id: "unexpected_events",
        fr: "Les imprévus perturbent souvent mon travail.",
        ar: "الأمور غير المتوقعة تربك عملي .",
        tn: "الحاجات اللي تجي جأة تقلّق الخدمة ."
      },
      {
        id: "psychological_tension",
        fr: "Je ressens une tension psychologique au poste.",
        ar: "أشعر بتوتر نسي ي المنصب.",
        tn: "نحسّ بتوتر نسي ي البلاصة اللي نخدم يها."
      },
      {
        id: "fear_of_error",
        fr: "J'ai peur de commettre une erreur qui aurait des conséquences.",
        ar: "أخا من ارتكاب خطأ قد تكون له عواقب.",
        tn: "نخا نغلط غلطة تنجّم تكون عندها عواقب."
      }
    ]
  },
  satisfaction_engagement: {
    key: "satisfaction_engagement",
    scale: "likert_1_5",
    title: {
      fr: "Satisfaction et engagement",
      ar: "الرضا والالتزام",
      tn: "الرضا والانخراط"
    },
    questions: [
      {
        id: "job_satisfaction",
        fr: "Je suis globalement satisfaite de mon travail.",
        ar: "أنا راضية بشكل عام عن عملي.",
        tn: "أنا راضية بصة عامة على خدمتي."
      },
      {
        id: "pride",
        fr: "Je suis fière du travail que j'accomplis.",
        ar: "أشعر بالخر تجاه العمل الذي أقوم به.",
        tn: "نحس بالخر على الخدمة اللي نعمل يها."
      },
      {
        id: "meaning",
        fr: "Mon travail a du sens pour moi.",
        ar: "عملي له معنى بالنسبة لي.",
        tn: "الخدمة هاذي عندها معنى بالنسبة ليا."
      },
      {
        id: "support",
        fr: "Je me sens soutenue par ma hiérarchie.",
        ar: "أشعر أن الإدارة تدعمني.",
        tn: "نحس اللي المسؤولين يساندوني."
      },
      {
        id: "stay_intention",
        fr: "J'ai envie de continuer dans ce poste.",
        ar: "أرغب ي الاستمرار ي هذا المنصب.",
        tn: "عندي رغبة نكمل ي نس البوست."
      },
      {
        id: "engagement",
        fr: "Je m'investis vraiment dans mon travail.",
        ar: "أبذل نسي علاً ي عملي.",
        tn: "نستثمر روحي بجدّ ي خدمتي."
      }
    ]
  },
  motivation: {
    key: "motivation",
    scale: "likert_1_5",
    title: {
      fr: "Motivation au travail",
      ar: "الداعية ي العمل",
      tn: "الموتياسيون ي الخدمة"
    },
    questions: [
      {
        id: "do_well",
        fr: "J'ai envie de bien faire mon travail.",
        ar: "لدي رغبة ي أداء عملي بشكل جيد.",
        tn: "عندي رغبة نخدم خدمتي بالباهي."
      },
      {
        id: "inner_motivation",
        fr: "Je me sens motivée de l'intérieur, pas seulement par obligation.",
        ar: "أشعر بالداعية من الداخل، وليس قط بداع الواجب.",
        tn: "نحس روحي متحّزة من داخل موش كان على خاطر لازم."
      },
      {
        id: "autonomy",
        fr: "Je dispose d'une certaine autonomie dans mon travail.",
        ar: "أمتلك قدرًا من الاستقلالية ي عملي.",
        tn: "عندي  استقلالية ي الخدمة."
      },
      {
        id: "learning",
        fr: "Mon travail me permet d'apprendre et de progresser.",
        ar: "عملي يسمح لي بالتعلّم والتقدّم.",
        tn: "خدمتي تخلّيني نتعلّم ونتقدّم."
      },
      {
        id: "recognition",
        fr: "Je me sens reconnue pour les efforts que je fournis.",
        ar: "أشعر أن الجهود التي أبذلها معتر بها.",
        tn: "نحس اللي المجهود اللي نعمل يه معتر بيه."
      }
    ]
  },
  burnout: {
    key: "burnout",
    scale: "frequency_0_6",
    title: {
      fr: "Burnout - dépistage terrain",
      ar: "الاحتراق النسي - حص ميداني",
      tn: "البيرن آوت - تقصّي ميداني"
    },
    questions: [
      {
        id: "emotional_exhaustion",
        fr: "Je me sens émotionnellement épuisée par mon travail.",
        ar: "أشعر بإرهاق نسي وعاطي بسبب عملي.",
        tn: "نحس روحي منهكة نسيًا وعاطيًا من الخدمة."
      },
      {
        id: "drained_end_of_day",
        fr: "Je me sens vide à la fin de la journe de travail.",
        ar: "أشعر أنني مستنزة ي نهاية يوم العمل.",
        tn: "ي آخر النهار نحس روحي ارغة وما عادش عندي طاقة."
      },
      {
        id: "distance_from_work",
        fr: "Je prends de la distance avec mon travail ou avec les autres.",
        ar: "أصبحت آخذ مساة من عملي أو من الآخرين.",
        tn: "ولّيت ناخذ مساة من الخدمة ولا من الناس."
      },
      {
        id: "less_effective",
        fr: "J'ai l'impression d'être moins efficace qu'avant.",
        ar: "أشعر أنني أقل كاءة من السابق.",
        tn: "نحس اللي ولّيت أقل عالية من قبل."
      }
    ]
  },
  cognitive_load: {
    key: "cognitive_load",
    scale: "likert_1_5",
    title: {
      fr: "Charge cognitive",
      ar: "العبء المعري",
      tn: "الحمولة المعرية"
    },
    questions: [
      {
        id: "memory_load",
        fr: "Mon travail demande de mémoriser beaucoup d'informations en même temps.",
        ar: "عملي يتطلب تذكّر الكثير من المعلومات في الوقت نفسه.",
        tn: "خدمتي تطلّب مني نخمّم ونتفكّر برشة حاجات في نفس الوقت."
      },
      {
        id: "sustained_attention",
        fr: "Je dois rester concentrée longtemps sans relâchement.",
        ar: "يجب أن أبقى مركزة لفترة طويلة دون انقطاع.",
        tn: "يلزمني نبقى مركّزة برشة وقت من غير ما نرخي."
      },
      {
        id: "error_detection",
        fr: "Je dois détecter rapidement les erreurs ou anomalies.",
        ar: "يجب أن أكتشف بسرعة الأخطاء أو الحالات غير العادية.",
        tn: "يلزمني نفيّق بالغلطات ولا بالحاجات الغالطة بسرعة."
      },
      {
        id: "multitasking",
        fr: "Je dois gérer plusieurs choses à la fois.",
        ar: "يجب أن أتعامل مع عدة أمور في الوقت نفسه.",
        tn: "يلزمني نسيّر برشة حاجات في نفس الوقت."
      },
      {
        id: "interruptions",
        fr: "Les interruptions compliquent fortement mon travail.",
        ar: "الانقطاعات تجعل عملي أكثر صعوبة بشكل واضح.",
        tn: "القطوعات والتشويش يعقّدولي الخدمة برشة."
      },
      {
        id: "replanning",
        fr: "Je dois souvent réorganiser ma façon de travailler pendant l'activité.",
        ar: "أضطر كثيرًا إلى إعادة تنظيم طريقة عملي أثناء النشاط.",
        tn: "برشة مرات نلقى روحي لازم نبدّل طريقة خدمتي وأنا مازلت نخدم."
      }
    ]
  },
  reward: {
    key: "reward",
    scale: "likert_1_5",
    title: {
      fr: "Récompenses et reconnaissance",
      ar: "المكافآت والتقدير",
      tn: "المكافآت والاعتراف"
    },
    questions: [
      {
        id: "recognition_of_work",
        fr: "Mon travail est reconnu à sa juste valeur.",
        ar: "عملي يقدَّر كما يجب.",
        tn: "خدمتي متقدّرة كي يلزم."
      },
      {
        id: "fairness",
        fr: "Je trouve les décisions et traitements globalement équitables.",
        ar: "أرى أن القرارات والمعاملة عادلة بشكل عام.",
        tn: "نشوف اللي القرارات والمعاملة فيها عدل بصفة عامة."
      },
      {
        id: "feedback",
        fr: "Je reçois des retours utiles sur mon travail.",
        ar: "أتلقى ملاحظات مفيدة حول عملي.",
        tn: "تجيني ملاحظات تنفعني على خدمتي."
      },
      {
        id: "skills_valued",
        fr: "Mes compétences sont valorisées.",
        ar: "مهاراتي محل تقدير.",
        tn: "الكفاءات متاعي متقدّرة."
      },
      {
        id: "development_opportunities",
        fr: "J'ai des perspectives d'évolution ou de développement.",
        ar: "لدي فرص للتطور أو للتقدّم.",
        tn: "عندي فرص باش نتطوّر ولا نتقدّم."
      }
    ]
  },
  prescribed_vs_real: {
    key: "prescribed_vs_real",
    scale: "likert_1_5",
    title: {
      fr: "Travail prescrit vs travail réel",
      ar: "العمل الموصوف مقابل العمل الفعلي",
      tn: "المفروض مقابل الحقيقي"
    },
    questions: [
      {
        id: "rhythm_gap",
        fr: "Le rythme réel de travail est différent du rythme prévu.",
        ar: "إيقاع العمل الفعلي يختلف عن الإيقاع المخطط له.",
        tn: "نسق الخدمة الحقيقي يختلف على اللي كان متخطّط."
      },
      {
        id: "posture_gap",
        fr: "La posture réellement adoptée est différente de la posture prescrite.",
        ar: "الوضعية الفعلية للجسم تختلف عن الوضعية المحددة مسبقًا.",
        tn: "الوضعية اللي نخدم بيها تختلف على الوضعية المفروضة."
      },
      {
        id: "sequence_gap",
        fr: "La séquence réelle de travail diffère de la procédure prévue.",
        ar: "التسلسل الفعلي للعمل يختلف عن الإجراء المقرر.",
        tn: "ترتيب الخدمة الحقيقي يختلف على الطريقة اللي مفروض نتبعها."
      },
      {
        id: "microbreak_gap",
        fr: "Je prends moins de micro-pauses que ce qui serait nécessaire.",
        ar: "آخذ استراحات قصيرة أقل مما هو ضروري.",
        tn: "ما ناخذش استراحات صغار بالقدر اللي يلزم."
      },
      {
        id: "compensations",
        fr: "Je fais souvent des ajustements ou compensations pour réussir la tâche.",
        ar: "أقوم كثيرًا بتعديلات أو تعويضات حتى أنجح في إنجاز المهمة.",
        tn: "برشة مرات نلقى روحي نعمل تعديلات ولا تعويضات باش نكمّل الخدمة."
      },
      {
        id: "material_variability",
        fr: "La variabilité de la matière ou du produit modifie fortement ma façon de travailler.",
        ar: "تغيّر المادة أو المنتج يؤثر كثيرًا في طريقة عملي.",
        tn: "تبدّل المادة ولا المنتوج يبدّل برشة طريقة خدمتي."
      }
    ]
  }
};

export const INITIAL_DYNAMIC_OPERATORS = [
  {
    id: "OP001",
    name: "Hanen Harrabi",
    role: "Couture — P12",
    age: 34,
    seniority: 8,
    shift: "Matin",
    team: "Equipe A",
    status: "Active",
    training: "A jour",
    skill_level: "Confirmee",
    preferred_lang: "fr",
    restrictions: "Poignet droit sensible",
    notes: "Vigilance élevée en contrôle qualité.",
    risk: "rh",
    label: "HAUT",
    bg: "linear-gradient(135deg,#1e5fa8,#2979d4)"
  },
  {
    id: "OP002",
    name: "Jouida Abir",
    role: "Decoupe — P07",
    age: 29,
    seniority: 5,
    shift: "Matin",
    team: "Equipe B",
    status: "Active",
    training: "A jour",
    skill_level: "Intermediaire",
    preferred_lang: "tn",
    restrictions: "Aucune restriction signalée",
    notes: "Bonne maîtrise du poste, fatigue fin de shift.",
    risk: "rm",
    label: "MOYEN",
    bg: "linear-gradient(135deg,#0d8c7a,#1ab89e)"
  },
  {
    id: "OP003",
    name: "Nadia Karoui",
    role: "Repassage — P03",
    age: 31,
    seniority: 6,
    shift: "Après-midi",
    team: "Equipe C",
    status: "Active",
    training: "A renouveler",
    skill_level: "Confirmee",
    preferred_lang: "fr",
    restrictions: "Sensibilité cervicale",
    notes: "Besoin de micro-pauses mieux distribuées.",
    risk: "rm",
    label: "MOYEN",
    bg: "linear-gradient(135deg,#d97706,#f59e0b)"
  },
  {
    id: "OP004",
    name: "Leila Khouja",
    role: "Finition — P09",
    age: 37,
    seniority: 10,
    shift: "Matin",
    team: "Equipe A",
    status: "Active",
    training: "A jour",
    skill_level: "Experte",
    preferred_lang: "ar",
    restrictions: "Aucune restriction",
    notes: "Forte autonomie et soutien du collectif.",
    risk: "rl",
    label: "BAS",
    bg: "linear-gradient(135deg,#1e7e4e,#27ae60)"
  },
  {
    id: "OP005",
    name: "Mona Guesmi",
    role: "Couture — P15",
    age: 26,
    seniority: 3,
    shift: "Soir",
    team: "Equipe polyvalente",
    status: "En formation",
    training: "A jour",
    skill_level: "Debutante",
    preferred_lang: "fr",
    restrictions: "Charge cognitive élevée sur séries mixtes",
    notes: "Montée en compétence rapide mais fatigue variable.",
    risk: "rh",
    label: "HAUT",
    bg: "linear-gradient(135deg,#4b5563,#111827)"
  }
];

export const INITIAL_POLYVALENCE_MATRIX = [
  {
    operator: "Hanen Harrabi",
    poste: "Couture",
    biomech: 4,
    cognitive: 4,
    temporal: 4,
    reward: 2,
    polyvalence: ["Couture", "Finition"],
    restrictions: "Poignet droit sensible"
  },
  {
    operator: "Jouida Abir",
    poste: "Decoupe",
    biomech: 3,
    cognitive: 3,
    temporal: 3,
    reward: 3,
    polyvalence: ["Decoupe", "Controle qualité"],
    restrictions: "Aucune restriction signalée"
  },
  {
    operator: "Nadia Karoui",
    poste: "Repassage",
    biomech: 3,
    cognitive: 4,
    temporal: 3,
    reward: 3,
    polyvalence: ["Repassage", "Finition"],
    restrictions: "Cervicales à surveiller"
  },
  {
    operator: "Leila Khouja",
    poste: "Finition",
    biomech: 2,
    cognitive: 2,
    temporal: 2,
    reward: 4,
    polyvalence: ["Finition", "Controle qualité"],
    restrictions: "RAS"
  }
];

export const MULTILINGUAL_QUESTIONNAIRES = {
  labels: {
    fr: {
      questionnaire: "Questionnaire",
      score: "Score",
      level: "Niveau",
      add_operator: "Ajouter une opératrice",
      close: "Fermer",
      save_operator: "Enregistrer l'opératrice",
      name: "Nom",
      role: "Poste",
      age: "Âge",
      seniority: "Ancienneté",
      notes: "Notes",
      response_options: "Options de réponse",
      low: "Faible",
      moderate: "Modéré",
      high: "Élevé",
      shift: "Shift",
      team: "Equipe",
      status: "Statut",
      restrictions: "Restrictions",
      save: "Enregistrer",
      active_operator: "Opératrice active"
    },
    ar: {
      questionnaire: "الاستبيان",
      score: "الدرجة",
      level: "المستوى",
      add_operator: "إضافة عاملة",
      close: "إغلاق",
      save_operator: "حفظ العاملة",
      name: "الاسم",
      role: "المنصب",
      age: "العمر",
      seniority: "الأقدمية",
      notes: "ملاحظات",
      response_options: "خيارات الإجابة",
      low: "منخفض",
      moderate: "متوسط",
      high: "مرتفع",
      shift: "الوردية",
      team: "الفريق",
      status: "الحالة",
      restrictions: "القيود",
      save: "حفظ",
      active_operator: "العاملة الحالية"
    },
    tn: {
      questionnaire: "الاستبيان",
      score: "السكور",
      level: "المستوى",
      add_operator: "زيد عاملة",
      close: "سكر",
      save_operator: "سجّل العاملة",
      name: "الاسم",
      role: "البوست",
      age: "العمر",
      seniority: "الأقدمية",
      notes: "ملاحظات",
      response_options: "اختيارات الإجابة",
      low: "ضعيف",
      moderate: "متوسط",
      high: "مرتفع",
      shift: "الشيت",
      team: "الفريق",
      status: "الوضعية",
      restrictions: "القيود",
      save: "سجّل",
      active_operator: "العاملة الحالية"
    }
  }
};

export const SCALE_LABELS = {
  5: {
    fr: { 1: "Très faible", 2: "Faible", 3: "Modéré", 4: "Élevé", 5: "Très élevé" },
    ar: { 1: "ضعيف جدًا", 2: "ضعيف", 3: "متوسط", 4: "مرتفع", 5: "مرتفع جدًا" },
    tn: { 1: "ضعيف برشة", 2: "ضعيف", 3: "متوسط", 4: "مرتفع", 5: "مرتفع برشة" }
  },
  6: {
    fr: { 0: "Jamais", 1: "Rare", 2: "Occasionnel", 3: "Mensuel", 4: "Hebdo", 5: "Fréquent", 6: "Quotidien" },
    ar: { 0: "أبدًا", 1: "نادراً", 2: "أحيانًا", 3: "شهريًا", 4: "أسبوعيًا", 5: "كثيرًا", 6: "يوميًا" },
    tn: { 0: "أبدًا", 1: "نادر", 2: "مرات", 3: "شهري", 4: "أسبوعي", 5: "برشة", 6: "كل نهار" }
  },
  100: {
    fr: { 0: "Nul", 20: "Faible", 40: "Modéré", 60: "Soutenu", 80: "Très élevé", 100: "Maximal" },
    ar: { 0: "منعدم", 20: "منخفض", 40: "متوسط", 60: "عالٍ", 80: "عالٍ جدًا", 100: "أقصى" },
    tn: { 0: "صفر", 20: "خفيف", 40: "متوسط", 60: "معتبر", 80: "مرتفع برشة", 100: "أقصى" }
  }
};


