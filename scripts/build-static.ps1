$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$dist = Join-Path $root 'dist'
$public = Join-Path $root 'public'
$blade = Join-Path $root 'resources\views\resiligov.blade.php'

if (Test-Path $dist) {
  Remove-Item -Recurse -Force $dist
}
New-Item -ItemType Directory -Force -Path $dist | Out-Null

# Salin seluruh aset statis (kecuali index.php dan .htaccess)
Get-ChildItem -Path $public | Where-Object { $_.Name -notin @('index.php', '.htaccess') } | ForEach-Object {
  Copy-Item -Path $_.FullName -Destination (Join-Path $dist $_.Name) -Recurse -Force
}

$ts = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
$html = Get-Content -Path $blade -Raw -Encoding UTF8
$html = [regex]::Replace($html, '\{\{\s*filemtime\([^)]+\)\s*\}\}', "$ts")
$html = $html.Replace('href="/favicon.svg"', 'href="./favicon.svg"')
$html = $html.Replace('href="/css/', 'href="./css/')
$html = $html.Replace('src="/js/', 'src="./js/')
$html = $html.Replace('src="/images/', 'src="./images/')

Set-Content -Path (Join-Path $dist 'index.html') -Value $html -Encoding UTF8
Copy-Item -Path (Join-Path $dist 'index.html') -Destination (Join-Path $dist '404.html') -Force
Set-Content -Path (Join-Path $dist '.nojekyll') -Value '' -Encoding ASCII

Write-Output "STATIC_BUILD_OK -> $dist (v=$ts)"
