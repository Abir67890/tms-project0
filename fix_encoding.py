from pathlib import Path

file = Path("app/ergo-components-primary.jsx")

content = file.read_text(encoding="utf-8", errors="replace")

replacements = {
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
    "Ã‰": "É",
    "Ã€": "À",
    "Ã‡": "Ç",
    "Å“": "œ",
    "Å’": "Œ",

    "â€™": "’",
    "â€˜": "‘",
    "â€œ": "“",
    "â€": "”",
    "â€“": "–",
    "â€”": "—",
    "Â·": "·",
    "Â ": " ",
    "Â": "",
}

arabic_map = {
    "Ã˜§": "ا",
    "Ã˜£": "أ",
    "Ã˜¥": "إ",
    "Ã˜¢": "آ",
    "Ã˜¨": "ب",
    "Ã˜ª": "ت",
    "Ã˜«": "ث",
    "Ã˜¬": "ج",
    "Ã˜­": "ح",
    "Ã˜®": "خ",
    "Ã˜¯": "د",
    "Ã˜°": "ذ",
    "Ã˜±": "ر",
    "Ã˜²": "ز",
    "Ã˜³": "س",
    "Ã˜´": "ش",
    "Ã˜µ": "ص",
    "Ã˜¶": "ض",
    "Ã˜·": "ط",
    "Ã˜¸": "ظ",
    "Ã˜¹": "ع",
    "Ã˜º": "غ",

    "Ã™": "ف",
    "Ã™‚": "ق",
    "Ã™ƒ": "ك",
    "Ã™„": "ل",
    "Ã™…": "م",
    "Ã™†": "ن",
    "Ã™‡": "ه",
    "Ã™ˆ": "و",
    "Ã™Š": "ي",
    "Ã™‰": "ى",

    "Ã˜©": "ة",
    "Ã˜¦": "ئ",
    "Ã˜¤": "ؤ",
    "Ã˜¡": "ء",

    "Ã™€": "",
    "Ã˜Œ": "،",
    "Ã˜Ÿ": "؟",
    "Ã›": "",
}

for bad, good in replacements.items():
    content = content.replace(bad, good)

for bad, good in arabic_map.items():
    content = content.replace(bad, good)

content = content.replace("Ã‚·", "·")
content = content.replace(" ", "")

file.write_text(content, encoding="utf-8")

print("DONE: encoding fixed.")
print("Backup created: app\\ergo-components-primary.jsx.backup-encoding")