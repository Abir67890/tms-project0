from pathlib import Path
import re

files = [
    Path("src/modules/quality-ergonomics-sbm/QualityErgonomicsSBM.jsx"),
    Path("src/modules/quality-ergonomics-sbm/QualityErgonomicsOperationalProgram.jsx"),
]

# Modern classic readable palette:
# Background: graphite / slate
# Cards: ivory or dark glass depending existing structure
# Text: near-black on ivory, white on dark
# Accent: blue, emerald, amber, rose

replacements = {
    # Kill beige backgrounds
    "#E3DCD2": "#111827",
    "#FBF7F0": "#111827",
    "#F6EFE4": "#1F2937",
    "#FFFDF8": "#F9FAFB",
    "#FAF4EA": "#F3F4F6",
    "#F3E9DA": "#F3F4F6",
    "#E8DFD2": "#E5E7EB",
    "#E6D6C3": "#E5E7EB",

    # Old browns to readable graphite
    "#100C0D": "#111827",
    "#120D0B": "#111827",
    "#15100C": "#111827",
    "#17110F": "#111827",
    "#211611": "#1F2937",
    "#30241F": "#1F2937",
    "#6B5B54": "#4B5563",
    "#735F54": "#4B5563",
    "#927C70": "#6B7280",
    "#9A8172": "#6B7280",

    # Warm accents to modern accents
    "#CC8B65": "#2563EB",
    "#D18A63": "#2563EB",
    "#B96F50": "#1D4ED8",
    "#B96A4E": "#1D4ED8",
    "#A75C3D": "#1E40AF",

    # Borders
    "#D7C8BA": "#CBD5E1",
    "#A99587": "#94A3B8",
    "#E7DFD3": "#E5E7EB",

    # Semantic
    "#DC2626": "#E11D48",
    "#C92828": "#E11D48",
    "#D97706": "#F59E0B",
    "#D17B0F": "#F59E0B",
    "#15803D": "#059669",
    "#138A4A": "#059669",
    "#0891B2": "#0891B2",
    "#0E8AA8": "#0891B2",
    "#7C3AED": "#7C3AED",
    "#6E49C9": "#7C3AED",
}

def replace_color_literals(text):
    for old, new in replacements.items():
        text = text.replace(old, new)
    return text

def force_c_palette(text):
    return re.sub(
        r"const C = \{[\s\S]*?\};",
        '''const C = {
  ink: "#111827",
  deep: "#111827",
  espresso: "#1F2937",
  muted: "#4B5563",
  soft: "#6B7280",
  paper: "#F9FAFB",
  cream: "#F3F4F6",
  sand: "#E5E7EB",
  pearl: "#FFFFFF",
  rose: "#2563EB",
  clay: "#1D4ED8",
  copper: "#1E40AF",
  blue: "#2563EB",
  cyan: "#0891B2",
  green: "#059669",
  mint: "#0D9488",
  amber: "#F59E0B",
  red: "#E11D48",
  violet: "#7C3AED",
  line: "rgba(15,23,42,.14)",
  glass: "rgba(255,255,255,.84)",
};''',
        text,
        count=1,
    )

def force_backgrounds(text):
    # Replace any big radial/linear page background strings with readable graphite.
    text = re.sub(
        r'"radial-gradient\(circle at [^"]*?linear-gradient\(135deg,[^"]*?\)"',
        '"radial-gradient(circle at 10% 0%, rgba(37,99,235,.22), transparent 30%), radial-gradient(circle at 92% 8%, rgba(5,150,105,.18), transparent 28%), linear-gradient(135deg, #111827 0%, #1F2937 45%, #273449 100%)"',
        text,
    )

    # Plain old light background on top-level sections
    text = text.replace('background: "#111827"', 'background: "#111827"')
    text = text.replace('background: "#F9FAFB"', 'background: "#F9FAFB"')
    return text

