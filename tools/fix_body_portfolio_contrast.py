from pathlib import Path
import re
from datetime import datetime

FILE = Path("src/modules/quality-ergonomics-sbm/QualityErgonomicsSBM.jsx")

if not FILE.exists():
    raise SystemExit(f"Fichier introuvable: {FILE}")

text = FILE.read_text(encoding="utf-8")
original = text

backup = FILE.with_suffix(FILE.suffix + f".backup_body_portfolio_contrast_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
backup.write_text(text, encoding="utf-8")


def find_function_range(src, name):
    m = re.search(rf"function\s+{re.escape(name)}\s*\([^)]*\)\s*\{{", src)
    if not m:
        return None

    start = m.start()
    i = src.find("{", m.end() - 1)
    depth = 0
    quote = None
    escape = False
    line_comment = False
    block_comment = False

    while i < len(src):
        ch = src[i]
        nxt = src[i + 1] if i + 1 < len(src) else ""

        if line_comment:
            if ch == "\n":
                line_comment = False
            i += 1
            continue

        if block_comment:
            if ch == "*" and nxt == "/":
                block_comment = False
                i += 2
                continue
            i += 1
            continue

        if quote:
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == quote:
                quote = None
            i += 1
            continue

        if ch == "/" and nxt == "/":
            line_comment = True
            i += 2
            continue

        if ch == "/" and nxt == "*":
            block_comment = True
            i += 2
            continue

        if ch in ['"', "'", "`"]:
            quote = ch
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


def replace_function(src, name, replacement):
    rng = find_function_range(src, name)
    if not rng:
        print(f"SKIP: {name} non trouvée")
        return src

    a, b = rng
    print(f"OK: {name} remplacée")
    return src[:a] + replacement.strip() + "\n\n" + src[b:]


body_map = r'''
function BodyMap({ selected }) {
  const active = selected || {
    name: "Dimension incorrecte",
    station: "Coupe textile",
  };

  const zones = [
    ["Cou", 64, "#92400e", "Flexion / rotation tête"],
    ["Épaules", 88, "#991b1b", "Élévation bras / portée"],
    ["Dos", 91, "#7f1d1d", "Flexion tronc / maintien"],
    ["Poignet · main", 82, "#9a3412", "Déviation / précision"],
    ["Genoux", 48, "#1e40af", "Appui / station debout"],
  ];

  return (
    <Card>
      <div
        style={{
          borderRadius: 32,
          padding: 24,
          background: "linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)",
          border: "2px solid rgba(15,23,42,0.14)",
          boxShadow: "0 24px 70px rgba(15,23,42,0.16)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", gap: 18, marginBottom: 20 }}>
          <div>
            <h3
              style={{
                margin: 0,
                color: "#020617",
                fontSize: 26,
                fontWeight: 950,
                letterSpacing: "-0.055em",
              }}
            >
              Body map · exposition biomécanique
            </h3>
            <p
              style={{
                margin: "8px 0 0",
                color: "#0f172a",
                fontSize: 14,
                fontWeight: 800,
                lineHeight: 1.6,
              }}
            >
              Lecture corporelle contrastée : zones critiques visibles, scores lisibles et décision terrain immédiate.
            </p>
          </div>

          <span
            style={{
              height: 34,
              display: "inline-flex",
              alignItems: "center",
              padding: "0 14px",
              borderRadius: 999,
              background: "#fee2e2",
              color: "#7f1d1d",
              border: "1px solid #fca5a5",
              fontSize: 11,
              fontWeight: 950,
              letterSpacing: "0.07em",
              textTransform: "uppercase",
            }}
          >
            Risque corporel
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "320px minmax(340px, 1fr) 320px",
            gap: 20,
            alignItems: "center",
          }}
        >
          <div style={{ display: "grid", gap: 14 }}>
            {zones.slice(0, 3).map(([zone, score, color, cause]) => (
              <div
                key={zone}
                style={{
                  padding: 18,
                  borderRadius: 24,
                  background: "#ffffff",
                  border: "2px solid rgba(15,23,42,0.12)",
                  boxShadow: "0 16px 38px rgba(15,23,42,0.12)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <strong style={{ color: "#020617", fontSize: 17, fontWeight: 950 }}>{zone}</strong>
                  <strong style={{ color, fontSize: 18, fontWeight: 950 }}>{score}/100</strong>
                </div>

                <p
                  style={{
                    margin: "6px 0 12px",
                    color: "#1e293b",
                    fontSize: 13,
                    fontWeight: 850,
                    lineHeight: 1.45,
                  }}
                >
                  {cause}
                </p>

                <div
                  style={{
                    height: 15,
                    borderRadius: 999,
                    background: "#cbd5e1",
                    border: "1px solid #94a3b8",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${score}%`,
                      height: "100%",
                      borderRadius: 999,
                      background: `linear-gradient(90deg, ${color}, #020617)`,
                      boxShadow: `0 0 20px ${color}88`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              minHeight: 560,
              borderRadius: 34,
              padding: 18,
              background: "linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%)",
              border: "2px solid rgba(15,23,42,0.16)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.9), 0 20px 55px rgba(15,23,42,0.14)",
            }}
          >
            <svg viewBox="0 0 420 560" style={{ width: "100%", height: "100%", display: "block" }}>
              <defs>
                <filter id="bodyHardShadow" x="-40%" y="-40%" width="180%" height="180%">
                  <feDropShadow dx="0" dy="18" stdDeviation="12" floodColor="#020617" floodOpacity="0.28" />
                </filter>

                <radialGradient id="hotDarkRed">
                  <stop offset="0%" stopColor="#dc2626" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#dc2626" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="hotDarkAmber">
                  <stop offset="0%" stopColor="#d97706" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
                </radialGradient>
              </defs>

              <rect x="18" y="18" width="384" height="524" rx="36" fill="#ffffff" stroke="#64748b" strokeWidth="2" />
              <ellipse cx="210" cy="508" rx="112" ry="22" fill="rgba(2,6,23,0.24)" />

              <g filter="url(#bodyHardShadow)">
                <circle cx="210" cy="76" r="38" fill="#f1c7a8" stroke="#7c2d12" strokeWidth="2" />
                <path d="M172 62 C188 28, 234 28, 248 64 C228 50, 192 50, 172 62Z" fill="#111827" />
                <path d="M178 130 C150 176, 143 270, 162 337 C177 372, 243 372, 258 337 C277 270, 270 176, 242 130 Z" fill="#1d4ed8" stroke="#020617" strokeWidth="2.5" />
                <path d="M164 164 C118 190, 94 244, 82 315" stroke="#f1c7a8" strokeWidth="22" strokeLinecap="round" fill="none" />
                <path d="M256 164 C302 190, 326 244, 338 315" stroke="#f1c7a8" strokeWidth="22" strokeLinecap="round" fill="none" />
                <circle cx="82" cy="315" r="15" fill="#f1c7a8" stroke="#7c2d12" strokeWidth="1.5" />
                <circle cx="338" cy="315" r="15" fill="#f1c7a8" stroke="#7c2d12" strokeWidth="1.5" />
                <path d="M184 337 L160 476" stroke="#1e3a8a" strokeWidth="26" strokeLinecap="round" />
                <path d="M236 337 L262 476" stroke="#1e3a8a" strokeWidth="26" strokeLinecap="round" />
              </g>

              <ellipse cx="210" cy="124" rx="72" ry="42" fill="url(#hotDarkAmber)" />
              <ellipse cx="164" cy="168" rx="68" ry="44" fill="url(#hotDarkRed)" />
              <ellipse cx="256" cy="168" rx="68" ry="44" fill="url(#hotDarkRed)" />
              <ellipse cx="210" cy="265" rx="94" ry="86" fill="url(#hotDarkRed)" />
              <ellipse cx="82" cy="315" rx="46" ry="34" fill="url(#hotDarkAmber)" />
              <ellipse cx="338" cy="315" rx="46" ry="34" fill="url(#hotDarkAmber)" />

              <text x="210" y="42" textAnchor="middle" fill="#020617" fontSize="14" fontWeight="950">
                Carte corporelle opérateur
              </text>
              <text x="210" y="528" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="950">
                Défaut actif : {active.name || "Dimension incorrecte"}
              </text>
            </svg>
          </div>

          <div style={{ display: "grid", gap: 14 }}>
            {zones.slice(3).map(([zone, score, color, cause]) => (
              <div
                key={zone}
                style={{
                  padding: 18,
                  borderRadius: 24,
                  background: "#ffffff",
                  border: "2px solid rgba(15,23,42,0.12)",
                  boxShadow: "0 16px 38px rgba(15,23,42,0.12)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <strong style={{ color: "#020617", fontSize: 17, fontWeight: 950 }}>{zone}</strong>
                  <strong style={{ color, fontSize: 18, fontWeight: 950 }}>{score}/100</strong>
                </div>

                <p
                  style={{
                    margin: "6px 0 12px",
                    color: "#1e293b",
                    fontSize: 13,
                    fontWeight: 850,
                    lineHeight: 1.45,
                  }}
                >
                  {cause}
                </p>

                <div
                  style={{
                    height: 15,
                    borderRadius: 999,
                    background: "#cbd5e1",
                    border: "1px solid #94a3b8",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${score}%`,
                      height: "100%",
                      borderRadius: 999,
                      background: `linear-gradient(90deg, ${color}, #020617)`,
                      boxShadow: `0 0 20px ${color}88`,
                    }}
                  />
                </div>
              </div>
            ))}

            <div
              style={{
                padding: 18,
                borderRadius: 24,
                background: "linear-gradient(135deg, #fee2e2, #ffffff)",
                border: "2px solid #fca5a5",
                boxShadow: "0 16px 38px rgba(185,28,28,0.16)",
              }}
            >
              <strong style={{ color: "#7f1d1d", fontSize: 15, fontWeight: 950 }}>
                Décision terrain prioritaire
              </strong>
              <p
                style={{
                  margin: "8px 0 0",
                  color: "#7f1d1d",
                  fontSize: 13.5,
                  lineHeight: 1.55,
                  fontWeight: 850,
                }}
              >
                Agir d’abord sur dos, épaules et poignets : ce sont les zones les plus liées au textile lourd,
                aux reprises qualité et aux gestes de précision.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
'''


portfolio = r'''
function ActionPortfolio({ selected }) {
  const active = selected || {
    name: "Dimension incorrecte",
    station: "Coupe textile",
  };

  const actions = [
    ["Table réglable", 90, 46, "Réduit flexion du tronc et élévation des épaules.", "#1d4ed8"],
    ["Standard visuel", 74, 22, "Clarifie les points de contrôle qualité.", "#15803d"],
    ["Support avant-bras", 82, 30, "Réduit charge épaules, poignet et précision forcée.", "#7e22ce"],
    ["Flux propre-sale", 69, 38, "Diminue reprises, déplacements et encombrement.", "#b45309"],
    ["QRQC quotidien", 76, 18, "Détecte rapidement les écarts qualité-posture.", "#be123c"],
    ["Formation geste", 66, 28, "Stabilise les gestes réels et les critères qualité.", "#0e7490"],
  ];

  return (
    <Card>
      <div
        style={{
          borderRadius: 32,
          padding: 24,
          background: "linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)",
          border: "2px solid rgba(15,23,42,0.14)",
          boxShadow: "0 24px 70px rgba(15,23,42,0.16)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", gap: 18, marginBottom: 20 }}>
          <div>
            <h3
              style={{
                margin: 0,
                color: "#020617",
                fontSize: 26,
                fontWeight: 950,
                letterSpacing: "-0.055em",
              }}
            >
              Portefeuille actions · impact prévention × effort
            </h3>
            <p
              style={{
                margin: "8px 0 0",
                color: "#0f172a",
                fontSize: 14,
                fontWeight: 800,
                lineHeight: 1.6,
              }}
            >
              Priorisation contrastée : chaque action est visible, classée par impact, effort et effet ergonomique.
            </p>
          </div>

          <span
            style={{
              height: 34,
              display: "inline-flex",
              alignItems: "center",
              padding: "0 14px",
              borderRadius: 999,
              background: "#dcfce7",
              color: "#14532d",
              border: "1px solid #86efac",
              fontSize: 11,
              fontWeight: 950,
              letterSpacing: "0.07em",
              textTransform: "uppercase",
            }}
          >
            Action map
          </span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.25fr 0.75fr", gap: 20 }}>
          <div
            style={{
              height: 450,
              borderRadius: 30,
              background:
                "linear-gradient(135deg, #dcfce7 0%, #eff6ff 48%, #fef3c7 100%)",
              border: "2px solid rgba(15,23,42,0.16)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.9), 0 20px 55px rgba(15,23,42,0.12)",
              overflow: "hidden",
            }}
          >
            <svg viewBox="0 0 760 450" style={{ width: "100%", height: "100%" }}>
              <defs>
                <pattern id="actionGridDark" width="76" height="45" patternUnits="userSpaceOnUse">
                  <path d="M76 0H0V45" fill="none" stroke="rgba(15,23,42,0.20)" strokeWidth="1" />
                </pattern>
                <filter id="actionDotShadowDark" x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow dx="0" dy="12" stdDeviation="8" floodColor="#020617" floodOpacity="0.28" />
                </filter>
              </defs>

              <rect x="70" y="42" width="620" height="330" rx="24" fill="url(#actionGridDark)" stroke="#475569" strokeWidth="2" />

              <rect x="70" y="42" width="310" height="165" fill="#bbf7d0" opacity="0.55" />
              <rect x="380" y="42" width="310" height="165" fill="#fde68a" opacity="0.55" />
              <rect x="70" y="207" width="310" height="165" fill="#dbeafe" opacity="0.42" />
              <rect x="380" y="207" width="310" height="165" fill="#fecaca" opacity="0.38" />

              <line x1="70" y1="372" x2="690" y2="372" stroke="#020617" strokeWidth="2.5" />
              <line x1="70" y1="372" x2="70" y2="42" stroke="#020617" strokeWidth="2.5" />

              <text x="84" y="76" fill="#14532d" fontSize="16" fontWeight="950">Quick wins</text>
              <text x="404" y="76" fill="#78350f" fontSize="16" fontWeight="950">Projet structurant</text>
              <text x="84" y="404" fill="#020617" fontSize="14" fontWeight="950">Effort faible</text>
              <text x="580" y="404" fill="#020617" fontSize="14" fontWeight="950">Effort fort</text>
              <text x="28" y="102" fill="#020617" fontSize="14" fontWeight="950" transform="rotate(-90 28 102)">Impact élevé</text>

              {actions.map(([name, impact, effort, detail, color]) => {
                const cx = 70 + effort * 6.2;
                const cy = 372 - impact * 3.3;
                return (
                  <g key={name}>
                    <circle cx={cx} cy={cy} r="18" fill={color} stroke="#ffffff" strokeWidth="4" filter="url(#actionDotShadowDark)" />
                    <rect x={cx + 22} y={cy - 22} width="188" height="44" rx="20" fill="#ffffff" stroke="#64748b" strokeWidth="1.4" />
                    <text x={cx + 36} y={cy - 4} fill="#020617" fontSize="13" fontWeight="950">{name}</text>
                    <text x={cx + 36} y={cy + 14} fill="#1e293b" fontSize="10.5" fontWeight="850">Impact {impact} · Effort {effort}</text>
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
                background: "linear-gradient(135deg, #fee2e2, #ffffff)",
                border: "2px solid #fca5a5",
                boxShadow: "0 16px 38px rgba(185,28,28,0.14)",
              }}
            >
              <strong style={{ color: "#7f1d1d", fontSize: 16, fontWeight: 950 }}>
                Défaut actif : {active.name || "Dimension incorrecte"}
              </strong>
              <p
                style={{
                  margin: "8px 0 0",
                  color: "#7f1d1d",
                  fontSize: 13.5,
                  lineHeight: 1.55,
                  fontWeight: 850,
                }}
              >
                Prioriser les actions visibles au poste, testables en 24h et mesurables sur défaut qualité + exposition TMS.
              </p>
            </div>

            {actions.map(([name, impact, effort, detail, color]) => (
              <div
                key={name}
                style={{
                  padding: 14,
                  borderRadius: 20,
                  background: "#ffffff",
                  border: "2px solid rgba(15,23,42,0.12)",
                  boxShadow: "0 12px 30px rgba(15,23,42,0.10)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <strong style={{ color: "#020617", fontSize: 14.5, fontWeight: 950 }}>{name}</strong>
                  <span style={{ color, fontSize: 13, fontWeight: 950 }}>Impact {impact}</span>
                </div>
                <p
                  style={{
                    margin: "5px 0 0",
                    color: "#1e293b",
                    fontSize: 12.5,
                    lineHeight: 1.45,
                    fontWeight: 800,
                  }}
                >
                  {detail} Effort {effort}/100.
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
'''

# Replace body function under possible names
body_names = ["BodyMap", "BodyExposureMap", "BiomechanicalBodyMap", "BodyExposure"]
body_done = False
for name in body_names:
    if f"function {name}(" in text:
        text = replace_function(text, name, body_map.replace("function BodyMap(", f"function {name}("))
        body_done = True
        break

if not body_done:
    print("ATTENTION: fonction Body map non trouvée.")

# Replace portfolio under possible names
portfolio_names = ["ActionPortfolio", "PreventionPortfolio", "PortfolioActions", "ActionsPortfolio"]
portfolio_done = False
for name in portfolio_names:
    if f"function {name}(" in text:
        text = replace_function(text, name, portfolio.replace("function ActionPortfolio(", f"function {name}("))
        portfolio_done = True
        break

if not portfolio_done:
    print("ATTENTION: fonction Portefeuille actions non trouvée.")

# Global contrast cleanup
replacements = {
    '#94a3b8': '#334155',
    '#9ca3af': '#374151',
    '#a8b3c7': '#334155',
    '#9fb3d9': '#1e293b',
    '#94a8c6': '#1e293b',
    '#7c8aa5': '#1e293b',
    '#64748b': '#334155',
    'rgba(16, 26, 45, 0.58)': '#334155',
    'rgba(16, 26, 45, 0.62)': '#1e293b',
    'rgba(16, 26, 45, 0.72)': '#0f172a',
    'rgba(16, 26, 45, 0.78)': '#0f172a',
    'rgba(255, 255, 255, 0.65)': '#ffffff',
    'rgba(255, 255, 255, 0.72)': '#ffffff',
}

 for_old_new = list(replacements.items())
for old, new in for_old_new:
    text = text.replace(old, new)

if text != original:
    FILE.write_text(text, encoding="utf-8")
    print("DONE: Body map + Portefeuille actions rendus plus lisibles.")
    print(f"Backup: {backup}")
else:
    print("Aucun changement appliqué.")
