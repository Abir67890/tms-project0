function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatNumber(value, digits = 1) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "—";
  return n.toFixed(digits).replace(/\.0$/, "");
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function joinHumanList(items, { limit = 4, fallback = "à préciser" } = {}) {
  const safeItems = asArray(items)
    .filter(Boolean)
    .map((item) => String(item).trim())
    .filter(Boolean);

  if (!safeItems.length) return fallback;

  const selected = safeItems.slice(0, limit);
  if (selected.length === 1) return selected[0];
  if (selected.length === 2) return `${selected[0]} et ${selected[1]}`;

  return `${selected.slice(0, -1).join(", ")} et ${selected[selected.length - 1]}`;
}

function safeText(value, fallback = "à préciser") {
  const text = String(value ?? "").trim();
  return text || fallback;
}

function normalizeBundle(input = {}) {
  const bundle = input?.bundle || input?.reportBundle || input?.scientific_bundle || input || {};
  const sections = bundle?.sections || bundle || {};

  return {
    raw: bundle,
    sections,
    summary: bundle?.summary || sections?.summary || bundle?.executive_summary || {},
    operator: sections?.report_cover?.operator || sections?.operator_station_task?.operator || bundle?.operator || "Opérateur non renseigné",
    station: sections?.report_cover?.station || sections?.operator_station_task?.station || bundle?.station || "Poste à préciser",
    scenario: sections?.report_cover?.scenario || bundle?.scenario || "Analyse ergonomique TMS",
    date: sections?.report_cover?.date || bundle?.date || new Date().toLocaleDateString("fr-FR"),
  };
}

function buildSection(title, paragraphs = [], options = {}) {
  const eyebrow = options.eyebrow ? `<div class="section-eyebrow">${escapeHtml(options.eyebrow)}</div>` : "";
  const safeParagraphs = asArray(paragraphs).filter(Boolean);

  return `
    <section class="report-section">
      ${eyebrow}
      <h2>${escapeHtml(title)}</h2>
      ${
        safeParagraphs.length
          ? safeParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("\n")
          : `<p>Aucune donnée consolidée disponible pour cette section.</p>`
      }
    </section>
  `;
}

function buildMetricCards(summary = {}) {
  const metrics = [
    ["Score composite", summary?.composite_score ?? summary?.composite ?? summary?.global_risk_score],
    ["RULA", summary?.rula_score ?? summary?.rula],
    ["REBA", summary?.reba_score ?? summary?.reba],
    ["OCRA", summary?.ocra_score ?? summary?.ocra],
    ["NIOSH", summary?.niosh_score ?? summary?.niosh],
    ["Fatigue", summary?.fatigue_index ?? summary?.fatigue],
    ["Confiance", summary?.confidence_index ?? summary?.confidence],
  ];

  return `
    <div class="metric-grid">
      ${metrics
        .map(
          ([label, value]) => `
            <div class="metric-card">
              <div class="metric-label">${escapeHtml(label)}</div>
              <div class="metric-value">${escapeHtml(formatNumber(value))}</div>
            </div>
          `
        )
        .join("")}
    </div>
  `;
}

function buildTable(title, rows = []) {
  const safeRows = asArray(rows);
  if (!safeRows.length) return "";

  return `
    <section class="report-section">
      <h2>${escapeHtml(title)}</h2>
      <table>
        <tbody>
          ${safeRows
            .map(
              ([key, value]) => `
                <tr>
                  <th>${escapeHtml(key)}</th>
                  <td>${escapeHtml(value)}</td>
                </tr>
              `
            )
            .join("")}
        </tbody>
      </table>
    </section>
  `;
}

