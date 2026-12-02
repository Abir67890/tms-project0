from pathlib import Path
import re

ROOT = Path(".").resolve()

TARGETS = [
    Path("app/ergo-components-primary.jsx"),
    Path("app/DesktopAppClient.jsx"),
    Path("app/CockpitClient.jsx"),
    Path("app/page.jsx"),
    Path("app/page.tsx"),
]

def fix_common_mojibake(text: str) -> str:
    replacements = [
        # Very common double mojibake
        ("ÃƒÆ’Ã‚Â©", "é"),
        ("ÃƒÆ’Ã‚Â¨", "è"),
        ("ÃƒÆ’Ã‚Âª", "ê"),
        ("ÃƒÆ’Ã‚Â«", "ë"),
        ("ÃƒÆ’Ã‚Â ", "à"),
        ("ÃƒÆ’Ã‚Â¢", "â"),
        ("ÃƒÆ’Ã‚Â§", "ç"),
        ("ÃƒÆ’Ã‚Â´", "ô"),
        ("ÃƒÆ’Ã‚Â¹", "ù"),
        ("ÃƒÆ’Ã‚Â»", "û"),
        ("ÃƒÆ’Ã‚Â®", "î"),
        ("ÃƒÆ’Ã‚Â¯", "ï"),
        ("ÃƒÆ’Ã¢â‚¬Â°", "É"),
        ("Ãƒâ€šÃ‚Â·", "·"),
        ("Ãƒâ€šÃ‚Â", ""),
        ("ÃƒÂ¬", "à"),

        # Common single mojibake FR
        ("Ã©", "é"),
        ("Ã¨", "è"),
        ("Ãª", "ê"),
        ("Ã«", "ë"),
        ("Ã ", "à"),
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

        # Symbols
        ("Â·", "·"),
        ("Â", ""),
        ("â€™", "’"),
        ("â€˜", "‘"),
        ("â€œ", "“"),
        ("â€", "”"),
        ("â€\x9d", "”"),
        ("â€“", "–"),
        ("â€”", "—"),
        ("â€¢", "•"),
        ("â€¦", "…"),
        ("â†’", "→"),
        ("â†", "←"),
        ("â‰¥", "≥"),
        ("â‰¤", "≤"),
        ("âœ“", "✓"),
        ("Ã¢â‚¬â€œ", "–"),
        ("Ã¢â‚¬â€", "—"),
        ("dâ€™", "d’"),
        ("lâ€™", "l’"),
        ("quâ€™", "qu’"),

        # Arabic full / fragments visible in your file
        ("Ù„Ø§ / Ø¶Ø¹ÙŠÙ", "لا / ضعيف"),
        ("Ù‚Ù„ÙŠÙ„Ù‹Ø§", "قليلًا"),
        ("ØºØ§Ù„Ø¨Ù‹Ø§", "غالبًا"),
        ("Ø¨Ù‚ÙˆØ©", "بقوة"),
        ("Ø´ÙˆÙŠØ©", "شوية"),
        ("Ø¨Ø±Ø´Ø© Ø¨Ø±Ø´Ø©", "برشة برشة"),
        ("Ø¨Ø±Ø´Ø©", "برشة"),
        ("Ø³Ø¤Ø§Ù„ Ø¯ÙˆÙ† Ø¥Ø¬Ø§Ø¨Ø©", "سؤال دون إجابة"),
        ("ØªÙ‚Ø±ÙŠØ± Ø§Ù„ØªÙ‚ÙŠÙŠÙ… Ø§Ù„Ø£Ø±ØºÙˆÙ†ÙˆÙ…ÙŠ", "تقرير التقييم الأرغونومي"),
        ("Ù…Ø¹Ù„ÙˆÙ…Ø§Øª Ø§Ù„Ø¹Ø§Ù…Ù„", "معلومات العامل"),
        ("Ø§Ù„Ù†ØªØ§Ø¦Ø¬ ØØ³Ø¨ Ø§Ù„Ø¨Ø¹Ø¯", "النتائج حسب البعد"),
        ("Ø§Ù„Ù†ØªØ§Ø¦Ø¬ Ø­Ø³Ø¨ Ø§Ù„Ø¨Ø¹Ø¯", "النتائج حسب البعد"),
        ("Ø¥Ø¬Ø§Ø¨Ø§Øª Ø§Ù„Ø§Ø³ØªØ¨ÙŠØ§Ù†", "إجابات الاستبيان"),
        ("Ø§Ù„Ù…Ù‚ÙŠÙ‘Ù…", "المقيّم"),
        ("Ø§Ù„Ø¥Ù…Ø¶Ø§Ø¡", "الإمضاء"),
        ("ÙŠØ±Ø¬Ù‰ Ø¥ÙƒÙ…Ø§Ù„ Ø§Ù„Ø¨ÙŠØ§Ù†Ø§Øª Ù‚Ø¨Ù„ Ø§Ù„Ø¥Ø±Ø³Ø§Ù„", "يرجى إكمال البيانات قبل الإرسال"),
        ("Ø¬Ø§Ø± Ø§Ù„Ø¥Ø±Ø³Ø§Ù„", "جار الإرسال"),
        ("ØªÙ… Ø­ÙØ¸ Ø§Ù„Ø§Ø³ØªØ¨ÙŠØ§Ù† Ø¨Ù†Ø¬Ø§Ø­", "تم حفظ الاستبيان بنجاح"),
        ("ØªÙ… Ø­ÙØ¸ Ø§Ù„Ø§Ø³ØªØ¨ÙŠØ§Ù† Ø¨Ù†Ø¬Ø§Ø­", "تم حفظ الاستبيان بنجاح"),
        ("ØªØ¹Ø°Ø± Ø­ÙØ¸ Ø§Ù„Ø§Ø³ØªØ¨ÙŠØ§Ù†", "تعذر حفظ الاستبيان"),
        ("ØªØ¹Ø°Ø± Ø­ÙØ¸ Ø§Ù„Ø§Ø³ØªØ¨ÙŠØ§Ù†", "تعذر حفظ الاستبيان"),
        ("ØªÙ… ØªÙ†Ø²ÙŠÙ„ Ù†Ø³Ø®Ø© JSON Ø¨Ø¯Ù„Ù‹Ø§ Ù…Ù† Ø°Ù„Ùƒ", "تم تنزيل نسخة JSON بدلًا من ذلك"),
        ("Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©", "العربية"),
        ("ØªÙˆÙ†Ø³ÙŠ", "تونسي"),
        ("Ã˜Â§Ã™â€žÃ˜Â¹Ã˜Â±Ã˜Â¨Ã™Å Ã˜Â©", "العربية"),
        ("Ã˜ÂªÃ™Ë†Ã™â€ Ã˜Â³Ã™Å ", "تونسي"),
        ("ÙŠØ±Ø¬Ù‰", "يرجى"),
        ("Ø§Ø®ØªÙŠØ§Ø±", "اختيار"),
        ("ØµÙˆØ±Ø©", "صورة"),
        ("Ø´Ø¹Ø§Ø± Ø§Ù„Ù…Ø¤Ø³Ø³Ø©", "شعار المؤسسة"),
        ("Ø§Ø³Ù… ÙˆØªÙˆÙ‚ÙŠØ¹", "اسم وتوقيع"),

        # Tunisian / mixed labels
        ("Echelle mtaâ el", "Échelle mta3 el"),
        ("mtaâ", "mta3"),
        ("Jari l'envoi", "Jari l’envoi"),
        ("Logo mta3 l'entreprise lel PDF", "Logo mta3 l’entreprise lel PDF"),
        ("Esm w signature mta3 l'evaluateur", "Esm w signature mta3 l’évaluateur"),
        ("Kammel les donnees", "Kammel les données"),
    ]

    for bad, good in sorted(replacements, key=lambda x: len(x[0]), reverse=True):
        text = text.replace(bad, good)

    return text

