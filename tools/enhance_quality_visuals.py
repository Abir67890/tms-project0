from pathlib import Path
import re
from datetime import datetime

ROOT = Path.cwd()
FILE = ROOT / "src" / "modules" / "quality-ergonomics-sbm" / "QualityErgonomicsSBM.jsx"

if not FILE.exists():
    raise SystemExit(f"Fichier introuvable: {FILE}")

text = FILE.read_text(encoding="utf-8")
original = text

backup = FILE.with_suffix(FILE.suffix + f".backup_premium_realistic_visuals_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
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
    template_depth = 0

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


premium_helpers = r'''
const premiumVisual = {
  ink: "#07111f",
  text: "#0f172a",
  soft: "#334155",
  muted: "#475569",
  panel: "linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(248,250,252,0.96) 100%)",
  glass: "linear-gradient(135deg, rgba(255,255,255,0.96), rgba(241,245,249,0.92))",
  textile: "repeating-linear-gradient(90deg, rgba(15,23,42,0.045) 0px, rgba(15,23,42,0.045) 1px, transparent 1px, transparent 9px), repeating-linear-gradient(0deg, rgba(15,23,42,0.035) 0px, rgba(15,23,42,0.035) 1px, transparent 1px, transparent 11px), linear-gradient(135deg, #ffffff 0%, #f8fafc 52%, #eef2ff 100%)",
  blue: "#2563eb",
  cyan: "#0891b2",
  green: "#16a34a",
  amber: "#d97706",
  red: "#dc2626",
  purple: "#7c3aed",
  line: "#94a3b8",
};

function PremiumVisualShell({ title, subtitle, children, aside }) {
  return (
    <Card>
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          borderRadius: 28,
          padding: 22,
          background: premiumVisual.panel,
          border: "1px solid rgba(15, 23, 42, 0.12)",
          boxShadow:
            "0 24px 70px rgba(15, 23, 42, 0.12), inset 0 1px 0 rgba(255,255,255,0.95)",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 16% 0%, rgba(37,99,235,0.13), transparent 34%), radial-gradient(circle at 86% 8%, rgba(22,163,74,0.11), transparent 32%)",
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
              marginBottom: 18,
            }}
          >
            <div>
              <h3
                style={{
                  margin: 0,
                  color: premiumVisual.ink,
                  fontSize: 22,
                  fontWeight: 950,
                  letterSpacing: "-0.045em",
                }}
              >
                {title}
              </h3>
              {subtitle ? (
                <p
                  style={{
                    margin: "6px 0 0",
                    color: premiumVisual.soft,
                    fontSize: 13,
                    lineHeight: 1.55,
                    fontWeight: 650,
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

function MiniBadge({ children, tone = "blue" }) {
  const colors = {
    blue: ["#dbeafe", "#1d4ed8"],
    green: ["#dcfce7", "#15803d"],
    amber: ["#fef3c7", "#b45309"],
    red: ["#fee2e2", "#b91c1c"],
    purple: ["#ede9fe", "#6d28d9"],
    slate: ["#e2e8f0", "#334155"],
  };
  const [bg, color] = colors[tone] || colors.blue;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "7px 10px",
        borderRadius: 999,
        background: bg,
        color,
        fontSize: 11,
        fontWeight: 950,
        letterSpacing: "0.045em",
        textTransform: "uppercase",
        border: "1px solid rgba(15,23,42,0.08)",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}
'''

if "const premiumVisual = {" not in text:
    insert_at = text.find("function Roadmap(")
    if insert_at == -1:
        insert_at = text.find("function Criticality(")
    if insert_at == -1:
        insert_at = 0
    text = text[:insert_at] + premium_helpers.strip() + "\n\n" + text[insert_at:]


roadmap = r'''
function Roadmap() {
  const steps = [
    {
      n: "01",
      name: "Define",
      label: "Défaut + poste",
      detail: "Qualifier le défaut, le poste, la zone textile et l’impact TMS.",
      tone: "blue",
      icon: "D",
    },
    {
      n: "02",
      name: "Measure",
      label: "Fréq. + gravité",
      detail: "Mesurer fréquence, gravité, détection, temps perdu et répétition geste.",
      tone: "cyan",
      icon: "M",
    },
    {
      n: "03",
      name: "Analyze",
      label: "5M + geste réel",
      detail: "Relier méthode, matière, machine, milieu et geste réel observé.",
      tone: "purple",
      icon: "A",
    },
    {
      n: "04",
      name: "Improve",
      label: "Action poste",
      detail: "Installer action corrective: gabarit, support, flux, contrôle ou réglage.",
      tone: "green",
      icon: "I",
    },
    {
      n: "05",
      name: "Control",
      label: "Standard + ROI",
      detail: "Vérifier stabilité, standard terrain, preuve photo et retour prévention.",
      tone: "amber",
      icon: "C",
    },
  ];

  const toneMap = {
    blue: "#2563eb",
    cyan: "#0891b2",
    purple: "#7c3aed",
    green: "#16a34a",
    amber: "#d97706",
  };

  return (
    <PremiumVisualShell
      title="PDCA × DMAIC · Roadmap visuelle de maîtrise"
      subtitle="Lecture terrain réaliste : chaque étape connecte qualité, ergonomie, preuve observable et retour prévention."
      aside={<MiniBadge tone="green">Workflow actif</MiniBadge>}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, minmax(150px, 1fr))",
          gap: 14,
        }}
      >
        {steps.map((step, i) => {
          const color = toneMap[step.tone];
          return (
            <div
              key={step.name}
              style={{
                position: "relative",
                minHeight: 190,
                borderRadius: 24,
                padding: 16,
                background:
                  "linear-gradient(180deg, rgba(255,255,255,0.98), rgba(248,250,252,0.95))",
                border: "1px solid rgba(15,23,42,0.12)",
                boxShadow:
                  "0 18px 40px rgba(15,23,42,0.10), inset 0 1px 0 rgba(255,255,255,0.9)",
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
              <div
                style={{
                  position: "relative",
                  zIndex: 1,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 16,
                    display: "grid",
                    placeItems: "center",
                    color: "#fff",
                    background: `linear-gradient(135deg, ${color}, #0f172a)`,
                    boxShadow: `0 14px 28px ${color}44`,
                    fontWeight: 950,
                  }}
                >
                  {step.icon}
                </div>
                <span
                  style={{
                    color,
                    fontSize: 22,
                    fontWeight: 950,
                    letterSpacing: "-0.04em",
                  }}
                >
                  {step.n}
                </span>
              </div>

              <div style={{ position: "relative", zIndex: 1 }}>
                <h4
                  style={{
                    margin: 0,
                    color: "#07111f",
                    fontSize: 18,
                    fontWeight: 950,
                  }}
                >
                  {step.name}
                </h4>
                <p
                  style={{
                    margin: "4px 0 10px",
                    color: color,
                    fontSize: 12,
                    fontWeight: 900,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                  }}
                >
                  {step.label}
                </p>
                <p
                  style={{
                    margin: 0,
                    color: "#334155",
                    fontSize: 12.5,
                    lineHeight: 1.55,
                    fontWeight: 650,
                  }}
                >
                  {step.detail}
                </p>
              </div>

              {i < steps.length - 1 ? (
                <div
                  style={{
                    position: "absolute",
                    right: -18,
                    top: "50%",
                    width: 36,
                    height: 36,
                    transform: "translateY(-50%) rotate(45deg)",
                    background: "#ffffff",
                    borderTop: "1px solid rgba(15,23,42,0.12)",
                    borderRight: "1px solid rgba(15,23,42,0.12)",
                    zIndex: 2,
                  }}
                />
              ) : null}
            </div>
          );
        })}
      </div>
    </PremiumVisualShell>
  );
}
'''

criticality = r'''
function Criticality({ selected, setSelected }) {
  const defects = typeof qualityDefects !== "undefined" ? qualityDefects : [];
  const active = selected || defects[0] || {
    name: "Dimension incorrecte",
    station: "Coupe textile",
    freq: 74,
    sev: 82,
    detect: 68,
  };

  const x = Math.max(6, Math.min(94, Number(active.freq || 50)));
  const y = 100 - Math.max(8, Math.min(92, Number(active.sev || 50)));
  const rpn = Math.round(((active.freq || 0) * (active.sev || 0) * (active.detect || 50)) / 100);

  return (
    <PremiumVisualShell
      title="Matrice criticité premium · Fréquence × Gravité"
      subtitle="Carte de décision lisible : surveillance, action programmée, action immédiate selon criticité réelle du poste."
      aside={<MiniBadge tone={active.sev >= 75 ? "red" : active.sev >= 55 ? "amber" : "green"}>RPN {rpn}</MiniBadge>}
    >
      <div style={{ display: "grid", gridTemplateColumns: "1.25fr 0.75fr", gap: 18 }}>
        <div
          style={{
            position: "relative",
            height: 430,
            borderRadius: 28,
            padding: 22,
            background:
              "linear-gradient(135deg, rgba(220,252,231,0.95) 0%, rgba(254,243,199,0.95) 52%, rgba(254,226,226,0.98) 100%)",
            border: "1px solid rgba(15,23,42,0.14)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.9), 0 18px 42px rgba(15,23,42,0.1)",
            overflow: "hidden",
          }}
        >
          <svg viewBox="0 0 720 420" style={{ width: "100%", height: "100%" }}>
            <defs>
              <pattern id="critGrid" width="72" height="42" patternUnits="userSpaceOnUse">
                <path d="M72 0H0V42" fill="none" stroke="rgba(15,23,42,0.16)" strokeWidth="1" />
              </pattern>
              <filter id="dotShadow" x="-50%" y="-50%" width="200%" height="200%">
                <feDropShadow dx="0" dy="12" stdDeviation="8" floodColor="#0f172a" floodOpacity="0.26" />
              </filter>
            </defs>

            <rect x="58" y="28" width="610" height="328" rx="22" fill="url(#critGrid)" stroke="rgba(15,23,42,0.22)" />

            <text x="75" y="62" fill="#166534" fontSize="16" fontWeight="900">Surveillance</text>
            <text x="286" y="62" fill="#92400e" fontSize="16" fontWeight="900">Action programmée</text>
            <text x="492" y="62" fill="#991b1b" fontSize="16" fontWeight="900">Action immédiate</text>

            <line x1="58" y1="356" x2="668" y2="356" stroke="#0f172a" strokeWidth="2" />
            <line x1="58" y1="356" x2="58" y2="28" stroke="#0f172a" strokeWidth="2" />

            <text x="56" y="388" fill="#0f172a" fontSize="14" fontWeight="900">Faible fréquence</text>
            <text x="532" y="388" fill="#0f172a" fontSize="14" fontWeight="900">Forte fréquence</text>
            <text x="18" y="58" fill="#0f172a" fontSize="14" fontWeight="900" transform="rotate(-90 18 58)">Gravité élevée</text>

            {defects.slice(0, 10).map((d, i) => {
              const dx = 58 + Math.max(4, Math.min(96, d.freq || 50)) * 6.1;
              const dy = 356 - Math.max(4, Math.min(96, d.sev || 50)) * 3.28;
              const danger = d.sev >= 75 ? "#dc2626" : d.sev >= 55 ? "#d97706" : "#16a34a";
              const isActive = d.name === active.name;
              return (
                <g key={d.name} onClick={() => setSelected && setSelected(d)} style={{ cursor: "pointer" }}>
                  <circle
                    cx={dx}
                    cy={dy}
                    r={isActive ? 15 : 10}
                    fill={danger}
                    opacity={isActive ? 1 : 0.78}
                    filter={isActive ? "url(#dotShadow)" : undefined}
                    stroke="#ffffff"
                    strokeWidth={isActive ? 4 : 2}
                  />
                  {isActive ? (
                    <text x={dx + 20} y={dy - 14} fill="#07111f" fontSize="13" fontWeight="950">
                      {d.name}
                    </text>
                  ) : null}
                </g>
              );
            })}

            <circle
              cx={58 + x * 6.1}
              cy={356 - (100 - y) * 3.28}
              r="18"
              fill="#111827"
              stroke="#ffffff"
              strokeWidth="5"
              filter="url(#dotShadow)"
            />
          </svg>
        </div>

        <div
          style={{
            borderRadius: 28,
            padding: 18,
            background: premiumVisual.textile,
            border: "1px solid rgba(15,23,42,0.12)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.9)",
          }}
        >
          <MiniBadge tone={active.sev >= 75 ? "red" : "amber"}>Risque actif</MiniBadge>
          <h4 style={{ margin: "16px 0 6px", color: "#07111f", fontSize: 24, fontWeight: 950, letterSpacing: "-0.04em" }}>
            {active.name}
          </h4>
          <p style={{ margin: 0, color: "#334155", fontSize: 14, lineHeight: 1.65, fontWeight: 700 }}>
            Poste : <b>{active.station}</b>. Fréquence <b>{active.freq}%</b>, gravité <b>{active.sev}/100</b>,
            détection <b>{active.detect || 50}/100</b>.
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginTop: 18 }}>
            {[
              ["Fréq.", active.freq || 0, "#2563eb"],
              ["Gravité", active.sev || 0, "#dc2626"],
              ["Détection", active.detect || 50, "#7c3aed"],
            ].map(([label, value, color]) => (
              <div key={label} style={{ padding: 12, borderRadius: 18, background: "#ffffff", border: "1px solid rgba(15,23,42,0.1)" }}>
                <p style={{ margin: 0, color: "#475569", fontSize: 11, fontWeight: 900 }}>{label}</p>
                <p style={{ margin: "4px 0 0", color, fontSize: 22, fontWeight: 950 }}>{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PremiumVisualShell>
  );
}
'''

twin = r'''
function TextileWorkstationSchema({ selected }) {
  const active = selected || {
    name: "Dimension incorrecte",
    station: "Coupe textile",
    body: "Dos · épaules · poignets",
    method: "Ajustements répétés et contrôle dimensionnel tardif",
  };

  return (
    <PremiumVisualShell
      title="Visual twin · Poste textile SBM et zones de contrainte"
      subtitle="Représentation plus réaliste du poste textile : tissu, table, opérateur, flux, outil, zones de sollicitation biomécanique."
      aside={<MiniBadge tone="blue">Jumeau visuel</MiniBadge>}
    >
      <div style={{ display: "grid", gridTemplateColumns: "1.35fr 0.65fr", gap: 18 }}>
        <div
          style={{
            borderRadius: 30,
            padding: 14,
            background:
              "linear-gradient(180deg, #f8fafc, #e2e8f0)",
            border: "1px solid rgba(15,23,42,0.12)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.9), 0 20px 55px rgba(15,23,42,0.10)",
          }}
        >
          <svg viewBox="0 0 1040 520" style={{ width: "100%", height: "auto", display: "block" }}>
            <defs>
              <linearGradient id="floorPremium" x1="0" x2="1">
                <stop offset="0%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#cbd5e1" />
              </linearGradient>
              <linearGradient id="tableTopPremium" x1="0" x2="1">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="55%" stopColor="#f1f5f9" />
                <stop offset="100%" stopColor="#dbeafe" />
              </linearGradient>
              <pattern id="fabricWeave" width="18" height="18" patternUnits="userSpaceOnUse">
                <rect width="18" height="18" fill="#dbeafe" />
                <path d="M0 5H18M0 13H18M5 0V18M13 0V18" stroke="#93c5fd" strokeWidth="1" opacity="0.65" />
              </pattern>
              <filter id="premiumShadow" x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow dx="0" dy="18" stdDeviation="12" floodColor="#0f172a" floodOpacity="0.22" />
              </filter>
              <radialGradient id="riskGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ef4444" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect x="0" y="0" width="1040" height="520" rx="34" fill="url(#floorPremium)" />

            <path d="M120 380 L915 380 L1005 470 L50 470 Z" fill="#cbd5e1" opacity="0.85" />
            <path d="M155 165 L890 165 L958 325 L95 325 Z" fill="url(#tableTopPremium)" stroke="#64748b" strokeWidth="2" filter="url(#premiumShadow)" />
            <path d="M180 185 L860 185 L920 305 L130 305 Z" fill="url(#fabricWeave)" stroke="#2563eb" strokeWidth="2" opacity="0.98" />
            <path d="M235 204 C360 176, 520 240, 690 205 C760 190, 825 226, 875 214" fill="none" stroke="#1d4ed8" strokeWidth="4" opacity="0.55" />
            <path d="M252 245 C385 218, 530 282, 708 246 C776 232, 826 270, 885 252" fill="none" stroke="#1d4ed8" strokeWidth="3" opacity="0.38" />

            <rect x="190" y="324" width="32" height="118" rx="8" fill="#475569" />
            <rect x="812" y="324" width="32" height="118" rx="8" fill="#475569" />
            <rect x="472" y="324" width="36" height="128" rx="8" fill="#475569" />

            <g filter="url(#premiumShadow)">
              <circle cx="520" cy="91" r="36" fill="#f1c7a8" stroke="#7c2d12" strokeWidth="2" />
              <path d="M485 72 C500 34, 555 40, 560 82 C548 60, 523 60, 505 69 C498 74, 490 78, 485 72Z" fill="#1f2937" />
              <path d="M508 132 C485 160, 474 210, 480 258 L565 258 C568 210, 557 158, 532 132 Z" fill="#1e40af" stroke="#0f172a" strokeWidth="2" />
              <path d="M486 168 C430 182, 384 215, 342 246" fill="none" stroke="#f1c7a8" strokeWidth="18" strokeLinecap="round" />
              <path d="M552 168 C615 185, 660 222, 706 252" fill="none" stroke="#f1c7a8" strokeWidth="18" strokeLinecap="round" />
              <circle cx="342" cy="246" r="13" fill="#f1c7a8" />
              <circle cx="706" cy="252" r="13" fill="#f1c7a8" />
              <path d="M498 258 L470 358" stroke="#1e3a8a" strokeWidth="22" strokeLinecap="round" />
              <path d="M548 258 L590 358" stroke="#1e3a8a" strokeWidth="22" strokeLinecap="round" />
            </g>

            <ellipse cx="518" cy="154" rx="82" ry="48" fill="url(#riskGlow)" />
            <ellipse cx="360" cy="246" rx="56" ry="32" fill="url(#riskGlow)" />
            <ellipse cx="704" cy="252" rx="56" ry="32" fill="url(#riskGlow)" />
            <ellipse cx="520" cy="260" rx="92" ry="38" fill="url(#riskGlow)" opacity="0.72" />

            <g>
              <rect x="692" y="58" width="260" height="92" rx="22" fill="#ffffff" stroke="#cbd5e1" />
              <text x="716" y="89" fill="#0f172a" fontSize="16" fontWeight="950">Risque actif</text>
              <text x="716" y="118" fill="#dc2626" fontSize="18" fontWeight="950">{active.name}</text>
              <text x="716" y="140" fill="#334155" fontSize="13" fontWeight="800">{active.station}</text>
            </g>

            <g>
              {[
                [190, 116, "Tissu variable", "#2563eb"],
                [130, 350, "Table coupe", "#475569"],
                [614, 340, "Geste réel", "#dc2626"],
                [775, 352, "Contrôle dimension", "#7c3aed"],
              ].map(([x, y, label, color]) => (
                <g key={label}>
                  <circle cx={x} cy={y} r="7" fill={color} />
                  <rect x={x + 12} y={y - 16} width="150" height="30" rx="15" fill="#ffffff" stroke="#cbd5e1" />
                  <text x={x + 26} y={y + 4} fill="#0f172a" fontSize="12" fontWeight="900">{label}</text>
                </g>
              ))}
            </g>
          </svg>
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          {[
            ["Défaut observé", active.name, "red"],
            ["Poste", active.station, "blue"],
            ["Zone corporelle", active.body || "Dos · épaules · poignets", "purple"],
            ["Cause probable", active.method || "Ajustements répétés, contrôle tardif, manutention textile", "amber"],
          ].map(([label, value, tone]) => (
            <div
              key={label}
              style={{
                padding: 16,
                borderRadius: 22,
                background: "#ffffff",
                border: "1px solid rgba(15,23,42,0.11)",
                boxShadow: "0 12px 32px rgba(15,23,42,0.07)",
              }}
            >
              <MiniBadge tone={tone}>{label}</MiniBadge>
              <p style={{ margin: "10px 0 0", color: "#0f172a", fontSize: 15, lineHeight: 1.55, fontWeight: 850 }}>
                {value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </PremiumVisualShell>
  );
}
'''

bodymap = r'''
function BodyMap({ selected }) {
  const active = selected || {};
  const bodyZones = [
    ["Cou", 62, "#d97706", "Flexion / rotation"],
    ["Épaules", 84, "#dc2626", "Élévation bras"],
    ["Dos", 88, "#dc2626", "Flexion tronc"],
    ["Poignet · main", 78, "#ea580c", "Déviation / précision"],
    ["Genoux", 46, "#2563eb", "Appui / posture"],
  ];

  return (
    <PremiumVisualShell
      title="Body map · exposition biomécanique"
      subtitle="Lecture segmentaire plus claire : intensité de contrainte par zone corporelle et lien avec le défaut qualité actif."
      aside={<MiniBadge tone="red">Exposition segmentaire</MiniBadge>}
    >
      <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 22, alignItems: "center" }}>
        <div
          style={{
            borderRadius: 30,
            background:
              "radial-gradient(circle at 50% 18%, rgba(239,68,68,0.14), transparent 28%), linear-gradient(180deg, #ffffff, #f1f5f9)",
            border: "1px solid rgba(15,23,42,0.12)",
            padding: 20,
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.9), 0 18px 45px rgba(15,23,42,0.10)",
          }}
        >
          <svg viewBox="0 0 280 420" style={{ width: "100%", height: "auto" }}>
            <defs>
              <filter id="humanShadow" x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow dx="0" dy="14" stdDeviation="10" floodColor="#0f172a" floodOpacity="0.22" />
              </filter>
              <radialGradient id="hotRed">
                <stop offset="0%" stopColor="#ef4444" stopOpacity="0.75" />
                <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="hotAmber">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.70" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </radialGradient>
            </defs>

            <g filter="url(#humanShadow)">
              <circle cx="140" cy="48" r="30" fill="#f1c7a8" stroke="#7c2d12" strokeWidth="2" />
              <path d="M116 33 C130 5, 166 10, 170 42 C154 30, 132 31, 116 44Z" fill="#1f2937" />
              <path d="M122 82 C104 112, 98 174, 108 230 C118 250, 162 250, 174 230 C184 174, 176 112, 158 82 Z" fill="#1d4ed8" stroke="#0f172a" strokeWidth="2" />
              <path d="M108 105 C75 126, 62 170, 58 220" stroke="#f1c7a8" strokeWidth="18" strokeLinecap="round" fill="none" />
              <path d="M172 105 C205 128, 218 170, 222 220" stroke="#f1c7a8" strokeWidth="18" strokeLinecap="round" fill="none" />
              <path d="M120 240 L100 360" stroke="#1e3a8a" strokeWidth="24" strokeLinecap="round" />
              <path d="M160 240 L182 360" stroke="#1e3a8a" strokeWidth="24" strokeLinecap="round" />
            </g>

            <ellipse cx="140" cy="86" rx="48" ry="30" fill="url(#hotAmber)" />
            <ellipse cx="102" cy="116" rx="54" ry="38" fill="url(#hotRed)" />
            <ellipse cx="178" cy="116" rx="54" ry="38" fill="url(#hotRed)" />
            <ellipse cx="140" cy="188" rx="70" ry="64" fill="url(#hotRed)" />
            <ellipse cx="58" cy="224" rx="34" ry="26" fill="url(#hotAmber)" />
            <ellipse cx="222" cy="224" rx="34" ry="26" fill="url(#hotAmber)" />
            <ellipse cx="100" cy="302" rx="32" ry="28" fill="url(#hotAmber)" opacity="0.48" />
            <ellipse cx="182" cy="302" rx="32" ry="28" fill="url(#hotAmber)" opacity="0.48" />

            <text x="140" y="405" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="950">
              Défaut actif : {active.name || "Dimension incorrecte"}
            </text>
          </svg>
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          {bodyZones.map(([zone, score, color, cause]) => (
            <div
              key={zone}
              style={{
                display: "grid",
                gridTemplateColumns: "130px 1fr 54px",
                gap: 12,
                alignItems: "center",
                padding: 14,
                borderRadius: 20,
                background: "#ffffff",
                border: "1px solid rgba(15,23,42,0.10)",
                boxShadow: "0 12px 30px rgba(15,23,42,0.07)",
              }}
            >
              <div>
                <p style={{ margin: 0, color: "#0f172a", fontSize: 14, fontWeight: 950 }}>{zone}</p>
                <p style={{ margin: "3px 0 0", color: "#475569", fontSize: 11, fontWeight: 750 }}>{cause}</p>
              </div>
              <div style={{ height: 13, borderRadius: 999, background: "#e2e8f0", overflow: "hidden" }}>
                <div
                  style={{
                    width: `${score}%`,
                    height: "100%",
                    borderRadius: 999,
                    background: `linear-gradient(90deg, ${color}, #0f172a)`,
                    boxShadow: `0 0 18px ${color}55`,
                  }}
                />
              </div>
              <strong style={{ color, fontSize: 16, textAlign: "right" }}>{score}</strong>
            </div>
          ))}
        </div>
      </div>
    </PremiumVisualShell>
  );
}
'''

portfolio = r'''
function ActionPortfolio({ selected }) {
  const active = selected || {};
  const actions = [
    ["Gabarit dimensionnel", 86, 34, "Réduit reprises et contrôle tardif", "green"],
    ["Support tissu antiglisse", 78, 42, "Stabilise le tissu lourd", "blue"],
    ["Réglage hauteur table", 82, 48, "Réduit flexion tronc / épaules", "purple"],
    ["QRQC poste 10 min", 70, 22, "Décision rapide terrain", "amber"],
    ["Standard photo qualité", 64, 18, "Stabilise apprentissage", "green"],
  ];

  const toneColor = {
    green: "#16a34a",
    blue: "#2563eb",
    purple: "#7c3aed",
    amber: "#d97706",
    red: "#dc2626",
  };

  return (
    <PremiumVisualShell
      title="Portefeuille actions · impact prévention × effort"
      subtitle="Priorisation visuelle : choisir les actions à fort impact, faible effort, preuve terrain et ROI prévention."
      aside={<MiniBadge tone="green">Decision map</MiniBadge>}
    >
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 18 }}>
        <div
          style={{
            position: "relative",
            height: 410,
            borderRadius: 28,
            background:
              "linear-gradient(135deg, rgba(240,253,244,0.98), rgba(239,246,255,0.96) 48%, rgba(250,245,255,0.96))",
            border: "1px solid rgba(15,23,42,0.12)",
            overflow: "hidden",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.9), 0 18px 46px rgba(15,23,42,0.09)",
          }}
        >
          <svg viewBox="0 0 720 410" style={{ width: "100%", height: "100%" }}>
            <defs>
              <pattern id="actionGrid" width="60" height="41" patternUnits="userSpaceOnUse">
                <path d="M60 0H0V41" fill="none" stroke="rgba(15,23,42,0.13)" strokeWidth="1" />
              </pattern>
              <filter id="actionShadow" x="-50%" y="-50%" width="200%" height="200%">
                <feDropShadow dx="0" dy="12" stdDeviation="9" floodColor="#0f172a" floodOpacity="0.20" />
              </filter>
            </defs>

            <rect x="62" y="36" width="600" height="305" rx="24" fill="url(#actionGrid)" stroke="rgba(15,23,42,0.2)" />
            <line x1="62" y1="341" x2="662" y2="341" stroke="#0f172a" strokeWidth="2" />
            <line x1="62" y1="341" x2="62" y2="36" stroke="#0f172a" strokeWidth="2" />

            <text x="70" y="372" fill="#0f172a" fontSize="14" fontWeight="950">Effort faible</text>
            <text x="555" y="372" fill="#0f172a" fontSize="14" fontWeight="950">Effort fort</text>
            <text x="22" y="84" fill="#0f172a" fontSize="14" fontWeight="950" transform="rotate(-90 22 84)">Impact élevé</text>

            <rect x="62" y="36" width="300" height="152" fill="#dcfce7" opacity="0.55" />
            <text x="86" y="66" fill="#166534" fontSize="15" fontWeight="950">Quick wins</text>

            <rect x="362" y="36" width="300" height="152" fill="#fef3c7" opacity="0.55" />
            <text x="386" y="66" fill="#92400e" fontSize="15" fontWeight="950">Projets structurants</text>

            {actions.map(([name, impact, effort, detail, tone]) => {
              const color = toneColor[tone];
              const cx = 62 + effort * 6;
              const cy = 341 - impact * 3.05;
              return (
                <g key={name}>
                  <circle cx={cx} cy={cy} r="17" fill={color} stroke="#ffffff" strokeWidth="4" filter="url(#actionShadow)" />
                  <rect x={cx + 20} y={cy - 19} width="188" height="38" rx="19" fill="#ffffff" stroke="#cbd5e1" />
                  <text x={cx + 34} y={cy - 2} fill="#0f172a" fontSize="12" fontWeight="950">{name}</text>
                  <text x={cx + 34} y={cy + 14} fill="#475569" fontSize="10" fontWeight="750">{detail}</text>
                </g>
              );
            })}
          </svg>
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          <div
            style={{
              padding: 18,
              borderRadius: 24,
              background: premiumVisual.textile,
              border: "1px solid rgba(15,23,42,0.12)",
            }}
          >
            <MiniBadge tone="red">Priorité liée au défaut</MiniBadge>
            <h4 style={{ margin: "12px 0 6px", color: "#0f172a", fontSize: 21, fontWeight: 950 }}>
              {active.name || "Dimension incorrecte"}
            </h4>
            <p style={{ margin: 0, color: "#334155", fontSize: 13.5, lineHeight: 1.65, fontWeight: 700 }}>
              Recommandation : commencer par une action visible, testable et mesurable au poste, puis standardiser avec preuve photo et suivi QRQC.
            </p>
          </div>

          {actions.slice(0, 3).map(([name, impact, effort, detail, tone]) => (
            <div
              key={name}
              style={{
                padding: 14,
                borderRadius: 20,
                background: "#ffffff",
                border: "1px solid rgba(15,23,42,0.10)",
                boxShadow: "0 10px 26px rgba(15,23,42,0.07)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <strong style={{ color: "#0f172a", fontSize: 14 }}>{name}</strong>
                <span style={{ color: toneColor[tone], fontWeight: 950 }}>Impact {impact}</span>
              </div>
              <p style={{ margin: "5px 0 0", color: "#475569", fontSize: 12, lineHeight: 1.5, fontWeight: 700 }}>
                {detail} · effort {effort}/100
              </p>
            </div>
          ))}
        </div>
      </div>
    </PremiumVisualShell>
  );
}
'''

# Replace functions that exist
text = replace_function(text, "Roadmap", roadmap)
text = replace_function(text, "Criticality", criticality)
text = replace_function(text, "TextileWorkstationSchema", twin)

# Body map may have different function names in your file.
body_candidates = ["BodyMap", "BodyExposureMap", "BiomechanicalBodyMap", "BodyExposure"]
if not any(f"function {name}(" in text for name in body_candidates):
    print("NOTE: aucune fonction body map candidate évidente trouvée.")
else:
    for name in body_candidates:
        if f"function {name}(" in text:
            text = replace_function(text, name, bodymap.replace("function BodyMap(", f"function {name}("))
            break

portfolio_candidates = ["ActionPortfolio", "PreventionPortfolio", "PortfolioActions", "ActionsPortfolio"]
if not any(f"function {name}(" in text for name in portfolio_candidates):
    print("NOTE: aucune fonction portefeuille actions candidate évidente trouvée.")
else:
    for name in portfolio_candidates:
        if f"function {name}(" in text:
            text = replace_function(text, name, portfolio.replace("function ActionPortfolio(", f"function {name}("))
            break

# Improve general readability if old light colors remain
replacements = {
    'rgba(16, 26, 45, 0.58)': '#334155',
    'rgba(16, 26, 45, 0.62)': '#334155',
    'rgba(16, 26, 45, 0.72)': '#1e293b',
    'rgba(16, 26, 45, 0.78)': '#1e293b',
    '#94a3b8': '#475569',
    '#9ca3af': '#4b5563',
    '#a8b3c7': '#475569',
    '#9fb3d9': '#334155',
    '#94a8c6': '#334155',
    '#7c8aa5': '#334155',
}
for a, b in replacements.items():
    text = text.replace(a, b)

if text != original:
    FILE.write_text(text, encoding="utf-8")
    print(f"DONE: visuels premium réalistes appliqués.")
    print(f"Fichier: {FILE}")
    print(f"Backup: {backup}")
else:
    print("Aucun changement appliqué.")
