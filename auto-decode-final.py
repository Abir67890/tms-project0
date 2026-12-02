from pathlib import Path
import re

TARGETS = [
    Path("app/ergo-components-primary.jsx"),
    Path("app/ergo-data.js"),
]

BAD_MARKERS = ("Ã", "Â", "Æ", "Ø", "Ù", "Å", "�", "â€")

def bad_score(s: str) -> int:
    return sum(s.count(m) for m in BAD_MARKERS)

def try_fix_mojibake(s: str) -> str:
    candidates = {s}

    # Try multiple decoding passes. This is safe only inside string literals.
    current = {s}
    for _ in range(4):
        nxt = set()
        for item in current:
            for enc in ("latin1", "cp1252"):
                try:
                    decoded = item.encode(enc, errors="ignore").decode("utf-8", errors="ignore")
                    if decoded:
                        nxt.add(decoded)
                except Exception:
                    pass
        candidates |= nxt
        current = nxt

    # Keep a reasonable candidate.
    candidates = [c for c in candidates if len(c) >= max(1, len(s) * 0.35)]
    return min(candidates, key=lambda c: (bad_score(c), abs(len(c) - len(s))))

def fix_literals(text: str) -> str:
    # Matches normal JS/JSX single and double quoted strings.
    pattern = re.compile(r'(?P<quote>["\'])(?P<body>(?:\\.|(?!\1).)*?)(?P=quote)', re.S)

    def repl(m):
        q = m.group("quote")
        body = m.group("body")

        if not any(marker in body for marker in BAD_MARKERS):
            return m.group(0)

        fixed = try_fix_mojibake(body)
        fixed = fixed.replace("\\", "\\\\")
        if q == '"':
            fixed = fixed.replace('"', '\\"')
        else:
            fixed = fixed.replace("'", "\\'")

        return q + fixed + q

    return pattern.sub(repl, text)

EXACT_REPLACEMENTS = {
    # ergo-components-primary leftovers
    "liée Ã la vigilance": "liée à la vigilance",
    "sert Ã objectiver": "sert à objectiver",
    "Ø®ÙÙŠÙ": "خفيف",
    "Ø®ÙÙŠÙØ©": "خفيفة",
    "Ù…Ø±ØªÙØ¹": "مرتفع",
    "Ã˜§Ã™â€žÃ˜¹Ã˜±Ã˜¨Ã™Å Ã˜©": "العربية",
    "Ã˜ªÃ™Ë†Ã™â€ Ã˜³Ã™Å ": "تونسي",
    '" يوجد"': '"لا يوجد"',
    '"ما ماش"': '"ما فماش"',

    # French stubborn leftovers
    "Ã la": "à la",
    "Ã  la": "à la",
    "Ã ": "à",
    "Ã©": "é",
    "Ã¨": "è",
    "Ãª": "ê",
    "Ã§": "ç",
    "Ã´": "ô",
    "Ã¹": "ù",
    "Ã‰": "É",
    "OpÃ©ratrice": "Opératrice",
    "ElevÃ©": "Élevé",
    "Ã©levÃ©": "élevé",
    "FrÃ©quent": "Fréquent",
    "Cervicales Ã  surveiller": "Cervicales à surveiller",

    # Arabic scale leftovers
    "Ø¨Ø¶Ø¹ Ù…Ø±Ø§Øª ÙÙŠ Ø§Ù„Ø³Ù†Ø©": "بضع مرات في السنة",
    "Ù…Ø±Ø© ÙÙŠ Ø§Ù„Ø´Ù‡Ø±": "مرة في الشهر",
    "Ø¨Ø¶Ø¹ Ù…Ø±Ø§Øª ÙÙŠ Ø§Ù„Ø´Ù‡Ø±": "بضع مرات في الشهر",
    "Ù…Ø±Ø© ÙÙŠ Ø§Ù„Ø£Ø³Ø¨ÙˆØ¹": "مرة في الأسبوع",
    "Ø¨Ø¶Ø¹ Ù…Ø±Ø§Øª ÙÙŠ Ø§Ù„Ø£Ø³Ø¨ÙˆØ¹": "بضع مرات في الأسبوع",
    "Ù…Ø±Ø§Øª ÙÙŠ Ø§Ù„Ø¹Ø§Ù…": "مرات في العام",
    "Ù…Ø±Ø§Øª ÙÙŠ Ø§Ù„Ø´Ù‡Ø±": "مرات في الشهر",
    "Ù…Ø±Ø© ÙÙŠ Ø§Ù„Ø³ÙŠÙ…Ø§Ù†Ø©": "مرة في السيمانة",
    "Ù…Ø±Ø§Øª ÙÙŠ Ø§Ù„Ø³ÙŠÙ…Ø§Ù†Ø©": "مرات في السيمانة",

    "Ù…Ù†Ø®ÙØ¶Ø© Ø¬Ø¯Ù‹Ø§": "منخفضة جدًا",
    "Ù…Ù†Ø®ÙØ¶Ø© Ù†ÙˆØ¹Ù‹Ø§ Ù…Ø§": "منخفضة نوعًا ما",
    "Ù…Ù†Ø®ÙØ¶Ø©": "منخفضة",
    "Ù…Ø±ØªÙØ¹Ø© Ù†ÙˆØ¹Ù‹Ø§ Ù…Ø§": "مرتفعة نوعًا ما",
    "Ù…Ø±ØªÙØ¹Ø© Ø¬Ø¯Ù‹Ø§": "مرتفعة جدًا",
    "Ù…Ø±ØªÙØ¹Ø© Ù„Ù„ØºØ§ÙŠØ©": "مرتفعة للغاية",
    "Ù…Ø±ØªÙØ¹Ø© برشة برشة": "مرتفعة برشة برشة",
    "Ù…Ø±ØªÙØ¹Ø© برشة": "مرتفعة برشة",
    "Ù…Ø±ØªÙØ¹Ø© شوية": "مرتفعة شوية",
    "Ù…Ø±ØªÙØ¹Ø©": "مرتفعة",
    "Ø¶Ø¹ÙŠÙØ© برشة": "ضعيفة برشة",
    "Ø¶Ø¹ÙŠÙØ© شوية": "ضعيفة شوية",
    "Ø¶Ø¹ÙŠÙØ©": "ضعيفة",
}

for target in TARGETS:
    if not target.exists():
        continue

    original = target.read_text(encoding="utf-8", errors="replace")
    target.with_name(target.name + ".backup-auto-decode-final").write_text(original, encoding="utf-8")

    text = fix_literals(original)

    for bad, good in sorted(EXACT_REPLACEMENTS.items(), key=lambda x: len(x[0]), reverse=True):
        text = text.replace(bad, good)

    target.write_text(text, encoding="utf-8", newline="\n")
    print(f"fixed {target}: bad markers {bad_score(original)} -> {bad_score(text)}")

print("DONE auto-decode final pass")
