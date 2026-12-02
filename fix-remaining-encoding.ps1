$files = @(
  ".\app\DesktopAppClient.jsx",
  ".\app\ergo-components-primary.jsx",
  ".\app\ergo-data.js",
  ".\src\data\referenceMedia.js",
  ".\src\utils\reportHtmlBuilder.js"
)

foreach ($file in $files) {
  if (Test-Path $file) {
    $c = Get-Content $file -Raw
    $f = $c

    $f = $f.Replace("Ã‰","É")
    $f = $f.Replace("Ã€","À")
    $f = $f.Replace("Ã‚","Â")
    $f = $f.Replace("Ã‡","Ç")
    $f = $f.Replace("Ã€","À")
    $f = $f.Replace("Ã©","é")
    $f = $f.Replace("Ã¨","è")
    $f = $f.Replace("Ãª","ê")
    $f = $f.Replace("Ã«","ë")
    $f = $f.Replace("Ã¢","â")
    $f = $f.Replace("Ã´","ô")
    $f = $f.Replace("Ã¹","ù")
    $f = $f.Replace("Ã»","û")
    $f = $f.Replace("Ã§","ç")
    $f = $f.Replace("Âge","Âge")
    $f = $f.Replace("Ã‚ge","Âge")
    $f = $f.Replace("TÃ¢che","Tâche")
    $f = $f.Replace("tÃ¢che","tâche")
    $f = $f.Replace("MultitÃ¢che","Multitâche")
    $f = $f.Replace("Épuisement","Épuisement")

    # Apostrophes and punctuation mojibake
    $f = $f.Replace("â€™","'")
    $f = $f.Replace("â€˜","'")
    $f = $f.Replace("â€œ",'"')
    $f = $f.Replace("â€",'"')
    $f = $f.Replace("â€“","-")
    $f = $f.Replace("â€”","-")
    $f = $f.Replace("â€¦","...")
    $f = $f.Replace("â€¢","•")
    $f = $f.Replace("â†’","→")

    # Common visible French fragments
    $f = $f.Replace("Lâ€™","L'")
    $f = $f.Replace("lâ€™","l'")
    $f = $f.Replace("dâ€™","d'")
    $f = $f.Replace("Dâ€™","D'")
    $f = $f.Replace("quâ€™","qu'")
    $f = $f.Replace("Quâ€™","Qu'")
    $f = $f.Replace("nâ€™","n'")
    $f = $f.Replace("Nâ€™","N'")
    $f = $f.Replace("sâ€™","s'")
    $f = $f.Replace("Sâ€™","S'")
    $f = $f.Replace("Ã‰levée","Élevée")
    $f = $f.Replace("Ã‰levé","Élevé")
    $f = $f.Replace("Ã‰clairage","Éclairage")
    $f = $f.Replace("Ã‰cart","Écart")
    $f = $f.Replace("Ã‰quité","Équité")
    $f = $f.Replace("Ã€ ce","À ce")
    $f = $f.Replace("Ã€ plu","À plu")
    $f = $f.Replace("Ã€ quelle","À quelle")
    $f = $f.Replace("Ã€ la","À la")

    if ($f -ne $c) {
      Copy-Item $file "$file.second-encoding-bak" -Force
      Set-Content -Path $file -Value $f -Encoding UTF8
      Write-Host "Corrigé: $file"
    } else {
      Write-Host "Aucun changement: $file"
    }
  }
}
