import React, { useEffect, useState } from "react";

const UI_COPY = {
  fr: {
    title: "Data Hub Reel",
    subtitle:
      "Creation, liaison et consultation des operatrices, sessions, questionnaires, douleurs, restrictions et plans d'action.",
    language: "Langue",
    refresh: "Actualiser",
    sync: "Synchroniser l'analyse",
    empty: "Aucune donnee enregistree pour le moment.",
    operators: "Operatrices",
    workstations: "Postes",
    sessions: "Sessions",
    activeSession: "Session active",
  },
  ar: {
    title: "Markaz Al-Bayanat",
    subtitle:
      "Insha wa rabt wa mutabaat al-amilat wal-jalsat wal-istibyanat wal-quyud wa khutat al-tahsin.",
    language: "Al-Lugha",
    refresh: "Tahdith",
    sync: "Muzamanat al-tahlil",
    empty: "La tujad bayanat musajjala.",
    operators: "Al-Amilat",
    workstations: "Al-Mahattat",
    sessions: "Al-Jalsat",
    activeSession: "Al-Jalsa Al-Nashita",
  },
  tn: {
    title: "Markaz Al-Maatiyat",
    subtitle:
      "Idhafa w mutabaat al-amilat wal-jalsat wal-istibyanat wal-awjaa wal-quyud bi tariqa haqiqiya.",
    language: "Al-Lugha",
    refresh: "Tahdith",
    sync: "Rabt al-tahlil",
    empty: "Ma fama hatta maatiyat musajjala.",
    operators: "Al-Amilat",
    workstations: "Al-Markez",
    sessions: "Al-Jalsat",
    activeSession: "Al-Jalsa Al-Mokhtara",
  },
};

const QUESTION_PRESETS = {
  fr: [
    ["symptomes", "douleur_poignet_fin_poste", "Douleur au poignet en fin de poste", "souvent"],
    ["organisation", "pauses_suffisantes", "Les pauses sont-elles suffisantes ?", "non"],
    ["effort", "fatigue_epaules", "Fatigue importante des epaules", "oui"],
  ],
  ar: [
    ["aerad", "alam_almaesam_nihayat_alamal", "Alam fi al-maesam eind nihayat al-hissa", "ghaliban"],
    ["tanzim", "fatrat_alraha_kafiya", "Hal fatrat al-raha kafiya?", "la"],
    ["majhoud", "taab_alkatifayn", "Ijhad wadih fi al-katifayn", "naam"],
  ],
  tn: [
    ["aerad", "wajiia_fi_almaesam_akher_alkhidma", "Wajiia fi al-maesam fi akher al-khidma", "barsha"],
    ["tanzim", "alraha_kafiya", "Al-raha kafiya walla la?", "la"],
    ["majhoud", "taab_alktaf", "Taab wadih fi al-ktaf", "ey"],
  ],
};

const DEFAULT_DASHBOARD = { stats: {}, operators: [], workstations: [], sessions: [] };

function inputStyle(P) {
  return {
    width: "100%",
    padding: "9px 10px",
    borderRadius: 8,
    border: `1px solid ${P.borderGlow}`,
    background: `${P.bgSecondary}bb`,
    color: P.textPrimary,
    outline: "none",
    fontSize: 12,
  };
}

function Field({ P, label, children }) {
  return (
    <div>
      <div style={{ color: P.textSecondary, fontSize: 11, marginBottom: 5 }}>{label}</div>
      {children}
    </div>
  );
}

function StatTile({ P, label, value, accent }) {
  return (
    <div style={{ borderRadius: 10, border: `1px solid ${accent || P.borderGlow}`, background: `${P.bgSecondary}88`, padding: 12 }}>
      <div style={{ color: P.textMuted, fontSize: 10, textTransform: "uppercase", letterSpacing: 0.8 }}>{label}</div>
      <div style={{ marginTop: 8, color: accent || P.textPrimary, fontWeight: 900, fontSize: 24 }}>{value}</div>
    </div>
  );
}

function CollectionCard({ Card, P, title, subtitle, accent, items, emptyText, renderItem }) {
  const safeItems = Array.isArray(items) ? items : [];
  return (
    <Card P={P} title={title} subtitle={subtitle} accent={accent}>
      <div style={{ display: "grid", gap: 8, maxHeight: 230, overflow: "auto" }}>
        {safeItems.length ? safeItems.map(renderItem) : <div style={{ color: P.textMuted, fontSize: 12 }}>{emptyText}</div>}
      </div>
    </Card>
  );
}

