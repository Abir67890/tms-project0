from pathlib import Path
import re

path = Path("src/modules/quality-ergonomics-sbm/QualityErgonomicsOperationalProgram.jsx")
text = path.read_text(encoding="utf-8")

def replace_between(src, start, end, replacement):
    a = src.find(start)
    if a < 0:
        raise SystemExit(f"START marker not found: {start}")
    b = src.find(end, a)
    if b < 0:
        raise SystemExit(f"END marker not found after {start}: {end}")
    return src[:a] + replacement.rstrip() + "\n\n" + src[b:]

# 1) Premium human-centered palette
text = re.sub(
    r"const C = \{[\s\S]*?\};",
    '''const C = {
  ink: "#15100C",
  deep: "#120D0B",
  espresso: "#211611",
  muted: "#735F54",
  soft: "#9A8172",
  paper: "#FFFDF8",
  cream: "#F3E9DA",
  sand: "#E6D6C3",
  pearl: "#FAF4EA",
  rose: "#D18A63",
  clay: "#B96A4E",
  copper: "#A75C3D",
  blue: "#2457D6",
  cyan: "#0E8AA8",
  green: "#138A4A",
  mint: "#0F766E",
  amber: "#D17B0F",
  red: "#C92828",
  violet: "#6E49C9",
  line: "rgba(21,16,12,.13)",
  glass: "rgba(255,255,255,.72)",
};''',
    text,
    count=1,
)

# 2) Upgrade Card component: more elegant, layered, human-centered
text = replace_between(
    text,
    "function Card({ children, tone = \"default\", style }) {",
    "function Kpi({ label, value, hint, tone = \"blue\" }) {",
    r'''
function Card({ children, tone = "default", style }) {
  const left =
    tone === "danger" ? C.red :
    tone === "blue" ? C.blue :
    tone === "green" ? C.green :
    tone === "amber" ? C.amber :
    tone === "violet" ? C.violet :
    C.rose;

  const glow =
    tone === "danger" ? "rgba(201,40,40,.13)" :
    tone === "blue" ? "rgba(36,87,214,.12)" :
    tone === "green" ? "rgba(19,138,74,.12)" :
    tone === "amber" ? "rgba(209,123,15,.12)" :
    tone === "violet" ? "rgba(110,73,201,.12)" :
    "rgba(209,138,99,.12)";

  return (
    <section
      style={{
        position: "relative",
        overflow: "hidden",
        border: `1px solid ${C.line}`,
        borderLeft: `7px solid ${left}`,
        borderRadius: 34,
        padding: 20,
        background:
          "linear-gradient(145deg, rgba(255,253,248,.96), rgba(250,244,234,.82))",
        boxShadow:
          `0 26px 80px rgba(21,16,12,.12), 0 0 0 1px rgba(255,255,255,.5) inset, 0 18px 50px ${glow}`,
        backdropFilter: "blur(18px) saturate(1.15)",
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            `radial-gradient(circle at 0% 0%, ${glow}, transparent 34%), radial-gradient(circle at 100% 0%, rgba(255,255,255,.75), transparent 28%)`,
        }}
      />
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </section>
  );
}
'''
)

