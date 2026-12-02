"use client";

import { useState } from "react";
import QuestionnaireScientificWorkbench from "../components/QuestionnaireScientificWorkbench";
import QuestionnaireFourLanguageBuilder from "../components/QuestionnaireFourLanguageBuilder";

const PAGE_I18N = {
  fr: {
    dir: "ltr",
    kicker: "SBM Tunisie · Questionnaire 4 langues · TMS/RPS",
    title: "Questionnaire ergonomique multilingue actif",
    questionnaireTab: "Questionnaire 4 langues",
    modelsTab: "Modèles scientifiques",
  },
  en: {
    dir: "ltr",
    kicker: "SBM Tunisia · 4-language questionnaire · MSD/PSR",
    title: "Active multilingual ergonomic questionnaire",
    questionnaireTab: "4-language questionnaire",
    modelsTab: "Scientific models",
  },
  ar: {
    dir: "rtl",
    kicker: "SBM تونس · استبيان 4 لغات · اضطرابات عضلية ومخاطر نفسية اجتماعية",
    title: "الاستبيان الإرغونومي متعدد اللغات",
    questionnaireTab: "استبيان 4 لغات",
    modelsTab: "النماذج العلمية",
  },
  tn: {
    dir: "rtl",
    kicker: "SBM تونس · استبيان 4 لغات · TMS/RPS",
    title: "الاستبيان الإرغونومي متعدد اللغات",
    questionnaireTab: "استبيان 4 لغات",
    modelsTab: "المودالات العلمية",
  },
};

export default function QuestionnairePage() {
  const [tab, setTab] = useState("questionnaire");
  const [lang, setLang] = useState("fr");
  const pageText = PAGE_I18N[lang] || PAGE_I18N.fr;

  return (
    <main
      dir={pageText.dir}
      style={{
        minHeight: "100vh",
        padding: 22,
        color: "#172033",
        fontFamily: "Inter, system-ui, sans-serif",
        background:
          "radial-gradient(circle at top left, rgba(205,222,255,.75), transparent 34%), linear-gradient(135deg, #f8f5ec 0%, #f3efe4 52%, #fbfaf6 100%)",
      }}
    >
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          marginBottom: 22,
          padding: 18,
          borderRadius: 26,
          border: "1px solid rgba(23,32,51,.12)",
          background: "rgba(248,245,236,.88)",
          backdropFilter: "blur(18px)",
          boxShadow: "0 18px 55px rgba(23,32,51,.12)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 16,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 950,
                color: "#5d6472",
                letterSpacing: ".12em",
                textTransform: "uppercase",
              }}
            >
              {pageText.kicker}
            </div>

            <h1
              style={{
                margin: "7px 0 0",
                fontSize: "clamp(25px, 3.5vw, 44px)",
                lineHeight: 1,
                letterSpacing: "-.05em",
                color: "#111827",
              }}
            >
              {pageText.title}
            </h1>
          </div>

          <nav
            style={{
              display: "flex",
              gap: 8,
              padding: 6,
              borderRadius: 18,
              background: "rgba(255,255,255,.65)",
              border: "1px solid rgba(23,32,51,.10)",
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              onClick={() => setTab("questionnaire")}
              style={tabButton(tab === "questionnaire")}
            >
              {pageText.questionnaireTab}
            </button>

            <button
              type="button"
              onClick={() => setTab("models")}
              style={tabButton(tab === "models")}
            >
              {pageText.modelsTab}
            </button>
          </nav>
        </div>
      </header>

      {tab === "questionnaire" && <QuestionnaireFourLanguageBuilder lang={lang} onLangChange={setLang} />}
      {tab === "models" && <QuestionnaireScientificWorkbench />}
    </main>
  );
}

function tabButton(active) {
  return {
    border: "0",
    cursor: "pointer",
    padding: "11px 14px",
    borderRadius: 14,
    fontWeight: 950,
    color: active ? "#fff" : "#172033",
    background: active ? "#172033" : "transparent",
    boxShadow: active ? "0 10px 24px rgba(23,32,51,.18)" : "none",
  };
}
