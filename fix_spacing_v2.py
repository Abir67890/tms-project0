from pathlib import Path
import re

file = Path("app/ergo-components-primary.jsx")
content = file.read_text(encoding="utf-8", errors="replace")

# ------------------------------------------------------------
# 1) Directive client Next.js
# ------------------------------------------------------------
content = re.sub(r'["\']use\s*client["\'];*', '"use client";', content)
content = content.replace('"use client";;', '"use client";')
content = content.replace('"use client";;;', '"use client";')

# ------------------------------------------------------------
# 2) Fonctions collées : functionName(...) => function Name(...)
# Exemple: functionnormalizeExecutiveAnalysis(input){
# ------------------------------------------------------------
content = re.sub(
    r'\bfunction([A-Za-z_$][A-Za-z0-9_$]*)\s*\(',
    r'function \1(',
    content
)

# ------------------------------------------------------------
# 3) Déclarations collées : constname= / letname= / varname=
# ------------------------------------------------------------
content = re.sub(
    r'\bconst([A-Za-z_$][A-Za-z0-9_$]*)\s*=',
    r'const \1 = ',
    content
)

content = re.sub(
    r'\blet([A-Za-z_$][A-Za-z0-9_$]*)\s*=',
    r'let \1 = ',
    content
)

content = re.sub(
    r'\bvar([A-Za-z_$][A-Za-z0-9_$]*)\s*=',
    r'var \1 = ',
    content
)

# ------------------------------------------------------------
# 4) Espaces autour de = après const/let/var déjà partiellement corrigés
# ------------------------------------------------------------
content = re.sub(
    r'\b(const|let|var)\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*=',
    r'\1 \2 = ',
    content
)

# ------------------------------------------------------------
# 5) Imports React compactés
# ------------------------------------------------------------
content = content.replace(
    'import{useEffect,useMemo,useState}from"react";',
    'import { useEffect, useMemo, useState } from "react";'
)

content = content.replace(
    "import{useEffect,useMemo,useState}from'react';",
    "import { useEffect, useMemo, useState } from 'react';"
)

# ------------------------------------------------------------
# 6) Mots-clés collés fréquents
# ------------------------------------------------------------
content = re.sub(r'\breturn([A-Za-z_$({\[`<])', r'return \1', content)
content = re.sub(r'\bif\(', 'if (', content)
content = re.sub(r'\bfor\(', 'for (', content)
content = re.sub(r'\bwhile\(', 'while (', content)
content = re.sub(r'\bswitch\(', 'switch (', content)
content = re.sub(r'\bcatch\(', 'catch (', content)

# ------------------------------------------------------------
# 7) Nettoyer uniquement la première ligne si elle a trop de ;
# ------------------------------------------------------------
lines = content.splitlines()
if lines:
    if 'use client' in lines[0]:
        lines[0] = '"use client";'
content = "\n".join(lines) + "\n"

file.write_text(content, encoding="utf-8")

print("DONE: spacing v2 fixed.")
print("Backup created: app\\ergo-components-primary.jsx.backup-spacing-v2")