# 3) More realistic matrix: zones + axes + labels
text = replace_between(
    text,
    "function Matrix({ rows, top }) {",
    "function Pareto({ rows }) {",
    r'''
function Matrix({ rows, top }) {
  return (
    <svg viewBox="0 0 860 330" style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label="Matrice criticité fréquence gravité">
      <defs>
        <linearGradient id="qeiMatrixPremiumReal" x1="0" x2="1">
          <stop offset="0%" stopColor="#DCFCE7" />
          <stop offset="48%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#FEE2E2" />
        </linearGradient>
        <filter id="dotShadow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#120D0B" floodOpacity=".22" />
        </filter>
      </defs>

      <rect x="34" y="18" width="792" height="286" rx="32" fill="#FFFDF8" stroke="#D7C8BA" />
      <rect x="92" y="45" width="660" height="210" rx="26" fill="url(#qeiMatrixPremiumReal)" stroke="#8F7769" strokeWidth="2" />

      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <line x1={92 + i * 165} y1="45" x2={92 + i * 165} y2="255" stroke="rgba(18,13,11,.16)" />
          <line x1="92" y1={45 + i * 52.5} x2="752" y2={45 + i * 52.5} stroke="rgba(18,13,11,.16)" />
        </g>
      ))}

      <text x="99" y="286" fill="#15100C" fontSize="12" fontWeight="950">Fréquence faible</text>
      <text x="620" y="286" fill="#15100C" fontSize="12" fontWeight="950">Fréquence forte</text>
      <text x="38" y="95" fill="#15100C" fontSize="12" fontWeight="950" transform="rotate(-90 38 95)">Gravité élevée</text>

      <text x="145" y="72" fill="#166534" fontSize="11" fontWeight="950">Zone maîtrisée</text>
      <text x="390" y="72" fill="#92400E" fontSize="11" fontWeight="950">Zone vigilance</text>
      <text x="610" y="72" fill="#7F1D1D" fontSize="11" fontWeight="950">Zone critique</text>

      {rows.map((row) => {
        const x = 92 + clamp(row.frequency) * 6.6;
        const y = 255 - clamp(row.severity) * 2.1;
        const value = composite(row);
        const critical = row.id === top.id;
        return (
          <g key={row.id} filter="url(#dotShadow)">
            <circle cx={x} cy={y} r={critical ? 17 : 11} fill={critical ? C.red : riskColor(value)} stroke="#fff" strokeWidth="4" />
            <circle cx={x - 3} cy={y - 4} r={critical ? 5 : 3} fill="rgba(255,255,255,.85)" />
            <text x={x + 18} y={y - 9} fill="#15100C" fontSize="10" fontWeight="900">
              {row.defect.slice(0, 34)}
            </text>
            <text x={x + 18} y={y + 6} fill="#735F54" fontSize="9" fontWeight="800">
              {value}/100 · RPN {rpn(row)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
'''
)

# 4) More elegant Pareto
text = replace_between(
    text,
    "function Pareto({ rows }) {",
    "function BodyMap({ rows }) {",
    r'''
function Pareto({ rows }) {
  const sorted = [...rows].sort((a, b) => composite(b) - composite(a)).slice(0, 6);
  const max = Math.max(...sorted.map(composite), 1);

  return (
    <svg viewBox="0 0 860 330" style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label="Pareto des risques composites">
      <defs>
        <linearGradient id="paretoFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#C92828" />
          <stop offset="45%" stopColor="#D17B0F" />
          <stop offset="100%" stopColor="#2457D6" />
        </linearGradient>
      </defs>

      <rect x="34" y="18" width="792" height="286" rx="32" fill="#FFFDF8" stroke="#D7C8BA" />
      <line x1="78" y1="258" x2="780" y2="258" stroke="#15100C" strokeWidth="2" />
      <line x1="78" y1="58" x2="78" y2="258" stroke="#15100C" strokeWidth="2" />

      {sorted.map((row, i) => {
        const value = composite(row);
        const h = value / max * 175;
        const x = 105 + i * 108;
        const y = 258 - h;
        return (
          <g key={row.id}>
            <rect x={x} y={y} width="58" height={h} rx="16" fill="url(#paretoFill)" opacity=".9" />
            <text x={x + 29} y={y - 10} textAnchor="middle" fill="#15100C" fontSize="12" fontWeight="1000">{value}</text>
            <text x={x + 29} y="281" textAnchor="middle" fill="#15100C" fontSize="10" fontWeight="900">{row.family}</text>
            <text x={x + 29} y="297" textAnchor="middle" fill="#735F54" fontSize="8.5" fontWeight="800">{row.defect.slice(0, 14)}</text>
          </g>
        );
      })}

      <path
        d={sorted.map((row, i) => {
          const value = composite(row);
          const x = 134 + i * 108;
          const y = 258 - (value / max * 175);
          return `${i === 0 ? "M" : "L"}${x} ${y}`;
        }).join(" ")}
        fill="none"
        stroke="#120D0B"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
'''
)

