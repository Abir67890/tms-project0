"use client";

import React, { useMemo, useRef, useState } from "react";
import useI18n from "../../src/i18n/useI18n";
import {
  UI_TEXT,
  RTL_LANGS,
  SUPPORTED_LANGS,
  POWER_BI_TABLES,
  QUESTIONNAIRE_DIMENSIONS,
  QUESTIONNAIRE_SOURCES,
  buildRows,
  coerceLocalizedText,
  dimensionLabel,
  localizeText,
  normalizeDimensionKey,
  normalizeSourceKey,
  normalizeText,
  sourceLabel,
} from "./QuestionnaireProModule.content";

function clampScore(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(5, n));
}

function riskLabel(score, lang) {
  const ui = UI_TEXT[lang] || UI_TEXT.fr;
  const n = clampScore(score);
  if (n >= 4) return ui.riskLabels.critical;
  if (n >= 3) return ui.riskLabels.high;
  if (n >= 2) return ui.riskLabels.moderate;
  if (n > 0) return ui.riskLabels.low;
  return ui.riskLabels.none;
}

function riskClass(score) {
  const n = clampScore(score);
  if (n >= 4) return "critical";
  if (n >= 3) return "high";
  if (n >= 2) return "moderate";
  if (n > 0) return "low";
  return "none";
}

function riskKey(score) {
  const n = clampScore(score);
  if (n >= 4) return "critical";
  if (n >= 3) return "high";
  if (n >= 2) return "moderate";
  if (n > 0) return "low";
  return "none";
}

function averageScore(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + clampScore(value), 0) / values.length;
}

function medianScore(values) {
  if (!values.length) return 0;
  const sorted = [...values].map(clampScore).sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function percentileScore(values, percentile) {
  if (!values.length) return 0;
  const sorted = [...values].map(clampScore).sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil(percentile * sorted.length) - 1));
  return sorted[index];
}

