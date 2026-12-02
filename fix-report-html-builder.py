from pathlib import Path
import re

file = Path("src/utils/reportHtmlBuilder.js")

if not file.exists():
    print("SKIP: src/utils/reportHtmlBuilder.js not found")
    raise SystemExit(0)

text = file.read_text(encoding="utf-8", errors="replace")
file.with_name(file.name + ".backup-before-report-text-clean").write_text(text, encoding="utf-8")

# ---------------------------------------------------------------------
# 1) Clean extremely repeated mojibake fragments.
# ---------------------------------------------------------------------
replacements = [
    ("ÃƒÆ’Ã†â€™", ""),
    ("Ãƒâ€šÃ‚Â", ""),
    ("ÃƒÆ’Ã‚Â", ""),
    ("ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢", "’"),
    ("ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬", "€"),
    ("ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡", ""),
    ("ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â", ""),
    ("ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¾", ""),
    ("ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡", ""),
    ("ÃƒÂ¢Ã¢â€šÂ¬Ã‚", ""),
    ("ÃƒÂ¢Ã¢â€šÂ¬Ã…", ""),
    ("ÃƒÂ¢Ã¢â€šÂ¬", ""),
    ("ÃƒÂ¢", ""),
    ("Ã¢â‚¬â„¢", "’"),
    ("Ã¢â‚¬Å¡", ""),
    ("Ã¢â‚¬Â¦", "…"),
    ("Ã¢â‚¬Å“", "“"),
    ("Ã¢â‚¬Â", "”"),
    ("Ã¢â‚¬â€œ", "–"),
    ("Ã¢â‚¬â€", "—"),
    ("ÃƒÂ©", "é"),
    ("ÃƒÂ¨", "è"),
    ("ÃƒÂª", "ê"),
    ("ÃƒÂ ", "à"),
    ("ÃƒÂ§", "ç"),
    ("ÃƒÂ´", "ô"),
    ("ÃƒÂ¹", "ù"),
    ("ÃƒÂ»", "û"),
    ("ÃƒÂ‰", "É"),
    ("ÃƒÂ", ""),
    ("Ã‚Â", ""),
    ("Ã‚", ""),
    ("Â", ""),
]

for bad, good in sorted(replacements, key=lambda x: len(x[0]), reverse=True):
    text = text.replace(bad, good)

# ---------------------------------------------------------------------
# 2) Replace known corrupted HTML labels/text with clean French.
# ---------------------------------------------------------------------
patterns = [
    (
        r'<div class="cover-meta-label">Confidentialit.*?</div>',
        '<div class="cover-meta-label">Confidentialité</div>',
    ),
    (
        r'Rapport d.*?pilotage HSE\.',
        "Rapport d’aide à la prévention ergonomique. Les constats, calculs et interprétations qui suivent ne constituent pas un diagnostic médical définitif. Ils visent à soutenir une décision de prévention, de redesign du poste et de pilotage HSE.",
    ),
    (
        r'<div class="section-eyebrow">Sommaire et rep.*?</div>',
        '<div class="section-eyebrow">Sommaire et repères documentaires</div>',
    ),
    (
        r'<h2>Table des mati.*?</h2>',
        '<h2>Table des matières</h2>',
    ),
    (
        r'Ce rapport suit une logique APA-compatible.*?interprétation médicale.',
        "Ce rapport suit une logique APA-compatible et applique une politique stricte : aucune fiche synthèse, aucun fallback report, aucune interprétation médicale.",
    ),
]

for pattern, replacement in patterns:
    text = re.sub(pattern, replacement, text, flags=re.S)

# ---------------------------------------------------------------------
# 3) Final plain replacements for common remaining report words.
# ---------------------------------------------------------------------
final_replacements = {
    "ConfidentialitÃ©": "Confidentialité",
    "prÃ©vention": "prévention",
    "interprÃ©tations": "interprétations",
    "mÃ©dical": "médical",
    "dÃ©finitif": "définitif",
    "dÃ©cision": "décision",
    "repÃ¨res": "repères",
    "matiÃ¨res": "matières",
    "synthÃ¨se": "synthèse",
    "d’aide": "d’aide",
    "Ã©": "é",
    "Ã¨": "è",
    "Ãª": "ê",
    "Ã ": "à",
    "Ã§": "ç",
    "Ã´": "ô",
    "Ã¹": "ù",
    "Ã‰": "É",
    "â€™": "’",
    "â€œ": "“",
    "â€": "”",
    "â€“": "–",
    "â€”": "—",
    "â€¢": "•",
}

for bad, good in final_replacements.items():
    text = text.replace(bad, good)

file.write_text(text, encoding="utf-8", newline="\n")
print("DONE: reportHtmlBuilder.js targeted text cleanup completed.")
