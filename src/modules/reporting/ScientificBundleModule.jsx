"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";
import { useMemo, useState } from "react";

import CardShell from "../../components/common/CardShell";
import MetricRow from "../../components/common/MetricRow";
import SmartToast from "../../components/common/SmartToast";
import { createReportService } from "../../services/reportService";
import { downloadBlob, downloadJson, downloadText } from "../../utils/exportHelpers";
import { buildDetailedReportPayload, buildScientificHtmlReport } from "../../utils/reportHtmlBuilder";

function PreviewList({ P, title, items }) {
  const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];
  return (
    <div style={{ padding: 12, borderRadius: 12, border: `1px solid ${P.borderGlow}`, background: `${P.bgSecondary}55` }}>
      <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 8 }}>{title}</div>
      <div style={{ display: "grid", gap: 8 }}>
        {safeItems.length ? (
          safeItems.slice(0, 5).map((item, index) => (
            <div key={`${title}-${index}`} style={{ fontSize: 10, color: P.textSecondary, lineHeight: 1.55 }}>
              {typeof item === "string" ? item : item?.title || item?.headline || item?.figure_id || JSON.stringify(item)}
            </div>
          ))
        ) : (
          <div style={{ fontSize: 10, color: P.textMuted }}>Aucune donnee.</div>
        )}
      </div>
    </div>
  );
}

function ContractCard({ P, title, body }) {
  return (
    <div style={{ padding: 12, borderRadius: 12, border: `1px solid ${P.borderGlow}`, background: `${P.bgSecondary}55` }}>
      <div style={{ fontSize: 12, fontWeight: 800 }}>{title}</div>
      <div style={{ marginTop: 8, fontSize: 10, color: P.textSecondary, lineHeight: 1.6 }}>{body}</div>
    </div>
  );
}

