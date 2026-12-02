@echo off
chcp 65001 >nul
cd /d "C:\Users\Hp\OneDrive\Documents\Arduino\ErgoAI_TMS\cockpit"

echo Creating Python debug injector...

> inject_debug_desktopapp.py (
echo from pathlib import Path
echo import re
echo.
echo file = Path("app/ergo-components-primary.jsx")
echo content = file.read_text(encoding="utf-8", errors="replace")
echo.
echo debug_block = r'''
echo.
echo   const __debugComponents = {
echo     DesktopShell: typeof DesktopShell !== "undefined" ? DesktopShell : undefined,
echo     HeroHeader: typeof HeroHeader !== "undefined" ? HeroHeader : undefined,
echo     StatCard: typeof StatCard !== "undefined" ? StatCard : undefined,
echo     VideoAnalysisCard: typeof VideoAnalysisCard !== "undefined" ? VideoAnalysisCard : undefined,
echo     PreventionROICard: typeof PreventionROICard !== "undefined" ? PreventionROICard : undefined,
echo     PsychosocialMatrixCard: typeof PsychosocialMatrixCard !== "undefined" ? PsychosocialMatrixCard : undefined,
echo     FatigueCard: typeof FatigueCard !== "undefined" ? FatigueCard : undefined,
echo     LongitudinalHealthCard: typeof LongitudinalHealthCard !== "undefined" ? LongitudinalHealthCard : undefined,
echo     FactoryRiskMapCard: typeof FactoryRiskMapCard !== "undefined" ? FactoryRiskMapCard : undefined,
echo     AIAgentReasoningCard: typeof AIAgentReasoningCard !== "undefined" ? AIAgentReasoningCard : undefined,
echo   };
echo.
echo   console.log("DESKTOP APP COMPONENT TYPES", Object.fromEntries(Object.entries(__debugComponents).map(([k, v]) =^> [k, typeof v])));
echo.
echo   const __missingComponents = Object.entries(__debugComponents)
echo     .filter(([_, v]) =^> v === undefined)
echo     .map(([k]) =^> k);
echo.
echo   if (__missingComponents.length) {
echo     return (
echo       ^<div style={{ padding: 24, fontFamily: "Arial", background: "#fff5f5", color: "#7f1d1d" }}^>
echo         ^<h1^>Composant React manquant^</h1^>
echo         ^<p^>DesktopAppClient utilise un composant undefined.^</p^>
echo         ^<pre style={{ whiteSpace: "pre-wrap", background: "#fee2e2", padding: 16, borderRadius: 12 }}^>
echo           {__missingComponents.join("\\n")}
echo         ^</pre^>
echo         ^<p^>Corrige l'import/export du composant affiché ci-dessus.^</p^>
echo       ^</div^>
echo     );
echo   }
echo '''
echo.
echo if "DESKTOP APP COMPONENT TYPES" in content:
echo     print("Debug block already present.")
echo else:
echo     pattern = r'(function\s+DesktopAppClient\s*\([^)]*\)\s*\{)'
echo     match = re.search(pattern, content)
echo     if not match:
echo         pattern = r'(const\s+DesktopAppClient\s*=\s*\([^)]*\)\s*=\^>\s*\{)'
echo         match = re.search(pattern, content)
echo.
echo     if not match:
echo         raise SystemExit("ERROR: DesktopAppClient function not found.")
echo.
echo     insert_pos = match.end()
echo     content = content[:insert_pos] + debug_block + content[insert_pos:]
echo     file.write_text(content, encoding="utf-8")
echo     print("DONE: debug block injected into DesktopAppClient.")
)

python inject_debug_desktopapp.py
if errorlevel 1 py inject_debug_desktopapp.py

echo.
echo Restarting Next.js...
npm run dev

pause