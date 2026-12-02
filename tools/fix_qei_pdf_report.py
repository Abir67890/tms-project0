from pathlib import Path
from datetime import datetime
import base64
import re

ROOT = Path.cwd()
TARGET = ROOT / "src" / "modules" / "quality-ergonomics-sbm" / "QualityErgonomicsSBM.jsx"

if not TARGET.exists():
    raise SystemExit(f"Fichier introuvable: {TARGET}")

text = TARGET.read_text(encoding="utf-8")
original = text

backup = TARGET.with_suffix(TARGET.suffix + f".backup_pdf_report_pro_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
backup.write_text(text, encoding="utf-8")

# ------------------------------------------------------------
# 1. Supprimer le texte indésirable
# ------------------------------------------------------------
delete_patterns = [
    "Quality Ergonomics reports",
    "QUALITY ERGONOMICS REPORTS",
    "Quality ergonomics reports",
    "quality ergonomics reports",
]

for p in delete_patterns:
    text = text.replace(p, "")

# ------------------------------------------------------------
# 2. Préparer logo base64
# ------------------------------------------------------------
logo_candidates = [
    ROOT / "public" / "brand" / "sbm-logo.png",
    ROOT / "public" / "brand" / "SBM-logo.png",
    ROOT / "public" / "sbm-logo.png",
    ROOT / "public" / "SBM-logo.png",
    ROOT / "brand" / "sbm-logo.png",
]

logo_data = ""
for logo_path in logo_candidates:
    if logo_path.exists():
        raw = logo_path.read_bytes()
        logo_data = "data:image/png;base64," + base64.b64encode(raw).decode("ascii")
        print(f"OK logo base64: {logo_path}")
        break

if not logo_data:
    # SVG fallback if no logo file found
    svg = """
    <svg xmlns='http://www.w3.org/2000/svg' width='520' height='220' viewBox='0 0 520 220'>
      <rect width='520' height='220' rx='36' fill='#ffffff'/>
      <rect x='18' y='18' width='484' height='184' rx='28' fill='#f8fafc' stroke='#0f172a' stroke-width='4'/>
      <text x='260' y='108' text-anchor='middle' font-family='Arial, sans-serif' font-size='72' font-weight='900' fill='#0f172a'>SBM</text>
      <text x='260' y='152' text-anchor='middle' font-family='Arial, sans-serif' font-size='22' font-weight='700' fill='#475569'>Tunisie · Textile</text>
    </svg>
    """
    logo_data = "data:image/svg+xml;base64," + base64.b64encode(svg.encode("utf-8")).decode("ascii")
    print("WARNING: logo PNG introuvable. Logo SVG fallback intégré.")

# Escape for JS template literal
logo_data_js = logo_data.replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${")

# ------------------------------------------------------------
# 3. Nouveau générateur HTML/PDF professionnel
# ------------------------------------------------------------
pro_report_function = rf'''
function buildQualityErgonomicsReportHTML({{
  selected,
  qualityDefects = [],
  checklist = [],
  roi = {{}},
  generatedAt = new Date(),
}} = {{}}) {{
  const active = selected || qualityDefects?.[0] || {{
    name: "Dimension incorrecte",
    station: "Coupe textile",
    family: "Coupe",
    freq: 28,
    sev: 92,
    detect: 62,
    body: "Dos · Épaules · Cou",
    cause: "Flexion du tronc, fatigue visuelle, repérage instable et ajustements répétés.",
    action: "Table réglable, gabarit dimensionnel, double contrôle visuel.",
    evidence: "Mesure dimensionnelle + photo poste",
  }};

  const defects = qualityDefects?.length ? qualityDefects : [
    {{
      name: "Dimension incorrecte",
      family: "Coupe",
      station: "Coupe textile",
      freq: 28,
      sev: 92,
      detect: 62,
      body: "Dos · Épaules · Cou",
      cause: "Flexion du tronc, fatigue visuelle, repérage instable et ajustements répétés.",
      action: "Table réglable, gabarit dimensionnel, double contrôle visuel.",
      evidence: "Mesure dimensionnelle + photo poste",
    }},
    {{
      name: "Couture irrégulière",
      family: "Assemblage",
      station: "Assemblage",
      freq: 22,
      sev: 86,
      detect: 70,
      body: "Poignet · Doigts · Cou",
      cause: "Fatigue poignet, cadence élevée, guidage tissu instable et manque de micro-pauses.",
      action: "Support avant-bras, rotation courte, standard de guidage tissu.",
      evidence: "Photo posture + mesure régularité couture",
    }},
    {{
      name: "Plis mal formés",
      family: "Finition",
      station: "Finition",
      freq: 18,
      sev: 78,
      detect: 58,
      body: "Main · Épaule · Cou",
      cause: "Gestes fins répétitifs, fatigue attentionnelle, repères visuels insuffisants.",
      action: "Standard visuel, formation geste, contrôle court en ligne.",
      evidence: "Standard photo + contrôle première pièce",
    }},
    {{
      name: "Tache / salissure",
      family: "Repassage",
      station: "Repassage",
      freq: 13,
      sev: 70,
      detect: 54,
      body: "Épaules · Dos",
      cause: "Manipulations excessives, chariot encombré, flux propre-sale non séparé.",
      action: "Flux propre-sale, chariot adapté, zone de dépôt contrôlée.",
      evidence: "Plan flux + photo zone dépôt",
    }},
    {{
      name: "Mauvais emballage",
      family: "Emballage",
      station: "Emballage",
      freq: 11,
      sev: 66,
      detect: 38,
      body: "Dos · Genoux · Épaules",
      cause: "Hauteur table, espace réduit, flexion et organisation poste insuffisante.",
      action: "Réorganisation poste, hauteur adaptée, standard emballage.",
      evidence: "Photo poste avant/après",
    }},
  ];

  const safe = (value) =>
    String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");

  const rpn = (d) => Math.round(((Number(d.freq) || 0) * (Number(d.sev) || 0) * (Number(d.detect || 60))) / 100);

  const maxRpn = Math.max(...defects.map(rpn), 1);
  const globalRisk = Math.round(defects.reduce((s, d) => s + (Number(d.sev) || 0), 0) / Math.max(1, defects.length));
  const topRpn = Math.max(...defects.map(rpn));
  const proofRate = checklist?.length
    ? Math.round((checklist.filter(Boolean).length / checklist.length) * 100)
    : 0;
  const roiValue = roi?.estimated || roi?.value || 4465;

  const dateLabel = generatedAt instanceof Date
    ? generatedAt.toLocaleString("fr-FR")
    : safe(generatedAt);

  const checklistRows = [
    {{
      phase: "Sécuriser",
      action: "Isoler le lot ou la pièce douteuse",
      evidence: "Photo défaut + référence commande + poste",
      owner: "Qualité",
      deadline: "Immédiat",
      status: "Prioritaire",
    }},
    {{
      phase: "Observer",
      action: "Comparer geste prescrit et geste réellement réalisé",
      evidence: "Note terrain ou capture vidéo",
      owner: "HSE / Ergonome",
      deadline: "J+1",
      status: "À documenter",
    }},
    {{
      phase: "Analyser",
      action: "Classer la cause selon 5M et segment corporel",
      evidence: "Ishikawa + body map",
      owner: "Méthodes + Qualité",
      deadline: "J+3",
      status: "Analyse",
    }},
    {{
      phase: "Corriger",
      action: "Installer support, gabarit, standard visuel ou réglage poste",
      evidence: "Photo avant/après + retour opérateur",
      owner: "Production",
      deadline: "J+7",
      status: "Action",
    }},
    {{
      phase: "Contrôler",
      action: "Comparer défauts, reprises, cycle et inconfort après action",
      evidence: "Indicateurs J+1 / J+7 / J+30",
      owner: "Manager ligne",
      deadline: "J+30",
      status: "Suivi",
    }},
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

html,
body {{
  margin: 0;
  padding: 0;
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
  background: #ffffff;
  overflow: hidden;
}}

.page:last-child {{
  page-break-after: auto;
}}

.cover {{
  min-height: 252mm;
  border-radius: 28px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background:
    radial-gradient(circle at 12% 0%, rgba(37,99,235,.30), transparent 36%),
    radial-gradient(circle at 88% 4%, rgba(22,163,74,.22), transparent 34%),
    linear-gradient(135deg, #020617 0%, #0f172a 48%, #111827 100%);
  color: #ffffff;
}}

.cover-top {{
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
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
  text-transform: uppercase;
  letter-spacing: .16em;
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
  margin: 18px 0 0;
  color: #e2e8f0;
  font-size: 15px;
  line-height: 1.72;
  font-weight: 600;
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
  background: rgba(255,255,255,.10);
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
  grid-template-columns: 74px 1.25fr 1fr 92px 70px 80px;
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
          <img class="logo" src="{logo_data_js}" alt="SBM logo" />
          <div class="meta">
            <b>SBM Tunisie</b>
            Rapport généré le ${safe(dateLabel)}<br/>
            ErgoAI_TMS · Qualité · Ergonomie · Prévention
          </div>
        </div>

        <p class="eyebrow">Rapport décisionnel qualité × ergonomie × TMS</p>
        <h1>Quality Ergonomics Intelligence</h1>
        <p class="subtitle">
          Rapport professionnel reliant défauts qualité, gestes réels, contraintes biomécaniques,
          causes 5M, checklist QRQC, actions correctives et retour sur prévention.
        </p>

        <div class="kpi-grid">
          <div class="kpi"><span>Risque global</span><b>${globalRisk}/100</b></div>
          <div class="kpi"><span>RPN max</span><b>${topRpn}</b></div>
          <div class="kpi"><span>Preuves validées</span><b>${proofRate}%</b></div>
          <div class="kpi"><span>ROI estimé</span><b>${safe(roiValue)} u</b></div>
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
          <p>Fréquence ${safe(active.freq)}% · Gravité ${safe(active.sev)}/100 · RPN ${rpn(active)}.</p>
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
        <tbody>
          ${defects.map((d) => `
            <tr>
              <td><b>${safe(d.name)}</b><span class="small">${safe(d.family)}</span></td>
              <td>${safe(d.station)}</td>
              <td>${safe(d.freq)}%</td>
              <td>
                ${safe(d.sev)}/100
                <div class="bar"><i style="width:${Math.max(0, Math.min(100, Number(d.sev) || 0))}%"></i></div>
              </td>
              <td><b>${rpn(d)}</b></td>
              <td>${safe(d.body)}</td>
              <td>${safe(d.cause)}</td>
              <td>${safe(d.action)}</td>
            </tr>
          `).join("")}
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
        <div class="box danger"><h3>Défaut + TMS</h3><p>${safe(active.name)} · ${safe(active.body)} · geste réel contraint.</p></div>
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
        ${checklistRows.map((r) => `
          <div class="check-row">
            <div><p class="phase">${safe(r.phase)}</p></div>
            <div><strong>${safe(r.action)}</strong></div>
            <div><p>${safe(r.evidence)}</p></div>
            <div><p>${safe(r.owner)}</p></div>
            <div><p>${safe(r.deadline)}</p></div>
            <div><span class="badge ${r.status === "Prioritaire" ? "red" : r.status === "Suivi" ? "green" : "blue"}">${safe(r.status)}</span></div>
          </div>
        `).join("")}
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

# ------------------------------------------------------------
# 4. Remplacer ou ajouter la fonction génératrice
# ------------------------------------------------------------
function_names = [
    "buildQualityErgonomicsReportHTML",
    "buildQEIReportHTML",
    "generateQualityErgonomicsHTML",
    "generateQEIHTML",
    "buildReportHTML",
]

replaced = False

for name in function_names:
    pattern = re.compile(rf"function\s+{re.escape(name)}\s*\([^)]*\)\s*\{{")
    m = pattern.search(text)
    if not m:
        continue

    start = m.start()
    i = text.find("{", m.end() - 1)
    depth = 0
    quote = None
    escape = False
    line_comment = False
    block_comment = False

    while i < len(text):
        ch = text[i]
        nxt = text[i + 1] if i + 1 < len(text) else ""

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
                text = text[:start] + pro_report_function.strip() + text[end:]
                replaced = True
                print(f"OK: fonction remplacée: {name}")
                break

        i += 1

    if replaced:
        break

if not replaced:
    insert_at = text.find("export default")
    if insert_at == -1:
        insert_at = len(text)
    text = text[:insert_at] + "\n\n" + pro_report_function.strip() + "\n\n" + text[insert_at:]
    print("OK: fonction buildQualityErgonomicsReportHTML ajoutée")

# ------------------------------------------------------------
# 5. Corriger appels éventuels vers anciens noms
# ------------------------------------------------------------
for old in function_names:
    if old != "buildQualityErgonomicsReportHTML":
        text = re.sub(rf"\b{re.escape(old)}\s*\(", "buildQualityErgonomicsReportHTML(", text)

# Supprimer titres UI indésirables
text = re.sub(r">\s*Quality Ergonomics reports\s*<", "><", text, flags=re.I)
text = re.sub(r"Quality Ergonomics reports", "", text, flags=re.I)

if text != original:
    TARGET.write_text(text, encoding="utf-8")
    print("DONE: rapport PDF/HTML professionnel corrigé.")
    print(f"Backup: {backup}")
else:
    print("Aucun changement appliqué.")
