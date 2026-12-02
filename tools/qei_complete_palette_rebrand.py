from pathlib import Path
import re

path = Path("src/modules/quality-ergonomics-sbm/QualityErgonomicsOperationalProgram.jsx")
text = path.read_text(encoding="utf-8")

# 1) Replace whole palette with a modern executive palette.
text = re.sub(
    r"const C = \{[\s\S]*?\};",
    '''const C = {
  ink: "#EAF2FF",
  deep: "#06111F",
  espresso: "#0B1628",
  muted: "#9FB0C8",
  soft: "#C8D6EA",
  paper: "#F8FBFF",
  cream: "#EDF4FF",
  sand: "#DDEBFF",
  pearl: "#FFFFFF",
  rose: "#38BDF8",
  clay: "#2563EB",
  copper: "#1E40AF",
  blue: "#3B82F6",
  cyan: "#06B6D4",
  green: "#10B981",
  mint: "#14B8A6",
  amber: "#F59E0B",
  red: "#F43F5E",
  violet: "#8B5CF6",
  line: "rgba(148,163,184,.22)",
  glass: "rgba(15,23,42,.72)",
};''',
    text,
    count=1,
)

# 2) Replace old warm page background by dark sapphire executive background.
old_backgrounds = [
    '"radial-gradient(circle at 6% 2%, rgba(209,138,99,.32), transparent 30%), radial-gradient(circle at 88% 0%, rgba(36,87,214,.16), transparent 28%), radial-gradient(circle at 50% 100%, rgba(15,118,110,.10), transparent 36%), linear-gradient(135deg, #FFFDF8 0%, #F3E9DA 42%, #FAF4EA 72%, #FFFFFF 100%)"',
    '"radial-gradient(circle at 7% 3%, rgba(204,139,101,.26), transparent 32%), radial-gradient(circle at 92% 6%, rgba(37,99,235,.13), transparent 30%), linear-gradient(135deg, #FBF7F0 0%, #F6EFE4 48%, #FFFDF8 100%)"',
    '"radial-gradient(circle at 7% 3%, rgba(204,139,101,.24), transparent 32%), radial-gradient(circle at 92% 6%, rgba(37,99,235,.12), transparent 30%), linear-gradient(135deg, #FBF7F0 0%, #F6EFE4 48%, #FFFDF8 100%)"',
]
new_background = '"radial-gradient(circle at 8% 0%, rgba(56,189,248,.22), transparent 31%), radial-gradient(circle at 92% 4%, rgba(16,185,129,.18), transparent 30%), radial-gradient(circle at 50% 100%, rgba(139,92,246,.12), transparent 36%), linear-gradient(135deg, #020617 0%, #07111F 38%, #0F172A 72%, #111827 100%)"'

for old in old_backgrounds:
    text = text.replace(old, new_background)

# 3) Replace Card visual style to dark glass instead of warm paper.
text = re.sub(
    r'background:\s*\n\s*"linear-gradient\(145deg, rgba\(255,253,248,\.96\), rgba\(250,244,234,\.82\)\)",',
    'background:\\n          "linear-gradient(145deg, rgba(15,23,42,.86), rgba(30,41,59,.62))",',
    text,
)

text = re.sub(
    r'background:\s*\n\s*tone === "danger"\s*\?\s*"linear-gradient\(180deg,#fff,#fff1f2\)"\s*:\s*tone === "blue"\s*\?\s*"linear-gradient\(180deg,#fff,#eff6ff\)"\s*:\s*tone === "green"\s*\?\s*"linear-gradient\(180deg,#fff,#f0fdf4\)"\s*:\s*"linear-gradient\(180deg,rgba\(255,255,255,\.95\),rgba\(255,255,255,\.78\)\)"',
    'background:\\n          tone === "danger"\\n            ? "linear-gradient(145deg, rgba(127,29,29,.62), rgba(15,23,42,.82))"\\n            : tone === "blue"\\n              ? "linear-gradient(145deg, rgba(30,64,175,.64), rgba(15,23,42,.82))"\\n              : tone === "green"\\n                ? "linear-gradient(145deg, rgba(6,95,70,.64), rgba(15,23,42,.82))"\\n                : "linear-gradient(145deg, rgba(15,23,42,.88), rgba(30,41,59,.64))"',
    text,
)

# 4) Improve card borders/shadows for dark theme.
text = text.replace(
    'boxShadow: "0 24px 76px rgba(16,12,13,.11)",',
    'boxShadow: "0 24px 80px rgba(0,0,0,.34), inset 0 1px 0 rgba(255,255,255,.08)",'
)

