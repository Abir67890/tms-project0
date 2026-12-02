from pathlib import Path
import re

file = Path("src/utils/reportHtmlBuilder.js")

if not file.exists():
    print("SKIP: reportHtmlBuilder.js not found")
    raise SystemExit(0)

text = file.read_text(encoding="utf-8", errors="replace")
file.with_name(file.name + ".backup-report-builder-final-visible-clean").write_text(text, encoding="utf-8")

# 1) Replace heavily corrupted fallback in joinHumanList signature.
text = re.sub(
    r'function joinHumanList\(items,\s*\{\s*limit\s*=\s*3,\s*fallback\s*=\s*"[^"]*"\s*\}\s*=\s*\{\}\)',
    'function joinHumanList(items, { limit = 3, fallback = "à préciser" } = {})',
    text,
    flags=re.S,
)

# 2) Replace known corrupted French fragments wherever possible.
simple = {
    "ÃƒÂ©": "é",
    "ÃƒÂ¨": "è",
    "ÃƒÂª": "ê",
    "ÃƒÂ ": "à",
    "ÃƒÂ§": "ç",
    "ÃƒÂ´": "ô",
    "ÃƒÂ¹": "ù",
    "ÃƒÂ®": "î",
    "ÃƒÂ»": "û",
    "Ãƒâ€šÃ‚Â": "",
    "Ã‚Â": "",
    "Ã¢â‚¬â„¢": "’",
    "Ã¢â‚¬Å“": "“",
    "Ã¢â‚¬Â": "”",
    "Ã¢â‚¬â€œ": "–",
    "Ã¢â‚¬â€": "—",
    "biomécanique": "biomécanique",
}

for bad, good in simple.items():
    text = text.replace(bad, good)

# 3) Replace entire corrupted helper function bodies/paragraphs by robust clean equivalents.
# These regexes are intentionally broad around corrupted report sentences but preserve variables.
text = re.sub(
    r'`L\'analyse biom.*?séquence.*?étudi.*?`;',
    "`L'analyse biomécanique met en évidence une sollicitation prioritaire au niveau de ${joinHumanList(segments, { fallback: \"segments à préciser\" })}. Le risque global ${summary?.risk_band ? `est qualifié de ${summary.risk_band}` : \"demeure significatif\"} et semble porté par la combinaison d'une fréquence gestuelle soutenue, d'une posture contrainte et d'une récupération insuffisamment visible sur la séquence étudiée.`;",
    text,
    flags=re.S,
)

text = re.sub(
    r'"L\'analyse biom.*?conclusion opérationnelle\.",',
    '"L’analyse biomécanique n’a pas mis en évidence de hiérarchie segmentaire suffisamment robuste pour construire une interprétation détaillée. Une observation terrain complémentaire est recommandée avant toute conclusion opérationnelle.",',
    text,
    flags=re.S,
)

# 4) Repair smaller recurring corrupted fallbacks.
fallbacks = {
    'segment non pr': 'segment non précisé',
    'à documenter': 'à documenter',
    'à préciser': 'à préciser',
}

# Direct fixes for specific variable lines.
text = re.sub(
    r'const segment = item\?\.label_fr \|\| item\?\.segment \|\| "[^"]*";',
    'const segment = item?.label_fr || item?.segment || "segment non précisé";',
    text,
    flags=re.S,
)

text = re.sub(
    r'const riskSeverity = item\?\.estimated_risk\?\.severity \|\| item\?\.severity \|\| "[^"]*";',
    'const riskSeverity = item?.estimated_risk?.severity || item?.severity || "à préciser";',
    text,
    flags=re.S,
)

text = re.sub(
    r'fallback:\s*"des contraintes encore [^"]*"',
    'fallback: "des contraintes encore à documenter"',
    text,
    flags=re.S,
)

text = re.sub(
    r'fallback:\s*"des ajustements techniques et organisationnels [^"]*"',
    'fallback: "des ajustements techniques et organisationnels à préciser"',
    text,
    flags=re.S,
)

# 5) Last rescue: remove obvious long mojibake atoms without removing code.
atoms = [
    "Ãƒâ€’ÃƒÆ’”’¢€Ã¢â‚¬Å¾¢",
    "Ãƒâ€’¢€¢¢¬¢¢",
    "Ãƒâ€’ÃƒÆ’”’¢¢¬",
    "ÃƒÆ’Ãƒâ€’ÃƒÆ’¢¢¢€",
    "Ãƒâ€¦¡",
    "ÃƒÆ’¬¢¢€",
    "Ãƒâ€¦¾",
    "ÃƒÆ’¢",
    "ÃƒÆ’¡",
    "ÃƒÆ’…¡",
    "Ãƒâ€’¢€",
    "ÃƒÆ’",
    "Ãƒâ€’",
]
for atom in atoms:
    text = text.replace(atom, "")

# 6) Clean common broken residues after atom removal.
residue = {
    "pr©ciser": "préciser",
    "©": "é",
    "Ã ": "à ",
    "Ã©": "é",
    "Ã¨": "è",
    "Ãª": "ê",
    "Ã§": "ç",
    "Ã´": "ô",
    "Ã¹": "ù",
    "Ã®": "î",
    "Ãªtre": "être",
    "op©rationnelle": "opérationnelle",
    "op©rateur": "opérateur",
    "variabilit©": "variabilité",
    "hi©rarchie": "hiérarchie",
    "cr©dibilit©": "crédibilité",
    "m©thode": "méthode",
    "d©pistage": "dépistage",
}
for bad, good in residue.items():
    text = text.replace(bad, good)

file.write_text(text, encoding="utf-8", newline="\n")
print("DONE reportHtmlBuilder final visible cleanup")
