      style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                      gap: 8,
                    }}
                  >
                    {options.map((option, optionIndex) => {
                      const active = current === optionIndex;
                      const score = Math.round(
                        (scoreQuestion(question, optionIndex) / 3) * 100
                      );
                      const meta = questionnaireLevelMeta(score, t);

                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              [question.id]: optionIndex,
                            }))
                          }
                          style={{
                            border: active
                              ? `2px solid ${meta.color}`
                              : "1px solid #dbe4f0",
                            background: active ? meta.bg : "#f8fafc",
                            color: active ? meta.color : "#17243d",
                            borderRadius: 14,
                            padding: "10px 8px",
                            fontWeight: 850,
                            cursor: "pointer",
                            minHeight: 54,
                          }}
                        >
                          <div>{option}</div>
                          <div style={{ marginTop: 4, fontSize: 11 }}>
                            {score}/100
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </ShellCard>

        <ShellCard
          title="Signaux prioritaires"
          subtitle="Items critiques ÃƒÆ’Ã‚Â  discuter en entretien et ÃƒÆ’Ã‚Â  croiser avec la vidÃƒÆ’Ã‚Â©o."
        >
          <div style={{ display: "grid", gap: 10 }}>
            {result.prioritySignals.length ? (
              result.prioritySignals.map((question) => (
                <div
                  key={question.id}
                  style={{
                    border: "1px solid #fecaca",
                    background: "#fff7f7",
                    borderRadius: 16,
                    padding: 12,
                    color: "#17243d",
                  }}
                >
                  <strong style={{ color: "#991b1b" }}>
                    {question.dimension} Ãƒâ€šÃ‚Â· {question.pct}/100
                  </strong>
                  <div style={{ marginTop: 6 }}>
                    {question[lang] || question.fr}
                  </div>
                </div>
              ))
            ) : (
              <div style={{ color: "#475569" }}>
                Aucun signal prioritaire dÃƒÆ’Ã‚Â©tectÃƒÆ’Ã‚Â© pour le moment.
              </div>
            )}
          </div>
        </ShellCard>

        <ShellCard
          title="Photos & vidÃƒÆ’Ã‚Â©os de dÃƒÆ’Ã‚Â©monstration"
          subtitle="Supports visuels pour expliquer TMS, posture, fatigue et prescrit/rÃƒÆ’Ã‚Â©el."
        >
          <QuestionnaireMediaEvidencePanel />
        </ShellCard>
      </div>
    </DesktopPageFrame>
  );
}

function toCsv(rows = []) {
  const cols = Array.from(
    rows.reduce((set, row) => {
      Object.keys(row || {}).forEach((key) => set.add(key));
      return set;
    }, new Set())
  );

  const esc = (value) => {
    const text = String(value ?? "");
    return `"${text.replace(/"/g, '""')}"`;
  };

  return [cols.join(","), ...rows.map((row) => cols.map((col) => esc(row[col])).join(","))].join("\n");
}

