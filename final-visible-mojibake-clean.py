from pathlib import Path
import re

# ============================================================
# 1) Fix small remaining files
# ============================================================

small_fixes = {
    Path("app/ergo-components-primary.jsx"): {
        "liée Ã la vigilance": "liée à la vigilance",
        "sert Ã objectiver": "sert à objectiver",
    },
    Path("app/ergo-data.js"): {
        "ضعيففØ© برشة": "ضعيفة برشة",
        "ضعيففØ© شوية": "ضعيفة شوية",
        "ضعيفف برشة": "ضعيف برشة",
        "Ù…Ø±ØªÙØ¹Ø© برشة برشة": "مرتفعة برشة برشة",
        "Ù…Ø±ØªÙØ¹ برشة": "مرتفع برشة",
    },
    Path("src/modules/future/FutureEvidenceModule.jsx"): {
        "Rotation courte coupe Ã¢â€â€ contrÃƒÂ´le": "Rotation courte coupe → contrôle",
    },
}

for file, fixes in small_fixes.items():
    if not file.exists():
        continue

    text = file.read_text(encoding="utf-8", errors="replace")
    file.with_name(file.name + ".backup-final-clean-visible").write_text(text, encoding="utf-8")

    for bad, good in fixes.items():
        text = text.replace(bad, good)

    file.write_text(text, encoding="utf-8", newline="\n")
    print("fixed:", file)

# ============================================================
# 2) Strong cleanup for src/utils/reportHtmlBuilder.js
# ============================================================

file = Path("src/utils/reportHtmlBuilder.js")

