from pathlib import Path
import re

# ------------------------------------------------------------
# 1) Small visible leftovers
# ------------------------------------------------------------
small_targets = [
    Path("app/ergo-components-primary.jsx"),
    Path("app/ergo-data.js"),
    Path("src/modules/future/FutureEvidenceModule.jsx"),
]

small_replacements = {
    # ergo-components-primary.jsx
    "liée Ã la vigilance": "liée à la vigilance",
    "sert Ã objectiver": "sert à objectiver",
    "Ã˜§Ã™â€žÃ˜¹Ã˜±Ã˜¨Ã™Å Ã˜©": "العربية",
    "Ã˜ªÃ™Ë†Ã™â€ Ã˜³Ã™Å ": "تونسي",
    "Ã˜§Ã™â€žÃ˜¹Ã˜±Ã˜¨Ã™Å\xa0Ã˜©": "العربية",
    "Ã˜ªÃ™Ë†Ã™â€\xa0Ã˜³Ã™Å\xa0": "تونسي",

    # ergo-data.js
    "ضعيففØ© برشة": "ضعيفة برشة",
    "ضعيففØ© شوية": "ضعيفة شوية",
    "Ù…Ø±ØªÙØ¹Ø© برشة برشة": "مرتفعة برشة برشة",
    "ضعيفف برشة": "ضعيف برشة",
    "Ù…Ø±ØªÙØ¹ برشة": "مرتفع برشة",

    # FutureEvidenceModule.jsx
    "Rotation courte coupe Ã¢â€â€ contrÃƒÂ´le": "Rotation courte coupe → contrôle",
    "Cadence pressure Ã¢â€\u00a0â€™ gesture acceleration Ã¢â€\u00a0â€™ wrist/shoulder overload": "Cadence pressure → gesture acceleration → wrist/shoulder overload",
    "Fabric variability Ã¢â€\u00a0â€™ micro-adjustments Ã¢â€\u00a0â€™ real time overrun": "Fabric variability → micro-adjustments → real time overrun",
    "Fatigue drift Ã¢â€\u00a0â€™ precision loss Ã¢â€\u00a0â€™ quality rework": "Fatigue drift → precision loss → quality rework",
    "Ã¢â€\u00a0â€™": "→",
    "Ã¢â€ â€™": "→",
}

for target in small_targets:
    if not target.exists():
        continue
    text = target.read_text(encoding="utf-8", errors="replace")
    target.with_name(target.name + ".backup-final-targeted-clean").write_text(text, encoding="utf-8")
    for bad, good in sorted(small_replacements.items(), key=lambda x: len(x[0]), reverse=True):
        text = text.replace(bad, good)
    target.write_text(text, encoding="utf-8", newline="\n")
    print("fixed small:", target)

# ------------------------------------------------------------
# 2) Strong repair for reportHtmlBuilder.js
# ------------------------------------------------------------
report = Path("src/utils/reportHtmlBuilder.js")

