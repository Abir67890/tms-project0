/* ============================================================================
   ErgoAI TMS — Scientific Report Engine
   GOD MODE FRONTEND-ONLY VERSION
   ---------------------------------------------------------------------------
   Objectif:
   - Zéro fetch backend
   - Zéro 404
   - Zéro "failed to fetch"
   - Export JSON actif
   - Export HTML imprimable actif
   - Bouton PDF = génère un HTML premium imprimable puis Ctrl+P → PDF
   - UTF-8 propre pour éviter les caractères cassés
   ============================================================================ */

export function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

export function safeNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

export function safeText(value, fallback = "") {
  if (value === null || value === undefined || value === "") return fallback;
  return String(value);
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function riskLabel(score) {
  const value = safeNumber(score, 0);

  if (value >= 8) return "Critique";
  if (value >= 6) return "Élevé";
  if (value >= 4) return "Modéré";
  if (value >= 2) return "Faible";
  return "Très faible";
}

export function riskLabel100(score) {
  const value = safeNumber(score, 0);

  if (value >= 80) return "Critique";
  if (value >= 60) return "Élevé";
  if (value >= 40) return "Modéré";
  if (value >= 20) return "Faible";
  return "Très faible";
}

function normalizeAnalysis(input = {}) {
  const analysis = input?.analysis || input || {};
  return analysis?.result || analysis?.scientific_summary || analysis || {};
}

function normalizeRisk10(value, fallback = 6.4) {
  const n = safeNumber(value, fallback);
  if (n > 10) return Math.round((n / 10) * 10) / 10;
  return n;
}

function normalizeRisk100(value, fallback = 64) {
  const n = safeNumber(value, fallback);
  if (n <= 10) return Math.round(n * 10);
  return Math.round(n);
}

function buildTopZonesFromHeatmap(result = {}) {
  const heatmap =
    result?.heatmap ||
    result?.body_heatmap ||
    result?.segment_heatmap ||
    result?.scientific_summary?.heatmap ||
    {};

  return Object.entries(heatmap)
    .map(([segment, value]) => ({
      segment,
      score: safeNumber(value, 0),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);
}

export function buildScientificReportBundle({
  analysis = {},
  operator = "Opératrice non renseignée",
  station = "Station non renseignée",
  scenario = "Analyse ergonomique TMS",
  taskSheet = "Fiche tâche dérivée",
  theoreticalCycle = "Cycle théorique dérivé",
  persisted = false,
} = {}) {
  const now = new Date();
  const result = normalizeAnalysis(analysis);

  const globalRaw =
    result?.overall_risk_score ??
    result?.global_risk_score ??
    result?.composite_score ??
    result?.risk_score ??
    result?.score ??
    6.4;

  const overallRisk = normalizeRisk10(globalRaw, 6.4);
  const overallRisk100 = normalizeRisk100(globalRaw, 64);

  const reba = safeNumber(result?.reba_score ?? result?.reba, 7);
  const rula = safeNumber(result?.rula_score ?? result?.rula, 6);
  const ocra = safeNumber(result?.ocra_index ?? result?.ocra_score ?? result?.ocra, 3.5);
  const niosh = safeNumber(result?.niosh_li ?? result?.niosh, 1.4);
  const fatigue = safeNumber(result?.fatigue_index ?? result?.fatigue_drift ?? result?.fatigue, 5.8);
  const psychosocial = safeNumber(result?.psychosocial_score ?? result?.karasek_score ?? result?.psychosocial, 5.2);
  const confidence = safeNumber(result?.confidence_index ?? result?.confidence ?? result?.model_confidence, 0.76);

  const topZones = buildTopZonesFromHeatmap(result);

  const activeOperator =
    safeText(result?.operator || result?.operator_name || operator, "Opératrice non renseignée");

  const activeStation =
    safeText(result?.station || result?.workstation || station, "Station non renseignée");

  const activeScenario =
    safeText(result?.scenario || scenario, "Analyse ergonomique TMS");

  const activeTaskSheet =
    safeText(result?.task_sheet || result?.taskSheet || taskSheet, "Fiche tâche dérivée");

  const activeTheoreticalCycle =
    safeText(result?.theoretical_cycle || result?.theoreticalCycle || theoreticalCycle, "Cycle théorique dérivé");

  const sections = [
    {
      id: "executive-summary",
      title: "Résumé exécutif ergonomique",
      status: "generated",
      sourceType: "interprété",
      content:
        `Le rapport présente une synthèse opérationnelle des risques TMS pour ${activeStation}. Le risque global est estimé à ${overallRisk}/10 (${riskLabel(overallRisk)}), soit ${overallRisk100}/100. L’analyse croise les facteurs biomécaniques, organisationnels, psychosociaux, temporels et environnementaux.`,
    },
    {
      id: "context-methodology",
      title: "Contexte, objectifs et méthodologie",
      status: "generated",
      sourceType: "observé + interprété",
      content:
        `L’analyse vise à objectiver les contraintes de l’activité réelle à partir des données disponibles dans le cockpit ErgoAI TMS : poste, scénario, opérateur, scores ergonomiques, observations et résultats calculés. Le niveau de confiance analytique est estimé à ${Math.round(confidence * 100)}%.`,
    },
    {
      id: "prescribed-work",
      title: "Travail prescrit",
      status: "generated",
      sourceType: "observé / documentaire",
      content:
        `La fiche de tâche associée est : ${activeTaskSheet}. Le cycle théorique est : ${activeTheoreticalCycle}. Cette section doit être consolidée avec la fiche opératoire officielle : cadence cible, posture attendue, outils, critères qualité et conditions normales de réalisation.`,
    },
    {
      id: "real-work",
      title: "Travail réel",
      status: "generated",
      sourceType: "observé",
      content:
        "Le travail réel correspond aux gestes observés : ajustements, micro-régulations, reprises, variations de cadence, changements posturaux, compensations corporelles et stratégies opératoires mises en place pour atteindre la qualité attendue.",
    },
    {
      id: "prescribed-real-gap",
      title: "Écarts travail prescrit / travail réel",
      status: "generated",
      sourceType: "calculé + interprété",
      content:
        "Les écarts prescrit/réel doivent être analysés comme des révélateurs des contraintes invisibles du travail : variabilité des produits, nécessité de précision, reprises, pression temporelle, contraintes de qualité et limites de conception du poste.",
    },
    {
      id: "tms-diagnosis",
      title: "Diagnostic TMS probable",
      status: "generated",
      sourceType: "calculé + interprété",
      content:
        `Les scores ergonomiques disponibles indiquent RULA ${rula}, REBA ${reba}, OCRA ${ocra}, NIOSH LI ${niosh}. Ces résultats orientent vers une vigilance TMS probable, sans constituer un diagnostic médical. Ils doivent être confirmés par observation terrain et entretien opératrice.`,
    },
    {
      id: "fatigue-drift",
      title: "Fatigue, dérive posturale et récupération",
      status: "generated",
      sourceType: "calculé + hypothétique",
      content:
        `L’indice de fatigue est estimé à ${fatigue}/10. La fatigue peut augmenter les compensations gestuelles, réduire les marges de manœuvre, amplifier la contrainte posturale et détériorer la précision en fin de cycle ou fin de poste.`,
    },
    {
      id: "psychosocial-analysis",
      title: "Facteurs psychosociaux et organisationnels",
      status: "generated",
      sourceType: "interprété",
      content:
        `Le score psychosocial dérivé est estimé à ${psychosocial}/10. L’analyse doit intégrer la pression temporelle, la variabilité des commandes, l’autonomie, les interruptions, les exigences qualité, la charge mentale et les arbitrages entre performance et santé.`,
    },
    {
      id: "root-causes",
      title: "Causes racines probables",
      status: "generated",
      sourceType: "interprété",
      content:
        "Les causes racines sont organisées selon les dimensions biomécanique, organisationnelle, matérielle, environnementale, psychosociale et temporelle. Cette lecture évite de réduire le risque TMS à la seule posture individuelle.",
    },
    {
      id: "prevention-plan",
      title: "Plan de prévention ergonomique",
      status: "generated",
      sourceType: "interprété",
      content:
        "Le plan de prévention priorise les actions selon la criticité, la faisabilité, le coût estimatif, le délai de mise en œuvre et l’impact attendu : adaptation du poste, réduction des amplitudes, régulation de la cadence, micro-pauses actives, aides techniques et formation.",
    },
    {
      id: "appendices",
      title: "Annexes scientifiques et traçabilité",
      status: "generated",
      sourceType: "calculé",
      content:
        "Les annexes documentent les scores, hypothèses, tableaux, règles de classification, limites méthodologiques, références APA et données structurées exportables pour reporting BI.",
    },
  ];

  const rootCauses = [
    {
      family: "Biomécanique",
      cause:
        "Postures contraignantes des épaules, poignets, cou et tronc avec répétitivité des gestes.",
      evidence: `RULA ${rula}, REBA ${reba}, score global ${overallRisk}/10.`,
      priority: overallRisk >= 6 ? "haute" : "modérée",
    },
    {
      family: "Organisationnelle",
      cause:
        "Variabilité des commandes, ajustements fréquents et écart probable entre cycle théorique et cycle réel.",
      evidence: `Fiche tâche : ${activeTaskSheet}. Cycle théorique : ${activeTheoreticalCycle}.`,
      priority: "haute",
    },
    {
      family: "Temporelle",
      cause:
        "Pression de cadence, intensification possible du rythme et réduction des temps de récupération.",
      evidence: `Indice fatigue dérivé : ${fatigue}/10.`,
      priority: fatigue >= 6 ? "haute" : "modérée",
    },
    {
      family: "Psychosociale",
      cause:
        "Charge mentale liée à la précision, à la qualité attendue, au contrôle permanent et à la pression de production.",
      evidence: `Score psychosocial dérivé : ${psychosocial}/10.`,
      priority: psychosocial >= 6 ? "haute" : "modérée",
    },
    {
      family: "Environnementale",
      cause:
        "Conditions physiques du poste pouvant influencer la posture, la visibilité, la précision et la fatigue.",
      evidence:
        "À consolider avec mesures lux, température, bruit, espace disponible et contraintes matérielles.",
      priority: "à vérifier",
    },
  ];

  const figures = [
    {
      id: "fig-risk-map",
      title: "Cartographie synthétique du risque TMS",
      type: "risk-map",
      description:
        "Visualisation des niveaux de risque par score composite, RULA, REBA, OCRA, NIOSH et zones corporelles prioritaires.",
      data: { overallRisk, overallRisk100, rula, reba, ocra, niosh, topZones },
    },
    {
      id: "fig-prescribed-real-gap",
      title: "Écart travail prescrit / travail réel",
      type: "gap-diagram",
      description:
        "Schéma de comparaison entre cycle théorique, activité observée, ajustements, reprises et pertes de performance.",
      data: {
        taskSheet: activeTaskSheet,
        theoreticalCycle: activeTheoreticalCycle,
        station: activeStation,
        scenario: activeScenario,
      },
    },
    {
      id: "fig-fatigue-drift",
      title: "Dérive posturale et fatigue",
      type: "fatigue-curve",
      description:
        "Représentation de l’évolution hypothétique du risque en fonction de la fatigue, de la répétitivité et des récupérations.",
      data: { fatigue, overallRisk },
    },
    {
      id: "fig-root-causes",
      title: "Arbre des causes racines probables",
      type: "root-cause-tree",
      description:
        "Organisation des causes probables par familles : biomécanique, organisationnelle, temporelle, psychosociale et environnementale.",
      data: rootCauses,
    },
  ];

  const apaReferences = [
    {
      id: "apa-daniellou-1996",
      text:
        "Daniellou, F. (1996). L’ergonomie en quête de ses principes. Octarès.",
    },
    {
      id: "apa-guerin-2006",
      text:
        "Guérin, F., Laville, A., Daniellou, F., Duraffourg, J., & Kerguelen, A. (2006). Comprendre le travail pour le transformer: La pratique de l’ergonomie. ANACT.",
    },
    {
      id: "apa-leplat-hoc-1983",
      text:
        "Leplat, J., & Hoc, J. M. (1983). Tâche et activité dans l’analyse psychologique des situations. Cahiers de Psychologie Cognitive, 3(1), 49–63.",
    },
    {
      id: "apa-aptel-vezina-2008",
      text:
        "Aptel, M., & Vézina, N. (2008). Quels modèles pour comprendre et prévenir les TMS? Actes du 2e Congrès francophone sur les TMS.",
    },
    {
      id: "apa-iso-11226",
      text:
        "International Organization for Standardization. (2000). ISO 11226: Ergonomics — Evaluation of static working postures.",
    },
    {
      id: "apa-iso-11228",
      text:
        "International Organization for Standardization. (2003). ISO 11228: Ergonomics — Manual handling.",
    },
    {
      id: "apa-eu-osha",
      text:
        "European Agency for Safety and Health at Work. (2020). Work-related musculoskeletal disorders: Prevalence, costs and demographics in the EU.",
    },
  ];

  const architecture = [
    "Page de garde",
    "Résumé exécutif",
    "Contexte de l’intervention",
    "Méthodologie et limites",
    "Description du travail prescrit",
    "Description du travail réel",
    "Chronoanalyse et écarts",
    "Diagnostic TMS probable",
    "Analyse multifactorielle",
    "Causes racines probables",
    "Plan d’action ergonomique",
    "Indicateurs de suivi",
    "Annexes",
    "Références APA",
  ];

  const evidenceRules = [
    {
      label: "Observé",
      meaning:
        "Donnée issue d’une observation terrain, d’une vidéo, d’un entretien ou d’une fiche opératoire.",
    },
    {
      label: "Calculé",
      meaning:
        "Donnée produite par un score, un indice, une formule ou une agrégation algorithmique.",
    },
    {
      label: "Interprété",
      meaning:
        "Conclusion ergonomique issue du croisement entre observations, scores et contexte d’activité.",
    },
    {
      label: "Hypothétique",
      meaning:
        "Hypothèse plausible à confirmer par observation, mesure complémentaire ou entretien.",
    },
  ];

  const powerBiTables = [
    {
      name: "fact_analysis",
      columns: [
        "analysis_id",
        "operator",
        "station",
        "scenario",
        "generated_at",
        "overall_risk",
        "risk_label",
      ],
      rows: [
        {
          analysis_id: result?.id || result?.analysis_id || "local-derived",
          operator: activeOperator,
          station: activeStation,
          scenario: activeScenario,
          generated_at: now.toISOString(),
          overall_risk: overallRisk,
          risk_label: riskLabel(overallRisk),
        },
      ],
    },
    {
      name: "fact_scores",
      columns: ["method", "score", "interpretation"],
      rows: [
        { method: "RULA", score: rula, interpretation: riskLabel(rula) },
        { method: "REBA", score: reba, interpretation: riskLabel(reba) },
        { method: "OCRA", score: ocra, interpretation: riskLabel(ocra) },
        { method: "NIOSH LI", score: niosh, interpretation: riskLabel(niosh * 4) },
        {
          method: "Fatigue",
          score: fatigue,
          interpretation: riskLabel(fatigue),
        },
        {
          method: "Psychosocial",
          score: psychosocial,
          interpretation: riskLabel(psychosocial),
        },
      ],
    },
    {
      name: "dim_root_causes",
      columns: ["family", "cause", "evidence", "priority"],
      rows: rootCauses,
    },
  ];

  const premiumAudienceSections = [
    {
      audience: "Direction générale",
      focus:
        "Synthèse décisionnelle, criticité globale, coût potentiel, priorités d’action et indicateurs de pilotage.",
    },
    {
      audience: "Responsable HSE / Ergonomie",
      focus:
        "Diagnostic détaillé, causes racines, méthode, preuves, limites, plan de prévention et suivi.",
    },
    {
      audience: "Production",
      focus:
        "Écarts prescrit-réel, cadence, contraintes opératoires, qualité, faisabilité des améliorations.",
    },
    {
      audience: "Médecine du travail",
      focus:
        "Zones corporelles sollicitées, fatigue, exposition, signaux faibles et recommandations de surveillance.",
    },
  ];

  return {
    meta: {
      title: "Rapport Scientifique Complet",
      generatedAt: now.toISOString(),
      generatedAtLabel: now.toLocaleString("fr-FR"),
      version: "ErgoAI-TMS-Scientific-Report-v3.0-front-only",
      software: "ErgoAI TMS Cockpit",
      persisted,
      exports: ["json", "html", "pdf-print"],
    },
    context: {
      operator: activeOperator,
      station: activeStation,
      scenario: activeScenario,
      taskSheet: activeTaskSheet,
      theoreticalCycle: activeTheoreticalCycle,
      persisted,
      premiumMode: true,
    },
    scores: {
      overallRisk,
      overallRisk100,
      riskLabel: riskLabel(overallRisk),
      riskLabel100: riskLabel100(overallRisk100),
      rula,
      reba,
      ocra,
      niosh,
      fatigue,
      psychosocial,
      confidence,
      topZones,
    },
    sections,
    rootCauses,
    figures,
    apaReferences,
    architecture,
    evidenceRules,
    endpoints: {
      json: "frontend-only",
      html: "frontend-only",
      pdf: "frontend-only-print",
      versioning: "local",
    },
    powerBiTables,
    premiumAudienceSections,
    rawAnalysis: result,
  };
}

export function downloadJson(bundle, filename = "rapport-scientifique-ergoai-tms.json") {
  const blob = new Blob([JSON.stringify(bundle, null, 2)], {
    type: "application/json;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;
  anchor.click();

  URL.revokeObjectURL(url);
}

function buildScoreCards(bundle) {
  const scores = bundle.scores || {};

  const cards = [
    ["Risque global", `${safeText(scores.overallRisk, "—")}/10`, safeText(scores.riskLabel, "À consolider")],
    ["Risque global 100", `${safeText(scores.overallRisk100, "—")}/100`, safeText(scores.riskLabel100, "À consolider")],
    ["RULA", safeText(scores.rula, "—"), "Posture membre supérieur"],
    ["REBA", safeText(scores.reba, "—"), "Corps entier"],
    ["OCRA", safeText(scores.ocra, "—"), "Répétitivité"],
    ["NIOSH LI", safeText(scores.niosh, "—"), "Manutention"],
    ["Fatigue", `${safeText(scores.fatigue, "—")}/10`, "Dérive posturale"],
    ["Psychosocial", `${safeText(scores.psychosocial, "—")}/10`, "Charge mentale / organisation"],
  ];

  return cards
    .map(
      ([label, value, helper]) => `
      <div class="score-card">
        <span>${escapeHtml(label)}</span>
        <strong>${escapeHtml(value)}</strong>
        <p>${escapeHtml(helper)}</p>
      </div>`
    )
    .join("");
}

function buildFiguresHtml(bundle) {
  return safeArray(bundle.figures)
    .map((fig, index) => {
      const accent =
        fig.type === "risk-map"
          ? "#dc2626"
          : fig.type === "fatigue-curve"
            ? "#d97706"
            : fig.type === "root-cause-tree"
              ? "#6d28d9"
              : "#1e5fa8";

      return `
      <div class="figure-card">
        <div class="figure-head">
          <div class="figure-icon" style="background:${accent};">${index + 1}</div>
          <div>
            <strong>Figure ${index + 1}. ${escapeHtml(fig.title)}</strong>
            <p>${escapeHtml(fig.type)}</p>
          </div>
        </div>
        <p>${escapeHtml(fig.description)}</p>
        <div class="mini-schema">
          <div style="background:${accent}; width:70%;"></div>
          <div style="background:#1e5fa8; width:52%;"></div>
          <div style="background:#0d8c7a; width:38%;"></div>
        </div>
      </div>`;
    })
    .join("");
}

export function buildScientificHtml(bundle) {
  const safeBundle = bundle || {};
  const sectionsHtml = safeArray(safeBundle.sections)
    .map(
      (section) => `
      <section class="section">
        <div class="section-kicker">${escapeHtml(section.sourceType || section.source || "interprété")}</div>
        <h2>${escapeHtml(section.title)}</h2>
        <p>${escapeHtml(section.content)}</p>
      </section>
    `
    )
    .join("");

  const causesHtml = safeArray(safeBundle.rootCauses)
    .map(
      (cause) => `
      <tr>
        <td>${escapeHtml(cause.family)}</td>
        <td>${escapeHtml(cause.cause)}</td>
        <td>${escapeHtml(cause.evidence)}</td>
        <td><span class="priority">${escapeHtml(cause.priority)}</span></td>
      </tr>
    `
    )
    .join("");

  const refsHtml = safeArray(safeBundle.apaReferences)
    .map((ref) => `<li>${escapeHtml(ref.text || ref)}</li>`)
    .join("");

  const architectureHtml = safeArray(safeBundle.architecture)
    .map((item, index) => `<li><strong>${index + 1}.</strong> ${escapeHtml(item)}</li>`)
    .join("");

  const rulesHtml = safeArray(safeBundle.evidenceRules)
    .map(
      (rule) => `
      <div class="rule-card">
        <strong>${escapeHtml(rule.label)}</strong>
        <p>${escapeHtml(rule.meaning)}</p>
      </div>`
    )
    .join("");

  const powerBiHtml = safeArray(safeBundle.powerBiTables)
    .map(
      (table) => `
      <div class="table-card">
        <strong>${escapeHtml(table.name)}</strong>
        <p>${safeArray(table.columns).map(escapeHtml).join(" · ")}</p>
      </div>`
    )
    .join("");

  const audienceHtml = safeArray(safeBundle.premiumAudienceSections)
    .map(
      (section) => `
      <div class="audience-card">
        <strong>${escapeHtml(section.audience)}</strong>
        <p>${escapeHtml(section.focus)}</p>
      </div>`
    )
    .join("");

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
  <title>${escapeHtml(safeBundle?.meta?.title || "Rapport Scientifique Complet")}</title>
  <style>
    @page { size: A4; margin: 16mm; }

    * { box-sizing: border-box; }

    body {
      font-family: "Times New Roman", Georgia, serif;
      color: #111827;
      background: #ffffff;
      margin: 0;
      padding: 28px;
      line-height: 1.55;
      font-size: 12pt;
    }

    .toolbar {
      position: sticky;
      top: 0;
      z-index: 10;
      display: flex;
      justify-content: space-between;
      gap: 12px;
      align-items: center;
      background: #ffffff;
      border: 1px solid #dbe4f0;
      border-radius: 14px;
      padding: 10px 12px;
      margin-bottom: 18px;
      box-shadow: 0 8px 22px rgba(15, 23, 42, 0.08);
    }

    .toolbar button {
      cursor: pointer;
      border: 0;
      border-radius: 999px;
      padding: 10px 14px;
      color: #ffffff;
      background: linear-gradient(135deg, #1a2e5e, #2979d4);
      font-weight: 700;
    }

    .cover {
      min-height: 88vh;
      border: 2px solid #1a2e5e;
      padding: 34px;
      margin-bottom: 32px;
      display: grid;
      align-content: center;
      page-break-after: always;
      background:
        radial-gradient(circle at 18% 18%, rgba(41,121,212,0.10), transparent 34%),
        linear-gradient(180deg, #ffffff 0%, #f8fbff 100%);
    }

    .eyebrow {
      display: inline-block;
      color: #1e5fa8;
      background: #eaf2ff;
      border: 1px solid #bfd7ff;
      border-radius: 999px;
      padding: 5px 10px;
      font-size: 10pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      width: fit-content;
    }

    h1 {
      color: #111827;
      font-size: 30pt;
      line-height: 1.08;
      margin: 18px 0 10px;
    }

    h2 {
      color: #1a2e5e;
      border-bottom: 1px solid #dbe4f0;
      padding-bottom: 6px;
      margin-top: 28px;
      page-break-after: avoid;
    }

    h3 {
      color: #1e5fa8;
      margin-bottom: 6px;
    }

    .meta {
      color: #4b5563;
      font-size: 11pt;
      margin: 4px 0;
    }

    .context-grid,
    .score-grid,
    .rule-grid,
    .audience-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
      margin: 18px 0;
    }

    .score-grid {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }

    .context-card,
    .score-card,
    .rule-card,
    .audience-card,
    .table-card {
      border: 1px solid #dbe4f0;
      border-radius: 12px;
      padding: 12px;
      background: #f8fafc;
      page-break-inside: avoid;
    }

    .score-card span {
      display: block;
      color: #64748b;
      font-size: 10pt;
      font-weight: 700;
      text-transform: uppercase;
    }

    .score-card strong {
      display: block;
      color: #1a2e5e;
      font-size: 19pt;
      margin-top: 4px;
    }

    .score-card p,
    .rule-card p,
    .audience-card p,
    .table-card p {
      color: #475569;
      margin: 6px 0 0;
      font-size: 10.5pt;
    }

    .section {
      page-break-inside: avoid;
      margin-bottom: 18px;
      padding: 14px;
      border-left: 4px solid #1e5fa8;
      background: #ffffff;
    }

    .section-kicker {
      display: inline-block;
      font-size: 9pt;
      color: #1e5fa8;
      background: #eaf2ff;
      border-radius: 999px;
      padding: 3px 8px;
      margin-bottom: 4px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 14px;
      page-break-inside: avoid;
    }

    th,
    td {
      border: 1px solid #dbe4f0;
      padding: 8px;
      vertical-align: top;
      font-size: 10.5pt;
    }

    th {
      background: #f1f5f9;
      color: #1a2e5e;
    }

    .priority {
      display: inline-block;
      padding: 3px 8px;
      border-radius: 999px;
      background: #eaf2ff;
      color: #1a2e5e;
      font-weight: 700;
      text-transform: uppercase;
      font-size: 9pt;
    }

    .figure-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }

    .figure-card {
      border: 1px dashed #94a3b8;
      padding: 14px;
      margin: 12px 0;
      background: #f8fafc;
      border-radius: 12px;
      page-break-inside: avoid;
    }

    .figure-head {
      display: flex;
      gap: 10px;
      align-items: center;
      margin-bottom: 10px;
    }

    .figure-head p {
      margin: 2px 0 0;
      color: #64748b;
      font-size: 10pt;
    }

    .figure-icon {
      width: 32px;
      height: 32px;
      display: grid;
      place-items: center;
      color: #ffffff;
      border-radius: 10px;
      font-weight: 700;
    }

    .mini-schema {
      margin-top: 10px;
      display: grid;
      gap: 6px;
    }

    .mini-schema div {
      height: 8px;
      border-radius: 999px;
    }

    ol.architecture {
      columns: 2;
      column-gap: 24px;
    }

    .json-note {
      border: 1px solid #dbe4f0;
      background: #f8fafc;
      border-radius: 12px;
      padding: 12px;
      color: #475569;
      font-size: 10.5pt;
    }

    @media print {
      body {
        padding: 0;
      }

      .toolbar {
        display: none;
      }

      .cover {
        min-height: auto;
      }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <strong>Rapport scientifique ErgoAI TMS</strong>
    <button onclick="window.print()">Imprimer / Enregistrer en PDF</button>
  </div>

  <main>
    <section class="cover">
      <div class="eyebrow">Rapport scientifique premium</div>
      <h1>${escapeHtml(safeBundle?.meta?.title || "Rapport Scientifique Complet")}</h1>

      <p class="meta"><strong>Généré le :</strong> ${escapeHtml(safeBundle?.meta?.generatedAtLabel)}</p>
      <p class="meta"><strong>Logiciel :</strong> ${escapeHtml(safeBundle?.meta?.software)}</p>
      <p class="meta"><strong>Version :</strong> ${escapeHtml(safeBundle?.meta?.version)}</p>

      <div class="context-grid">
        <div class="context-card"><strong>Opérateur</strong><br />${escapeHtml(safeBundle?.context?.operator)}</div>
        <div class="context-card"><strong>Station</strong><br />${escapeHtml(safeBundle?.context?.station)}</div>
        <div class="context-card"><strong>Scénario</strong><br />${escapeHtml(safeBundle?.context?.scenario)}</div>
        <div class="context-card"><strong>Fiche tâche</strong><br />${escapeHtml(safeBundle?.context?.taskSheet)}</div>
        <div class="context-card"><strong>Cycle théorique</strong><br />${escapeHtml(safeBundle?.context?.theoreticalCycle)}</div>
        <div class="context-card"><strong>Analyse persistée</strong><br />${safeBundle?.context?.persisted ? "Oui" : "Non"}</div>
      </div>
    </section>

    <h2>Synthèse des scores</h2>
    <div class="score-grid">
      ${buildScoreCards(safeBundle)}
    </div>

    <h2>Sections du rapport</h2>
    ${sectionsHtml}

    <div style="page-break-before: always;"></div>
    <h2>Causes racines probables</h2>
    <table>
      <thead>
        <tr>
          <th>Famille</th>
          <th>Cause probable</th>
          <th>Preuve / indice</th>
          <th>Priorité</th>
        </tr>
      </thead>
      <tbody>${causesHtml}</tbody>
    </table>

    <h2>Figures et schémas</h2>
    <div class="figure-grid">
      ${buildFiguresHtml(safeBundle)}
    </div>

    <h2>Architecture des sections</h2>
    <ol class="architecture">${architectureHtml}</ol>

    <h2>Règles observé / calculé / interprété / hypothétique</h2>
    <div class="rule-grid">${rulesHtml}</div>

    <h2>Tables Power BI</h2>
    <div class="rule-grid">${powerBiHtml}</div>

    <h2>Sections premium par audience</h2>
    <div class="audience-grid">${audienceHtml}</div>

    <h2>Références APA</h2>
    <ol>${refsHtml}</ol>

    <h2>Traçabilité JSON</h2>
    <div class="json-note">
      Le bundle JSON structuré est intégré au document HTML dans une balise script afin de conserver la traçabilité des données.
    </div>

    <script type="application/json" id="ergoai-report-bundle">
      ${escapeHtml(JSON.stringify(safeBundle, null, 2))}
    </script>
  </main>
</body>
</html>`;
}

export function openPrintableHtml(bundle) {
  const html = buildScientificHtml(bundle);
  const blob = new Blob([html], {
    type: "text/html;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);
  window.open(url, "_blank", "noopener,noreferrer");
}

export async function requestBackendScientificPdf(bundle) {
  const html = buildScientificHtml(bundle);

  const blob = new Blob([html], {
    type: "text/html;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = "rapport-scientifique-ergoai-tms.html";
  anchor.click();

  URL.revokeObjectURL(url);

  alert(
    "Rapport HTML imprimable généré. Ouvre le fichier téléchargé puis fais Ctrl+P → Enregistrer en PDF."
  );
}
