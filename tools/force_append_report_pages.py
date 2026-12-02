from pathlib import Path
from datetime import datetime
import re

FILE = Path("src/modules/quality-ergonomics-sbm/QualityErgonomicsSBM.jsx")

if not FILE.exists():
    raise SystemExit(f"Fichier introuvable: {FILE}")

text = FILE.read_text(encoding="utf-8")
original = text

backup = FILE.with_suffix(FILE.suffix + f".backup_force_visible_report_append_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
backup.write_text(text, encoding="utf-8")

# Nettoyer anciens blocs CSS bruts qui peuvent casser Next
text = re.sub(
    r'(?ms)^\s*/\* ===== Detailed professional report extensions ===== \*/\s*\.model-grid\s*\{.*?\.timeline-step span\s*\{.*?\}\s*',
    '',
    text
)

text = re.sub(
    r'(?ms)^\s*\.(qei-premium-visuals|qei-visuals-premium|visuals-premium|premium-visuals|qei-premium-banner|model-grid|checks|check)\s*[\s\S]*?\}\s*',
    '',
    text
)

old_pattern = re.compile(
    r'''const\s+getReportHtml\s*=\s*\(\)\s*=>\s*
\s*buildReport\s*\(\s*\{\s*
\s*selected,\s*
\s*filtered,\s*
\s*data,\s*
\s*completed,\s*
\s*targetReduction,\s*
\s*unitCost,\s*
\s*\}\s*\)\s*;''',
    re.MULTILINE
)

new_get_report = r'''const getReportHtml = () => {
    const html = buildReport({
      selected,
      filtered,
      data,
      completed,
      targetReduction,
      unitCost,
    });

    const extraReportPages = `
<style>
  .ergoai-force-page {
    width: 190mm;
    min-height: 277mm;
    margin: 0 auto;
    padding: 12mm;
    page-break-after: always;
    background: #ffffff;
    color: #0f172a;
    font-family: "Segoe UI", Arial, sans-serif;
  }

  .ergoai-force-page h2 {
    margin: 0 0 14px;
    color: #020617;
    font-size: 26px;
    font-weight: 950;
    letter-spacing: -0.04em;
    border-bottom: 4px solid #2563eb;
    padding-bottom: 8px;
  }

  .ergoai-force-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
  }

  .ergoai-force-card {
    border: 1px solid #cbd5e1;
    border-radius: 20px;
    padding: 14px;
    background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
    box-shadow: 0 12px 28px rgba(15,23,42,0.08);
    page-break-inside: avoid;
  }

  .ergoai-force-card h3 {
    margin: 0 0 8px;
    color: #020617;
    font-size: 17px;
    font-weight: 950;
  }

  .ergoai-force-card p {
    color: #1e293b;
    font-size: 11.5px;
    line-height: 1.55;
    font-weight: 650;
  }

  .ergoai-force-card svg {
    width: 100%;
    height: auto;
    display: block;
  }

  .ergoai-photo-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-top: 14px;
  }

  .ergoai-photo-slot {
    min-height: 135px;
    border: 2px dashed #64748b;
    border-radius: 20px;
    padding: 12px;
    background: #f8fafc;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .ergoai-photo-box {
    height: 70px;
    border-radius: 14px;
    background: repeating-linear-gradient(45deg, #e2e8f0 0, #e2e8f0 8px, #ffffff 8px, #ffffff 16px);
    border: 1px solid #cbd5e1;
    display: grid;
    place-items: center;
    color: #334155;
    font-size: 10px;
    font-weight: 950;
    text-transform: uppercase;
  }

  .ergoai-force-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    font-size: 8.7px;
    margin-top: 12px;
  }

  .ergoai-force-table th {
    background: #020617;
    color: #ffffff;
    padding: 7px;
    text-align: left;
    font-weight: 950;
  }

  .ergoai-force-table td {
    border: 1px solid #cbd5e1;
    padding: 7px;
    vertical-align: top;
    color: #1e293b;
    font-weight: 650;
  }

  .ergoai-force-badge {
    display: inline-block;
    padding: 7px 10px;
    border-radius: 999px;
    background: #dcfce7;
    color: #14532d;
    border: 1px solid #86efac;
    font-size: 10px;
    font-weight: 950;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
</style>

<div class="ergoai-force-page">
  <h2>RAPPORT ENRICHI VISIBLE · Modèles théoriques et schémas</h2>
  <p style="font-size:13px;font-weight:800;color:#0f172a;">
    Cette page est ajoutée directement par getReportHtml(). Si elle apparaît, le bon export est modifié.
  </p>

  <div class="ergoai-force-grid">
    <div class="ergoai-force-card">
      <h3>Modèle SIPOC · Qualité → Ergonomie</h3>
      <svg viewBox="0 0 760 230">
        <defs>
          <marker id="forceArrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0 0 L8 4 L0 8 Z" fill="#020617"/>
          </marker>
        </defs>
        <rect x="20" y="42" width="126" height="88" rx="18" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <rect x="168" y="42" width="126" height="88" rx="18" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <rect x="316" y="42" width="126" height="88" rx="18" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <rect x="464" y="42" width="126" height="88" rx="18" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
        <rect x="612" y="42" width="126" height="88" rx="18" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
        <path d="M146 86 H168" stroke="#020617" stroke-width="3" marker-end="url(#forceArrow)"/>
        <path d="M294 86 H316" stroke="#020617" stroke-width="3" marker-end="url(#forceArrow)"/>
        <path d="M442 86 H464" stroke="#020617" stroke-width="3" marker-end="url(#forceArrow)"/>
        <path d="M590 86 H612" stroke="#020617" stroke-width="3" marker-end="url(#forceArrow)"/>
        <text x="83" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Supplier</text>
        <text x="231" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Input</text>
        <text x="379" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Process</text>
        <text x="527" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Output</text>
        <text x="675" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Customer</text>
        <text x="527" y="105" text-anchor="middle" fill="#7f1d1d" font-size="11" font-weight="900">Défaut + TMS</text>
      </svg>
      <p>Relie matière, commande textile, geste réel, défaut qualité et exposition TMS.</p>
    </div>

    <div class="ergoai-force-card">
      <h3>Ishikawa 5M · Cause racine</h3>
      <svg viewBox="0 0 760 230">
        <line x1="95" y1="115" x2="650" y2="115" stroke="#020617" stroke-width="4"/>
        <polygon points="650,100 710,115 650,130" fill="#020617"/>
        <line x1="180" y1="70" x2="250" y2="115" stroke="#2563eb" stroke-width="3"/>
        <line x1="310" y1="70" x2="380" y2="115" stroke="#2563eb" stroke-width="3"/>
        <line x1="440" y1="70" x2="510" y2="115" stroke="#2563eb" stroke-width="3"/>
        <line x1="245" y1="160" x2="315" y2="115" stroke="#2563eb" stroke-width="3"/>
        <line x1="390" y1="160" x2="460" y2="115" stroke="#2563eb" stroke-width="3"/>
        <rect x="125" y="42" width="118" height="44" rx="14" fill="#eff6ff" stroke="#2563eb"/>
        <rect x="255" y="42" width="118" height="44" rx="14" fill="#eff6ff" stroke="#2563eb"/>
        <rect x="385" y="42" width="118" height="44" rx="14" fill="#eff6ff" stroke="#2563eb"/>
        <rect x="190" y="142" width="118" height="44" rx="14" fill="#eff6ff" stroke="#2563eb"/>
        <rect x="335" y="142" width="118" height="44" rx="14" fill="#eff6ff" stroke="#2563eb"/>
        <text x="184" y="68" text-anchor="middle" fill="#020617" font-size="12" font-weight="900">Main-d’œuvre</text>
        <text x="314" y="68" text-anchor="middle" fill="#020617" font-size="12" font-weight="900">Méthode</text>
        <text x="444" y="68" text-anchor="middle" fill="#020617" font-size="12" font-weight="900">Machine</text>
        <text x="249" y="168" text-anchor="middle" fill="#020617" font-size="12" font-weight="900">Matière</text>
        <text x="394" y="168" text-anchor="middle" fill="#020617" font-size="12" font-weight="900">Milieu</text>
        <rect x="555" y="78" width="150" height="74" rx="18" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
        <text x="630" y="108" text-anchor="middle" fill="#7f1d1d" font-size="13" font-weight="950">Défaut + TMS</text>
      </svg>
      <p>Structure les causes : méthode, matière, machine, milieu et activité réelle.</p>
    </div>
  </div>
</div>

<div class="ergoai-force-page">
  <h2>Preuves terrain · Photos · Actions correctives</h2>

  <div class="ergoai-photo-grid">
    <div class="ergoai-photo-slot"><div class="ergoai-photo-box">Insérer photo</div><b>Photo défaut produit</b><span>Zoom sur dimension, couture, pli, tache ou emballage.</span></div>
    <div class="ergoai-photo-slot"><div class="ergoai-photo-box">Insérer photo</div><b>Posture réelle opérateur</b><span>Dos, épaules, cou, poignet, main pendant le geste réel.</span></div>
    <div class="ergoai-photo-slot"><div class="ergoai-photo-box">Insérer photo</div><b>Poste avant action</b><span>Table, outil, tissu, flux, encombrement et portée bras.</span></div>
    <div class="ergoai-photo-slot"><div class="ergoai-photo-box">Insérer photo</div><b>Poste après action</b><span>Support, gabarit, réglage, standard ou zone séparée.</span></div>
    <div class="ergoai-photo-slot"><div class="ergoai-photo-box">Insérer photo</div><b>Standard visuel</b><span>Repère qualité affiché au poste avec consigne claire.</span></div>
    <div class="ergoai-photo-slot"><div class="ergoai-photo-box">Insérer photo</div><b>Preuve contrôle</b><span>Mesure, QRQC, validation opérateur ou indicateur avant/après.</span></div>
  </div>

  <table class="ergoai-force-table">
    <thead>
      <tr>
        <th>Action</th>
        <th>Problème ciblé</th>
        <th>Preuve attendue</th>
        <th>Indicateur</th>
        <th>Responsable</th>
        <th>Échéance</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>Table réglable</td><td>Flexion tronc, épaules hautes</td><td>Photo avant/après</td><td>Réduction posture contrainte</td><td>Méthodes</td><td>J+7</td></tr>
      <tr><td>Gabarit dimensionnel</td><td>Dimension incorrecte</td><td>Mesure + photo gabarit</td><td>Baisse défaut dimension</td><td>Qualité</td><td>J+7</td></tr>
      <tr><td>Support avant-bras</td><td>Poignet/main, précision forcée</td><td>Photo posture + feedback</td><td>Baisse inconfort poignet</td><td>HSE</td><td>J+14</td></tr>
      <tr><td>Flux propre-sale</td><td>Salissure, reprises, déplacements</td><td>Plan flux + photo zone</td><td>Baisse reprises</td><td>Production</td><td>J+10</td></tr>
      <tr><td>QRQC quotidien</td><td>Détection tardive</td><td>Fiche QRQC remplie</td><td>Temps réaction défaut</td><td>Manager ligne</td><td>Quotidien</td></tr>
    </tbody>
  </table>

  <p style="margin-top:18px;">
    <span class="ergoai-force-badge">RAPPORT ENRICHI ACTIF</span>
  </p>
</div>
`;

    if (html.includes("</body>")) {
      return html.replace("</body>", `${extraReportPages}</body>`);
    }

    return html + extraReportPages;
  };'''

if not old_pattern.search(text):
    raise SystemExit("ERREUR: getReportHtml exact introuvable. Lance Select-String getReportHtml.")

text = old_pattern.sub(new_get_report, text, count=1)

FILE.write_text(text, encoding="utf-8")

print("DONE: getReportHtml enrichi directement.")
print(f"Backup: {backup}")
print("Regénère HTML/PDF et cherche: RAPPORT ENRICHI VISIBLE")
