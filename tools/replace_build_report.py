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

backup = FILE.with_suffix(FILE.suffix + f".backup_replace_buildReport_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
backup.write_text(text, encoding="utf-8")

logo_candidates = [
    ROOT / "public" / "brand" / "sbm-logo.png",
    ROOT / "public" / "brand" / "SBM-logo.png",
    ROOT / "public" / "sbm-logo.png",
    ROOT / "public" / "SBM-logo.png",
]

logo_data = ""
for p in logo_candidates:
    if p.exists():
        logo_data = "data:image/png;base64," + base64.b64encode(p.read_bytes()).decode("ascii")
        print(f"OK logo intégré: {p}")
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

logo_data = logo_data.replace("`", "\\`").replace("${", "\\${")

def find_function_range(src, name):
    m = re.search(rf"(function\s+{name}\s*\([^)]*\)\s*\{{|const\s+{name}\s*=\s*\([^)]*\)\s*=>\s*\{{|const\s+{name}\s*=\s*\([^)]*\)\s*=>\s*)", src)
    if not m:
        return None

    start = m.start()

    if "=>" in m.group(0) and not m.group(0).rstrip().endswith("{"):
        semi = src.find(";", m.end())
        if semi != -1:
            return start, semi + 1
        return None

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

new_build_report = f'''
function buildReport({{ selected, filtered, data, completed, targetReduction, unitCost }}) {{
  const safe = (value) =>
    String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");

  const defects = filtered && filtered.length ? filtered : [];
  const active = selected || defects[0] || {{}};
  const now = new Date().toLocaleString("fr-FR");

  const calcRpn = (d) =>
    Math.round(((Number(d.freq) || 0) * (Number(d.sev) || 0) * (Number(d.detect || 60))) / 100);

  const checklistTotal = typeof CHECKLIST !== "undefined"
    ? CHECKLIST.flatMap((g) => g.items || []).length
    : 12;

  const checklistDone = completed?.length || 0;
  const compliance = checklistTotal ? Math.round((checklistDone / checklistTotal) * 100) : 0;

  const checklistRows = [
    ["Sécuriser", "Isoler la pièce ou le lot douteux", "Photo défaut + référence commande + poste", "Qualité", "Immédiat", "Prioritaire"],
    ["Observer", "Comparer geste prescrit et geste réellement réalisé", "Capture vidéo ou observation terrain", "HSE / Ergonome", "J+1", "À documenter"],
    ["Analyser", "Relier défaut, 5M et segment corporel exposé", "Ishikawa + body map + matrice criticité", "Méthodes + Qualité", "J+3", "Analyse"],
    ["Corriger", "Installer support, gabarit, réglage ou standard visuel", "Photo avant/après + retour opérateur", "Production", "J+7", "Action"],
    ["Contrôler", "Comparer défauts, reprises, inconfort et temps cycle", "Indicateurs J+1 / J+7 / J+30", "Manager ligne", "J+30", "Suivi"],
  ];

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<title>SBM · Rapport Qualité Ergonomie TMS</title>
<style>
@page {{
  size: A4;
  margin: 10mm;
}}

* {{
  box-sizing: border-box;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}}

body {{
  margin: 0;
  background: #ffffff;
  color: #0f172a;
  font-family: "Segoe UI", Arial, sans-serif;
  line-height: 1.45;
}}

.page {{
  width: 190mm;
  min-height: 277mm;
  margin: 0 auto;
  padding: 12mm;
  page-break-after: always;
  position: relative;
  overflow: hidden;
  background: #ffffff;
}}

.page:last-child {{
  page-break-after: auto;
}}

.cover {{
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
}}

.cover-top {{
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 22px;
}}

.logo {{
  width: 160px;
  height: 82px;
  object-fit: contain;
  background: #ffffff;
  border-radius: 20px;
  padding: 10px;
  box-shadow: 0 20px 48px rgba(0,0,0,.36);
}}

.meta {{
  text-align: right;
  color: #cbd5e1;
  font-size: 11px;
  line-height: 1.6;
}}

.meta b {{
  color: #ffffff;
  display: block;
  font-size: 13px;
}}

.eyebrow {{
  margin: 54px 0 12px;
  color: #93c5fd;
  font-size: 11px;
  font-weight: 900;
  letter-spacing: .16em;
  text-transform: uppercase;
}}

h1 {{
  margin: 0;
  max-width: 820px;
  color: #ffffff;
  font-size: 54px;
  line-height: .94;
  letter-spacing: -2px;
  font-weight: 950;
}}

.subtitle {{
  max-width: 780px;
  margin-top: 18px;
  color: #e2e8f0;
  font-size: 15px;
  line-height: 1.72;
  font-weight: 650;
}}

.kpi-grid {{
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-top: 30px;
}}

.kpi {{
  border: 1px solid rgba(255,255,255,.18);
  border-radius: 22px;
  padding: 16px;
  background: rgba(255,255,255,.11);
}}

.kpi span {{
  display: block;
  color: #cbd5e1;
  font-size: 9px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: .09em;
}}

.kpi b {{
  display: block;
  margin-top: 8px;
  color: #ffffff;
  font-size: 28px;
  letter-spacing: -.04em;
}}

.cover-panels {{
  display: grid;
  grid-template-columns: 1.1fr .9fr;
  gap: 16px;
}}

.cover-panel {{
  border-radius: 22px;
  padding: 18px;
  background: rgba(255,255,255,.10);
  border: 1px solid rgba(255,255,255,.18);
}}

.cover-panel h3 {{
  margin: 0 0 9px;
  color: #ffffff;
  font-size: 16px;
}}

.cover-panel p {{
  margin: 6px 0;
  color: #e2e8f0;
  font-size: 12px;
  line-height: 1.58;
}}

h2 {{
  margin: 0 0 14px;
  color: #020617;
  font-size: 24px;
  font-weight: 950;
  letter-spacing: -.04em;
  padding-bottom: 9px;
  border-bottom: 3px solid #2563eb;
}}

h3 {{
  margin: 0 0 8px;
  color: #020617;
  font-size: 16px;
  font-weight: 950;
}}

p {{
  color: #1e293b;
}}

.section {{
  margin-bottom: 18px;
  page-break-inside: avoid;
}}

.grid-2 {{
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}}

.grid-3 {{
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}}

.box {{
  border: 1px solid #cbd5e1;
  border-radius: 18px;
  padding: 14px;
  background: #ffffff;
  box-shadow: 0 10px 26px rgba(15,23,42,.07);
}}

.box.danger {{
  border-left: 7px solid #dc2626;
  background: linear-gradient(180deg, #fff 0%, #fef2f2 100%);
}}

.box.blue {{
  border-left: 7px solid #2563eb;
  background: linear-gradient(180deg, #fff 0%, #eff6ff 100%);
}}

.box.green {{
  border-left: 7px solid #16a34a;
  background: linear-gradient(180deg, #fff 0%, #f0fdf4 100%);
}}

.box p {{
  margin: 6px 0;
  font-size: 11.5px;
  line-height: 1.55;
}}

.badge {{
  display: inline-block;
  padding: 6px 9px;
  border-radius: 999px;
  font-size: 9px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: .06em;
}}

.badge.red {{
  background: #fee2e2;
  color: #7f1d1d;
  border: 1px solid #fca5a5;
}}

.badge.blue {{
  background: #dbeafe;
  color: #1e3a8a;
  border: 1px solid #93c5fd;
}}

.badge.green {{
  background: #dcfce7;
  color: #14532d;
  border: 1px solid #86efac;
}}

.table {{
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 8.6px;
}}

.table th {{
  background: #020617;
  color: #ffffff;
  text-align: left;
  padding: 6px;
  font-weight: 900;
}}

.table td {{
  border: 1px solid #cbd5e1;
  padding: 6px;
  vertical-align: top;
  word-break: break-word;
}}

.table tr:nth-child(even) td {{
  background: #f8fafc;
}}

.small {{
  display: block;
  margin-top: 3px;
  color: #475569;
  font-size: 8px;
}}

.bar {{
  height: 9px;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
  border: 1px solid #cbd5e1;
}}

.bar i {{
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #2563eb, #dc2626);
}}

.checklist {{
  display: grid;
  gap: 9px;
}}

.check-row {{
  display: grid;
  grid-template-columns: 76px 1.2fr 1fr 92px 70px 78px;
  gap: 8px;
  align-items: stretch;
  padding: 9px;
  border-radius: 14px;
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  page-break-inside: avoid;
}}

.check-row strong {{
  color: #020617;
  font-size: 10.5px;
}}

.check-row p {{
  margin: 0;
  color: #1e293b;
  font-size: 9.4px;
  line-height: 1.35;
  font-weight: 650;
}}

.check-head {{
  background: #020617;
  color: #ffffff;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: .05em;
}}

.check-head div {{
  font-size: 8px;
}}

.phase {{
  color: #1d4ed8 !important;
  font-weight: 950 !important;
}}

.footer {{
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
}}

.marker {{
  color: #16a34a;
  font-weight: 950;
}}

@media print {{
  .page {{
    width: auto;
    min-height: auto;
    margin: 0;
  }}
}}
</style>
</head>

<body>
  <div class="page">
    <div class="cover">
      <div>
        <div class="cover-top">
          <img class="logo" src="{logo_data}" alt="SBM logo" />
          <div class="meta">
            <b>SBM Tunisie</b>
            Rapport généré le ${{safe(now)}}<br/>
            ErgoAI_TMS · Qualité · Ergonomie · Prévention
          </div>
        </div>

        <p class="eyebrow">Rapport décisionnel qualité × ergonomie × TMS</p>
        <h1>Rapport Qualité · Ergonomie · TMS</h1>
        <p class="subtitle">
          <span class="marker">RAPPORT_BUILDREPORT_CORRIGE_VISIBLE</span> · Rapport professionnel reliant défauts qualité,
          gestes réels, contraintes biomécaniques, causes 5M, checklist QRQC,
          actions correctives et retour sur prévention.
        </p>

        <div class="kpi-grid">
          <div class="kpi"><span>Risque global</span><b>${{safe(data?.globalRisk ?? 0)}}/100</b></div>
          <div class="kpi"><span>RPN actif</span><b>${{safe(data?.rpn ?? calcRpn(active))}}</b></div>
          <div class="kpi"><span>Preuves validées</span><b>${{compliance}}%</b></div>
          <div class="kpi"><span>ROI estimé</span><b>${{safe(data?.roi ?? 0)}} u</b></div>
        </div>
      </div>

      <div class="cover-panels">
        <div class="cover-panel">
          <h3>Diagnostic prioritaire</h3>
          <p><b>${{safe(active.name)}}</b> au poste <b>${{safe(active.station)}}</b>.</p>
          <p>${{safe(active.cause)}}</p>
          <p>Segment corporel dominant : <b>${{safe(active.body)}}</b>.</p>
        </div>
        <div class="cover-panel">
          <h3>Décision recommandée</h3>
          <p>${{safe(active.action)}}</p>
          <p>Preuve attendue : <b>${{safe(active.evidence)}}</b>.</p>
          <p>Objectif de réduction : <b>${{safe(targetReduction)}}%</b> · Coût unitaire : <b>${{safe(unitCost)}} u</b>.</p>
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
          <p><b>${{safe(active.name)}}</b> · poste <b>${{safe(active.station)}}</b>.</p>
          <p>Fréquence ${{safe(active.freq)}}% · Gravité ${{safe(active.sev)}}/100 · RPN ${{calcRpn(active)}}.</p>
          <p>${{safe(active.cause)}}</p>
        </div>

        <div class="box blue">
          <span class="badge blue">Action terrain</span>
          <h3 style="margin-top:10px;">Décision opérationnelle</h3>
          <p>${{safe(active.action)}}</p>
          <p><b>Preuve attendue :</b> ${{safe(active.evidence)}}</p>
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
        <tbody>
          ${{defects.map((d) => `
            <tr>
              <td><b>${{safe(d.name)}}</b><span class="small">${{safe(d.family)}}</span></td>
              <td>${{safe(d.station)}}</td>
              <td>${{safe(d.freq)}}%</td>
              <td>
                ${{safe(d.sev)}}/100
                <div class="bar"><i style="width:${{Math.max(0, Math.min(100, Number(d.sev) || 0))}}%"></i></div>
              </td>
              <td><b>${{calcRpn(d)}}</b></td>
              <td>${{safe(d.body)}}</td>
              <td>${{safe(d.cause)}}</td>
              <td>${{safe(d.action)}}</td>
            </tr>
          `).join("")}}
        </tbody>
      </table>
    </div>

    <div class="footer">
      <span>SBM Tunisie · ErgoAI_TMS</span>
      <span>Qualité · Ergonomie · TMS · ROI</span>
    </div>
  </div>

  <div class="page">
    <div class="section">
      <h2>3. Analyse causale 5M</h2>
      <div class="grid-3">
        <div class="box"><h3>Main-d’œuvre</h3><p>Fatigue, apprentissage, attention divisée, pression cadence, variabilité des gestes.</p></div>
        <div class="box"><h3>Méthode</h3><p>Standard insuffisant, contrôle tardif, gabarit absent ou imprécis, reprises non tracées.</p></div>
        <div class="box"><h3>Machine</h3><p>Réglage poste, hauteur table, support insuffisant, outil inadapté ou difficile d’accès.</p></div>
        <div class="box"><h3>Matière</h3><p>Poids textile, glisse, plis, grandes dimensions, variabilité selon commande sur mesure.</p></div>
        <div class="box"><h3>Milieu</h3><p>Éclairage, encombrement, flux propre-sale, espace disponible, chariot et circulation.</p></div>
        <div class="box danger"><h3>Défaut + TMS</h3><p>${{safe(active.name)}} · ${{safe(active.body)}} · geste réel contraint.</p></div>
      </div>
    </div>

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
        ${{checklistRows.map((r) => `
          <div class="check-row">
            <div><p class="phase">${{safe(r[0])}}</p></div>
            <div><strong>${{safe(r[1])}}</strong></div>
            <div><p>${{safe(r[2])}}</p></div>
            <div><p>${{safe(r[3])}}</p></div>
            <div><p>${{safe(r[4])}}</p></div>
            <div><span class="badge ${{r[5] === "Prioritaire" ? "red" : r[5] === "Suivi" ? "green" : "blue"}}">${{safe(r[5])}}</span></div>
          </div>
        `).join("")}}
      </div>
    </div>

    <div class="section">
      <h2>5. Plan d’action priorisé</h2>
      <div class="grid-2">
        <div class="box green">
          <span class="badge green">Action immédiate</span>
          <h3 style="margin-top:10px;">Poste et geste réel</h3>
          <p>Installer ou tester une solution visible au poste : table réglable, support avant-bras, gabarit dimensionnel, zone de dépôt propre-sale.</p>
          <p><b>Indicateur :</b> baisse défauts, reprises, inconfort et temps de correction.</p>
        </div>
        <div class="box blue">
          <span class="badge blue">Contrôle</span>
          <h3 style="margin-top:10px;">Validation J+1 / J+7 / J+30</h3>
          <p>Comparer avant/après : fréquence défaut, gravité TMS, preuves photo, feedback opérateur et stabilité du standard.</p>
          <p><b>Sortie attendue :</b> décision maintenir, ajuster ou étendre à d’autres postes.</p>
        </div>
      </div>
    </div>

    <div class="footer">
      <span>Rapport généré automatiquement</span>
      <span>SBM · Executive QEI Report</span>
    </div>
  </div>
</body>
</html>`;
}}
'''

rng = find_function_range(text, "buildReport")
if not rng:
    raise SystemExit("ERREUR: fonction buildReport introuvable. Lance Select-String function buildReport.")

a, b = rng
text = text[:a] + new_build_report.strip() + "\n\n" + text[b:]

text = re.sub(r"Quality Ergonomics reports", "", text, flags=re.I)

FILE.write_text(text, encoding="utf-8")

print("DONE: buildReport remplacée.")
print(f"Backup: {backup}")
print("Regénère le PDF/HTML et cherche: RAPPORT_BUILDREPORT_CORRIGE_VISIBLE")
