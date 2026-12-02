from pathlib import Path
from datetime import datetime
import re

FILE = Path("src/modules/quality-ergonomics-sbm/QualityErgonomicsSBM.jsx")

if not FILE.exists():
    raise SystemExit(f"Fichier introuvable: {FILE}")

src = FILE.read_text(encoding="utf-8")
original = src

backup = FILE.with_suffix(FILE.suffix + f".backup_force_bodymap_visible_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
backup.write_text(src, encoding="utf-8")

needle = "Body map · exposition biomécanique"

occurrences = [m.start() for m in re.finditer(re.escape(needle), src)]
print(f"Occurrences du titre Body map trouvées: {len(occurrences)}")

if not occurrences:
    raise SystemExit("ERREUR: titre visible introuvable. Ce n'est pas ce fichier qui affiche la section.")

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
                return i + 1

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
                if end < len(text) and text[end:end+1] == ";":
                    end += 1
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

  const zones = [
    { label: "Cou", score: 64, color: "#b45309", cause: "Flexion / rotation tête", x: 280, y: 115, lx: 435, ly: 80 },
    { label: "Épaules", score: 88, color: "#b91c1c", cause: "Élévation bras / portée", x: 222, y: 175, lx: 435, ly: 145 },
    { label: "Dos", score: 91, color: "#7f1d1d", cause: "Flexion tronc / maintien", x: 280, y: 292, lx: 435, ly: 210 },
    { label: "Poignet · main", score: 82, color: "#c2410c", cause: "Déviation / précision", x: 118, y: 505, lx: 24, ly: 330 },
    { label: "Genoux", score: 48, color: "#1d4ed8", cause: "Appui / station debout", x: 238, y: 590, lx: 435, ly: 475 },
  ];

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
              Body map · exposition biomécanique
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
              BODY MAP ANATOMIQUE ACTIVE · silhouette musculaire, zones TMS, lignes d’appel et scores segmentaires lisibles.
            </p>
          </div>

          <span
            style={{
              height: 36,
              display: "inline-flex",
              alignItems: "center",
              padding: "0 15px",
              borderRadius: 999,
              background: "#fee2e2",
              color: "#7f1d1d",
              border: "1px solid #fca5a5",
              fontSize: 11,
              fontWeight: 950,
              letterSpacing: "0.07em",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            Anatomical risk map
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(440px, 1fr) minmax(420px, 1.05fr)",
            gap: 24,
            alignItems: "center",
          }}
        >
          <div
            style={{
              minHeight: 720,
              borderRadius: 36,
              padding: 18,
              background:
                "radial-gradient(circle at 50% 12%, rgba(239,68,68,0.12), transparent 30%), linear-gradient(180deg, #ffffff 0%, #eef2ff 100%)",
              border: "2px solid rgba(15,23,42,0.18)",
              boxShadow:
                "inset 0 1px 0 rgba(255,255,255,0.9), 0 24px 60px rgba(15,23,42,0.16)",
            }}
          >
            <svg viewBox="0 0 600 760" style={{ width: "100%", height: "100%", display: "block" }}>
              <defs>
                <filter id="bodyMapStrongShadow" x="-40%" y="-40%" width="180%" height="180%">
                  <feDropShadow dx="0" dy="18" stdDeviation="12" floodColor="#020617" floodOpacity="0.28" />
                </filter>

                <linearGradient id="bodyMapMuscle" x1="0" x2="1">
                  <stop offset="0%" stopColor="#f7b992" />
                  <stop offset="50%" stopColor="#e87955" />
                  <stop offset="100%" stopColor="#b45309" />
                </linearGradient>

                <radialGradient id="bodyMapRed">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="bodyMapAmber">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </radialGradient>

                <pattern id="bodyMapMuscleLines" width="12" height="12" patternUnits="userSpaceOnUse">
                  <path d="M0 12 L12 0" stroke="rgba(127,29,29,0.38)" strokeWidth="1" />
                </pattern>
              </defs>

              <rect x="10" y="10" width="580" height="740" rx="36" fill="#ffffff" stroke="#94a3b8" strokeWidth="2" />
              <ellipse cx="300" cy="705" rx="150" ry="28" fill="rgba(2,6,23,0.22)" />

              <g filter="url(#bodyMapStrongShadow)">
                <circle cx="300" cy="82" r="42" fill="url(#bodyMapMuscle)" stroke="#7c2d12" strokeWidth="2.5" />
                <path d="M260 66 C276 25, 324 25, 340 66 C318 51, 282 51, 260 66Z" fill="#3f1f12" />
                <path d="M282 92 C290 99, 310 99, 318 92" fill="none" stroke="#7c2d12" strokeWidth="2" />

                <path d="M280 124 L270 168 H330 L320 124 Z" fill="url(#bodyMapMuscle)" stroke="#7c2d12" strokeWidth="2" />

                <path
                  d="M244 168 C210 230, 212 370, 244 448 C268 484, 332 484, 356 448 C388 370, 390 230, 356 168 C330 145, 270 145, 244 168Z"
                  fill="url(#bodyMapMuscle)"
                  stroke="#7c2d12"
                  strokeWidth="2.5"
                />

                <path d="M300 160 L300 464" stroke="#7f1d1d" strokeWidth="3.2" opacity="0.72" />
                <path d="M258 202 C274 218, 288 226, 300 228 C312 226, 326 218, 342 202" fill="none" stroke="#7f1d1d" strokeWidth="2.4" opacity="0.75" />
                <path d="M252 262 C274 278, 288 286, 300 287 C312 286, 326 278, 348 262" fill="none" stroke="#7f1d1d" strokeWidth="2.4" opacity="0.75" />
                <path d="M252 322 C274 338, 288 346, 300 347 C312 346, 326 338, 348 322" fill="none" stroke="#7f1d1d" strokeWidth="2.4" opacity="0.75" />
                <path d="M264 392 C280 406, 292 412, 300 412 C308 412, 320 406, 336 392" fill="none" stroke="#7f1d1d" strokeWidth="2.4" opacity="0.75" />

                <path d="M244 178 C268 164, 292 180, 298 218 C268 222, 246 208, 226 188Z" fill="#fb8a6b" stroke="#7f1d1d" strokeWidth="1.7" opacity="0.96" />
                <path d="M356 178 C332 164, 308 180, 302 218 C332 222, 354 208, 374 188Z" fill="#fb8a6b" stroke="#7f1d1d" strokeWidth="1.7" opacity="0.96" />

                <path d="M236 188 C174 214, 138 292, 122 405" stroke="url(#bodyMapMuscle)" strokeWidth="34" strokeLinecap="round" fill="none" />
                <path d="M364 188 C426 214, 462 292, 478 405" stroke="url(#bodyMapMuscle)" strokeWidth="34" strokeLinecap="round" fill="none" />
                <path d="M122 405 C110 466, 104 508, 96 555" stroke="url(#bodyMapMuscle)" strokeWidth="28" strokeLinecap="round" fill="none" />
                <path d="M478 405 C490 466, 496 508, 504 555" stroke="url(#bodyMapMuscle)" strokeWidth="28" strokeLinecap="round" fill="none" />
                <circle cx="96" cy="570" r="21" fill="url(#bodyMapMuscle)" stroke="#7c2d12" strokeWidth="1.8" />
                <circle cx="504" cy="570" r="21" fill="url(#bodyMapMuscle)" stroke="#7c2d12" strokeWidth="1.8" />

                <path d="M250 450 C272 492, 328 492, 350 450 L330 525 H270 Z" fill="#c2410c" stroke="#7c2d12" strokeWidth="2" opacity="0.96" />

                <path d="M270 522 C236 584, 232 640, 224 690" stroke="url(#bodyMapMuscle)" strokeWidth="36" strokeLinecap="round" />
                <path d="M330 522 C364 584, 368 640, 376 690" stroke="url(#bodyMapMuscle)" strokeWidth="36" strokeLinecap="round" />
              </g>

              <path
                d="M244 168 C210 230, 212 370, 244 448 C268 484, 332 484, 356 448 C388 370, 390 230, 356 168 C330 145, 270 145, 244 168Z"
                fill="url(#bodyMapMuscleLines)"
                opacity="0.6"
              />

              <ellipse cx="300" cy="145" rx="82" ry="50" fill="url(#bodyMapAmber)" />
              <ellipse cx="242" cy="190" rx="88" ry="58" fill="url(#bodyMapRed)" />
              <ellipse cx="358" cy="190" rx="88" ry="58" fill="url(#bodyMapRed)" />
              <ellipse cx="300" cy="330" rx="120" ry="104" fill="url(#bodyMapRed)" />
              <ellipse cx="96" cy="570" rx="56" ry="40" fill="url(#bodyMapAmber)" />
              <ellipse cx="504" cy="570" rx="56" ry="40" fill="url(#bodyMapAmber)" />
              <ellipse cx="238" cy="610" rx="50" ry="46" fill="url(#bodyMapAmber)" opacity="0.58" />
              <ellipse cx="362" cy="610" rx="50" ry="46" fill="url(#bodyMapAmber)" opacity="0.58" />

              {zones.map((z) => (
                <g key={z.label}>
                  <path
                    d={`M${z.x} ${z.y} C${(z.x + z.lx) / 2} ${z.y}, ${(z.x + z.lx) / 2} ${z.ly}, ${z.lx} ${z.ly}`}
                    fill="none"
                    stroke={z.color}
                    strokeWidth="3"
                  />
                  <circle cx={z.x} cy={z.y} r="8" fill={z.color} stroke="#ffffff" strokeWidth="3" />
                  <rect x={z.lx} y={z.ly - 19} width="152" height="38" rx="19" fill="#ffffff" stroke={z.color} strokeWidth="2" />
                  <text x={z.lx + 16} y={z.ly + 5} fill="#020617" fontSize="12" fontWeight="950">
                    {z.label} · {z.score}
                  </text>
                </g>
              ))}

              <text x="300" y="42" textAnchor="middle" fill="#020617" fontSize="16" fontWeight="950">
                Schéma anatomique TMS · opérateur textile
              </text>
              <text x="300" y="735" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="850">
                Défaut actif : {active.name || "Dimension incorrecte"} · {active.station || "Coupe textile"}
              </text>
            </svg>
          </div>

          <div style={{ display: "grid", gap: 14 }}>
            {zones.map((z) => (
              <div
                key={z.label}
                style={{
                  padding: 18,
                  borderRadius: 24,
                  background: "#ffffff",
                  border: `2px solid ${z.color}`,
                  boxShadow: `0 16px 34px ${z.color}22`,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
                  <strong style={{ color: "#020617", fontSize: 18, fontWeight: 950 }}>
                    {z.label}
                  </strong>
                  <strong style={{ color: z.color, fontSize: 19, fontWeight: 950 }}>
                    {z.score}/100
                  </strong>
                </div>

                <p
                  style={{
                    margin: "6px 0 12px",
                    color: "#0f172a",
                    fontSize: 13.5,
                    lineHeight: 1.45,
                    fontWeight: 850,
                  }}
                >
                  {z.cause}
                </p>

                <div
                  style={{
                    height: 16,
                    borderRadius: 999,
                    background: "#cbd5e1",
                    border: "1px solid #64748b",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${z.score}%`,
                      height: "100%",
                      borderRadius: 999,
                      background: `linear-gradient(90deg, ${z.color}, #020617)`,
                      boxShadow: `0 0 22px ${z.color}88`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
'''

replaced = 0
new_src = src

# Replace all candidate components containing the visible title.
# Work from the end to avoid index shifts.
ranges = []
for pos in occurrences:
    found = find_component_range(src, pos)
    if found:
        start, end, name = found
        ranges.append((start, end, name))

# Remove duplicates
unique = []
seen = set()
for r in ranges:
    key = (r[0], r[1])
    if key not in seen:
        seen.add(key)
        unique.append(r)

if not unique:
    raise SystemExit("ERREUR: impossible d'identifier le composant contenant le titre.")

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

print(f"DONE: {replaced} composant(s) body map remplacé(s).")
print(f"Backup: {backup}")
print("Cherche dans l'interface: BODY MAP ANATOMIQUE ACTIVE")
