"use client";

import MultilingualQuestionnaireVisualReportSBM from "../../src/modules/report-studio-a4-sbm/MultilingualQuestionnaireVisualReportSBM";

export default function QuestionnaireBiPage() {
  return (
    <main style={{ background: "#e5e7eb", minHeight: "100vh", padding: 24 }}>
      <div style={{ maxWidth: 1180, margin: "0 auto 18px", padding: 18, borderRadius: 24, background: "#111827", color: "white" }}>
        <p style={{ margin: 0, fontSize: 12, letterSpacing: ".12em", textTransform: "uppercase", opacity: .75 }}>
          Route directe de test
        </p>
        <h1 style={{ margin: "8px 0 0", fontSize: 32 }}>
          Questionnaire BI multilingue visible
        </h1>
        <p style={{ margin: "8px 0 0", opacity: .8 }}>
          Si cette page s'affiche, le module fonctionne. Le problème vient uniquement de l’intégration dans ReportStudioA4SBM.
        </p>
      </div>

      <MultilingualQuestionnaireVisualReportSBM />
    </main>
  );
}