# 5) More realistic body map, no deletion of logic/data
text = replace_between(
    text,
    "function BodyMap({ rows }) {",
    "function Sipoc({ top }) {",
    r'''
function BodyMap({ rows }) {
  const segments = [
    ["Cou / cervicales", "Cou"],
    ["Épaules", "Épaules"],
    ["Dos / lombaires", "Dos"],
    ["Poignet · main", "Poignet"],
    ["Genoux", "Genoux"],
    ["Fatigue globale", "Fatigue"],
  ].map(([label, token]) => {
    const related = rows.filter((r) => r.segment.toLowerCase().includes(token.toLowerCase()));
    const value = related.length ? Math.round(related.reduce((s, r) => s + clamp(r.ergonomicImpact), 0) / related.length) : 42;
    return [label, value];
  });

  const get = (name) => segments.find(([label]) => label.includes(name))?.[1] || 40;

  return (
    <svg viewBox="0 0 900 360" style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label="Body map ergonomique segmentaire">
      <defs>
        <radialGradient id="skin" cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#F7C9A9" />
          <stop offset="100%" stopColor="#D89B72" />
        </radialGradient>
        <filter id="bodyShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="12" stdDeviation="8" floodColor="#120D0B" floodOpacity=".18" />
        </filter>
      </defs>

      <rect x="30" y="20" width="840" height="316" rx="34" fill="#FFFDF8" stroke="#D7C8BA" />

      <g transform="translate(70, 28)" filter="url(#bodyShadow)">
        <circle cx="190" cy="54" r="30" fill="url(#skin)" stroke="#7C2D12" strokeWidth="2" />
        <path d="M163 92 C145 125 145 190 162 238 C170 262 210 262 218 238 C235 190 235 125 217 92 Z" fill="#1D4ED8" stroke="#120D0B" strokeWidth="2" />
        <path d="M157 104 C112 126 94 164 82 225" stroke="url(#skin)" strokeWidth="18" strokeLinecap="round" />
        <path d="M223 104 C268 126 286 164 298 225" stroke="url(#skin)" strokeWidth="18" strokeLinecap="round" />
        <path d="M170 236 C162 270 158 294 154 318" stroke="url(#skin)" strokeWidth="18" strokeLinecap="round" />
        <path d="M210 236 C218 270 222 294 226 318" stroke="url(#skin)" strokeWidth="18" strokeLinecap="round" />

        <ellipse cx="190" cy="88" rx="38" ry="18" fill={riskColor(get("Cou"))} opacity=".42" />
        <ellipse cx="147" cy="115" rx="52" ry="30" fill={riskColor(get("Épaules"))} opacity=".40" />
        <ellipse cx="233" cy="115" rx="52" ry="30" fill={riskColor(get("Épaules"))} opacity=".40" />
        <ellipse cx="190" cy="175" rx="70" ry="62" fill={riskColor(get("Dos"))} opacity=".36" />
        <ellipse cx="93" cy="226" rx="30" ry="20" fill={riskColor(get("Poignet"))} opacity=".46" />
        <ellipse cx="287" cy="226" rx="30" ry="20" fill={riskColor(get("Poignet"))} opacity=".46" />
        <ellipse cx="154" cy="292" rx="24" ry="20" fill={riskColor(get("Genoux"))} opacity=".35" />
        <ellipse cx="226" cy="292" rx="24" ry="20" fill={riskColor(get("Genoux"))} opacity=".35" />

        <line x1="330" y1="88" x2="260" y2="88" stroke="#735F54" strokeWidth="2" strokeDasharray="6 6" />
        <line x1="330" y1="148" x2="255" y2="170" stroke="#735F54" strokeWidth="2" strokeDasharray="6 6" />
        <line x1="330" y1="226" x2="287" y2="226" stroke="#735F54" strokeWidth="2" strokeDasharray="6 6" />
      </g>

      {segments.map(([label, value], i) => {
        const y = 58 + i * 44;
        return (
          <g key={label}>
            <text x="500" y={y + 10} fill="#15100C" fontSize="13" fontWeight="1000">{label}</text>
            <rect x="650" y={y} width="165" height="14" rx="7" fill="#E7DFD3" />
            <rect x="650" y={y} width={Math.min(165, value * 1.65)} height="14" rx="7" fill={riskColor(value)} />
            <text x="830" y={y + 11} fill={riskColor(value)} fontSize="13" fontWeight="1000">{value}/100</text>
          </g>
        );
      })}

      <text x="500" y="322" fill="#735F54" fontSize="11" fontWeight="800">
        Lecture : couleur = intensité d’exposition ergonomique issue des défauts qualité et gestes réels.
      </text>
    </svg>
  );
}
'''
)

