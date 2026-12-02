from pathlib import Path
from datetime import datetime
import re
import sys

ROOT = Path(r"C:\Users\Hp\OneDrive\Documents\Arduino\ErgoAI_TMS\cockpit")
FILE = ROOT / "src" / "modules" / "quality-ergonomics-sbm" / "QualityErgonomicsSBM.jsx"

if not FILE.exists():
    print(f"ERREUR: fichier introuvable: {FILE}")
    sys.exit(1)

text = FILE.read_text(encoding="utf-8")
lines = text.splitlines()

backup = FILE.with_suffix(FILE.suffix + f".backup_unexpected_eof_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
backup.write_text(text, encoding="utf-8")
print(f"Backup créé: {backup}")

def strip_strings_and_comments(src):
    out = []
    i = 0
    n = len(src)
    state = "code"
    quote = ""
    while i < n:
        c = src[i]
        nxt = src[i+1] if i + 1 < n else ""

        if state == "code":
            if c == "/" and nxt == "/":
                state = "line_comment"
                out.append("  ")
                i += 2
                continue
            if c == "/" and nxt == "*":
                state = "block_comment"
                out.append("  ")
                i += 2
                continue
            if c in ("'", '"', "`"):
                quote = c
                state = "string"
                out.append(" ")
                i += 1
                continue
            out.append(c)
            i += 1
            continue

        if state == "line_comment":
            if c == "\n":
                state = "code"
                out.append("\n")
            else:
                out.append(" ")
            i += 1
            continue

        if state == "block_comment":
            if c == "*" and nxt == "/":
                state = "code"
                out.append("  ")
                i += 2
            else:
                out.append("\n" if c == "\n" else " ")
                i += 1
            continue

        if state == "string":
            if c == "\\":
                out.append(" ")
                if i + 1 < n:
                    out.append(" ")
                    i += 2
                else:
                    i += 1
                continue
            if c == quote:
                state = "code"
                out.append(" ")
                i += 1
                continue
            out.append("\n" if c == "\n" else " ")
            i += 1
            continue

    return "".join(out), state, quote

clean, state, quote = strip_strings_and_comments(text)

pairs = {"{": "}", "(": ")", "[": "]"}
opens = set(pairs.keys())
closes = {v: k for k, v in pairs.items()}
stack = []

line = 1
col = 0
for ch in clean:
    if ch == "\n":
        line += 1
        col = 0
        continue
    col += 1
    if ch in opens:
        stack.append((ch, line, col))
    elif ch in closes:
        if stack and stack[-1][0] == closes[ch]:
            stack.pop()
        else:
            print(f"FERMETURE EN TROP: {ch} ligne {line}, colonne {col}")

print("\n--- État chaînes/commentaires ---")
print(f"state final: {state} {quote if quote else ''}")

print("\n--- Blocs ouverts restants ---")
if not stack:
    print("Aucun bloc (), {}, [] ouvert selon l'analyse simplifiée.")
else:
    for item in stack[-30:]:
        print(f"ouvert {item[0]} ligne {item[1]}, colonne {item[2]}")

print("\n--- Dernières 80 lignes du fichier ---")
start = max(1, len(lines) - 79)
for n in range(start, len(lines) + 1):
    print(f"{n:5}: {lines[n-1]}")

print("\n--- Recherche exports / fin de composant ---")
for i, l in enumerate(lines, start=1):
    if re.search(r'export\s+default|export\s*\{|function\s+QualityErgonomicsSBM|const\s+QualityErgonomicsSBM', l):
        print(f"{i}: {l}")

# Réparation minimale seulement si la fin est clairement des blocs JS ouverts.
# On ajoute les fermetures attendues dans l'ordre inverse.
if stack:
    closers = "".join(pairs[o] for o, _, _ in reversed(stack))
    print("\nFermetures théoriques nécessaires à la fin:")
    print(closers)

    # Sécurité: ne pas auto-écrire si trop de fermetures, car ça signale une grosse casse plus haut.
    if len(closers) <= 6 and state == "code":
        repaired = text.rstrip() + "\n\n/* EOF auto-fix: closing unbalanced JS blocks */\n" + closers + "\n"
        FILE.write_text(repaired, encoding="utf-8")
        print("\nOK: fermeture minimale ajoutée à la fin du fichier.")
    else:
        print("\nPAS d'auto-fix: trop de blocs ouverts ou chaîne/commentaire non fermé.")
        print("Envoie-moi la sortie 'Blocs ouverts restants' + les dernières 80 lignes.")
else:
    print("\nPas de fermeture JS évidente à ajouter.")
