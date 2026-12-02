from pathlib import Path
import re
from datetime import datetime

ROOT = Path.cwd()
FILE = ROOT / "src" / "modules" / "quality-ergonomics-sbm" / "QualityErgonomicsSBM.jsx"

if not FILE.exists():
    raise SystemExit(f"Fichier introuvable: {FILE}")

text = FILE.read_text(encoding="utf-8")
original = text

backup = FILE.with_suffix(FILE.suffix + f".backup_human_center_uiux_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
backup.write_text(text, encoding="utf-8")


def find_function_range(src: str, name: str):
    pattern = re.compile(rf"function\s+{re.escape(name)}\s*\([^)]*\)\s*\{{")
    m = pattern.search(src)
    if not m:
        return None

    start = m.start()
    brace = src.find("{", m.end() - 1)
    depth = 0
    i = brace
    in_string = None
    escape = False
    in_line_comment = False
    in_block_comment = False

    while i < len(src):
        ch = src[i]
        nxt = src[i + 1] if i + 1 < len(src) else ""

        if in_line_comment:
            if ch == "\n":
                in_line_comment = False
            i += 1
            continue

        if in_block_comment:
            if ch == "*" and nxt == "/":
                in_block_comment = False
                i += 2
                continue
            i += 1
            continue

        if in_string:
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == in_string:
                in_string = None
            i += 1
            continue

        if ch == "/" and nxt == "/":
            in_line_comment = True
            i += 2
            continue

        if ch == "/" and nxt == "*":
            in_block_comment = True
            i += 2
            continue

        if ch in ["'", '"', "`"]:
            in_string = ch
            i += 1
            continue

        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                return start, i + 1

        i += 1

    return None


def replace_function(src: str, name: str, replacement: str):
    rng = find_function_range(src, name)
    if not rng:
        print(f"SKIP: function {name} non trouvée")
        return src

    a, b = rng
    print(f"OK: remplacement function {name}")
    return src[:a] + replacement.strip() + "\n\n" + src[b:]


premium_theme = r'''
const premiumVisual = {
  ink: "#06101f",
  text: "#0f172a",
  soft: "#1e293b",
  muted: "#334155",
  sub: "#475569",
  line: "#94a3b8",

  bg: "linear-gradient(180deg, #f8fafc 0%, #eef2ff 52%, #f8fafc 100%)",
  panel: "linear-gradient(180deg, rgba(255,255,255,0.99) 0%, rgba(248,250,252,0.98) 100%)",
  card: "linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)",
  textile:
    "repeating-linear-gradient(90deg, rgba(15,23,42,0.045) 0px, rgba(15,23,42,0.045) 1px, transparent 1px, transparent 10px), repeating-linear-gradient(0deg, rgba(15,23,42,0.035) 0px, rgba(15,23,42,0.035) 1px, transparent 1px, transparent 12px), linear-gradient(135deg, #ffffff 0%, #eff6ff 55%, #eef2ff 100%)",

  blue: "#1d4ed8",
  cyan: "#0e7490",
  green: "#15803d",
  amber: "#b45309",
  red: "#b91c1c",
  purple: "#6d28d9",
};

function HumanBadge({ children, tone = "blue" }) {
  const palette = {
    blue: ["#dbeafe", "#1d4ed8", "#bfdbfe"],
    cyan: ["#cffafe", "#0e7490", "#a5f3fc"],
    green: ["#dcfce7", "#15803d", "#bbf7d0"],
    amber: ["#fef3c7", "#b45309", "#fde68a"],
    red: ["#fee2e2", "#b91c1c", "#fecaca"],
    purple: ["#ede9fe", "#6d28d9", "#ddd6fe"],
    slate: ["#e2e8f0", "#334155", "#cbd5e1"],
  };

  const [bg, color, border] = palette[tone] || palette.blue;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "7px 11px",
        borderRadius: 999,
        background: bg,
        color,
        border: `1px solid ${border}`,
        fontSize: 11,
        fontWeight: 950,
        letterSpacing: "0.055em",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        boxShadow: "0 6px 18px rgba(15, 23, 42, 0.08)",
      }}
    >
      {children}
    </span>
  );
}

function HumanMetricCard({ label, value, detail, tone = "blue" }) {
  const colors = {
    blue: "#1d4ed8",
    green: "#15803d",
    amber: "#b45309",
    red: "#b91c1c",
    purple: "#6d28d9",
    cyan: "#0e7490",
  };
  const color = colors[tone] || colors.blue;

  return (
    <div
      style={{
        padding: 15,
        borderRadius: 22,
        background: "#ffffff",
        border: "1px solid rgba(15,23,42,0.10)",
        boxShadow: "0 16px 36px rgba(15,23,42,0.08)",
      }}
    >
      <p
        style={{
          margin: 0,
          color: "#475569",
          fontSize: 11,
          fontWeight: 950,
          letterSpacing: "0.065em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </p>
      <p
        style={{
          margin: "6px 0 2px",
          color,
          fontSize: 25,
          fontWeight: 950,
          letterSpacing: "-0.045em",
          lineHeight: 1,
        }}
      >
        {value}
      </p>
      {detail ? (
        <p
          style={{
            margin: 0,
            color: "#334155",
            fontSize: 12.5,
            lineHeight: 1.45,
            fontWeight: 700,
          }}
        >
          {detail}
        </p>
      ) : null}
    </div>
  );
}

function PremiumVisualShell({ title, subtitle, children, aside }) {
  return (
    <Card>
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          borderRadius: 32,
          padding: 24,
          background: premiumVisual.panel,
          border: "1px solid rgba(15,23,42,0.12)",
          boxShadow:
            "0 26px 70px rgba(15,23,42,0.13), inset 0 1px 0 rgba(255,255,255,0.95)",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 16% 0%, rgba(29,78,216,0.14), transparent 36%), radial-gradient(circle at 86% 4%, rgba(21,128,61,0.12), transparent 34%), linear-gradient(180deg, rgba(255,255,255,0.32), transparent)",
            pointerEvents: "none",
          }}
        />

        <div style={{ position: "relative", zIndex: 1 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 18,
              alignItems: "flex-start",
              marginBottom: 20,
            }}
          >
            <div style={{ maxWidth: 860 }}>
              <h3
                style={{
                  margin: 0,
                  color: "#06101f",
                  fontSize: 24,
                  fontWeight: 950,
                  letterSpacing: "-0.055em",
                  lineHeight: 1.08,
                }}
              >
                {title}
              </h3>
              {subtitle ? (
                <p
                  style={{
                    margin: "8px 0 0",
                    color: "#1e293b",
                    fontSize: 14,
                    lineHeight: 1.6,
                    fontWeight: 700,
                  }}
                >
                  {subtitle}
                </p>
              ) : null}
            </div>
            {aside}
          </div>

          {children}
        </div>
      </div>
    </Card>
  );
}
'''

# Replace existing premium theme/helpers if present
text = re.sub(
    r"const\s+premiumVisual\s*=\s*\{[\s\S]*?\};\s*function\s+PremiumVisualShell\s*\([^)]*\)\s*\{[\s\S]*?\n\}",
    premium_theme.strip(),
    text,
    count=1,
)

if "function HumanBadge(" not in text:
    insert_at = text.find("function Roadmap(")
    if insert_at == -1:
        insert_at = text.find("function TextileWorkstationSchema(")
    if insert_at == -1:
        insert_at = 0
    text = text[:insert_at] + premium_theme.strip() + "\n\n" + text[insert_at:]


center_human_twin = r'''
function TextileWorkstationSchema({ selected }) {
  const active = selected || {
    name: "Dimension incorrecte",
    station: "Coupe textile",
    body: "Dos · épaules · poignets",
    method: "Ajustements répétés, contrôle dimensionnel tardif et manipulation de tissu lourd",
    sev: 82,
    freq: 74,
  };

  return (
    <PremiumVisualShell
      title="Visual twin centré humain · Poste textile SBM"
      subtitle="Vue ergonomique centrée sur l’opérateur : le corps devient le repère principal, puis les contraintes poste, tissu, geste réel et qualité sont projetées autour de lui."
      aside={<HumanBadge tone="blue">Human-centered UX</HumanBadge>}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "260px minmax(520px, 1fr) 260px",
          gap: 18,
          alignItems: "stretch",
        }}
      >
        <div style={{ display: "grid", gap: 12 }}>
          <HumanMetricCard label="Défaut actif" value={active.name || "Dimension"} detail={active.station || "Coupe textile"} tone="red" />
          <HumanMetricCard label="Fréquence" value={`${active.freq || 74}%`} detail="Exposition répétée sur cycle réel" tone="amber" />
          <HumanMetricCard label="Gravité" value={`${active.sev || 82}/100`} detail="Impact TMS prioritaire" tone="red" />
        </div>

        <div
          style={{
            position: "relative",
            minHeight: 570,
            borderRadius: 34,
            overflow: "hidden",
            background:
              "linear-gradient(180deg, #e0f2fe 0%, #f8fafc 45%, #e2e8f0 100%)",
            border: "1px solid rgba(15,23,42,0.14)",
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,0.9), 0 24px 60px rgba(15,23,42,0.14)",
          }}
        >
          <svg viewBox="0 0 900 650" style={{ width: "100%", height: "100%", display: "block" }}>
            <defs>
              <linearGradient id="humanFloor" x1="0" x2="1">
                <stop offset="0%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#94a3b8" />
              </linearGradient>

              <linearGradient id="tableReal" x1="0" x2="1">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="52%" stopColor="#f1f5f9" />
                <stop offset="100%" stopColor="#dbeafe" />
              </linearGradient>

              <pattern id="realFabric" width="20" height="20" patternUnits="userSpaceOnUse">
                <rect width="20" height="20" fill="#bfdbfe" />
                <path d="M0 5H20M0 15H20M5 0V20M15 0V20" stroke="#2563eb" strokeWidth="1" opacity="0.5" />
              </pattern>

              <filter id="strongShadow" x="-40%" y="-40%" width="180%" height="180%">
                <feDropShadow dx="0" dy="22" stdDeviation="14" floodColor="#0f172a" floodOpacity="0.26" />
              </filter>

              <radialGradient id="redHot">
                <stop offset="0%" stopColor="#ef4444" stopOpacity="0.75" />
                <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
              </radialGradient>

              <radialGradient id="amberHot">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect x="0" y="0" width="900" height="650" rx="34" fill="#eef6ff" />
            <path d="M80 455 L820 455 L900 610 L0 610 Z" fill="url(#humanFloor)" opacity="0.9" />

            <path d="M92 260 L808 260 L858 430 L42 430 Z" fill="url(#tableReal)" stroke="#475569" strokeWidth="2" filter="url(#strongShadow)" />
            <path d="M132 284 L770 284 L818 405 L80 405 Z" fill="url(#realFabric)" stroke="#1d4ed8" strokeWidth="2" />
            <path d="M150 320 C255 292, 385 348, 520 318 C640 292, 720 350, 805 322" fill="none" stroke="#1d4ed8" strokeWidth="5" opacity="0.45" />
            <path d="M170 356 C285 334, 404 384, 536 356 C650 334, 724 384, 800 360" fill="none" stroke="#1d4ed8" strokeWidth="4" opacity="0.32" />

            <rect x="126" y="430" width="32" height="130" rx="10" fill="#475569" />
            <rect x="738" y="430" width="32" height="130" rx="10" fill="#475569" />
            <rect x="430" y="430" width="38" height="145" rx="10" fill="#475569" />

            <g filter="url(#strongShadow)">
              <ellipse cx="450" cy="570" rx="126" ry="24" fill="rgba(15,23,42,0.25)" />
              <circle cx="450" cy="118" r="38" fill="#f1c7a8" stroke="#7c2d12" strokeWidth="2" />
              <path d="M412 103 C424 58, 480 58, 492 103 C470 88, 436 88, 412 103Z" fill="#111827" />
              <path d="M420 164 C392 205, 385 292, 402 350 C420 383, 482 383, 500 350 C515 292, 508 205, 480 164 Z" fill="#1e40af" stroke="#0f172a" strokeWidth="2" />
              <path d="M407 198 C348 222, 307 274, 270 330" stroke="#f1c7a8" strokeWidth="20" strokeLinecap="round" fill="none" />
              <path d="M493 198 C552 222, 592 274, 631 330" stroke="#f1c7a8" strokeWidth="20" strokeLinecap="round" fill="none" />
              <circle cx="270" cy="330" r="14" fill="#f1c7a8" stroke="#7c2d12" strokeWidth="1.5" />
              <circle cx="631" cy="330" r="14" fill="#f1c7a8" stroke="#7c2d12" strokeWidth="1.5" />
              <path d="M425 350 L394 500" stroke="#1e3a8a" strokeWidth="25" strokeLinecap="round" />
              <path d="M475 350 L510 500" stroke="#1e3a8a" strokeWidth="25" strokeLinecap="round" />
              <path d="M374 512 H426" stroke="#0f172a" strokeWidth="16" strokeLinecap="round" />
              <path d="M492 512 H548" stroke="#0f172a" strokeWidth="16" strokeLinecap="round" />
            </g>

            <ellipse cx="450" cy="168" rx="78" ry="45" fill="url(#amberHot)" />
            <ellipse cx="392" cy="214" rx="70" ry="48" fill="url(#redHot)" />
            <ellipse cx="508" cy="214" rx="70" ry="48" fill="url(#redHot)" />
            <ellipse cx="450" cy="305" rx="94" ry="76" fill="url(#redHot)" />
            <ellipse cx="270" cy="330" rx="44" ry="34" fill="url(#amberHot)" />
            <ellipse cx="631" cy="330" rx="44" ry="34" fill="url(#amberHot)" />

            {[
              [450, 165, 690, 92, "Cou / épaules", "#b91c1c"],
              [450, 305, 696, 162, "Dos / flexion", "#b91c1c"],
              [270, 330, 72, 142, "Main gauche", "#b45309"],
              [631, 330, 682, 236, "Main droite", "#b45309"],
              [450, 406, 92, 250, "Posture debout", "#1d4ed8"],
            ].map(([x1, y1, x2, y2, label, color]) => (
              <g key={label}>
                <path d={`M${x1} ${y1} C${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}`} fill="none" stroke={color} strokeWidth="2.5" strokeDasharray="6 6" />
                <circle cx={x1} cy={y1} r="7" fill={color} stroke="#fff" strokeWidth="3" />
                <rect x={x2 - 6} y={y2 - 20} width="150" height="40" rx="20" fill="#ffffff" stroke="#cbd5e1" />
                <text x={x2 + 16} y={y2 + 5} fill="#0f172a" fontSize="13" fontWeight="950">{label}</text>
              </g>
            ))}

            <g>
              <rect x="286" y="28" width="328" height="54" rx="27" fill="#ffffff" stroke="#cbd5e1" />
              <text x="450" y="51" textAnchor="middle" fill="#0f172a" fontSize="14" fontWeight="950">Opérateur au centre du diagnostic</text>
              <text x="450" y="69" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="800">qualité · geste réel · charge textile · TMS</text>
            </g>
          </svg>
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          <HumanMetricCard label="Zone critique" value={active.body || "Dos · épaules"} detail="Contraintes visibles autour du corps" tone="purple" />
          <HumanMetricCard label="Méthode" value="5M réel" detail={active.method || "Geste réel + variabilité textile"} tone="blue" />
          <HumanMetricCard label="Action UX" value="Prioriser" detail="Mettre en avant les contraintes humaines avant les statistiques" tone="green" />
        </div>
      </div>
    </PremiumVisualShell>
  );
}
'''

center_body_map = r'''
function BodyMap({ selected }) {
  const active = selected || {
    name: "Dimension incorrecte",
    station: "Coupe textile",
  };

  const zones = [
    ["Cou", 64, "#b45309", "Flexion / orientation tête"],
    ["Épaules", 88, "#b91c1c", "Élévation bras / portée"],
    ["Dos", 91, "#b91c1c", "Flexion tronc / maintien"],
    ["Poignet · main", 82, "#c2410c", "Précision / déviation"],
    ["Genoux", 48, "#1d4ed8", "Appui / station debout"],
  ];

  return (
    <PremiumVisualShell
      title="Body map centrée humain · exposition biomécanique"
      subtitle="Le corps est placé au centre, avec des callouts lisibles et des barres de risque segmentaire pour décider rapidement où agir."
      aside={<HumanBadge tone="red">Human risk map</HumanBadge>}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "300px minmax(360px, 1fr) 300px",
          gap: 18,
          alignItems: "center",
        }}
      >
        <div style={{ display: "grid", gap: 12 }}>
          {zones.slice(0, 3).map(([zone, score, color, cause]) => (
            <div
              key={zone}
              style={{
                padding: 16,
                borderRadius: 24,
                background: "#ffffff",
                border: "1px solid rgba(15,23,42,0.10)",
                boxShadow: "0 14px 32px rgba(15,23,42,0.08)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <strong style={{ color: "#0f172a", fontSize: 15 }}>{zone}</strong>
                <strong style={{ color, fontSize: 16 }}>{score}/100</strong>
              </div>
              <p style={{ margin: "5px 0 10px", color: "#334155", fontSize: 12.5, fontWeight: 750 }}>{cause}</p>
              <div style={{ height: 12, borderRadius: 999, background: "#e2e8f0", overflow: "hidden" }}>
                <div style={{ width: `${score}%`, height: "100%", borderRadius: 999, background: `linear-gradient(90deg, ${color}, #0f172a)` }} />
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            position: "relative",
            minHeight: 560,
            borderRadius: 36,
            padding: 18,
            background:
              "radial-gradient(circle at 50% 20%, rgba(239,68,68,0.12), transparent 28%), linear-gradient(180deg, #ffffff 0%, #f8fafc 55%, #e2e8f0 100%)",
            border: "1px solid rgba(15,23,42,0.14)",
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,0.9), 0 24px 60px rgba(15,23,42,0.12)",
          }}
        >
          <svg viewBox="0 0 420 560" style={{ width: "100%", height: "100%", display: "block" }}>
            <defs>
              <filter id="bodyCentralShadow" x="-40%" y="-40%" width="180%" height="180%">
                <feDropShadow dx="0" dy="18" stdDeviation="12" floodColor="#0f172a" floodOpacity="0.24" />
              </filter>

              <radialGradient id="bodyRed">
                <stop offset="0%" stopColor="#ef4444" stopOpacity="0.75" />
                <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
              </radialGradient>

              <radialGradient id="bodyAmber">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect x="18" y="18" width="384" height="524" rx="36" fill="rgba(255,255,255,0.55)" stroke="#cbd5e1" />
            <ellipse cx="210" cy="508" rx="112" ry="22" fill="rgba(15,23,42,0.18)" />

            <g filter="url(#bodyCentralShadow)">
              <circle cx="210" cy="76" r="38" fill="#f1c7a8" stroke="#7c2d12" strokeWidth="2" />
              <path d="M172 62 C188 28, 234 28, 248 64 C228 50, 192 50, 172 62Z" fill="#111827" />
              <path d="M178 130 C150 176, 143 270, 162 337 C177 372, 243 372, 258 337 C277 270, 270 176, 242 130 Z" fill="#1e40af" stroke="#0f172a" strokeWidth="2" />
              <path d="M164 164 C118 190, 94 244, 82 315" stroke="#f1c7a8" strokeWidth="22" strokeLinecap="round" fill="none" />
              <path d="M256 164 C302 190, 326 244, 338 315" stroke="#f1c7a8" strokeWidth="22" strokeLinecap="round" fill="none" />
              <circle cx="82" cy="315" r="15" fill="#f1c7a8" stroke="#7c2d12" strokeWidth="1.5" />
              <circle cx="338" cy="315" r="15" fill="#f1c7a8" stroke="#7c2d12" strokeWidth="1.5" />
              <path d="M184 337 L160 476" stroke="#1e3a8a" strokeWidth="26" strokeLinecap="round" />
              <path d="M236 337 L262 476" stroke="#1e3a8a" strokeWidth="26" strokeLinecap="round" />
            </g>

            <ellipse cx="210" cy="124" rx="72" ry="42" fill="url(#bodyAmber)" />
            <ellipse cx="164" cy="168" rx="68" ry="44" fill="url(#bodyRed)" />
            <ellipse cx="256" cy="168" rx="68" ry="44" fill="url(#bodyRed)" />
            <ellipse cx="210" cy="265" rx="94" ry="86" fill="url(#bodyRed)" />
            <ellipse cx="82" cy="315" rx="46" ry="34" fill="url(#bodyAmber)" />
            <ellipse cx="338" cy="315" rx="46" ry="34" fill="url(#bodyAmber)" />
            <ellipse cx="160" cy="414" rx="38" ry="34" fill="url(#bodyAmber)" opacity="0.45" />
            <ellipse cx="262" cy="414" rx="38" ry="34" fill="url(#bodyAmber)" opacity="0.45" />

            <text x="210" y="42" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="950">Carte corporelle opérateur</text>
            <text x="210" y="528" textAnchor="middle" fill="#334155" fontSize="12" fontWeight="850">
              Défaut actif : {active.name || "Dimension incorrecte"}
            </text>
          </svg>
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          {zones.slice(3).map(([zone, score, color, cause]) => (
            <div
              key={zone}
              style={{
                padding: 16,
                borderRadius: 24,
                background: "#ffffff",
                border: "1px solid rgba(15,23,42,0.10)",
                boxShadow: "0 14px 32px rgba(15,23,42,0.08)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <strong style={{ color: "#0f172a", fontSize: 15 }}>{zone}</strong>
                <strong style={{ color, fontSize: 16 }}>{score}/100</strong>
              </div>
              <p style={{ margin: "5px 0 10px", color: "#334155", fontSize: 12.5, fontWeight: 750 }}>{cause}</p>
              <div style={{ height: 12, borderRadius: 999, background: "#e2e8f0", overflow: "hidden" }}>
                <div style={{ width: `${score}%`, height: "100%", borderRadius: 999, background: `linear-gradient(90deg, ${color}, #0f172a)` }} />
              </div>
            </div>
          ))}

          <div
            style={{
              padding: 16,
              borderRadius: 24,
              background: "linear-gradient(135deg, #fee2e2, #ffffff)",
              border: "1px solid #fecaca",
              boxShadow: "0 14px 32px rgba(185,28,28,0.10)",
            }}
          >
            <HumanBadge tone="red">Décision terrain</HumanBadge>
            <p style={{ margin: "10px 0 0", color: "#7f1d1d", fontSize: 13.5, lineHeight: 1.55, fontWeight: 850 }}>
              Prioriser l’action sur dos, épaules et poignets : ce sont les zones qui combinent précision textile, portée bras et maintien postural.
            </p>
          </div>
        </div>
      </div>
    </PremiumVisualShell>
  );
}
'''

roadmap_uiux = r'''
function Roadmap() {
  const steps = [
    ["01", "Define", "Défaut + poste", "Identifier le défaut qualité, le poste réel, l’opérateur exposé et la zone corporelle sollicitée.", "#1d4ed8"],
    ["02", "Measure", "Fréq. + gravité", "Mesurer fréquence, gravité, répétition, durée d’exposition et impact sur le cycle.", "#0e7490"],
    ["03", "Analyze", "5M + geste réel", "Relier matière, méthode, machine, milieu et geste réel pour expliquer le défaut et la contrainte.", "#6d28d9"],
    ["04", "Improve", "Action poste", "Tester gabarit, support, réglage, flux ou standard visuel avec preuve terrain.", "#15803d"],
    ["05", "Control", "Standard + ROI", "Stabiliser avec contrôle visuel, indicateurs simples, suivi opérateur et retour prévention.", "#b45309"],
  ];

  return (
    <PremiumVisualShell
      title="PDCA × DMAIC · Roadmap visuelle de maîtrise"
      subtitle="Roadmap plus lisible : chaque étape indique clairement quoi observer, quoi mesurer et quoi décider sur le terrain."
      aside={<HumanBadge tone="green">UX lisible</HumanBadge>}
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(150px, 1fr))", gap: 14 }}>
        {steps.map(([n, name, label, detail, color], i) => (
          <div
            key={name}
            style={{
              position: "relative",
              minHeight: 205,
              padding: 17,
              borderRadius: 26,
              background: "#ffffff",
              border: "1px solid rgba(15,23,42,0.12)",
              boxShadow: "0 18px 42px rgba(15,23,42,0.10)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `radial-gradient(circle at 80% 0%, ${color}22, transparent 42%)`,
              }}
            />

            <div style={{ position: "relative", zIndex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 18,
                    display: "grid",
                    placeItems: "center",
                    color: "#ffffff",
                    background: `linear-gradient(135deg, ${color}, #0f172a)`,
                    boxShadow: `0 14px 26px ${color}44`,
                    fontSize: 17,
                    fontWeight: 950,
                  }}
                >
                  {name[0]}
                </div>
                <span style={{ color, fontSize: 25, fontWeight: 950, letterSpacing: "-0.05em" }}>{n}</span>
              </div>

              <h4 style={{ margin: 0, color: "#06101f", fontSize: 19, fontWeight: 950 }}>{name}</h4>
              <p
                style={{
                  margin: "5px 0 11px",
                  color,
                  fontSize: 12,
                  fontWeight: 950,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                {label}
              </p>
              <p style={{ margin: 0, color: "#334155", fontSize: 12.5, lineHeight: 1.58, fontWeight: 750 }}>
                {detail}
              </p>
            </div>

            {i < steps.length - 1 ? (
              <div
                style={{
                  position: "absolute",
                  right: -17,
                  top: "50%",
                  width: 34,
                  height: 34,
                  transform: "translateY(-50%) rotate(45deg)",
                  background: "#ffffff",
                  borderTop: "1px solid rgba(15,23,42,0.12)",
                  borderRight: "1px solid rgba(15,23,42,0.12)",
                  zIndex: 2,
                }}
              />
            ) : null}
          </div>
        ))}
      </div>
    </PremiumVisualShell>
  );
}
'''

# Replace core visual functions
text = replace_function(text, "TextileWorkstationSchema", center_human_twin)
text = replace_function(text, "Roadmap", roadmap_uiux)

# Replace body map under possible function names
body_names = ["BodyMap", "BodyExposureMap", "BiomechanicalBodyMap", "BodyExposure"]
for name in body_names:
    if f"function {name}(" in text:
        replacement = center_body_map.replace("function BodyMap(", f"function {name}(")
        text = replace_function(text, name, replacement)
        break

# Strong readability cleanup
readability_replacements = {
    'rgba(16, 26, 45, 0.58)': '#334155',
    'rgba(16, 26, 45, 0.62)': '#334155',
    'rgba(16, 26, 45, 0.72)': '#1e293b',
    'rgba(16, 26, 45, 0.78)': '#1e293b',
    'rgba(255, 255, 255, 0.65)': '#f8fafc',
    'rgba(255, 255, 255, 0.72)': '#f8fafc',
    '#94a3b8': '#475569',
    '#9ca3af': '#4b5563',
    '#a8b3c7': '#475569',
    '#9fb3d9': '#334155',
    '#94a8c6': '#334155',
    '#7c8aa5': '#334155',
    '#64748b': '#334155',
}
for old, new in readability_replacements.items():
    text = text.replace(old, new)

if text != original:
    FILE.write_text(text, encoding="utf-8")
    print("DONE: UI/UX human-centered visuals enhanced.")
    print(f"Fichier: {FILE}")
    print(f"Backup: {backup}")
else:
    print("Aucun changement appliqué.")
