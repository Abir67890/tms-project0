from pathlib import Path

replacements = {
    # app/ergo-components-primary.jsx
    "liée Ã la vigilance": "liée à la vigilance",
    "sert Ã objectiver": "sert à objectiver",
    "Ã˜§Ã™â€žÃ˜¹Ã˜±Ã˜¨Ã™Å Ã˜©": "العربية",
    "Ã˜ªÃ™Ë†Ã™â€ Ã˜³Ã™Å ": "تونسي",

    # app/ergo-data.js small leftovers
    "Ø¶Ø¹ÙŠÙØ© برشة": "ضعيفة برشة",
    "Ø¶Ø¹ÙŠÙØ© شوية": "ضعيفة شوية",
    "Ø¶Ø¹ÙŠÙØ©": "ضعيفة",
    "Ø¶Ø¹ÙŠÙ برشة": "ضعيف برشة",
    "Ø¶Ø¹ÙŠÙ": "ضعيف",
    "Ù…Ø±ØªÙØ¹Ø© برشة برشة": "مرتفعة برشة برشة",
    "Ù…Ø±ØªÙØ¹Ø© برشة": "مرتفعة برشة",
    "Ù…Ø±ØªÙØ¹ برشة": "مرتفع برشة",
    "Ù…Ø±ØªÙØ¹": "مرتفع",
    "Ù…Ø±ØªÙØ¹Ø©": "مرتفعة",
    "ضعي": "ضعيف",
    "رتفع": "مرتفع",
    "خفف": "خفيف",
    "Cervicales Ã\xa0 surveiller": "Cervicales à surveiller",
    "Cervicales Ã  surveiller": "Cervicales à surveiller",
    "OpÃ©ratrice active": "Opératrice active",

    # src/modules/future/FutureEvidenceModule.jsx
    "poignet/ÃƒÂ©paule": "poignet/épaule",
    "coupe Ã¢â€â€ contrÃƒÂ´le": "coupe → contrôle",
    "relÃ¢chement Ã©paules": "relâchement épaules",
    "Ã¢â€ â€™": "→",
    "Prescrit/rÃƒÂ©el": "Prescrit/réel",
    "MÃƒÂ©thodologie dÃ¢â‚¬â„¢observation ergonomique": "Méthodologie d’observation ergonomique",
    "Analyse TMS et RPS intÃƒÂ©grÃƒÂ©e": "Analyse TMS et RPS intégrée",
    "RÃƒÂ©sultats prescrit/rÃƒÂ©el et recommandations": "Résultats prescrit/réel et recommandations",
    "prescrit/rÃƒÂ©el": "prescrit/réel",
}

targets = [
    Path("app/ergo-components-primary.jsx"),
    Path("app/ergo-data.js"),
    Path("src/modules/future/FutureEvidenceModule.jsx"),
]

for target in targets:
    if not target.exists():
        continue

    text = target.read_text(encoding="utf-8", errors="replace")
    target.with_name(target.name + ".backup-last-visible-clean").write_text(text, encoding="utf-8")

    for bad, good in sorted(replacements.items(), key=lambda x: len(x[0]), reverse=True):
        text = text.replace(bad, good)

    target.write_text(text, encoding="utf-8", newline="\n")
    print("fixed:", target)

print("DONE small visible cleanup")
