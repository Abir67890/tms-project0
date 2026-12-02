from pathlib import Path
from datetime import datetime
import re

FILE = Path("src/modules/quality-ergonomics-sbm/QualityErgonomicsSBM.jsx")

if not FILE.exists():
    raise SystemExit(f"Fichier introuvable: {FILE}")

text = FILE.read_text(encoding="utf-8")
original = text

backup = FILE.with_suffix(FILE.suffix + f".backup_pro_checklist_content_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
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
        print(f"SKIP: function {name} non trouvée")
        return src, False

    a, b = rng
    print(f"OK: remplacement function {name}")
    return src[:a] + replacement.strip() + "\n\n" + src[b:], True


pro_helpers = r'''
const qeiProChecklistData = [
  {
    phase: "1. Sécuriser",
    objective: "Éviter que le défaut qualité ou la contrainte posturale se répète immédiatement.",
    priority: "Critique",
    owner: "Chef d’équipe + Qualité",
    frequency: "Début de poste + changement série",
    actions: [
      {
        action: "Bloquer temporairement la pièce ou le lot douteux",
        evidence: "Photo du défaut + référence commande + poste concerné",
        indicator: "Nombre de pièces isolées / reprises évitées",
        status: "À vérifier",
      },
      {
        action: "Identifier l’opérateur, la table, le tissu et la dimension concernée",
        evidence: "Fiche terrain avec poste, opérateur, matière, heure",
        indicator: "Traçabilité complète du défaut",
        status: "En cours",
      },
      {
        action: "Observer rapidement la posture réelle lors de la reprise",
        evidence: "Capture posture : dos, épaules, poignet, portée bras",
        indicator: "Zone corporelle dominante identifiée",
        status: "Prioritaire",
      },
    ],
  },
  {
    phase: "2. Observer",
    objective: "Comprendre le travail réel sans se limiter au standard prescrit.",
    priority: "Élevée",
    owner: "Ergonome / HSE + Production",
    frequency: "2 observations courtes par équipe",
    actions: [
      {
        action: "Comparer le geste prescrit avec le geste réellement réalisé",
        evidence: "Écart prescrit/réel : cadence, posture, portée, micro-pauses",
        indicator: "Nombre d’écarts significatifs observés",
        status: "À documenter",
      },
      {
        action: "Relever les contraintes textiles : poids, glisse, longueur, plis, instabilité",
        evidence: "Type tissu + difficulté manipulatoire + zone de tension",
        indicator: "Niveau de variabilité matière",
        status: "Terrain",
      },
      {
        action: "Repérer les moments où le contrôle qualité arrive trop tard",
        evidence: "Timestamp vidéo ou note d’observation",
        indicator: "Temps entre production et détection défaut",
        status: "Important",
      },
    ],
  },
  {
    phase: "3. Analyser",
    objective: "Relier le défaut qualité aux causes ergonomiques et organisationnelles.",
    priority: "Élevée",
    owner: "Qualité + Méthodes + HSE",
    frequency: "QRQC quotidien",
    actions: [
      {
        action: "Classer la cause selon les 5M : méthode, matière, machine, milieu, main-d’œuvre",
        evidence: "Ishikawa terrain avec cause principale et causes contributives",
        indicator: "Cause racine validée",
        status: "Analyse",
      },
      {
        action: "Évaluer la zone TMS dominante : cou, épaules, dos, poignets, genoux",
        evidence: "Body map + score segmentaire",
        indicator: "Score de risque par segment",
        status: "Diagnostic",
      },
      {
        action: "Calculer la criticité : fréquence × gravité × détectabilité",
        evidence: "Matrice criticité + RPN",
        indicator: "RPN avant action",
        status: "Mesuré",
      },
    ],
  },
  {
    phase: "4. Corriger",
    objective: "Mettre en place une action simple, visible et mesurable au poste.",
    priority: "Action",
    owner: "Production + Maintenance + Méthodes",
    frequency: "Sous 24h si criticité forte",
    actions: [
      {
        action: "Installer un support tissu ou avant-bras si la charge bras/épaules est élevée",
        evidence: "Photo avant/après + retour opérateur",
        indicator: "Réduction posture contrainte",
        status: "Action rapide",
      },
      {
        action: "Ajouter un gabarit ou repère visuel pour dimensions critiques",
        evidence: "Standard visuel affiché au poste",
        indicator: "Baisse défaut dimensionnel",
        status: "Standard",
      },
      {
        action: "Réorganiser le flux propre-sale pour réduire reprises et déplacements",
        evidence: "Mini schéma flux avant/après",
        indicator: "Temps de reprise et déplacements",
        status: "Organisation",
      },
    ],
  },
  {
    phase: "5. Contrôler",
    objective: "Vérifier que l’action améliore à la fois qualité, santé et performance.",
    priority: "Suivi",
    owner: "Qualité + HSE + Manager ligne",
    frequency: "J+1, J+7, J+30",
    actions: [
      {
        action: "Comparer les indicateurs avant/après",
        evidence: "Défauts, reprises, douleurs déclarées, temps cycle",
        indicator: "Gain qualité + prévention",
        status: "Suivi",
      },
      {
        action: "Valider avec opérateurs la facilité réelle du nouveau standard",
        evidence: "Feedback court opérateur + observation poste",
        indicator: "Acceptabilité terrain",
        status: "Validation",
      },
      {
        action: "Mettre à jour le standard si l’action est stable",
        evidence: "Standard photo + date + responsable",
        indicator: "Action pérennisée",
        status: "Clôture",
      },
    ],
  },
];

function StatusPill({ children, tone = "blue" }) {
  const palette = {
    red: ["#fee2e2", "#7f1d1d", "#fca5a5"],
    amber: ["#fef3c7", "#78350f", "#fcd34d"],
    green: ["#dcfce7", "#14532d", "#86efac"],
    blue: ["#dbeafe", "#1e3a8a", "#93c5fd"],
    purple: ["#ede9fe", "#4c1d95", "#c4b5fd"],
    slate: ["#e2e8f0", "#0f172a", "#94a3b8"],
  };

  const [bg, color, border] = palette[tone] || palette.blue;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: 28,
        padding: "0 10px",
        borderRadius: 999,
        background: bg,
        color,
        border: `1px solid ${border}`,
        fontSize: 11,
        fontWeight: 950,
        letterSpacing: "0.045em",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}

function ProChecklistSection({ selected }) {
  const active = selected || {
    name: "Dimension incorrecte",
    station: "Coupe textile",
    sev: 82,
    freq: 74,
  };

  const toneForPriority = (priority) => {
    if (priority === "Critique") return "red";
    if (priority === "Élevée") return "amber";
    if (priority === "Action") return "purple";
    if (priority === "Suivi") return "green";
    return "blue";
  };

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
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 18,
            alignItems: "flex-start",
            marginBottom: 22,
          }}
        >
          <div>
            <h3
              style={{
                margin: 0,
                color: "#020617",
                fontSize: 27,
                fontWeight: 950,
                letterSpacing: "-0.055em",
                lineHeight: 1.08,
              }}
            >
              Checklist terrain structurée · Qualité × Ergonomie × TMS
            </h3>
            <p
              style={{
                margin: "9px 0 0",
                color: "#0f172a",
                fontSize: 14,
                lineHeight: 1.65,
                fontWeight: 800,
                maxWidth: 900,
              }}
            >
              Une checklist opérationnelle pour transformer l’observation en décision : sécuriser le défaut,
              comprendre le geste réel, identifier les causes, corriger au poste et contrôler l’efficacité.
            </p>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
            <StatusPill tone="red">Défaut : {active.name}</StatusPill>
            <StatusPill tone="blue">Poste : {active.station}</StatusPill>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(150px, 1fr))",
            gap: 12,
            marginBottom: 22,
          }}
        >
          {[
            ["Criticité", `${active.sev || 82}/100`, "Priorité prévention", "#b91c1c"],
            ["Fréquence", `${active.freq || 74}%`, "Répétition terrain", "#b45309"],
            ["Preuve", "Photo + vidéo", "Décision traçable", "#1d4ed8"],
            ["Suivi", "J+1 / J+7 / J+30", "Stabilité action", "#15803d"],
          ].map(([label, value, detail, color]) => (
            <div
              key={label}
              style={{
                padding: 16,
                borderRadius: 22,
                background: "#ffffff",
                border: "2px solid rgba(15,23,42,0.11)",
                boxShadow: "0 14px 34px rgba(15,23,42,0.10)",
              }}
            >
              <p
                style={{
                  margin: 0,
                  color: "#475569",
                  fontSize: 11,
                  fontWeight: 950,
                  textTransform: "uppercase",
                  letterSpacing: "0.065em",
                }}
              >
                {label}
              </p>
              <p
                style={{
                  margin: "7px 0 3px",
                  color,
                  fontSize: 24,
                  fontWeight: 950,
                  letterSpacing: "-0.045em",
                }}
              >
                {value}
              </p>
              <p
                style={{
                  margin: 0,
                  color: "#1e293b",
                  fontSize: 12.5,
                  fontWeight: 800,
                  lineHeight: 1.45,
                }}
              >
                {detail}
              </p>
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gap: 16 }}>
          {qeiProChecklistData.map((phase, phaseIndex) => (
            <div
              key={phase.phase}
              style={{
                borderRadius: 26,
                background: "#ffffff",
                border: "2px solid rgba(15,23,42,0.12)",
                boxShadow: "0 18px 46px rgba(15,23,42,0.10)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "220px 1fr 190px",
                  gap: 16,
                  alignItems: "center",
                  padding: "16px 18px",
                  background:
                    phaseIndex === 0
                      ? "linear-gradient(90deg, #fee2e2, #ffffff)"
                      : phaseIndex === 1
                      ? "linear-gradient(90deg, #fef3c7, #ffffff)"
                      : phaseIndex === 2
                      ? "linear-gradient(90deg, #ede9fe, #ffffff)"
                      : phaseIndex === 3
                      ? "linear-gradient(90deg, #dbeafe, #ffffff)"
                      : "linear-gradient(90deg, #dcfce7, #ffffff)",
                  borderBottom: "1px solid rgba(15,23,42,0.12)",
                }}
              >
                <div>
                  <p
                    style={{
                      margin: 0,
                      color: "#020617",
                      fontSize: 18,
                      fontWeight: 950,
                      letterSpacing: "-0.03em",
                    }}
                  >
                    {phase.phase}
                  </p>
                  <div style={{ marginTop: 8 }}>
                    <StatusPill tone={toneForPriority(phase.priority)}>{phase.priority}</StatusPill>
                  </div>
                </div>

                <p
                  style={{
                    margin: 0,
                    color: "#0f172a",
                    fontSize: 14,
                    lineHeight: 1.55,
                    fontWeight: 850,
                  }}
                >
                  {phase.objective}
                </p>

                <div style={{ display: "grid", gap: 6 }}>
                  <p style={{ margin: 0, color: "#334155", fontSize: 12, fontWeight: 950 }}>
                    Responsable
                  </p>
                  <p style={{ margin: 0, color: "#020617", fontSize: 13, fontWeight: 900 }}>
                    {phase.owner}
                  </p>
                  <p style={{ margin: "3px 0 0", color: "#475569", fontSize: 12, fontWeight: 800 }}>
                    {phase.frequency}
                  </p>
                </div>
              </div>

              <div style={{ padding: 16, display: "grid", gap: 10 }}>
                {phase.actions.map((item, index) => (
                  <div
                    key={item.action}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "42px 1.4fr 1.1fr 0.9fr 120px",
                      gap: 12,
                      alignItems: "stretch",
                      padding: 12,
                      borderRadius: 18,
                      background: "#f8fafc",
                      border: "1px solid rgba(15,23,42,0.12)",
                    }}
                  >
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 14,
                        display: "grid",
                        placeItems: "center",
                        background: "#020617",
                        color: "#ffffff",
                        fontSize: 13,
                        fontWeight: 950,
                      }}
                    >
                      {phaseIndex + 1}.{index + 1}
                    </div>

                    <div>
                      <p
                        style={{
                          margin: 0,
                          color: "#020617",
                          fontSize: 13.5,
                          lineHeight: 1.5,
                          fontWeight: 950,
                        }}
                      >
                        {item.action}
                      </p>
                    </div>

                    <div>
                      <p style={{ margin: 0, color: "#475569", fontSize: 10.5, fontWeight: 950, textTransform: "uppercase" }}>
                        Preuve attendue
                      </p>
                      <p style={{ margin: "4px 0 0", color: "#1e293b", fontSize: 12.5, lineHeight: 1.45, fontWeight: 800 }}>
                        {item.evidence}
                      </p>
                    </div>

                    <div>
                      <p style={{ margin: 0, color: "#475569", fontSize: 10.5, fontWeight: 950, textTransform: "uppercase" }}>
                        Indicateur
                      </p>
                      <p style={{ margin: "4px 0 0", color: "#1e293b", fontSize: 12.5, lineHeight: 1.45, fontWeight: 800 }}>
                        {item.indicator}
                      </p>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end" }}>
                      <StatusPill tone={index === 0 ? "red" : index === 1 ? "amber" : "blue"}>
                        {item.status}
                      </StatusPill>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: 18,
            padding: 18,
            borderRadius: 24,
            background: "linear-gradient(135deg, #eff6ff, #ffffff)",
            border: "2px solid #bfdbfe",
          }}
        >
          <strong style={{ color: "#1e3a8a", fontSize: 15, fontWeight: 950 }}>
            Utilisation pratique dans ton projet ErgoAI TMS
          </strong>
          <p
            style={{
              margin: "8px 0 0",
              color: "#0f172a",
              fontSize: 13.5,
              lineHeight: 1.65,
              fontWeight: 800,
            }}
          >
            Cette checklist peut être affichée après le diagnostic visuel : elle transforme les résultats en plan d’action.
            Chaque ligne doit produire une preuve terrain, un indicateur mesurable et une décision exploitable par HSE,
            qualité, méthodes et production.
          </p>
        </div>
      </div>
    </Card>
  );
}
'''
'''

# Insert helpers if not already present
if "const qeiProChecklistData =" not in text:
    insert_pos = text.find("function Roadmap(")
    if insert_pos == -1:
        insert_pos = text.find("function TextileWorkstationSchema(")
    if insert_pos == -1:
        insert_pos = 0
    text = text[:insert_pos] + pro_helpers.strip() + "\n\n" + text[insert_pos:]

# Try to replace existing checklist-like functions
candidates = [
    "QRQCFlow",
    "QRQCWorkflow",
    "ActiveChecklist",
    "QualityChecklist",
    "ChecklistActive",
    "ProChecklistSection",
]

replaced = False
for name in candidates:
    if f"function {name}(" in text:
        text, ok = replace_function(text, name, pro_helpers.split("function ProChecklistSection", 1)[0] + pro_helpers[pro_helpers.find("function ProChecklistSection"):].replace("function ProChecklistSection(", f"function {name}("))
        if ok:
            replaced = True
            break

# If no checklist function exists, insert the component before export/default area
if not replaced and "function ProChecklistSection(" not in text:
    insert_pos = text.find("export default")
    if insert_pos == -1:
        insert_pos = len(text)
    text = text[:insert_pos] + "\n\n" + pro_helpers.strip() + "\n\n" + text[insert_pos:]
    print("OK: ProChecklistSection ajoutée")

# Add ProChecklistSection to render if possible, after BodyMap or ActionPortfolio usage
if "ProChecklistSection selected={selected}" not in text and "<ProChecklistSection" not in text:
    patterns = [
        r"(<ActionPortfolio\s+selected=\{selected\}\s*/>)",
        r"(<PortfolioActions\s+selected=\{selected\}\s*/>)",
        r"(<ActionsPortfolio\s+selected=\{selected\}\s*/>)",
        r"(<BodyMap\s+selected=\{selected\}\s*/>)",
        r"(<BodyExposureMap\s+selected=\{selected\}\s*/>)",
    ]

    inserted = False
    for pat in patterns:
        m = re.search(pat, text)
        if m:
            text = text[:m.end()] + "\n\n        <ProChecklistSection selected={selected} />" + text[m.end():]
            inserted = True
            print("OK: ProChecklistSection insérée dans le rendu")
            break

    if not inserted:
        print("NOTE: composant ProChecklistSection créé, mais insertion automatique dans le rendu non trouvée.")
        print("Ajoute manuellement: <ProChecklistSection selected={selected} />")

# Strong text readability globally
replacements = {
    'color: "#64748b"': 'color: "#334155"',
    'color: "#94a3b8"': 'color: "#334155"',
    'color: "#9ca3af"': 'color: "#374151"',
    'color: "rgba(16, 26, 45, 0.58)"': 'color: "#334155"',
    'color: "rgba(16, 26, 45, 0.62)"': 'color: "#1e293b"',
    'color: "rgba(16, 26, 45, 0.72)"': 'color: "#0f172a"',
    'color: "rgba(16, 26, 45, 0.78)"': 'color: "#0f172a"',
}

for old, new in replacements.items():
    text = text.replace(old, new)

if text != original:
    FILE.write_text(text, encoding="utf-8")
    print("DONE: écritures + données checklist améliorées.")
    print(f"Backup: {backup}")
else:
    print("Aucun changement appliqué.")
