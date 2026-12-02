const threshold = 70;

import {
  DEFAULT_Q_ANSWERS,
  GAUGES,
  MICRO_QUESTIONS,
  QUESTIONNAIRE_DEFS,
  RISK_LABELS,
  SCALE_LABELS,
  STEPS
} from "./ergo-data";

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function averageScore(values) {
  if (!values || values.length === 0) return 0;
  const valid = values.filter((value) => typeof value === "number" && !Number.isNaN(value));
  if (!valid.length) return 0;
  return +(valid.reduce((sum, value) => sum + value, 0) / valid.length).toFixed(2);
}

export function classifyScore(score, max = 5) {
  if (max === 100) {
    if (score >= 70) return "Élevé";
    if (score >= 40) return "Modéré";
    return "Faible";
  }
  if (max === 6) {
    if (score >= 4.5) return "Élevé";
    if (score >= 2.5) return "Modéré";
    return "Faible";
  }
  if (score >= 4) return "Élevé";
  if (score >= 2.5) return "Modéré";
  return "Faible";
}

export function roleGradient(role = "") {
  const normalized = role.toLowerCase();
  if (normalized.includes("couture")) return "linear-gradient(135deg,#1e5fa8,#2979d4)";
  if (normalized.includes("decoupe")) return "linear-gradient(135deg,#0d8c7a,#1ab89e)";
  if (normalized.includes("repassage")) return "linear-gradient(135deg,#d97706,#f59e0b)";
  if (normalized.includes("finition")) return "linear-gradient(135deg,#1e7e4e,#27ae60)";
  return "linear-gradient(135deg,#4b5563,#111827)";
}

export function parseSeconds(raw) {
  return Number(String(raw).replace(/[^\d.-]/g, ""));
}

