from pathlib import Path
import re

TARGETS = [
    Path("app/ergo-components-primary.jsx"),
    Path("app/DesktopAppClient.jsx"),
    Path("app/CockpitClient.jsx"),
    Path("app/page.jsx"),
    Path("app/page.tsx"),
]

BAD_MARKERS = ("Ã", "Â", "â", "Ø", "Ù", "Å", "�")

def score_bad(s: str) -> int:
    return sum(s.count(m) for m in BAD_MARKERS)

def try_decode_once(s: str) -> str:
    candidates = [s]

    for enc in ("latin1", "cp1252"):
        try:
            candidates.append(s.encode(enc, errors="ignore").decode("utf-8", errors="ignore"))
        except Exception:
            pass

    # Sometimes a text needs two passes.
    more = []
    for c in candidates:
        for enc in ("latin1", "cp1252"):
            try:
                more.append(c.encode(enc, errors="ignore").decode("utf-8", errors="ignore"))
            except Exception:
                pass
    candidates.extend(more)

    # Keep the candidate that reduces mojibake the most while preserving length reasonably.
    candidates = [c for c in candidates if c and len(c) >= max(1, len(s) * 0.45)]
    return min(candidates, key=lambda x: (score_bad(x), abs(len(x) - len(s))))

def decode_string_literals(text: str) -> str:
    # Decode only string literal contents, not the whole JS code syntax.
    string_pattern = re.compile(
        r'(?P<prefix>[:=,\[\(\{]\s*)'
        r'(?P<quote>["\'])'
        r'(?P<body>(?:\\.|(?!\2).)*?)'
        r'(?P=quote)',
        flags=re.S
    )

    def repl(match):
        prefix = match.group("prefix")
        quote = match.group("quote")
        body = match.group("body")

        if not any(m in body for m in BAD_MARKERS):
            return match.group(0)

        fixed = try_decode_once(body)
        fixed = targeted_replacements(fixed)

        # Avoid breaking quotes.
        if quote == '"':
            fixed = fixed.replace('"', '\\"')
        else:
            fixed = fixed.replace("'", "\\'")

        return f"{prefix}{quote}{fixed}{quote}"

    return string_pattern.sub(repl, text)