if file.exists():
    text = file.read_text(encoding="utf-8", errors="replace")
    file.with_name(file.name + ".backup-final-report-clean-visible").write_text(text, encoding="utf-8")

    # Remove the repeated mojibake atoms that are inserted between French letters.
    atoms = [
        "â€’”’â€’¢¢¢â€’”’¢â€’¢â€’”’â€’¦â€’”’¢â€’",
        "â€’”’â€’¢¢¢â€’”’¢â€’",
        "â€’”’â€’¢¢¢â€’”’¢",
        "â€’”’â€’¢¢¢",
        "â€’”’¢",
        "â€’”’",
        "â€’¢",
        "â€’¦",
        "â€ ’” ’ â€ ’ ¢¢¢â€ ’” ’¢ â€ ’¢â€ ’” ’ â€ ’¦â€ ’” ’¢â€ ’",
        "â€ ’” ’ â€ ’ ¢¢¢â€ ’” ’¢ ",
        "â€ ’",
    ]

    for atom in atoms:
        text = text.replace(atom, "")

    # Fix words after atom removal.
    word_fixes = {
        "biomécanique": "biomécanique",
        "qualifié": "qualifié",
        "porté": "porté",
        "fréquence": "fréquence",
        "récupération": "récupération",
        "séquence": "séquence",
        "étudiée": "étudiée",
        "évidence": "évidence",
        "préciser": "préciser",
        "résultats": "résultats",
        "répétitivité": "répétitivité",
        "précision": "précision",
        "où": "où",
        "paraît": "paraît",
        "limitée": "limitée",
        "accessibilité": "accessibilité",
        "intérêt": "intérêt",
        "suggère": "suggère",
        "dérive": "dérive",
        "cotée": "cotée",
        "début": "début",
        "dominée": "dominée",
        "élévation": "élévation",
        "épaules": "épaules",
        "réglée": "réglée",
        "nécessaire": "nécessaire",
        "intensité": "intensité",
        "soutenabilité": "soutenabilité",
        "perçue": "perçue",
        "stabilité": "stabilité",
        "déjà": "déjà",
        "marqué": "marqué",
        "accélérer": "accélérer",
        "stratégies": "stratégies",
        "réduire": "réduire",
        "qualité": "qualité",
        "régulation": "régulation",
        "annotées": "annotées",
        "schémas": "schémas",
        "pédagogique": "pédagogique",
        "écart": "écart",
        "compréhensible": "compréhensible",
        "lisibilité": "lisibilité",
        "réunion": "réunion",
        "prévention": "prévention",
        "hiérarchie": "hiérarchie",
        "sévérité": "sévérité",
        "priorités": "priorités",
        "découlent": "découlent",
        "associées": "associées",
        "hiérarchisées": "hiérarchisées",
        "criticité": "criticité",
        "opérationnels": "opérationnels",
        "faisabilité": "faisabilité",
        "éviter": "éviter",
        "génériques": "génériques",
        "reliées": "reliées",
        "mécanismes": "mécanismes",
        "identifiés": "identifiés",
        "À ce stade": "À ce stade",
        "être": "être",
        "graduées": "graduées",
        "immédiates": "immédiates",
        "stratégique": "stratégique",
        "proposé": "proposé",
        "privilégie": "privilégie",
        "portée": "portée",
        "opératoire": "opératoire",
        "bénéfices": "bénéfices",
        "santé": "santé",
        "réduction": "réduction",
        "néanmoins": "néanmoins",
        "dépendants": "dépendants",
        "cohérence": "cohérence",
        "capacité": "capacité",
        "réelle": "réelle",
        "amélioration": "amélioration",
        "idéalement": "idéalement",
        "après": "après",
        "économique": "économique",
        "coût": "coût",
        "hypothèses": "hypothèses",
        "probabilité": "probabilité",
        "aide à la décision": "aide à la décision",
        "implémentation": "implémentation",
        "été": "été",
        "conformité": "conformité",
        "système": "système",
        "vidéo-instrumenté": "vidéo-instrumenté",
        "méthodologiques": "méthodologiques",
        "données": "données",
        "consolidées": "consolidées",
        "opérateur": "opérateur",
        "complémentaires": "complémentaires",
        "scientifique": "scientifique",
        "synthèse": "synthèse",
        "interprétés": "interprétés",
        "démarche": "démarche",
        "structurée": "structurée",
        "documentée": "documentée",
        "décisions": "décisions",
        "être arbitrées": "être arbitrées",
        "références": "références",
        "mobilisés": "mobilisées",
        "édition": "édition",
        "traçabilité": "traçabilité",
        "académique": "académique",
        "Synthèse managériale": "Synthèse managériale",
        "Justification méthodologique": "Justification méthodologique",
        "Observé": "Observé",
        "Calculé": "Calculé",
        "Interprété": "Interprété",
        "Hypothétique": "Hypothétique",
        "Analyse complémentaire": "Analyse complémentaire",
        "Opérateur": "Opérateur",
        "Scénario": "Scénario",
        "Durée vidéo": "Durée vidéo",
        "Confidentialité": "Confidentialité",
    }

    # Direct common corrupted fragments still visible.
    literal_fixes = {
        "biomécanique": "biomécanique",
        "qualifié": "qualifié",
        "porté": "porté",
        "fréquence": "fréquence",
        "récupération": "récupération",
        "séquence": "séquence",
        "étudiée": "étudiée",
        "évidence": "évidence",
        "préciser": "préciser",
        "résultats": "résultats",
        "répétitivité": "répétitivité",
        "précision": "précision",
        "paraît": "paraît",
        "limitée": "limitée",
    }

    for bad, good in {**word_fixes, **literal_fixes}.items():
        text = text.replace(bad, good)

    # If any tiny residues remain, normalize common broken one-letter prefixes.
    text = text.replace("râé", "ré")
    text = text.replace("dâé", "dé")
    text = text.replace("sâé", "sé")
    text = text.replace("prâé", "pré")
    text = text.replace("mâé", "mé")
    text = text.replace("opâé", "opé")
    text = text.replace("âªtre", "être")
    text = text.replace("â€ªtre", "être")
    text = text.replace("â€¹", "ù")
    text = text.replace("â€®", "î")
    text = text.replace("â€¨", "è")
    text = text.replace("â€§", "ç")
    text = text.replace("â€»", "û")
    text = text.replace("â€¬", "À")
    text = text.replace("â€¬ court", "À court")
    text = text.replace("â€¬ plus", "À plus")
    text = text.replace("â€¬ ce", "À ce")

    file.write_text(text, encoding="utf-8", newline="\n")
    print("fixed:", file)

print("DONE final visible mojibake cleanup")
