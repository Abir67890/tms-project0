@echo off
chcp 65001 >nul
cd /d "C:\Users\Hp\OneDrive\Documents\Arduino\ErgoAI_TMS\cockpit"

echo.
echo ============================================================
echo AUTO FIX - ErgoAI TMS Cockpit
echo ============================================================
echo.

if not exist "app\ergo-components-primary.jsx" (
  echo ERROR: app\ergo-components-primary.jsx introuvable.
  pause
  exit /b 1
)

echo [1/5] Backup du fichier...
copy "app\ergo-components-primary.jsx" "app\ergo-components-primary.jsx.backup-auto-fix" /Y >nul

echo [2/5] Creation du script Python de correction...
> auto_fix_ergo_components.py (
echo from pathlib import Path
echo import re
echo.
echo file = Path("app/ergo-components-primary.jsx")
echo content = file.read_text(encoding="utf-8", errors="replace")
echo.
echo # Directive client Next.js
echo content = re.sub(r'["\\']use\\s*client["\\'];*', '"use client";', content)
echo.
echo # Imports React compactes
echo content = content.replace('import{useEffect,useMemo,useState}from"react";', 'import { useEffect, useMemo, useState } from "react";')
echo content = content.replace("import{useEffect,useMemo,useState}from'react';", "import { useEffect, useMemo, useState } from 'react';")
echo.
echo # functionName^(^) =^> function Name^(^)
echo content = re.sub(r'\\bfunction([A-Za-z_$][A-Za-z0-9_$]*)\\s*\\(', r'function \\1(', content)
echo.
echo # constname= / letname= / varname=
echo content = re.sub(r'\\bconst([A-Za-z_$][A-Za-z0-9_$]*)\\s*=', r'const \\1 = ', content)
echo content = re.sub(r'\\blet([A-Za-z_$][A-Za-z0-9_$]*)\\s*=', r'let \\1 = ', content)
echo content = re.sub(r'\\bvar([A-Za-z_$][A-Za-z0-9_$]*)\\s*=', r'var \\1 = ', content)
echo.
echo # Espaces autour de =
echo content = re.sub(r'\\b(const^|let^|var)\\s+([A-Za-z_$][A-Za-z0-9_$]*)\\s*=', r'\\1 \\2 = ', content)
echo.
echo # return/if/for/catch compactes
echo content = re.sub(r'\\breturn([A-Za-z_$({\\[`^<])', r'return \\1', content)
echo content = re.sub(r'\\bif\\(', 'if (', content)
echo content = re.sub(r'\\bfor\\(', 'for (', content)
echo content = re.sub(r'\\bwhile\\(', 'while (', content)
echo content = re.sub(r'\\bswitch\\(', 'switch (', content)
echo content = re.sub(r'\\bcatch\\(', 'catch (', content)
echo.
echo # Balises HTML/SVG compactees : ^<svgwidth =^> ^<svg width
echo tags = ["div","span","section","article","header","main","aside","footer","button","input","label","select","option","textarea","svg","path","circle","rect","line","polyline","polygon","g","defs","linearGradient","radialGradient","stop","h1","h2","h3","h4","h5","p","small","strong","table","thead","tbody","tr","th","td","ul","ol","li","video","source","canvas","img"]
echo for tag in tags:
echo     content = re.sub(rf'^<{tag}(?=[A-Za-z_:][-A-Za-z0-9_:.]*=)', f'^<{tag} ', content)
echo.
echo # Balises React PascalCase compactees : ^<DesktopShelltheme =^> ^<DesktopShell theme
echo content = re.sub(r'^<([A-Z][A-Za-z0-9_$]*)(?=[A-Za-z_:][-A-Za-z0-9_:.]*=)', r'^<\\1 ', content)
echo.
echo # Attributs colles : "x"prop= / }prop= / ]prop=
echo content = re.sub(r'(["}\\]])([A-Za-z_:][-A-Za-z0-9_:.]*=)', r'\\1 \\2', content)
echo.
echo # viewBox casse frequent
echo content = content.replace('viewBox="002424"', 'viewBox="0 0 24 24"')
echo content = content.replace("viewBox='002424'", "viewBox='0 0 24 24'")
echo.
echo # Nettoyer premiere ligne
echo lines = content.splitlines()
echo if lines and "use client" in lines[0]:
echo     lines[0] = '"use client";'
echo content = "\\n".join(lines) + "\\n"
echo.
echo file.write_text(content, encoding="utf-8")
echo print("DONE: automatic syntax/JSX spacing fix applied.")
)

echo [3/5] Execution du script Python...
python auto_fix_ergo_components.py
if errorlevel 1 (
  py auto_fix_ergo_components.py
)

echo.
echo [4/5] Affichage diagnostic DesktopAppClient / composants...
powershell -NoProfile -Command "$i=0; Get-Content 'app\ergo-components-primary.jsx' | ForEach-Object { $i++; if($_ -match 'DesktopAppClient|DesktopShell|HeroHeader|StatCard|VideoAnalysisCard|PreventionROICard|PsychosocialMatrixCard|FatigueCard|LongitudinalHealthCard|FactoryRiskMapCard|AIAgentReasoningCard|export default|export function|const [A-Z][A-Za-z0-9_]*'){ '{0,5}: {1}' -f $i, $_ } }"

echo.
echo [5/5] Relance Next.js...
echo.
npm run dev

pause