function standardDeviation(values) {
  if (values.length < 2) return 0;
  const mean = averageScore(values);
  const variance = values.reduce((sum, value) => sum + (clampScore(value) - mean) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}

function percentValue(part, total) {
  if (!total) return 0;
  return (Number(part || 0) / Number(total || 1)) * 100;
}

function escapeCsv(value) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function downloadFile(filename, mime, content) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function parseCsvCell(value) {
  return String(value ?? "").replace(/^"|"$/g, "").replace(/""/g, '"').trim();
}

function buildCsv(rows, summary, dimensionStats, lang) {
  const ui = UI_TEXT[lang] || UI_TEXT.fr;
  const header = [
    "dimension_key",
    ui.dimension,
    ui.question,
    "source_key",
    ui.source,
    ui.score,
    ui.risk,
    ui.comment,
  ];

  const body = rows.map((row) =>
    [
      escapeCsv(row.dimension),
      escapeCsv(dimensionLabel(row.dimension, lang)),
      escapeCsv(localizeText(row.item, lang)),
      escapeCsv(row.source),
      escapeCsv(sourceLabel(row.source, lang)),
      escapeCsv(row.score),
      escapeCsv(riskLabel(row.score, lang)),
      escapeCsv(localizeText(row.comment, lang)),
    ].join(";"),
  );

  const stats = dimensionStats.map((item) =>
    [
      escapeCsv(item.key),
      escapeCsv(item.label),
      escapeCsv(item.mean.toFixed(2)),
      escapeCsv(item.count),
      escapeCsv(item.critical),
    ].join(";"),
  );

  return [
    ui.exportSections.questionnaire,
    header.join(";"),
    ...body,
    "",
    ui.exportSections.summary,
    `${ui.meanScore};${summary.meanScore}`,
    `${ui.globalRisk};${summary.globalRisk}`,
    `${ui.roiPrevention};${summary.roiPrevention}`,
    `${ui.inactionCost};${summary.inactionCost}`,
    "",
    ui.exportSections.dimensionStats,
    `dimension_key;${ui.dimension};${ui.meanScore};${ui.questionsLabel};${ui.criticalLabel}`,
    ...stats,
  ].join("\n");
}

function buildHtmlReport(rows, summary, dimensionStats, lang, options = {}) {
  const ui = UI_TEXT[lang] || UI_TEXT.fr;
  const dir = RTL_LANGS.has(lang) ? "rtl" : "ltr";
  const htmlLang = lang === "tn" ? "ar" : lang;
  const analyzer = options.analyzer || null;
  const answeredRows = Array.isArray(options.answeredRows)
    ? options.answeredRows
    : rows.filter((row) => clampScore(row.score) > 0);
  const sourceStats = Array.isArray(options.sourceStats) ? options.sourceStats : [];
  const topDimensions = Array.isArray(options.topDimensions) ? options.topDimensions : [];
  const context = options.context || null;

  const rowsHtml = rows
    .map(
      (row) => `
    <tr>
      <td>${escapeHtml(dimensionLabel(row.dimension, lang))}</td>
      <td>${escapeHtml(localizeText(row.item, lang))}</td>
      <td>${escapeHtml(sourceLabel(row.source, lang))}</td>
      <td>${escapeHtml(`${row.score}/5`)}</td>
      <td>${escapeHtml(riskLabel(row.score, lang))}</td>
      <td>${escapeHtml(localizeText(row.comment, lang))}</td>
    </tr>`,
    )
    .join("");

  const answeredRowsHtml = answeredRows.length
    ? answeredRows
        .map(
          (row) => `
    <tr>
      <td>${escapeHtml(dimensionLabel(row.dimension, lang))}</td>
      <td>${escapeHtml(localizeText(row.item, lang))}</td>
      <td>${escapeHtml(sourceLabel(row.source, lang))}</td>
      <td>${escapeHtml(`${row.score}/5`)}</td>
      <td>${escapeHtml(riskLabel(row.score, lang))}</td>
      <td>${escapeHtml(localizeText(row.comment, lang) || "-")}</td>
    </tr>`,
        )
        .join("")
    : `
    <tr>
      <td colspan="6">${escapeHtml(
        lang === "ar"
          ? "لا توجد إجابات مسجلة بالدرجات حاليا."
          : lang === "tn"
            ? "ما فماش إجابات مسكورة لتو."
            : "Aucune réponse scorée pour le moment.",
      )}</td>
    </tr>`;

  const statsHtml = dimensionStats
    .map(
      (item) => `
    <tr>
      <td>${escapeHtml(item.label)}</td>
      <td>${escapeHtml(`${item.mean.toFixed(2)}/5`)}</td>
      <td>${escapeHtml(item.count)}</td>
      <td>${escapeHtml(item.critical)}</td>
    </tr>`,
    )
    .join("");

  const sourceStatsHtml = sourceStats
    .map(
      (item) => `
    <tr>
      <td>${escapeHtml(item.label)}</td>
      <td>${escapeHtml(`${item.mean.toFixed(2)}/5`)}</td>
      <td>${escapeHtml(item.answered)}</td>
      <td>${escapeHtml(item.critical)}</td>
    </tr>`,
    )
    .join("");

  const distributionHtml = analyzer?.bandDistribution?.length
    ? analyzer.bandDistribution
        .map(
          (item) => `
      <tr>
        <td>${escapeHtml(item.label)}</td>
        <td>${escapeHtml(item.count)}</td>
        <td>${escapeHtml(`${Math.round(item.percent)}%`)}</td>
      </tr>`,
        )
        .join("")
    : "";

  const insightsHtml = analyzer
    ? `
  <h2>${escapeHtml(lang === "ar" ? "التفسير" : lang === "tn" ? "التفسير" : "Interprétation")}</h2>
  <ul>
    <li>${escapeHtml(analyzer.meanVsMedianText || "")}</li>
    <li>${escapeHtml(analyzer.dispersionText || "")}</li>
    <li>${escapeHtml(analyzer.videoAlignmentText || "")}</li>
  </ul>`
    : "";

  const contextHtml = context
    ? `
  <h2>${escapeHtml(lang === "ar" ? "السياق المرتبط بالفيديو" : lang === "tn" ? "السياق المرتبط بالفيديو" : "Contexte vidéo lié")}</h2>
  <div class="meta">
    ${escapeHtml(context.filename || "-")} · ${escapeHtml(context.station || "-")} · ${escapeHtml(context.risk || "-")}
  </div>`
    : "";

  return `<!doctype html>
<html lang="${htmlLang}" dir="${dir}">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(ui.reportTitle)}</title>
<style>
  body{font-family:${dir === "rtl" ? '"Tahoma","Arial",sans-serif' : '"Times New Roman",serif'};padding:34px;color:#111;direction:${dir}}
  h1{font-size:24px;margin-bottom:4px}
  h2{margin-top:28px;font-size:18px}
  .meta{color:#555;margin-bottom:24px}
  .kpi{display:inline-block;border:1px solid #999;padding:10px 14px;margin:6px;border-radius:8px}
  table{border-collapse:collapse;width:100%;margin-top:18px}
  th,td{border:1px solid #999;padding:8px;font-size:12px;vertical-align:top;text-align:start}
  th{background:#eee}
</style>
</head>
<body>
  <h1>${escapeHtml(ui.reportTitle)}</h1>
  <div class="meta">${escapeHtml(ui.reportSubtitle)}</div>
  <div class="kpi"><strong>${escapeHtml(ui.meanScore)}</strong><br/>${escapeHtml(summary.meanScore)}/5</div>
  <div class="kpi"><strong>${escapeHtml(ui.globalRisk)}</strong><br/>${escapeHtml(summary.globalRisk)}</div>
  <div class="kpi"><strong>${escapeHtml(ui.roiPrevention)}</strong><br/>${escapeHtml(summary.roiPrevention)}</div>
  <div class="kpi"><strong>${escapeHtml(ui.inactionCost)}</strong><br/>${escapeHtml(summary.inactionCost)}</div>
  ${
    analyzer
      ? `<div class="kpi"><strong>${escapeHtml(lang === "ar" ? "الوسيط" : lang === "tn" ? "الوسيط" : "Médiane")}</strong><br/>${escapeHtml(analyzer.median.toFixed(2))}/5</div>
  <div class="kpi"><strong>${escapeHtml(lang === "ar" ? "نسبة الإجابة" : lang === "tn" ? "نسبة الإجابة" : "Taux de réponse")}</strong><br/>${escapeHtml(`${Math.round(analyzer.responseRate)}%`)}</div>
  <div class="kpi"><strong>${escapeHtml(lang === "ar" ? "الحصة الحرجة" : lang === "tn" ? "الحصة الحرجة" : "Part critique")}</strong><br/>${escapeHtml(`${Math.round(analyzer.criticalShare)}%`)}</div>`
      : ""
  }
  ${contextHtml}
  ${insightsHtml}
  <h2>${escapeHtml(ui.dimensionDashboardTitle)}</h2>
  <table>
    <thead><tr><th>${escapeHtml(ui.dimension)}</th><th>${escapeHtml(ui.meanScore)}</th><th>${escapeHtml(ui.questionsLabel)}</th><th>${escapeHtml(ui.criticalLabel)}</th></tr></thead>
    <tbody>${statsHtml}</tbody>
  </table>
  ${
    sourceStatsHtml
      ? `<h2>${escapeHtml(lang === "ar" ? "قراءة حسب المصدر" : lang === "tn" ? "قراءة حسب المصدر" : "Lecture par source")}</h2>
  <table>
    <thead><tr><th>${escapeHtml(ui.source)}</th><th>${escapeHtml(ui.meanScore)}</th><th>${escapeHtml(ui.answeredQuestions)}</th><th>${escapeHtml(ui.criticalLabel)}</th></tr></thead>
    <tbody>${sourceStatsHtml}</tbody>
  </table>`
      : ""
  }
  ${
    distributionHtml
      ? `<h2>${escapeHtml(lang === "ar" ? "توزيع الدرجات" : lang === "tn" ? "توزيع السكورات" : "Répartition des scores")}</h2>
  <table>
    <thead><tr><th>${escapeHtml(ui.risk)}</th><th>${escapeHtml(ui.questionsLabel)}</th><th>%</th></tr></thead>
    <tbody>${distributionHtml}</tbody>
  </table>`
      : ""
  }
  <h2>${escapeHtml(lang === "ar" ? "الإجابات المعبأة" : lang === "tn" ? "الإجابات المعبّاة" : "Réponses renseignées")}</h2>
  <table>
    <thead><tr><th>${escapeHtml(ui.dimension)}</th><th>${escapeHtml(ui.question)}</th><th>${escapeHtml(ui.source)}</th><th>${escapeHtml(ui.score)}</th><th>${escapeHtml(ui.risk)}</th><th>${escapeHtml(ui.comment)}</th></tr></thead>
    <tbody>${answeredRowsHtml}</tbody>
  </table>
  <h2>${escapeHtml(ui.exportSections.questionnaire)}</h2>
  <table>
    <thead><tr><th>${escapeHtml(ui.dimension)}</th><th>${escapeHtml(ui.question)}</th><th>${escapeHtml(ui.source)}</th><th>${escapeHtml(ui.score)}</th><th>${escapeHtml(ui.risk)}</th><th>${escapeHtml(ui.comment)}</th></tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <h2>${escapeHtml(ui.exportSections.biReading)}</h2>
  <p>${escapeHtml(ui.schemaDescription)}</p>
</body>
</html>`;
}

export default function QuestionnaireProModule({
  lang: langOverride,
  onLangChange,
  context = null,
}) {
  const i18n = useI18n() || {};
  const rawLang = langOverride || i18n.lang || "fr";
  const uiLang = SUPPORTED_LANGS.includes(rawLang) ? rawLang : "fr";
  const setUiLang = onLangChange || i18n.setLang || (() => {});
  const ui = UI_TEXT[uiLang] || UI_TEXT.fr;
  const isRtl = RTL_LANGS.has(uiLang);
  const contextText = {
    fr: {
      title: "Session vidéo active",
      video: "Vidéo",
      analysis: "Analyse",
      operator: "Opérateur",
      station: "Poste",
      risk: "Risque",
      confidence: "Confiance",
      fatigue: "Fatigue",
      cadence: "Cadence",
      duration: "Durée",
      segment: "Segment prioritaire",
    },
    en: {
      title: "Active video session",
      video: "Video",
      analysis: "Analysis",
      operator: "Operator",
      station: "Station",
      risk: "Risk",
      confidence: "Confidence",
      fatigue: "Fatigue",
      cadence: "Cadence",
      duration: "Duration",
      segment: "Priority segment",
    },
    ar: {
      title: "جلسة الفيديو النشطة",
      video: "الفيديو",
      analysis: "التحليل",
      operator: "المشغل",
      station: "المحطة",
      risk: "الخطر",
      confidence: "الثقة",
      fatigue: "الإرهاق",
      cadence: "الوتيرة",
      duration: "المدة",
      segment: "الجزء ذو الأولوية",
    },
    tn: {
      title: "السيونس متاع الفيديو",
      video: "الفيديو",
      analysis: "الأناليز",
      operator: "العاملة",
      station: "البوست",
      risk: "الريسك",
      confidence: "الثقة",
      fatigue: "الفاتيغ",
      cadence: "النسق",
      duration: "المدة",
      segment: "الجزء الأولوي",
    },
  };
  const contextUi = contextText[uiLang] || contextText.fr;
  const boundContext = context && typeof context === "object" ? context : null;
  const analyzerText = {
    fr: {
      title: "Analyseur statistique",
      description:
        "Lecture quantitative des réponses: tendance centrale, dispersion, criticité, axes dominants et lien avec la session vidéo active.",
      significanceTitle: "Signification des scores",
      scoreReference: [
        "0 = non évalué",
        "1 = très faible",
        "2 = faible",
        "3 = moyen / modéré",
        "4 = élevé",
        "5 = critique",
      ],
      medianScore: "Médiane",
      stdDeviation: "Dispersion",
      responseRate: "Taux de réponse",
      criticalShare: "Part critique",
      upperQuartile: "Quartile haut",
      distributionTitle: "Répartition des scores",
      dimensionTitle: "Dimensions les plus exposées",
      sourceTitle: "Sources les plus contributives",
      interpretationTitle: "Interprétation",
      videoTitle: "Lecture croisée vidéo",
      noAnsweredData: "Aucune réponse scorée pour le moment.",
      answered: "répondues",
      critical: "critiques",
      meanVsMedian: "Moyenne vs médiane",
      variability: "Variabilité",
      dominantSignal: "Signal dominant",
      coverage: "Couverture",
      stablePattern: "la moyenne et la médiane montrent une lecture assez stable.",
      upperPull: "la moyenne dépasse la médiane: quelques réponses très fortes tirent le risque vers le haut.",
      coreHigher: "la médiane dépasse légèrement la moyenne: le cœur des réponses reste plus élevé que certains points faibles.",
      videoAligned: "Le questionnaire est globalement aligné avec la lecture vidéo.",
      videoLower: "Le questionnaire paraît moins sévère que la lecture vidéo.",
      videoHigher: "Le questionnaire paraît plus sévère que la lecture vidéo.",
      noVideoLink: "Aucune analyse vidéo reliée pour l’instant.",
      significance: {
        none: "Pas assez d’éléments pour conclure.",
        low: "Signal faible: surveillance simple recommandée.",
        moderate: "Signal moyen: action ciblée à préparer.",
        high: "Signal élevé: priorité d’action claire.",
        critical: "Signal critique: correction immédiate à engager.",
      },
      dispersion: {
        low: "Dispersion faible: réponses assez homogènes.",
        medium: "Dispersion moyenne: situations variables selon les questions.",
        high: "Dispersion forte: exposition hétérogène avec pics de risque.",
      },
    },
    ar: {
      title: "المحلل الإحصائي",
      description:
        "قراءة كمية للإجابات: النزعة المركزية، التشتت، الحرجية، المحاور المهيمنة والربط مع جلسة الفيديو النشطة.",
      significanceTitle: "دلالة الدرجات",
      scoreReference: [
        "0 = غير مقيم",
        "1 = ضعيف جدا",
        "2 = ضعيف",
        "3 = متوسط",
        "4 = مرتفع",
        "5 = حرج",
      ],
      medianScore: "الوسيط",
      stdDeviation: "التشتت",
      responseRate: "نسبة الإجابة",
      criticalShare: "الحصة الحرجة",
      upperQuartile: "الربيع الأعلى",
      distributionTitle: "توزيع الدرجات",
      dimensionTitle: "أكثر المحاور تعرضا",
      sourceTitle: "أكثر المصادر مساهمة",
      interpretationTitle: "التفسير",
      videoTitle: "الربط مع الفيديو",
      noAnsweredData: "لا توجد إجابات مسجلة بالدرجات حاليا.",
      answered: "تمت الإجابة",
      critical: "حرجة",
      meanVsMedian: "المتوسط مقابل الوسيط",
      variability: "التباين",
      dominantSignal: "الإشارة المهيمنة",
      coverage: "التغطية",
      stablePattern: "المتوسط والوسيط يعطيان قراءة مستقرة نسبيا.",
      upperPull: "المتوسط أعلى من الوسيط: بعض الإجابات الشديدة ترفع الخطر العام.",
      coreHigher: "الوسيط أعلى قليلا من المتوسط: جوهر الإجابات أشد من بعض النقاط الضعيفة.",
      videoAligned: "الاستبيان منسجم إجمالا مع قراءة الفيديو.",
      videoLower: "الاستبيان أقل شدة من قراءة الفيديو.",
      videoHigher: "الاستبيان أشد من قراءة الفيديو.",
      noVideoLink: "لا يوجد تحليل فيديو مرتبط حاليا.",
      significance: {
        none: "المعطيات غير كافية للاستنتاج.",
        low: "إشارة ضعيفة: يوصى بالمتابعة.",
        moderate: "إشارة متوسطة: يلزم تحضير إجراء موجه.",
        high: "إشارة مرتفعة: أولوية تدخل واضحة.",
        critical: "إشارة حرجة: يلزم تدخل فوري.",
      },
      dispersion: {
        low: "تشتت ضعيف: الإجابات متجانسة نسبيا.",
        medium: "تشتت متوسط: توجد فروقات حسب الأسئلة.",
        high: "تشتت مرتفع: التعرض غير متجانس مع قمم خطر واضحة.",
      },
    },
    tn: {
      title: "المحلل الإحصائي",
      description:
        "قراءة رقمية للإجابات: المعدل، التشتت، الحرجية، المحاور المهيمنة والربط مع سيونس الفيديو النشطة.",
      significanceTitle: "معنى السكورات",
      scoreReference: [
        "0 = موش مقيّم",
        "1 = ضعيف برشة",
        "2 = ضعيف",
        "3 = متوسط",
        "4 = مرتفع",
        "5 = حرج",
      ],
      medianScore: "الوسيط",
      stdDeviation: "التشتت",
      responseRate: "نسبة الإجابة",
      criticalShare: "الحصة الحرجة",
      upperQuartile: "الربيع الفوقاني",
      distributionTitle: "توزيع السكورات",
      dimensionTitle: "أكثر المحاور تعرضا",
      sourceTitle: "أكثر المصادر مساهمة",
      interpretationTitle: "التفسير",
      videoTitle: "الربط مع الفيديو",
      noAnsweredData: "ما فماش إجابات مسكورة لتو.",
      answered: "متجاوب عليهم",
      critical: "حرجة",
      meanVsMedian: "المعدل مقابل الوسيط",
      variability: "التباين",
      dominantSignal: "الإشارة الغالبة",
      coverage: "التغطية",
      stablePattern: "المعدل والوسيط يعطيو قراءة مستقرة نوعا ما.",
      upperPull: "المعدل أعلى من الوسيط: بعض الإجابات القوية طلعت مستوى الخطر.",
      coreHigher: "الوسيط أعلى شوية من المعدل: قلب الإجابات أشد من بعض النقاط الضعيفة.",
      videoAligned: "الاستبيان متماشي إجمالا مع قراءة الفيديو.",
      videoLower: "الاستبيان يبان أقل شدة من الفيديو.",
      videoHigher: "الاستبيان يبان أشد من الفيديو.",
      noVideoLink: "ما فماش تحليل فيديو مربوط حاليا.",
      significance: {
        none: "المعطيات موش كافية للحكم.",
        low: "إشارة ضعيفة: يلزم متابعة بسيطة.",
        moderate: "إشارة متوسطة: يلزم تحضير تدخل موجه.",
        high: "إشارة مرتفعة: أولوية واضحة للتدخل.",
        critical: "إشارة حرجة: يلزم تدخل فوري.",
      },
      dispersion: {
        low: "تشتت ضعيف: الإجابات متقاربة.",
        medium: "تشتت متوسط: فما اختلافات حسب الأسئلة.",
        high: "تشتت قوي: التعرض موش متجانس وفيه قمم خطر.",
      },
    },
  };
  const statsUi = analyzerText[uiLang] || analyzerText.fr;

  const fileRef = useRef(null);
  const [rows, setRows] = useState(() => buildRows());
  const [filter, setFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");

  const visibleRows = useMemo(() => {
    const needle = normalizeText(query);
    return rows.filter((row) => {
      const matchDimension = filter === "all" || row.dimension === filter;
      const matchSource = sourceFilter === "all" || row.source === sourceFilter;
      const haystack = [
        dimensionLabel(row.dimension, "fr"),
        dimensionLabel(row.dimension, "ar"),
        dimensionLabel(row.dimension, "tn"),
        sourceLabel(row.source, "fr"),
        sourceLabel(row.source, "ar"),
        sourceLabel(row.source, "tn"),
        ...SUPPORTED_LANGS.map((lang) => localizeText(row.item, lang)),
        ...SUPPORTED_LANGS.map((lang) => localizeText(row.comment, lang)),
      ].join(" ");
      return matchDimension && matchSource && (needle === "" || normalizeText(haystack).includes(needle));
    });
  }, [rows, filter, sourceFilter, query]);

  const dimensionStats = useMemo(
    () =>
      QUESTIONNAIRE_DIMENSIONS.map((dimension) => {
        const subset = rows.filter((row) => row.dimension === dimension.key);
        const answered = subset.filter((row) => clampScore(row.score) > 0);
        const mean = answered.length
          ? answered.reduce((sum, row) => sum + clampScore(row.score), 0) / answered.length
          : 0;
        return {
          key: dimension.key,
          label: dimensionLabel(dimension.key, uiLang),
          count: subset.length,
          answered: answered.length,
          mean,
          critical: subset.filter((row) => clampScore(row.score) >= 4).length,
        };
      }),
    [rows, uiLang],
  );

  const topDimensions = useMemo(
    () => [...dimensionStats].sort((a, b) => b.mean - a.mean).slice(0, 5),
    [dimensionStats],
  );

  const sourceStats = useMemo(
    () =>
      QUESTIONNAIRE_SOURCES.map((source) => {
        const subset = rows.filter((row) => row.source === source.key);
        const answered = subset.filter((row) => clampScore(row.score) > 0);
        const mean = averageScore(answered.map((row) => row.score));
        return {
          key: source.key,
          label: sourceLabel(source.key, uiLang),
          count: subset.length,
          answered: answered.length,
          mean,
          critical: subset.filter((row) => clampScore(row.score) >= 4).length,
        };
      }).sort((a, b) => b.mean - a.mean),
    [rows, uiLang],
  );

  const summary = useMemo(() => {
    const scores = rows.map((row) => clampScore(row.score));
    const answered = scores.filter((score) => score > 0);
    const mean = answered.length ? answered.reduce((a, b) => a + b, 0) / answered.length : 0;
    const criticalCount = rows.filter((row) => clampScore(row.score) >= 4).length;
    return {
      meanScore: mean.toFixed(2),
      globalRisk: riskLabel(mean, uiLang),
      criticalCount,
      total: rows.length,
      answered: answered.length,
      roiPrevention: answered.length
        ? `${Math.round((criticalCount * 120 + mean * 180) / 10)} ${ui.potentialPercent}`
        : ui.pendingCalculation,
      inactionCost: answered.length
        ? `${Math.round(criticalCount * 850 + mean * 1200)} ${ui.potentialTnd}`
        : ui.derived,
    };
  }, [rows, ui, uiLang]);

  const analyzer = useMemo(() => {
    const answeredRows = rows.filter((row) => clampScore(row.score) > 0);
    const answeredScores = answeredRows.map((row) => clampScore(row.score));
    const mean = averageScore(answeredScores);
    const median = medianScore(answeredScores);
    const stdDev = standardDeviation(answeredScores);
    const q3 = percentileScore(answeredScores, 0.75);
    const responseRate = percentValue(answeredRows.length, rows.length);
    const criticalShare = percentValue(
      answeredRows.filter((row) => clampScore(row.score) >= 4).length,
      answeredRows.length,
    );
    const highOrCriticalShare = percentValue(
      answeredRows.filter((row) => clampScore(row.score) >= 3).length,
      answeredRows.length,
    );
    const bandOrder = ["none", "low", "moderate", "high", "critical"];
    const bandDistribution = bandOrder.map((key) => {
      const count = rows.filter((row) => riskKey(row.score) === key).length;
      return {
        key,
        label: ui.riskLabels[key],
        count,
        percent: percentValue(count, rows.length),
      };
    });

    const rankedDimensions = [...dimensionStats]
      .filter((item) => item.count > 0)
      .sort((a, b) => b.mean - a.mean)
      .map((item) => ({
        ...item,
        risk: riskLabel(item.mean, uiLang),
        meaning: statsUi.significance[riskKey(item.mean)],
      }));

    const rankedSources = [...sourceStats]
      .filter((item) => item.count > 0)
      .map((item) => ({
        ...item,
        risk: riskLabel(item.mean, uiLang),
        meaning: statsUi.significance[riskKey(item.mean)],
      }));

    let dispersionText = statsUi.dispersion.low;
    if (stdDev >= 1.2) dispersionText = statsUi.dispersion.high;
    else if (stdDev >= 0.7) dispersionText = statsUi.dispersion.medium;

    let meanVsMedianText = statsUi.noAnsweredData;
    if (answeredScores.length) {
      if (Math.abs(mean - median) <= 0.3) {
        meanVsMedianText = `${mean.toFixed(2)} / 5 · ${median.toFixed(2)} / 5: ${statsUi.stablePattern}`;
      } else if (mean > median) {
        meanVsMedianText = `${mean.toFixed(2)} / 5 · ${median.toFixed(2)} / 5: ${statsUi.upperPull}`;
      } else {
        meanVsMedianText = `${mean.toFixed(2)} / 5 · ${median.toFixed(2)} / 5: ${statsUi.coreHigher}`;
      }
    }

    let videoAlignmentText = statsUi.noVideoLink;
    const questionnaireRiskPercent = mean * 20;
    const videoRisk = Number(boundContext?.globalRisk || 0);
    if (videoRisk > 0) {
      const gap = questionnaireRiskPercent - videoRisk;
      if (Math.abs(gap) <= 10) videoAlignmentText = statsUi.videoAligned;
      else if (gap < 0) videoAlignmentText = statsUi.videoLower;
      else videoAlignmentText = statsUi.videoHigher;
    }

    return {
      mean,
      median,
      stdDev,
      q3,
      responseRate,
      criticalShare,
      highOrCriticalShare,
      bandDistribution,
      rankedDimensions,
      rankedSources,
      topDimension: rankedDimensions[0] || null,
      lowestDimension: [...rankedDimensions].filter((item) => item.answered > 0).sort((a, b) => a.mean - b.mean)[0] || null,
      topSource: rankedSources[0] || null,
      meanVsMedianText,
      dispersionText,
      videoAlignmentText,
    };
  }, [rows, dimensionStats, sourceStats, ui.riskLabels, uiLang, statsUi, boundContext]);

  function updateRow(id, field, value) {
    setRows((current) =>
      current.map((row) => {
        if (row.id !== id) return row;
        if (field === "score") return { ...row, score: clampScore(value) };
        if (field === "item" || field === "comment") {
          return {
            ...row,
            [field]: { ...coerceLocalizedText(row[field]), [uiLang]: value },
          };
        }
        return { ...row, [field]: value };
      }),
    );
  }

  function addRow() {
    setRows((current) => [
      ...current,
      {
        id: `q_${Date.now()}`,
        dimension: QUESTIONNAIRE_DIMENSIONS[0].key,
        source: QUESTIONNAIRE_SOURCES[0].key,
        item: { fr: "Nouvelle question", ar: "سؤال جديد", tn: "سؤال جديد" },
        score: 0,
        comment: { fr: "", ar: "", tn: "" },
      },
    ]);
  }

  function resetQuestions() {
    setRows(buildRows());
    setMessage(ui.restored);
  }

  function removeRow(id) {
    setRows((current) => current.filter((row) => row.id !== id));
  }

  function exportExcel() {
    const csv = buildCsv(rows, summary, dimensionStats, uiLang);
    downloadFile("questionnaire_powerbi_tms.csv", "text/csv;charset=utf-8", `\ufeff${csv}`);
  }

  function exportWord() {
    downloadFile(
      "questionnaire_powerbi_tms.doc",
      "application/msword;charset=utf-8",
      buildHtmlReport(rows, summary, dimensionStats, uiLang),
    );
  }

  function exportPdf() {
    const popup = window.open("", "_blank");
    if (!popup) {
      setMessage(ui.popupBlocked);
      return;
    }
    popup.document.open();
    popup.document.write(buildHtmlReport(rows, summary, dimensionStats, uiLang));
    popup.document.close();
    popup.focus();
    setTimeout(() => popup.print(), 450);
  }

  function exportPowerBIJson() {
    const payload = {
      lang: uiLang,
      facts: {
        fact_questionnaire_tms: rows.map((row, index) => ({
          response_id: row.id,
          question_index: index + 1,
          dimension_key: row.dimension,
          dimension_label: dimensionLabel(row.dimension, uiLang),
          source_key: row.source,
          source_label: sourceLabel(row.source, uiLang),
          score: clampScore(row.score),
          risk: riskLabel(row.score, uiLang),
          question: localizeText(row.item, uiLang),
          question_translations: coerceLocalizedText(row.item),
          comment: localizeText(row.comment, uiLang),
          comment_translations: coerceLocalizedText(row.comment),
        })),
      },
      dimensions: {
        dim_questionnaire_dimension: QUESTIONNAIRE_DIMENSIONS.map((dimension, index) => ({
          dimension_id: `dim_${index + 1}`,
          key: dimension.key,
          labels: coerceLocalizedText(dimension.label),
        })),
        dim_source: QUESTIONNAIRE_SOURCES.map((source, index) => ({
          source_id: `src_${index + 1}`,
          key: source.key,
          labels: coerceLocalizedText(source.label),
        })),
      },
      measures: {
        mean_score: summary.meanScore,
        median_score: analyzer.median.toFixed(2),
        score_std_deviation: analyzer.stdDev.toFixed(2),
        response_rate: Math.round(analyzer.responseRate),
        critical_share: Math.round(analyzer.criticalShare),
        upper_quartile_score: analyzer.q3.toFixed(2),
        global_risk: summary.globalRisk,
        roi_prevention: summary.roiPrevention,
        inaction_cost: summary.inactionCost,
      },
      analytics: {
        band_distribution: analyzer.bandDistribution,
        dimension_stats: analyzer.rankedDimensions,
        source_stats: analyzer.rankedSources,
      },
      powerbi_contract: POWER_BI_TABLES.map((row) => ({
        table: row.table,
        grain: localizeText(row.grain, uiLang),
        grain_translations: coerceLocalizedText(row.grain),
        keys: row.keys,
        description: localizeText(row.description, uiLang),
        description_translations: coerceLocalizedText(row.description),
      })),
    };

    downloadFile(
      "questionnaire_powerbi_contract.json",
      "application/json;charset=utf-8",
      JSON.stringify(payload, null, 2),
    );
  }

  async function importFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const name = file.name.toLowerCase();

    if (name.endsWith(".csv") || name.endsWith(".txt")) {
      const text = await file.text();
      const lines = text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .filter((line) => line.includes(";"))
        .filter(
          (line) =>
            !/^(QUESTIONNAIRE|SYNTHESE|STATS DIMENSIONS|LECTURE BI|الاستبيان|الخلاصة|احصاءات المحاور)/i.test(line),
        )
        .filter((line) => !/^(dimension_key;|Dimension;|dimension;|المحور;)/i.test(line));

      const imported = lines
        .map((line, index) => {
          const parts = line.split(";").map(parseCsvCell);
          const rich = parts.length >= 8;
          const dimensionRaw = rich ? parts[0] || parts[1] : parts[0];
          const questionRaw = rich ? parts[2] : parts[1];
          const sourceRaw = rich ? parts[3] || parts[4] : parts[2];
          const scoreRaw = rich ? parts[5] : parts[3];
          const commentRaw = rich ? parts[7] : parts[5] || parts[4] || "";
          if (!questionRaw) return null;
          return {
            id: `import_${Date.now()}_${index}`,
            dimension: normalizeDimensionKey(dimensionRaw),
            source: normalizeSourceKey(sourceRaw),
            item: { fr: questionRaw, ar: questionRaw, tn: questionRaw },
            score: clampScore(scoreRaw),
            comment: { fr: commentRaw, ar: commentRaw, tn: commentRaw },
          };
        })
        .filter(Boolean);

      setRows(imported.length ? imported : buildRows());
      setMessage(imported.length ? `${ui.csvImportSuccess} : ${imported.length} ${ui.rowsUnit}.` : ui.noUsableLines);
      event.target.value = "";
      return;
    }

    if (name.endsWith(".xlsx") || name.endsWith(".xls")) {
      setMessage(ui.excelDetected);
      event.target.value = "";
      return;
    }

    if (name.endsWith(".doc") || name.endsWith(".docx")) {
      setMessage(ui.wordDetected);
      event.target.value = "";
      return;
    }

    setMessage(ui.unknownFormat);
    event.target.value = "";
  }

  function insertGlobalReport() {
    const payload = {
      type: "questionnaire_powerbi_robuste",
      lang: uiLang,
      createdAt: new Date().toISOString(),
      summary,
      dimensionStats,
      statistics: {
        mean: analyzer.mean.toFixed(2),
        median: analyzer.median.toFixed(2),
        stdDeviation: analyzer.stdDev.toFixed(2),
        responseRate: Math.round(analyzer.responseRate),
        criticalShare: Math.round(analyzer.criticalShare),
        upperQuartile: analyzer.q3.toFixed(2),
        bandDistribution: analyzer.bandDistribution,
        sourceStats: analyzer.rankedSources,
      },
      powerBiTables: POWER_BI_TABLES.map((row) => ({
        ...row,
        grain: coerceLocalizedText(row.grain),
        description: coerceLocalizedText(row.description),
      })),
      rows,
      executiveReading: {
        roiPrevention: summary.roiPrevention,
        inactionCost: summary.inactionCost,
        topSegments: topDimensions.map((item) => item.label),
        aggregationLevel: {
          fr: "site / atelier / station / operateur",
          ar: "الموقع / الورشة / المحطة / العاملة",
          tn: "السيت / الورشة / البوست / العاملة",
        },
      },
    };

    localStorage.setItem("ergo_questionnaire_report_payload", JSON.stringify(payload));

    let previous = {};
    try {
      previous = JSON.parse(localStorage.getItem("ergo_global_report_payload") || "{}");
    } catch {
      previous = {};
    }

    localStorage.setItem(
      "ergo_global_report_payload",
      JSON.stringify({ ...previous, questionnaire: payload, updatedAt: new Date().toISOString() }),
    );
    setMessage(ui.reportInserted);
  }

  return (
    <section className={`qpro ${isRtl ? "rtl" : "ltr"}`} dir={isRtl ? "rtl" : "ltr"}>
      {boundContext ? (
        <section className="context-card">
          <div className="context-head">
            <div>
              <p className="eyebrow">{contextUi.title}</p>
              <h2>{boundContext.filename || ui.reportTitle}</h2>
            </div>
            <div className="context-state">{boundContext.state || ui.currentModeText}</div>
          </div>

          <div className="context-grid">
            <div><span>{contextUi.video}</span><strong>{boundContext.filename || ui.derived}</strong></div>
            <div><span>{contextUi.analysis}</span><strong>{boundContext.analysisId ? `#${boundContext.analysisId}` : ui.pendingCalculation}</strong></div>
            <div><span>{contextUi.operator}</span><strong>{boundContext.operatorName || ui.derived}</strong></div>
            <div><span>{contextUi.station}</span><strong>{boundContext.station || ui.derived}</strong></div>
            <div><span>{contextUi.risk}</span><strong>{boundContext.risk || ui.derived}</strong></div>
            <div><span>{contextUi.confidence}</span><strong>{boundContext.confidence ? `${Math.round(boundContext.confidence)}%` : ui.pendingCalculation}</strong></div>
            <div><span>{contextUi.fatigue}</span><strong>{boundContext.fatigue ? `${Math.round(boundContext.fatigue)}/100` : ui.pendingCalculation}</strong></div>
            <div><span>{contextUi.cadence}</span><strong>{boundContext.cadencePerMinute ? `${Math.round(boundContext.cadencePerMinute)}/min` : ui.derived}</strong></div>
            <div><span>{contextUi.duration}</span><strong>{boundContext.durationSeconds ? `${Math.round(boundContext.durationSeconds)} s` : ui.derived}</strong></div>
            <div><span>{contextUi.segment}</span><strong>{boundContext.topSegment || ui.derived}</strong></div>
          </div>
        </section>
      ) : null}

      <header className="hero">
        <div className="hero-copy">
          <div className="hero-top">
            <div>
              <p className="eyebrow">{ui.heroEyebrow}</p>
              <h1>{ui.heroTitle}</h1>
              <p>{ui.heroDescription}</p>
            </div>

            <div className="lang-switch">
              <span className="lang-label">{ui.responseLanguage}</span>
              {SUPPORTED_LANGS.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  className={uiLang === lang ? "active lang-pill" : "lang-pill"}
                  onClick={() => setUiLang(lang)}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
              <span className="lang-support">{ui.languageSupport}</span>
            </div>
          </div>
        </div>

        <div className="summary">
          <div><span>{ui.meanScore}</span><strong>{summary.meanScore}/5</strong></div>
          <div><span>{ui.globalRisk}</span><strong>{summary.globalRisk}</strong></div>
          <div><span>{ui.roiPrevention}</span><strong>{summary.roiPrevention}</strong></div>
          <div><span>{ui.inactionCost}</span><strong>{summary.inactionCost}</strong></div>
          <div><span>{ui.answeredQuestions}</span><strong>{summary.answered}</strong></div>
          <div><span>{ui.totalQuestions}</span><strong>{summary.total}</strong></div>
        </div>
      </header>

      <section className="analyzer-card">
        <div className="analyzer-head">
          <div>
            <p className="eyebrow">{statsUi.title}</p>
            <h2>{statsUi.description}</h2>
          </div>

          <div className="significance-card">
            <strong>{statsUi.significanceTitle}</strong>
            <div className="significance-list">
              {statsUi.scoreReference.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>
        </div>

        {analyzer.rankedDimensions.some((item) => item.answered > 0) ? (
          <>
            <div className="analyzer-kpis">
              <div className="analyzer-kpi">
                <span>{ui.meanScore}</span>
                <strong>{analyzer.mean.toFixed(2)}/5</strong>
              </div>
              <div className="analyzer-kpi">
                <span>{statsUi.medianScore}</span>
                <strong>{analyzer.median.toFixed(2)}/5</strong>
              </div>
              <div className="analyzer-kpi">
                <span>{statsUi.stdDeviation}</span>
                <strong>{analyzer.stdDev.toFixed(2)}</strong>
              </div>
              <div className="analyzer-kpi">
                <span>{statsUi.responseRate}</span>
                <strong>{Math.round(analyzer.responseRate)}%</strong>
              </div>
              <div className="analyzer-kpi">
                <span>{statsUi.criticalShare}</span>
                <strong>{Math.round(analyzer.criticalShare)}%</strong>
              </div>
              <div className="analyzer-kpi">
                <span>{statsUi.upperQuartile}</span>
                <strong>{analyzer.q3.toFixed(2)}/5</strong>
              </div>
            </div>

            <div className="analyzer-grid">
              <div className="analyzer-panel">
                <h3>{statsUi.distributionTitle}</h3>
                <div className="distribution-list">
                  {analyzer.bandDistribution.map((band) => (
                    <div className="distribution-row" key={band.key}>
                      <span>{band.label}</span>
                      <div className="distribution-track">
                        <i className={band.key} style={{ width: `${Math.max(4, band.percent)}%` }} />
                      </div>
                      <small>{band.count} · {Math.round(band.percent)}%</small>
                    </div>
                  ))}
                </div>
              </div>

              <div className="analyzer-panel">
                <h3>{statsUi.dimensionTitle}</h3>
                <div className="rank-list">
                  {analyzer.rankedDimensions.slice(0, 5).map((item) => (
                    <div className="rank-row" key={item.key}>
                      <div>
                        <strong>{item.label}</strong>
                        <span>{item.mean.toFixed(2)}/5 · {item.risk}</span>
                      </div>
                      <div className="rank-meta">
                        <b>{item.answered}/{item.count} {statsUi.answered}</b>
                        <small>{item.critical} {statsUi.critical} · {item.meaning}</small>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="analyzer-panel">
                <h3>{statsUi.sourceTitle}</h3>
                <div className="rank-list">
                  {analyzer.rankedSources.slice(0, 5).map((item) => (
                    <div className="rank-row" key={item.key}>
                      <div>
                        <strong>{item.label}</strong>
                        <span>{item.mean.toFixed(2)}/5 · {item.risk}</span>
                      </div>
                      <div className="rank-meta">
                        <b>{item.answered}/{item.count} {statsUi.answered}</b>
                        <small>{item.critical} {statsUi.critical} · {item.meaning}</small>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="insight-grid">
              <div className="insight-panel">
                <h3>{statsUi.interpretationTitle}</h3>
                <ul>
                  <li><b>{statsUi.meanVsMedian} :</b> {analyzer.meanVsMedianText}</li>
                  <li><b>{statsUi.variability} :</b> {analyzer.dispersionText}</li>
                  <li><b>{statsUi.dominantSignal} :</b> {analyzer.topDimension ? `${analyzer.topDimension.label} · ${analyzer.topDimension.risk}. ${analyzer.topDimension.meaning}` : statsUi.noAnsweredData}</li>
                  <li><b>{statsUi.coverage} :</b> {Math.round(analyzer.responseRate)}% · {Math.round(analyzer.highOrCriticalShare)}% {ui.riskLabels.high} / {ui.riskLabels.critical}</li>
                </ul>
              </div>

              <div className="insight-panel">
                <h3>{statsUi.videoTitle}</h3>
                <ul>
                  <li><b>{statsUi.videoTitle} :</b> {analyzer.videoAlignmentText}</li>
                  <li><b>{ui.globalRisk} :</b> {boundContext?.globalRisk ? `${Math.round(boundContext.globalRisk)}/100` : statsUi.noVideoLink}</li>
                  <li><b>{ui.meanScore} :</b> {boundContext?.globalRisk ? `${Math.round(analyzer.mean * 20)}/100` : `${analyzer.mean.toFixed(2)}/5`}</li>
                  <li><b>{ui.topSegments} :</b> {boundContext?.topSegment || analyzer.topDimension?.label || ui.derived}</li>
                </ul>
              </div>
            </div>
          </>
        ) : (
          <div className="empty-analyzer">{statsUi.noAnsweredData}</div>
        )}
      </section>

      <section className="schema-card">
        <div>
          <p className="eyebrow">{ui.schemaEyebrow}</p>
          <h2>{ui.schemaTitle}</h2>
          <p>{ui.schemaDescription}</p>
        </div>

        <div className="star-schema">
          <div className="dim d1">Questionnaire Nordique · symptômes TMS</div>
          <div className="dim d2">RULA / REBA · charge posturale</div>
          <div className="fact">Karasek · stress au travail<small>{ui.starFact}</small></div>
          <div className="dim d3">Ambiances physiques · environnement</div>
          <div className="dim d4">Échelle 0–5 · niveau de risque</div>
        </div>
      </section>

      <section className="analytics-grid">
        <div className="panel">
          <h3>{ui.executiveTitle}</h3>
          <ul>
            <li><b>{ui.executiveLead} :</b> {ui.executiveLeadText}</li>
            <li><b>{ui.topSegments} :</b> {topDimensions.map((item) => item.label).join(" · ") || ui.derived}</li>
            <li><b>{ui.workshopSite} :</b> {ui.workshopSiteText}</li>
            <li><b>{ui.currentMode} :</b> {ui.currentModeText}</li>
          </ul>
        </div>

        <div className="panel">
          <h3>{ui.measuresTitle}</h3>
          <ul>
            {ui.expectedMeasures.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </section>

      <section className="bi-table-card">
        <h2>{ui.powerBiTablesTitle}</h2>
        <p>{ui.powerBiTablesDescription}</p>
        <div className="bi-table">
          <div className="bi-head">
            <span>{ui.tableName}</span>
            <span>{ui.tableGrain}</span>
            <span>{ui.tableKeys}</span>
            <span>{ui.tableDescription}</span>
          </div>
          {POWER_BI_TABLES.map((row) => (
            <div className="bi-row" key={row.table}>
              <strong>{row.table}</strong>
              <span>{localizeText(row.grain, uiLang)}</span>
              <code>{row.keys}</code>
              <p>{localizeText(row.description, uiLang)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="dimension-card">
        <h2>{ui.dimensionDashboardTitle}</h2>
        <div className="dimension-bars">
          {dimensionStats.map((item) => (
            <div className="bar-row" key={item.key}>
              <span>{item.label}</span>
              <div className="bar-track"><i style={{ width: `${Math.min(100, item.mean * 20)}%` }} /></div>
              <div className="bar-meta">
                <b>{item.mean.toFixed(2)}</b>
                <small>{item.count} {ui.questionsLabel} · {item.critical} {ui.criticalLabel}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="toolbar">
        <button type="button" onClick={addRow}>+ {ui.addQuestion}</button>
        <button type="button" onClick={resetQuestions}>↺ {ui.restoreBank}</button>
        <button type="button" onClick={() => fileRef.current?.click()}>⇧ {ui.importFile}</button>
        <button type="button" onClick={exportExcel}>{ui.exportExcel}</button>
        <button type="button" onClick={exportWord}>{ui.exportWord}</button>
        <button type="button" onClick={exportPdf}>{ui.exportPdf}</button>
        <button type="button" onClick={exportPowerBIJson}>{ui.exportJson}</button>
        <button type="button" className="primary" onClick={insertGlobalReport}>{ui.insertGlobalReport}</button>
        <input ref={fileRef} type="file" accept=".csv,.txt,.xlsx,.xls,.doc,.docx" onChange={importFile} hidden />
      </div>

      {message ? <div className="message">{message}</div> : null}

      <div className="filters">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={ui.searchPlaceholder} />
        <select value={filter} onChange={(event) => setFilter(event.target.value)}>
          <option value="all">{ui.allDimensions}</option>
          {QUESTIONNAIRE_DIMENSIONS.map((dimension) => (
            <option key={dimension.key} value={dimension.key}>{dimensionLabel(dimension.key, uiLang)}</option>
          ))}
        </select>
        <select value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)}>
          <option value="all">{ui.allSources}</option>
          {QUESTIONNAIRE_SOURCES.map((source) => (
            <option key={source.key} value={source.key}>{sourceLabel(source.key, uiLang)}</option>
          ))}
        </select>
      </div>

      <div className="table">
        <div className="thead">
          <span>{ui.dimension}</span>
          <span>{ui.question}</span>
          <span>{ui.source}</span>
          <span>{ui.score}</span>
          <span>{ui.risk}</span>
          <span>{ui.comment}</span>
          <span>{ui.actions}</span>
        </div>

        {visibleRows.map((row) => (
          <div className="trow" key={row.id}>
            <select value={row.dimension} onChange={(event) => updateRow(row.id, "dimension", event.target.value)}>
              {QUESTIONNAIRE_DIMENSIONS.map((dimension) => (
                <option key={dimension.key} value={dimension.key}>{dimensionLabel(dimension.key, uiLang)}</option>
              ))}
            </select>

            <textarea value={localizeText(row.item, uiLang)} onChange={(event) => updateRow(row.id, "item", event.target.value)} />

            <select value={row.source} onChange={(event) => updateRow(row.id, "source", event.target.value)}>
              {QUESTIONNAIRE_SOURCES.map((source) => (
                <option key={source.key} value={source.key}>{sourceLabel(source.key, uiLang)}</option>
              ))}
            </select>

            <input type="number" min="0" max="5" step="1" value={row.score} onChange={(event) => updateRow(row.id, "score", event.target.value)} />

            <strong className={`risk ${riskClass(row.score)}`}>{riskLabel(row.score, uiLang)}</strong>

            <textarea
              value={localizeText(row.comment, uiLang)}
              onChange={(event) => updateRow(row.id, "comment", event.target.value)}
              placeholder={ui.commentPlaceholder}
            />

            <button type="button" className="delete" onClick={() => removeRow(row.id)} title={ui.deleteRow} aria-label={ui.deleteRow}>×</button>
          </div>
        ))}
      </div>

      <style jsx>{`
        .qpro{display:grid;gap:18px;color:#fff;padding:8px}
        .context-card{border-radius:24px;padding:18px;background:linear-gradient(135deg,rgba(12,18,30,.94),rgba(38,18,44,.88));border:1px solid rgba(215,255,54,.20);box-shadow:0 20px 70px rgba(0,0,0,.18)}
        .context-head{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;flex-wrap:wrap}
        .context-state{align-self:center;padding:8px 12px;border-radius:999px;background:rgba(215,255,54,.12);border:1px solid rgba(215,255,54,.24);color:#d7ff36;font-size:12px;font-weight:900}
        .context-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-top:14px}
        .context-grid div{border-radius:18px;padding:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.10)}
        .context-grid span{display:block;color:rgba(255,255,255,.52);font-size:11px;font-weight:850}
        .context-grid strong{display:block;margin-top:6px;color:#d7ff36;font-size:14px;line-height:1.35}
        .analyzer-card{display:grid;gap:18px;border-radius:26px;padding:20px;background:linear-gradient(135deg,rgba(11,15,22,.96),rgba(18,28,40,.92) 48%,rgba(139,92,246,.10));border:1px solid rgba(131,231,255,.16);box-shadow:0 24px 74px rgba(0,0,0,.22)}
        .analyzer-head{display:flex;justify-content:space-between;gap:18px;align-items:flex-start;flex-wrap:wrap}
        .significance-card{display:grid;gap:10px;min-width:280px;padding:14px 16px;border-radius:20px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.10)}
        .significance-card strong{color:#d7ff36}
        .significance-list{display:flex;gap:8px;flex-wrap:wrap}
        .significance-list span{padding:6px 10px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.10);font-size:11px;color:rgba(255,255,255,.78)}
        .analyzer-kpis{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}
        .analyzer-kpi,.analyzer-panel,.insight-panel{border-radius:22px;padding:16px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.10);box-shadow:0 18px 48px rgba(0,0,0,.16)}
        .analyzer-kpi span{display:block;color:rgba(255,255,255,.52);font-size:12px;font-weight:850}
        .analyzer-kpi strong{display:block;margin-top:8px;color:#d7ff36;font-size:24px;line-height:1}
        .analyzer-grid,.insight-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
        .insight-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
        .distribution-list,.rank-list{display:grid;gap:10px}
        .distribution-row,.rank-row{display:grid;gap:8px;padding:12px 0;border-top:1px solid rgba(255,255,255,.08)}
        .distribution-row:first-child,.rank-row:first-child{border-top:0;padding-top:0}
        .distribution-row span,.rank-row strong{font-size:13px}
        .distribution-row small,.rank-row span,.rank-meta small{color:rgba(255,255,255,.62);line-height:1.5}
        .distribution-track{height:10px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden}
        .distribution-track i{display:block;height:100%;border-radius:inherit}
        .distribution-track i.none{background:rgba(148,163,184,.55)}
        .distribution-track i.low{background:#34c759}
        .distribution-track i.moderate{background:#ffd60a}
        .distribution-track i.high{background:#ff9500}
        .distribution-track i.critical{background:#ff6b6b}
        .rank-row{grid-template-columns:minmax(0,1fr) minmax(160px,220px);align-items:start}
        .rank-row span{display:block;margin-top:4px}
        .rank-meta{display:grid;gap:4px;justify-items:start}
        .rank-meta b{color:#d7ff36;font-size:12px}
        .empty-analyzer{border-radius:20px;padding:18px;background:rgba(255,255,255,.04);border:1px dashed rgba(255,255,255,.18);color:rgba(255,255,255,.72)}
        .hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(320px,440px);gap:18px;align-items:stretch}
        .hero-top{display:flex;justify-content:space-between;gap:18px;align-items:flex-start;flex-wrap:wrap}
        .lang-switch{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end}
        .lang-label,.lang-support{color:rgba(255,255,255,.62);font-size:12px;font-weight:800}
        .lang-support{letter-spacing:.08em}
        .lang-pill{min-width:52px}
        .eyebrow{margin:0;color:#d7ff36;font-size:12px;font-weight:950;letter-spacing:.10em}
        h1{margin:10px 0;font-size:clamp(34px,5vw,64px);line-height:.92;background:linear-gradient(90deg,#fff,#d7ff36,#8b5cf6);-webkit-background-clip:text;color:transparent}
        h2,h3{margin:0 0 10px}
        p,li{color:rgba(255,255,255,.68);line-height:1.6}
        .summary{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
        .summary div,.schema-card,.panel,.bi-table-card,.dimension-card{border-radius:24px;padding:18px;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.12);box-shadow:0 20px 70px rgba(0,0,0,.18)}
        .summary span{display:block;color:rgba(255,255,255,.52);font-size:12px;font-weight:850}
        .summary strong{display:block;margin-top:6px;color:#d7ff36;font-size:19px}
        .schema-card{display:grid;grid-template-columns:minmax(0,1fr) minmax(330px,460px);gap:18px;align-items:center}
        .star-schema{position:relative;min-height:280px;border-radius:28px;background:radial-gradient(circle at center,rgba(215,255,54,.12),transparent 28%),rgba(0,0,0,.18);border:1px solid rgba(215,255,54,.16)}
        .fact,.dim{position:absolute;display:grid;place-items:center;text-align:center;border-radius:18px;padding:10px;font-size:12px;font-weight:950}
        .fact{left:50%;top:50%;width:170px;height:74px;transform:translate(-50%,-50%);color:#10150c;background:#d7ff36;box-shadow:0 0 34px rgba(215,255,54,.22)}
        .fact small{display:block;margin-top:4px;font-size:10px;color:rgba(16,21,12,.78)}
        .dim{width:125px;height:54px;color:rgba(255,255,255,.92);background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14)}
        .d1{left:22px;top:22px}.d2{right:22px;top:22px}.d3{left:22px;bottom:22px}.d4{right:22px;bottom:22px}
        .analytics-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
        .bi-table{overflow:auto;border-radius:18px;border:1px solid rgba(255,255,255,.10)}
        .bi-head,.bi-row{min-width:980px;display:grid;grid-template-columns:210px 190px 280px minmax(260px,1fr);gap:12px;padding:12px;align-items:start}
        .bi-head{color:#d7ff36;font-size:12px;font-weight:950;background:rgba(7,10,5,.86);text-transform:uppercase;letter-spacing:.06em}
        .bi-row{border-top:1px solid rgba(255,255,255,.08)}
        .bi-row strong{color:#d7ff36}
        code{color:rgba(255,255,255,.78);white-space:normal}
        .dimension-bars{display:grid;gap:10px}
        .bar-row{display:grid;grid-template-columns:180px minmax(0,1fr) 120px;gap:10px;align-items:center}
        .bar-row span{color:rgba(255,255,255,.76);font-size:12px;font-weight:850}
        .bar-track{height:12px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden}
        .bar-track i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#34c759,#ffd60a,#ff9500,#ff3b30)}
        .bar-meta{display:grid;gap:3px;justify-items:start}
        .bar-row b{color:#d7ff36;font-size:12px}
        .bar-row small{color:rgba(255,255,255,.56);font-size:10px}
        .toolbar,.filters{display:flex;flex-wrap:wrap;gap:10px;padding:12px;border-radius:24px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.10)}
        .filters input{min-width:260px;flex:1}
        button,select,input,textarea{font-family:inherit}
        button{min-height:40px;border-radius:999px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.055);color:rgba(255,255,255,.86);padding:0 14px;font-weight:900;cursor:pointer;transition:.18s ease}
        button:hover,button.active{color:#10150c;background:#d7ff36;border-color:#d7ff36}
        button.primary{color:#10150c;background:#d7ff36;border-color:#d7ff36}
        .message{border-radius:18px;padding:12px 14px;color:#d7ff36;background:rgba(215,255,54,.08);border:1px solid rgba(215,255,54,.22);font-weight:850}
        .table{overflow:auto;border-radius:26px;border:1px solid rgba(255,255,255,.10);background:rgba(0,0,0,.18)}
        .thead,.trow{min-width:1280px;display:grid;grid-template-columns:180px 360px 190px 80px 130px minmax(280px,1fr) 72px;gap:10px;align-items:center;padding:12px}
        .thead{position:sticky;top:0;z-index:2;background:rgba(7,10,5,.94);color:#d7ff36;font-size:12px;font-weight:950;text-transform:uppercase;letter-spacing:.06em}
        .trow{border-top:1px solid rgba(255,255,255,.07)}
        select,input,textarea{width:100%;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#fff;padding:10px 12px;outline:none;direction:inherit;text-align:start}
        option{color:#111}
        textarea{min-height:54px;resize:vertical}
        .risk{min-height:34px;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;font-size:12px;border:1px solid rgba(255,255,255,.12);padding:0 10px;text-align:center}
        .none,.low{color:#34c759;background:rgba(52,199,89,.10)}
        .moderate{color:#ffd60a;background:rgba(255,214,10,.10)}
        .high{color:#ff9500;background:rgba(255,149,0,.12)}
        .critical{color:#ff6b6b;background:rgba(255,59,48,.12)}
        .delete{width:42px;height:42px;padding:0;color:#ffb4b4;background:rgba(255,59,48,.10);border-color:rgba(255,120,120,.24)}
        .rtl,.rtl *{text-align:right}
        .rtl .lang-switch,.rtl .toolbar,.rtl .filters{justify-content:flex-start}
        .rtl .bar-meta{justify-items:end}
        .rtl .rank-meta{justify-items:end}
        .ltr,.ltr *{text-align:left}
        .thead span,.trow strong,.delete{text-align:center}
        @media (max-width:1280px){.analyzer-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}.analyzer-grid{grid-template-columns:1fr}.rank-row{grid-template-columns:1fr}}
        @media (max-width:1100px){.context-grid,.hero,.schema-card,.analytics-grid,.insight-grid{grid-template-columns:1fr}}
        @media (max-width:980px){.summary,.analyzer-kpis{grid-template-columns:1fr}.bar-row{grid-template-columns:1fr}}
      `}</style>
    </section>
  );
}











