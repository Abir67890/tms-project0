export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function buildHtml(bundle = {}) {
  const meta = bundle.meta || {};
  const context = bundle.context || {};
  const scores = bundle.scores || {};
  const sections = Array.isArray(bundle.sections) ? bundle.sections : [];
  const refs = Array.isArray(bundle.apaReferences) ? bundle.apaReferences : [];

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
<title>${escapeHtml(meta.title || "Rapport Scientifique Complet")}</title>
<style>
  @page { size: A4; margin: 18mm; }
  body {
    font-family: "Times New Roman", serif;
    color: #111827;
    background: #ffffff;
    line-height: 1.55;
    font-size: 12pt;
    padding: 32px;
  }
  h1 { color: #111827; text-align: center; font-size: 26pt; }
  h2 {
    color: #1a2e5e;
    border-bottom: 1px solid #dbe4f0;
    padding-bottom: 6px;
    margin-top: 28px;
  }
  h3 { color: #1e5fa8; }
  .cover {
    border: 2px solid #1a2e5e;
    padding: 24px;
    margin-bottom: 24px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    margin: 18px 0;
  }
  .card {
    border: 1px solid #dbe4f0;
    border-radius: 10px;
    padding: 12px;
    background: #f8fafc;
    margin: 10px 0;
  }
  .value {
    display: block;
    color: #1a2e5e;
    font-size: 20pt;
    font-weight: 700;
  }
  .no-print { margin-bottom: 20px; }
  @media print {
    .no-print { display: none; }
    body { padding: 0; }
  }
</style>
</head>
<body>
<button class="no-print" onclick="window.print()">Imprimer / Enregistrer en PDF</button>

<div class="cover">
  <h1>${escapeHtml(meta.title || "Rapport Scientifique Complet")}</h1>
  <p><strong>Généré le :</strong> ${escapeHtml(meta.generatedAtLabel || new Date().toLocaleString("fr-FR"))}</p>
  <p><strong>Logiciel :</strong> ${escapeHtml(meta.software || "ErgoAI TMS Cockpit")}</p>
  <p><strong>Version :</strong> ${escapeHtml(meta.version || "v2")}</p>
  <p><strong>Opérateur :</strong> ${escapeHtml(context.operator || "Non renseigné")}</p>
  <p><strong>Station :</strong> ${escapeHtml(context.station || "Poste textile")}</p>
  <p><strong>Scénario :</strong> ${escapeHtml(context.scenario || "Analyse experte TMS")}</p>
</div>

<h2>Synthèse des scores</h2>
<div class="grid">
  <div class="card">Risque global<span class="value">${escapeHtml(scores.overallRisk || scores.globalRisk || "à calculer")}/100</span>${escapeHtml(scores.riskLabel || "")}</div>
  <div class="card">RULA<span class="value">${escapeHtml(scores.rula || "à calculer")}</span></div>
  <div class="card">REBA<span class="value">${escapeHtml(scores.reba || "à calculer")}</span></div>
  <div class="card">OCRA<span class="value">${escapeHtml(scores.ocra || "à calculer")}</span></div>
  <div class="card">NIOSH LI<span class="value">${escapeHtml(scores.niosh || "à calculer")}</span></div>
  <div class="card">Fatigue<span class="value">${escapeHtml(scores.fatigue || "à calculer")}/100</span></div>
</div>

<h2>Sections du rapport</h2>
${
  sections.length
    ? sections.map((s) => `
      <section class="card">
        <h3>${escapeHtml(s.title)}</h3>
        <p><strong>Source :</strong> ${escapeHtml(s.source)}</p>
        <p>${escapeHtml(s.content)}</p>
      </section>
    `).join("")
    : `<div class="card">Aucune section disponible.</div>`
}

<h2>Références APA</h2>
${
  refs.length
    ? `<ol>${refs.map((r) => `<li>${escapeHtml(r.text || r)}</li>`).join("")}</ol>`
    : `<div class="card">Aucune référence disponible.</div>`
}
</body>
</html>`;
}

export async function GET() {
  return Response.json({
    ok: true,
    route: "/api/reporting/scientific/pdf",
    method: "POST",
    message: "Route active. Utilisez POST pour générer le rapport HTML imprimable."
  });
}

export async function POST(request) {
  try {
    const bundle = await request.json();
    const html = buildHtml(bundle);

    return new Response(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store"
      }
    });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: "SCIENTIFIC_REPORT_ROUTE_FAILED",
        message: error?.message || "Erreur inconnue"
      },
      { status: 500 }
    );
  }
}

