function safeText(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

function csvEscape(value) {
  const text = safeText(value);
  return `"${text.replace(/"/g, '""')}"`;
}

function getQuestionText(question) {
  return (
    question?.fr ||
    question?.question_fr ||
    question?.question ||
    question?.label ||
    question?.title ||
    ""
  );
}

function getQuestionArabic(question) {
  return question?.ar || question?.question_ar || "";
}

function getQuestionTunisian(question) {
  return question?.tn || question?.question_tn || "";
}

function getAnswerValue(answers, question) {
  const id = question?.id ?? question?.key ?? question?.code;
  if (!id) return "";
  return answers?.[id] ?? "";
}

function getLevel(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "";
  if (n <= 0) return "Aucun / faible";
  if (n === 1) return "Léger";
  if (n === 2) return "Modéré";
  if (n >= 3) return "Élevé";
  return "";
}

export function buildQuestionnaireRows({ operatorInfo = {}, questions = [], answers = {} } = {}) {
  const safeQuestions = Array.isArray(questions) ? questions : [];

  return safeQuestions.map((question, index) => {
    const answer = getAnswerValue(answers, question);

    return {
      N: index + 1,
      Dimension: question?.dimension || question?.category || question?.domain || "Questionnaire",
      Question_FR: getQuestionText(question),
      Question_AR: getQuestionArabic(question),
      Question_TN: getQuestionTunisian(question),
      Reponse: answer,
      Niveau: getLevel(answer),
      Operatrice: [operatorInfo?.firstName, operatorInfo?.lastName].filter(Boolean).join(" "),
      Matricule: operatorInfo?.matricule || "",
      Poste: operatorInfo?.station || operatorInfo?.poste || "",
      Atelier: operatorInfo?.workshop || operatorInfo?.atelier || "",
      Date: operatorInfo?.date || new Date().toLocaleDateString("fr-FR"),
    };
  });
}

export function exportQuestionnaireCsv({ operatorInfo = {}, questions = [], answers = {}, filename = "questionnaire_tms.csv" } = {}) {
  const rows = buildQuestionnaireRows({ operatorInfo, questions, answers });

  const columns = [
    "N",
    "Dimension",
    "Question_FR",
    "Question_AR",
    "Question_TN",
    "Reponse",
    "Niveau",
    "Operatrice",
    "Matricule",
    "Poste",
    "Atelier",
    "Date",
  ];

  const csv = [
    columns.map(csvEscape).join(";"),
    ...rows.map((row) => columns.map((col) => csvEscape(row[col])).join(";")),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function exportQuestionnaireExcel({ operatorInfo = {}, questions = [], answers = {}, filename = "questionnaire_tms.xlsx" } = {}) {
  const XLSX = await import("xlsx");

  const rows = buildQuestionnaireRows({ operatorInfo, questions, answers });

  const answeredRows = rows.filter((row) => row.Reponse !== "" && row.Reponse != null);
  const total = answeredRows.reduce((sum, row) => sum + Number(row.Reponse || 0), 0);
  const max = answeredRows.length * 3;
  const score100 = max > 0 ? Math.round((total / max) * 100) : 0;

  const interpretation =
    score100 >= 75 ? "Risque élevé" :
    score100 >= 50 ? "Risque modéré" :
    score100 >= 25 ? "Risque faible à surveiller" :
    "Risque faible";

  const summaryRows = [
    ["Indicateur", "Valeur"],
    ["Questions répondues", answeredRows.length],
    ["Score brut", total],
    ["Score /100", score100],
    ["Interprétation", interpretation],
    ["Export généré le", new Date().toLocaleString("fr-FR")],
  ];

  const operatorRows = [
    ["Champ", "Valeur"],
    ["Nom", operatorInfo?.lastName || ""],
    ["Prénom", operatorInfo?.firstName || ""],
    ["Matricule", operatorInfo?.matricule || ""],
    ["Poste", operatorInfo?.station || operatorInfo?.poste || ""],
    ["Atelier", operatorInfo?.workshop || operatorInfo?.atelier || ""],
    ["Ancienneté", operatorInfo?.seniority || ""],
    ["Shift", operatorInfo?.shift || ""],
    ["Date", operatorInfo?.date || new Date().toLocaleDateString("fr-FR")],
  ];

  const workbook = XLSX.utils.book_new();

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  const wsOperator = XLSX.utils.aoa_to_sheet(operatorRows);
  const wsAnswers = XLSX.utils.json_to_sheet(rows);

  wsSummary["!cols"] = [{ wch: 30 }, { wch: 42 }];
  wsOperator["!cols"] = [{ wch: 24 }, { wch: 42 }];
  wsAnswers["!cols"] = [
    { wch: 6 },
    { wch: 24 },
    { wch: 70 },
    { wch: 70 },
    { wch: 70 },
    { wch: 12 },
    { wch: 22 },
    { wch: 28 },
    { wch: 18 },
    { wch: 24 },
    { wch: 24 },
    { wch: 18 },
  ];

  XLSX.utils.book_append_sheet(workbook, wsSummary, "Synthèse");
  XLSX.utils.book_append_sheet(workbook, wsOperator, "Opératrice");
  XLSX.utils.book_append_sheet(workbook, wsAnswers, "Réponses");

  XLSX.writeFile(workbook, filename);
}