export default function ScientificBundleModule({
  P,
  apiBase,
  bundle,
  analysisId,
  operationSheet,
  mediaBundle,
  analysis,
  operatorName,
  stationMode,
  scenarioMode,
  pushToast,
}) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [isExportingPdf, setIsExportingPdf] = useState(false);
  const reportService = useMemo(() => createReportService(apiBase), [apiBase]);
  const sections = bundle?.report_sections || {};
  const reportBlueprint = bundle?.report_blueprint || sections?.report_manifest || {};
  const apaReferences = sections?.apa_references || bundle?.literature_references || [];
  const figureCatalog = sections?.figure_catalog || mediaBundle?.reference_media || [];
  const rootCauses = sections?.root_causes_probables || [];
  const structuredSections = reportBlueprint?.sections || sections?.structured_sections || [];
  const apiContracts = reportBlueprint?.api_endpoints || sections?.expert_appendix?.api_contract || [];
  const powerBiContracts = reportBlueprint?.powerbi_tables || sections?.expert_appendix?.powerbi_contract || [];
  const htmlPreview = useMemo(
    () =>
      buildScientificHtmlReport({
        bundle,
        operationSheet,
        operatorName,
        stationMode,
        scenarioMode,
        analysisId,
      }),
    [analysisId, bundle, operationSheet, operatorName, scenarioMode, stationMode]
  );
  const notMeasured = "not measured";

  async function handleDetailedPdfExport() {
    const effectiveAnalysisId = analysisId || analysis?.analysis_id || analysis?.id || "live-session";

    setIsExportingPdf(true);
    try {
      const payload = buildDetailedReportPayload({
        analysisId: effectiveAnalysisId,
        operationSheet,
        operatorName,
        stationMode,
        scenarioMode,
      });
            if (analysisId) {
        const blob = await reportService.detailedReport(effectiveAnalysisId, payload);
        downloadBlob(`rapport-scientifique-detaille-${effectiveAnalysisId}.pdf`, blob);
        pushToast?.("Rapport detaille", "PDF scientifique detaille genere avec succes.", "info");
      } else {
        const printWindow = window.open("", "_blank", "width=1100,height=900");
        if (!printWindow) {
          pushToast?.("Rapport detaille", "Autorise les pop-ups pour generer le PDF navigateur.", "warning");
          return;
        }

        printWindow.document.open();
        printWindow.document.write(htmlPreview);
        printWindow.document.close();

        printWindow.onload = function () {
          printWindow.print();
        };

        pushToast?.("Rapport detaille", "PDF navigateur ouvert. Choisis Enregistrer au format PDF.", "info");
      }
    } catch (error) {
      pushToast?.("Rapport detaille", String(error?.message || error), "error");
    } finally {
      setIsExportingPdf(false);
    }
  }

  return (
    <CardShell
      P={P}
      title="Rapport Scientifique Complet"
      subtitle="PDF multi-pages, HTML imprimable riche, JSON structure, figures, annexes et references APA"
      accent={P.accentCyan}
      right={
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => downloadJson(`scientific-bundle-${analysisId || "current"}.json`, bundle || {})}
            style={{ padding: "8px 10px", borderRadius: 10, border: `1px solid ${P.borderGlow}`, background: `${P.accentCyan}14`, color: P.accentCyan, cursor: "pointer", fontWeight: 700 }}
          >
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => downloadText(`scientific-report-${analysisId || "current"}.html`, htmlPreview, "text/html;charset=utf-8")}
            style={{ padding: "8px 10px", borderRadius: 10, border: `1px solid ${P.borderGlow}`, background: `${P.accentTeal}14`, color: P.accentTeal, cursor: "pointer", fontWeight: 700 }}
          >
            Export HTML
          </button>
          <button
            type="button"
            disabled={isExportingPdf}
            onClick={handleDetailedPdfExport}
            style={{
              padding: "8px 10px",
              borderRadius: 10,
              border: `1px solid ${P.borderGlow}`,
              background: `${P.accentOrange}16`,
              color: P.accentOrange,
              cursor: "pointer",
              fontWeight: 700,
              opacity: 1,
            }}
          >
            {isExportingPdf ? "Generation..." : "PDF scientifique complet"}
          </button>
        </div>
      }
    >
      <div style={{ display: "grid", gap: 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <div style={{ display: "grid", gap: 8 }}>
            <MetricRow P={P} label="Generated at" value={bundle?.generated_at || notMeasured} />
            <MetricRow P={P} label="Sections" value={Object.keys(sections).length} />
            <MetricRow P={P} label="Bundle risk" value={bundle?.summary?.risk_band || bundle?.summary?.risk || notMeasured} />
            <MetricRow P={P} label="Figures" value={figureCatalog.length} />
            <MetricRow P={P} label="References APA" value={apaReferences.length} />
          </div>
          <SmartToast
            P={P}
            title="Rapport scientifique"
            tone={P.accentCyan}
            message="Le moteur exporte un rapport scientifique complet multi-pages: travail prescrit, travail reel, TMS probable, fatigue, psychosocial, ROI, figures, annexes et references APA."
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <PreviewList P={P} title="Sections obligatoires" items={Object.keys(sections)} />
          <PreviewList P={P} title="Causes racines probables" items={rootCauses} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <PreviewList P={P} title="Figures et schemas" items={figureCatalog} />
          <PreviewList P={P} title="References APA" items={apaReferences} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <PreviewList
            P={P}
            title="Architecture des sections"
            items={structuredSections.map((item) => `${item.section_number}. ${item.title}`)}
          />
          <PreviewList
            P={P}
            title="Regles observe / calcule / interprete / hypothetique"
            items={Object.entries(reportBlueprint?.distinction_model || {}).map(([key, value]) => `${key}: ${value}`)}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <ContractCard
            P={P}
            title="Endpoints reporting"
            body={apiContracts.map((item) => `${item.method} ${item.path} - ${item.purpose}`).join("\n")}
          />
          <ContractCard
            P={P}
            title="Exports et versionning"
            body={`Version: ${reportBlueprint?.version || bundle?.versioning?.bundle_version || notMeasured}\nSoftware: ${reportBlueprint?.software_version || bundle?.versioning?.software_version || notMeasured}\nExports: ${(reportBlueprint?.exports || []).join(", ") || notMeasured}`}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <PreviewList
            P={P}
            title="Tables Power BI"
            items={powerBiContracts.map((item) => `${item.table}: ${(item.fields || []).slice(0, 6).join(", ")}`)}
          />
          <PreviewList
            P={P}
            title="Sections premium par audience"
            items={structuredSections.slice(0, 6).map((item) => `${item.title} - ${item.managerial_synthesis}`)}
          />
        </div>

        <div style={{ padding: 12, borderRadius: 12, border: `1px solid ${P.borderGlow}`, background: `${P.bgSecondary}55` }}>
          <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 8 }}>Contexte de rapport actif</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <MetricRow P={P} label="Operateur" value={operatorName || notMeasured} />
            <MetricRow P={P} label="Station" value={stationMode || operationSheet?.station || notMeasured} />
            <MetricRow P={P} label="Scenario" value={scenarioMode || notMeasured} />
            <MetricRow P={P} label="Fiche tache" value={operationSheet?.task_name || notMeasured} />
            <MetricRow P={P} label="Cycle theorique" value={operationSheet?.cycle_time_sec || notMeasured} />
            <MetricRow P={P} label="Analyse persistee" value={analysisId ? "oui" : "non"} />
          </div>
          {analysis ? (
            <div style={{ marginTop: 10, fontSize: 10, color: P.textSecondary, lineHeight: 1.55 }}>
              Le HTML exporte embarque le bundle courant et la galerie scientifique; le PDF detaille backend consolide les champs de l'analyse stockee pour un rendu documentaire plus stable.
            </div>
          ) : null}
        </div>
      </div>
    </CardShell>
  );
}