def targeted_replacements(text: str) -> str:
    reps = [
        # Double/triple French mojibake
        ("ÃƒÆ’Ã‚Â ", "à"),
        ("ÃƒÆ’Ã‚Â©", "é"),
        ("ÃƒÆ’Ã‚Â¨", "è"),
        ("ÃƒÆ’Ã‚Âª", "ê"),
        ("ÃƒÆ’Ã‚Â«", "ë"),
        ("ÃƒÆ’Ã‚Â¢", "â"),
        ("ÃƒÆ’Ã‚Â§", "ç"),
        ("ÃƒÆ’Ã‚Â´", "ô"),
        ("ÃƒÆ’Ã‚Â¹", "ù"),
        ("ÃƒÆ’Ã‚Â»", "û"),
        ("ÃƒÆ’Ã‚Â®", "î"),
        ("ÃƒÆ’Ã‚Â¯", "ï"),
        ("ÃƒÆ’Ã¢â‚¬Â°", "É"),
        ("ÃƒÆ’Ã¢â‚¬Å“", "Œ"),
        ("Ãƒâ€šÃ‚Â·", "·"),
        ("Ãƒâ€šÃ‚Â", ""),
        ("ÃƒÂ", ""),
        ("Ãƒ", ""),

        # Common French
        ("Ã ", "à"),
        ("Ã©", "é"),
        ("Ã¨", "è"),
        ("Ãª", "ê"),
        ("Ã«", "ë"),
        ("Ã¢", "â"),
        ("Ã§", "ç"),
        ("Ã´", "ô"),
        ("Ã¹", "ù"),
        ("Ã»", "û"),
        ("Ã®", "î"),
        ("Ã¯", "ï"),
        ("Ã‰", "É"),
        ("Ã€", "À"),
        ("Ã‡", "Ç"),
        ("Å“", "œ"),
        ("Å’", "Œ"),
        ("manÅ“uvre", "manœuvre"),
        ("manÃ…â€œuvre", "manœuvre"),

        # Punctuation symbols
        ("Â·", "·"),
        ("Â", ""),
        ("ââ‚¬¢", "•"),
        ("â€¢", "•"),
        ("â–¶", "▶"),
        ("â€™", "’"),
        ("â€˜", "‘"),
        ("â€œ", "“"),
        ("â€", "”"),
        ("â€“", "–"),
        ("â€”", "—"),
        ("â€¦", "…"),
        ("Ã¢â‚¬â€œ", "–"),
        ("Ã¢â‚¬â€", "—"),
        ("Ãƒ¢ââ€š¬ââ€ž¢", "’"),
        ("Ãƒ¢ââ€š¬ââ‚¬", "—"),
        ("Ãƒ¢ââ€š¬Ã…“", "“"),
        ("Ãƒ¢ââ€š¬Ã‚", "”"),
        ("lÃƒ¢ââ€š¬ââ€ž¢", "l’"),
        ("dÃƒ¢ââ€š¬ââ€ž¢", "d’"),
        ("quÃƒ¢ââ€š¬ââ€ž¢", "qu’"),
        ("lâ€™", "l’"),
        ("dâ€™", "d’"),
        ("quâ€™", "qu’"),

        # Frequent French fragments still visible
        ("ÃƒÆ’Ã‚ mesurer", "à mesurer"),
        ("ÃƒÆ’Ã‚ confirmer", "à confirmer"),
        ("ÃƒÆ’Ã‚ préciser", "à préciser"),
        ("ÃƒÆ’Ã‚ documenter", "à documenter"),
        ("ÃƒÆ’Ã‚ consolider", "à consolider"),
        ("ÃƒÆ’ââ€š¬ suivre", "à suivre"),
        ("ÃƒÆ’ââ€š¬ affecter", "à affecter"),
        ("ÃƒÆ’ââ€š¬ estimer", "à estimer"),
        ("ÃƒÆ’ââ€š¬ engager", "à engager"),
        ("ÃƒÆ’Ã‚ privilégier", "à privilégier"),
        ("ÃƒÆ’Ã‚ ", "à"),

        # Arabic/Tunisian common after partial decoding
        ("Ø§Ø³ØªØ¨ÙŠØ§Ù†Ø§Øª", "استبيانات"),
        ("Ù†ÙˆØ¹ الاستبيان", "نوع الاستبيان"),
        ("Ø§Ù„Ù†ØªÙŠØ¬Ø© Ø§Ù„Ø¹Ø§Ù…Ø©", "النتيجة العامة"),
        ("Ø§Ù„ØªÙØ³ÙŠØ±", "التفسير"),
        ("Ø§Ù„Ù†ØªÙŠØ¬Ø© Ø­Ø³Ø¨ Ø§Ù„Ø¨Ø¹Ø¯", "النتيجة حسب البعد"),
        ("ØªØµØ¯ÙŠØ± JSON", "تصدير JSON"),
        ("Ù…Ù‚ÙŠØ§Ø³ Ø§Ù„ØªÙ‚ÙŠÙŠÙ…", "مقياس التقييم"),
        ("Ø§Ù„Ù…Ø³ØªÙˆÙ‰ Ø§Ù„Ù…Ø®ØªØ§Ø±", "المستوى المختار"),
        ("Ù…Ù†Ø®ÙØ¶", "منخفض"),
        ("Ù…ØªÙˆØ³Ø·", "متوسط"),
        ("Ù…Ø±ØªÙØ¹", "مرتفع"),
        ("Ù…Ø±ØªÙØ¹ Ø¬Ø¯Ù‹Ø§", "مرتفع جدًا"),
        ("Ø§Ù„Ø§Ø³Ù…", "الاسم"),
        ("Ø§Ù„Ù„Ù‚Ø¨", "اللقب"),
        ("Ø§Ù„Ø¬Ù†Ø³", "الجنس"),
        ("Ø§Ù„Ø¹Ù…Ø±", "العمر"),
        ("Ø§Ù„Ø±Ù‚Ù… Ø§Ù„Ù…Ù‡Ù†ÙŠ", "الرقم المهني"),
        ("Ù…Ø±ÙƒØ² Ø§Ù„Ø¹Ù…Ù„", "مركز العمل"),
        ("Ø§Ù„ÙˆØ±Ø´Ø© / Ø§Ù„Ø®Ø·", "الورشة / الخط"),
        ("Ø§Ù„Ø£Ù‚Ø¯Ù…ÙŠØ©", "الأقدمية"),
        ("Ø§Ù„ÙØªØ±Ø©", "الفترة"),
        ("Ù†ÙˆØ¹ Ø§Ù„Ø¹Ù‚Ø¯", "نوع العقد"),
        ("Ø§Ù„ÙŠØ¯ Ø§Ù„Ù…Ø³ØªØ¹Ù…Ù„Ø© Ø£ÙƒØ«Ø±", "اليد المستعملة أكثر"),
        ("Ø³ÙˆØ§Ø¨Ù‚ ØµØ­ÙŠØ© / Ù…Ù„Ø§Ø­Ø¸Ø§Øª", "سوابق صحية / ملاحظات"),
        ("Ø§Ù„Ù…Ù‡Ù…Ø© Ø§Ù„Ù…Ù„Ø§Ø­Ø¸Ø©", "المهمة الملاحظة"),
        ("ØªØ§Ø±ÙŠØ® Ø§Ù„Ù…Ù„Ø§Ø­Ø¸Ø©", "تاريخ الملاحظة"),
        ("Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©", "العربية"),
        ("ØªÙˆÙ†Ø³ÙŠ", "تونسي"),

        # Tunisian labels
        ("Ø§Ù„Ø³ÙƒÙˆØ± Ø§Ù„Ø¹Ø§Ù…", "السكور العام"),
        ("Ø§Ù„Ø³ÙƒÙˆØ± Ø­Ø³Ø¨ Ø§Ù„Ù…Ø­ÙˆØ±", "السكور حسب المحور"),
        ("Ø¹Ø§ÙˆØ¯ Ù…Ù† Ø§Ù„Ø£ÙˆÙ„", "عاود من الأول"),
        ("Ø®Ø±Ù‘Ø¬ JSON", "خرّج JSON"),
        ("Ø¶Ø¹ÙŠÙ", "ضعيف"),
        ("Ø§Ù„Ù…Ø§ØªØ±ÙŠÙƒÙˆÙ„", "الماتريكول"),
        ("Ø§Ù„Ø¨ÙˆØ³Øª", "البوست"),
        ("Ø§Ù„ÙˆØ±Ø´Ø© / Ø§Ù„Ù„Ø§ÙŠÙ†", "الورشة / اللاين"),
        ("Ù‚Ø¯Ù‘Ø§Ø´ Ø¹Ù†Ø¯Ù‡Ø§ / Ø¹Ù†Ø¯Ùˆ ÙŠØ®Ø¯Ù…", "قدّاش عندها / عندو يخدم"),
        ("Ø§Ù„Ø´ÙŠÙØª", "الشيفت"),
        ("Ù†ÙˆØ¹ Ø§Ù„ÙƒÙˆÙ†ØªØ±Ø§", "نوع الكونترا"),
        ("Ø§Ù„Ø®Ø¯Ù…Ø© Ø§Ù„Ù„ÙŠ Ù†Ù„Ø§Ø­Ø¸Ùˆ ÙÙŠÙ‡Ø§", "الخدمة اللي نلاحظو فيها"),
        ("Ù†Ù‡Ø§Ø± Ø§Ù„Ù…Ù„Ø§Ø­Ø¸Ø©", "نهار الملاحظة"),
        ("Ù„Ø§", "لا"),
        ("Ø´ÙˆÙŠØ©", "شوية"),
        ("Ø¨Ø±Ø´Ø© Ø¨Ø±Ø´Ø©", "برشة برشة"),
        ("Ø¨Ø±Ø´Ø©", "برشة"),
        ("Ø®ÙÙŠÙ", "خفيف"),
        ("Ø®ÙÙŠÙØ©", "خفيفة"),
        ("Ù‚ÙˆÙŠØ©", "قوية"),
        ("Ù‚ÙˆÙŠ", "قوي"),
        ("Ù…Ø±Ø§Øª", "مرات"),
        ("Ù†Ø§Ø¯Ø±", "نادر"),
        ("Ø¯ÙŠÙ…Ø§ ØªÙ‚Ø±ÙŠØ¨Ù‹Ø§", "ديما تقريبًا"),
    ]

    for bad, good in sorted(reps, key=lambda x: len(x[0]), reverse=True):
        text = text.replace(bad, good)

    return text

