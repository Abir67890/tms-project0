from pathlib import Path
import re

FILES = [
    Path("src/modules/quality-ergonomics-sbm/QualityErgonomicsSBM.jsx"),
    Path("src/modules/quality-ergonomics-sbm/QualityErgonomicsOperationalProgram.jsx"),
]

# Old warm palette -> new executive palette
REPLACEMENTS = {
    # main backgrounds
    "#E3DCD2": "#020617",
    "#FBF7F0": "#07111F",
    "#F6EFE4": "#0F172A",
    "#FFFDF8": "#0B1628",
    "#FAF4EA": "#0B1628",
    "#F3E9DA": "#111827",
    "#F8FAFC": "#0F172A",
    "#F8FBFF": "#0F172A",
    "#FFFFFF": "#111827",
    "#ffffff": "#111827",
    "#fff": "#111827",

    # old warm browns
    "#100C0D": "#EAF2FF",
    "#120D0B": "#EAF2FF",
    "#15100C": "#EAF2FF",
    "#17110F": "#EAF2FF",
    "#211611": "#DDEBFF",
    "#30241F": "#DDEBFF",
    "#6B5B54": "#9FB0C8",
    "#735F54": "#9FB0C8",
    "#927C70": "#C8D6EA",
    "#9A8172": "#C8D6EA",

    # warm accents -> modern accents
    "#CC8B65": "#38BDF8",
    "#D18A63": "#38BDF8",
    "#B96F50": "#2563EB",
    "#B96A4E": "#2563EB",
    "#A75C3D": "#1E40AF",

    # surfaces/borders
    "#E8DFD2": "#1E293B",
    "#E6D6C3": "#1E293B",
    "#D7C8BA": "#334155",
    "#A99587": "#475569",
    "#E7DFD3": "#1E293B",

    # semantic colors
    "#DC2626": "#F43F5E",
    "#C92828": "#F43F5E",
    "#D97706": "#F59E0B",
    "#D17B0F": "#F59E0B",
    "#15803D": "#10B981",
    "#138A4A": "#10B981",
    "#2563EB": "#3B82F6",
    "#2457D6": "#3B82F6",
    "#0891B2": "#06B6D4",
    "#0E8AA8": "#06B6D4",
    "#7C3AED": "#8B5CF6",
    "#6E49C9": "#8B5CF6",

    # light SVG/status fills
    "#FEE2E2": "rgba(244,63,94,.18)",
    "#FEF2F2": "rgba(244,63,94,.14)",
    "#DBEAFE": "rgba(59,130,246,.18)",
    "#EFF6FF": "rgba(59,130,246,.14)",
    "#DCFCE7": "rgba(16,185,129,.18)",
    "#F0FDF4": "rgba(16,185,129,.14)",
    "#FEF3C7": "rgba(245,158,11,.18)",
    "#F1C7A8": "#94A3B8",
    "#D89B72": "#64748B",
    "#7C2D12": "#38BDF8",
    "#7F1D1D": "#FDA4AF",
    "#1E3A8A": "#BFDBFE",
    "#14532D": "#BBF7D0",
    "#78350F": "#FDE68A",
    "#4C1D95": "#DDD6FE",
    "#334155": "#C8D6EA",
}

def replace_palette(text: str) -> str:
    for a, b in REPLACEMENTS.items():
        text = text.replace(a, b)
    return text

def patch_colors_object(text: str) -> str:
    # Replace const C palette if present
    text = re.sub(
        r"const C = \{[\s\S]*?\};",
        '''const C = {
  ink: "#EAF2FF",
  deep: "#06111F",
  espresso: "#0B1628",
  muted: "#9FB0C8",
  soft: "#C8D6EA",
  paper: "#0F172A",
  cream: "#111827",
  sand: "#1E293B",
  pearl: "#F8FBFF",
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
  line: "rgba(148,163,184,.24)",
  glass: "rgba(15,23,42,.72)",
};''',
        text,
        count=1,
    )

    # Replace P or theme palette blocks conservatively if they include old colors.
    text = re.sub(
        r"(bg:\s*)[\"']#[A-Fa-f0-9]{6}[\"']",
        r'\1"#020617"',
        text,
    )
    text = re.sub(
        r"(surface:\s*)[\"']#[A-Fa-f0-9]{6}[\"']",
        r'\1"#0F172A"',
        text,
    )
    text = re.sub(
        r"(paper:\s*)[\"']#[A-Fa-f0-9]{6}[\"']",
        r'\1"#111827"',
        text,
    )
    text = re.sub(
        r"(ink:\s*)[\"']#[A-Fa-f0-9]{6}[\"']",
        r'\1"#EAF2FF"',
        text,
    )
    text = re.sub(
        r"(muted:\s*)[\"']#[A-Fa-f0-9]{6}[\"']",
        r'\1"#9FB0C8"',
        text,
    )
    text = re.sub(
        r"(line:\s*)[\"']#[A-Fa-f0-9]{6}[\"']",
        r'\1"rgba(148,163,184,.24)"',
        text,
    )
    return text