def repair_exports(text: str) -> str:
    # Remove broken standalone export added previously.
    text = re.sub(
        r"\nexport\s*\{\s*ScientificEvaluationMatrix,\s*ScientificMediaDemoLab,\s*TextileEvidenceGrid,\s*ReliabilityProtocolPanel\s*\};\s*",
        "\n",
        text,
        flags=re.S,
    )

    # Remove accidental SAFE EXPORT PATCH if still present.
    text = re.sub(
        r"\n// ============================================================\n// SAFE EXPORT PATCH — fixes undefined imports in DesktopAppClient\n// ============================================================.*$",
        "\n",
        text,
        flags=re.S,
    )

    fallback_block = r'''

function ScientificEvaluationMatrix({ P = LIGHT, analysis = {} }) {
  const rows = [
    ["RULA", analysis?.rula ?? analysis?.rula_score ?? "-"],
    ["REBA", analysis?.reba ?? analysis?.reba_score ?? "-"],
    ["OCRA", analysis?.ocra ?? analysis?.ocra_score ?? "-"],
    ["Composite", analysis?.composite ?? analysis?.global_risk_score ?? "-"],
    ["Fatigue", analysis?.fatigue ?? analysis?.fatigue_index ?? "-"],
    ["Confidence", analysis?.confidence ?? analysis?.confidence_index ?? "-"],
  ];

  return (
    <Card
      P={P}
      title="Matrice scientifique d’évaluation"
      subtitle="Scores ergonomiques principaux : RULA, REBA, OCRA, risque composite, fatigue et confiance."
      icon={<IconChart />}
      style={{ ...layerStyle(P, 1, `${P.electric}22`) }}
    >
      <div style={{ display: "grid", gap: 10 }}>
        {rows.map(([label, value]) => (
          <Metric
            key={label}
            P={P}
            label={label}
            value={value}
            accent={typeof value === "number" ? scoreColor(P, value) : P.ink}
          />
        ))}
      </div>
    </Card>
  );
}

function ScientificMediaDemoLab({ P = LIGHT }) {
  return (
    <Card
      P={P}
      title="Scientific Media Demo Lab"
      subtitle="Espace sécurisé pour captures vidéo, annotations, keyframes et preuves visuelles."
      icon={<IconImage />}
      style={{ ...layerStyle(P, 1, `${P.royal}22`) }}
    >
      <div style={{ color: P.muted, lineHeight: 1.7 }}>
        Module prêt pour connecter les captures, les images annotées, les overlays squelettiques et les preuves vidéo issues de l’analyse TMS.
      </div>
    </Card>
  );
}

function TextileEvidenceGrid({ P = LIGHT }) {
  const items = [
    ["Coupe textile", "Flexion tronc, précision, manipulation grande laize"],
    ["Assemblage rideaux", "Gestes fins, poignets, épaules, cadence variable"],
    ["Repassage", "Station debout, charge statique, épaules et lombaires"],
    ["Contrôle qualité", "Vigilance, inspection visuelle, pression erreur"],
  ];

  return (
    <Card
      P={P}
      title="Textile Evidence Grid"
      subtitle="Grille métier textile : preuves ergonomiques liées aux rideaux, voilages et stores sur mesure."
      icon={<IconLayers />}
      style={{ ...layerStyle(P, 1, `${P.amber}22`) }}
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 12 }}>
        {items.map(([title, body]) => (
          <div
            key={title}
            style={{
              borderRadius: 16,
              background: P.paper,
              border: `1px solid ${P.border}`,
              padding: 14,
            }}
          >
            <div style={{ color: P.ink, fontWeight: 900 }}>{title}</div>
            <div style={{ color: P.muted, marginTop: 8, fontSize: 12, lineHeight: 1.6 }}>{body}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function ReliabilityProtocolPanel({ P = LIGHT }) {
  return (
    <Card
      P={P}
      title="Protocole de fiabilité"
      subtitle="Traçabilité, qualité des données, prudence d’interprétation et robustesse du diagnostic."
      icon={<IconShield />}
      style={{ ...layerStyle(P, 1, `${P.ok}22`) }}
    >
      <div style={{ display: "grid", gap: 8 }}>
        <Metric P={P} label="Statut données" value="À consolider par observation terrain" accent={P.warn} />
        <Metric P={P} label="Lecture ergonomique" value="Hypothèses + preuves vidéo + questionnaire" accent={P.electric} />
        <Metric P={P} label="Usage recommandé" value="Aide à la décision, non diagnostic médical" accent={P.ok} />
      </div>
    </Card>
  );
}

'''

    # Add fallback component definitions only if they are absent.
    if "function ScientificEvaluationMatrix" not in text:
        export_marker = "/* ============================================================\n   EXPORTS\n   ============================================================ */"
        if export_marker in text:
            text = text.replace(export_marker, fallback_block + "\n" + export_marker)
        else:
            text += "\n" + fallback_block

    # Add names to the main export block if present and not already exported.
    needed = [
        "ScientificEvaluationMatrix",
        "ScientificMediaDemoLab",
        "TextileEvidenceGrid",
        "ReliabilityProtocolPanel",
    ]

    export_match = re.search(r"export\s*\{(?P<body>.*?)\};", text, flags=re.S)
    if export_match:
        body = export_match.group("body")
        for name in needed:
            if name not in body:
                body = body.rstrip() + ",\n  " + name
        new_export = "export {" + body + "\n};"
        text = text[:export_match.start()] + new_export + text[export_match.end():]

    return text

