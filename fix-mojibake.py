from pathlib import Path

files = [
    Path("app/ergo-components-primary.jsx"),
    Path("app/DesktopAppClient.jsx"),
    Path("app/CockpitClient.jsx"),
    Path("app/page.jsx"),
    Path("app/page.tsx"),
]

replacements = {
    # Double encoded French
    "RÃƒÆ’Ã‚Â©": "Ré",
    "ÃƒÆ’Ã‚Â©": "é",
    "ÃƒÆ’Ã‚Â¨": "è",
    "ÃƒÆ’Ã‚Âª": "ê",
    "ÃƒÆ’Ã‚Â«": "ë",
    "ÃƒÆ’Ã‚Â ": "à",
    "ÃƒÆ’Ã‚Â¢": "â",
    "ÃƒÆ’Ã‚Â§": "ç",
    "ÃƒÆ’Ã‚Â´": "ô",
    "ÃƒÆ’Ã‚Â¹": "ù",
    "ÃƒÆ’Ã‚Â»": "û",
    "ÃƒÆ’Ã‚Â®": "î",
    "ÃƒÆ’Ã‚Â¯": "ï",
    "ÃƒÆ’Ã¢â‚¬Â°": "É",
    "Ãƒâ€šÃ‚Â·": "·",
    "Ãƒâ€šÃ‚Â": "",
    "ÃƒÂ¬": "à",

    # Single encoded French
    "Ã©": "é",
    "Ã¨": "è",
    "Ãª": "ê",
    "Ã«": "ë",
    "Ã ": "à",
    "Ã¢": "â",
    "Ã§": "ç",
    "Ã´": "ô",
    "Ã¹": "ù",
    "Ã»": "û",
    "Ã®": "î",
    "Ã¯": "ï",
    "Ã‰": "É",
    "Ã€": "À",
    "Ã‡": "Ç",
    "Å“": "œ",
    "Å’": "Œ",

    # Symbols
    "â€™": "’",
    "â€˜": "‘",
    "â€œ": "“",
    "â€\x9d": "”",
    "â€": "”",
    "â€“": "–",
    "â€”": "—",
    "â€¢": "•",
    "â€¦": "…",
    "â†’": "→",
    "â†": "←",
    "â‰¥": "≥",
    "â‰¤": "≤",
    "âœ“": "✓",

    # Common Arabic mojibake fragments
    "ÙŠØ±Ø¬Ù‰": "يرجى",
    "Ø§Ø®ØªÙŠØ§Ø±": "اختيار",
    "ØµÙˆØ±Ø©": "صورة",
    "Ø¬Ø§Ø± Ø§Ù„Ø¥Ø±Ø³Ø§Ù„": "جار الإرسال",
    "Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©": "العربية",
    "ØªÙˆÙ†Ø³ÙŠ": "تونسي",
    "Ø´Ø¹Ø§Ø± Ø§Ù„Ù…Ø¤Ø³Ø³Ø©": "شعار المؤسسة",
    "Ø§Ø³Ù… ÙˆØªÙˆÙ‚ÙŠØ¹": "اسم وتوقيع",
}

for file in files:
    if not file.exists():
        continue

    backup = file.with_name(file.name + ".backup-before-mojibake-python")
    backup.write_text(file.read_text(encoding="utf-8", errors="replace"), encoding="utf-8")

    text = file.read_text(encoding="utf-8", errors="replace")

    for bad, good in sorted(replacements.items(), key=lambda x: len(x[0]), reverse=True):
        text = text.replace(bad, good)

    file.write_text(text, encoding="utf-8", newline="\n")
    print(f"Fixed mojibake: {file}")

print("DONE: mojibake cleanup completed.")