# 6) More elegant SIPOC
text = replace_between(
    text,
    "function Sipoc({ top }) {",
    "function Qrqc({ top }) {",
    r'''
function Sipoc({ top }) {
  const items = [
    ["Supplier", "Matière / méthode"],
    ["Input", "Tissu / commande"],
    ["Process", "Geste réel"],
    ["Output", "Défaut + TMS"],
    ["Customer", "Client / opérateur"],
  ];

  return (
    <svg viewBox="0 0 900 300" style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label="SIPOC qualité ergonomie">
      <defs>
        <marker id="qeiArrowPremium2" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0 0 L8 4 L0 8 Z" fill="#120D0B" />
        </marker>
        <linearGradient id="sipocCard" x1="0" x2="1">
          <stop offset="0%" stopColor="#FFFDF8" />
          <stop offset="100%" stopColor="#F3E9DA" />
        </linearGradient>
      </defs>

      <rect x="28" y="22" width="844" height="250" rx="34" fill="#FFFDF8" stroke="#D7C8BA" />

      {items.map(([title, sub], i) => {
        const x = 46 + i * 164;
        const danger = i === 3;
        return (
          <g key={title}>
            <rect x={x} y="62" width="138" height="104" rx="22" fill={danger ? "#FEE2E2" : "url(#sipocCard)"} stroke={danger ? C.red : C.rose} strokeWidth="2" />
            <text x={x + 69} y="102" textAnchor="middle" fill="#15100C" fontSize="15" fontWeight="1000">{title}</text>
            <text x={x + 69} y="130" textAnchor="middle" fill="#735F54" fontSize="10.5" fontWeight="850">{sub}</text>
            <circle cx={x + 69} cy="153" r="5" fill={danger ? C.red : C.rose} />
            {i < 4 && <path d={`M${x + 138} 113 H${x + 164}`} stroke="#120D0B" strokeWidth="3" markerEnd="url(#qeiArrowPremium2)" />}
          </g>
        );
      })}

      <rect x="78" y="198" width="744" height="48" rx="20" fill="#FEF2F2" stroke={C.red} />
      <text x="450" y="227" textAnchor="middle" fill="#7F1D1D" fontSize="14" fontWeight="1000">
        {top.defect} · {top.segment} · preuve terrain · action corrective
      </text>
    </svg>
  );
}
'''
)

# 7) Improve main section background without changing structure
text = text.replace(
    '"radial-gradient(circle at 7% 3%, rgba(204,139,101,.26), transparent 32%), radial-gradient(circle at 92% 6%, rgba(37,99,235,.13), transparent 30%), linear-gradient(135deg, #FBF7F0 0%, #F6EFE4 48%, #FFFDF8 100%)"',
    '"radial-gradient(circle at 6% 2%, rgba(209,138,99,.32), transparent 30%), radial-gradient(circle at 88% 0%, rgba(36,87,214,.16), transparent 28%), radial-gradient(circle at 50% 100%, rgba(15,118,110,.10), transparent 36%), linear-gradient(135deg, #FFFDF8 0%, #F3E9DA 42%, #FAF4EA 72%, #FFFFFF 100%)"'
)

path.write_text(text, encoding="utf-8")
print("Premium visual patch applied to", path)