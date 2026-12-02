"use client";

import { useEffect, useMemo, useState } from "react";

import styles from "./report-studio.module.css";
import { resolveApiBase } from "../../src/config/apiConfig";
import { createReportStudioClient } from "../../src/services/reportStudioClient";

const INITIAL_FORM = {
  analysisId: "",
  language: "fr",
  operator: "",
  operatorRole: "",
  station: "",
  site: "",
  workshop: "",
  line: "",
  task: "",
  scenario: "",
  reportTitle: "Rapport scientifique ergonomique TMS",
  scientificSubtitle: "Rapport d'aide a la prevention ergonomique - non diagnostic medical",
  brandingLabel: "ErgoAI_TMS Scientific Cockpit",
  authorLabel: "Moteur ErgoAI_TMS",
  confidentiality: "usage interne prevention / HSE / management",
  notes: "",
  interventionPhase: "avant-action",
};

const INITIAL_OPERATION_SHEET = {
  task_name: "",
  sheet_reference: "",
  cycle_time_sec: "",
  cadence_per_min: "",
  prescribed_posture: "",
  reach_envelope: "",
  gesture_sequence_text: "",
};

const INITIAL_PSYCHOSOCIAL = {
  pace_pressure: "",
  temporal_stress: "",
  interruptions: "",
  uncertainty: "",
  perceived_physical_strain: "",
  operator_comments_text: "",
};

const INITIAL_ROI = {
  lost_days: "",
  salary: "",
  investment_cost: "",
  risk_probability: "",
  severity_factor: "",
};

const SECTION_DATA_KEYS = {
  cover_page: "report_cover",
  executive_summary: "executive_summary",
  context_and_objective: "context_and_objective",
  operator_station_task: "operator_station_task",
  prescribed_work: "prescribed_work",
  observed_work: "observed_work",
  prescribed_vs_real: "prescribed_vs_real",
  biomechanics: "biomechanical_analysis",
  scores_methods: "scores_and_methods",
  tms_probable_screening: "segment_diagnosis",
  gaps_compensations: "gaps_compensations",
  fatigue_drift: "fatigue_drift",
  psychosocial_and_organizational: "psychosocial_and_organizational",
  media_and_figures: "image_captures",
  analytic_charts_tables: "analytic_charts_tables",
  recommendations_hierarchized: "recommendations_hierarchized",
  action_plan: "action_plan",
  benefits_adjustments: "benefits_adjustments",
  roi_finance: "roi_finance",
  performance_indicators: "performance_indicators",
  evolutionary_prevention_layer: "evolutionary_prevention_layer",
  methodological_limits: "methodological_limits",
  professional_conclusion: "professional_conclusion",
  appendices: "appendices",
  references_apa: "apa_references",
};

function toNumberOrNull(value) {
  if (value === "" || value === null || value === undefined) return null;
  const numeric = Number(String(value).replace(",", "."));
  return Number.isFinite(numeric) ? numeric : null;
}

