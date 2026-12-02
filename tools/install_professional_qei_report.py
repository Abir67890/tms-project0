from pathlib import Path
from datetime import datetime
import base64
import re

ROOT = Path.cwd()
MODULE = ROOT / "src" / "modules" / "quality-ergonomics-sbm"
MAIN = MODULE / "QualityErgonomicsSBM.jsx"
REPORT = MODULE / "qeiProfessionalReport.js"

if not MAIN.exists():
    raise SystemExit(f"Fichier introuvable: {MAIN}")

backup = MAIN.with_suffix(MAIN.suffix + f".backup_use_professional_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
backup.write_text(MAIN.read_text(encoding="utf-8"), encoding="utf-8")

logo_candidates = [
    ROOT / "public" / "brand" / "sbm-logo.png",
    ROOT / "public" / "brand" / "SBM-logo.png",
    ROOT / "public" / "sbm-logo.png",
    ROOT / "public" / "SBM-logo.png",
]

logo_data = ""

for logo in logo_candidates:
    if logo.exists():
        logo_data = "data:image/png;base64," + base64.b64encode(logo.read_bytes()).decode("ascii")
        print(f"Logo intégré: {logo}")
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

report_code = f'''/* Auto-generated professional QEI report builder */
const EMBEDDED_SBM_LOGO = "{logo_data}";

export function buildProfessionalQEIReport({{
  selected,
  filtered,
  data,
  completed,
  targetReduction,
  unitCost,
}} = {{}}) {{
  const safe = (value) =>
    String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");

  const defects = Array.isArray(filtered) && filtered.length
    ? filtered
    : [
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
      ];

  const active = selected || defects[0] || {{}};

  const calcRpn = (d) =>
    Math.round(((Number(d.freq) || 0) * (Number(d.sev) || 0) * (Number(d.detect || 60))) / 100);

  const now = new Date().toLocaleString("fr-FR");
  const globalRisk = data?.globalRisk ?? Math.round(defects.reduce((s, d) => s + Number(d.sev || 0), 0) / Math.max(1, defects.length));
  const rpnActive = data?.rpn ?? calcRpn(active);
  const roi = data?.roi ?? 0;
  const compliance = data?.compliance ?? Math.round(((completed?.length || 0) / 12) * 100);

  const matrixDots = defects.map((d) => {{
    const x = 70 + Math.min(96, Math.max(5, Number(d.freq) || 5)) * 6;
    const y = 208 - Math.min(96, Math.max(5, Number(d.sev) || 5)) * 1.8;
    const isActive = d.name === active.name;
    return `
      <circle cx="${{x}}" cy="${{y}}" r="${{isActive ? 13 : 9}}" fill="${{isActive ? "#dc2626" : "#2563eb"}}" stroke="#fff" stroke-width="3"/>
      <text x="${{x + 15}}" y="${{y - 8}}" fill="#020617" font-size="9" font-weight="900">${{safe(d.name)}}</text>
    `;
  }}).join("");

  const defectRows = defects.map((d) => {{
    const sev = Math.max(0, Math.min(100, Number(d.sev) || 0));
    return `
      <tr>
        <td><b>${{safe(d.name)}}</b><span>${{safe(d.family || "Défaut")}}</span></td>
        <td>${{safe(d.station)}}</td>
        <td>${{safe(d.freq)}}%</td>
        <td>${{safe(d.sev)}}/100<div class="bar"><i style="width:${{sev}}%"></i></div></td>
        <td><b>${{calcRpn(d)}}</b></td>
        <td>${{safe(d.body)}}</td>
        <td>${{safe(d.cause)}}</td>
        <td>${{safe(d.action)}}</td>
      </tr>
    `;
  }}).join("");

  const actionRows = [
    ["Table réglable", "Flexion du tronc, épaules hautes, portée excessive", "Photo avant/après + hauteur mesurée", "Réduction posture contrainte", "Méthodes + Production", "J+7"],
    ["Gabarit dimensionnel", "Dimension incorrecte et reprises coupe", "Photo gabarit + mesure dimensionnelle", "Baisse défaut dimension", "Qualité", "J+7"],
    ["Support avant-bras", "Poignet/main, précision forcée, guidage textile instable", "Photo posture + retour opérateur", "Baisse inconfort poignet-main", "HSE + Maintenance", "J+14"],
    ["Flux propre-sale", "Salissure, reprises, déplacements inutiles", "Plan flux + photo zone", "Baisse taches/reprises", "Production", "J+10"],
    ["QRQC quotidien", "Détection tardive et manque de traçabilité", "Fiche QRQC remplie", "Temps de réaction défaut", "Manager ligne", "Quotidien"],
    ["Formation geste", "Variabilité geste réel et apprentissage", "Présence + observation geste", "Stabilité standard", "HSE + Qualité", "J+30"],
  ].map((row) => `<tr>${{row.map((cell) => `<td>${{safe(cell)}}</td>`).join("")}}</tr>`).join("");

  const photoSlots = [
    ["Photo défaut produit", "Zoom sur dimension, couture, pli, tache ou emballage non conforme."],
    ["Posture réelle opérateur", "Dos, épaules, cou, poignet ou main pendant le geste réel."],
    ["Poste avant action", "Table, outil, tissu, flux, encombrement et portée bras."],
    ["Poste après action", "Support, gabarit, réglage, standard ou zone séparée."],
    ["Standard visuel", "Repère qualité affiché au poste avec consigne claire."],
    ["Preuve contrôle", "Mesure, QRQC, validation opérateur ou indicateur avant/après."],
  ].map(([title, desc]) => `
    <div class="photo-slot">
      <div class="photo-box">Insérer photo</div>
      <b>${{safe(title)}}</b>
      <span>${{safe(desc)}}</span>
    </div>
  `).join("");

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<title>SBM · Rapport Qualité Ergonomie TMS</title>
<style>
@page {{ size: A4; margin: 10mm; }}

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
    radial-gradient(circle at 12% 0%, rgba(37,99,235,.36), transparent 36%),
    radial-gradient(circle at 88% 4%, rgba(22,163,74,.24), transparent 34%),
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

.model-grid {{
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 12px;
}}

.box,
.schema-card,
.photo-slot,
.timeline-step {{
  border: 1px solid #cbd5e1;
  border-radius: 18px;
  padding: 14px;
  background: #ffffff;
  box-shadow: 0 10px 26px rgba(15,23,42,.07);
  page-break-inside: avoid;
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

.box p,
.schema-card p {{
  margin: 6px 0;
  font-size: 11.5px;
  line-height: 1.55;
}}

.schema-card svg {{
  width: 100%;
  height: auto;
  display: block;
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

.table,
.detail-table {{
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 8.5px;
}}

.table th,
.detail-table th {{
  background: #020617;
  color: #ffffff;
  text-align: left;
  padding: 6px;
  font-weight: 900;
}}

.table td,
.detail-table td {{
  border: 1px solid #cbd5e1;
  padding: 6px;
  vertical-align: top;
  word-break: break-word;
}}

.table tr:nth-child(even) td,
.detail-table tr:nth-child(even) td {{
  background: #f8fafc;
}}

.table td span {{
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

.photo-grid {{
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 11px;
  margin-top: 10px;
}}

.photo-slot {{
  min-height: 118px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}}

.photo-slot b {{
  color: #020617;
  font-size: 11px;
  font-weight: 950;
}}

.photo-slot span {{
  color: #334155;
  font-size: 9.2px;
  line-height: 1.35;
  font-weight: 700;
}}

.photo-box {{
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
}}

.timeline {{
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
  margin-top: 10px;
}}

.timeline-step b {{
  display: block;
  color: #1d4ed8;
  font-size: 10px;
  font-weight: 950;
  margin-bottom: 5px;
}}

.timeline-step span {{
  color: #0f172a;
  font-size: 9.2px;
  line-height: 1.35;
  font-weight: 750;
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
          <img class="logo" src="${{EMBEDDED_SBM_LOGO}}" alt="SBM logo" />
          <div class="meta">
            <b>SBM Tunisie</b>
            Rapport généré le ${{safe(now)}}<br/>
            ErgoAI_TMS · Qualité · Ergonomie · Prévention
          </div>
        </div>

        <p class="eyebrow">Rapport décisionnel qualité × ergonomie × TMS</p>
        <h1>Rapport Qualité · Ergonomie · TMS</h1>
        <p class="subtitle">
          <span class="marker">RAPPORT PROFESSIONNEL ACTIVE</span> · Rapport moderne reliant défauts qualité,
          gestes réels, contraintes biomécaniques, modèles théoriques, preuves terrain,
          actions correctives et retour sur prévention.
        </p>

        <div class="kpi-grid">
          <div class="kpi"><span>Risque global</span><b>${{safe(globalRisk)}}/100</b></div>
          <div class="kpi"><span>RPN actif</span><b>${{safe(rpnActive)}}</b></div>
          <div class="kpi"><span>Preuves validées</span><b>${{safe(compliance)}}%</b></div>
          <div class="kpi"><span>ROI estimé</span><b>${{safe(roi)}} u</b></div>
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
        <tbody>${{defectRows}}</tbody>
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
          <h3>Modèle SIPOC · Qualité → Ergonomie</h3>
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
            <text x="527" y="105" text-anchor="middle" fill="#7f1d1d" font-size="11" font-weight="900">Défaut + TMS</text>
          </svg>
          <p>Le SIPOC relie la matière, la commande textile, le geste réel, le défaut qualité et l’exposition TMS.</p>
        </div>

        <div class="schema-card">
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
            <text x="630" y="108" text-anchor="middle" fill="#7f1d1d" font-size="13" font-weight="950">${{safe(active.name)}}</text>
            <text x="630" y="130" text-anchor="middle" fill="#7f1d1d" font-size="10" font-weight="800">${{safe(active.body)}}</text>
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
            ${{matrixDots}}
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

    <div class="footer">
      <span>SBM Tunisie · Modèles théoriques</span>
      <span>SIPOC · 5M · Criticité · Body map</span>
    </div>
  </div>

  <div class="page">
    <div class="section">
      <h2>4. Tableau de preuves terrain et photos à intégrer</h2>
      <p style="font-size:11.5px; font-weight:700; color:#1e293b;">
        Les emplacements ci-dessous doivent être complétés par des captures réelles : défaut produit, posture opérateur,
        poste avant/après, standard visuel et preuve de contrôle.
      </p>
      <div class="photo-grid">${{photoSlots}}</div>
    </div>

    <div class="section">
      <h2>5. Tableau détaillé d’actions correctives</h2>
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
        <tbody>${{actionRows}}</tbody>
      </table>
    </div>

    <div class="footer">
      <span>SBM Tunisie · Preuves et actions</span>
      <span>Photos · QRQC · Action plan</span>
    </div>
  </div>

  <div class="page">
    <div class="section">
      <h2>6. Timeline de mise en œuvre</h2>
      <div class="timeline">
        <div class="timeline-step"><b>J0</b><span>Détection défaut + sécurisation du lot.</span></div>
        <div class="timeline-step"><b>J+1</b><span>Observation geste réel + photo posture.</span></div>
        <div class="timeline-step"><b>J+3</b><span>Analyse 5M + criticité + décision.</span></div>
        <div class="timeline-step"><b>J+7</b><span>Action poste + standard visuel.</span></div>
        <div class="timeline-step"><b>J+30</b><span>Contrôle efficacité + ROI prévention.</span></div>
      </div>
    </div>

    <div class="section">
      <h2>7. Conclusion opérationnelle</h2>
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
      <span>SBM · Rapport professionnel enrichi</span>
    </div>
  </div>
</body>
</html>`;
}
'''
REPORT.write_text(report_code, encoding="utf-8")
print(f"Créé: {REPORT}")

main = MAIN.read_text(encoding="utf-8")

# Add import safely
if "buildProfessionalQEIReport" not in main:
    import_line = 'import { buildProfessionalQEIReport } from "./qeiProfessionalReport";\n'

    imports = list(re.finditer(r'^import .*?;\s*$', main, flags=re.MULTILINE))
    if imports:
        pos = imports[-1].end()
        main = main[:pos] + "\n" + import_line + main[pos:]
    else:
        main = import_line + main

# Replace getReportHtml whether expression or block
pattern_expr = re.compile(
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

replacement = '''const getReportHtml = () =>
    buildProfessionalQEIReport({
      selected,
      filtered,
      data,
      completed,
      targetReduction,
      unitCost,
    });'''

if pattern_expr.search(main):
    main = pattern_expr.sub(replacement, main, count=1)
else:
    pattern_block = re.compile(r'const\s+getReportHtml\s*=\s*\(\)\s*=>\s*\{[\s\S]*?\n\s*\};', re.MULTILINE)
    if pattern_block.search(main):
        main = pattern_block.sub(replacement, main, count=1)
    else:
        raise SystemExit("ERREUR: getReportHtml introuvable ou forme non reconnue.")

MAIN.write_text(main, encoding="utf-8")
print(f"Patché: {MAIN}")
print(f"Backup: {backup}")
print("Regénère le rapport HTML et cherche: RAPPORT PROFESSIONNEL ACTIVE")