export function formatDuration(totalSeconds) {
  const safe = Number.isFinite(totalSeconds) && totalSeconds > 0 ? Math.floor(totalSeconds) : 0;
  const minutes = String(Math.floor(safe / 60)).padStart(2, "0");
  const seconds = String(safe % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function getScaleValues(definition) {
  if (definition.scaleMax === 100) return [0, 20, 40, 60, 80, 100];
  return Array.from(
    { length: definition.scaleMax - definition.scaleMin + 1 },
    (_, index) => definition.scaleMin + index
  );
}

export function getScaleLabel(scaleMax, value, lang) {
  return (
    SCALE_LABELS[scaleMax]?.[lang]?.[value] ??
    SCALE_LABELS[scaleMax]?.fr?.[value] ??
    String(value)
  );
}

export function translateLevel(level, labels) {
  if (level === "Élevé") return labels.high;
  if (level === "Modéré") return labels.moderate;
  return labels.low;
}

export function getInitials(name, fallback = "") {
  const parts = String(name || fallback)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2);
  if (!parts.length) return fallback.slice(-2);
  return parts.map((part) => part[0]).join("").toUpperCase();
}

export function createOperatorForm(language = "fr") {
  return {
    name: "",
    role: "",
    age: "",
    seniority: "",
    notes: "",
    restrictions: "",
    shift: "Matin",
    team: "Equipe A",
    status: "Active",
    training: "A jour",
    skill_level: "Intermediaire",
    preferred_lang: language,
    risk: "rm",
    label: RISK_LABELS.rm,
    bg: roleGradient("")
  };
}

export function computeQuestionnaireScore(questionnaireKey, answersByQuestionnaire) {
  const definition = QUESTIONNAIRE_DEFS[questionnaireKey];
  if (!definition) return 0;
  const answers = answersByQuestionnaire?.[questionnaireKey] || {};
  const values = definition.dimensions
    .map((dimension) => Number(answers[dimension]))
    .filter((value) => !Number.isNaN(value));
  return averageScore(values);
}

export function computePolyvalenceFit(row) {
  const load = (row.biomech + row.cognitive + row.temporal) / 3;
  return clamp(+(5 - load + row.reward * 0.4).toFixed(2), 1, 5);
}

export function computeOperatorInsights(operator, qAnswers, answersByQuestionnaire) {
  const physicalScore = averageScore(
    MICRO_QUESTIONS.map((_, index) => Number(qAnswers?.[index] ?? DEFAULT_Q_ANSWERS[index]) + 1)
  );
  const stressScore = computeQuestionnaireScore("stress", answersByQuestionnaire) || 3.1;
  const cognitiveScore = computeQuestionnaireScore("cognitive_load", answersByQuestionnaire) || 3.3;
  const rewardScore = computeQuestionnaireScore("reward", answersByQuestionnaire) || 2.7;
  const motivationScore = computeQuestionnaireScore("motivation", answersByQuestionnaire) || 3.1;
  const satisfactionScore =
    computeQuestionnaireScore("satisfaction_engagement", answersByQuestionnaire) || 3.2;
  const burnoutRaw = computeQuestionnaireScore("burnout", answersByQuestionnaire) || 3.0;
  const burnoutScore = +((burnoutRaw / 6) * 5).toFixed(2);
  const nasaScore = computeQuestionnaireScore("nasa_tlx", answersByQuestionnaire);
  const nasaNormalized = nasaScore ? +((nasaScore / 100) * 5).toFixed(2) : 3.4;
  const prescribedScore =
    computeQuestionnaireScore("prescribed_vs_real", answersByQuestionnaire) || 3.7;
  const avgPlanned = averageScore(STEPS.map(([, planned]) => parseSeconds(planned)));
  const avgObserved = averageScore(STEPS.map(([, , observed]) => parseSeconds(observed)));
  const meanDelta = +(avgObserved - avgPlanned).toFixed(2);
  const processDriftPct = +((meanDelta / avgPlanned) * 100).toFixed(1);
  const overrunSteps = STEPS.filter(([, , , , status]) => status === "over").length;
  const overallRisk = averageScore([
    physicalScore,
    stressScore,
    cognitiveScore,
    burnoutScore,
    prescribedScore
  ]);
  const controlScore = averageScore([motivationScore, rewardScore, satisfactionScore]);
  const demandScore = averageScore([stressScore, cognitiveScore, nasaNormalized]);
  const complianceAvg = averageScore(GAUGES.map((item) => item.pct));
  const overallLevel = classifyScore(overallRisk, 5);

  let signalText =
    "Tension légère détectée, à consolider par des micro-pauses et un soutien de proximité.";
  if (overallLevel === "Modéré") {
    signalText =
      "Vigilance durable et fatigue en fin de poste. Le poste demande un meilleur lissage de cadence.";
  }
  if (overallLevel === "Élevé") {
    signalText =
      "Crispation musculaire liée à la vigilance constante. Pattern répétitif détecté et soutien social perçu insuffisant.";
  }

  const rulaScore = clamp(+(4.2 + physicalScore * 0.58).toFixed(1), 1, 9);
  const rebaScore = clamp(+(4.8 + overallRisk * 0.66).toFixed(1), 1, 10);
  const nioshScore = clamp(+(0.55 + physicalScore * 0.09).toFixed(2), 0, 3);
  const ocraScore = clamp(+(1.8 + prescribedScore * 0.42).toFixed(1), 0, 9);

  return {
    operatorName: operator?.name || "Opératrice",
    physicalScore,
    stressScore,
    cognitiveScore,
    rewardScore,
    motivationScore,
    satisfactionScore,
    burnoutScore,
    nasaNormalized,
    prescribedScore,
    meanDelta,
    processDriftPct,
    overrunSteps,
    overallRisk,
    overallLevel,
    controlScore,
    demandScore,
    complianceAvg,
    signalText,
    rulaScore,
    rebaScore,
    nioshScore,
    ocraScore
  };
}

export function buildKarasekSeries(operator, insights) {
  return {
    operator: [
      {
        name: operator.name,
        demand: clamp(+(insights.demandScore * 2).toFixed(1), 0, 10),
        control: clamp(+(insights.controlScore * 2).toFixed(1), 0, 10),
        size: 220
      }
    ],
    team: [{ name: "Moyenne equipe", demand: 5.4, control: 5.1, size: 160 }]
  };
}

export function buildRadarData(insights) {
  const bias = insights.physicalScore - 3;
  const cognitiveBias = insights.cognitiveScore - 3;
  return [
    { label: "Cou", RULA: clamp(7.2 + bias * 0.5, 0, 10), REBA: clamp(5.8 + bias * 0.35, 0, 10) },
    { label: "Tronc", RULA: clamp(6.4 + bias * 0.45, 0, 10), REBA: clamp(7.8 + bias * 0.25, 0, 10) },
    { label: "Poignet", RULA: clamp(5.5 + bias * 0.7, 0, 10), REBA: clamp(4.2 + bias * 0.2, 0, 10) },
    { label: "Charge mentale", RULA: clamp(4.8 + cognitiveBias * 0.4, 0, 10), REBA: clamp(5.4 + cognitiveBias * 0.45, 0, 10) },
    { label: "Controle", RULA: clamp(3.4 + (5 - insights.controlScore) * 0.4, 0, 10), REBA: clamp(3.1 + (5 - insights.controlScore) * 0.35, 0, 10) },
    { label: "Jambes", RULA: 2.5, REBA: clamp(4.3 + bias * 0.22, 0, 10) }
  ];
}

export function buildFatigueData(insights) {
  const labels = ["08h", "09h", "10h", "11h", "12h", "13h", "14h", "15h", "16h", "17h", "18h"];
  return labels.map((label, index) => {
    const fatigue = clamp(12 + index * 6.2 + insights.physicalScore * 5 + insights.stressScore * 2.8, 10, 96);
    const recovery = clamp(96 - index * 6 - insights.overallRisk * 5.2, 12, 92);
    return {
      label,
      fatigue: +fatigue.toFixed(0),
      recovery: +recovery.toFixed(0),
      threshold: 70
    };
  });
}

export function buildLongitudinalData(insights) {
  const months = ["Jan", "Fev", "Mar", "Avr", "Mai", "Jun", "Jul", "Aou", "Sep", "Oct", "Nov", "Dec"];
  return months.map((month, index) => {
    const neck = clamp(7.4 - index * 0.42 + (insights.overallRisk - 3) * 0.2, 1.5, 9);
    const lumbar = clamp(7.9 - index * 0.38 + (insights.physicalScore - 3) * 0.25, 2, 9.5);
    const mental = clamp(7.2 - index * 0.39 + (insights.stressScore - 3) * 0.3, 1.8, 9.2);
    return {
      month,
      cervical: +neck.toFixed(1),
      lombaire: +lumbar.toFixed(1),
      mental: +mental.toFixed(1)
    };
  });
}

export function buildRoiTimeline(insights) {
  return [
    { name: "T1", cost: 159, savings: 0, roi: 0 },
    { name: "T2", cost: 148, savings: 22, roi: 0.4 },
    { name: "T3", cost: 135, savings: 46, roi: 0.9 },
    { name: "T4", cost: 122, savings: 72, roi: 1.4 },
    { name: "T5", cost: 111, savings: 98, roi: 1.9 + insights.complianceAvg / 100 },
    { name: "T6", cost: 100, savings: 124, roi: 2.3 + insights.processDriftPct / 40 }
  ].map((item) => ({ ...item, roi: +item.roi.toFixed(1) }));
}

export function getLevelTagClass(level) {
  if (level === "Élevé") return "t-red";
  if (level === "Modéré") return "t-amber";
  return "t-green";
}