function asDelimitedArray(value) {
  return String(value || "")
    .split(/[,\n;]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function formatMetricValue(value) {
  if (value === null || value === undefined || value === "") return "derived";
  return typeof value === "number" ? value.toLocaleString("fr-FR", { maximumFractionDigits: 2 }) : String(value);
}

function buildGeneratePayload(form, operationSheet, psychosocial, roi) {
  return {
    analysis_id: Number(form.analysisId),
    language: form.language || "fr",
    operator: form.operator || undefined,
    operator_role: form.operatorRole || undefined,
    station: form.station || undefined,
    site: form.site || undefined,
    workshop: form.workshop || undefined,
    line: form.line || undefined,
    task: form.task || undefined,
    scenario: form.scenario || undefined,
    report_title: form.reportTitle || undefined,
    scientific_subtitle: form.scientificSubtitle || undefined,
    branding_label: form.brandingLabel || undefined,
    author_label: form.authorLabel || undefined,
    confidentiality: form.confidentiality || undefined,
    notes: form.notes || undefined,
    export_mode: "next_report_studio_ultra",
    operation_sheet: {
      task_name: operationSheet.task_name || form.task || undefined,
      station: form.station || undefined,
      sheet_reference: operationSheet.sheet_reference || undefined,
      cycle_time_sec: toNumberOrNull(operationSheet.cycle_time_sec),
      cadence_per_min: toNumberOrNull(operationSheet.cadence_per_min),
      prescribed_posture: operationSheet.prescribed_posture || undefined,
      reach_envelope: operationSheet.reach_envelope || undefined,
      gesture_sequence: asDelimitedArray(operationSheet.gesture_sequence_text),
    },
    psychosocial_payload: {
      pace_pressure: toNumberOrNull(psychosocial.pace_pressure),
      temporal_stress: toNumberOrNull(psychosocial.temporal_stress),
      interruptions: toNumberOrNull(psychosocial.interruptions),
      uncertainty: toNumberOrNull(psychosocial.uncertainty),
      perceived_physical_strain: toNumberOrNull(psychosocial.perceived_physical_strain),
      operator_comments: asDelimitedArray(psychosocial.operator_comments_text),
    },
    roi_payload: {
      lost_days: toNumberOrNull(roi.lost_days),
      salary: toNumberOrNull(roi.salary),
      investment_cost: toNumberOrNull(roi.investment_cost),
      risk_probability: toNumberOrNull(roi.risk_probability),
      severity_factor: toNumberOrNull(roi.severity_factor),
    },
  };
}

function SectionValuePreview({ value }) {
  if (value === null || value === undefined || value === "" || (Array.isArray(value) && !value.length)) {
    return <div className={styles.empty}>Aucune donnee disponible.</div>;
  }
  if (Array.isArray(value)) {
    return (
      <ul className={styles.nestedList}>
        {value.map((item, index) => (
          <li key={`${index}-${typeof item}`}>{typeof item === "object" ? <SectionValuePreview value={item} /> : formatMetricValue(item)}</li>
        ))}
      </ul>
    );
  }
  if (typeof value === "object") {
    const entries = Object.entries(value).filter(([, inner]) => !(inner === null || inner === undefined || inner === "" || (Array.isArray(inner) && !inner.length)));
    return (
      <div className={styles.detailCardGrid}>
        {entries.map(([key, inner]) => (
          <div key={key} className={styles.detailCard}>
            <div className={styles.detailLabel}>{key.replaceAll("_", " ")}</div>
            <div className={styles.detailValue}><SectionValuePreview value={inner} /></div>
          </div>
        ))}
      </div>
    );
  }
  return <div className={styles.detailText}>{formatMetricValue(value)}</div>;
}

export default function ReportStudioClient() {
  const [apiBaseInput, setApiBaseInput] = useState("");
  const [form, setForm] = useState(INITIAL_FORM);
  const [operationSheet, setOperationSheet] = useState(INITIAL_OPERATION_SHEET);
  const [psychosocial, setPsychosocial] = useState(INITIAL_PSYCHOSOCIAL);
  const [roi, setRoi] = useState(INITIAL_ROI);
  const [historyItems, setHistoryItems] = useState([]);
  const [report, setReport] = useState(null);
  const [reportBundle, setReportBundle] = useState(null);
  const [powerBiExport, setPowerBiExport] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [compareBeforeId, setCompareBeforeId] = useState("");
  const [compareAfterId, setCompareAfterId] = useState("");
  const [activeReportId, setActiveReportId] = useState("");
  const [selectedSectionId, setSelectedSectionId] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const apiBase = useMemo(() => resolveApiBase(apiBaseInput), [apiBaseInput]);
  const client = useMemo(() => createReportStudioClient(apiBase), [apiBase]);
  const bundle = reportBundle?.bundle || null;
  const manifest = reportBundle?.manifest || bundle?.report_blueprint || null;
  const sections = manifest?.sections || [];
  const sectionMap = useMemo(() => bundle?.report_sections || {}, [bundle]);
  const selectedSection = sections.find((item) => item.section_id === selectedSectionId) || sections[0] || null;
  const selectedDetails = selectedSection ? sectionMap[SECTION_DATA_KEYS[selectedSection.section_id] || selectedSection.section_id] : null;
  const reportId = report?.metadata?.report_id || activeReportId || "";
  const executive = report?.executive_summary || {};
  const powerBiTables = powerBiExport?.tables || {};
  const urgentActions = bundle?.report_sections?.recommendations_hierarchized || report?.recommendations || [];

  async function loadHistory() {
    const payload = await client.getReportHistory();
    const items = payload?.items || [];
    setHistoryItems(items);
    if (!compareBeforeId && items[0]?.report_id) setCompareBeforeId(items[0].report_id);
    if (!compareAfterId && items[1]?.report_id) setCompareAfterId(items[1].report_id);
  }

  async function hydrateReport(nextReport) {
    const nextReportId = nextReport?.metadata?.report_id || "";
    setReport(nextReport || null);
    setActiveReportId(nextReportId);
    if (nextReport?.metadata?.language) {
      setForm((current) => ({ ...current, language: nextReport.metadata.language }));
    }
    const [bundlePayload, powerBiPayload] = await Promise.all([
      nextReportId ? client.getReportBundle(nextReportId).catch(() => null) : Promise.resolve(null),
      nextReportId ? client.getReportPowerBi(nextReportId).catch(() => null) : Promise.resolve(null),
    ]);
    setReportBundle(bundlePayload || null);
    setPowerBiExport(powerBiPayload || null);
    setSelectedSectionId(bundlePayload?.manifest?.sections?.[0]?.section_id || "");
  }

  useEffect(() => {
    loadHistory().catch((nextError) => setError(String(nextError?.message || nextError)));
  }, [apiBase]);

  const generalFields = [
    ["Analysis ID", "analysisId"], ["Operateur", "operator"], ["Role operateur", "operatorRole"], ["Poste", "station"],
    ["Tache", "task"], ["Site", "site"], ["Atelier", "workshop"], ["Ligne", "line"], ["Scenario", "scenario"], ["Confidentialite", "confidentiality"],
  ];
  const prescribedFields = [
    ["Tache prescrite", "task_name"], ["Reference fiche", "sheet_reference"], ["Cycle theorique (s)", "cycle_time_sec"], ["Cadence / min", "cadence_per_min"],
    ["Posture prescrite", "prescribed_posture"], ["Zone d'atteinte", "reach_envelope"],
  ];
  const psychosocialFields = [
    ["Pression cadence /100", "pace_pressure"], ["Stress temporel /100", "temporal_stress"], ["Interruptions /100", "interruptions"],
    ["Incertitude /100", "uncertainty"], ["Pénibilité perçue /100", "perceived_physical_strain"],
  ];
  const roiFields = [
    ["Jours perdus", "lost_days"], ["Cout salarial / jour", "salary"], ["Investissement", "investment_cost"], ["Probabilite risque", "risk_probability"], ["Facteur severite", "severity_factor"],
  ];
  const metricCards = [
    ["Risque global", bundle?.summary?.risk_band || executive.risk_level],
    ["Confiance", bundle?.summary?.confidence_index || report?.metadata?.confidence_score],
    ["Sections", sections.length || 0],
    ["Tables analytiques", Object.keys(powerBiTables).length || 0],
  ];
  const topPriorityZones = bundle?.report_sections?.executive_summary?.priority_zones || executive.top_risks || [];
  const figureCatalog = bundle?.report_sections?.figure_catalog || [];
  const comparisonSummary = [
    ["Réduction risque", comparison?.risk_reduction],
    ["Réduction fatigue", comparison?.fatigue_reduction],
    ["Gain conformité", comparison?.conformity_delta],
    ["Delta ROI", comparison?.roi_delta],
  ];

  async function handleGenerate() {
    const analysisId = Number(form.analysisId || 0);
    if (!analysisId) {
      setError("Un analysis_id valide est requis.");
      return;
    }
    setBusy("generate");
    setError("");
    setNotice("");
    try {
      const generated = await client.generateReport(buildGeneratePayload(form, operationSheet, psychosocial, roi));
      await hydrateReport(generated);
      await loadHistory();
      setNotice("Rapport scientifique premium genere et charge depuis le backend.");
    } catch (nextError) {
      setError(String(nextError?.message || nextError));
    } finally {
      setBusy("");
    }
  }

  async function handleOpenHistory(targetReportId) {
    setBusy("load");
    setError("");
    try {
      const payload = await client.getReport(targetReportId);
      await hydrateReport(payload);
      setNotice(`Rapport ${targetReportId} charge.`);
    } catch (nextError) {
      setError(String(nextError?.message || nextError));
    } finally {
      setBusy("");
    }
  }

  async function handleCompare() {
    if (!compareBeforeId || !compareAfterId || compareBeforeId === compareAfterId) {
      setError("Selectionnez deux rapports differents pour la comparaison.");
      return;
    }
    setBusy("compare");
    setError("");
    try {
      const payload = await client.compareReports({
        before_report_id: compareBeforeId,
        after_report_id: compareAfterId,
        operator: form.operator || undefined,
        station: form.station || undefined,
        intervention_phase: form.interventionPhase,
      });
      setComparison(payload);
      setNotice("Comparaison avant / après calculée.");
    } catch (nextError) {
      setError(String(nextError?.message || nextError));
    } finally {
      setBusy("");
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <section className={styles.hero}>
          <div>
            <div className={styles.eyebrow}>ErgoAI TMS Scientific Report Studio</div>
            <h1 className={styles.title}>Rapports scientifiques premium et exports backend</h1>
            <p className={styles.subtitle}>PDF, HTML, JSON, tables ZIP, bundle scientifique et Power BI ready a partir du meme rapport versionne.</p>
          </div>
          <div className={styles.heroAside}>
            <div className={styles.pillRow}><span className={styles.pill}>APA</span><span className={styles.pill}>Versionne</span><span className={styles.pill}>Power BI</span></div>
            <div className={styles.heroCard}><div className={styles.heroCardTitle}>API active</div><div className={`${styles.heroCardText} ${styles.mono}`}>{apiBase}</div></div>
          </div>
        </section>

        <div className={styles.grid}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2 className={styles.panelTitle}>Génération backend</h2>
                <p className={styles.panelSubtitle}>Contexte poste, prescrit, psychosocial et ROI documenté sans inventer d&apos;hypothèses.</p>
              </div>
            </div>
            <div className={styles.panelBody}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>API base</label>
                  <input className={styles.input} value={apiBaseInput} onChange={(event) => setApiBaseInput(event.target.value)} placeholder="http://127.0.0.1:8000" />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Langue du rapport</label>
                  <select className={styles.select} value={form.language} onChange={(event) => setForm((current) => ({ ...current, language: event.target.value }))}>
                    <option value="fr">Français</option>
                    <option value="tn">Tunisie</option>
                    <option value="en">English</option>
                    <option value="ar">العربية</option>
                  </select>
                </div>
                {generalFields.map(([label, key]) => (
                  <div key={key} className={styles.formGroup}>
                    <label className={styles.label}>{label}</label>
                    <input className={styles.input} value={form[key]} onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))} />
                  </div>
                ))}
                <div className={`${styles.formGroup} ${styles.wide}`}>
                  <label className={styles.label}>Titre du rapport</label>
                  <input className={styles.input} value={form.reportTitle} onChange={(event) => setForm((current) => ({ ...current, reportTitle: event.target.value }))} />
                </div>
                <div className={`${styles.formGroup} ${styles.wide}`}>
                  <label className={styles.label}>Sous-titre scientifique</label>
                  <input className={styles.input} value={form.scientificSubtitle} onChange={(event) => setForm((current) => ({ ...current, scientificSubtitle: event.target.value }))} />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Branding</label>
                  <input className={styles.input} value={form.brandingLabel} onChange={(event) => setForm((current) => ({ ...current, brandingLabel: event.target.value }))} />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Auteur moteur</label>
                  <input className={styles.input} value={form.authorLabel} onChange={(event) => setForm((current) => ({ ...current, authorLabel: event.target.value }))} />
                </div>
                <div className={`${styles.formGroup} ${styles.wide}`}>
                  <label className={styles.label}>Notes terrain</label>
                  <textarea className={styles.textarea} value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} />
                </div>
              </div>

              <div className={styles.subsectionTitle}>Travail prescrit</div>
              <div className={styles.formGrid}>
                {prescribedFields.map(([label, key]) => (
                  <div key={key} className={styles.formGroup}>
                    <label className={styles.label}>{label}</label>
                    <input className={styles.input} value={operationSheet[key]} onChange={(event) => setOperationSheet((current) => ({ ...current, [key]: event.target.value }))} />
                  </div>
                ))}
                <div className={`${styles.formGroup} ${styles.wide}`}>
                  <label className={styles.label}>Sequence theorique</label>
                  <textarea className={styles.textarea} value={operationSheet.gesture_sequence_text} onChange={(event) => setOperationSheet((current) => ({ ...current, gesture_sequence_text: event.target.value }))} />
                </div>
              </div>

              <div className={styles.subsectionTitle}>Psychosocial et organisation</div>
              <div className={styles.formGrid}>
                {psychosocialFields.map(([label, key]) => (
                  <div key={key} className={styles.formGroup}>
                    <label className={styles.label}>{label}</label>
                    <input className={styles.input} value={psychosocial[key]} onChange={(event) => setPsychosocial((current) => ({ ...current, [key]: event.target.value }))} />
                  </div>
                ))}
                <div className={`${styles.formGroup} ${styles.wide}`}>
                  <label className={styles.label}>Commentaires operateur</label>
                  <textarea className={styles.textarea} value={psychosocial.operator_comments_text} onChange={(event) => setPsychosocial((current) => ({ ...current, operator_comments_text: event.target.value }))} />
                </div>
              </div>

              <div className={styles.subsectionTitle}>ROI prévention documenté</div>
              <div className={styles.formGrid}>
                {roiFields.map(([label, key]) => (
                  <div key={key} className={styles.formGroup}>
                    <label className={styles.label}>{label}</label>
                    <input className={styles.input} value={roi[key]} onChange={(event) => setRoi((current) => ({ ...current, [key]: event.target.value }))} />
                  </div>
                ))}
              </div>
              <div className={styles.helper}>Le ROI reste non calculé tant que les hypothèses économiques ne sont pas documentées.</div>
              <div className={styles.buttonRow}>
                <button className={styles.button} type="button" onClick={handleGenerate} disabled={busy === "generate"}>{busy === "generate" ? "Génération..." : "Générer le rapport"}</button>
                <button className={styles.buttonAlt} type="button" onClick={() => loadHistory().catch((nextError) => setError(String(nextError?.message || nextError)))}>Actualiser l&apos;historique</button>
              </div>
              {notice ? <div className={styles.notice}>{notice}</div> : null}
              {error ? <div className={styles.error}>{error}</div> : null}
            </div>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2 className={styles.panelTitle}>Historique des rapports</h2>
                <p className={styles.panelSubtitle}>Ouverture d&apos;un rapport persistant avec son bundle et ses tables.</p>
              </div>
            </div>
            <div className={styles.panelBody}>
              {historyItems.length ? (
                <div className={styles.historyList}>
                  {historyItems.map((item) => (
                    <button key={item.report_id} type="button" className={`${styles.historyCard} ${activeReportId === item.report_id ? styles.historyCardActive : ""}`} onClick={() => handleOpenHistory(item.report_id)}>
                      <div className={styles.listTitle}>{item.title || `Rapport ${item.report_id}`}</div>
                      <div className={styles.listText}>{item.operator || "Operateur"} - {item.station || "Station"}</div>
                      <div className={styles.historyMeta}><span className={styles.tag}>{item.report_id}</span><span className={styles.warnTag}>{item.risk_level || "Risque derived"}</span></div>
                    </button>
                  ))}
                </div>
              ) : <div className={styles.empty}>Aucun rapport trouve pour l&apos;instant.</div>}
            </div>
          </section>
        </div>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>Rapport actif et exports</h2>
              <p className={styles.panelSubtitle}>Le meme rapport versionne alimente le studio, les exports et la couche Power BI.</p>
            </div>
            {reportId ? <span className={styles.tag}>{reportId}</span> : null}
          </div>
          <div className={styles.panelBody}>
            {report ? (
              <>
                <div className={styles.metrics}>
                  {metricCards.map(([label, value]) => (
                    <div key={label} className={styles.metricCard}>
                      <div className={styles.metricLabel}>{label}</div>
                      <div className={styles.metricValue}>{formatMetricValue(value)}</div>
                    </div>
                  ))}
                </div>
                <div className={styles.buttonRow}>
                  <button className={styles.button} type="button" onClick={() => client.exportReportPDF(reportId, { language: form.language, report_title: form.reportTitle, scientific_subtitle: form.scientificSubtitle }).catch((nextError) => setError(String(nextError?.message || nextError)))} disabled={!reportId}>PDF</button>
                  <button className={styles.buttonAlt} type="button" onClick={() => client.exportReportHTML(reportId, { language: form.language, report_title: form.reportTitle, scientific_subtitle: form.scientificSubtitle }).catch((nextError) => setError(String(nextError?.message || nextError)))} disabled={!reportId}>HTML</button>
                  <button className={styles.buttonAlt} type="button" onClick={() => client.exportReportJson(reportId).catch((nextError) => setError(String(nextError?.message || nextError)))} disabled={!reportId}>JSON</button>
                  <button className={styles.buttonAlt} type="button" onClick={() => client.exportReportPowerBi(reportId).catch((nextError) => setError(String(nextError?.message || nextError)))} disabled={!reportId}>Power BI</button>
                  <button className={styles.buttonGhost} type="button" onClick={() => client.exportReportTables(reportId).catch((nextError) => setError(String(nextError?.message || nextError)))} disabled={!reportId}>Tables ZIP</button>
                  <button className={styles.buttonGhost} type="button" onClick={() => client.exportReportBundle(reportId, { language: form.language, report_title: form.reportTitle, scientific_subtitle: form.scientificSubtitle }).catch((nextError) => setError(String(nextError?.message || nextError)))} disabled={!reportId}>Bundle</button>
                </div>
                <div className={styles.split} style={{ marginTop: 14 }}>
                  <div className={styles.listItem}><div className={styles.listTitle}>Résumé exécutif</div><div className={styles.listText}>{executive.narrative || "À préciser"}</div></div>
                  <div className={styles.listItem}><div className={styles.listTitle}>Zones prioritaires</div><div className={styles.listText}>{Array.isArray(topPriorityZones) && topPriorityZones.length ? topPriorityZones.join(", ") : "À préciser"}</div></div>
                </div>
              </>
            ) : <div className={styles.empty}>Aucun rapport actif.</div>}
          </div>
        </section>

        <div className={styles.split}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2 className={styles.panelTitle}>Sections du rapport</h2>
                <p className={styles.panelSubtitle}>Chaque section garde sa synthèse managériale, sa lecture experte et sa preuve détaillée.</p>
              </div>
            </div>
            <div className={styles.panelBody}>
              {sections.length ? (
                <div className={styles.sectionShell}>
                  <div className={styles.sectionNav}>
                    {sections.map((section) => (
                      <button key={section.section_id} type="button" className={`${styles.sectionButton} ${selectedSectionId === section.section_id ? styles.sectionButtonActive : ""}`} onClick={() => setSelectedSectionId(section.section_id)}>
                        <span className={styles.sectionButtonIndex}>{section.section_number}</span>
                        <span><strong>{section.title}</strong><small>{section.confidence_level || "derived"}</small></span>
                      </button>
                    ))}
                  </div>
                  <div className={styles.sectionInspector}>
                    {selectedSection ? (
                      <>
                        <div className={styles.detailCardGrid}>
                          <div className={styles.detailCard}><div className={styles.detailLabel}>Synthese manageriale</div><div className={styles.detailText}>{selectedSection.managerial_synthesis || "derived"}</div></div>
                          <div className={styles.detailCard}><div className={styles.detailLabel}>Lecture experte</div><div className={styles.detailText}>{selectedSection.expert_reading || "derived"}</div></div>
                          <div className={styles.detailCard}><div className={styles.detailLabel}>Lecture terrain</div><div className={styles.detailText}>{selectedSection.operational_reading || "derived"}</div></div>
                          <div className={styles.detailCard}><div className={styles.detailLabel}>Justification methodologique</div><div className={styles.detailText}>{selectedSection.methodological_justification || "derived"}</div></div>
                        </div>
                        <div className={styles.subsectionTitle}>Observe / calcule / interprete / hypothetique</div>
                        <SectionValuePreview value={{ observed: selectedSection.observed, calculated: selectedSection.calculated, interpreted: selectedSection.interpreted, hypothetical: selectedSection.hypothetical, needs_additional_analysis: selectedSection.needs_additional_analysis }} />
                        <div className={styles.subsectionTitle}>Contenu detaille</div>
                        <SectionValuePreview value={selectedDetails} />
                      </>
                    ) : <div className={styles.empty}>La structure apparaîtra après génération.</div>}
                  </div>
                </div>
              ) : <div className={styles.empty}>La structure apparaîtra après génération.</div>}
            </div>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2 className={styles.panelTitle}>Figures, actions et tables</h2>
                <p className={styles.panelSubtitle}>Lien direct entre media, scores, recommandations et couche analytique.</p>
              </div>
            </div>
            <div className={styles.panelBody}>
              {urgentActions.length ? <div className={styles.list}>{urgentActions.slice(0, 4).map((item, index) => <div key={item?.id || item?.action_id || index} className={styles.listItem}><div className={styles.listTitle}>{item?.title || item?.action || `Action ${index + 1}`}</div><div className={styles.listText}>Priorité: {item?.priority || item?.urgency || "derived"}<br />Impact: {item?.impact || item?.expected_impact || "À préciser"}</div></div>)}</div> : <div className={styles.empty}>Aucune action prioritaire disponible.</div>}
              {figureCatalog.length ? <div className={styles.figureGrid} style={{ marginTop: 12 }}>{figureCatalog.slice(0, 3).map((figure, index) => <figure key={figure.figure_id || index} className={styles.figureCard}>{figure.image_url ? <img src={figure.image_url} alt={figure.title || `Figure ${index + 1}`} /> : null}<figcaption className={styles.figureCaption}><div className={styles.figureId}>{figure.figure_id || `Figure ${index + 1}`}</div><div className={styles.figureText}>{figure.title || figure.caption || "Figure scientifique"}</div></figcaption></figure>)}</div> : null}
              <div className={styles.subsectionTitle}>Tables exportables</div>
              {Object.keys(powerBiTables).length ? <div className={styles.detailCardGrid}>{Object.entries(powerBiTables).slice(0, 8).map(([tableName, rows]) => <div key={tableName} className={styles.detailCard}><div className={styles.detailLabel}>{tableName}</div><div className={styles.metricValue}>{Array.isArray(rows) ? rows.length : 0}</div><div className={styles.metricHint}>lignes</div></div>)}</div> : <div className={styles.empty}>Le bundle Power BI apparaîtra après chargement.</div>}
            </div>
          </section>
        </div>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>Comparaison avant / après</h2>
              <p className={styles.panelSubtitle}>Deltas segmentaires, risque global, fatigue drift, conformité et ROI.</p>
            </div>
          </div>
          <div className={styles.panelBody}>
            <div className={styles.comparisonGrid}>
              <div className={styles.comparisonSidebar}>
                <div className={styles.formGroup}><label className={styles.label}>Rapport avant</label><select className={styles.select} value={compareBeforeId} onChange={(event) => setCompareBeforeId(event.target.value)}><option value="">Sélectionner</option>{historyItems.map((item) => <option key={`before-${item.report_id}`} value={item.report_id}>{item.report_id}</option>)}</select></div>
                <div className={styles.formGroup}><label className={styles.label}>Rapport après</label><select className={styles.select} value={compareAfterId} onChange={(event) => setCompareAfterId(event.target.value)}><option value="">Sélectionner</option>{historyItems.map((item) => <option key={`after-${item.report_id}`} value={item.report_id}>{item.report_id}</option>)}</select></div>
                <button className={styles.button} type="button" onClick={handleCompare} disabled={busy === "compare"}>{busy === "compare" ? "Comparaison..." : "Comparer"}</button>
              </div>
              <div>
                {comparison ? (
                  <>
                    <div className={styles.metrics} style={{ marginBottom: 14 }}>{comparisonSummary.map(([label, value]) => <div key={label} className={styles.metricCard}><div className={styles.metricLabel}>{label}</div><div className={styles.metricValue}>{formatMetricValue(value)}</div></div>)}</div>
                    <div className={styles.listItem} style={{ marginBottom: 12 }}><div className={styles.listTitle}>Lecture managériale</div><div className={styles.listText}>{comparison.managerial_reading}<br />{comparison.method_note}</div></div>
                    <div style={{ overflowX: "auto" }}>
                      <table className={styles.sectionTable}>
                        <thead><tr><th>Segment</th><th>Avant</th><th>Après</th><th>Delta</th></tr></thead>
                        <tbody>{(comparison.segment_deltas || []).map((row) => <tr key={row.segment}><td>{row.label || row.segment}</td><td>{row.before_score}</td><td>{row.after_score}</td><td className={row.delta > 0 ? styles.deltaPositive : styles.deltaNegative}>{row.delta > 0 ? `+${row.delta}` : row.delta}</td></tr>)}</tbody>
                      </table>
                    </div>
                  </>
                ) : <div className={styles.empty}>Selectionnez deux rapports pour activer la comparaison.</div>}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}


