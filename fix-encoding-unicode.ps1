$root = "C:\Users\Hp\OneDrive\Documents\Arduino\ErgoAI_TMS\cockpit"

$files = @(
  "$root\app\DesktopAppClient.jsx",
  "$root\app\ergo-components-primary.jsx",
  "$root\app\ergo-data.js",
  "$root\src\data\referenceMedia.js",
  "$root\src\utils\reportHtmlBuilder.js"
)

$map = @{}

$map[[string][char]0x00C3 + [string][char]0x00A9] = "é"
$map[[string][char]0x00C3 + [string][char]0x00A8] = "è"
$map[[string][char]0x00C3 + [string][char]0x00AA] = "ê"
$map[[string][char]0x00C3 + [string][char]0x00AB] = "ë"
$map[[string][char]0x00C3 + [string][char]0x0020] = "à"
$map[[string][char]0x00C3 + [string][char]0x00A0] = "à"
$map[[string][char]0x00C3 + [string][char]0x00A2] = "â"
$map[[string][char]0x00C3 + [string][char]0x00AE] = "î"
$map[[string][char]0x00C3 + [string][char]0x00AF] = "ï"
$map[[string][char]0x00C3 + [string][char]0x00B4] = "ô"
$map[[string][char]0x00C3 + [string][char]0x00B9] = "ù"
$map[[string][char]0x00C3 + [string][char]0x00BB] = "û"
$map[[string][char]0x00C3 + [string][char]0x00A7] = "ç"
$map[[string][char]0x00C3 + [string][char]0x0089] = "É"
$map[[string][char]0x00C3 + [string][char]0x0088] = "È"
$map[[string][char]0x00C3 + [string][char]0x008A] = "Ê"
$map[[string][char]0x00C3 + [string][char]0x0087] = "Ç"
$map[[string][char]0x00C2 + [string][char]0x00B0] = "°"
$map[[string][char]0x00C2 + [string][char]0x00A0] = " "
$map[[string][char]0x00C2] = ""

# Mojibake punctuation built without typing broken chars directly
$map[[string][char]0x00E2 + [string][char]0x20AC + [string][char]0x2122] = "'"
$map[[string][char]0x00E2 + [string][char]0x20AC + [string][char]0x02DC] = "'"
$map[[string][char]0x00E2 + [string][char]0x20AC + [string][char]0x0153] = '"'
$map[[string][char]0x00E2 + [string][char]0x20AC + [string][char]0x009D] = '"'
$map[[string][char]0x00E2 + [string][char]0x20AC + [string][char]0x201C] = "-"
$map[[string][char]0x00E2 + [string][char]0x20AC + [string][char]0x201D] = "-"
$map[[string][char]0x00E2 + [string][char]0x20AC + [string][char]0x00A6] = "..."
$map[[string][char]0x00E2 + [string][char]0x20AC + [string][char]0x00A2] = "•"
$map[[string][char]0x00E2 + [string][char]0x0080 + [string][char]0x0099] = "'"
$map[[string][char]0x00E2 + [string][char]0x0080 + [string][char]0x0098] = "'"
$map[[string][char]0x00E2 + [string][char]0x0080 + [string][char]0x009C] = '"'
$map[[string][char]0x00E2 + [string][char]0x0080 + [string][char]0x009D] = '"'
$map[[string][char]0x00E2 + [string][char]0x0080 + [string][char]0x0093] = "-"
$map[[string][char]0x00E2 + [string][char]0x0080 + [string][char]0x0094] = "-"
$map[[string][char]0x00E2 + [string][char]0x0080 + [string][char]0x00A6] = "..."

foreach ($file in $files) {
  if (Test-Path $file) {
    $content = Get-Content $file -Raw
    $fixed = $content

    foreach ($bad in $map.Keys) {
      $fixed = $fixed.Replace($bad, $map[$bad])
    }

    if ($fixed -ne $content) {
      Copy-Item $file "$file.encoding-bak" -Force
      Set-Content -Path $file -Value $fixed -Encoding UTF8
      Write-Host "Corrigé: $file"
    } else {
      Write-Host "Aucun changement: $file"
    }
  }
}

Write-Host "Fix encodage terminé."
