from pathlib import Path

FILES = [
    Path("app/ergo-components-primary.jsx"),
    Path("app/DesktopAppClient.jsx"),
    Path("app/CockpitClient.jsx"),
    Path("app/page.jsx"),
    Path("app/page.tsx"),
]

def u(s: str) -> str:
    return s.encode("utf-8").decode("unicode_escape")

REPLACEMENTS = {
    # =========================
    # ARABIC mojibake fragments
    # =========================
    u("\\u00d9\\u0160\\u00d8\\u00b1\\u00d8\\u00ac\\u00d9\\u2030"): u("\\u064a\\u0631\\u062c\\u0649"),
    u("\\u00d8\\u00a7\\u00d8\\u00ae\\u00d8\\u00aa\\u00d9\\u0160\\u00d8\\u00a7\\u00d8\\u00b1"): u("\\u0627\\u062e\\u062a\\u064a\\u0627\\u0631"),
    u("\\u00d8\\u00b5\\u00d9\\u02c6\\u00d8\\u00b1\\u00d8\\u00a9"): u("\\u0635\\u0648\\u0631\\u0629"),
    u("\\u00d8\\u00ac\\u00d8\\u00a7\\u00d8\\u00b1 \\u00d8\\u00a7\\u00d9\\u201e\\u00d8\\u00a5\\u00d8\\u00b1\\u00d8\\u00b3\\u00d8\\u00a7\\u00d9\\u201e"): u("\\u062c\\u0627\\u0631 \\u0627\\u0644\\u0625\\u0631\\u0633\\u0627\\u0644"),
    u("\\u00d8\\u00a7\\u00d9\\u201e\\u00d8\\u00b9\\u00d8\\u00b1\\u00d8\\u00a8\\u00d9\\u0160\\u00d8\\u00a9"): u("\\u0627\\u0644\\u0639\\u0631\\u0628\\u064a\\u0629"),
    u("\\u00d8\\u00aa\\u00d9\\u02c6\\u00d9\\u2020\\u00d8\\u00b3\\u00d9\\u0160"): u("\\u062a\\u0648\\u0646\\u0633\\u064a"),
    u("\\u00d8\\u00b4\\u00d8\\u00b9\\u00d8\\u00a7\\u00d8\\u00b1 \\u00d8\\u00a7\\u00d9\\u201e\\u00d9\\u2026\\u00d8\\u00a4\\u00d8\\u00b3\\u00d8\\u00b3\\u00d8\\u00a9"): u("\\u0634\\u0639\\u0627\\u0631 \\u0627\\u0644\\u0645\\u0624\\u0633\\u0633\\u0629"),
    u("\\u00d8\\u00a7\\u00d8\\u00b3\\u00d9\\u2026 \\u00d9\\u02c6\\u00d8\\u00aa\\u00d9\\u02c6\\u00d9\\u201a\\u00d9\\u0160\\u00d8\\u00b9"): u("\\u0627\\u0633\\u0645 \\u0648\\u062a\\u0648\\u0642\\u064a\\u0639"),
    u("\\u00d8\\u00aa\\u00d9\\u2026 \\u00d8\\u00ad\\u00d9\\u0081\\u00d8\\u00b8"): u("\\u062a\\u0645 \\u062d\\u0641\\u0638"),
    u("\\u00d8\\u00a7\\u00d9\\u201e\\u00d8\\u00a7\\u00d8\\u00b3\\u00d8\\u00aa\\u00d8\\u00a8\\u00d9\\u0160\\u00d8\\u00a7\\u00d9\\u2020"): u("\\u0627\\u0644\\u0627\\u0633\\u062a\\u0628\\u064a\\u0627\\u0646"),
    u("\\u00d8\\u00a8\\u00d9\\u2020\\u00d8\\u00ac\\u00d8\\u00a7\\u00d8\\u00ad"): u("\\u0628\\u0646\\u062c\\u0627\\u062d"),
    u("\\u00d8\\u00aa\\u00d8\\u00b9\\u00d8\\u00b0\\u00d8\\u00b1"): u("\\u062a\\u0639\\u0630\\u0631"),
    u("\\u00d8\\u00ad\\u00d9\\u0081\\u00d8\\u00b8"): u("\\u062d\\u0641\\u0638"),
    u("\\u00d8\\u00a8\\u00d8\\u00af\\u00d9\\u201e\\u00d9\\u2039\\u00d8\\u00a7"): u("\\u0628\\u062f\\u0644\\u064b\\u0627"),
    u("\\u00d9\\u2026\\u00d9\\u2020 \\u00d8\\u00b0\\u00d9\\u201e\\u00d9\\u0192"): u("\\u0645\\u0646 \\u0630\\u0644\\u0643"),
    u("\\u00d8\\u00a5\\u00d8\\u00b9\\u00d8\\u00a7\\u00d8\\u00af\\u00d8\\u00a9"): u("\\u0625\\u0639\\u0627\\u062f\\u0629"),
    u("\\u00d8\\u00a7\\u00d9\\u201e\\u00d9\\u201e\\u00d8\\u00ba\\u00d8\\u00a9"): u("\\u0627\\u0644\\u0644\\u063a\\u0629"),

    # =========================
    # Tunisian/French-Arabic fragments
    # =========================
    "mta\u00e2": "mta3",
    "Echelle mta\u00e2 el": "Echelle mta3 el",
    "Ma famma": "Ma famma",
    "ma famma": "ma famma",
    "khfif": "khfif",
    "dh3if": "dh3if",
    "Kammel les donnees": "Kammel les données",
    "Jari l'envoi": "Jari l’envoi",
    "Questionnaire tsajel b najah": "Questionnaire tsajel b najah",
    "Ma najmnech nsajlou": "Ma najmnech nsajlou",
    "Habbetna backup JSON": "Habbetna backup JSON",
    "Logo mta3 l'entreprise lel PDF": "Logo mta3 l’entreprise lel PDF",
    "Esm w signature mta3 l'evaluateur": "Esm w signature mta3 l’évaluateur",

    # =========================
    # Remaining common mojibake visible with Arabic/French UI
    # =========================
    "\\u00c3\\u00a9": "é",
    "\\u00c3\\u00a8": "è",
    "\\u00c3\\u00aa": "ê",
    "\\u00c3\\u00a0": "à",
    "\\u00c3\\u00a7": "ç",
    "\\u00c3\\u00b4": "ô",
    "\\u00c3\\u00b9": "ù",
    "\\u00c3\\u2030": "É",
    "\\u00c3\\u2021": "Ç",
    "\\u00c2\\u00b7": "·",
    "\\u00c2": "",
    "\\u00e2\\u20ac\\u2122": "’",
    "\\u00e2\\u20ac\\u0153": "“",
    "\\u00e2\\u20ac\\u009d": "”",
    "\\u00e2\\u20ac\\u201c": "–",
    "\\u00e2\\u20ac\\u201d": "—",
    "\\u00e2\\u20ac\\u00a2": "•",
    "\\u00e2\\u20ac\\u00a6": "…",
}

