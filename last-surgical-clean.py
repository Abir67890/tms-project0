from pathlib import Path
import re

# ------------------------------------------------------------
# 1) Small exact fixes from the latest scan
# ------------------------------------------------------------
small_files = [
    Path("app/ergo-components-primary.jsx"),
    Path("app/ergo-data.js"),
    Path("src/modules/future/FutureEvidenceModule.jsx"),
]

small_replacements = {
    "liée Ã la vigilance": "liée à la vigilance",
    "sert Ã objectiver": "sert à objectiver",

    "ضعيففØ© برشة": "ضعيفة برشة",
    "ضعيففØ© شوية": "ضعيفة شوية",
    "ضعيفف برشة": "ضعيف برشة",
    "Ù…Ø±ØªÙØ¹Ø© برشة برشة": "مرتفعة برشة برشة",
    "Ù…Ø±ØªÙØ¹ برشة": "مرتفع برشة",

    "Rotation courte coupe Ã¢â€â€ contrÃƒÂ´le": "Rotation courte coupe → contrôle",
}

for f in small_files:
    if not f.exists():
        continue
    text = f.read_text(encoding="utf-8", errors="replace")
    f.with_name(f.name + ".backup-last-surgical-small").write_text(text, encoding="utf-8")
    for bad, good in small_replacements.items():
        text = text.replace(bad, good)
    f.write_text(text, encoding="utf-8", newline="\n")
    print("fixed small:", f)

# ------------------------------------------------------------
# 2) Surgical repair for src/utils/reportHtmlBuilder.js
# ------------------------------------------------------------
f = Path("src/utils/reportHtmlBuilder.js")