text = text.replace(
    'boxShadow:\n          `0 26px 80px rgba(21,16,12,.12), 0 0 0 1px rgba(255,255,255,.5) inset, 0 18px 50px ${glow}`,',
    'boxShadow:\\n          `0 26px 90px rgba(0,0,0,.38), 0 0 0 1px rgba(255,255,255,.08) inset, 0 18px 50px ${glow}`,'
)

# 5) Replace warm text colors with ice text colors.
text = text.replace('color: C.deep,', 'color: C.ink,')
text = text.replace('color: "#30241F"', 'color: "#DDEBFF"')
text = text.replace('color: "#15100C"', 'color: "#EAF2FF"')
text = text.replace('fill="#15100C"', 'fill="#EAF2FF"')
text = text.replace('fill="#100C0D"', 'fill="#EAF2FF"')
text = text.replace('fill="#735F54"', 'fill="#9FB0C8"')
text = text.replace('stroke="#120D0B"', 'stroke="#EAF2FF"')
text = text.replace('stroke="#100C0D"', 'stroke="#EAF2FF"')

# 6) Replace warm surface colors in SVG and inputs.
replacements = {
    "#FFFDF8": "#0F172A",
    "#F3E9DA": "#111827",
    "#FAF4EA": "#0B1628",
    "#E7DFD3": "#1E293B",
    "#D7C8BA": "rgba(148,163,184,.28)",
    "#FEE2E2": "rgba(244,63,94,.18)",
    "#FEF2F2": "rgba(244,63,94,.14)",
    "#DBEAFE": "rgba(59,130,246,.18)",
    "#EFF6FF": "rgba(59,130,246,.14)",
    "#7F1D1D": "#FDA4AF",
    "#334155": "#C8D6EA",
}
for a, b in replacements.items():
    text = text.replace(a, b)

# 7) Update input style from paper to dark input.
text = re.sub(
    r'const inputStyle = \{[\s\S]*?\};',
    '''const inputStyle = {
  width: "100%",
  border: `1px solid ${C.line}`,
  borderRadius: 14,
  padding: "10px 12px",
  outline: "none",
  color: C.ink,
  background: "rgba(15,23,42,.78)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,.06)",
};''',
    text,
    count=1,
)

# 8) Update main text/helper styles.
text = re.sub(
    r'const pStyle = \{[\s\S]*?\};',
    '''const pStyle = {
  color: "#DDEBFF",
  lineHeight: 1.65,
  fontSize: 14,
};''',
    text,
    count=1,
)

text = re.sub(
    r'const titleStyle = \{[\s\S]*?\};',
    '''const titleStyle = {
  margin: "10px 0 12px",
  color: C.ink,
  fontSize: 24,
  fontWeight: 1000,
  letterSpacing: "-.05em",
};''',
    text,
    count=1,
)

text = re.sub(
    r'const tdStyle = \{[\s\S]*?\};',
    '''const tdStyle = {
  border: `1px solid ${C.line}`,
  padding: 10,
  verticalAlign: "top",
  wordBreak: "break-word",
  color: "#DDEBFF",
  background: "rgba(15,23,42,.38)",
};''',
    text,
    count=1,
)

text = re.sub(
    r'const thStyle = \{[\s\S]*?\};',
    '''const thStyle = {
  background: "linear-gradient(135deg, #020617, #1E3A8A)",
  color: "#F8FBFF",
  textAlign: "left",
  padding: 10,
  fontWeight: 950,
};''',
    text,
    count=1,
)

text = re.sub(
    r'const smallStyle = \{[\s\S]*?\};',
    '''const smallStyle = {
  display: "block",
  marginTop: 4,
  color: C.muted,
  fontSize: 11,
};''',
    text,
    count=1,
)

text = re.sub(
    r'const fieldLabelStyle = \{[\s\S]*?\};',
    '''const fieldLabelStyle = {
  color: C.soft,
  fontSize: 10,
  fontWeight: 950,
  letterSpacing: ".1em",
  textTransform: "uppercase",
};''',
    text,
    count=1,
)

# 9) Header paragraph and main title colors
text = text.replace('color: C.rose,', 'color: C.cyan,')
text = text.replace('color: C.muted, lineHeight: 1.75', 'color: C.soft, lineHeight: 1.75')
text = text.replace('color: C.muted, lineHeight: 1.7', 'color: C.soft, lineHeight: 1.7')

# 10) Make nav light buttons dark glass instead of white.
text = text.replace(
    ': "rgba(255,255,255,.72)";',
    ': "rgba(15,23,42,.72)";'
)
text = text.replace(
    'color: active || tone !== "default" ? "#fff" : C.ink,',
    'color: active || tone !== "default" ? "#fff" : C.soft,'
)

path.write_text(text, encoding="utf-8")
print("Complete palette rebrand applied:", path)