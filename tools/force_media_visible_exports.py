from pathlib import Path
from datetime import datetime
import re

FILE = Path("src/modules/quality-ergonomics-sbm/QualityErgonomicsSBM.jsx")

if not FILE.exists():
    raise SystemExit(f"Fichier introuvable: {FILE}")

text = FILE.read_text(encoding="utf-8")
original = text

backup = FILE.with_suffix(FILE.suffix + f".backup_force_media_report_visible_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
backup.write_text(text, encoding="utf-8")

# Nettoyer les anciens CSS bruts accidentels qui peuvent casser Next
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

helper = r'''
const enhanceQEIReportWithVisibleMedia = (html) => {
  const mediaPages = `
<style>
  .qei-media-page {
    width: 190mm;
    min-height: 277mm;
    margin: 0 auto;
    padding: 12mm;
    page-break-after: always;
    background: #ffffff;
    color: #0f172a;
    font-family: "Segoe UI", Arial, sans-serif;
  }

  .qei-media-page * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .qei-media-title {
    margin: 0 0 14px;
    color: #020617;
    font-size: 28px;
    font-weight: 950;
    letter-spacing: -0.05em;
    padding-bottom: 10px;
    border-bottom: 4px solid #2563eb;
  }

  .qei-media-subtitle {
    margin: 0 0 18px;
    color: #0f172a;
    font-size: 13px;
    line-height: 1.65;
    font-weight: 800;
  }

  .qei-media-marker {
    display: inline-block;
    margin-bottom: 14px;
    padding: 8px 12px;
    border-radius: 999px;
    background: #dcfce7;
    color: #14532d;
    border: 1px solid #86efac;
    font-size: 11px;
    font-weight: 950;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .qei-media-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-top: 14px;
  }

  .qei-media-card {
    min-height: 168px;
    border: 1px solid #cbd5e1;
    border-radius: 20px;
    padding: 13px;
    background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
    box-shadow: 0 12px 28px rgba(15, 23, 42, 0.08);
    page-break-inside: avoid;
  }

  .qei-media-frame {
    height: 86px;
    border-radius: 16px;
    border: 1px dashed #64748b;
    background:
      radial-gradient(circle at 28% 30%, rgba(37,99,235,0.16), transparent 28%),
      radial-gradient(circle at 78% 72%, rgba(220,38,38,0.14), transparent 28%),
      repeating-linear-gradient(45deg, #e2e8f0 0, #e2e8f0 8px, #ffffff 8px, #ffffff 16px);
    display: grid;
    place-items: center;
    color: #334155;
    font-size: 10px;
    font-weight: 950;
    text-transform: uppercase;
    margin-bottom: 10px;
  }

  .qei-media-card b {
    display: block;
    color: #020617;
    font-size: 12px;
    font-weight: 950;
    margin-bottom: 5px;
  }

  .qei-media-card span {
    display: block;
    color: #1e293b;
    font-size: 10.2px;
    line-height: 1.42;
    font-weight: 700;
  }

  .qei-model-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
    margin-top: 12px;
  }

  .qei-model-card {
    border: 1px solid #cbd5e1;
    border-radius: 20px;
    padding: 14px;
    background: #ffffff;
    box-shadow: 0 12px 28px rgba(15, 23, 42, 0.08);
    page-break-inside: avoid;
  }

  .qei-model-card h3 {
    margin: 0 0 10px;
    color: #020617;
    font-size: 16px;
    font-weight: 950;
  }

  .qei-model-card p {
    margin: 8px 0 0;
    color: #1e293b;
    font-size: 10.7px;
    line-height: 1.5;
    font-weight: 700;
  }

  .qei-model-card svg {
    width: 100%;
    height: auto;
    display: block;
  }

  .qei-advanced-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    margin-top: 12px;
    font-size: 8.8px;
  }

  .qei-advanced-table th {
    background: #020617;
    color: #ffffff;
    padding: 7px;
    text-align: left;
    font-weight: 950;
  }

  .qei-advanced-table td {
    border: 1px solid #cbd5e1;
    padding: 7px;
    color: #1e293b;
    vertical-align: top;
    font-weight: 650;
  }

  .qei-timeline {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 10px;
    margin-top: 14px;
  }

  .qei-timeline-step {
    min-height: 95px;
    border: 1px solid #cbd5e1;
    border-radius: 18px;
    padding: 12px;
    background: linear-gradient(180deg, #ffffff 0%, #eff6ff 100%);
  }

  .qei-timeline-step b {
    display: block;
    color: #1d4ed8;
    font-size: 13px;
    font-weight: 950;
    margin-bottom: 6px;
  }

  .qei-timeline-step span {
    color: #0f172a;
    font-size: 10px;
    line-height: 1.4;
    font-weight: 750;
  }
</style>

<div class="qei-media-page">
  <span class="qei-media-marker">RAPPORT MÉDIAS VISUELS AVANCÉS ACTIVÉ</span>
  <h2 class="qei-media-title">Médias terrain · photos · captures · preuves visuelles</h2>
  <p class="qei-media-subtitle">
    Cette page est ajoutée directement au moment de l’export. Elle doit apparaître dans HTML, Word et PDF Pro.
    Elle sert à intégrer les preuves réelles : photo défaut, capture posture, frame vidéo, poste avant/après,
    standard visuel et validation QRQC.
  </p>

  <div class="qei-media-grid">
    <div class="qei-media-card">
      <div class="qei-media-frame">Image défaut</div>
      <b>Photo défaut produit</b>
      <span>Zoom sur dimension incorrecte, couture irrégulière, pli, tache, salissure ou emballage non conforme.</span>
    </div>

    <div class="qei-media-card">
      <div class="qei-media-frame">Frame vidéo</div>
      <b>Capture posture réelle</b>
      <span>Image du geste réel : flexion tronc, élévation épaules, déviation poignet, portée bras.</span>
    </div>

    <div class="qei-media-card">
      <div class="qei-media-frame">Overlay TMS</div>
      <b>Annotation biomécanique</b>
      <span>Ajout futur : squelette, angles articulaires, zones rouges, risque segmentaire.</span>
    </div>

    <div class="qei-media-card">
      <div class="qei-media-frame">Avant action</div>
      <b>Poste avant correction</b>
      <span>Table, tissu, outil, flux, encombrement, hauteur, distance de préhension.</span>
    </div>

    <div class="qei-media-card">
      <div class="qei-media-frame">Après action</div>
      <b>Poste après correction</b>
      <span>Support avant-bras, gabarit, table réglée, standard visuel, zone propre-sale.</span>
    </div>

    <div class="qei-media-card">
      <div class="qei-media-frame">QRQC preuve</div>
      <b>Preuve de validation</b>
      <span>Fiche QRQC, mesure dimensionnelle, feedback opérateur, indicateur avant/après.</span>
    </div>
  </div>
</div>

<div class="qei-media-page">
  <span class="qei-media-marker">MODÈLES THÉORIQUES VISIBLES</span>
  <h2 class="qei-media-title">Schémas avancés · SIPOC · 5M · PDCA/DMAIC · Body map</h2>
  <p class="qei-media-subtitle">
    Les modèles ci-dessous structurent l’analyse : ils relient le défaut qualité, le travail réel,
    la contrainte biomécanique, la preuve terrain et l’action corrective.
  </p>

  <div class="qei-model-grid">
    <div class="qei-model-card">
      <h3>SIPOC · Qualité → Ergonomie</h3>
      <svg viewBox="0 0 760 230">
        <defs>
          <marker id="qeiArrowSipoc" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0 0 L8 4 L0 8 Z" fill="#020617"/>
          </marker>
        </defs>
        <rect x="20" y="42" width="126" height="88" rx="18" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <rect x="168" y="42" width="126" height="88" rx="18" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <rect x="316" y="42" width="126" height="88" rx="18" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <rect x="464" y="42" width="126" height="88" rx="18" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
        <rect x="612" y="42" width="126" height="88" rx="18" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
        <path d="M146 86 H168" stroke="#020617" stroke-width="3" marker-end="url(#qeiArrowSipoc)"/>
        <path d="M294 86 H316" stroke="#020617" stroke-width="3" marker-end="url(#qeiArrowSipoc)"/>
        <path d="M442 86 H464" stroke="#020617" stroke-width="3" marker-end="url(#qeiArrowSipoc)"/>
        <path d="M590 86 H612" stroke="#020617" stroke-width="3" marker-end="url(#qeiArrowSipoc)"/>
        <text x="83" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Supplier</text>
        <text x="231" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Input</text>
        <text x="379" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Process</text>
        <text x="527" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Output</text>
        <text x="675" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Customer</text>
        <text x="83" y="103" text-anchor="middle" fill="#334155" font-size="10" font-weight="700">Matière</text>
        <text x="231" y="103" text-anchor="middle" fill="#334155" font-size="10" font-weight="700">Commande</text>
        <text x="379" y="103" text-anchor="middle" fill="#334155" font-size="10" font-weight="700">Geste réel</text>
        <text x="527" y="103" text-anchor="middle" fill="#7f1d1d" font-size="10" font-weight="850">Défaut + TMS</text>
        <text x="675" y="103" text-anchor="middle" fill="#14532d" font-size="10" font-weight="850">Client</text>
      </svg>
      <p>Le SIPOC permet de suivre le passage matière → geste réel → défaut → exposition TMS.</p>
    </div>

    <div class="qei-model-card">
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
      <p>L’Ishikawa classe les causes entre méthode, matière, machine, milieu et activité réelle.</p>
    </div>

    <div class="qei-model-card">
      <h3>PDCA × DMAIC · Workflow de maîtrise</h3>
      <svg viewBox="0 0 760 230">
        <circle cx="380" cy="115" r="72" fill="#eff6ff" stroke="#2563eb" stroke-width="4"/>
        <path d="M380 43 A72 72 0 0 1 452 115" fill="none" stroke="#16a34a" stroke-width="10"/>
        <path d="M452 115 A72 72 0 0 1 380 187" fill="none" stroke="#d97706" stroke-width="10"/>
        <path d="M380 187 A72 72 0 0 1 308 115" fill="none" stroke="#dc2626" stroke-width="10"/>
        <path d="M308 115 A72 72 0 0 1 380 43" fill="none" stroke="#7c3aed" stroke-width="10"/>
        <text x="380" y="108" text-anchor="middle" fill="#020617" font-size="20" font-weight="950">PDCA</text>
        <text x="380" y="132" text-anchor="middle" fill="#334155" font-size="13" font-weight="800">DMAIC</text>
        <text x="120" y="58" fill="#020617" font-size="14" font-weight="900">Define</text>
        <text x="560" y="58" fill="#020617" font-size="14" font-weight="900">Measure</text>
        <text x="560" y="188" fill="#020617" font-size="14" font-weight="900">Improve</text>
        <text x="120" y="188" fill="#020617" font-size="14" font-weight="900">Control</text>
      </svg>
      <p>Le workflow transforme l’observation en action, puis en contrôle terrain mesurable.</p>
    </div>

    <div class="qei-model-card">
      <h3>Body map · zones TMS à documenter</h3>
      <svg viewBox="0 0 760 230">
        <circle cx="160" cy="48" r="26" fill="#f1c7a8" stroke="#7c2d12" stroke-width="2"/>
        <path d="M132 86 C112 132 114 180 132 214 H188 C206 180 208 132 188 86 Z" fill="#e87955" stroke="#7c2d12" stroke-width="2"/>
        <path d="M132 108 C95 132 82 160 72 205" stroke="#e87955" stroke-width="14" stroke-linecap="round"/>
        <path d="M188 108 C225 132 238 160 248 205" stroke="#e87955" stroke-width="14" stroke-linecap="round"/>
        <ellipse cx="160" cy="128" rx="66" ry="48" fill="#dc2626" opacity=".34"/>
        <ellipse cx="118" cy="110" rx="42" ry="30" fill="#dc2626" opacity=".28"/>
        <ellipse cx="202" cy="110" rx="42" ry="30" fill="#dc2626" opacity=".28"/>
        <text x="340" y="56" fill="#020617" font-size="12" font-weight="900">Cou</text>
        <rect x="460" y="46" width="122" height="12" rx="6" fill="#b45309"/>
        <text x="596" y="56" fill="#b45309" font-size="12" font-weight="900">64/100</text>
        <text x="340" y="92" fill="#020617" font-size="12" font-weight="900">Épaules</text>
        <rect x="460" y="82" width="170" height="12" rx="6" fill="#dc2626"/>
        <text x="644" y="92" fill="#dc2626" font-size="12" font-weight="900">88/100</text>
        <text x="340" y="128" fill="#020617" font-size="12" font-weight="900">Dos</text>
        <rect x="460" y="118" width="176" height="12" rx="6" fill="#7f1d1d"/>
        <text x="650" y="128" fill="#7f1d1d" font-size="12" font-weight="900">91/100</text>
        <text x="340" y="164" fill="#020617" font-size="12" font-weight="900">Poignet · main</text>
        <rect x="460" y="154" width="158" height="12" rx="6" fill="#c2410c"/>
        <text x="632" y="164" fill="#c2410c" font-size="12" font-weight="900">82/100</text>
      </svg>
      <p>La body map identifie les zones à capturer en photo ou vidéo pendant le geste réel.</p>
    </div>
  </div>
</div>

<div class="qei-media-page">
  <span class="qei-media-marker">PLAN D’ACTION VISUEL AVANCÉ</span>
  <h2 class="qei-media-title">Tableau actions · preuves · indicateurs · timeline</h2>

  <table class="qei-advanced-table">
    <thead>
      <tr>
        <th>Action</th>
        <th>Problème ciblé</th>
        <th>Média/preuve attendue</th>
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

  <div class="qei-timeline">
    <div class="qei-timeline-step"><b>J0</b><span>Détection défaut + sécurisation du lot.</span></div>
    <div class="qei-timeline-step"><b>J+1</b><span>Observation geste réel + photo posture.</span></div>
    <div class="qei-timeline-step"><b>J+3</b><span>Analyse 5M + criticité + décision.</span></div>
    <div class="qei-timeline-step"><b>J+7</b><span>Action poste + standard visuel.</span></div>
    <div class="qei-timeline-step"><b>J+30</b><span>Contrôle efficacité + ROI prévention.</span></div>
  </div>

  <p style="margin-top:18px;">
    <span class="qei-media-marker">RAPPORT MÉDIAS ET SCHÉMAS VISIBLE</span>
  </p>
</div>
`;

  if (String(html).includes("RAPPORT MÉDIAS VISUELS AVANCÉS ACTIVÉ")) {
    return html;
  }

  if (String(html).includes("</body>")) {
    return String(html).replace("</body>", `${mediaPages}</body>`);
  }

  return String(html) + mediaPages;
};
'''

# Ajouter ou remplacer le helper
if "const enhanceQEIReportWithVisibleMedia" in text:
    text = re.sub(
        r'const\s+enhanceQEIReportWithVisibleMedia\s*=\s*\(html\)\s*=>\s*\{[\s\S]*?\n\};',
        helper.strip(),
        text,
        count=1
    )
else:
    marker = "const getReportHtml"
    pos = text.find(marker)
    if pos == -1:
        raise SystemExit("ERREUR: const getReportHtml introuvable.")
    text = text[:pos] + helper.strip() + "\n\n  " + text[pos:]

# Forcer les 3 exports à utiliser le helper
text = text.replace("const html = getReportHtml();", "const html = enhanceQEIReportWithVisibleMedia(getReportHtml());")
text = text.replace("getReportHtml(),\n      \"text/html;charset=utf-8\"", "enhanceQEIReportWithVisibleMedia(getReportHtml()),\n      \"text/html;charset=utf-8\"")
text = text.replace("getReportHtml(),\n      \"application/msword;charset=utf-8\"", "enhanceQEIReportWithVisibleMedia(getReportHtml()),\n      \"application/msword;charset=utf-8\"")

# Éviter double wrapping si script relancé
text = text.replace("enhanceQEIReportWithVisibleMedia(enhanceQEIReportWithVisibleMedia(getReportHtml()))", "enhanceQEIReportWithVisibleMedia(getReportHtml())")

# Rendre le nom de fichier unique pour éviter d'ouvrir un ancien export
text = re.sub(
    r'`SBM_QEI_Rapport_\$\{new Date\(\)\.toISOString\(\)\.slice\(0,\s*10\)\}\.html`',
    '`SBM_QEI_Rapport_${new Date().toISOString().replace(/[:.]/g, "-")}.html`',
    text
)

text = re.sub(
    r'`SBM_QEI_Rapport_\$\{new Date\(\)\.toISOString\(\)\.slice\(0,\s*10\)\}\.doc`',
    '`SBM_QEI_Rapport_${new Date().toISOString().replace(/[:.]/g, "-")}.doc`',
    text
)

FILE.write_text(text, encoding="utf-8")

print("DONE: exports HTML/PDF/Word enrichis avec médias visibles.")
print(f"Backup: {backup}")
print("Regénère HTML/PDF et cherche: RAPPORT MÉDIAS ET SCHÉMAS VISIBLE")
