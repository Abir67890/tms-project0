from pathlib import Path
import re
import sys
import subprocess
from datetime import datetime

ROOT = Path(r"C:\Users\Hp\OneDrive\Documents\Arduino\ErgoAI_TMS\cockpit")
FILE = ROOT / "src" / "modules" / "quality-ergonomics-sbm" / "QualityErgonomicsSBM.jsx"

if not FILE.exists():
    print(f"ERREUR: fichier introuvable: {FILE}")
    sys.exit(1)

text = FILE.read_text(encoding="utf-8")
original = text

backup = FILE.with_suffix(FILE.suffix + f".backup_global_jsx_template_fix_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
backup.write_text(text, encoding="utf-8")
print(f"Backup créé: {backup}")

def replace_exact(before, after):
    global text
    count = text.count(before)
    if count:
        text = text.replace(before, after)
        print(f"OK exact x{count}: {before[:90]}")

# -------------------------------------------------------------------
# 1) Corrections exactes déjà vues dans ton fichier
# -------------------------------------------------------------------

replace_exact('style={{ width: `${percent}%` }}', 'style={{ width: percent + "%" }}')
replace_exact('style={{ width: `${groupPercent}%` }}', 'style={{ width: groupPercent + "%" }}')

replace_exact(
    'background: `conic-gradient(${C.green} ${Math.round((percent / 100) * 360)}deg, #E3DCD2 0deg)`,',
    'background: "conic-gradient(" + C.green + " " + Math.round((percent / 100) * 360) + "deg, #E3DCD2 0deg)",'
)

replace_exact(
    'className={`qei-status qei-status-${tone}`}',
    'className={"qei-status qei-status-" + tone}'
)

replace_exact(
    'value={`${selected.sev}/100`}',
    'value={selected.sev + "/100"}'
)

replace_exact(
    'note={`RPN ${selectedRpn}`}',
    'note={"RPN " + selectedRpn}'
)

replace_exact(
    'tag={`${doneCount}/${qrqcRows.length}`}',
    'tag={doneCount + "/" + qrqcRows.length}'
)

replace_exact(
    'd={`M${x - 44} 212 L${x - 16} 212`}',
    'd={"M" + (x - 44) + " 212 L" + (x - 16) + " 212"}'
)

replace_exact(
    'd={`M${x - 22} 202 L${x - 10} 212 L${x - 22} 222`}',
    'd={"M" + (x - 22) + " 202 L" + (x - 10) + " 212 L" + (x - 22) + " 222"}'
)

# -------------------------------------------------------------------
# 2) Réparations CSS parasites autour de .raci
# -------------------------------------------------------------------

text = text.replace("`}.raci {", ".raci {")
text = text.replace("`.raci {", ".raci {")
text = re.sub(r'`\s*(\.raci\s*\{)', r'\1', text)

# -------------------------------------------------------------------
# 3) Conversion générale des props JSX avec template literals simples
#    Exemple: tag={`${a}/${b}`} => tag={a + "/" + b}
#    Exemple: note={`RPN ${x}`} => note={"RPN " + x}
# -------------------------------------------------------------------

def convert_template_inner(inner):
    """
    Convertit un contenu de template literal simple en concaténation JS.
    Exemples:
    ${a}/100          -> a + "/100"
    RPN ${x}          -> "RPN " + x
    ${a}/${b}         -> a + "/" + b
    qei-status-${t}   -> "qei-status-" + t
    """
    parts = []
    pos = 0

    for m in re.finditer(r'\$\{([^{}]+)\}', inner):
        literal = inner[pos:m.start()]
        expr = m.group(1).strip()

        if literal:
            parts.append(repr(literal).replace("'", '"'))

        parts.append(expr)
        pos = m.end()

    tail = inner[pos:]
    if tail:
        parts.append(repr(tail).replace("'", '"'))

    if not parts:
        return repr(inner).replace("'", '"')

    return " + ".join(parts)

def convert_prop_templates(match):
    prop = match.group(1)
    inner = match.group(2)
    converted = convert_template_inner(inner)
    return f'{prop}={{{converted}}}'

# Props courantes dans ton module
prop_names = [
    "className", "tag", "value", "note", "title", "subtitle", "label",
    "d", "transform", "style", "href", "id", "aria-label"
]

for prop in prop_names:
    pattern = rf'({re.escape(prop)})=\{{`([^`]*\$\{{[^`]*?)`\}}'
    text = re.sub(pattern, convert_prop_templates, text)

# -------------------------------------------------------------------
# 4) Conversion spéciale style inline: width: `${x}%`
# -------------------------------------------------------------------

text = re.sub(
    r'width:\s*`\$\{([^{}]+)\}%`',
    r'width: \1 + "%"',
    text
)

text = re.sub(
    r'height:\s*`\$\{([^{}]+)\}%`',
    r'height: \1 + "%"',
    text
)

text = re.sub(
    r'left:\s*`\$\{([^{}]+)\}%`',
    r'left: \1 + "%"',
    text
)

text = re.sub(
    r'top:\s*`\$\{([^{}]+)\}%`',
    r'top: \1 + "%"',
    text
)

# -------------------------------------------------------------------
# 5) Conversion spéciale conic-gradient / linear-gradient dans objets style
# -------------------------------------------------------------------

text = re.sub(
    r'background:\s*`conic-gradient\(\$\{([^{}]+)\}\s+\$\{([^{}]+)\}deg,\s*([^`]+?)\)`',
    r'background: "conic-gradient(" + \1 + " " + \2 + "deg, \3)"',
    text
)

text = re.sub(
    r'background:\s*`linear-gradient\(([^`$]*?)\$\{([^{}]+)\}([^`]*)\)`',
    r'background: "linear-gradient(\1" + \2 + "\3)"',
    text
)

# -------------------------------------------------------------------
# 6) Recherche globale des backticks avec interpolation restants
# -------------------------------------------------------------------

FILE.write_text(text, encoding="utf-8")

print("\nÉcriture terminée.")
print(f"Modifications: {'oui' if text != original else 'non'}")

lines = text.splitlines()

print("\n--- Interpolations ${...} restantes ---")
remaining = []
for i, line in enumerate(lines, start=1):
    if "${" in line:
        remaining.append((i, line.strip()))

if not remaining:
    print("Aucune interpolation ${...} restante détectée.")
else:
    for i, line in remaining[:120]:
        print(f"{i}: {line}")
    if len(remaining) > 120:
        print(f"... {len(remaining) - 120} autres lignes non affichées.")

print("\n--- Backticks restants proches de JSX ---")
bt = []
for i, line in enumerate(lines, start=1):
    if "`" in line and ("className=" in line or "style=" in line or "tag=" in line or "value=" in line or "note=" in line or "d=" in line or "transform=" in line):
        bt.append((i, line.strip()))

if not bt:
    print("Aucun backtick JSX suspect restant.")
else:
    for i, line in bt[:120]:
        print(f"{i}: {line}")
    if len(bt) > 120:
        print(f"... {len(bt) - 120} autres lignes non affichées.")

print("\n--- Zone .raci ---")
for i, line in enumerate(lines, start=1):
    if ".raci" in line:
        start = max(1, i - 5)
        end = min(len(lines), i + 12)
        for n in range(start, end + 1):
            print(f"{n:5}: {lines[n-1]}")
        break

print("\n--- Test compilation via Next/Babel non lancé ici. Relance npm run dev après inspection. ---")