export function buildScientificReportHtml(input = {}) {
  const normalized = normalizeBundle(input);
  const { sections, summary, operator, station, scenario, date } = normalized;

  const dominantSegments =
    summary?.dominant_segments ||
    summary?.segments ||
    sections?.segmental_diagnosis?.dominant_segments ||
    sections?.biomechanical_analysis?.dominant_segments ||
    [];

  const riskBand =
    summary?.risk_band ||
    summary?.risk_level ||
    sections?.executive_summary?.risk_band ||
    "à préciser";

  const prescritReel = sections?.prescribed_vs_real || sections?.prescrit_reel || {};
  const fatigue = sections?.fatigue_drift || sections?.fatigue || {};
  const psychosocial = sections?.psychosocial || sections?.rps || {};
  const roi = sections?.roi || sections?.prevention_roi || {};

  const paragraphsIntro = [
    `Ce rapport scientifique présente une lecture ergonomique du poste ${safeText(station)} pour ${safeText(operator)} dans le scénario ${safeText(scenario)}.`,
    `Le niveau de risque global est ${safeText(riskBand)}. Les segments à surveiller en priorité sont ${joinHumanList(dominantSegments, { fallback: "les segments à préciser" })}.`,
    "Ce document constitue une aide à la prévention et au pilotage HSE. Il ne remplace ni un diagnostic médical, ni une expertise terrain contradictoire.",
  ];

  const paragraphsBiomeca = [
    `L’analyse biomécanique met en évidence une sollicitation prioritaire au niveau de ${joinHumanList(dominantSegments, { fallback: "segments à préciser" })}.`,
    `Les scores RULA, REBA, OCRA et NIOSH doivent être lus ensemble afin d’apprécier la cohérence entre posture, répétitivité, effort, manutention éventuelle et dérive de fatigue.`,
    "Les résultats doivent être consolidés par l’observation terrain, l’entretien opérateur et la comparaison avec la fiche opératoire officielle.",
  ];

  const paragraphsPrescrit = [
    `La comparaison prescrit/réel permet d’identifier les écarts entre la tâche attendue et l’activité effectivement observée.`,
    `Cycle théorique : ${formatNumber(prescritReel?.prescribed_cycle_sec ?? prescritReel?.theoretical_cycle_sec)} secondes. Cycle observé : ${formatNumber(prescritReel?.observed_cycle_sec ?? prescritReel?.real_cycle_sec)} secondes.`,
    "Lorsque le prescrit et le réel divergent durablement, l’opérateur peut compenser par le tronc, les épaules ou les poignets, ce qui majore la charge biomécanique.",
  ];

  const paragraphsFatigue = [
    `La fatigue estimée est de ${formatNumber(summary?.fatigue_index ?? fatigue?.fatigue_index)}/100.`,
    "Une dérive de fatigue peut se traduire par une diminution de la stabilité posturale, une augmentation des compensations et une baisse de précision.",
    "Les micro-pauses, la rotation des tâches et l’ajustement de la cadence doivent être étudiés comme leviers de prévention.",
  ];

  const paragraphsPsy = [
    `Le score psychosocial ou organisationnel disponible est de ${formatNumber(psychosocial?.score ?? psychosocial?.combined_score)}/100.`,
    "Les facteurs psychosociaux ne remplacent pas la lecture biomécanique ; ils peuvent toutefois amplifier la contrainte, réduire la récupération et accélérer la dérive de fatigue.",
    `Amplificateurs plausibles : ${joinHumanList(psychosocial?.amplifiers, { fallback: "pression temporelle, interruptions, faible autonomie ou soutien insuffisant" })}.`,
  ];

  const paragraphsRoi = [
    `Coût probable de l’inaction : ${formatNumber(roi?.inaction_cost ?? roi?.cost_of_inaction)}.`,
    `ROI prévention estimé : ${formatNumber(roi?.prevention_roi ?? roi?.roi)} %.`,
    "Ces chiffres doivent être utilisés comme ordres de grandeur pour prioriser les investissements de prévention et non comme une promesse de gain garantie.",
  ];

  const contextRows = [
    ["Opérateur", operator],
    ["Poste", station],
    ["Scénario", scenario],
    ["Date", date],
    ["Confidentialité", sections?.report_cover?.confidentiality || "Usage interne prévention"],
    ["Logiciel", "ErgoAI TMS Cockpit"],
  ];

  return `<!doctype html>
  <html lang="fr">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>Rapport scientifique ergonomique TMS</title>
      <style>
        :root {
          --ink: #0f172a;
          --muted: #64748b;
          --line: #dbe4f0;
          --paper: #ffffff;
          --soft: #f8fafc;
          --accent: #2563eb;
          --danger: #dc2626;
        }
        * { box-sizing: border-box; }
        body {
          margin: 0;
          background: #eef3f8;
          color: var(--ink);
          font-family: "Times New Roman", Georgia, serif;
          line-height: 1.55;
        }
        .report {
          width: min(1040px, calc(100% - 32px));
          margin: 24px auto;
          background: var(--paper);
          border: 1px solid var(--line);
          box-shadow: 0 20px 70px rgba(15, 23, 42, 0.12);
        }
        .cover {
          padding: 48px;
          border-bottom: 1px solid var(--line);
          background:
            radial-gradient(circle at 20% 0%, rgba(37, 99, 235, 0.12), transparent 32%),
            linear-gradient(135deg, #ffffff, #f8fafc);
        }
        .cover-kicker {
          color: var(--accent);
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.12em;
        }
        h1 {
          margin: 12px 0 10px;
          font-size: 38px;
          line-height: 1.15;
        }
        .subtitle {
          color: var(--muted);
          font-size: 17px;
          max-width: 820px;
        }
        .content {
          padding: 34px 48px 48px;
        }
        .report-section {
          margin: 0 0 34px;
          break-inside: avoid;
        }
        .section-eyebrow {
          color: var(--accent);
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          margin-bottom: 4px;
        }
        h2 {
          margin: 0 0 12px;
          font-size: 24px;
          border-bottom: 1px solid var(--line);
          padding-bottom: 8px;
        }
        p {
          margin: 0 0 10px;
          font-size: 15px;
        }
        .metric-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
          gap: 12px;
          margin: 22px 0 34px;
        }
        .metric-card {
          border: 1px solid var(--line);
          background: var(--soft);
          border-radius: 14px;
          padding: 14px;
        }
        .metric-label {
          color: var(--muted);
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }
        .metric-value {
          font-size: 28px;
          font-weight: 700;
          margin-top: 6px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }
        th, td {
          border: 1px solid var(--line);
          padding: 9px 10px;
          vertical-align: top;
          text-align: left;
        }
        th {
          width: 220px;
          background: var(--soft);
        }
        .notice {
          border-left: 4px solid var(--danger);
          background: #fff7ed;
          padding: 14px 16px;
          margin-top: 20px;
          color: #7c2d12;
        }
        @media print {
          body { background: #fff; }
          .report {
            width: 100%;
            margin: 0;
            border: 0;
            box-shadow: none;
          }
          .cover, .content { padding: 28px; }
        }
      </style>
    </head>
    <body>
      <div class="report">
        <header class="cover">
          <div class="cover-kicker">Rapport scientifique complet · TMS · Ergonomie</div>
          <h1>Rapport scientifique ergonomique TMS</h1>
          <div class="subtitle">
            Analyse du travail réel, comparaison prescrit/réel, lecture biomécanique, fatigue, facteurs psychosociaux,
            prévention et retour sur investissement.
          </div>
          <div class="notice">
            Document généré automatiquement. Les interprétations doivent être validées par observation terrain,
            entretien opérateur et revue du standard de travail.
          </div>
        </header>

        <main class="content">
          ${buildMetricCards(summary)}
          ${buildTable("Contexte du rapport", contextRows)}
          ${buildSection("Synthèse exécutive", paragraphsIntro, { eyebrow: "Résumé direction" })}
          ${buildSection("Analyse biomécanique", paragraphsBiomeca, { eyebrow: "RULA · REBA · OCRA · NIOSH" })}
          ${buildSection("Écarts entre travail prescrit et travail réel", paragraphsPrescrit, { eyebrow: "Prescrit / réel" })}
          ${buildSection("Fatigue et dérive temporelle", paragraphsFatigue, { eyebrow: "Soutenabilité" })}
          ${buildSection("Facteurs psychosociaux et organisationnels", paragraphsPsy, { eyebrow: "RPS · Organisation" })}
          ${buildSection("ROI prévention", paragraphsRoi, { eyebrow: "Pilotage économique" })}
          ${buildSection("Limites méthodologiques", [
            "Le rapport repose sur les données disponibles au moment de l’export. Les scores calculés ne constituent pas un diagnostic médical.",
            "Les résultats doivent être confrontés aux conditions réelles de production, à la variabilité produit et aux marges de manœuvre disponibles.",
            "Une validation par l’ergonome, le HSE, le management de proximité et les opérateurs concernés est recommandée."
          ], { eyebrow: "Prudence scientifique" })}
        </main>
      </div>
    </body>
  </html>`;
}

export function buildReportHtml(input = {}) {
  return buildScientificReportHtml(input);
}

export default buildScientificReportHtml;

export function buildScientificHtmlReport(input = {}) {
  return buildScientificReportHtml(input);
}

export function buildDetailedReportPayload(input = {}) {
  const bundle = input?.bundle || input?.reportBundle || input?.scientific_bundle || input || {};
  const sections = bundle?.sections || bundle || {};
  const summary = bundle?.summary || sections?.summary || bundle?.executive_summary || {};

  return {
    generated_at: new Date().toISOString(),
    bundle,
    sections,
    summary,
    exports: {
      html: buildScientificReportHtml(input),
      json: {
        bundle,
        sections,
        summary,
      },
    },
    metadata: {
      software: "ErgoAI TMS Cockpit",
      report_type: "scientific_ergonomics_report",
      language: "fr",
      status: "generated",
    },
  };
}