def patch_inline_backgrounds(text: str) -> str:
    # Replace big warm gradients with executive dark gradients.
    text = re.sub(
        r'"radial-gradient\(circle at [^"]*?linear-gradient\(135deg,[^"]*?\)"',
        '"radial-gradient(circle at 8% 0%, rgba(56,189,248,.22), transparent 31%), radial-gradient(circle at 92% 4%, rgba(16,185,129,.18), transparent 30%), radial-gradient(circle at 50% 100%, rgba(139,92,246,.12), transparent 36%), linear-gradient(135deg, #020617 0%, #07111F 38%, #0F172A 72%, #111827 100%)"',
        text,
    )

    # Common plain backgrounds
    text = re.sub(
        r'background:\s*"linear-gradient\(180deg,\s*#111827,\s*#111827\)"',
        'background: "linear-gradient(145deg, rgba(15,23,42,.88), rgba(30,41,59,.64))"',
        text,
    )

    text = re.sub(
        r'background:\s*"#111827"',
        'background: "rgba(15,23,42,.82)"',
        text,
    )

    text = re.sub(
        r'background:\s*"#0B1628"',
        'background: "rgba(15,23,42,.78)"',
        text,
    )

    return text

def patch_styles_constants(text: str) -> str:
    # Fix p/title/table/input styles if present
    text = re.sub(
        r"const pStyle = \{[\s\S]*?\};",
        '''const pStyle = {
  color: "#DDEBFF",
  lineHeight: 1.65,
  fontSize: 14,
};''',
        text,
        count=1,
    )

    text = re.sub(
        r"const titleStyle = \{[\s\S]*?\};",
        '''const titleStyle = {
  margin: "10px 0 12px",
  color: "#EAF2FF",
  fontSize: 24,
  fontWeight: 1000,
  letterSpacing: "-.05em",
};''',
        text,
        count=1,
    )

    text = re.sub(
        r"const tdStyle = \{[\s\S]*?\};",
        '''const tdStyle = {
  border: "1px solid rgba(148,163,184,.24)",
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
        r"const thStyle = \{[\s\S]*?\};",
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
        r"const inputStyle = \{[\s\S]*?\};",
        '''const inputStyle = {
  width: "100%",
  border: "1px solid rgba(148,163,184,.24)",
  borderRadius: 14,
  padding: "10px 12px",
  outline: "none",
  color: "#EAF2FF",
  background: "rgba(15,23,42,.78)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,.06)",
};''',
        text,
        count=1,
    )

    return text

def patch_svg_text_and_strokes(text: str) -> str:
    # SVG text colors
    text = text.replace('fill="#EAF2FF"', 'fill="#EAF2FF"')
    text = text.replace('fill="#111827"', 'fill="#EAF2FF"')
    text = text.replace('fill="#0F172A"', 'fill="#DDEBFF"')
    text = text.replace('stroke="#EAF2FF"', 'stroke="#EAF2FF"')
    text = text.replace('stroke="#111827"', 'stroke="#EAF2FF"')
    text = text.replace('stroke="#0F172A"', 'stroke="#EAF2FF"')
    return text

for path in FILES:
    if not path.exists():
        print("SKIP missing", path)
        continue

    text = path.read_text(encoding="utf-8")
    text = patch_colors_object(text)
    text = replace_palette(text)
    text = patch_inline_backgrounds(text)
    text = patch_styles_constants(text)
    text = patch_svg_text_and_strokes(text)

    # Ensure the top section wrapper uses dark readable color if it is the main component.
    text = text.replace('color: C.ink,', 'color: C.ink,')
    text = text.replace('color: "#0f172a"', 'color: "#DDEBFF"')
    text = text.replace('color: "#1e293b"', 'color: "#DDEBFF"')
    text = text.replace('color: "#475569"', 'color: "#9FB0C8"')
    text = text.replace('color: "#64748b"', 'color: "#9FB0C8"')

    path.write_text(text, encoding="utf-8")
    print("patched", path)