if report.exists():
    text = report.read_text(encoding="utf-8", errors="replace")
    report.with_name(report.name + ".backup-final-report-targeted-clean").write_text(text, encoding="utf-8")

    # Replace the three corrupted insight template strings around managerial/expert/operational synthesis.
    text = re.sub(
        r'\$\{ensureSentence\(section\?\.managerial_synthesis\)\} \$\{observed \? `Les .*? concernent \$\{observed\}\.` : ""\}',
        '${ensureSentence(section?.managerial_synthesis)} ${observed ? `Les éléments les plus directement observés concernent ${observed}.` : ""}',
        text,
        flags=re.S,
    )

    text = re.sub(
        r'\$\{ensureSentence\(section\?\.expert_reading\)\} \$\{calculated \? `Les indicateurs .*? portent sur \$\{calculated\}\.` : ""\}',
        '${ensureSentence(section?.expert_reading)} ${calculated ? `Les indicateurs calculés les plus saillants portent sur ${calculated}.` : ""}',
        text,
        flags=re.S,
    )

    text = re.sub(
        r'\$\{ensureSentence\(section\?\.operational_reading\)\} \$\{interpreted \? `Sur le plan .*? \$\{interpreted\.toLowerCase\(\)\}\.` : ""\} \$\{methodological\}',
        '${ensureSentence(section?.operational_reading)} ${interpreted ? `Sur le plan interprétatif, ${interpreted.toLowerCase()}.` : ""} ${methodological}',
        text,
        flags=re.S,
    )

    # Replace corrupted methodological sentence block.
    text = re.sub(
        r"`Cette section s'appuie .*?implications .*?op.*?rationnelles\.`",
        "`Cette section s'appuie également sur des éléments documentaires relatifs à ${joinHumanList(detailKeys, { fallback: \"des éléments à préciser\" })}, afin de soutenir une lecture cohérente entre les observations, les scores et les implications opérationnelles.`",
        text,
        flags=re.S,
    )

    # Replace corrupted fallback biomechanical sentence.
    text = re.sub(
        r'"L\'analyse biom.*?conclusion op.*?rationnelle\.",',
        '"L’analyse biomécanique n’a pas mis en évidence de hiérarchie segmentaire suffisamment robuste pour construire une interprétation détaillée. Une observation terrain complémentaire est recommandée avant toute conclusion opérationnelle.",',
        text,
        flags=re.S,
    )

    # Replace intro const block up to its semicolon.
    text = re.sub(
        r'const intro = `L\'analyse biom.*?séquence .*?étudi.*?`;',
        'const intro = `L’analyse biomécanique met en évidence une sollicitation prioritaire au niveau de ${joinHumanList(segments, { fallback: "segments à préciser" })}. Le risque global ${summary?.risk_band ? `est qualifié de ${summary.risk_band}` : "demeure significatif"} et semble porté par la combinaison d’une fréquence gestuelle soutenue, d’une posture contrainte et d’une récupération insuffisamment visible sur la séquence étudiée.`;',
        text,
        flags=re.S,
    )

    # Replace corrupted segment/risk fallback lines.
    text = re.sub(
        r'const segment = item\?\.label_fr \|\| item\?\.segment \|\| ".*?";',
        'const segment = item?.label_fr || item?.segment || "segment non précisé";',
        text,
        flags=re.S,
    )

    text = re.sub(
        r'const riskSeverity = item\?\.estimated_risk\?\.severity \|\| item\?\.severity \|\| ".*?";',
        'const riskSeverity = item?.estimated_risk?.severity || item?.severity || "à préciser";',
        text,
        flags=re.S,
    )

    text = re.sub(
        r'fallback:\s*"des contraintes encore .*?"',
        'fallback: "des contraintes encore à documenter"',
        text,
        flags=re.S,
    )

    text = re.sub(
        r'fallback:\s*"des ajustements techniques et organisationnels .*?"',
        'fallback: "des ajustements techniques et organisationnels à préciser"',
        text,
        flags=re.S,
    )

    # Replace remaining highly corrupted conclusion/summary paragraphs by clean equivalent.
    text = re.sub(
        r'const closing = `La convergence entre les segments dominants.*?op.*?rateur\.`;',
        'const closing = `La convergence entre les segments dominants, la heatmap et les scores de méthode renforce la crédibilité ergonomique de cette hiérarchisation. Elle ne vaut toutefois qu’au titre d’un dépistage probable et doit être confrontée aux contraintes réelles de production, à la variabilité produit et à l’entretien opérateur.`;',
        text,
        flags=re.S,
    )

    # Clean paragraph array strings around line 301-310.
    text = re.sub(
        r'`L\'analyse du poste met en .*?récup.*?limit.*?`,',
        '`L’analyse du poste met en évidence un niveau de risque global ${summary?.risk_band ? `qualifié de ${summary.risk_band}` : "à préciser"}, principalement porté par ${joinHumanList(segments, { fallback: "les segments à préciser" })}. Les résultats convergent vers une exposition combinant répétitivité, maintien postural et exigences de précision, dans un contexte où la récupération inter-cycle paraît limitée.`,',
        text,
        flags=re.S,
    )

    text = re.sub(
        r'`La comparaison entre le travail prescrit et le travail .*?standard formel\.`',
        '`La comparaison entre le travail prescrit et le travail réellement observé suggère des écarts significatifs de cadence, de posture et d’enveloppe de portée. Ces écarts peuvent traduire une adaptation opératoire à des contraintes de flux, à des variations de produit ou à une implantation insuffisamment alignée avec le standard formel.`',
        text,
        flags=re.S,
    )

    text = re.sub(
        r'`D\'un point de vue manag.*?soutenabilit.*?poste\.`',
        '`D’un point de vue managérial et HSE, la priorité consiste à sécuriser les segments les plus exposés, à réviser les standards lorsque le réel s’en écarte durablement et à structurer des actions de prévention à court, moyen et long terme. Les bénéfices attendus concernent à la fois la réduction du risque estimé, la stabilité de la performance et la soutenabilité du poste.`',
        text,
        flags=re.S,
    )

    text = re.sub(
        r'`Le pr.*?m.*?me lecture professionnelle\.`',
        '`Le présent rapport s’inscrit dans une logique de prévention ergonomique et non de diagnostic médical. Il vise à relier les constats vidéo, les indicateurs biomécaniques, les écarts au prescrit et les implications organisationnelles dans une même lecture professionnelle.`',
        text,
        flags=re.S,
    )

    text = re.sub(
        r'`Le poste .*?marges de manoeuvre disponibles\.`',
        '`Le poste étudié concerne ${sections?.operator_station_task?.operator || "un opérateur non renseigné"} sur ${sections?.operator_station_task?.station || "un poste à préciser"}, pour une tâche décrite comme ${String(sections?.operator_station_task?.task_name || "non précisée").toLowerCase()}. Cette caractérisation est essentielle pour interpréter les contraintes observées à l’aune du contexte de production réel et des marges de manœuvre disponibles.`',
        text,
        flags=re.S,
    )

    text = re.sub(
        r'`Le travail prescrit constitue ici le r.*?temps de cycle th.*?\$\{formatNumber\(',
        '`Le travail prescrit constitue ici le référentiel de comparaison. Il décrit une tâche de ${String(sections?.prescribed_work?.task_name || "travail non précisé").toLowerCase()}, avec un temps de cycle théorique de ${formatNumber(',
        text,
        flags=re.S,
    )

    # Last global residues.
    residues = {
        "Ã la": "à la",
        "Ã  la": "à la",
        "Ã©": "é",
        "Ã¨": "è",
        "Ãª": "ê",
        "Ã§": "ç",
        "Ã´": "ô",
        "Ã¹": "ù",
        "Ã®": "î",
        "Ã¢": "â",
        "Â": "",
    }
    for bad, good in residues.items():
        text = text.replace(bad, good)

    report.write_text(text, encoding="utf-8", newline="\n")
    print("fixed report:", report)

print("DONE final targeted cleanup")
