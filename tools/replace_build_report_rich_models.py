from pathlib import Path
from datetime import datetime
import base64
import re

ROOT = Path.cwd()
FILE = ROOT / "src" / "modules" / "quality-ergonomics-sbm" / "QualityErgonomicsSBM.jsx"

if not FILE.exists():
    raise SystemExit(f"Fichier introuvable: {FILE}")

text = FILE.read_text(encoding="utf-8")
original = text

backup = FILE.with_suffix(FILE.suffix + f".backup_rich_theoretical_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
backup.write_text(text, encoding="utf-8")

# Nettoyage sécurité : supprimer anciens CSS bruts accidentels hors string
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

# Logo base64 pour qu'il s'affiche dans HTML / Word / impression PDF
logo_candidates = [
    ROOT / "public" / "brand" / "sbm-logo.png",
    ROOT / "public" / "brand" / "SBM-logo.png",
    ROOT / "public" / "sbm-logo.png",
    ROOT / "public" / "SBM-logo.png",
]

logo_data = ""
 for_logo = None
for p in logo_candidates:
    if p.exists():
        logo_data = "data:image/png;base64," + base64.b64encode(p.read_bytes()).decode("ascii")
        for_logo = p
        break

if not logo_data:
    svg = """
    <svg xmlns='http://www.w3.org/2000/svg' width='520' height='220' viewBox='0 0 520 220'>
      <rect width='520' height='220' rx='34' fill='#ffffff'/>
      <rect x='18' y='18' width='484' height='184' rx='26' fill='#f8fafc' stroke='#020617' stroke-width='4'/>
      <text x='260' y='112' text-anchor='middle' font-family='Arial' font-size='76' font-weight='900' fill='#020617'>SBM</text>
      <text x='260' y='154' text-anchor='middle' font-family='Arial' font-size='22' font-weight='700' fill='#334155'>Tunisie · Textile</text>
    </svg>
    """
    logo_data = "data:image/svg+xml;base64," + base64.b64encode(svg.encode("utf-8")).decode("ascii")
    print("Logo PNG introuvable: fallback SVG intégré.")
else:
    print(f"Logo intégré: {for_logo}")

logo_data = logo_data.replace("`", "\\`").replace("${", "\\${")


def find_function_range(src, name):
    m = re.search(
        rf"(function\s+{name}\s*\([^)]*\)\s*\{{|const\s+{name}\s*=\s*\([^)]*\)\s*=>\s*\{{)",
        src
    )
    if not m:
        return None

    start = m.start()
    brace = src.find("{", m.end() - 1)
    depth = 0
    i = brace
    quote = None
    escape = False
    line_comment = False
    block_comment = False

    while i < len(src):
        ch = src[i]
        nxt = src[i + 1] if i + 1 < len(src) else ""

        if line_comment:
            if ch == "\n":
                line_comment = False
            i += 1
            continue

        if block_comment:
            if ch == "*" and nxt == "/":
                block_comment = False
                i += 2
                continue
            i += 1
            continue

        if quote:
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == quote:
                quote = None
            i += 1
            continue

        if ch == "/" and nxt == "/":
            line_comment = True
            i += 2
            continue

        if ch == "/" and nxt == "*":
            block_comment = True
            i += 2
            continue

        if ch in ['"', "'", "`"]:
            quote = ch
            i += 1
            continue

        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                end = i + 1
                if src[end:end+1] == ";":
                    end += 1
                return start, end

        i += 1

    return None


new_build_report = r'''
function buildReport({ selected, filtered, data, completed, targetReduction, unitCost }) {
  const safe = (value) =>
    String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");

  const defects = filtered && filtered.length ? filtered : [];
  const active = selected || defects[0] || {};
  const now = new Date().toLocaleString("fr-FR");

  const calcRpn = (d) =>
    Math.round(((Number(d.freq) || 0) * (Number(d.sev) || 0) * (Number(d.detect || 60))) / 100);

  const checklistTotal =
    typeof CHECKLIST !== "undefined" ? CHECKLIST.flatMap((g) => g.items || []).length : 12;

  const checklistDone = completed?.length || 0;
  const compliance = checklistTotal ? Math.round((checklistDone / checklistTotal) * 100) : 0;

  const defectRows = defects
    .map((d) => {
      const sev = Math.max(0, Math.min(100, Number(d.sev) || 0));
      return `
        <tr>
          <td><b>${safe(d.name)}</b><span class="small">${safe(d.family || "Défaut")}</span></td>
          <td>${safe(d.station)}</td>
          <td>${safe(d.freq)}%</td>
          <td>${safe(d.sev)}/100<div class="bar"><i style="width:${sev}%"></i></div></td>
          <td><b>${calcRpn(d)}</b></td>
          <td>${safe(d.body)}</td>
          <td>${safe(d.cause)}</td>
          <td>${safe(d.action)}</td>
        </tr>`;
    })
    .join("");

  const matrixDots = defects
    .map((d) => {
      const x = 70 + Math.min(96, Math.max(5, Number(d.freq) || 5)) * 6;
      const y = 208 - Math.min(96, Math.max(5, Number(d.sev) || 5)) * 1.8;
      const activeDot = d.name === active.name;
      return `
        <circle cx="${x}" cy="${y}" r="${activeDot ? 13 : 9}" fill="${activeDot ? "#dc2626" : "#2563eb"}" stroke="#fff" stroke-width="3"/>
        <text x="${x + 15}" y="${y - 8}" fill="#020617" font-size="9" font-weight="900">${safe(d.name)}</text>`;
    })
    .join("");

  const checklistRows = [
    ["Sécuriser", "Isoler la pièce ou le lot douteux", "Photo défaut + référence commande + poste", "Qualité", "Immédiat", "Prioritaire"],
    ["Observer", "Comparer geste prescrit et geste réellement réalisé", "Capture vidéo ou observation terrain", "HSE / Ergonome", "J+1", "À documenter"],
    ["Analyser", "Relier défaut, 5M et segment corporel exposé", "Ishikawa + body map + matrice criticité", "Méthodes + Qualité", "J+3", "Analyse"],
    ["Corriger", "Installer support, gabarit, réglage ou standard visuel", "Photo avant/après + retour opérateur", "Production", "J+7", "Action"],
    ["Contrôler", "Comparer défauts, reprises, inconfort et temps cycle", "Indicateurs J+1 / J+7 / J+30", "Manager ligne", "J+30", "Suivi"],
  ];

  const checklistHtml = checklistRows
    .map(
      (r) => `
      <div class="check-row">
        <div><p class="phase">${safe(r[0])}</p></div>
        <div><strong>${safe(r[1])}</strong></div>
        <div><p>${safe(r[2])}</p></div>
        <div><p>${safe(r[3])}</p></div>
        <div><p>${safe(r[4])}</p></div>
        <div><span class="badge ${r[5] === "Prioritaire" ? "red" : r[5] === "Suivi" ? "green" : "blue"}">${safe(r[5])}</span></div>
      </div>`
    )
    .join("");

  const photoHtml = [
    ["Photo défaut produit", "Zoom sur dimension, couture, pli, tache ou emballage non conforme."],
    ["Posture réelle opérateur", "Capture dos, épaules, cou, poignet ou main pendant le geste réel."],
    ["Poste avant action", "Table, outil, tissu, flux, encombrement et portée bras."],
    ["Poste après action", "Support, gabarit, réglage, standard ou zone séparée."],
    ["Standard visuel", "Repère qualité affiché au poste avec consigne claire."],
    ["Preuve contrôle", "Mesure, grille QRQC, validation opérateur ou indicateur avant/après."],
  ]
    .map(
      ([title, desc]) => `
      <div class="photo-slot">
        <div class="photo-box">Insérer photo</div>
        <b>${safe(title)}</b>
        <span>${safe(desc)}</span>
      </div>`
    )
    .join("");

  const actionRows = [
    ["Table réglable", "Flexion du tronc, portée bras, fatigue épaules", "Photo avant/après + hauteur mesurée", "Réduction posture dos/épaules", "Méthodes + Production", "J+7"],
    ["Gabarit dimensionnel", "Dimension incorrecte et reprises coupe", "Photo gabarit + mesure dimensionnelle", "Baisse défaut dimension", "Qualité", "J+7"],
    ["Support avant-bras", "Fatigue poignet/main, guidage textile instable", "Photo posture + retour opérateur", "Baisse inconfort poignet", "HSE + Maintenance", "J+14"],
    ["Flux propre-sale", "Salissure, reprises, déplacements inutiles", "Mini plan flux + photo zone", "Baisse taches/reprises", "Production", "J+10"],
    ["QRQC quotidien", "Détection tardive et manque de traçabilité", "Fiche QRQC remplie", "Temps de réaction défaut", "Manager ligne", "Quotidien"],
    ["Formation geste", "Variabilité geste réel et apprentissage", "Présence + observation geste", "Stabilité du standard", "HSE + Qualité", "J+30"],
  ]
    .map((row) => `<tr>${row.map((cell) => `<td>${safe(cell)}</td>`).join("")}</tr>`)
    .join("");

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<title>SBM · Rapport Qualité Ergonomie TMS</title>
<style>
@page { size: A4; margin: 10mm; }

* {
  box-sizing: border-box;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}

body {
  margin: 0;
  background: #ffffff;
  color: #0f172a;
  font-family: "Segoe UI", Arial, sans-serif;
  line-height: 1.45;
}

.page {
  width: 190mm;
  min-height: 277mm;
  margin: 0 auto;
  padding: 12mm;
  page-break-after: always;
  position: relative;
  overflow: hidden;
  background: #ffffff;
}

.page:last-child { page-break-after: auto; }

.cover {
  min-height: 252mm;
  border-radius: 30px;
  padding: 30px;
  color: #ffffff;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background:
    radial-gradient(circle at 12% 0%, rgba(37,99,235,.34), transparent 36%),
    radial-gradient(circle at 88% 4%, rgba(22,163,74,.22), transparent 34%),
    linear-gradient(135deg, #020617 0%, #0f172a 52%, #111827 100%);
}

.cover-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 22px;
}

.logo {
  width: 160px;
  height: 82px;
  object-fit: contain;
  background: #ffffff;
  border-radius: 20px;
  padding: 10px;
  box-shadow: 0 20px 48px rgba(0,0,0,.36);
}

.meta {
  text-align: right;
  color: #cbd5e1;
  font-size: 11px;
  line-height: 1.6;
}

.meta b {
  color: #ffffff;
  display: block;
  font-size: 13px;
}

.eyebrow {
  margin: 54px 0 12px;
  color: #93c5fd;
  font-size: 11px;
  font-weight: 900;
  letter-spacing: .16em;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  max-width: 820px;
  color: #ffffff;
  font-size: 54px;
  line-height: .94;
  letter-spacing: -2px;
  font-weight: 950;
}

.subtitle {
  max-width: 780px;
  margin-top: 18px;
  color: #e2e8f0;
  font-size: 15px;
  line-height: 1.72;
  font-weight: 650;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-top: 30px;
}

.kpi {
  border: 1px solid rgba(255,255,255,.18);
  border-radius: 22px;
  padding: 16px;
  background: rgba(255,255,255,.11);
}

.kpi span {
  display: block;
  color: #cbd5e1;
  font-size: 9px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: .09em;
}

.kpi b {
  display: block;
  margin-top: 8px;
  color: #ffffff;
  font-size: 28px;
  letter-spacing: -.04em;
}

.cover-panels {
  display: grid;
  grid-template-columns: 1.1fr .9fr;
  gap: 16px;
}

.cover-panel {
  border-radius: 22px;
  padding: 18px;
  background: rgba(255,255,255,.10);
  border: 1px solid rgba(255,255,255,.18);
}

.cover-panel h3 {
  margin: 0 0 9px;
  color: #ffffff;
  font-size: 16px;
}

.cover-panel p {
  margin: 6px 0;
  color: #e2e8f0;
  font-size: 12px;
  line-height: 1.58;
}

h2 {
  margin: 0 0 14px;
  color: #020617;
  font-size: 24px;
  font-weight: 950;
  letter-spacing: -.04em;
  padding-bottom: 9px;
  border-bottom: 3px solid #2563eb;
}

h3 {
  margin: 0 0 8px;
  color: #020617;
  font-size: 16px;
  font-weight: 950;
}

p { color: #1e293b; }

.section {
  margin-bottom: 18px;
  page-break-inside: avoid;
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.grid-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.box,
.schema-card,
.photo-slot,
.timeline-step {
  border: 1px solid #cbd5e1;
  border-radius: 18px;
  padding: 14px;
  background: #ffffff;
  box-shadow: 0 10px 26px rgba(15,23,42,.07);
  page-break-inside: avoid;
}

.box.danger {
  border-left: 7px solid #dc2626;
  background: linear-gradient(180deg, #fff 0%, #fef2f2 100%);
}

.box.blue {
  border-left: 7px solid #2563eb;
  background: linear-gradient(180deg, #fff 0%, #eff6ff 100%);
}

.box.green {
  border-left: 7px solid #16a34a;
  background: linear-gradient(180deg, #fff 0%, #f0fdf4 100%);
}

.box p,
.schema-card p {
  margin: 6px 0;
  font-size: 11.5px;
  line-height: 1.55;
}

.badge {
  display: inline-block;
  padding: 6px 9px;
  border-radius: 999px;
  font-size: 9px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: .06em;
}

.badge.red {
  background: #fee2e2;
  color: #7f1d1d;
  border: 1px solid #fca5a5;
}

.badge.blue {
  background: #dbeafe;
  color: #1e3a8a;
  border: 1px solid #93c5fd;
}

.badge.green {
  background: #dcfce7;
  color: #14532d;
  border: 1px solid #86efac;
}

.table,
.detail-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 8.5px;
}

.table th,
.detail-table th {
  background: #020617;
  color: #ffffff;
  text-align: left;
  padding: 6px;
  font-weight: 900;
}

.table td,
.detail-table td {
  border: 1px solid #cbd5e1;
  padding: 6px;
  vertical-align: top;
  word-break: break-word;
}

.table tr:nth-child(even) td,
.detail-table tr:nth-child(even) td {
  background: #f8fafc;
}

.small {
  display: block;
  margin-top: 3px;
  color: #475569;
  font-size: 8px;
}

.bar {
  height: 9px;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
  border: 1px solid #cbd5e1;
}

.bar i {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #2563eb, #dc2626);
}

.checklist {
  display: grid;
  gap: 9px;
}

.check-row {
  display: grid;
  grid-template-columns: 76px 1.2fr 1fr 92px 70px 78px;
  gap: 8px;
  align-items: stretch;
  padding: 9px;
  border-radius: 14px;
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  page-break-inside: avoid;
}

.check-row strong {
  color: #020617;
  font-size: 10.5px;
}

.check-row p {
  margin: 0;
  color: #1e293b;
  font-size: 9.4px;
  line-height: 1.35;
  font-weight: 650;
}

.check-head {
  background: #020617;
  color: #ffffff;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: .05em;
}

.check-head div { font-size: 8px; }

.phase {
  color: #1d4ed8 !important;
  font-weight: 950 !important;
}

.model-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 12px;
}

.schema-card svg {
  width: 100%;
  height: auto;
  display: block;
}

.photo-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 11px;
  margin-top: 10px;
}

.photo-slot {
  min-height: 118px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.photo-slot b {
  color: #020617;
  font-size: 11px;
  font-weight: 950;
}

.photo-slot span {
  color: #334155;
  font-size: 9.2px;
  line-height: 1.35;
  font-weight: 700;
}

.photo-box {
  height: 62px;
  border-radius: 14px;
  background:
    repeating-linear-gradient(45deg, #e2e8f0 0, #e2e8f0 8px, #f8fafc 8px, #f8fafc 16px);
  border: 1px dashed #64748b;
  display: grid;
  place-items: center;
  color: #475569;
  font-size: 9px;
  font-weight: 900;
  text-transform: uppercase;
}

.timeline {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
  margin-top: 10px;
}

.timeline-step b {
  display: block;
  color: #1d4ed8;
  font-size: 10px;
  font-weight: 950;
  margin-bottom: 5px;
}

.timeline-step span {
  color: #0f172a;
  font-size: 9.2px;
  line-height: 1.35;
  font-weight: 750;
}

.footer {
  position: absolute;
  left: 12mm;
  right: 12mm;
  bottom: 7mm;
  border-top: 1px solid #cbd5e1;
  padding-top: 5px;
  display: flex;
  justify-content: space-between;
  color: #64748b;
  font-size: 8.5px;
  text-transform: uppercase;
  letter-spacing: .08em;
}

.marker {
  color: #16a34a;
  font-weight: 950;
}

@media print {
  .page {
    width: auto;
    min-height: auto;
    margin: 0;
  }
}
</style>
</head>

<body>
  <div class="page">
    <div class="cover">
      <div>
        <div class="cover-top">
          <img class="logo" src="__LOGO_DATA__" alt="SBM logo" />
          <div class="meta">
            <b>SBM Tunisie</b>
            Rapport généré le ${safe(now)}<br/>
            ErgoAI_TMS · Qualité · Ergonomie · Prévention
          </div>
        </div>

        <p class="eyebrow">Rapport décisionnel qualité × ergonomie × TMS</p>
        <h1>Rapport Qualité · Ergonomie · TMS</h1>
        <p class="subtitle">
          <span class="marker">RAPPORT_ENRICHI_SCHEMAS_VISIBLE</span> · Rapport professionnel reliant défauts qualité,
          gestes réels, contraintes biomécaniques, modèles théoriques, preuves terrain,
          actions correctives et retour sur prévention.
        </p>

        <div class="kpi-grid">
          <div class="kpi"><span>Risque global</span><b>${safe(data?.globalRisk ?? 0)}/100</b></div>
          <div class="kpi"><span>RPN actif</span><b>${safe(data?.rpn ?? calcRpn(active))}</b></div>
          <div class="kpi"><span>Preuves validées</span><b>${compliance}%</b></div>
          <div class="kpi"><span>ROI estimé</span><b>${safe(data?.roi ?? 0)} u</b></div>
        </div>
      </div>

      <div class="cover-panels">
        <div class="cover-panel">
          <h3>Diagnostic prioritaire</h3>
          <p><b>${safe(active.name)}</b> au poste <b>${safe(active.station)}</b>.</p>
          <p>${safe(active.cause)}</p>
          <p>Segment corporel dominant : <b>${safe(active.body)}</b>.</p>
        </div>
        <div class="cover-panel">
          <h3>Décision recommandée</h3>
          <p>${safe(active.action)}</p>
          <p>Preuve attendue : <b>${safe(active.evidence)}</b>.</p>
          <p>Objectif de réduction : <b>${safe(targetReduction)}%</b> · Coût unitaire : <b>${safe(unitCost)} u</b>.</p>
        </div>
      </div>
    </div>
  </div>

  <div class="page">
    <div class="section">
      <h2>1. Synthèse exécutive</h2>
      <div class="grid-2">
        <div class="box danger">
          <span class="badge red">Priorité prévention</span>
          <h3 style="margin-top:10px;">Défaut critique observé</h3>
          <p><b>${safe(active.name)}</b> · poste <b>${safe(active.station)}</b>.</p>
          <p>Fréquence ${safe(active.freq)}% · Gravité ${safe(active.sev)}/100 · RPN ${calcRpn(active)}.</p>
          <p>${safe(active.cause)}</p>
        </div>

        <div class="box blue">
          <span class="badge blue">Action terrain</span>
          <h3 style="margin-top:10px;">Décision opérationnelle</h3>
          <p>${safe(active.action)}</p>
          <p><b>Preuve attendue :</b> ${safe(active.evidence)}</p>
          <p><b>Responsables :</b> Qualité + Méthodes + HSE · <b>Délai :</b> J+7</p>
        </div>
      </div>
    </div>

    <div class="section">
      <h2>2. Cartographie défaut → TMS → action</h2>
      <table class="table">
        <thead>
          <tr>
            <th>Défaut</th>
            <th>Poste</th>
            <th>Fréq.</th>
            <th>Gravité</th>
            <th>RPN</th>
            <th>Segment</th>
            <th>Cause terrain</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>${defectRows}</tbody>
      </table>
    </div>

    <div class="footer">
      <span>SBM Tunisie · ErgoAI_TMS</span>
      <span>Qualité · Ergonomie · TMS · ROI</span>
    </div>
  </div>

  <div class="page">
    <div class="section">
      <h2>3. Modèles théoriques et schémas d’analyse</h2>

      <div class="model-grid">
        <div class="schema-card">
          <h3>Modèle SIPOC · Défaut qualité → contrainte ergonomique</h3>
          <svg viewBox="0 0 760 230">
            <defs>
              <marker id="arrowSipoc" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                <path d="M0 0 L8 4 L0 8 Z" fill="#020617"/>
              </marker>
            </defs>
            <rect x="20" y="42" width="126" height="88" rx="18" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
            <rect x="168" y="42" width="126" height="88" rx="18" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
            <rect x="316" y="42" width="126" height="88" rx="18" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
            <rect x="464" y="42" width="126" height="88" rx="18" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
            <rect x="612" y="42" width="126" height="88" rx="18" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
            <path d="M146 86 H168" stroke="#020617" stroke-width="3" marker-end="url(#arrowSipoc)"/>
            <path d="M294 86 H316" stroke="#020617" stroke-width="3" marker-end="url(#arrowSipoc)"/>
            <path d="M442 86 H464" stroke="#020617" stroke-width="3" marker-end="url(#arrowSipoc)"/>
            <path d="M590 86 H612" stroke="#020617" stroke-width="3" marker-end="url(#arrowSipoc)"/>
            <text x="83" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Supplier</text>
            <text x="231" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Input</text>
            <text x="379" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Process</text>
            <text x="527" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Output</text>
            <text x="675" y="76" text-anchor="middle" fill="#020617" font-size="15" font-weight="900">Customer</text>
            <text x="83" y="103" text-anchor="middle" fill="#334155" font-size="10" font-weight="700">Matière / méthode</text>
            <text x="231" y="103" text-anchor="middle" fill="#334155" font-size="10" font-weight="700">Tissu / commande</text>
            <text x="379" y="103" text-anchor="middle" fill="#334155" font-size="10" font-weight="700">Geste réel</text>
            <text x="527" y="103" text-anchor="middle" fill="#7f1d1d" font-size="10" font-weight="800">Défaut + TMS</text>
            <text x="675" y="103" text-anchor="middle" fill="#14532d" font-size="10" font-weight="800">Client / opérateur</text>
            <rect x="42" y="158" width="676" height="44" rx="16" fill="#fef3c7" stroke="#d97706"/>
            <text x="380" y="184" text-anchor="middle" fill="#78350f" font-size="14" font-weight="900">
              Point critique : variabilité textile + posture contrainte + preuve terrain
            </text>
          </svg>
          <p>Ce modèle relie les entrées de production, le geste réel, le défaut produit et l’exposition TMS observable.</p>
        </div>

        <div class="schema-card">
          <h3>Ishikawa 5M · Cause racine qualité-ergonomie</h3>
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
            <text x="630" y="108" text-anchor="middle" fill="#7f1d1d" font-size="13" font-weight="950">${safe(active.name)}</text>
            <text x="630" y="130" text-anchor="middle" fill="#7f1d1d" font-size="10" font-weight="800">${safe(active.body)}</text>
          </svg>
          <p>L’Ishikawa évite de réduire le défaut à une seule cause : il intègre matière, méthode, machine, milieu et activité réelle.</p>
        </div>

        <div class="schema-card">
          <h3>Matrice criticité · fréquence × gravité</h3>
          <svg viewBox="0 0 760 260">
            <defs>
              <linearGradient id="critGrad" x1="0" x2="1">
                <stop offset="0%" stop-color="#dcfce7"/>
                <stop offset="48%" stop-color="#fef3c7"/>
                <stop offset="100%" stop-color="#fee2e2"/>
              </linearGradient>
            </defs>
            <rect x="70" y="28" width="600" height="180" rx="22" fill="url(#critGrad)" stroke="#475569" stroke-width="2"/>
            <line x1="70" y1="208" x2="670" y2="208" stroke="#020617" stroke-width="3"/>
            <line x1="70" y1="208" x2="70" y2="28" stroke="#020617" stroke-width="3"/>
            <text x="78" y="238" fill="#020617" font-size="12" font-weight="900">Fréquence faible</text>
            <text x="555" y="238" fill="#020617" font-size="12" font-weight="900">Fréquence forte</text>
            <text x="24" y="70" fill="#020617" font-size="12" font-weight="900" transform="rotate(-90 24 70)">Gravité élevée</text>
            ${matrixDots}
          </svg>
          <p>Les points situés en haut à droite sont prioritaires : ils combinent exposition fréquente et gravité élevée.</p>
        </div>

        <div class="schema-card">
          <h3>Body map TMS · exposition segmentaire</h3>
          <svg viewBox="0 0 760 260">
            <circle cx="180" cy="55" r="28" fill="#f1c7a8" stroke="#7c2d12" stroke-width="2"/>
            <path d="M150 95 C130 135 132 188 150 220 H210 C228 188 230 135 210 95 Z" fill="#e87955" stroke="#7c2d12" stroke-width="2"/>
            <path d="M150 115 C105 135 90 165 80 210" stroke="#e87955" stroke-width="16" stroke-linecap="round"/>
            <path d="M210 115 C255 135 270 165 280 210" stroke="#e87955" stroke-width="16" stroke-linecap="round"/>
            <ellipse cx="180" cy="135" rx="72" ry="54" fill="#dc2626" opacity=".34"/>
            <ellipse cx="128" cy="118" rx="48" ry="34" fill="#dc2626" opacity=".28"/>
            <ellipse cx="232" cy="118" rx="48" ry="34" fill="#dc2626" opacity=".28"/>
            <text x="390" y="55" fill="#020617" font-size="12" font-weight="900">Cou</text>
            <rect x="500" y="44" width="118" height="12" rx="6" fill="#b45309"/>
            <text x="632" y="55" fill="#b45309" font-size="12" font-weight="900">64/100</text>
            <text x="390" y="92" fill="#020617" font-size="12" font-weight="900">Épaules</text>
            <rect x="500" y="81" width="167" height="12" rx="6" fill="#dc2626"/>
            <text x="680" y="92" fill="#dc2626" font-size="12" font-weight="900">88/100</text>
            <text x="390" y="129" fill="#020617" font-size="12" font-weight="900">Dos</text>
            <rect x="500" y="118" width="171" height="12" rx="6" fill="#dc2626"/>
            <text x="684" y="129" fill="#dc2626" font-size="12" font-weight="900">91/100</text>
            <text x="390" y="166" fill="#020617" font-size="12" font-weight="900">Poignet · main</text>
            <rect x="500" y="155" width="150" height="12" rx="6" fill="#c2410c"/>
            <text x="664" y="166" fill="#c2410c" font-size="12" font-weight="900">82/100</text>
            <text x="390" y="203" fill="#020617" font-size="12" font-weight="900">Genoux</text>
            <rect x="500" y="192" width="91" height="12" rx="6" fill="#2563eb"/>
            <text x="605" y="203" fill="#2563eb" font-size="12" font-weight="900">48/100</text>
          </svg>
          <p>La body map synthétise les segments à documenter par photo, vidéo ou observation ergonomique courte.</p>
        </div>
      </div>
    </div>
  </div>

  <div class="page">
    <div class="section">
      <h2>4. Checklist QRQC terrain structurée</h2>
      <div class="checklist">
        <div class="check-row check-head">
          <div>Phase</div>
          <div>Action terrain</div>
          <div>Preuve attendue</div>
          <div>Responsable</div>
          <div>Délai</div>
          <div>Statut</div>
        </div>
        ${checklistHtml}
      </div>
    </div>

    <div class="section">
      <h2>5. Tableau de preuves terrain et photos à intégrer</h2>
      <p style="font-size:11.5px; font-weight:700; color:#1e293b;">
        Les emplacements ci-dessous doivent être complétés par des captures réelles : défaut produit, posture opérateur,
        poste avant/après, standard visuel et preuve de contrôle.
      </p>
      <div class="photo-grid">${photoHtml}</div>
    </div>

    <div class="footer">
      <span>SBM Tunisie · Preuves terrain</span>
      <span>Photos · Vidéos · Standards · QRQC</span>
    </div>
  </div>

  <div class="page">
    <div class="section">
      <h2>6. Tableau détaillé d’actions correctives</h2>
      <table class="detail-table">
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
        <tbody>${actionRows}</tbody>
      </table>
    </div>

    <div class="section">
      <h2>7. Timeline de mise en œuvre</h2>
      <div class="timeline">
        <div class="timeline-step"><b>J0</b><span>Détection défaut + sécurisation du lot.</span></div>
        <div class="timeline-step"><b>J+1</b><span>Observation geste réel + photo posture.</span></div>
        <div class="timeline-step"><b>J+3</b><span>Analyse 5M + criticité + décision.</span></div>
        <div class="timeline-step"><b>J+7</b><span>Action poste + standard visuel.</span></div>
        <div class="timeline-step"><b>J+30</b><span>Contrôle efficacité + ROI prévention.</span></div>
      </div>
    </div>

    <div class="section">
      <h2>8. Conclusion opérationnelle</h2>
      <div class="grid-2">
        <div class="box green">
          <span class="badge green">À déployer</span>
          <h3 style="margin-top:10px;">Actions prioritaires</h3>
          <p>Tester rapidement table réglable, gabarit dimensionnel, support avant-bras, standard visuel et QRQC quotidien.</p>
          <p><b>But :</b> réduire les reprises qualité et les contraintes dos, épaules, cou, poignet-main.</p>
        </div>
        <div class="box blue">
          <span class="badge blue">À mesurer</span>
          <h3 style="margin-top:10px;">Indicateurs avant/après</h3>
          <p>Défauts, reprises, temps cycle, inconfort opérateur, stabilité du standard et preuves photo/vidéo.</p>
          <p><b>Décision :</b> maintenir, ajuster ou étendre à d’autres postes SBM.</p>
        </div>
      </div>
    </div>

    <div class="footer">
      <span>Rapport généré automatiquement</span>
      <span>SBM · Rapport enrichi modèles et schémas</span>
    </div>
  </div>
</body>
</html>`;
}
'''

new_build_report = new_build_report.replace("__LOGO_DATA__", logo_data)

rng = find_function_range(text, "buildReport")
if not rng:
    raise SystemExit("ERREUR: fonction buildReport introuvable.")

a, b = rng
text = text[:a] + new_build_report.strip() + "\n\n" + text[b:]

# Supprimer texte indésirable
text = re.sub(r"Quality Ergonomics reports", "", text, flags=re.I)

FILE.write_text(text, encoding="utf-8")

print("DONE: buildReport enrichie avec images/schémas/modèles/tableaux/photos.")
print(f"Backup: {backup}")
print("Regénère le rapport et cherche: RAPPORT_ENRICHI_SCHEMAS_VISIBLE")
