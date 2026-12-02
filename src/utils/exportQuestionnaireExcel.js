export async function exportQuestionnaireExcel({
  operatorInfo = {},
  questions = [],
  answers = {},
  filenamePrefix = "Questionnaire_TMS",
} = {}) {
  const XLSX = await import("xlsx");

  const operatorRows = [
    ["Champ", "Valeur"],
    ["Nom", operatorInfo.lastName || ""],
    ["Prénom", operatorInfo.firstName || ""],
    ["Matricule", operatorInfo.matricule || ""],
    ["Poste", operatorInfo.station || ""],
    ["Atelier", operatorInfo.workshop || ""],
    ["Ancienneté", operatorInfo.seniority || ""],
    ["Shift", operatorInfo.shift || ""],
    ["Date", operatorInfo.date || new Date().toLocaleDateString("fr-FR")],
  ];

  const answerRows = questions.map((q, index) => {
    const value = answers?.[q.id];
    const numeric = Number(value ?? "");

    return {
      N: index + 1,
      Dimension: q.dimension || q.category || "Questionnaire",
      Question_FR: q.fr || q.question || q.label || "",
      Question_AR: q.ar || "",
      Question_TN: q.tn || "",
      Reponse: Number.isFinite(numeric) ? numeric : "",
      Niveau:
        numeric === 0 ? "Aucun / faible" :
        numeric === 1 ? "Léger" :
        numeric === 2 ? "Modéré" :
        numeric === 3 ? "Élevé" : "",
    };
  });

  const answered = answerRows.filter((row) => row.Reponse !== "");
  const total = answered.reduce((sum, row) => sum + Number(row.Reponse || 0), 0);
  const max = answered.length * 3;
  const score100 = max > 0 ? Math.round((total / max) * 100) : 0;

  const summaryRows = [
    ["Indicateur", "Valeur"],
    ["Questions répondues", answered.length],
    ["Score brut", total],
    ["Score /100", score100],
    [
      "Interprétation",
      score100 >= 75 ? "Risque élevé" :
      score100 >= 50 ? "Risque modéré" :
      score100 >= 25 ? "Risque faible à surveiller" :
      "Risque faible",
    ],
    ["Export généré le", new Date().toLocaleString("fr-FR")],
  ];

  const workbook = XLSX.utils.book_new();
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  const wsOperator = XLSX.utils.aoa_to_sheet(operatorRows);
  const wsAnswers = XLSX.utils.json_to_sheet(answerRows);

  wsSummary["!cols"] = [{ wch: 28 }, { wch: 36 }];
  wsOperator["!cols"] = [{ wch: 24 }, { wch: 42 }];
  wsAnswers["!cols"] = [
    { wch: 6 },
    { wch: 22 },
    { wch: 60 },
    { wch: 60 },
    { wch: 60 },
    { wch: 12 },
    { wch: 22 },
  ];

  XLSX.utils.book_append_sheet(workbook, wsSummary, "Synthèse");
  XLSX.utils.book_append_sheet(workbook, wsOperator, "Opératrice");
  XLSX.utils.book_append_sheet(workbook, wsAnswers, "Réponses");

  const safeName = `${operatorInfo.lastName || "questionnaire"}_${operatorInfo.firstName || "tms"}`
    .replace(/[\\/:*?"<>|]/g, "_");

  XLSX.writeFile(workbook, `${filenamePrefix}_${safeName}.xlsx`);
}