function downloadTextFile(filename, content, mime = "text/plain;charset=utf-8") {
  if (typeof window === "undefined") return;
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function QuestionnairePowerBIPanel({ P, analysis }) {
  return (
    <div style={{ borderRadius: 18, background: P.paper, border: `1px solid ${P.border}`, padding: 16 }}>
      <div style={{ fontWeight: 900, color: P.ink, marginBottom: 8 }}>
        Power BI - dataset questionnaire
      </div>

      <div style={{ color: P.muted, fontSize: 12, lineHeight: 1.7, marginBottom: 12 }}>
        Export structurÃƒÆ’Ã‚Â© pour Power BI : lignes de questions, scores par famille, scores par dimension,
        opÃƒÆ’Ã‚Â©ratrice/opÃƒÆ’Ã‚Â©rateur, poste, atelier, shift et date. ÃƒÆ’Ã¢â€šÂ¬ importer dans Power BI Desktop via CSV ou JSON.
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <SmallButton
          P={P}
          onClick={() =>
            downloadTextFile(
              "questionnaire_powerbi_dataset.csv",
              toCsv(analysis.powerBiRows),
              "text/csv;charset=utf-8"
            )
          }
        >
          TÃƒÆ’Ã‚Â©lÃƒÆ’Ã‚Â©charger CSV Power BI
        </SmallButton>

        <SmallButton
          P={P}
          onClick={() =>
            downloadTextFile(
              "questionnaire_powerbi_dataset.json",
              JSON.stringify(analysis.powerBiRows, null, 2),
              "application/json;charset=utf-8"
            )
          }
        >
          TÃƒÆ’Ã‚Â©lÃƒÆ’Ã‚Â©charger JSON Power BI
        </SmallButton>
      </div>

      <div style={{ marginTop: 14, overflow: "auto", border: `1px solid ${P.border}`, borderRadius: 12 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
          <thead>
            <tr style={{ background: P.card }}>
              {["operator_name", "station", "question_type", "dimension", "score_0_100", "completion_rate"].map((col) => (
                <th key={col} style={{ padding: 8, color: P.muted, textAlign: "left", borderBottom: `1px solid ${P.border}` }}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {analysis.powerBiRows.slice(0, 12).map((row, index) => (
              <tr key={index}>
                {["operator_name", "station", "question_type", "dimension", "score_0_100", "completion_rate"].map((col) => (
                  <td key={col} style={{ padding: 8, color: P.ink, borderBottom: `1px solid ${P.border}` }}>
                    {row[col] ?? ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================================================
   EXPERT ERGONOMICS QUESTIONNAIRE ENGINE
   Adds scientific scoring without deleting your questionnaire.
   ============================================================ */

function clampScore(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(value || 0)));
}

function scoreToBand(score) {
  if (score >= 75) return { label: "TrÃƒÆ’Ã‚Â¨s ÃƒÆ’Ã‚Â©levÃƒÆ’Ã‚Â©", tone: "CRITICAL" };
  if (score >= 55) return { label: "ÃƒÆ’Ã¢â‚¬Â°levÃƒÆ’Ã‚Â©", tone: "HIGH" };
  if (score >= 30) return { label: "ModÃƒÆ’Ã‚Â©rÃƒÆ’Ã‚Â©", tone: "MEDIUM" };
  return { label: "Faible", tone: "LOW" };
}

function computeDimensionScores(questions, answers) {
  const groups = {};

  questions.forEach((q) => {
    const key = q.dimension || q.type || "Global";
    groups[key] = groups[key] || { total: 0, max: 0, answered: 0, items: [] };

    if (answers[q.id] != null) {
      const raw = scoreQuestion(q, answers[q.id]);
      const pct = Math.round((raw / 3) * 100);

      groups[key].total += raw;
      groups[key].max += 3;
      groups[key].answered += 1;
      groups[key].items.push({ ...q, raw, pct });
    }
  });

  return Object.entries(groups).map(([dimension, data]) => ({
    dimension,
    score: data.max ? Math.round((data.total / data.max) * 100) : 0,
    answered: data.answered,
    criticalItems: data.items.filter((i) => i.pct >= 67),
  }));
}

function inferBodySegments(questions, answers) {
  const map = {
    "Poignet / main": ["wrist", "finger", "grip", "main", "poignet", "doigts"],
    "ÃƒÆ’Ã¢â‚¬Â°paule / cou": ["shoulder", "neck", "ÃƒÆ’Ã‚Â©paule", "cou"],
    "Dos / tronc": ["back", "trunk", "dos", "tronc"],
    "Jambes / station": ["lower_limb", "legs", "jambes", "debout", "assis"],
  };

  return Object.entries(map)
    .map(([segment, keywords]) => {
      const related = questions.filter((q) =>
        keywords.some((k) => String(q.id).toLowerCase().includes(k))
      );

      const answered = related.filter((q) => answers[q.id] != null);

      const score = answered.length
        ? Math.round(
            (answered.reduce((sum, q) => sum + scoreQuestion(q, answers[q.id]), 0) /
              (answered.length * 3)) *
              100
          )
        : 0;

      return {
        segment,
        score,
        band: scoreToBand(score).label,
      };
    })
    .sort((a, b) => b.score - a.score);
}

function estimateErgonomicIndices({ globalScore, dimensions, segments }) {
  const tms = dimensions.find((d) => d.dimension === "TMS")?.score || 0;
  const org = dimensions.find((d) => d.dimension === "Organisation")?.score || 0;
  const fatigue = dimensions.find((d) => d.dimension === "Fatigue")?.score || 0;
  const rps = dimensions.find((d) => d.dimension === "RPS")?.score || 0;

  const wrist = segments.find((s) => s.segment.includes("Poignet"))?.score || 0;
  const shoulder = segments.find((s) => s.segment.includes("ÃƒÆ’Ã¢â‚¬Â°paule"))?.score || 0;
  const back = segments.find((s) => s.segment.includes("Dos"))?.score || 0;

  const rula = Math.min(7, Math.max(1, Math.round((wrist * 0.35 + shoulder * 0.4 + tms * 0.25) / 14)));
  const reba = Math.min(15, Math.max(1, Math.round((back * 0.35 + tms * 0.3 + org * 0.2 + fatigue * 0.15) / 7)));
  const ocra = Number(((wrist * 0.45 + org * 0.25 + fatigue * 0.3) / 25).toFixed(1));
  const fatigueDrift = clampScore(Math.round(fatigue * 0.55 + org * 0.2 + rps * 0.25));
  const composite = clampScore(Math.round(globalScore * 0.45 + tms * 0.25 + fatigue * 0.15 + rps * 0.15));

  return {
    rula,
    reba,
    ocra,
    fatigueDrift,
    composite,
    compositeBand: scoreToBand(composite).label,
  };
}

function analyzeQuestionnaireResultsUltra({ answers, questions, operatorInfo, questionnaireType }) {
  const answered = questions.filter((q) => answers[q.id] != null);
  const globalScore = answered.length
    ? Math.round(
        (answered.reduce((sum, q) => sum + scoreQuestion(q, answers[q.id]), 0) /
          (answered.length * 3)) *
          100
      )
    : 0;

  const dimensions = computeDimensionScores(questions, answers);
  const segments = inferBodySegments(questions, answers);
  const indices = estimateErgonomicIndices({ globalScore, dimensions, segments });

  const priorityActions = [
    indices.composite >= 55 && "Observer la tÃƒÆ’Ã‚Â¢che rÃƒÆ’Ã‚Â©elle en vidÃƒÆ’Ã‚Â©o et comparer avec la fiche prescrite.",
    segments[0]?.score >= 55 && `Prioriser le segment : ${segments[0].segment}.`,
    indices.fatigueDrift >= 55 && "Ajouter micro-pauses actives et suivi fatigue dÃƒÆ’Ã‚Â©but/fin de poste.",
    indices.rula >= 5 && "Analyser posture poignet/ÃƒÆ’Ã‚Â©paule/cou avec grille RULA.",
    indices.reba >= 7 && "Analyser tronc, manutention et contraintes globales avec grille REBA.",
    indices.ocra >= 3 && "Objectiver rÃƒÆ’Ã‚Â©pÃƒÆ’Ã‚Â©titivitÃƒÆ’Ã‚Â©, rÃƒÆ’Ã‚Â©cupÃƒÆ’Ã‚Â©ration et force avec logique OCRA.",
  ].filter(Boolean);

  return {
    generatedAt: new Date().toISOString(),
    questionnaireType,
    operatorInfo,
    globalScore,
    globalBand: scoreToBand(globalScore).label,
    completion: questions.length ? Math.round((answered.length / questions.length) * 100) : 0,
    dimensions,
    segments,
    indices,
    priorityActions,
    conclusion:
      indices.composite >= 75
        ? "Niveau dÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢alerte trÃƒÆ’Ã‚Â¨s ÃƒÆ’Ã‚Â©levÃƒÆ’Ã‚Â© : investigation ergonomique approfondie recommandÃƒÆ’Ã‚Â©e."
        : indices.composite >= 55
          ? "Niveau de risque ÃƒÆ’Ã‚Â©levÃƒÆ’Ã‚Â© : plan dÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢action prioritaire recommandÃƒÆ’Ã‚Â©."
          : indices.composite >= 30
            ? "Niveau modÃƒÆ’Ã‚Â©rÃƒÆ’Ã‚Â© : surveillance et corrections ciblÃƒÆ’Ã‚Â©es recommandÃƒÆ’Ã‚Â©es."
            : "Niveau faible : maintien des bonnes pratiques et suivi pÃƒÆ’Ã‚Â©riodique.",
  };
}

function ExpertQuestionnairePanel({ P, analysis }) {
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12 }}>
        <KPI P={P} title="Composite" value={`${analysis.indices.composite}/100`} color={scoreColor(P, analysis.indices.composite)} helper={analysis.indices.compositeBand} />
        <KPI P={P} title="RULA estimÃƒÆ’Ã‚Â©" value={analysis.indices.rula} color={scoreColor(P, analysis.indices.rula * 14)} helper="Indice probable" />
        <KPI P={P} title="REBA estimÃƒÆ’Ã‚Â©" value={analysis.indices.reba} color={scoreColor(P, analysis.indices.reba * 7)} helper="Indice probable" />
        <KPI P={P} title="OCRA estimÃƒÆ’Ã‚Â©" value={analysis.indices.ocra} color={scoreColor(P, analysis.indices.ocra * 25)} helper="RÃƒÆ’Ã‚Â©pÃƒÆ’Ã‚Â©titivitÃƒÆ’Ã‚Â©" />
        <KPI P={P} title="Fatigue drift" value={`${analysis.indices.fatigueDrift}/100`} color={scoreColor(P, analysis.indices.fatigueDrift)} helper="DÃƒÆ’Ã‚Â©rive probable" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <div style={{ border: `1px solid ${P.border}`, borderRadius: 18, background: P.paper, padding: 14 }}>
          <strong style={{ color: P.ink }}>Segments corporels prioritaires</strong>
          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            {analysis.segments.map((s) => (
              <Metric key={s.segment} P={P} label={s.segment} value={`${s.score}/100 Ãƒâ€šÃ‚Â· ${s.band}`} accent={scoreColor(P, s.score)} />
            ))}
          </div>
        </div>

        <div style={{ border: `1px solid ${P.border}`, borderRadius: 18, background: P.paper, padding: 14 }}>
          <strong style={{ color: P.ink }}>Actions prioritaires</strong>
          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            {analysis.priorityActions.length ? analysis.priorityActions.map((a, i) => (
              <div key={a} style={{ color: P.ink, lineHeight: 1.5 }}>
                <strong style={{ color: P.electric }}>{i + 1}.</strong> {a}
              </div>
            )) : (
              <div style={{ color: P.muted }}>Aucune action critique dÃƒÆ’Ã‚Â©tectÃƒÆ’Ã‚Â©e pour le moment.</div>
            )}
          </div>
        </div>
      </div>

      <div style={{ border: `1px solid ${P.border}`, borderRadius: 18, background: P.paper, padding: 14 }}>
        <strong style={{ color: P.ink }}>Conclusion ergonomique</strong>
        <p style={{ color: P.muted, lineHeight: 1.65 }}>{analysis.conclusion}</p>
      </div>
    </div>
  );
}

/* ============================================================
   QUESTIONNAIRE ANALYSIS ENGINE
   Fine interpretation + conclusions + tables + Power BI dataset
   ============================================================ */


function sanitizeFilePart(value) {
  return String(value || "")
    .trim()
    .replace(/[^\p{L}\p{N}_-]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "questionnaire";
}

function buildQuestionnairePayload({
  lang,
  questionnaireType,
  operatorInfo,
  globalScore,
  level,
  dict,
  dimensionScores,
  answers,
  visibleQuestions,
  questionnaireAnalysis,
}) {
  return {
    language: lang,
    questionnaireType,
    operatorInfo,
    globalScore,
    level: dict[level],
    dimensionScores,
    answers,
    answeredCount: visibleQuestions.filter((q) => answers[q.id] !== undefined).length,
    totalQuestions: visibleQuestions.length,
    unansweredQuestionIds: visibleQuestions
      .filter((q) => answers[q.id] === undefined)
      .map((q) => q.id),
    questionnaireAnalysis,
    generated_at: new Date().toISOString(),
  };
}

function validateQuestionnairePayload(payload, visibleQuestions, dict, lang) {
  const missingFields = [];
  const requiredOperatorFields = ["firstName", "lastName", "age", "matricule", "station", "workshop", "task", "date"];

  requiredOperatorFields.forEach((field) => {
    if (!String(payload.operatorInfo?.[field] ?? "").trim()) {
      missingFields.push(dict.fields?.[field] || field);
    }
  });

  const unanswered = visibleQuestions.filter((question) => payload.answers?.[question.id] === undefined);

  if (unanswered.length > 0) {
    missingFields.push(
      lang === "ar"
        ? `${unanswered.length} ÃƒËœÃ‚Â³ÃƒËœÃ‚Â¤ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ ÃƒËœÃ‚Â¯Ãƒâ„¢Ã‹â€ Ãƒâ„¢Ã¢â‚¬Â  ÃƒËœÃ‚Â¥ÃƒËœÃ‚Â¬ÃƒËœÃ‚Â§ÃƒËœÃ‚Â¨ÃƒËœÃ‚Â©`
        : lang === "tn"
          ? `${unanswered.length} souel mazelt ma jawbtech alih`
          : lang === "en"
            ? `${unanswered.length} unanswered question(s)`
            : `${unanswered.length} question(s) sans rÃƒÆ’Ã‚Â©ponse`
    );
  }

  return {
    isValid: missingFields.length === 0,
    missingFields,
  };
}

function downloadQuestionnaireTextFile(filename, content, mimeType = "text/plain;charset=utf-8") {
  if (typeof document === "undefined") return;

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function csvCell(value) {
  const text = value == null ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

function buildQuestionnaireCsv({ lang, operatorInfo, answers, visibleQuestions }) {
  const header = [
    "question_id",
    "dimension",
    "question_fr",
    "question_ar",
    "question_tn",
    "question_en",
    "selected_score_0_3",
    "selected_answer",
    "language",
    "operator_matricule",
    "operator_name",
    "station",
    "date",
  ];

  const safeLogo = String(logoDataUrl || "").startsWith("data:image/") ? logoDataUrl : "";
  const safeSignature = escapeHtml(evaluatorSignature || "");

  const rows = visibleQuestions.map((q) => {
    const selected = answers[q.id];
    const optionList = q.options?.[lang] || q.options?.fr || [];
    return [
      q.id,
      q.dimension,
      q.fr,
      q.ar,
      q.tn,
      q.en,
      selected == null ? "" : scoreQuestion(q, selected),
      selected == null ? "" : optionList[selected],
      lang,
      operatorInfo.matricule,
      `${operatorInfo.firstName || ""} ${operatorInfo.lastName || ""}`.trim(),
      operatorInfo.station,
      operatorInfo.date,
    ];
  });

  return [header, ...rows].map((row) => row.map(csvCell).join(";")).join("\n");
}

function buildExcelHtml({ payload, lang, answers, visibleQuestions }) {
  const escapeHtml = (value) =>
    String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const safeLogo = String(logoDataUrl || "").startsWith("data:image/") ? logoDataUrl : "";
  const safeSignature = escapeHtml(evaluatorSignature || "");

  const rows = visibleQuestions
    .map((q) => {
      const selected = answers[q.id];
      const optionList = q.options?.[lang] || q.options?.fr || [];
      return `
        <tr>
          <td>${escapeHtml(q.id)}</td>
          <td>${escapeHtml(q.dimension)}</td>
          <td>${escapeHtml(q.fr)}</td>
          <td>${escapeHtml(q.ar)}</td>
          <td>${escapeHtml(q.tn)}</td>
          <td>${escapeHtml(q.en)}</td>
          <td>${escapeHtml(selected == null ? "" : scoreQuestion(q, selected))}</td>
          <td>${escapeHtml(selected == null ? "" : optionList[selected])}</td>
        </tr>`;
    })
    .join("");

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: Arial, sans-serif; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #999; padding: 8px; vertical-align: top; }
    th { background: #eef2ff; }
  </style>
</head>
<body>
  <h2>Ergonomic questionnaire export</h2>
  <p><strong>Operator:</strong> ${escapeHtml(payload.operatorInfo.firstName)} ${escapeHtml(payload.operatorInfo.lastName)}</p>
  <p><strong>Score:</strong> ${escapeHtml(payload.globalScore)}/100 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â ${escapeHtml(payload.level)}</p>
  <p><strong>Generated:</strong> ${escapeHtml(payload.generated_at)}</p>
  <table>
    <thead>
      <tr>
        <th>ID</th><th>Dimension</th><th>FR</th><th>AR</th><th>TN</th><th>EN</th><th>Score 0-3</th><th>Answer</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;
}

function buildQuestionnairePdfHtml({ payload, lang, answers, visibleQuestions, logoDataUrl = "", evaluatorSignature = "" }) {
  const escapeHtml = (value) =>
    String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const dir = lang === "ar" ? "rtl" : "ltr";
  const title =
    lang === "ar"
      ? "ÃƒËœÃ‚ÂªÃƒâ„¢Ã¢â‚¬Å¡ÃƒËœÃ‚Â±Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â± ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚ÂªÃƒâ„¢Ã¢â‚¬Å¡Ãƒâ„¢Ã…Â Ãƒâ„¢Ã…Â Ãƒâ„¢Ã¢â‚¬Â¦ ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â£ÃƒËœÃ‚Â±ÃƒËœÃ‚ÂºÃƒâ„¢Ã‹â€ Ãƒâ„¢Ã¢â‚¬Â Ãƒâ„¢Ã‹â€ Ãƒâ„¢Ã¢â‚¬Â¦Ãƒâ„¢Ã…Â "
      : lang === "tn"
        ? "Rapport evaluation ergonomique"
        : lang === "en"
          ? "Ergonomic evaluation report"
          : "Rapport d'ÃƒÆ’Ã‚Â©valuation ergonomique";

  const safeLogo = String(logoDataUrl || "").startsWith("data:image/") ? logoDataUrl : "";
  const safeSignature = escapeHtml(evaluatorSignature || "");

  const rows = visibleQuestions
    .map((q, index) => {
      const selected = answers[q.id];
      const optionList = q.options?.[lang] || q.options?.fr || [];
      return `
        <tr>
          <td>${index + 1}</td>
          <td>${escapeHtml(q.dimension)}</td>
          <td>${escapeHtml(q[lang] || q.fr)}</td>
          <td>${escapeHtml(selected == null ? "" : `${scoreQuestion(q, selected)}/3`)}</td>
          <td>${escapeHtml(selected == null ? "" : optionList[selected])}</td>
        </tr>`;
    })
    .join("");

  const dimensions = (payload.dimensionScores || [])
    .map(
      (item) => `
        <tr>
          <td>${escapeHtml(item.dimension)}</td>
          <td>${escapeHtml(item.value)}/100</td>
        </tr>`
    )
    .join("");

  return `<!doctype html>
<html dir="${dir}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    body { font-family: Arial, "Segoe UI", sans-serif; color: #111827; line-height: 1.45; }
    h1 { font-size: 22px; margin: 0 0 8px; }
    .header { display: flex; align-items: center; justify-content: space-between; gap: 16px; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; margin-bottom: 14px; }
    .logo { max-width: 128px; max-height: 70px; object-fit: contain; }
    .signature { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-top: 26px; page-break-inside: avoid; }
    .signature-box { min-height: 72px; border: 1px solid #9ca3af; border-radius: 10px; padding: 10px; }
    h2 { font-size: 15px; margin: 20px 0 8px; }
    .meta { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 14px 0; }
    .box { border: 1px solid #d1d5db; border-radius: 10px; padding: 10px; background: #f9fafb; }
    .score { font-size: 28px; font-weight: 800; }
    table { border-collapse: collapse; width: 100%; margin-top: 8px; font-size: 11px; }
    th, td { border: 1px solid #d1d5db; padding: 6px; vertical-align: top; }
    th { background: #eef2ff; text-align: start; }
    .footer { margin-top: 18px; font-size: 10px; color: #6b7280; }
    @media print { .no-print { display: none; } }
  </style>
</head>
<body>
  <button class="no-print" onclick="window.print()" style="padding:10px 14px;margin-bottom:12px;border:1px solid #d1d5db;border-radius:8px;background:white;cursor:pointer;">Print / PDF</button>
  <div class="header">
    <div>
      <h1>${escapeHtml(title)}</h1>
      <div>${escapeHtml(payload.operatorInfo?.workshop || "")}</div>
    </div>
    ${safeLogo ? `<img class="logo" src="${safeLogo}" alt="Logo" />` : ""}
  </div>
  <div class="box">
    <div class="score">${escapeHtml(payload.globalScore)}/100</div>
    <div><strong>${escapeHtml(payload.level)}</strong></div>
    <div>${escapeHtml(payload.generated_at)}</div>
  </div>

  <h2>${escapeHtml(lang === "ar" ? "Ãƒâ„¢Ã¢â‚¬Â¦ÃƒËœÃ‚Â¹Ãƒâ„¢Ã¢â‚¬Å¾Ãƒâ„¢Ã‹â€ Ãƒâ„¢Ã¢â‚¬Â¦ÃƒËœÃ‚Â§ÃƒËœÃ‚Âª ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â¹ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Â¦Ãƒâ„¢Ã¢â‚¬Å¾" : lang === "en" ? "Operator information" : "Informations opÃƒÆ’Ã‚Â©rateur")}</h2>
  <div class="meta">
    <div class="box"><strong>Nom:</strong> ${escapeHtml(payload.operatorInfo.firstName)} ${escapeHtml(payload.operatorInfo.lastName)}</div>
    <div class="box"><strong>Matricule:</strong> ${escapeHtml(payload.operatorInfo.matricule)}</div>
    <div class="box"><strong>Poste:</strong> ${escapeHtml(payload.operatorInfo.station)}</div>
    <div class="box"><strong>Atelier:</strong> ${escapeHtml(payload.operatorInfo.workshop)}</div>
  </div>

  <h2>${escapeHtml(lang === "ar" ? "ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾Ãƒâ„¢Ã¢â‚¬Â ÃƒËœÃ‚ÂªÃƒËœÃ‚Â§ÃƒËœÃ‚Â¦ÃƒËœÃ‚Â¬ ÃƒËœÃ‚Â­ÃƒËœÃ‚Â³ÃƒËœÃ‚Â¨ ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â¨ÃƒËœÃ‚Â¹ÃƒËœÃ‚Â¯" : lang === "en" ? "Scores by dimension" : "Scores par dimension")}</h2>
  <table>
    <thead><tr><th>Dimension</th><th>Score</th></tr></thead>
    <tbody>${dimensions}</tbody>
  </table>

  <h2>${escapeHtml(lang === "ar" ? "ÃƒËœÃ‚Â¥ÃƒËœÃ‚Â¬ÃƒËœÃ‚Â§ÃƒËœÃ‚Â¨ÃƒËœÃ‚Â§ÃƒËœÃ‚Âª ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â§ÃƒËœÃ‚Â³ÃƒËœÃ‚ÂªÃƒËœÃ‚Â¨Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Â " : lang === "en" ? "Questionnaire answers" : "RÃƒÆ’Ã‚Â©ponses questionnaire")}</h2>
  <table>
    <thead>
      <tr>
        <th>#</th><th>Dimension</th><th>Question</th><th>Score 0-3</th><th>RÃƒÆ’Ã‚Â©ponse</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>

  <div class="signature">
    <div class="signature-box">
      <strong>${escapeHtml(lang === "ar" ? "ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾Ãƒâ„¢Ã¢â‚¬Â¦Ãƒâ„¢Ã¢â‚¬Å¡Ãƒâ„¢Ã…Â Ãƒâ„¢Ã¢â‚¬ËœÃƒâ„¢Ã¢â‚¬Â¦" : lang === "en" ? "Evaluator" : "ÃƒÆ’Ã¢â‚¬Â°valuateur")}:</strong><br />
      ${safeSignature}
    </div>
    <div class="signature-box">
      <strong>${escapeHtml(lang === "ar" ? "ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â¥Ãƒâ„¢Ã¢â‚¬Â¦ÃƒËœÃ‚Â¶ÃƒËœÃ‚Â§ÃƒËœÃ‚Â¡" : lang === "en" ? "Signature" : "Signature")}:</strong>
    </div>
  </div>

  <div class="footer">
    Questionnaire ergonomique multilingue FR / AR / EN / TN. Ce rapport aide la prÃƒÆ’Ã‚Â©vention TMS et ne remplace pas un diagnostic mÃƒÆ’Ã‚Â©dical.
  </div>
</body>
</html>`;
}

function openQuestionnairePrintWindow(html) {
  if (typeof window === "undefined") return;

  const printWindow = window.open("", "_blank", "noopener,noreferrer,width=1000,height=800");

  if (!printWindow) {
    downloadQuestionnaireTextFile("rapport-questionnaire.html", html, "text/html;charset=utf-8");
    return;
  }

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
}


/* ============================================================
   NEXT.JS SAFE WRAPPERS
   These wrappers prevent "Element type is invalid" when this module
   is used standalone without the original desktop shell components.
   ============================================================ */

function DesktopPageFrame({ title, subtitle, right, children }) {
  return (
    <main
      style={{
        minHeight: "100vh",
    width: "100vw",
    maxWidth: "100vw",
    overflowX: "hidden",
        padding: "clamp(14px, 3vw, 32px)",
        background: "var(--ergo-bg, #f6f8fb)",
        color: "var(--ergo-ink, #0f172a)",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 16,
          marginBottom: 18,
          flexWrap: "wrap",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "clamp(24px, 4vw, 42px)", fontWeight: 900 }}>
            {title}
          </h1>
          {subtitle ? (
            <p style={{ margin: "8px 0 0", color: "#64748b", maxWidth: 900, lineHeight: 1.6 }}>
              {subtitle}
            </p>
          ) : null}
        </div>
        {right ? <div>{right}</div> : null}
      </header>
      {children}
    </main>
  );
}

function ShellCard({ title, subtitle, children }) {
  return (
    <section
      style={{
        borderRadius: 22,
        border: "1px solid rgba(148, 163, 184, 0.35)",
        background: "rgba(255,255,255,0.94)",
        boxShadow: "0 18px 60px rgba(15,23,42,0.08)",
        padding: "clamp(14px, 2.5vw, 24px)",
        overflow: "hidden",
      }}
    >
      {(title || subtitle) ? (
        <div style={{ marginBottom: 16 }}>
          {title ? <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>{title}</h2> : null}
          {subtitle ? (
            <p style={{ margin: "6px 0 0", color: "#64748b", lineHeight: 1.55 }}>{subtitle}</p>
          ) : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

function primaryButtonStyle() {
  return {
    border: "0",
    borderRadius: 14,
    padding: "10px 14px",
    fontWeight: 900,
    cursor: "pointer",
    color: "#ffffff",
    background: "linear-gradient(135deg, #2563eb, #7c3aed)",
    boxShadow: "0 10px 24px rgba(37,99,235,0.22)",
  };
}

function ghostButtonStyle() {
  return {
    border: "1px solid rgba(148, 163, 184, 0.45)",
    borderRadius: 14,
    padding: "10px 14px",
    fontWeight: 900,
    cursor: "pointer",
    color: "#0f172a",
    background: "rgba(255,255,255,0.86)",
  };
}

function MultilingualQuestionnaireModule({
  P = LIGHT,
  operatorName = "Jouida Abir",
  station = "Coupe textile / assemblage rideaux",
}) {
  const [lang, setLang] = useState("fr");
  const [questionnaireType, setQuestionnaireType] = useState("global");
  const [answers, setAnswers] = useState({});
  const [operatorInfo, setOperatorInfo] = useState({
    firstName: "Fatima",
    lastName: "B.",
    gender: "Femme",
    age: 34,
    matricule: "SBM-OP-014",
    station,
    workshop: "Atelier rideaux personnalisÃƒÆ’Ã‚Â©s",
    seniority: "6 ans",
    shift: "Matin",
    contract: "CDI",
    dominantHand: "Droite",
    medicalHistory: "Douleurs poignet droit intermittentes",
    task: "Coupe textile / assemblage rideaux",
    date: "13/04/2026",
  });

  const [apiStatus, setApiStatus] = useState("");
  const [logoDataUrl, setLogoDataUrl] = useState("");
  const [evaluatorSignature, setEvaluatorSignature] = useState("");

  const dict = QUESTIONNAIRE_I18N[lang] || QUESTIONNAIRE_I18N.fr;
  const storageKey = "ergo-questionnaire-4lang-state-v1";

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const saved = window.localStorage.getItem(storageKey);
      if (!saved) return;

      const parsed = JSON.parse(saved);
      if (parsed.lang && QUESTIONNAIRE_I18N[parsed.lang]) setLang(parsed.lang);
      if (parsed.questionnaireType) setQuestionnaireType(parsed.questionnaireType);
      if (parsed.answers && typeof parsed.answers === "object") setAnswers(parsed.answers);
      if (parsed.operatorInfo && typeof parsed.operatorInfo === "object") {
        setOperatorInfo((prev) => ({ ...prev, ...parsed.operatorInfo }));
      }
      if (typeof parsed.logoDataUrl === "string") setLogoDataUrl(parsed.logoDataUrl);
      if (typeof parsed.evaluatorSignature === "string") setEvaluatorSignature(parsed.evaluatorSignature);
    } catch (error) {
      console.warn("Cannot restore questionnaire localStorage state.", error);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({ lang, questionnaireType, answers, operatorInfo, logoDataUrl, evaluatorSignature })
      );
    } catch (error) {
      console.warn("Cannot save questionnaire localStorage state.", error);
    }
  }, [lang, questionnaireType, answers, operatorInfo, logoDataUrl, evaluatorSignature]);

  const visibleQuestions = useMemo(() => {
    if (questionnaireType === "global") return QUESTION_BANK;
    return QUESTION_BANK.filter((q) => q.type === questionnaireType);
  }, [questionnaireType]);

  const globalScore = useMemo(() => {
    if (!visibleQuestions.length) return 0;
    const max = visibleQuestions.length * 3;
    const total = visibleQuestions.reduce(
      (sum, q) => sum + scoreQuestion(q, answers[q.id]),
      0
    );
    return Math.round((total / max) * 100);
  }, [answers, visibleQuestions]);

  const level = getQuestionnaireLevel(globalScore);
  const color = scoreColor(P, globalScore);

  const dimensionScores = useMemo(() => {
    const groups = {};
    visibleQuestions.forEach((q) => {
      groups[q.dimension] = groups[q.dimension] || { total: 0, count: 0 };
      groups[q.dimension].total += scoreQuestion(q, answers[q.id]);
      groups[q.dimension].count += 1;
    });

    return Object.entries(groups).map(([dimension, item]) => ({
      dimension,
      value: Math.round((item.total / Math.max(1, item.count * 3)) * 100),
    }));
  }, [answers, visibleQuestions]);
const questionnaireAnalysis = useMemo(
  () =>
    analyzeQuestionnaireResultsAdvanced({
      answers,
      questions: visibleQuestions,
      operatorInfo,
      questionnaireType,
    }),
  [answers, visibleQuestions, operatorInfo, questionnaireType]
);



  function updateOperatorField(key, value) {
    setOperatorInfo((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  function getPayload() {
    const payload = buildQuestionnairePayload({
      lang,
      questionnaireType,
      operatorInfo,
      globalScore,
      level,
      dict,
      dimensionScores,
      answers,
      visibleQuestions,
      questionnaireAnalysis,
    });

    return {
      ...payload,
      reportBranding: {
        hasLogo: Boolean(logoDataUrl),
        evaluatorSignature,
      },
    };
  }

  function exportSummary() {
    const payload = getPayload();
    const filename = `${sanitizeFilePart(operatorInfo.matricule)}-${sanitizeFilePart(questionnaireType)}.json`;
    downloadQuestionnaireTextFile(filename, JSON.stringify(payload, null, 2), "application/json;charset=utf-8");

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(JSON.stringify(payload, null, 2)).catch(() => {});
    }
  }

  function exportCsv() {
    const csv = "\ufeff" + buildQuestionnaireCsv({
      lang,
      operatorInfo,
      answers,
      visibleQuestions,
    });
    const filename = `${sanitizeFilePart(operatorInfo.matricule)}-${sanitizeFilePart(questionnaireType)}.csv`;
    downloadQuestionnaireTextFile(filename, csv, "text/csv;charset=utf-8");
  }

  function exportExcel() {
    const payload = getPayload();
    const html = buildExcelHtml({
      payload,
      lang,
      answers,
      visibleQuestions,
    });
    const filename = `${sanitizeFilePart(operatorInfo.matricule)}-${sanitizeFilePart(questionnaireType)}.xls`;
    downloadQuestionnaireTextFile(filename, html, "application/vnd.ms-excel;charset=utf-8");
  }

  function exportPdfReport() {
    const payload = getPayload();
    const html = buildQuestionnairePdfHtml({
      payload,
      lang,
      answers,
      visibleQuestions,
      logoDataUrl,
      evaluatorSignature,
    });
    openQuestionnairePrintWindow(html);
  }

  function clearSavedQuestionnaire() {
    setAnswers({});
    setApiStatus("");
    setLogoDataUrl("");
    setEvaluatorSignature("");
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(storageKey);
    }
  }

  async function submitToBackend() {
    const payload = getPayload();
    const validation = validateQuestionnairePayload(payload, visibleQuestions, dict, lang);

    if (!validation.isValid) {
      const message =
        lang === "ar"
          ? `Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â±ÃƒËœÃ‚Â¬Ãƒâ„¢Ã¢â‚¬Â° ÃƒËœÃ‚Â¥Ãƒâ„¢Ã†â€™Ãƒâ„¢Ã¢â‚¬Â¦ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â¨Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Â ÃƒËœÃ‚Â§ÃƒËœÃ‚Âª Ãƒâ„¢Ã¢â‚¬Å¡ÃƒËœÃ‚Â¨Ãƒâ„¢Ã¢â‚¬Å¾ ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â¥ÃƒËœÃ‚Â±ÃƒËœÃ‚Â³ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾:\n- ${validation.missingFields.join("\n- ")}`
          : lang === "tn"
            ? `Kammel les donnees 9bal l'envoi:\n- ${validation.missingFields.join("\n- ")}`
            : lang === "en"
              ? `Please complete the form before sending:\n- ${validation.missingFields.join("\n- ")}`
              : `Veuillez complÃƒÆ’Ã‚Â©ter le formulaire avant l'envoi :\n- ${validation.missingFields.join("\n- ")}`;

      setApiStatus(message);
      alert(message);
      return;
    }

    const endpoint =
      typeof window !== "undefined" && window.ERGONOMICS_API_URL
        ? window.ERGONOMICS_API_URL
        : "/api/ergonomics/questionnaire";

    try {
      setApiStatus(lang === "en" ? "Sending..." : lang === "ar" ? "ÃƒËœÃ‚Â¬ÃƒËœÃ‚Â§ÃƒËœÃ‚Â± ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â¥ÃƒËœÃ‚Â±ÃƒËœÃ‚Â³ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾..." : lang === "tn" ? "Jari l'envoi..." : "Envoi en cours...");

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result?.error || `HTTP ${response.status}`);
      }

      const successMessage =
        lang === "ar"
          ? "ÃƒËœÃ‚ÂªÃƒâ„¢Ã¢â‚¬Â¦ ÃƒËœÃ‚Â­Ãƒâ„¢Ã‚ÂÃƒËœÃ‚Â¸ ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â§ÃƒËœÃ‚Â³ÃƒËœÃ‚ÂªÃƒËœÃ‚Â¨Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Â  ÃƒËœÃ‚Â¨Ãƒâ„¢Ã¢â‚¬Â ÃƒËœÃ‚Â¬ÃƒËœÃ‚Â§ÃƒËœÃ‚Â­."
          : lang === "tn"
            ? "Questionnaire tsajel b najah."
            : lang === "en"
              ? "Questionnaire saved successfully."
              : "Questionnaire enregistrÃƒÆ’Ã‚Â© avec succÃƒÆ’Ã‚Â¨s.";

      setApiStatus(`${successMessage} ${result?.id ? `ID: ${result.id}` : ""}`);
      alert(successMessage);
    } catch (error) {
      console.error(error);
      const failureMessage =
        lang === "ar"
          ? "ÃƒËœÃ‚ÂªÃƒËœÃ‚Â¹ÃƒËœÃ‚Â°ÃƒËœÃ‚Â± ÃƒËœÃ‚Â­Ãƒâ„¢Ã‚ÂÃƒËœÃ‚Â¸ ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â§ÃƒËœÃ‚Â³ÃƒËœÃ‚ÂªÃƒËœÃ‚Â¨Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Â . ÃƒËœÃ‚ÂªÃƒâ„¢Ã¢â‚¬Â¦ ÃƒËœÃ‚ÂªÃƒâ„¢Ã¢â‚¬Â ÃƒËœÃ‚Â²Ãƒâ„¢Ã…Â Ãƒâ„¢Ã¢â‚¬Å¾ Ãƒâ„¢Ã¢â‚¬Â ÃƒËœÃ‚Â³ÃƒËœÃ‚Â®ÃƒËœÃ‚Â© JSON ÃƒËœÃ‚Â¨ÃƒËœÃ‚Â¯Ãƒâ„¢Ã¢â‚¬Å¾Ãƒâ„¢Ã¢â‚¬Â¹ÃƒËœÃ‚Â§ Ãƒâ„¢Ã¢â‚¬Â¦Ãƒâ„¢Ã¢â‚¬Â  ÃƒËœÃ‚Â°Ãƒâ„¢Ã¢â‚¬Å¾Ãƒâ„¢Ã†â€™."
          : lang === "tn"
            ? "Ma najmnech nsajlou. Habbetna backup JSON."
            : lang === "en"
              ? "Could not save. A JSON backup was downloaded instead."
              : "Enregistrement impossible. Une sauvegarde JSON a ÃƒÆ’Ã‚Â©tÃƒÆ’Ã‚Â© tÃƒÆ’Ã‚Â©lÃƒÆ’Ã‚Â©chargÃƒÆ’Ã‚Â©e.";

      setApiStatus(`${failureMessage} ${error.message || ""}`);
      alert(failureMessage);
      exportSummary();
    }
  }

  function updateLogoFromFile(file) {
    if (!file) {
      setLogoDataUrl("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert(lang === "en" ? "Please choose an image file." : lang === "ar" ? "Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â±ÃƒËœÃ‚Â¬Ãƒâ„¢Ã¢â‚¬Â° ÃƒËœÃ‚Â§ÃƒËœÃ‚Â®ÃƒËœÃ‚ÂªÃƒâ„¢Ã…Â ÃƒËœÃ‚Â§ÃƒËœÃ‚Â± ÃƒËœÃ‚ÂµÃƒâ„¢Ã‹â€ ÃƒËœÃ‚Â±ÃƒËœÃ‚Â©." : "Veuillez choisir une image.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setLogoDataUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  return (
    <Card
      P={P}
      title={dict.title}
      subtitle={dict.subtitle}
      icon={<IconChecklist />}
      style={{ ...layerStyle(P, 1, `${P.electric}22`) }}
      right={
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value === "eng" ? "en" : e.target.value)}
            style={{
              borderRadius: 12,
              padding: "10px 12px",
              background: P.paper,
              color: P.ink,
              border: `1px solid ${P.border}`,
              fontWeight: 700,
            }}
          >
            <option value="fr">FranÃƒÆ’Ã‚Â§ais</option>
            <option value="ar">ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â¹ÃƒËœÃ‚Â±ÃƒËœÃ‚Â¨Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â©</option>
            <option value="tn">ÃƒËœÃ‚ÂªÃƒâ„¢Ã‹â€ Ãƒâ„¢Ã¢â‚¬Â ÃƒËœÃ‚Â³Ãƒâ„¢Ã…Â </option>
            <option value="en">English</option>
            <option value="eng">ENG</option>
          </select>

          <select
            value={questionnaireType}
            onChange={(e) => setQuestionnaireType(e.target.value)}
            style={{
              borderRadius: 12,
              padding: "10px 12px",
              background: P.paper,
              color: P.ink,
              border: `1px solid ${P.border}`,
              fontWeight: 700,
              minWidth: 230,
            }}
          >
            {Object.entries(dict.types).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>

          <SmallButton P={P} onClick={clearSavedQuestionnaire}>
            {dict.reset}
          </SmallButton>

          <SmallButton
            P={P}
            onClick={exportSummary}
            tone="primary"
            icon={<IconDownload />}
          >
            JSON
          </SmallButton>

          <SmallButton P={P} onClick={exportCsv} icon={<IconDownload />}>
            CSV
          </SmallButton>

          <SmallButton P={P} onClick={exportExcel} icon={<IconDownload />}>
            Excel
          </SmallButton>

          <SmallButton P={P} onClick={exportPdfReport} icon={<IconFile />}>
            PDF
          </SmallButton>

          <SmallButton P={P} onClick={submitToBackend} tone="primary">
            API
          </SmallButton>
        </div>
      }
    >
      <style>{`
        .ergo-questionnaire-root input,
        .ergo-questionnaire-root select,
        .ergo-questionnaire-root button {
          max-width: 100%;
        }

        @media (max-width: 920px) {
          .ergo-questionnaire-grid {
            grid-template-columns: 1fr !important;
          }

          .ergo-operator-fields {
            grid-template-columns: 1fr !important;
          }

          .ergo-actions {
            width: 100%;
          }

          .ergo-actions > * {
            flex: 1 1 140px;
          }
        }

        @media (max-width: 560px) {
          .ergo-questionnaire-root {
            gap: 12px !important;
          }

          .ergo-question-card {
            padding: 12px !important;
          }

          .ergo-question-head {
            flex-direction: column;
            align-items: stretch;
          }

          .ergo-choice {
            width: 100%;
            border-radius: 14px !important;
            text-align: start;
          }
        }
      `}</style>
      <div className="ergo-questionnaire-root" dir={dict.dir} style={{ display: "grid", gap: 18 }}>
        <div className="ergo-questionnaire-grid" style={{ display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: 18 }}>
          <div
            style={{
              borderRadius: 20,
              background: P.paper,
              border: `1px solid ${P.border}`,
              padding: 16,
            }}
          >
            <div style={{ fontWeight: 900, color: P.ink, marginBottom: 12 }}>
              {dict.operatorInfo}
            </div>

            <div className="ergo-operator-fields" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {Object.entries(dict.fields).map(([key, label]) => (
                <label key={key} style={{ display: "grid", gap: 6 }}>
                  <span style={{ color: P.muted, fontSize: 11, fontWeight: 800 }}>
                    {label}
                  </span>
                  <input
                    value={operatorInfo[key] || ""}
                    onChange={(e) => updateOperatorField(key, e.target.value)}
                    style={{
                      padding: "10px 12px",
                      borderRadius: 12,
                      border: `1px solid ${P.border}`,
                      background: P.card,
                      color: P.ink,
                      outline: "none",
                      fontWeight: 700,
                    }}
                  />
                </label>
              ))}
            </div>

            <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
              <label style={{ display: "grid", gap: 6 }}>
                <span style={{ color: P.muted, fontSize: 11, fontWeight: 800 }}>
                  {lang === "ar" ? "ÃƒËœÃ‚Â´ÃƒËœÃ‚Â¹ÃƒËœÃ‚Â§ÃƒËœÃ‚Â± ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾Ãƒâ„¢Ã¢â‚¬Â¦ÃƒËœÃ‚Â¤ÃƒËœÃ‚Â³ÃƒËœÃ‚Â³ÃƒËœÃ‚Â© Ãƒâ„¢Ã¢â‚¬Å¾Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚ÂªÃƒâ„¢Ã¢â‚¬Å¡ÃƒËœÃ‚Â±Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â± PDF" : lang === "tn" ? "Logo mta3 l'entreprise lel PDF" : lang === "en" ? "Company logo for PDF" : "Logo entreprise pour PDF"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => updateLogoFromFile(event.target.files?.[0])}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 12,
                    border: `1px solid ${P.border}`,
                    background: P.card,
                    color: P.ink,
                    outline: "none",
                    fontWeight: 700,
                  }}
                />
              </label>

              <label style={{ display: "grid", gap: 6 }}>
                <span style={{ color: P.muted, fontSize: 11, fontWeight: 800 }}>
                  {lang === "ar" ? "ÃƒËœÃ‚Â§ÃƒËœÃ‚Â³Ãƒâ„¢Ã¢â‚¬Â¦ Ãƒâ„¢Ã‹â€ ÃƒËœÃ‚ÂªÃƒâ„¢Ã‹â€ Ãƒâ„¢Ã¢â‚¬Å¡Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â¹ ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾Ãƒâ„¢Ã¢â‚¬Â¦Ãƒâ„¢Ã¢â‚¬Å¡Ãƒâ„¢Ã…Â Ãƒâ„¢Ã¢â‚¬ËœÃƒâ„¢Ã¢â‚¬Â¦" : lang === "tn" ? "Esm w signature mta3 l'evaluateur" : lang === "en" ? "Evaluator name/signature" : "Nom/signature ÃƒÆ’Ã‚Â©valuateur"}
                </span>
                <input
                  value={evaluatorSignature}
                  onChange={(event) => setEvaluatorSignature(event.target.value)}
                  placeholder={operatorName || "Ergonome / HSE"}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 12,
                    border: `1px solid ${P.border}`,
                    background: P.card,
                    color: P.ink,
                    outline: "none",
                    fontWeight: 700,
                  }}
                />
              </label>
            </div>
          </div>

          <div style={{ display: "grid", gap: 14 }}>
            <div
              style={{
                borderRadius: 20,
                background: P.paper,
                border: `1px solid ${P.border}`,
                padding: 16,
              }}
            >
              <Metric
                P={P}
                label={dict.questionnaireType}
                value={dict.types[questionnaireType]}
              />
              <Metric
                P={P}
                label={dict.score}
                value={`${globalScore}/100`}
                accent={color}
              />
              <Metric
                P={P}
                label={dict.interpretation}
                value={dict[level]}
                accent={color}
              />

              <div style={{ marginTop: 16 }}>
                <DonutGauge
                  P={P}
                  value={globalScore}
                  label={dict.score}
                  color={color}
                />
              </div>
            </div>

            <div
              style={{
                borderRadius: 20,
                background: P.paper,
                border: `1px solid ${P.border}`,
                padding: 16,
              }}
            >
              <div style={{ fontWeight: 900, color: P.ink, marginBottom: 12 }}>
                {dict.dimensionScore}
              </div>

              <div style={{ display: "grid", gap: 10 }}>
                {dimensionScores.map((item) => (
                  <div key={item.dimension}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        color: P.muted,
                        fontSize: 12,
                        marginBottom: 6,
                      }}
                    >
                      <span>{item.dimension}</span>
                      <strong style={{ color: scoreColor(P, item.value) }}>
                        {item.value}/100
                      </strong>
                    </div>
                    <div
                      style={{
                        height: 10,
                        background: P.oliveSoft,
                        borderRadius: 999,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${item.value}%`,
                          height: "100%",
                          background: scoreColor(P, item.value),
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            borderRadius: 18,
            background: P.paper,
            border: `1px solid ${P.border}`,
            padding: 14,
            color: P.ink,
          }}
        >
          <div style={{ fontWeight: 900, marginBottom: 6 }}>{dict.scaleTitle}</div>
          <div style={{ color: P.muted, fontSize: 13, fontWeight: 700 }}>
            {dict.scaleHelp}
          </div>
        </div>

        {apiStatus ? (
          <div
            style={{
              borderRadius: 14,
              background: P.card,
              border: `1px solid ${P.border}`,
              padding: 12,
              color: P.ink,
              whiteSpace: "pre-wrap",
              fontWeight: 700,
            }}
          >
            {apiStatus}
          </div>
        ) : null}

        <div style={{ display: "grid", gap: 10 }}>
          {visibleQuestions.map((q, index) => {
            const optionList = q.options[lang] || q.options.fr;
            const selected = answers[q.id];

            return (
              <div
                key={q.id}
                className="ergo-question-card"
                style={{
                  borderRadius: 18,
                  background: P.paper,
                  border: `1px solid ${P.border}`,
                  padding: 14,
                }}
              >
                <div className="ergo-question-head" style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
                  <div>
                    <div style={{ color: P.muted, fontSize: 11, fontWeight: 800 }}>
                      {q.dimension}
                    </div>
                    <div style={{ color: P.ink, fontWeight: 800, marginTop: 4 }}>
                      {index + 1}. {q[lang] || q.fr}
                    </div>
                  </div>

                  <div style={{ color: scoreColor(P, scoreQuestion(q, selected) * 33), fontWeight: 900 }}>
                    {selected != null ? `${scoreQuestion(q, selected)}/3` : "-"}
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {optionList.map((option, optionIndex) => {
                    const active = selected === optionIndex;

                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [q.id]: optionIndex,
                          }))
                        }
                        className="ergo-choice"
                        style={{
                          padding: "9px 11px",
                          borderRadius: 999,
                          border: `1px solid ${active ? P.olive : P.border}`,
                          background: active ? P.olive : P.card,
                          color: active ? "white" : P.ink,
                          cursor: "pointer",
                          fontWeight: 700,
                          fontSize: 12,
                        }}
                      >
                        {scoreQuestion(q, optionIndex)}/3 Ãƒâ€šÃ‚Â· {option}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
function PreventionROIModule({ P }) {
  const [inputs, setInputs] = useState({
    operators: 32,
    monthlyAbsenceDays: 18,
    dailyCostTnd: 85,
    interventionCostTnd: 4500,
    expectedReductionPercent: 28,
    productivityGainPercent: 6,
    monthlyProductionValueTnd: 42000,
  });

  const roi = useMemo(() => {
    const absenceCost =
      Number(inputs.monthlyAbsenceDays || 0) *
      Number(inputs.dailyCostTnd || 0);

    const reductionSaving =
      absenceCost *
      (Number(inputs.expectedReductionPercent || 0) / 100);

    const productivityGain =
      Number(inputs.monthlyProductionValueTnd || 0) *
      (Number(inputs.productivityGainPercent || 0) / 100);

    const monthlySaving = reductionSaving + productivityGain;
    const annualSaving = monthlySaving * 12;
    const investment = Number(inputs.interventionCostTnd || 0);
    const roiPercent = investment > 0 ? Math.round(((annualSaving - investment) / investment) * 100) : 0;
    const paybackMonths = monthlySaving > 0 ? investment / monthlySaving : 0;

    return {
      absenceCost,
      reductionSaving,
      productivityGain,
      monthlySaving,
      annualSaving,
      roiPercent,
      paybackMonths,
    };
  }, [inputs]);

  function updateInput(key, value) {
    setInputs((prev) => ({
      ...prev,
      [key]: Number(value || 0),
    }));
  }

  const fields = [
    ["operators", "Nombre d'opÃƒÆ’Ã‚Â©ratrices"],
    ["monthlyAbsenceDays", "Jours d'absence / mois"],
    ["dailyCostTnd", "CoÃƒÆ’Ã‚Â»t journalier estimÃƒÆ’Ã‚Â© TND"],
    ["interventionCostTnd", "CoÃƒÆ’Ã‚Â»t intervention TND"],
    ["expectedReductionPercent", "RÃƒÆ’Ã‚Â©duction attendue absence %"],
    ["productivityGainPercent", "Gain productivitÃƒÆ’Ã‚Â© %"],
    ["monthlyProductionValueTnd", "Valeur production mensuelle TND"],
  ];

  function updateLogoFromFile(file) {
    if (!file) {
      setLogoDataUrl("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert(lang === "en" ? "Please choose an image file." : lang === "ar" ? "Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â±ÃƒËœÃ‚Â¬Ãƒâ„¢Ã¢â‚¬Â° ÃƒËœÃ‚Â§ÃƒËœÃ‚Â®ÃƒËœÃ‚ÂªÃƒâ„¢Ã…Â ÃƒËœÃ‚Â§ÃƒËœÃ‚Â± ÃƒËœÃ‚ÂµÃƒâ„¢Ã‹â€ ÃƒËœÃ‚Â±ÃƒËœÃ‚Â©." : "Veuillez choisir une image.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setLogoDataUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  return (
    <Card
      P={P}
      title="ROI PrÃƒÆ’Ã‚Â©vention TMS - AdaptÃƒÆ’Ã‚Â© contexte tunisien"
      subtitle="Estimation prudente : absentÃƒÆ’Ã‚Â©isme, productivitÃƒÆ’Ã‚Â©, intervention ergonomique et retour sur prÃƒÆ’Ã‚Â©vention."
      icon={<IconChart />}
      style={{ ...layerStyle(P, 1, `${P.amber}24`) }}
    >
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <div style={{ display: "grid", gap: 10 }}>
          {fields.map(([key, label]) => (
            <label
              key={key}
              style={{
                display: "grid",
                gap: 6,
                borderRadius: 16,
                background: P.paper,
                border: `1px solid ${P.border}`,
                padding: 12,
              }}
            >
              <span style={{ color: P.muted, fontSize: 12, fontWeight: 700 }}>{label}</span>
              <input
                type="number"
                value={inputs[key]}
                onChange={(e) => updateInput(key, e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 12,
                  border: `1px solid ${P.border}`,
                  background: P.card,
                  color: P.ink,
                  outline: "none",
                  fontWeight: 800,
                }}
              />
            </label>
          ))}
        </div>

        <div style={{ display: "grid", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <KPI P={P} title="ÃƒÆ’Ã¢â‚¬Â°conomie mensuelle" value={`${Math.round(roi.monthlySaving)} TND`} color={P.ok} helper="Absence rÃƒÆ’Ã‚Â©duite + productivitÃƒÆ’Ã‚Â©" />
            <KPI P={P} title="ÃƒÆ’Ã¢â‚¬Â°conomie annuelle" value={`${Math.round(roi.annualSaving)} TND`} color={P.electric} helper="Projection 12 mois" />
            <KPI P={P} title="ROI annuel" value={`${roi.roiPercent}%`} color={roi.roiPercent >= 0 ? P.ok : P.danger} helper="Retour sur prÃƒÆ’Ã‚Â©vention" />
            <KPI P={P} title="Payback" value={`${roi.paybackMonths.toFixed(1)} mois`} color={P.warn} helper="DÃƒÆ’Ã‚Â©lai d'amortissement" />
          </div>

          <div style={{ borderRadius: 18, background: P.paper, border: `1px solid ${P.border}`, padding: 16 }}>
            <div style={{ fontWeight: 900, color: P.ink, marginBottom: 12 }}>
              DÃƒÆ’Ã‚Â©composition du gain
            </div>

            <Metric P={P} label="CoÃƒÆ’Ã‚Â»t absence mensuel estimÃƒÆ’Ã‚Â©" value={`${Math.round(roi.absenceCost)} TND`} />
            <Metric P={P} label="ÃƒÆ’Ã¢â‚¬Â°conomie par rÃƒÆ’Ã‚Â©duction absence" value={`${Math.round(roi.reductionSaving)} TND / mois`} accent={P.ok} />
            <Metric P={P} label="Gain productivitÃƒÆ’Ã‚Â© estimÃƒÆ’Ã‚Â©" value={`${Math.round(roi.productivityGain)} TND / mois`} accent={P.electric} />
            <Metric P={P} label="CoÃƒÆ’Ã‚Â»t intervention" value={`${Math.round(inputs.interventionCostTnd)} TND`} accent={P.warn} />

            <div style={{ marginTop: 14, color: P.muted, fontSize: 12, lineHeight: 1.7 }}>
              Lecture prudente : ce module ne remplace pas une comptabilitÃƒÆ’Ã‚Â© RH/finance. Il sert ÃƒÆ’Ã‚Â  objectiver un ordre de grandeur pour discuter les actions de prÃƒÆ’Ã‚Â©vention TMS dans une PME textile tunisienne.
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function ComplianceAndStandardsModule({ P }) {
  const standards = [
    {
      name: "ISO 11226",
      title: "Postures statiques",
      status: "ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¬ surveiller",
      score: 68,
      note: "Flexion du tronc et maintien prolongÃƒÆ’Ã‚Â© possibles selon poste.",
    },
    {
      name: "ISO 11228",
      title: "Manutention manuelle",
      status: "Partiel",
      score: 54,
      note: "DonnÃƒÆ’Ã‚Â©es poids/frÃƒÆ’Ã‚Â©quence nÃƒÆ’Ã‚Â©cessaires pour calcul robuste.",
    },
    {
      name: "RULA / REBA",
      title: "Postures membres supÃƒÆ’Ã‚Â©rieurs",
      status: "Critique",
      score: 82,
      note: "Poignets, ÃƒÆ’Ã‚Â©paules et tronc en prioritÃƒÆ’Ã‚Â©.",
    },
    {
      name: "OCRA",
      title: "RÃƒÆ’Ã‚Â©pÃƒÆ’Ã‚Â©titivitÃƒÆ’Ã‚Â©",
      status: "ÃƒÆ’Ã¢â‚¬Â°levÃƒÆ’Ã‚Â©",
      score: 76,
      note: "FrÃƒÆ’Ã‚Â©quence gestes fins et rÃƒÆ’Ã‚Â©cupÃƒÆ’Ã‚Â©ration ÃƒÆ’Ã‚Â  objectiver.",
    },
  ];

  function updateLogoFromFile(file) {
    if (!file) {
      setLogoDataUrl("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert(lang === "en" ? "Please choose an image file." : lang === "ar" ? "Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â±ÃƒËœÃ‚Â¬Ãƒâ„¢Ã¢â‚¬Â° ÃƒËœÃ‚Â§ÃƒËœÃ‚Â®ÃƒËœÃ‚ÂªÃƒâ„¢Ã…Â ÃƒËœÃ‚Â§ÃƒËœÃ‚Â± ÃƒËœÃ‚ÂµÃƒâ„¢Ã‹â€ ÃƒËœÃ‚Â±ÃƒËœÃ‚Â©." : "Veuillez choisir une image.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setLogoDataUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  return (
    <Card
      P={P}
      title="ConformitÃƒÆ’Ã‚Â© ergonomique & standards"
      subtitle="Lecture synthÃƒÆ’Ã‚Â©tique ISO / RULA / REBA / OCRA pour orienter la prÃƒÆ’Ã‚Â©vention."
      icon={<IconShield />}
      style={{ ...layerStyle(P, 1, `${P.electric}18`) }}
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        {standards.map((item) => (
          <div
            key={item.name}
            style={{
              borderRadius: 18,
              background: P.paper,
              border: `1px solid ${P.border}`,
              padding: 14,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
              <strong style={{ color: P.ink }}>{item.name}</strong>
              <SeverityBadge
                P={P}
                risk={item.score >= 80 ? "HIGH" : item.score >= 60 ? "MEDIUM" : "LOW"}
              />
            </div>
            <div style={{ marginTop: 8, color: P.muted, fontSize: 12 }}>{item.title}</div>
            <div style={{ marginTop: 12, fontSize: 28, fontWeight: 900, color: scoreColor(P, item.score) }}>
              {item.score}
            </div>
            <div style={{ marginTop: 8, color: P.muted, fontSize: 12, lineHeight: 1.6 }}>
              {item.note}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function ExecutiveSynthesisModule({ P, questionnaireScore = 0, roiPercent = 0 }) {
  const priorities = [
    "RÃƒÆ’Ã‚Â©duire la dÃƒÆ’Ã‚Â©viation du poignet par adaptation hauteur/outils.",
    "Limiter la flexion du tronc par rapprochement matiÃƒÆ’Ã‚Â¨re et rehausse du plan.",
    "Introduire micro-pauses actives et rotation contrÃƒÆ’Ã‚Â´lÃƒÆ’Ã‚Â©e.",
    "Documenter le prescrit/rÃƒÆ’Ã‚Â©el pour objectiver les ÃƒÆ’Ã‚Â©carts de cadence et qualitÃƒÆ’Ã‚Â©.",
  ];

  function updateLogoFromFile(file) {
    if (!file) {
      setLogoDataUrl("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert(lang === "en" ? "Please choose an image file." : lang === "ar" ? "Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â±ÃƒËœÃ‚Â¬Ãƒâ„¢Ã¢â‚¬Â° ÃƒËœÃ‚Â§ÃƒËœÃ‚Â®ÃƒËœÃ‚ÂªÃƒâ„¢Ã…Â ÃƒËœÃ‚Â§ÃƒËœÃ‚Â± ÃƒËœÃ‚ÂµÃƒâ„¢Ã‹â€ ÃƒËœÃ‚Â±ÃƒËœÃ‚Â©." : "Veuillez choisir une image.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setLogoDataUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  return (
    <Card
      P={P}
      title="SynthÃƒÆ’Ã‚Â¨se exÃƒÆ’Ã‚Â©cutive ergonomie / TMS"
      subtitle="RÃƒÆ’Ã‚Â©sumÃƒÆ’Ã‚Â© dÃƒÆ’Ã‚Â©cisionnel pour direction, RH, production et prÃƒÆ’Ã‚Â©vention."
      icon={<IconFile />}
      style={{ ...layerStyle(P, 2, `${P.royal}20`) }}
    >
      <div style={{ display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: 18 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <KPI P={P} title="Score questionnaire" value={`${questionnaireScore}/100`} color={scoreColor(P, questionnaireScore)} helper="Auto-ÃƒÆ’Ã‚Â©valuation opÃƒÆ’Ã‚Â©ratrice" />
          <KPI P={P} title="ROI prÃƒÆ’Ã‚Â©vention" value={`${roiPercent}%`} color={roiPercent >= 0 ? P.ok : P.danger} helper="Projection annuelle" />
          <KPI P={P} title="PrioritÃƒÆ’Ã‚Â©s" value="4" color={P.warn} helper="Actions immÃƒÆ’Ã‚Â©diates" />
          <KPI P={P} title="DÃƒÆ’Ã‚Â©cision" value="Agir" color={P.electric} helper="PrÃƒÆ’Ã‚Â©vention recommandÃƒÆ’Ã‚Â©e" />
        </div>

        <div style={{ borderRadius: 18, background: P.paper, border: `1px solid ${P.border}`, padding: 16 }}>
          <div style={{ fontWeight: 900, color: P.ink, marginBottom: 12 }}>PrioritÃƒÆ’Ã‚Â©s recommandÃƒÆ’Ã‚Â©es</div>
          <div style={{ display: "grid", gap: 10 }}>
            {priorities.map((item, index) => (
              <div key={item} style={{ display: "flex", gap: 10, color: P.ink, lineHeight: 1.5 }}>
                <span style={{ color: P.electric, fontWeight: 900 }}>{index + 1}.</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}


function QuestionnaireModule({ P = LIGHT, operatorName, station }) {
  return (
    <MultilingualQuestionnaireModule
      P={P}
      operatorName={operatorName}
      station={station}
    />
  );
}
/* ============================================================
   EXPORTS
   ============================================================ */

export { MultilingualQuestionnaireModule,
  LIGHT,
  DARK,
  IconShield,
  IconBolt,
  IconStar,
  IconMoon,
  IconChart,
  IconBody,
  IconFile,
  IconRefresh,
  IconSearch,
  IconDownload,
  IconCopy,
  IconCompare,
  IconClock,
  IconPlus,
  IconImage,
  IconChecklist,
  IconTarget,
  IconLayers,
  IconNav,
  IconSun,
  IconExpand,
  IconClose,
  scoreColor,
  getRiskColor,
  normalizeExecutiveAnalysis,
  getRiskRank,
  clamp,
  layerStyle,
  holographicTextStyle,
  monoMetricStyle,
  kineticParticleGradient,
  Card,
  KPI,
  DonutGauge,
  Metric,
  Pill,
  SeverityBadge,
  SmallButton,
  EmptyHint,
  SegmentExposureTable,
  BodySchema,
  DeepTechBackground,
  HolographicHeader,
  QuantumTwinPanel,
  DNASpiralHistory,
  StressMannequins,
  SimulationRoadmap,
  PremiumSectionTitle,
  PremiumQuickStats,
  PremiumFloatingAlert,
  PremiumMediaCarousel,
  VideoAndPrescritBlock,
  QuestionnaireModule,
  PreventionROIModule,
  ComplianceAndStandardsModule,
  ExecutiveSynthesisModule,
};

















export default QuestionnaireModule;