def remove_broken_logo_helpers(text: str) -> str:
    # Remove copied updateLogoFromFile blocks only when they reference undefined setLogoDataUrl/lang
    # in modules that do not own those states.
    pattern = r"""
\s*function\s+updateLogoFromFile\s*\(\s*file\s*\)\s*\{
\s*if\s*\(\s*!file\s*\)\s*\{
\s*setLogoDataUrl\(\s*["']{2}\s*\)\s*;\s*
\s*return\s*;\s*
\s*\}\s*
\s*if\s*\(\s*!file\.type\.startsWith\(\s*["']image/["']\s*\)\s*\)\s*\{
\s*alert\([^;]*\)\s*;\s*
\s*return\s*;\s*
\s*\}\s*
\s*const\s+reader\s*=\s*new\s+FileReader\(\s*\)\s*;\s*
\s*reader\.onload\s*=\s*\(\s*\)\s*=>\s*setLogoDataUrl\(String\(reader\.result\s*\|\|\s*["']{2}\)\)\s*;\s*
\s*reader\.readAsDataURL\(\s*file\s*\)\s*;\s*
\s*\}
"""
    return re.sub(pattern, "\n", text, flags=re.S | re.X)

for target in TARGETS:
    if not target.exists():
        continue

    text = target.read_text(encoding="utf-8", errors="replace")
    backup = target.with_name(target.name + ".backup-deep-fix")
    backup.write_text(text, encoding="utf-8")

    text = fix_common_mojibake(text)

    if target.name == "ergo-components-primary.jsx":
        text = remove_broken_logo_helpers(text)
        text = repair_exports(text)

    target.write_text(text, encoding="utf-8", newline="\n")
    print(f"FIXED: {target}")

print("DONE: deep text/export cleanup completed.")
