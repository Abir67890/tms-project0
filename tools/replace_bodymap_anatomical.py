from pathlib import Path
from datetime import datetime
import re

FILE = Path("src/modules/quality-ergonomics-sbm/QualityErgonomicsSBM.jsx")

if not FILE.exists():
    raise SystemExit(f"Fichier introuvable: {FILE}")

text = FILE.read_text(encoding="utf-8")
original = text

backup = FILE.with_suffix(FILE.suffix + f".backup_anatomical_bodymap_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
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
        return src, False

    a, b = rng
    return src[:a] + replacement.strip() + "\n\n" + src[b:], True


new_bodymap = r'''
function BodyMap({ selected }) {
  const active = selected || {
    name: "Dimension incorrecte",
    station: "Coupe textile",
  };

  const zones = [
    {
      label: "Cou",
      score: 64,
      color: "#b45309",
      cause: "Flexion / rotation tête",
      side: "right",
      x: 292,
      y: 70,
      lx: 410,
      ly: 45,
    },
    {
      label: "Épaules",
      score: 88,
      color: "#b91c1c",
      cause: "Élévation bras / portée",
      side: "right",
      x: 260,
      y: 124,
      lx: 410,
      ly: 105,
    },
    {
      label: "Dos",
      score: 91,
      color: "#7f1d1d",
      cause: "Flexion tronc / maintien",
      side: "right",
      x: 250,
      y: 205,
      lx: 410,
      ly: 165,
    },
    {
      label: "Poignet · main",
      score: 82,
      color: "#c2410c",
      cause: "Déviation / précision",
      side: "left",
      x: 118,
      y: 292,
      lx: 20,
      ly: 245,
    },
    {
      label: "Genoux",
      score: 48,
      color: "#1d4ed8",
      cause: "Appui / station debout",
      side: "right",
      x: 244,
      y: 410,
      lx: 410,
      ly: 385,
    },
  ];

  const leftZones = zones.filter((z) => z.side === "left");
  const rightZones = zones.filter((z) => z.side === "right");

  const ZoneList = ({ items }) => (
    <div style={{ display: "grid", gap: 12 }}>
      {items.map((z) => (
        <div
          key={z.label}
          style={{
            padding: 16,
            borderRadius: 22,
            background: "#ffffff",
            border: `2px solid ${z.color}`,
            boxShadow: `0 16px 34px ${z.color}22`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
            <strong style={{ color: "#020617", fontSize: 17, fontWeight: 950 }}>
              {z.label}
            </strong>
            <strong style={{ color: z.color, fontSize: 18, fontWeight: 950 }}>
              {z.score}/100
            </strong>
          </div>

          <p
            style={{
              margin: "6px 0 12px",
              color: "#0f172a",
              fontSize: 13,
              lineHeight: 1.45,
              fontWeight: 850,
            }}
          >
            {z.cause}
          </p>

          <div
            style={{
              height: 15,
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
  );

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
        <div style={{ display: "flex", justifyContent: "space-between", gap: 18, marginBottom: 22 }}>
          <div>
            <h3
              style={{
                margin: 0,
                color: "#020617",
                fontSize: 28,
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
              Cartographie anatomique lisible : muscles stylisés, zones TMS, lignes d’appel et scores segmentaires.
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
            }}
          >
            Anatomical risk map
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "300px minmax(420px, 1fr) 300px",
            gap: 22,
            alignItems: "center",
          }}
        >
          <ZoneList items={leftZones.length ? leftZones : zones.slice(0, 2)} />

          <div
            style={{
              minHeight: 650,
              borderRadius: 36,
              padding: 18,
              background:
                "radial-gradient(circle at 50% 12%, rgba(239,68,68,0.12), transparent 30%), linear-gradient(180deg, #ffffff 0%, #eef2ff 100%)",
              border: "2px solid rgba(15,23,42,0.18)",
              boxShadow:
                "inset 0 1px 0 rgba(255,255,255,0.9), 0 24px 60px rgba(15,23,42,0.16)",
            }}
          >
            <svg viewBox="0 0 560 650" style={{ width: "100%", height: "100%", display: "block" }}>
              <defs>
                <filter id="anatomyShadow" x="-40%" y="-40%" width="180%" height="180%">
                  <feDropShadow dx="0" dy="18" stdDeviation="12" floodColor="#020617" floodOpacity="0.25" />
                </filter>

                <linearGradient id="muscleSkin" x1="0" x2="1">
                  <stop offset="0%" stopColor="#f7b992" />
                  <stop offset="50%" stopColor="#e87955" />
                  <stop offset="100%" stopColor="#b45309" />
                </linearGradient>

                <linearGradient id="muscleRed" x1="0" x2="1">
                  <stop offset="0%" stopColor="#fb7185" />
                  <stop offset="55%" stopColor="#dc2626" />
                  <stop offset="100%" stopColor="#7f1d1d" />
                </linearGradient>

                <radialGradient id="riskRed">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="riskAmber">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </radialGradient>

                <pattern id="muscleLines" width="12" height="12" patternUnits="userSpaceOnUse">
                  <path d="M0 12 L12 0" stroke="rgba(127,29,29,0.28)" strokeWidth="1" />
                </pattern>
              </defs>

              <rect x="10" y="10" width="540" height="630" rx="36" fill="#ffffff" stroke="#94a3b8" strokeWidth="2" />
              <ellipse cx="280" cy="610" rx="135" ry="24" fill="rgba(2,6,23,0.20)" />

              <g filter="url(#anatomyShadow)">
                {/* Head */}
                <circle cx="280" cy="72" r="38" fill="url(#muscleSkin)" stroke="#7c2d12" strokeWidth="2.4" />
                <path d="M244 59 C258 25, 304 25, 318 59 C297 47, 265 47, 244 59Z" fill="#3f1f12" />
                <path d="M264 78 C272 85, 287 85, 296 78" fill="none" stroke="#7c2d12" strokeWidth="2" />

                {/* Neck */}
                <path d="M260 110 L252 150 H308 L300 110 Z" fill="url(#muscleSkin)" stroke="#7c2d12" strokeWidth="2" />

                {/* Torso muscles */}
                <path d="M226 150 C198 205, 198 318, 226 388 C247 418, 313 418, 334 388 C362 318, 362 205, 334 150 C312 132, 248 132, 226 150Z" fill="url(#muscleSkin)" stroke="#7c2d12" strokeWidth="2.4" />
                <path d="M280 144 L280 402" stroke="#7f1d1d" strokeWidth="3" opacity="0.65" />
                <path d="M240 178 C252 192, 266 199, 280 202 C294 199, 308 192, 320 178" fill="none" stroke="#7f1d1d" strokeWidth="2.3" opacity="0.7" />
                <path d="M232 230 C250 244, 266 251, 280 252 C294 251, 310 244, 328 230" fill="none" stroke="#7f1d1d" strokeWidth="2.3" opacity="0.7" />
                <path d="M232 282 C250 296, 266 303, 280 304 C294 303, 310 296, 328 282" fill="none" stroke="#7f1d1d" strokeWidth="2.3" opacity="0.7" />
                <path d="M242 340 C258 354, 270 360, 280 360 C290 360, 302 354, 318 340" fill="none" stroke="#7f1d1d" strokeWidth="2.3" opacity="0.7" />

                {/* Pectorals */}
                <path d="M226 158 C248 150, 270 162, 278 194 C248 198, 228 188, 210 170Z" fill="#fb8a6b" stroke="#7f1d1d" strokeWidth="1.5" opacity="0.9" />
                <path d="M334 158 C312 150, 290 162, 282 194 C312 198, 332 188, 350 170Z" fill="#fb8a6b" stroke="#7f1d1d" strokeWidth="1.5" opacity="0.9" />

                {/* Arms */}
                <path d="M220 165 C165 187, 132 252, 118 338" stroke="url(#muscleSkin)" strokeWidth="30" strokeLinecap="round" fill="none" />
                <path d="M340 165 C395 187, 428 252, 442 338" stroke="url(#muscleSkin)" strokeWidth="30" strokeLinecap="round" fill="none" />
                <path d="M118 338 C108 385, 103 420, 96 465" stroke="url(#muscleSkin)" strokeWidth="24" strokeLinecap="round" fill="none" />
                <path d="M442 338 C452 385, 457 420, 464 465" stroke="url(#muscleSkin)" strokeWidth="24" strokeLinecap="round" fill="none" />
                <circle cx="94" cy="478" r="18" fill="url(#muscleSkin)" stroke="#7c2d12" strokeWidth="1.8" />
                <circle cx="466" cy="478" r="18" fill="url(#muscleSkin)" stroke="#7c2d12" strokeWidth="1.8" />

                {/* Pelvis */}
                <path d="M230 390 C250 425, 310 425, 330 390 L310 455 H250 Z" fill="#c2410c" stroke="#7c2d12" strokeWidth="2" opacity="0.9" />

                {/* Legs */}
                <path d="M250 445 C218 498, 215 548, 208 596" stroke="url(#muscleSkin)" strokeWidth="32" strokeLinecap="round" />
                <path d="M310 445 C342 498, 345 548, 352 596" stroke="url(#muscleSkin)" strokeWidth="32" strokeLinecap="round" />
                <path d="M228 596 H188" stroke="#7c2d12" strokeWidth="16" strokeLinecap="round" />
                <path d="M332 596 H372" stroke="#7c2d12" strokeWidth="16" strokeLinecap="round" />
              </g>

              {/* Muscle texture overlays */}
              <path d="M226 150 C198 205, 198 318, 226 388 C247 418, 313 418, 334 388 C362 318, 362 205, 334 150 C312 132, 248 132, 226 150Z" fill="url(#muscleLines)" opacity="0.55" />

              {/* Risk hotspots */}
              <ellipse cx="280" cy="126" rx="76" ry="44" fill="url(#riskAmber)" />
              <ellipse cx="225" cy="168" rx="78" ry="50" fill="url(#riskRed)" />
              <ellipse cx="335" cy="168" rx="78" ry="50" fill="url(#riskRed)" />
              <ellipse cx="280" cy="282" rx="108" ry="92" fill="url(#riskRed)" />
              <ellipse cx="96" cy="468" rx="50" ry="36" fill="url(#riskAmber)" />
              <ellipse cx="466" cy="468" rx="50" ry="36" fill="url(#riskAmber)" />
              <ellipse cx="222" cy="505" rx="44" ry="42" fill="url(#riskAmber)" opacity="0.52" />
              <ellipse cx="338" cy="505" rx="44" ry="42" fill="url(#riskAmber)" opacity="0.52" />

              {/* Callout lines and labels */}
              {zones.map((z) => (
                <g key={z.label}>
                  <path
                    d={`M${z.x} ${z.y} C${(z.x + z.lx) / 2} ${z.y}, ${(z.x + z.lx) / 2} ${z.ly}, ${z.lx} ${z.ly}`}
                    fill="none"
                    stroke={z.color}
                    strokeWidth="2.6"
                  />
                  <circle cx={z.x} cy={z.y} r="8" fill={z.color} stroke="#ffffff" strokeWidth="3" />
                  <rect
                    x={z.side === "right" ? z.lx : z.lx - 150}
                    y={z.ly - 17}
                    width="150"
                    height="34"
                    rx="17"
                    fill="#ffffff"
                    stroke={z.color}
                    strokeWidth="2"
                  />
                  <text
                    x={z.side === "right" ? z.lx + 16 : z.lx - 134}
                    y={z.ly + 5}
                    fill="#020617"
                    fontSize="12"
                    fontWeight="950"
                  >
                    {z.label} · {z.score}
                  </text>
                </g>
              ))}

              <text x="280" y="38" textAnchor="middle" fill="#020617" fontSize="15" fontWeight="950">
                Schéma anatomique TMS · opérateur textile
              </text>
              <text x="280" y="630" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="850">
                Défaut actif : {active.name || "Dimension incorrecte"} · {active.station || "Coupe textile"}
              </text>
            </svg>
          </div>

          <ZoneList items={rightZones.length ? rightZones : zones.slice(2)} />
        </div>
      </div>
    </Card>
  );
}
'''

names = ["BodyMap", "BodyExposureMap", "BiomechanicalBodyMap", "BodyExposure"]
done = False

for name in names:
    if f"function {name}(" in text:
        repl = new_bodymap.replace("function BodyMap(", f"function {name}(")
        text, ok = replace_function(text, name, repl)
        if ok:
            print(f"OK: {name} remplacée par body map anatomique.")
            done = True
            break

if not done:
    raise SystemExit("ERREUR: aucune fonction BodyMap/BodyExposureMap/BiomechanicalBodyMap trouvée.")

FILE.write_text(text, encoding="utf-8")
print(f"DONE. Backup: {backup}")
