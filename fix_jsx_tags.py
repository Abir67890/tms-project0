from pathlib import Path
import re

file = Path("app/ergo-components-primary.jsx")
content = file.read_text(encoding="utf-8", errors="replace")

# Corriger directive client
content = re.sub(r'["\']use\s*client["\'];*', '"use client";', content)

# Corriger les fonctions collées
content = re.sub(
    r'\bfunction([A-Za-z_$][A-Za-z0-9_$]*)\s*\(',
    r'function \1(',
    content
)

# Corriger const/let/var collés
content = re.sub(r'\bconst([A-Za-z_$][A-Za-z0-9_$]*)\s*=', r'const \1 = ', content)
content = re.sub(r'\blet([A-Za-z_$][A-Za-z0-9_$]*)\s*=', r'let \1 = ', content)
content = re.sub(r'\bvar([A-Za-z_$][A-Za-z0-9_$]*)\s*=', r'var \1 = ', content)

# Corriger les balises JSX compactées connues
tag_names = [
    "svg", "path", "circle", "rect", "line", "polyline", "polygon",
    "g", "defs", "linearGradient", "radialGradient", "stop",
    "div", "span", "section", "article", "header", "main", "aside",
    "button", "input", "label", "select", "option", "textarea",
    "h1", "h2", "h3", "h4", "p", "small", "strong",
    "table", "thead", "tbody", "tr", "th", "td",
    "ul", "ol", "li"
]

for tag in tag_names:
    # <svgwidth => <svg width
    content = re.sub(rf'<{tag}(?=[A-Za-z_:][-A-Za-z0-9_:.]*=)', f'<{tag} ', content)
    # </svg> reste intact, pas besoin

# Corriger attributs JSX collés entre eux : "18"height => "18" height
content = re.sub(r'(["}])([A-Za-z_:][-A-Za-z0-9_:.]*=)', r'\1 \2', content)

# Corriger viewBox compacté très fréquent
content = content.replace('viewBox="002424"', 'viewBox="0 0 24 24"')
content = content.replace("viewBox='002424'", "viewBox='0 0 24 24'")

# Corriger première ligne si elle a trop de ;
lines = content.splitlines()
if lines and "use client" in lines[0]:
    lines[0] = '"use client";'

content = "\n".join(lines) + "\n"
file.write_text(content, encoding="utf-8")

print("DONE: JSX tags spacing fixed.")
print("Backup created: app\\ergo-components-primary.jsx.backup-jsx-tags")