if f.exists():
    text = f.read_text(encoding="utf-8", errors="replace")
    f.with_name(f.name + ".backup-last-surgical-report").write_text(text, encoding="utf-8")

    # Repair biomechanical intro block.
    text = re.sub(
        r"const intro = `L'analyse biom.*?séquence .*?étudi.*?`;",
        'const intro = `L’analyse biomécanique met en évidence une sollicitation prioritaire au niveau de ${joinHumanList(segments, { fallback: "segments à préciser" })}. Le risque global ${summary?.risk_band ? `est qualifié de ${summary.risk_band}` : "demeure significatif"} et semble porté par la combinaison d’une fréquence gestuelle soutenue, d’une posture contrainte et d’une récupération insuffisamment visible sur la séquence étudiée.`;',
        text,
        flags=re.S,
    )

    # Repair detailed biomechanical profile paragraph.
    text = re.sub(
        r"\)\}/100, avec une fr.*?du poste\.`;",
        ')}/100, avec une fréquence estimée à ${formatNumber(item?.repetition_frequency_per_min)} mouvements par minute, une exposition de ${formatNumber(item?.duration_seconds)} secondes et une contribution de force évaluée à ${formatNumber(item?.force_contribution)}. Ce profil d’exposition paraît compatible avec ${String(riskSeverity).toLowerCase()}, notamment sous l’effet de ${hypotheses}. À court terme, ${actions.toLowerCase()} pourraient réduire la charge biomécanique et améliorer la soutenabilité du poste.`;',
        text,
        flags=re.S,
    )

    # Repair summary paragraph #1.
    text = re.sub(
        r"`L'analyse du poste met en .*?récup.*?limit.*?`,",
        '`L’analyse du poste met en évidence un niveau de risque global ${summary?.risk_band ? `qualifié de ${summary.risk_band}` : "à préciser"}, principalement porté par ${joinHumanList(segments, { fallback: "les segments à préciser" })}. Les résultats convergent vers une exposition combinant répétitivité, maintien postural et exigences de précision, dans un contexte où la récupération inter-cycle paraît limitée.`,',
        text,
        flags=re.S,
    )

    # Repair prescrit/reel paragraph after line 318.
    text = re.sub(
        r"`Au-del.*?contraintes r.*?elles du poste\.`",
        "`Au-delà de la cadence, le standard encode implicitement une posture attendue, une enveloppe de portée, un schéma d'effort et un niveau de qualité. La valeur ergonomique du prescrit tient donc moins à son existence formelle qu’à sa capacité à représenter fidèlement les contraintes réelles du poste.`",
        text,
        flags=re.S,
    )

    text = re.sub(
        r"`Le travail r.*?fatigue estim.*?/100\.`",
        '`Le travail réel observé sur la vidéo révèle une activité plus dynamique et plus contrainte que ne le suggère le standard seul. Le risque observé ${summary?.risk_band ? `s’inscrit dans une bande ${summary.risk_band}` : "reste à confirmer"}, avec une fréquence d’environ ${formatNumber(summary?.movement_frequency_per_min)} mouvements par minute et une fatigue estimée à ${formatNumber(summary?.fatigue_index)}/100.`,',
        text,
        flags=re.S,
    )

    text = re.sub(
        r"`La s.*?implantation\.`",
        "`La séquence observée semble marquée par des ajustements gestuels, une stabilité posturale inégale et des micro-pauses difficilement perceptibles. Ces éléments orientent l'analyse vers une logique de régulation opératoire, dans laquelle l'opérateur adapte son geste pour absorber les contraintes de rythme, de précision et d'implantation.`",
        text,
        flags=re.S,
    )

    text = re.sub(
        r"`La comparaison entre le temps de cycle th.*?terrain\.`",
        "`${`La comparaison entre le temps de cycle théorique (${formatNumber(gap?.prescribed?.cycle_time_sec)} secondes) et le temps observé (${formatNumber(gap?.observed?.cycle_time_sec)} secondes) fait apparaître un delta de ${formatNumber(gap?.delta?.cycle_time_sec)} secondes. Cet écart suggère soit une simplification réelle de la séquence, soit un standard qui ne traduit plus fidèlement la cadence effectivement absorbée sur le terrain.`}`",
        text,
        flags=re.S,
    )

    text = re.sub(
        r"`Les diff.*?marge de pr.*?cision\.`",
        "`Les différences de posture, de portée et de pattern d'effort renforcent cette lecture. Lorsque le prescrit et le réel divergent durablement, l'opérateur tend à compenser par le tronc, les épaules ou les poignets, ce qui majore la charge biomécanique et réduit la marge de précision.`",
        text,
        flags=re.S,
    )

    text = re.sub(
        r"`Sur le plan organisationnel, un tel .*?productive\.`",
        "`Sur le plan organisationnel, un tel écart appelle une révision conjointe du standard opératoire, de l'implantation poste et des règles de cadence. L'objectif n'est pas seulement de corriger un document, mais de réaligner le prescrit, la qualité attendue et la réalité productive.`",
        text,
        flags=re.S,
    )

    text = re.sub(
        r"`Les scores multi-m.*?exposition\.`",
        "`${`Les scores multi-méthodes renforcent la lecture ergonomique lorsqu'ils convergent. Dans le cas présent, les valeurs RULA (${formatNumber(summary?.rula_score)}), REBA (${formatNumber(summary?.reba_score)}), OCRA (${formatNumber(summary?.ocra_score)}) et NIOSH (${formatNumber(summary?.niosh_score)}) décrivent des angles complémentaires de la même exposition.`}`",
        text,
        flags=re.S,
    )

    text = re.sub(
        r"`Leur int.*?contexte\.`",
        "`Leur intérêt n'est pas de produire un verdict isolé, mais de documenter la cohérence entre posture, répétitivité, effort, manutention éventuelle et dérive de fatigue. Le score global et l'indice de confiance doivent donc être lus comme des organisateurs de décision, non comme des certitudes indépendantes du contexte.`",
        text,
        flags=re.S,
    )

    text = re.sub(
        r"`Le d.*?ration limit.*?\.`",
        "`Le dépistage TMS probable par segment vise à identifier des zones prioritaires de prévention et non à poser un diagnostic médical. Les segments dominants présentent un profil compatible avec une surcharge biomécanique probable, sous l'effet combiné de la fréquence gestuelle, de la déviation posturale et de la récupération limitée.`",
        text,
        flags=re.S,
    )

    text = re.sub(
        r"`Les compensations observ.*?l'accessibilit.*?",
        "`Les compensations observées ne constituent pas de simples écarts techniques. Elles traduisent souvent une stratégie d'adaptation à l'environnement réel de production, à la cadence effective ou à l'accessibilité",
        text,
        flags=re.S,
    )

    # Final safe literal fixes for remaining broken atoms.
    literal_fixes = {
        "Ãƒâ€’”’¢€ââ‚¬Å¾¢": "",
        "Ãƒâ€’¢€¢¢¬¢¢": "",
        "Ãƒâ€’”’¢¢¬": "",
        "Ãƒâ€’¢¢€": "",
        "Ãƒâ€’¢¢€¬¦": "",
        "Ãƒâ€’¢€": "",
        "Ãƒâ€’”’": "",
        "Ãƒ": "",
        "ââ‚¬Å¾¢": "",
        "¢€": "",
        "¢¬": "",
        "Ã©": "é",
        "Ã¨": "è",
        "Ãª": "ê",
        "Ã ": "à ",
        "Â": "",
    }

    for bad, good in literal_fixes.items():
        text = text.replace(bad, good)

    f.write_text(text, encoding="utf-8", newline="\n")
    print("fixed report:", f)

print("DONE last surgical cleanup")
