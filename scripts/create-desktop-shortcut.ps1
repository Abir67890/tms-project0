$root = Split-Path -Parent $PSScriptRoot
$desktop = [Environment]::GetFolderPath("Desktop")
$shortcutPath = Join-Path $desktop "ErgoAI TMS Desktop.lnk"

$candidates = @(
  (Join-Path $root "src-tauri\target\release\ergoai_tms_desktop.exe"),
  (Join-Path $root "src-tauri\target\release\ErgoAI TMS Desktop.exe"),
  (Join-Path $root "src-tauri\target\release\bundle\nsis\ErgoAI TMS Desktop_1.0.0_x64-setup.exe"),
  (Join-Path $root "src-tauri\target\release\bundle\msi\ErgoAI TMS Desktop_1.0.0_x64_en-US.msi")
)

$target = $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $target) {
  Write-Host "Aucun executable desktop n'a ete trouve." -ForegroundColor Yellow
  Write-Host "Genere d'abord l'application avec: npm run desktop:build:msvc" -ForegroundColor Yellow
  exit 1
}

$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($shortcutPath)
$shortcut.TargetPath = $target
$shortcut.WorkingDirectory = Split-Path $target -Parent
$shortcut.IconLocation = (Join-Path $root "src-tauri\icons\app-icon.ico")
$shortcut.Description = "ErgoAI TMS Desktop"
$shortcut.Save()

Write-Host "Raccourci cree:" -ForegroundColor Green
Write-Host $shortcutPath