def force_card_legibility(text):
    # Replace dark glass cards that made text hard to read with ivory cards.
    text = re.sub(
        r'background:\s*\n\s*"linear-gradient\(145deg, rgba\(15,23,42,[^)]+\), rgba\(30,41,59,[^)]+\)\)",',
        'background:\\n          "linear-gradient(145deg, rgba(255,255,255,.97), rgba(243,244,246,.92))",',
        text,
    )

    text = re.sub(
        r'background:\s*\n\s*tone === "danger"\s*\?\s*"linear-gradient\(145deg, rgba\(127,29,29,[^)]+\), rgba\(15,23,42,[^)]+\)\)"\s*:\s*tone === "blue"\s*\?\s*"linear-gradient\(145deg, rgba\(30,64,175,[^)]+\), rgba\(15,23,42,[^)]+\)\)"\s*:\s*tone === "green"\s*\?\s*"linear-gradient\(145deg, rgba\(6,95,70,[^)]+\), rgba\(15,23,42,[^)]+\)\)"\s*:\s*"linear-gradient\(145deg, rgba\(15,23,42,[^)]+\), rgba\(30,41,59,[^)]+\)\)"',
        'background:\\n          tone === "danger"\\n            ? "linear-gradient(145deg, #FFF1F2, #FFFFFF)"\\n            : tone === "blue"\\n              ? "linear-gradient(145deg, #EFF6FF, #FFFFFF)"\\n              : tone === "green"\\n                ? "linear-gradient(145deg, #ECFDF5, #FFFFFF)"\\n                : "linear-gradient(145deg, rgba(255,255,255,.97), rgba(243,244,246,.92))"',
        text,
    )

    text = text.replace(
        'boxShadow: "0 24px 80px rgba(0,0,0,.34), inset 0 1px 0 rgba(255,255,255,.08)",',
        'boxShadow: "0 24px 70px rgba(15,23,42,.18), inset 0 1px 0 rgba(255,255,255,.80)",'
    )

    text = text.replace(
        'boxShadow:\\n          `0 26px 90px rgba(0,0,0,.38), 0 0 0 1px rgba(255,255,255,.08) inset, 0 18px 50px ${glow}`,',
        'boxShadow:\\n          `0 26px 80px rgba(15,23,42,.18), 0 0 0 1px rgba(255,255,255,.85) inset, 0 18px 50px ${glow}`,'
    )
    return text

def force_constants(text):
    # These constants exist in the operational component.
    text = re.sub(
        r"const titleStyle = \{[\s\S]*?\};",
        '''const titleStyle = {
  margin: "10px 0 12px",
  color: "#111827",
  fontSize: 24,
  fontWeight: 1000,
  letterSpacing: "-.05em",
};''',
        text,
        count=1,
    )

    text = re.sub(
        r"const pStyle = \{[\s\S]*?\};",
        '''const pStyle = {
  color: "#1F2937",
  lineHeight: 1.65,
  fontSize: 14,
};''',
        text,
        count=1,
    )

    text = re.sub(
        r"const tdStyle = \{[\s\S]*?\};",
        '''const tdStyle = {
  border: "1px solid rgba(15,23,42,.14)",
  padding: 10,
  verticalAlign: "top",
  wordBreak: "break-word",
  color: "#1F2937",
  background: "rgba(255,255,255,.88)",
};''',
        text,
        count=1,
    )

    text = re.sub(
        r"const thStyle = \{[\s\S]*?\};",
        '''const thStyle = {
  background: "linear-gradient(135deg, #111827, #1D4ED8)",
  color: "#FFFFFF",
  textAlign: "left",
  padding: 10,
  fontWeight: 950,
};''',
        text,
        count=1,
    )

    text = re.sub(
        r"const inputStyle = \{[\s\S]*?\};",
        '''const inputStyle = {
  width: "100%",
  border: "1px solid rgba(15,23,42,.18)",
  borderRadius: 14,
  padding: "10px 12px",
  outline: "none",
  color: "#111827",
  background: "#FFFFFF",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,.90)",
};''',
        text,
        count=1,
    )
    return text

def fix_common_inline_text(text):
    # Make old inline colors readable.
    pairs = {
        'color: "#DDEBFF"': 'color: "#1F2937"',
        'color: "#EAF2FF"': 'color: "#111827"',
        'color: C.ink,': 'color: C.ink,',
        'color: C.soft,': 'color: C.muted,',
        'fill="#EAF2FF"': 'fill="#111827"',
        'fill="#DDEBFF"': 'fill="#1F2937"',
        'stroke="#EAF2FF"': 'stroke="#111827"',
    }
    for a, b in pairs.items():
        text = text.replace(a, b)

    # Preserve white text only for dark headers/buttons/table headers.
    text = text.replace('color: "#FFFFFF"', 'color: "#FFFFFF"')
    text = text.replace('color: "#fff"', 'color: "#fff"')
    return text

for path in files:
    if not path.exists():
        print("missing", path)
        continue

    text = path.read_text(encoding="utf-8")
    text = force_c_palette(text)
    text = replace_color_literals(text)
    text = force_backgrounds(text)
    text = force_card_legibility(text)
    text = force_constants(text)
    text = fix_common_inline_text(text)

    path.write_text(text, encoding="utf-8")
    print("patched", path)