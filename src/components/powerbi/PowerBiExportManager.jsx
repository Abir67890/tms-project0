import { downloadJson } from "../../utils/exportHelpers";

function TablePreview({ P, title, rows }) {
  const safeRows = Array.isArray(rows) ? rows : [];
  if (!safeRows.length) {
    return (
      <div style={{ padding: 12, borderRadius: 12, background: `${P.bgSecondary}55`, border: `1px solid ${P.borderGlow}` }}>
        <div style={{ fontSize: 12, fontWeight: 800 }}>{title}</div>
        <div style={{ marginTop: 8, fontSize: 11, color: P.textSecondary }}>No measured rows available yet.</div>
      </div>
    );
  }

  const columns = Object.keys(safeRows[0]).slice(0, 4);

  return (
    <div style={{ padding: 12, borderRadius: 12, background: `${P.bgSecondary}55`, border: `1px solid ${P.borderGlow}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
        <div style={{ fontSize: 12, fontWeight: 800 }}>{title}</div>
        <div style={{ fontSize: 10, color: P.textSecondary }}>{safeRows.length} rows</div>
      </div>
      <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
        {safeRows.slice(0, 3).map((row, index) => (
          <div key={`${title}-${index}`} style={{ padding: 10, borderRadius: 10, background: `${P.bgCard}88`, border: `1px solid ${P.borderGlow}` }}>
            {columns.map((column) => (
              <div key={column} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 10, marginTop: 4 }}>
                <span style={{ color: P.textSecondary }}>{column}</span>
                <span style={{ color: P.textPrimary, textAlign: "right", maxWidth: "58%" }}>{String(row[column])}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PowerBiExportManager({ P, exportBundle, analysisId }) {
  const tables = exportBundle?.tables || {};
  const daxMeasures = exportBundle?.dax_measures || [];
  const dashboardSpecs = exportBundle?.dashboard_specs || {};
  const tableEntries = Object.entries(tables);
  const modeLabel =
    exportBundle?.mode === "preview"
      ? "Previsualisation locale"
      : exportBundle?.mode === "live-preview"
      ? "Previsualisation live"
      : exportBundle?.mode === "waiting_for_measured_evidence"
      ? "En attente de mesures reelles"
      : "Export backend persiste";

  if (!exportBundle) {
    return (
      <div style={{ padding: 12, borderRadius: 12, background: `${P.bgSecondary}55`, border: `1px dashed ${P.borderGlow}`, color: P.textSecondary, fontSize: 11 }}>
        Données dérivées actives Power BI exploitable n'est encore chargee. Lance une analyse scientifique ou ouvre une analyse enregistree pour afficher les tables, les mesures DAX et la previsualisation du data mart.
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {exportBundle?.status === "derived" ? (
        <div style={{ padding: 12, borderRadius: 12, border: `1px solid ${P.borderGlow}`, background: `${P.accentAmber || "#ffb06b"}14`, color: P.textSecondary, fontSize: 11, lineHeight: 1.6 }}>
          La couche Power BI utilise maintenant un data mart dérivé actif : questionnaires, fatigue, prescrit/réel, ROI prévention, scores TMS et indicateurs cockpit alimentent les tables analytiques.
        </div>
      ) : null}

      <div style={{ padding: 12, borderRadius: 12, border: `1px solid ${P.borderGlow}`, background: `${P.bgSecondary}55` }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: P.textPrimary }}>{modeLabel}</div>
          <div style={{ fontSize: 10, color: P.textSecondary }}>{exportBundle?.generated_at || "generated now"}</div>
        </div>
        <div style={{ marginTop: 6, fontSize: 11, color: P.textSecondary, lineHeight: 1.55 }}>
          {exportBundle?.note ||
            "Le bloc Power BI fournit les tables analytiques, les relations et les mesures DAX necessaires au pilotage prevention."}
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 900, color: P.textPrimary }}>Power BI data mart preview</div>
          <div style={{ fontSize: 11, color: P.textSecondary, marginTop: 4 }}>
            Tables analytiques, mesures DAX suggerees et hierarchie site &gt; atelier &gt; poste &gt; operateur &gt; analyse.
          </div>
        </div>
       {exportBundle ? (
  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
    <button
      type="button"
      onClick={() => downloadJson(`powerbi-export-${analysisId || "current"}.json`, exportBundle)}
      style={{
        padding: "8px 10px",
        borderRadius: 10,
        border: `1px solid ${P.borderGlow}`,
        background: `${P.accentCyan}14`,
        color: P.accentCyan,
        cursor: "pointer",
        fontWeight: 700,
      }}
    >
      Export Power BI JSON
    </button>

    <button
      type="button"
      onClick={() => exportPowerBiPdf(exportBundle, analysisId || "current")}
      style={{
        padding: "8px 10px",
        borderRadius: 10,
        border: `1px solid ${P.borderGlow}`,
        background: `${P.accentPurple || "#8b5cf6"}14`,
        color: P.accentPurple || "#8b5cf6",
        cursor: "pointer",
        fontWeight: 700,
      }}
    >
      Export Power BI PDF
    </button>
  </div>
) : null}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
        {tableEntries.map(([name, rows]) => (
          <div key={name} style={{ padding: 12, borderRadius: 12, border: `1px solid ${P.borderGlow}`, background: `${P.bgSecondary}55` }}>
            <div style={{ fontSize: 11, color: P.textSecondary }}>{name}</div>
            <div style={{ marginTop: 6, fontSize: 24, fontWeight: 900, color: P.textPrimary }}>{Array.isArray(rows) ? rows.length : 0}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <TablePreview P={P} title="Analyses" rows={tables.analyses} />
        <TablePreview P={P} title="Gaps" rows={tables.gaps} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <TablePreview P={P} title="Segments" rows={tables.segments} />
        <TablePreview P={P} title="Recommendations" rows={tables.recommendations} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <TablePreview P={P} title="Timeline" rows={tables.timeline} />
        <TablePreview P={P} title="Actions" rows={tables.actions} />
      </div>

      {exportBundle?.alert_snapshot ? (
        <div style={{ padding: 12, borderRadius: 12, border: `1px solid ${P.borderGlow}`, background: `${P.bgSecondary}55` }}>
          <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 8 }}>Alert snapshot</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 8 }}>
            {[
              ["Status", exportBundle?.alert_snapshot?.global_status],
              ["Critical", exportBundle?.alert_snapshot?.critical_count],
              ["Open", exportBundle?.alert_snapshot?.open_count],
              ["Focus", (exportBundle?.alert_snapshot?.recommended_focus || []).join(" | ")],
            ].map(([label, value]) => (
              <div key={label} style={{ padding: 10, borderRadius: 10, background: `${P.bgCard}88`, border: `1px solid ${P.borderGlow}` }}>
                <div style={{ fontSize: 10, color: P.textSecondary }}>{label}</div>
                <div style={{ marginTop: 6, fontSize: 11, color: P.textPrimary, fontWeight: 800 }}>{String(value ?? "derived")}</div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {exportBundle?.five_dimension_summary ? (
        <div style={{ padding: 12, borderRadius: 12, border: `1px solid ${P.borderGlow}`, background: `${P.bgSecondary}55` }}>
          <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 8 }}>5D cockpit summary</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8 }}>
            {(exportBundle?.five_dimension_summary?.dimensions || []).map((dimension) => (
              <div key={dimension?.key} style={{ padding: 10, borderRadius: 10, background: `${P.bgCard}88`, border: `1px solid ${P.borderGlow}` }}>
                <div style={{ fontSize: 10, color: P.textSecondary }}>{dimension?.title}</div>
                <div style={{ marginTop: 6, fontSize: 24, fontWeight: 900, color: P.textPrimary }}>{dimension?.score}</div>
                <div style={{ marginTop: 4, fontSize: 10, color: P.textSecondary }}>{dimension?.severity}</div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div style={{ padding: 12, borderRadius: 12, border: `1px solid ${P.borderGlow}`, background: `${P.bgSecondary}55` }}>
        <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 8 }}>Suggested dashboards</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {Object.entries(dashboardSpecs).map(([name, items]) => (
            <div key={name} style={{ padding: 10, borderRadius: 10, background: `${P.bgCard}88`, border: `1px solid ${P.borderGlow}` }}>
              <div style={{ fontSize: 11, fontWeight: 800 }}>{name}</div>
              <div style={{ marginTop: 6, fontSize: 10, color: P.textSecondary, lineHeight: 1.55 }}>
                {(Array.isArray(items) ? items : []).join(", ")}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: 12, borderRadius: 12, border: `1px solid ${P.borderGlow}`, background: `${P.bgSecondary}55` }}>
        <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 8 }}>Suggested DAX measures</div>
        <div style={{ display: "grid", gap: 8 }}>
          {daxMeasures.map((item) => (
            <div key={item.name} style={{ padding: 10, borderRadius: 10, background: `${P.bgCard}88`, border: `1px solid ${P.borderGlow}` }}>
              <div style={{ fontSize: 11, fontWeight: 800 }}>{item.name}</div>
              <div style={{ marginTop: 6, fontSize: 10, color: P.textSecondary, fontFamily: "var(--tms-font-mono)" }}>{item.expression}</div>
              <div style={{ marginTop: 6, fontSize: 10, color: P.textSecondary }}>{item.description}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


function exportPowerBiPdf(bundle, analysisId = "current") {
  if (typeof window === "undefined") return;

  const safeBundle = bundle || {};
  const tables = safeBundle.tables || {};
  const tableNames = Object.keys(tables);

  const escapeHtml = (value) =>
    String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");

  const renderTable = (name, rows = []) => {
    const safeRows = Array.isArray(rows) ? rows : [];
    const columns = Array.from(
      safeRows.reduce((set, row) => {
        Object.keys(row || {}).forEach((key) => set.add(key));
        return set;
      }, new Set())
    ).slice(0, 8);

    if (!safeRows.length) {
      return `
        <section class="table-section">
          <h2>${escapeHtml(name)}</h2>
          <div class="empty">Aucune ligne disponible pour cette table.</div>
        </section>
      `;
    }

    return `
      <section class="table-section">
        <h2>${escapeHtml(name)} <span>${safeRows.length} lignes</span></h2>
        <table>
          <thead>
            <tr>${columns.map((col) => `<th>${escapeHtml(col)}</th>`).join("")}</tr>
          </thead>
          <tbody>
            ${safeRows
              .slice(0, 25)
              .map(
                (row) => `
                  <tr>
                    ${columns.map((col) => `<td>${escapeHtml(row[col])}</td>`).join("")}
                  </tr>
                `
              )
              .join("")}
          </tbody>
        </table>
      </section>
    `;
  };

  const daxRows = Array.isArray(safeBundle.dax_measures) ? safeBundle.dax_measures : [];

  const html = `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Power BI Export - ${escapeHtml(analysisId)}</title>
        <style>
          @page { size: A4; margin: 14mm; }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            font-family: Arial, Helvetica, sans-serif;
            color: #0f172a;
            background: #ffffff;
          }
          .cover {
            padding: 22px;
            border-radius: 18px;
            background: linear-gradient(135deg, #0f172a, #1e3a8a);
            color: white;
            margin-bottom: 18px;
          }
          .eyebrow {
            text-transform: uppercase;
            letter-spacing: 1px;
            font-size: 11px;
            opacity: 0.78;
            font-weight: 800;
          }
          h1 {
            margin: 8px 0 8px;
            font-size: 26px;
            line-height: 1.2;
          }
          .subtitle {
            font-size: 13px;
            line-height: 1.6;
            opacity: 0.88;
          }
          .meta {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 10px;
            margin: 16px 0;
          }
          .kpi {
            border: 1px solid #dbeafe;
            border-radius: 12px;
            padding: 10px;
            background: #f8fafc;
          }
          .kpi-label {
            font-size: 10px;
            color: #64748b;
            text-transform: uppercase;
            font-weight: 800;
          }
          .kpi-value {
            margin-top: 5px;
            font-size: 16px;
            font-weight: 900;
          }
          .table-section {
            page-break-inside: avoid;
            margin: 16px 0;
          }
          h2 {
            font-size: 15px;
            margin: 0 0 8px;
            color: #1e3a8a;
          }
          h2 span {
            font-size: 10px;
            color: #64748b;
            font-weight: 700;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 9px;
          }
          th {
            background: #eff6ff;
            color: #1e3a8a;
            text-align: left;
            padding: 6px;
            border: 1px solid #bfdbfe;
          }
          td {
            padding: 6px;
            border: 1px solid #e2e8f0;
            vertical-align: top;
            word-break: break-word;
          }
          .empty {
            border: 1px dashed #cbd5e1;
            border-radius: 10px;
            padding: 10px;
            color: #64748b;
            font-size: 11px;
          }
          .footer {
            margin-top: 18px;
            padding-top: 10px;
            border-top: 1px solid #e2e8f0;
            color: #64748b;
            font-size: 10px;
          }
        </style>
      </head>
      <body>
        <div class="cover">
          <div class="eyebrow">ErgoAI TMS - Power BI Export Layer</div>
          <h1>Rapport PDF du data mart Power BI</h1>
          <div class="subtitle">
            Tables analytiques, mesures DAX suggérées, hiérarchie site &gt; atelier &gt; poste &gt; opérateur &gt; analyse.
          </div>
        </div>

        <div class="meta">
          <div class="kpi">
            <div class="kpi-label">Analyse</div>
            <div class="kpi-value">${escapeHtml(analysisId)}</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Statut</div>
            <div class="kpi-value">${escapeHtml(safeBundle.status || "ready")}</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Mode</div>
            <div class="kpi-value">${escapeHtml(safeBundle.mode || "preview")}</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Tables</div>
            <div class="kpi-value">${tableNames.length}</div>
          </div>
        </div>

        ${safeBundle.note ? `<p class="subtitle">${escapeHtml(safeBundle.note)}</p>` : ""}

        ${tableNames.map((name) => renderTable(name, tables[name])).join("")}

        ${renderTable("DAX Measures", daxRows)}

        <div class="footer">
          PDF généré depuis ErgoAI TMS Cockpit - ${escapeHtml(new Date().toISOString())}
        </div>

        <script>
          window.onload = function () {
            window.print();
          };
        </script>
      </body>
    </html>
  `;

  const printWindow = window.open("", "_blank", "width=1100,height=900");
  if (!printWindow) return;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}