# Also handle literal mojibake strings that may survive in UTF-8 text.
LITERAL_REPLACEMENTS = {
    "ÙŠØ±Ø¬Ù‰": "يرجى",
    "Ø§Ø®ØªÙŠØ§Ø±": "اختيار",
    "ØµÙˆØ±Ø©": "صورة",
    "Ø¬Ø§Ø± Ø§Ù„Ø¥Ø±Ø³Ø§Ù„": "جار الإرسال",
    "Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©": "العربية",
    "ØªÙˆÙ†Ø³ÙŠ": "تونسي",
    "Ø´Ø¹Ø§Ø± Ø§Ù„Ù…Ø¤Ø³Ø³Ø©": "شعار المؤسسة",
    "Ø§Ø³Ù… ÙˆØªÙˆÙ‚ÙŠØ¹": "اسم وتوقيع",
    "ØªÙ… Ø­ÙØ¸": "تم حفظ",
    "Ø§Ù„Ø§Ø³ØªØ¨ÙŠØ§Ù†": "الاستبيان",
    "Ø¨Ù†Ø¬Ø§Ø­": "بنجاح",
    "ØªØ¹Ø°Ø±": "تعذر",
    "Ø­ÙØ¸": "حفظ",
    "Ø¨Ø¯Ù„Ù‹Ø§": "بدلًا",
    "Ù…Ù† Ø°Ù„Ùƒ": "من ذلك",
    "Ø¥Ø¹Ø§Ø¯Ø©": "إعادة",
    "Ø§Ù„Ù„ØºØ©": "اللغة",
}

for file in FILES:
    if not file.exists():
        continue

    text = file.read_text(encoding="utf-8", errors="replace")
    backup = file.with_name(file.name + ".backup-before-ar-tn-mojibake")
    backup.write_text(text, encoding="utf-8")

    for bad, good in sorted(REPLACEMENTS.items(), key=lambda item: len(item[0]), reverse=True):
        text = text.replace(bad, good)

    for bad, good in sorted(LITERAL_REPLACEMENTS.items(), key=lambda item: len(item[0]), reverse=True):
        text = text.replace(bad, good)

    file.write_text(text, encoding="utf-8", newline="\n")
    print(f"fixed: {file}")

print("DONE: Arabic/Tunisian mojibake cleanup completed.")
