$root = "C:\Users\Hp\OneDrive\Documents\Arduino\ErgoAI_TMS\cockpit"
$folders = @("app", "src", "components", "pages")
$extensions = @("*.js", "*.jsx", "*.ts", "*.tsx")

$map = @{
  "Ã©" = "é"
  "Ã¨" = "è"
  "Ãª" = "ê"
  "Ã«" = "ë"
  "Ã " = "à"
  "Ã¢" = "â"
  "Ã¤" = "ä"
  "Ã®" = "î"
  "Ã¯" = "ï"
  "Ã´" = "ô"
  "Ã¶" = "ö"
  "Ã¹" = "ù"
  "Ã»" = "û"
  "Ã¼" = "ü"
  "Ã§" = "ç"
  "Ã€" = "À"
  "Ã‰" = "É"
  "Ãˆ" = "È"
  "ÃŠ" = "Ê"
  "Ã‡" = "Ç"
  "Â°" = "°"
  "Â " = " "
  "Â" = ""
  "â€™" = "'"
  "â€˜" = "'"
  "â€œ" = '"'
  "â€" = '"'
  "â€“" = "-"
  "â€”" = "-"
  "â€¦" = "..."
  "â€¢" = "•"
  "â†’" = "→"
}

foreach ($folder in $folders) {
  $dir = Join-Path $root $folder
  if (Test-Path $dir) {
    Get-ChildItem $dir -Recurse -Include $extensions | ForEach-Object {
      $path = $_.FullName
      $content = Get-Content $path -Raw
      $fixed = $content

      foreach ($bad in $map.Keys) {
        $fixed = $fixed.Replace($bad, $map[$bad])
      }

      if ($fixed -ne $content) {
        Set-Content -Path $path -Value $fixed -Encoding UTF8
        Write-Host "Corrigé: $path"
      }
    }
  }
}

Write-Host "Correction terminée."
