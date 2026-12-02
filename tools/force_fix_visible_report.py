from pathlib import Path
from datetime import datetime
import base64
import re

ROOT = Path.cwd()

ACTIVE_FILES = [
    ROOT / "app" / "components" / "QualityErgonomicsModule.jsx",
    ROOT / "src" / "modules" / "quality-ergonomics-sbm" / "QualityErgonomicsSBM.jsx",
]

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
        print(f"OK logo trouvé et intégré: {logo}")
        break

if not logo_data:
    svg = """
    <svg xmlns='http://www.w3.org/2000/svg' width='520' height='220' viewBox='0 0 520 220'>
      <rect width='520' height='220' rx='32' fill='#ffffff'/>
      <rect x='18' y='18' width='484' height='184' rx='24' fill='#f8fafc' stroke='#020617' stroke-width='4'/>
      <text x='260' y='112' text-anchor='middle' font-family='Arial' font-size='74' font-weight='900' fill='#020617'>SBM</text>
      <text x='260' y='154' text-anchor='middle' font-family='Arial' font-size='22' font-weight='700' fill='#334155'>Tunisie · Textile</text>
    </svg>
    """
    logo_data = "data:image/svg+xml;base64," + base64.b64encode(svg.encode("utf-8")).decode("ascii")
    print("WARNING: logo PNG introuvable, fallback SVG intégré.")

for file in ACTIVE_FILES:
    if not file.exists():
        print(f"SKIP fichier introuvable: {file}")
        continue

    text = file.read_text(encoding="utf-8")
    original = text

    backup = file.with_suffix(file.suffix + f".backup_force_report_visibility_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
    backup.write_text(text, encoding="utf-8")

    # Supprimer texte indésirable
    text = re.sub(r"Quality Ergonomics reports", "", text, flags=re.I)

    # Remplacer les chemins logo dans JSX / HTML strings
    text = text.replace('src="/brand/sbm-logo.png"', f'src="{logo_data}"')
    text = text.replace("src='/brand/sbm-logo.png'", f"src='{logo_data}'")
    text = text.replace('const LOGO = "/brand/sbm-logo.png";', f'const LOGO = "{logo_data}";')
    text = text.replace("const LOGO = '/brand/sbm-logo.png';", f"const LOGO = '{logo_data}';")

    # Corriger les anciens rapports qui gardent un title/heading trop générique
    text = text.replace(
        "<title>SBM · Quality Ergonomics Intelligence</title>",
        "<title>SBM · Rapport Qualité Ergonomie TMS</title>"
    )
    text = text.replace(
        "<title>SBM Quality Ergonomics Intelligence</title>",
        "<title>SBM · Rapport Qualité Ergonomie TMS</title>"
    )

    # Remplacer le h1 PDF/HTML par un titre plus professionnel
    text = text.replace(
        "<h1>Quality Ergonomics Intelligence</h1>",
        "<h1>Rapport Qualité · Ergonomie · TMS</h1>"
    )
    text = text.replace(
        "<h1>SBM · Quality Ergonomics Intelligence</h1>",
        "<h1>SBM · Rapport Qualité · Ergonomie · TMS</h1>"
    )

    # Corriger classes incohérentes kpis/kpi si l'ancien rapport les utilise
    text = text.replace('class="kpis"', 'class="cover-grid"')
    text = text.replace('class="kpi"', 'class="cover-kpi"')

    # Ajouter CSS pour anciens checks si absent
    if ".checks" in text and ".check {" not in text:
        css_patch = """
.checks {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 9px;
}
.check {
  border: 1px solid #94a3b8;
  border-left: 5px solid #2563eb;
  background: #ffffff;
  color: #020617;
  border-radius: 14px;
  padding: 10px;
  font-size: 10.5px;
  font-weight: 850;
  font-family: "Segoe UI", Arial, sans-serif;
  box-shadow: 0 8px 18px rgba(15,23,42,.08);
}
"""
        text = text.replace("</style>", css_patch + "\n</style>")

    # Marqueur visible pour vérifier que le nouveau code est bien utilisé
    marker = "RAPPORT_PATCH_VISIBLE_20260430"
    if marker not in text:
        text = text.replace(
            "Rapport généré automatiquement",
            f"Rapport généré automatiquement · {marker}"
        )
        text = text.replace(
            "ErgoAI_TMS · SBM Tunisie",
            f"ErgoAI_TMS · SBM Tunisie · {marker}"
        )

    if text != original:
        file.write_text(text, encoding="utf-8")
        print(f"PATCHED: {file}")
        print(f"BACKUP : {backup}")
    else:
        print(f"NO CHANGE: {file}")

print("")
print("DONE. Maintenant relance Next et régénère un NOUVEAU rapport.")