def replace_ar_tn_i18n_block(text: str) -> str:
    # Replace only QUESTIONNAIRE_I18N ar and tn sections if they exist.
    ar_block = '''ar: {
    dir: "rtl",
    title: "استبيانات",
    subtitle:
      "التعريف، آلام العضلات والمفاصل، الضغط النفسي، التعب، بيئة العمل، التنظيم، والفارق بين العمل المطلوب والعمل الحقيقي.",
    language: "اللغة",
    operatorInfo: "معلومات العاملة / العامل",
    questionnaireType: "نوع الاستبيان",
    score: "النتيجة العامة",
    interpretation: "التفسير",
    dimensionScore: "النتيجة حسب البعد",
    reset: "إعادة",
    export: "تصدير JSON",
    scaleTitle: "مقياس التقييم",
    scaleHelp: "0 = لا يوجد/خطر ضعيف، 1 = خفيف، 2 = متوسط، 3 = مرتفع. النتيجة العامة تُحوّل إلى /100.",
    selectedLevel: "المستوى المختار",
    low: "منخفض",
    medium: "متوسط",
    high: "مرتفع",
    veryHigh: "مرتفع جدًا",
    fields: {
      firstName: "الاسم",
      lastName: "اللقب",
      gender: "الجنس",
      age: "العمر",
      matricule: "الرقم المهني",
      station: "مركز العمل",
      workshop: "الورشة / الخط",
      seniority: "الأقدمية",
      shift: "الفترة",
      contract: "نوع العقد",
      dominantHand: "اليد المستعملة أكثر",
      medicalHistory: "سوابق صحية / ملاحظات",
      task: "المهمة الملاحظة",
      date: "تاريخ الملاحظة",
    },
    types: {
      global: "شامل: TMS + ضغط نفسي + تنظيم",
      tms: "آلام العضلات والمفاصل",
      psychosocial: "نفسي اجتماعي / ضغط العمل",
      environment: "بيئة العمل الفيزيائية",
      organization: "تنظيم العمل",
      fatigue: "التعب / الاسترجاع",
      prescritReel: "المطلوب مقابل الحقيقي",
    },
  },'''

    tn_block = '''tn: {
    dir: "rtl",
    title: "استبيانات",
    subtitle:
      "معلومات العاملة، وجيعة البدن، الستراس، التعب، ظروف الخدمة، والتنظيم بين الخدمة المكتوبة والخدمة الحقيقية.",
    language: "اللغة",
    operatorInfo: "معلومات العاملة / العامل",
    questionnaireType: "نوع الاستبيان",
    score: "السكور العام",
    interpretation: "التفسير",
    dimensionScore: "السكور حسب المحور",
    reset: "عاود من الأول",
    export: "خرّج JSON",
    scaleTitle: "Échelle mta3 el évaluation",
    scaleHelp: "0 = ma famma chay/risque dh3if, 1 = khfif, 2 = moyen, 3 = 3ali. El score yet7awwel /100.",
    selectedLevel: "El niveau elli t5tar",
    low: "ضعيف",
    medium: "متوسط",
    high: "مرتفع",
    veryHigh: "مرتفع برشة",
    fields: {
      firstName: "الاسم",
      lastName: "اللقب",
      gender: "الجنس",
      age: "العمر",
      matricule: "الماتريكول",
      station: "البوست",
      workshop: "الورشة / اللاين",
      seniority: "قدّاش عندها / عندو يخدم",
      shift: "الشيفت",
      contract: "نوع الكونترا",
      dominantHand: "اليد اللي يستعملها / تستعملها أكثر",
      medicalHistory: "ملاحظات صحية / سوابق",
      task: "الخدمة اللي نلاحظو فيها",
      date: "نهار الملاحظة",
    },
    types: {
      global: "الكل: وجيعة البدن + ستراس + تنظيم",
      tms: "وجيعة البدن / المفاصل",
      psychosocial: "ستراس وضغط الخدمة",
      environment: "ظروف الخدمة",
      organization: "تنظيم الخدمة",
      fatigue: "التعب والراحة",
      prescritReel: "الخدمة المكتوبة والخدمة الحقيقية",
    },
  },'''

    text = re.sub(r'ar:\s*\{.*?\n\s*\},\s*\n\s*tn:', ar_block + "\n\n  tn:", text, count=1, flags=re.S)
    text = re.sub(r'tn:\s*\{.*?\n\s*\},\s*\n\s*en:', tn_block + "\n\n  en:", text, count=1, flags=re.S)
    return text

for file in TARGETS:
    if not file.exists():
        continue

    original = file.read_text(encoding="utf-8", errors="replace")
    file.with_name(file.name + ".backup-final-mojibake-pass").write_text(original, encoding="utf-8")

    text = original
    text = targeted_replacements(text)
    text = decode_string_literals(text)
    text = targeted_replacements(text)

    if file.name == "ergo-components-primary.jsx":
        text = replace_ar_tn_i18n_block(text)
        text = targeted_replacements(text)

    file.write_text(text, encoding="utf-8", newline="\n")
    print(f"fixed: {file} | bad markers {score_bad(original)} -> {score_bad(text)}")

print("DONE final mojibake pass")
