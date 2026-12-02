Write-Host '--- Lancement Pipeline ErgoAI ---' -ForegroundColor Cyan
if (Test-Path 'D:\ErgoAI_TMS\cockpit\calibration.txt') {
    $ratio = Get-Content 'D:\ErgoAI_TMS\cockpit\calibration.txt'
    Write-Host ('Ratio détecté : ' + $ratio + ' cm/px') -ForegroundColor Green
    python 'D:\ErgoAI_TMS\cockpit\tools\enhance_quality_visuals.py'
} else {
    Write-Error 'Fichier calibration.txt introuvable. Veuillez exécuter un script de calibration.'
}
