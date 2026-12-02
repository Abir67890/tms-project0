$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$nextDir = Join-Path $root ".next"
$outDir = Join-Path $root "out"

if (Test-Path -LiteralPath $nextDir) {
  Remove-Item -LiteralPath $nextDir -Recurse -Force
}

if (Test-Path -LiteralPath $outDir) {
  Remove-Item -LiteralPath $outDir -Recurse -Force
}

& "C:\Program Files\nodejs\npm.cmd" run build:desktop
