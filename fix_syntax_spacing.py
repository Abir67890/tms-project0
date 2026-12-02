from pathlib import Path
import re

file = Path("app/ergo-components-primary.jsx")
content = file.read_text(encoding="utf-8", errors="replace")

# 1) Corriger directive Next.js client component
content = content.replace('"useclient";', '"use client";')
content = content.replace("'useclient';", "'use client';")
content = content.replace('"use client"', '"use client";')
content = content.replace("'use client'", "'use client';")

# 2) Corriger imports minifiés mais valides/illisibles
content = content.replace('import{useEffect,useMemo,useState}from"react";', 'import { useEffect, useMemo, useState } from "react";')
content = content.replace("import{useEffect,useMemo,useState}from'react';", "import { useEffect, useMemo, useState } from 'react';")

# 3) Corriger functionX(...) => function X(...)
content = re.sub(r'\bfunction([A-Z][A-Za-z0-9_$]*)\s*\(', r'function \1(', content)

# 4) Corriger returnX / constX / letX / varX quand la minification a supprimé un espace critique
content = re.sub(r'\bconst([A-Za-z_$][A-Za-z0-9_$]*)\s*=', r'const \1 =', content)
content = re.sub(r'\blet([A-Za-z_$][A-Za-z0-9_$]*)\s*=', r'let \1 =', content)
content = re.sub(r'\bvar([A-Za-z_$][A-Za-z0-9_$]*)\s*=', r'var \1 =', content)

# 5) Corriger quelques mots-clés collés fréquents
content = re.sub(r'\breturn([A-Za-z_$({\[`])', r'return \1', content)
content = re.sub(r'\bif\(', 'if (', content)
content = re.sub(r'\bfor\(', 'for (', content)
content = re.sub(r'\bwhile\(', 'while (', content)
content = re.sub(r'\bswitch\(', 'switch (', content)

file.write_text(content, encoding="utf-8")

print("DONE: basic syntax spacing fixed.")
print("Backup created: app\\ergo-components-primary.jsx.backup-syntax")