export default function RecordsWorkbench({
  P,
  apiBase,
  fetchJson,
  Card,
  SmallButton,
  selectStyle,
  pushToast,
  result,
  summary,
  analysisId,
  pdfUrl,
  operatorName,
  stationMode,
  scenarioMode,
  notes,
  onHydrateSession,
}) {
  const [language, setLanguage] = useState("fr");
  const [dashboard, setDashboard] = useState(DEFAULT_DASHBOARD);
  const [sessionBundle, setSessionBundle] = useState(null);
  const [selectedSessionId, setSelectedSessionId] = useState("");
  const [loading, setLoading] = useState(false);
  const [savingKey, setSavingKey] = useState("");

  const [operatorForm, setOperatorForm] = useState({
    code: "",
    full_name: "",
    department: "",
    job_title: "",
    preferred_language: "fr",
    shift: "",
    team: "",
    skill_level: "",
    notes: "",
    restrictions: "",
  });
  const [workstationForm, setWorkstationForm] = useState({
    name: "",
    station_type: "",
    process: "",
    location: "",
    description: "",
  });
  const [sessionForm, setSessionForm] = useState({
    operator_id: "",
    workstation_id: "",
    title: "",
    scenario: "",
    evaluator_name: "Cockpit ErgoAI",
    status: "draft",
    notes: "",
  });
  const [questionnaireForm, setQuestionnaireForm] = useState({
    questionnaire_key: "symptomes",
    question_key: "",
    option_value: "",
    numeric_value: "",
    text_value: "",
  });
  const [painForm, setPainForm] = useState({
    body_zone: "shoulders",
    side: "bilateral",
    intensity: 5,
    frequency: "daily",
    symptom_type: "pain",
    comment: "",
  });
  const [medicalForm, setMedicalForm] = useState({
    flag_type: "restriction",
    severity: "medium",
    restriction_text: "",
    details: "",
  });
  const [observationForm, setObservationForm] = useState({
    description: "",
    recommended_change: "",
  });
  const [recommendationForm, setRecommendationForm] = useState({
    title: "",
    description: "",
    expected_impact: "",
  });
  const [attachmentForm, setAttachmentForm] = useState({
    file_name: "",
    file_path: "",
    file_kind: "pdf",
    mime_type: "application/pdf",
    description: "",
  });

  const copy = UI_COPY[language] || UI_COPY.fr;
  const presets = QUESTION_PRESETS[language] || QUESTION_PRESETS.fr;
  const isRtl = language === "ar" || language === "tn";
  const style = inputStyle(P);
  const selectedSession = sessionBundle?.session || null;

  useEffect(() => {
    if (!attachmentForm.file_path && pdfUrl) {
      setAttachmentForm((prev) => ({
        ...prev,
        file_path: pdfUrl,
        file_name: prev.file_name || `analysis-${analysisId || "current"}.pdf`,
      }));
    }
  }, [attachmentForm.file_path, analysisId, pdfUrl]);

  useEffect(() => {
    if (!operatorForm.full_name && operatorName) setOperatorForm((prev) => ({ ...prev, full_name: operatorName }));
  }, [operatorForm.full_name, operatorName]);

  useEffect(() => {
    if (!workstationForm.name && stationMode) setWorkstationForm((prev) => ({ ...prev, name: stationMode }));
  }, [stationMode, workstationForm.name]);

  useEffect(() => {
    if (!sessionForm.scenario && scenarioMode) setSessionForm((prev) => ({ ...prev, scenario: scenarioMode }));
  }, [scenarioMode, sessionForm.scenario]);

  useEffect(() => {
    if (!sessionForm.notes && notes) setSessionForm((prev) => ({ ...prev, notes }));
  }, [notes, sessionForm.notes]);

  async function loadDashboard(silent = false) {
    if (!silent) setLoading(true);
    try {
      const payload = await fetchJson(`${apiBase}/records/dashboard`, {}, 20000);
      setDashboard(payload || DEFAULT_DASHBOARD);
    } catch (error) {
      pushToast("Data Hub", String(error?.message || error), "error");
    } finally {
      if (!silent) setLoading(false);
    }
  }

  async function loadSessionBundle(sessionId, silent = false) {
    if (!sessionId) return;
    if (!silent) setLoading(true);
    try {
      const payload = await fetchJson(`${apiBase}/records/sessions/${sessionId}/bundle`, {}, 20000);
      setSessionBundle(payload);
      if (onHydrateSession) onHydrateSession(payload);
    } catch (error) {
      pushToast("Session", String(error?.message || error), "error");
    } finally {
      if (!silent) setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    if (!selectedSessionId && dashboard.sessions?.length) setSelectedSessionId(String(dashboard.sessions[0].id));
  }, [dashboard.sessions, selectedSessionId]);

  useEffect(() => {
    if (selectedSessionId) loadSessionBundle(selectedSessionId, true);
  }, [selectedSessionId]);

  async function postRecord(path, body, successMessage) {
    setSavingKey(path);
    try {
      const payload = await fetchJson(
        `${apiBase}${path}`,
        { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) },
        30000,
      );
      if (successMessage) pushToast("Data Hub", successMessage, "info");
      await loadDashboard(true);
      if (selectedSessionId) await loadSessionBundle(selectedSessionId, true);
      return payload;
    } catch (error) {
      pushToast("Data Hub", String(error?.message || error), "error");
      return null;
    } finally {
      setSavingKey("");
    }
  }

  async function handleCreateOperator() {
    if (!operatorForm.code.trim()) return pushToast("Operatrice", "Le code est obligatoire.", "warning");
    const payload = await postRecord("/records/operators", operatorForm, "Operatrice ajoutee.");
    if (payload?.id) {
      setOperatorForm({
        code: "",
        full_name: "",
        department: "",
        job_title: "",
        preferred_language: language,
        shift: "",
        team: "",
        skill_level: "",
        notes: "",
        restrictions: "",
      });
      setSessionForm((prev) => ({ ...prev, operator_id: String(payload.id) }));
    }
  }

  async function handleCreateWorkstation() {
    if (!workstationForm.name.trim()) return pushToast("Poste", "Le nom du poste est obligatoire.", "warning");
    const payload = await postRecord("/records/workstations", workstationForm, "Poste enregistre.");
    if (payload?.id) {
      setWorkstationForm({ name: "", station_type: "", process: "", location: "", description: "" });
      setSessionForm((prev) => ({ ...prev, workstation_id: String(payload.id) }));
    }
  }

  async function handleCreateSession() {
    if (!sessionForm.operator_id) return pushToast("Session", "Selectionnez une operatrice.", "warning");
    const payload = await postRecord(
      "/records/sessions",
      {
        operator_id: Number(sessionForm.operator_id),
        workstation_id: sessionForm.workstation_id ? Number(sessionForm.workstation_id) : null,
        analysis_id: analysisId || null,
        title: sessionForm.title || null,
        scenario: sessionForm.scenario || scenarioMode || null,
        evaluator_name: sessionForm.evaluator_name || null,
        status: sessionForm.status || "draft",
        notes: sessionForm.notes || null,
        metadata_json: { source: "cockpit", preferred_language: language, current_operator_name: operatorName || null },
      },
      "Session creee.",
    );
    if (payload?.id) {
      setSelectedSessionId(String(payload.id));
      setSessionForm((prev) => ({ ...prev, title: "", notes: "", status: "draft" }));
    }
  }

  async function handleCreateQuestionnaireAnswer() {
    if (!selectedSessionId) return pushToast("Questionnaire", "Selectionnez une session.", "warning");
    if (!questionnaireForm.question_key.trim()) return pushToast("Questionnaire", "La question est obligatoire.", "warning");
    await postRecord(
      `/records/sessions/${selectedSessionId}/questionnaire-answers`,
      {
        questionnaire_key: questionnaireForm.questionnaire_key,
        question_key: questionnaireForm.question_key,
        option_value: questionnaireForm.option_value || null,
        numeric_value: questionnaireForm.numeric_value === "" ? null : Number(questionnaireForm.numeric_value),
        text_value: questionnaireForm.text_value || null,
        language,
        operator_id: selectedSession?.operator_id || null,
      },
      "Reponse questionnaire enregistree.",
    );
    setQuestionnaireForm((prev) => ({ ...prev, question_key: "", option_value: "", numeric_value: "", text_value: "" }));
  }

  async function handleCreatePainZone() {
    if (!selectedSessionId) return pushToast("Douleur", "Selectionnez une session.", "warning");
    await postRecord(`/records/sessions/${selectedSessionId}/pain-zones`, painForm, "Zone douloureuse ajoutee.");
    setPainForm((prev) => ({ ...prev, comment: "" }));
  }

  async function handleCreateMedicalFlag() {
    if (!selectedSessionId) return pushToast("Restriction", "Selectionnez une session.", "warning");
    await postRecord(`/records/sessions/${selectedSessionId}/medical-flags`, medicalForm, "Restriction ajoutee.");
    setMedicalForm((prev) => ({ ...prev, restriction_text: "", details: "" }));
  }

  async function handleCreateObservation() {
    if (!selectedSessionId) return pushToast("Observation", "Selectionnez une session.", "warning");
    if (!observationForm.description.trim()) return pushToast("Observation", "La description est obligatoire.", "warning");
    await postRecord(
      `/records/sessions/${selectedSessionId}/observations`,
      observationForm,
      "Observation terrain ajoutee.",
    );
    setObservationForm({ description: "", recommended_change: "" });
  }

  async function handleCreateRecommendation() {
    if (!selectedSessionId) return pushToast("Plan d'action", "Selectionnez une session.", "warning");
    if (!recommendationForm.title.trim()) return pushToast("Plan d'action", "Le titre est obligatoire.", "warning");
    await postRecord(
      `/records/sessions/${selectedSessionId}/recommendations`,
      recommendationForm,
      "Plan d'action ajoute.",
    );
    setRecommendationForm({ title: "", description: "", expected_impact: "" });
  }

  async function handleCreateAttachment() {
    if (!selectedSessionId) return pushToast("Piece jointe", "Selectionnez une session.", "warning");
    if (!attachmentForm.file_name.trim()) return pushToast("Piece jointe", "Le nom du fichier est obligatoire.", "warning");
    await postRecord(
      `/records/sessions/${selectedSessionId}/attachments`,
      { ...attachmentForm, analysis_id: analysisId || selectedSession?.analysis_id || null },
      "Piece jointe referencee.",
    );
  }

  async function handleImportCurrentAnalysis() {
    if (!selectedSessionId) return pushToast("Analyse", "Selectionnez une session.", "warning");
    const payload = await postRecord(
      `/records/sessions/${selectedSessionId}/analysis-import`,
      {
        analysis_id: analysisId || null,
        result_payload: result || null,
        risk_level: summary?.risk || result?.risk || result?.result?.risk || null,
        rula_score: summary?.rula_score ?? summary?.rula ?? null,
        reba_score: summary?.reba_score ?? summary?.reba ?? null,
        ocra_score: summary?.ocra_score ?? summary?.ocra ?? null,
        owas_score: summary?.owas_score ?? summary?.owas ?? null,
        fatigue_score: summary?.fatigue_index ?? summary?.fatigue_score ?? null,
        confidence_score: summary?.confidence_index ?? null,
        body_segment_scores: result?.heatmap || result?.result?.heatmap || summary?.heatmap || null,
        summary: result?.executive_summary || result?.summary_text || "Analyse synchronisee depuis le cockpit.",
        pdf_report_path: pdfUrl || null,
        pdf_file_name: pdfUrl ? `analysis-${analysisId || "current"}.pdf` : null,
      },
      "Analyse synchronisee vers SQLAlchemy.",
    );
    if (payload?.session) {
      setSessionBundle(payload);
      if (onHydrateSession) onHydrateSession(payload);
    }
  }

  const stats = dashboard.stats || {};

  return (
    <div id="tms-section-data" dir={isRtl ? "rtl" : "ltr"}>
      <Card
        P={P}
        title={copy.title}
        subtitle={copy.subtitle}
        accent={P.accentTeal}
        right={
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <select value={language} onChange={(event) => setLanguage(event.target.value)} style={selectStyle(P, 120)}>
              <option value="fr">FR</option>
              <option value="ar">AR</option>
              <option value="tn">TN</option>
            </select>
            <SmallButton P={P} onClick={() => loadDashboard()}>{copy.refresh}</SmallButton>
            <SmallButton P={P} primary onClick={handleImportCurrentAnalysis} disabled={!selectedSessionId || savingKey.includes("analysis-import")}>
              {copy.sync}
            </SmallButton>
          </div>
        }
      >
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: 10 }}>
          <StatTile P={P} label={copy.operators} value={stats.operators || 0} accent={P.accentCyan} />
          <StatTile P={P} label={copy.workstations} value={stats.workstations || 0} accent={P.accentTeal} />
          <StatTile P={P} label={copy.sessions} value={stats.sessions || 0} accent={P.accentOrange} />
          <StatTile P={P} label="Results" value={stats.analysis_results || 0} accent={P.accentPurple} />
          <StatTile P={P} label="Frames" value={stats.video_frames || 0} accent={P.accentYellow} />
          <StatTile P={P} label="Actions" value={stats.pending_actions || 0} accent={P.accentRed} />
        </div>

        <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 }}>
          <Card P={P} title="Nouvelle operatrice" subtitle="Profil RH / sante / exposition" accent={P.accentCyan}>
            <div style={{ display: "grid", gap: 8 }}>
              <Field P={P} label="Code"><input value={operatorForm.code} onChange={(event) => setOperatorForm((prev) => ({ ...prev, code: event.target.value }))} style={style} /></Field>
              <Field P={P} label="Nom complet"><input value={operatorForm.full_name} onChange={(event) => setOperatorForm((prev) => ({ ...prev, full_name: event.target.value }))} style={style} /></Field>
              <Field P={P} label="Departement / Poste"><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}><input value={operatorForm.department} onChange={(event) => setOperatorForm((prev) => ({ ...prev, department: event.target.value }))} style={style} /><input value={operatorForm.job_title} onChange={(event) => setOperatorForm((prev) => ({ ...prev, job_title: event.target.value }))} style={style} /></div></Field>
              <Field P={P} label="Equipe / Shift"><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}><input value={operatorForm.team} onChange={(event) => setOperatorForm((prev) => ({ ...prev, team: event.target.value }))} style={style} /><input value={operatorForm.shift} onChange={(event) => setOperatorForm((prev) => ({ ...prev, shift: event.target.value }))} style={style} /></div></Field>
              <Field P={P} label="Notes / Restrictions"><textarea value={operatorForm.notes} onChange={(event) => setOperatorForm((prev) => ({ ...prev, notes: event.target.value }))} rows={2} style={{ ...style, resize: "vertical" }} /><textarea value={operatorForm.restrictions} onChange={(event) => setOperatorForm((prev) => ({ ...prev, restrictions: event.target.value }))} rows={2} style={{ ...style, resize: "vertical", marginTop: 8 }} /></Field>
              <SmallButton P={P} primary onClick={handleCreateOperator} disabled={savingKey === "/records/operators"}>Enregistrer l'operatrice</SmallButton>
            </div>
          </Card>

          <Card P={P} title="Nouveau poste" subtitle="Poste reel / ligne / localisation" accent={P.accentTeal}>
            <div style={{ display: "grid", gap: 8 }}>
              <Field P={P} label="Nom du poste"><input value={workstationForm.name} onChange={(event) => setWorkstationForm((prev) => ({ ...prev, name: event.target.value }))} style={style} /></Field>
              <Field P={P} label="Type / Process"><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}><input value={workstationForm.station_type} onChange={(event) => setWorkstationForm((prev) => ({ ...prev, station_type: event.target.value }))} style={style} /><input value={workstationForm.process} onChange={(event) => setWorkstationForm((prev) => ({ ...prev, process: event.target.value }))} style={style} /></div></Field>
              <Field P={P} label="Localisation"><input value={workstationForm.location} onChange={(event) => setWorkstationForm((prev) => ({ ...prev, location: event.target.value }))} style={style} /></Field>
              <Field P={P} label="Description"><textarea value={workstationForm.description} onChange={(event) => setWorkstationForm((prev) => ({ ...prev, description: event.target.value }))} rows={5} style={{ ...style, resize: "vertical" }} /></Field>
              <SmallButton P={P} primary onClick={handleCreateWorkstation} disabled={savingKey === "/records/workstations"}>Enregistrer le poste</SmallButton>
            </div>
          </Card>

          <Card P={P} title="Nouvelle session" subtitle="Seance reliee a une operatrice et a un poste" accent={P.accentOrange}>
            <div style={{ display: "grid", gap: 8 }}>
              <Field P={P} label="Operatrice">
                <select value={sessionForm.operator_id} onChange={(event) => setSessionForm((prev) => ({ ...prev, operator_id: event.target.value }))} style={selectStyle(P)}>
                  <option value="">Selectionner</option>
                  {dashboard.operators.map((item) => (
                    <option key={item.id} value={item.id}>{item.code} - {item.full_name || "Sans nom"}</option>
                  ))}
                </select>
              </Field>
              <Field P={P} label="Poste">
                <select value={sessionForm.workstation_id} onChange={(event) => setSessionForm((prev) => ({ ...prev, workstation_id: event.target.value }))} style={selectStyle(P)}>
                  <option value="">Selectionner</option>
                  {dashboard.workstations.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </Field>
              <Field P={P} label="Titre / Scenario">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <input value={sessionForm.title} onChange={(event) => setSessionForm((prev) => ({ ...prev, title: event.target.value }))} style={style} />
                  <input value={sessionForm.scenario} onChange={(event) => setSessionForm((prev) => ({ ...prev, scenario: event.target.value }))} style={style} />
                </div>
              </Field>
              <Field P={P} label="Evaluateur / Statut">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 120px", gap: 8 }}>
                  <input value={sessionForm.evaluator_name} onChange={(event) => setSessionForm((prev) => ({ ...prev, evaluator_name: event.target.value }))} style={style} />
                  <select value={sessionForm.status} onChange={(event) => setSessionForm((prev) => ({ ...prev, status: event.target.value }))} style={selectStyle(P)}>
                    <option value="draft">draft</option>
                    <option value="active">active</option>
                    <option value="review">review</option>
                    <option value="closed">closed</option>
                  </select>
                </div>
              </Field>
              <Field P={P} label="Notes de session"><textarea value={sessionForm.notes} onChange={(event) => setSessionForm((prev) => ({ ...prev, notes: event.target.value }))} rows={4} style={{ ...style, resize: "vertical" }} /></Field>
              <SmallButton P={P} primary onClick={handleCreateSession} disabled={savingKey === "/records/sessions"}>Creer la session</SmallButton>
            </div>
          </Card>
        </div>

        <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "1.08fr 0.92fr", gap: 12 }}>
          <div style={{ display: "grid", gap: 12 }}>
            <Card P={P} title="Saisie questionnaire" subtitle="Questions reelles FR / AR / TN" accent={P.accentYellow}>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                {presets.map(([questionnaire_key, question_key, label, option_value]) => (
                  <button
                    key={question_key}
                    type="button"
                    onClick={() => setQuestionnaireForm((prev) => ({ ...prev, questionnaire_key, question_key, option_value, text_value: label }))}
                    style={{ padding: "6px 10px", borderRadius: 999, border: `1px solid ${P.borderGlow}`, background: `${P.bgSecondary}88`, color: P.textSecondary, cursor: "pointer", fontSize: 11 }}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div style={{ display: "grid", gap: 8 }}>
                <Field P={P} label="Questionnaire / Cle question"><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}><input value={questionnaireForm.questionnaire_key} onChange={(event) => setQuestionnaireForm((prev) => ({ ...prev, questionnaire_key: event.target.value }))} style={style} /><input value={questionnaireForm.question_key} onChange={(event) => setQuestionnaireForm((prev) => ({ ...prev, question_key: event.target.value }))} style={style} /></div></Field>
                <Field P={P} label="Option / Score / Texte"><div style={{ display: "grid", gridTemplateColumns: "140px 100px 1fr", gap: 8 }}><input value={questionnaireForm.option_value} onChange={(event) => setQuestionnaireForm((prev) => ({ ...prev, option_value: event.target.value }))} style={style} /><input value={questionnaireForm.numeric_value} onChange={(event) => setQuestionnaireForm((prev) => ({ ...prev, numeric_value: event.target.value }))} style={style} /><input value={questionnaireForm.text_value} onChange={(event) => setQuestionnaireForm((prev) => ({ ...prev, text_value: event.target.value }))} style={style} /></div></Field>
                <SmallButton P={P} primary onClick={handleCreateQuestionnaireAnswer} disabled={!selectedSessionId}>Ajouter la reponse</SmallButton>
              </div>
            </Card>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Card P={P} title="Zones douloureuses" subtitle="Douleur / frequence / commentaire" accent={P.accentRed}>
                <div style={{ display: "grid", gap: 8 }}>
                  <Field P={P} label="Zone / Cote"><div style={{ display: "grid", gridTemplateColumns: "1fr 120px", gap: 8 }}><input value={painForm.body_zone} onChange={(event) => setPainForm((prev) => ({ ...prev, body_zone: event.target.value }))} style={style} /><input value={painForm.side} onChange={(event) => setPainForm((prev) => ({ ...prev, side: event.target.value }))} style={style} /></div></Field>
                  <Field P={P} label="Intensite / Frequence / Type"><div style={{ display: "grid", gridTemplateColumns: "90px 120px 1fr", gap: 8 }}><input value={painForm.intensity} onChange={(event) => setPainForm((prev) => ({ ...prev, intensity: Number(event.target.value || 0) }))} style={style} /><input value={painForm.frequency} onChange={(event) => setPainForm((prev) => ({ ...prev, frequency: event.target.value }))} style={style} /><input value={painForm.symptom_type} onChange={(event) => setPainForm((prev) => ({ ...prev, symptom_type: event.target.value }))} style={style} /></div></Field>
                  <Field P={P} label="Commentaire"><textarea value={painForm.comment} onChange={(event) => setPainForm((prev) => ({ ...prev, comment: event.target.value }))} rows={3} style={{ ...style, resize: "vertical" }} /></Field>
                  <SmallButton P={P} primary onClick={handleCreatePainZone} disabled={!selectedSessionId}>Ajouter la douleur</SmallButton>
                </div>
              </Card>

              <Card P={P} title="Restrictions medicales" subtitle="Antecedents / restrictions / details" accent={P.accentPurple}>
                <div style={{ display: "grid", gap: 8 }}>
                  <Field P={P} label="Type / Severite"><div style={{ display: "grid", gridTemplateColumns: "1fr 120px", gap: 8 }}><input value={medicalForm.flag_type} onChange={(event) => setMedicalForm((prev) => ({ ...prev, flag_type: event.target.value }))} style={style} /><input value={medicalForm.severity} onChange={(event) => setMedicalForm((prev) => ({ ...prev, severity: event.target.value }))} style={style} /></div></Field>
                  <Field P={P} label="Restriction"><textarea value={medicalForm.restriction_text} onChange={(event) => setMedicalForm((prev) => ({ ...prev, restriction_text: event.target.value }))} rows={2} style={{ ...style, resize: "vertical" }} /></Field>
                  <Field P={P} label="Details"><textarea value={medicalForm.details} onChange={(event) => setMedicalForm((prev) => ({ ...prev, details: event.target.value }))} rows={2} style={{ ...style, resize: "vertical" }} /></Field>
                  <SmallButton P={P} primary onClick={handleCreateMedicalFlag} disabled={!selectedSessionId}>Ajouter la restriction</SmallButton>
                </div>
              </Card>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              <Card P={P} title="Observation terrain" subtitle="Constat reel" accent={P.accentTeal}>
                <div style={{ display: "grid", gap: 8 }}>
                  <input value={observationForm.description} onChange={(event) => setObservationForm((prev) => ({ ...prev, description: event.target.value }))} placeholder="Description de l'observation" style={style} />
                  <input value={observationForm.recommended_change} onChange={(event) => setObservationForm((prev) => ({ ...prev, recommended_change: event.target.value }))} placeholder="Changement recommande" style={style} />
                  <SmallButton P={P} primary onClick={handleCreateObservation} disabled={!selectedSessionId}>Ajouter l'observation</SmallButton>
                </div>
              </Card>

              <Card P={P} title="Plan correctif" subtitle="Action / impact" accent={P.accentOrange}>
                <div style={{ display: "grid", gap: 8 }}>
                  <input value={recommendationForm.title} onChange={(event) => setRecommendationForm((prev) => ({ ...prev, title: event.target.value }))} placeholder="Titre de l'action" style={style} />
                  <textarea value={recommendationForm.description} onChange={(event) => setRecommendationForm((prev) => ({ ...prev, description: event.target.value }))} rows={2} placeholder="Description" style={{ ...style, resize: "vertical" }} />
                  <input value={recommendationForm.expected_impact} onChange={(event) => setRecommendationForm((prev) => ({ ...prev, expected_impact: event.target.value }))} placeholder="Impact attendu" style={style} />
                  <SmallButton P={P} primary onClick={handleCreateRecommendation} disabled={!selectedSessionId}>Ajouter l'action</SmallButton>
                </div>
              </Card>

              <Card P={P} title="Piece jointe" subtitle="PDF / image / video / lien" accent={P.accentCyan}>
                <div style={{ display: "grid", gap: 8 }}>
                  <input value={attachmentForm.file_name} onChange={(event) => setAttachmentForm((prev) => ({ ...prev, file_name: event.target.value }))} placeholder="Nom du fichier" style={style} />
                  <input value={attachmentForm.file_path} onChange={(event) => setAttachmentForm((prev) => ({ ...prev, file_path: event.target.value }))} placeholder="Chemin ou URL" style={style} />
                  <SmallButton P={P} primary onClick={handleCreateAttachment} disabled={!selectedSessionId}>Referencer la piece jointe</SmallButton>
                </div>
              </Card>
            </div>
          </div>

          <div style={{ display: "grid", gap: 12 }}>
            <Card P={P} title={copy.activeSession} subtitle={loading ? "Chargement..." : "Selection et detail relationnel"} accent={P.accentCyan}>
              <div style={{ display: "grid", gap: 8 }}>
                <Field P={P} label="Session">
                  <select value={selectedSessionId} onChange={(event) => setSelectedSessionId(event.target.value)} style={selectStyle(P)}>
                    <option value="">{copy.empty}</option>
                    {dashboard.sessions.map((item) => (
                      <option key={item.id} value={item.id}>#{item.id} - {item.operator_name || "Sans operatrice"} - {item.title || item.scenario || "Sans titre"}</option>
                    ))}
                  </select>
                </Field>
                {selectedSession ? (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    <StatTile P={P} label="Operatrice" value={selectedSession.operator_name || "-"} accent={P.accentTeal} />
                    <StatTile P={P} label="Poste" value={selectedSession.workstation_name || "-"} accent={P.accentOrange} />
                    <StatTile P={P} label="Scenario" value={selectedSession.scenario || "-"} accent={P.accentPurple} />
                    <StatTile P={P} label="Statut" value={selectedSession.status || "-"} accent={P.accentYellow} />
                  </div>
                ) : (
                  <div style={{ color: P.textMuted, fontSize: 12 }}>{copy.empty}</div>
                )}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <SmallButton P={P} onClick={() => selectedSessionId && loadSessionBundle(selectedSessionId)} disabled={!selectedSessionId}>Recharger le detail</SmallButton>
                  <SmallButton P={P} soft onClick={handleImportCurrentAnalysis} disabled={!selectedSessionId}>Importer les scores/video/pdf</SmallButton>
                </div>
              </div>
            </Card>

            <CollectionCard Card={Card} P={P} title="Reponses questionnaire" subtitle="Historique reponses" accent={P.accentYellow} items={sessionBundle?.questionnaire_answers} emptyText={copy.empty} renderItem={(item) => <div key={item.id} style={{ padding: 10, borderRadius: 8, border: `1px solid ${P.borderGlow}`, background: `${P.bgSecondary}66` }}><div style={{ color: P.textPrimary, fontWeight: 700, fontSize: 12 }}>{item.question_key}</div><div style={{ marginTop: 4, color: P.textSecondary, fontSize: 11 }}>{item.option_value || item.numeric_value || item.text_value || "-"} ({item.language || "fr"})</div></div>} />
            <CollectionCard Card={Card} P={P} title="Douleurs et restrictions" subtitle="Pain zones + medical flags" accent={P.accentRed} items={[...(sessionBundle?.pain_zones || []), ...(sessionBundle?.medical_flags || [])]} emptyText={copy.empty} renderItem={(item) => <div key={`${item.id}-${item.body_zone || item.flag_type}`} style={{ padding: 10, borderRadius: 8, border: `1px solid ${P.borderGlow}`, background: `${P.bgSecondary}66` }}><div style={{ color: P.textPrimary, fontWeight: 700, fontSize: 12 }}>{item.body_zone || item.flag_type}</div><div style={{ marginTop: 4, color: P.textSecondary, fontSize: 11 }}>{item.comment || item.restriction_text || item.details || item.symptom_type || "-"}</div></div>} />
            <CollectionCard Card={Card} P={P} title="Observations, actions, pieces" subtitle="Trace terrain et suivi" accent={P.accentTeal} items={[...(sessionBundle?.workstation_observations || []), ...(sessionBundle?.recommendation_plans || []), ...(sessionBundle?.attachments || [])]} emptyText={copy.empty} renderItem={(item) => <div key={`${item.id}-${item.title || item.file_name || item.description}`} style={{ padding: 10, borderRadius: 8, border: `1px solid ${P.borderGlow}`, background: `${P.bgSecondary}66` }}><div style={{ color: P.textPrimary, fontWeight: 700, fontSize: 12 }}>{item.title || item.file_name || item.description || "Enregistrement"}</div><div style={{ marginTop: 4, color: P.textSecondary, fontSize: 11 }}>{item.expected_impact || item.recommended_change || item.file_path || item.description || "-"}</div></div>} />
            <CollectionCard Card={Card} P={P} title="Analyse synchronisee" subtitle="analysis_results + video_frames_analysis" accent={P.accentPurple} items={[...(sessionBundle?.analysis_results || []), ...((sessionBundle?.video_frames_analysis || []).slice(0, 8))]} emptyText={analysisId ? "Synchronisez l'analyse courante pour alimenter ces tables." : copy.empty} renderItem={(item) => <div key={`${item.id}-${item.frame_index ?? "result"}`} style={{ padding: 10, borderRadius: 8, border: `1px solid ${P.borderGlow}`, background: `${P.bgSecondary}66` }}><div style={{ color: P.textPrimary, fontWeight: 700, fontSize: 12 }}>{item.frame_index !== undefined ? `Frame #${item.frame_index}` : `Resultat #${item.id}`}</div><div style={{ marginTop: 4, color: P.textSecondary, fontSize: 11 }}>{item.global_risk_score !== undefined && item.global_risk_score !== null ? `Global risk ${item.global_risk_score}` : `t=${item.timestamp_sec ?? "-"}s / risk=${item.risk_level || "-"}`}</div></div>} />
          </div>
        </div>
      </Card>
    </div>
  );
}
