from pathlib import Path
from datetime import datetime
import re

FILE = Path("src/modules/quality-ergonomics-sbm/QualityErgonomicsSBM.jsx")

if not FILE.exists():
    raise SystemExit(f"Fichier introuvable: {FILE}")

src = FILE.read_text(encoding="utf-8")

backup = FILE.with_suffix(FILE.suffix + f".backup_force_action_portfolio_visible_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
backup.write_text(src, encoding="utf-8")

needle = "Portefeuille actions · impact prévention × effort"

occurrences = [m.start() for m in re.finditer(re.escape(needle), src)]
print(f"Occurrences du titre Portefeuille actions trouvées: {len(occurrences)}")

if not occurrences:
    raise SystemExit("ERREUR: titre visible Portefeuille actions introuvable dans le fichier.")

component_start_pattern = re.compile(
    r"(function\s+([A-Za-z0-9_]+)\s*\([^)]*\)\s*\{|const\s+([A-Za-z0-9_]+)\s*=\s*\([^)]*\)\s*=>\s*\{|const\s+([A-Za-z0-9_]+)\s*=\s*\([^)]*\)\s*=>\s*\()"
)

def find_matching_brace(text, brace_pos):
    depth = 0
    i = brace_pos
    quote = None
    escape = False
    line_comment = False
    block_comment = False

    while i < len(text):
        ch = text[i]
        nxt = text[i + 1] if i + 1 < len(text) else ""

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
                end = i + 1
                if end < len(text) and text[end:end+1] == ";":
                    end += 1
                return end

        i += 1

    return None

def find_matching_paren(text, paren_pos):
    depth = 0
    i = paren_pos
    quote = None
    escape = False

    while i < len(text):
        ch = text[i]

        if quote:
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == quote:
                quote = None
            i += 1
            continue

        if ch in ['"', "'", "`"]:
            quote = ch
            i += 1
            continue

        if ch == "(":
            depth += 1
        elif ch == ")":
            depth -= 1
            if depth == 0:
                end = i + 1
                while end < len(text) and text[end] in " \r\n\t;":
                    end += 1
                return end

        i += 1

    return None

def find_component_range(text, title_pos):
    starts = [m for m in component_start_pattern.finditer(text[:title_pos])]
    if not starts:
        return None

    for m in reversed(starts):
        full = m.group(0)
        name = m.group(2) or m.group(3) or m.group(4)
        start = m.start()

        if name in ["buildReport", "getReportHtml"]:
            continue

        if full.rstrip().endswith("{"):
            brace = text.find("{", m.end() - 1)
            end = find_matching_brace(text, brace)
            if end and start < title_pos < end:
                return start, end, name

        if full.rstrip().endswith("("):
            paren = text.find("(", m.end() - 1)
            end = find_matching_paren(text, paren)
            if end and start < title_pos < end:
                return start, end, name

    return None

new_component_template = r'''
function __NAME__({ selected }) {
  const active = selected || {
    name: "Dimension incorrecte",
    station: "Coupe textile",
  };

  const actions = [
    {
      name: "Table réglable",
      impact: 92,
      effort: 48,
      color: "#1d4ed8",
      owner: "Méthodes + Production",
      deadline: "J+7",
      proof: "Photo avant/après + hauteur mesurée",
      target: "Réduire flexion du tronc et élévation des épaules.",
      indicator: "Score dos/épaules avant-après",
      status: "Prioritaire",
    },
    {
      name: "Standard visuel",
      impact: 78,
      effort: 24,
      color: "#15803d",
      owner: "Qualité",
      deadline: "J+3",
      proof: "Standard photo affiché au poste",
      target: "Clarifier les critères qualité et éviter les reprises.",
      indicator: "Baisse défaut dimension / pli / couture",
      status: "Quick win",
    },
    {
      name: "Support avant-bras",
      impact: 86,
      effort: 34,
      color: "#7e22ce",
      owner: "HSE + Maintenance",
      deadline: "J+14",
      proof: "Photo posture + retour opérateur",
      target: "Réduire charge épaules, poignet et précision forcée.",
      indicator: "Inconfort poignet-main",
      status: "Ergo",
    },
    {
      name: "Flux propre-sale",
      impact: 72,
      effort: 42,
      color: "#b45309",
      owner: "Production",
      deadline: "J+10",
      proof: "Mini plan flux + photo zone",
      target: "Diminuer salissures, reprises et déplacements inutiles.",
      indicator: "Nombre de reprises / déplacements",
      status: "Organisation",
    },
    {
      name: "QRQC quotidien",
      impact: 80,
      effort: 20,
      color: "#be123c",
      owner: "Manager ligne",
      deadline: "Quotidien",
      proof: "Fiche QRQC remplie",
      target: "Réagir plus vite aux écarts qualité-posture.",
      indicator: "Temps de réaction défaut",
      status: "Pilotage",
    },
    {
      name: "Formation geste",
      impact: 68,
      effort: 32,
      color: "#0e7490",
      owner: "HSE + Qualité",
      deadline: "J+30",
      proof: "Présence + observation geste",
      target: "Stabiliser le geste réel et la compréhension du standard.",
      indicator: "Conformité geste réel",
      status: "Standard",
    },
  ];

  const selectedAction = actions[0];

  return (
    <Card>
      <div
        style={{
          borderRadius: 32,
          padding: 26,
          background: "linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)",
          border: "2px solid rgba(15,23,42,0.16)",
          boxShadow: "0 24px 70px rgba(15,23,42,0.16)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", gap: 18, marginBottom: 24 }}>
          <div>
            <h3
              style={{
                margin: 0,
                color: "#020617",
                fontSize: 30,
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
                fontWeight: 850,
                lineHeight: 1.6,
              }}
            >
              ACTION PORTFOLIO PREMIUM ACTIVE · priorisation claire des actions selon impact TMS, effort terrain, preuve attendue et responsable.
            </p>
          </div>

          <span
            style={{
              height: 36,
              display: "inline-flex",
              alignItems: "center",
              padding: "0 15px",
              borderRadius: 999,
              background: "#dcfce7",
              color: "#14532d",
              border: "1px solid #86efac",
              fontSize: 11,
              fontWeight: 950,
              letterSpacing: "0.07em",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            Decision map
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(520px, 1.2fr) minmax(420px, 0.8fr)",
            gap: 24,
            alignItems: "stretch",
          }}
        >
          <div
            style={{
              minHeight: 520,
              borderRadius: 30,
              background:
                "linear-gradient(135deg, #dcfce7 0%, #eff6ff 45%, #fef3c7 100%)",
              border: "2px solid rgba(15,23,42,0.16)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.9), 0 20px 55px rgba(15,23,42,0.12)",
              overflow: "hidden",
              padding: 16,
            }}
          >
            <svg viewBox="0 0 820 520" style={{ width: "100%", height: "100%", display: "block" }}>
              <defs>
                <pattern id="actionPortfolioGrid" width="82" height="52" patternUnits="userSpaceOnUse">
                  <path d="M82 0H0V52" fill="none" stroke="rgba(15,23,42,0.18)" strokeWidth="1" />
                </pattern>

                <filter id="actionPortfolioShadow" x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow dx="0" dy="12" stdDeviation="8" floodColor="#020617" floodOpacity="0.28" />
                </filter>
              </defs>

              <rect x="78" y="52" width="660" height="355" rx="26" fill="url(#actionPortfolioGrid)" stroke="#475569" strokeWidth="2" />

              <rect x="78" y="52" width="330" height="177" fill="#bbf7d0" opacity="0.62" />
              <rect x="408" y="52" width="330" height="177" fill="#fde68a" opacity="0.62" />
              <rect x="78" y="229" width="330" height="178" fill="#dbeafe" opacity="0.48" />
              <rect x="408" y="229" width="330" height="178" fill="#fecaca" opacity="0.42" />

              <line x1="78" y1="407" x2="738" y2="407" stroke="#020617" strokeWidth="3" />
              <line x1="78" y1="407" x2="78" y2="52" stroke="#020617" strokeWidth="3" />

              <text x="96" y="88" fill="#14532d" fontSize="17" fontWeight="950">Quick wins</text>
              <text x="430" y="88" fill="#78350f" fontSize="17" fontWeight="950">Projets structurants</text>
              <text x="94" y="446" fill="#020617" fontSize="14" fontWeight="950">Effort faible</text>
              <text x="626" y="446" fill="#020617" fontSize="14" fontWeight="950">Effort fort</text>
              <text x="34" y="112" fill="#020617" fontSize="14" fontWeight="950" transform="rotate(-90 34 112)">Impact élevé</text>

              {actions.map((a) => {
                const cx = 78 + Math.max(5, Math.min(96, a.effort)) * 6.6;
                const cy = 407 - Math.max(5, Math.min(96, a.impact)) * 3.55;

                return (
                  <g key={a.name}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r="19"
                      fill={a.color}
                      stroke="#ffffff"
                      strokeWidth="4"
                      filter="url(#actionPortfolioShadow)"
                    />
                    <rect
                      x={cx + 24}
                      y={cy - 24}
                      width="210"
                      height="48"
                      rx="22"
                      fill="#ffffff"
                      stroke="#64748b"
                      strokeWidth="1.5"
                    />
                    <text x={cx + 40} y={cy - 5} fill="#020617" fontSize="13" fontWeight="950">
                      {a.name}
                    </text>
                    <text x={cx + 40} y={cy + 14} fill="#1e293b" fontSize="10.5" fontWeight="850">
                      Impact {a.impact} · Effort {a.effort}
                    </text>
                  </g>
                );
              })}

              <rect x="78" y="468" width="660" height="34" rx="17" fill="#020617" opacity="0.95" />
              <text x="408" y="490" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="900">
                Lecture : prioriser les actions en haut à gauche = impact élevé + effort faible
              </text>
            </svg>
          </div>

          <div style={{ display: "grid", gap: 14 }}>
            <div
              style={{
                padding: 18,
                borderRadius: 24,
                background: "linear-gradient(135deg, #fee2e2 0%, #ffffff 100%)",
                border: "2px solid #fca5a5",
                boxShadow: "0 16px 38px rgba(185,28,28,0.16)",
              }}
            >
              <span
                style={{
                  display: "inline-flex",
                  padding: "7px 11px",
                  borderRadius: 999,
                  background: "#fee2e2",
                  color: "#7f1d1d",
                  border: "1px solid #fca5a5",
                  fontSize: 11,
                  fontWeight: 950,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                Défaut actif
              </span>

              <h4
                style={{
                  margin: "12px 0 6px",
                  color: "#020617",
                  fontSize: 22,
                  fontWeight: 950,
                  letterSpacing: "-0.04em",
                }}
              >
                {active.name || "Dimension incorrecte"}
              </h4>

              <p
                style={{
                  margin: 0,
                  color: "#7f1d1d",
                  fontSize: 13.5,
                  lineHeight: 1.55,
                  fontWeight: 850,
                }}
              >
                Prioriser les actions visibles au poste, testables rapidement et mesurables sur défaut qualité + exposition TMS.
              </p>
            </div>

            {actions.map((a) => (
              <div
                key={a.name}
                style={{
                  padding: 15,
                  borderRadius: 22,
                  background: "#ffffff",
                  border: `2px solid ${a.color}`,
                  boxShadow: `0 14px 32px ${a.color}20`,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
                  <strong style={{ color: "#020617", fontSize: 15.5, fontWeight: 950 }}>
                    {a.name}
                  </strong>

                  <span
                    style={{
                      padding: "5px 9px",
                      borderRadius: 999,
                      background: `${a.color}18`,
                      color: a.color,
                      fontSize: 11,
                      fontWeight: 950,
                      border: `1px solid ${a.color}`,
                    }}
                  >
                    {a.status}
                  </span>
                </div>

                <p
                  style={{
                    margin: "6px 0",
                    color: "#0f172a",
                    fontSize: 12.5,
                    lineHeight: 1.45,
                    fontWeight: 800,
                  }}
                >
                  {a.target}
                </p>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 8,
                    marginTop: 10,
                  }}
                >
                  <div
                    style={{
                      padding: 9,
                      borderRadius: 14,
                      background: "#f8fafc",
                      border: "1px solid #cbd5e1",
                    }}
                  >
                    <p style={{ margin: 0, color: "#475569", fontSize: 10, fontWeight: 950, textTransform: "uppercase" }}>
                      Preuve
                    </p>
                    <p style={{ margin: "4px 0 0", color: "#020617", fontSize: 11.5, fontWeight: 800 }}>
                      {a.proof}
                    </p>
                  </div>

                  <div
                    style={{
                      padding: 9,
                      borderRadius: 14,
                      background: "#f8fafc",
                      border: "1px solid #cbd5e1",
                    }}
                  >
                    <p style={{ margin: 0, color: "#475569", fontSize: 10, fontWeight: 950, textTransform: "uppercase" }}>
                      Suivi
                    </p>
                    <p style={{ margin: "4px 0 0", color: "#020617", fontSize: 11.5, fontWeight: 800 }}>
                      {a.indicator}
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    marginTop: 10,
                    height: 11,
                    borderRadius: 999,
                    background: "#e2e8f0",
                    border: "1px solid #cbd5e1",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${a.impact}%`,
                      height: "100%",
                      background: `linear-gradient(90deg, ${a.color}, #020617)`,
                    }}
                  />
                </div>

                <p
                  style={{
                    margin: "8px 0 0",
                    color: "#334155",
                    fontSize: 11.5,
                    lineHeight: 1.45,
                    fontWeight: 800,
                  }}
                >
                  Responsable : <b>{a.owner}</b> · Échéance : <b>{a.deadline}</b>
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

occurrences = [m.start() for m in re.finditer(re.escape(needle), src)]
ranges = []

for pos in occurrences:
    found = find_component_range(src, pos)
    if found:
        start, end, name = found
        ranges.append((start, end, name))

unique = []
seen = set()
for r in ranges:
    key = (r[0], r[1])
    if key not in seen:
        seen.add(key)
        unique.append(r)

if not unique:
    raise SystemExit("ERREUR: impossible d'identifier le composant contenant Portefeuille actions.")

new_src = src
replaced = 0

for start, end, name in sorted(unique, reverse=True):
    if "buildReport" in src[start:end]:
        continue

    replacement = new_component_template.replace("__NAME__", name)
    new_src = new_src[:start] + replacement + "\n\n" + new_src[end:]
    replaced += 1
    print(f"REMPLACÉ: composant {name}")

if replaced == 0:
    raise SystemExit("ERREUR: aucun composant remplacé.")

FILE.write_text(new_src, encoding="utf-8")

print(f"DONE: {replaced} composant(s) portefeuille actions remplacé(s).")
print(f"Backup: {backup}")
print("Cherche dans l'interface: ACTION PORTFOLIO PREMIUM ACTIVE")
