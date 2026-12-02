$root = "C:\Users\Hp\OneDrive\Documents\Arduino\ErgoAI_TMS\cockpit"
$files = Get-ChildItem "$root\app","$root\src","$root\components","$root\pages" -Recurse -Include *.js,*.jsx,*.ts,*.tsx -ErrorAction SilentlyContinue

foreach ($file in $files) {
  $p = $file.FullName
  $c = Get-Content $p -Raw
  $f = $c

  $f = $f.Replace("Ã©","é")
  $f = $f.Replace("Ã¨","è")
  $f = $f.Replace("Ãª","ê")
  $f = $f.Replace("Ã«","ë")
  $f = $f.Replace("Ã ","à")
  $f = $f.Replace("Ã¢","â")
  $f = $f.Replace("Ã®","î")
  $f = $f.Replace("Ã¯","ï")
  $f = $f.Replace("Ã´","ô")
  $f = $f.Replace("Ã¹","ù")
  $f = $f.Replace("Ã»","û")
  $f = $f.Replace("Ã§","ç")
  $f = $f.Replace("Ã‰","É")
  $f = $f.Replace("Ãˆ","È")
  $f = $f.Replace("ÃŠ","Ê")
  $f = $f.Replace("Ã‡","Ç")
  $f = $f.Replace("Â°","°")
  $f = $f.Replace("Â "," ")
  $f = $f.Replace("Â","")
  $f = $f.Replace("â€™","'")
  $f = $f.Replace("â€˜","'")
  $f = $f.Replace("â€“","-")
  $f = $f.Replace("â€”","-")
  $f = $f.Replace("â€¦","...")
  $f = $f.Replace("â€¢","•")
  $f = $f.Replace("â†’","→")

  if ($f -ne $c) {
    Set-Content -Path $p -Value $f -Encoding UTF8
    Write-Host "Corrigé: $p"
  }
}

Write-Host "Correction terminée."
