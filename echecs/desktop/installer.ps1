# Installe le programme « Perfect Chess » dans %LOCALAPPDATA%\Programs\Custom Chess, sans rien télécharger :
# il reprend le moteur de fenêtre Electron déjà installé avec Colosses, y met main.js, et pose l'icône du cavalier.
# Crée aussi les raccourcis Bureau + menu Démarrer, et installe MoteurCustomChess.exe (lancé avec Windows).
param([switch]$SansLancer) # -SansLancer : installe sans démarrer le moteur
$ErrorActionPreference = 'Stop'
$ici = Split-Path -Parent $MyInvocation.MyCommand.Path
$base = Join-Path $env:LOCALAPPDATA 'Programs\Colosses'
$dest = Join-Path $env:LOCALAPPDATA 'Programs\Custom Chess'
$moteurDir = Join-Path $env:LOCALAPPDATA 'CustomChess'
if (-not (Test-Path "$base\Colosses.exe")) { throw "Colosses (programme) introuvable : il fournit le moteur de fenêtre Electron." }

Get-Process 'Custom Chess' -ErrorAction SilentlyContinue | Stop-Process -Force
foreach ($i in 1..20) { if (-not (Get-Process 'Custom Chess' -ErrorAction SilentlyContinue)) { break }; Start-Sleep -Milliseconds 300 }
Start-Sleep -Milliseconds 500
New-Item -ItemType Directory -Force $dest | Out-Null
# le moteur de fenêtre (sans le jeu Colosses)
Get-ChildItem $base -File | Where-Object { $_.Name -ne 'Colosses.exe' } | Copy-Item -Destination $dest -Force
Copy-Item "$base\locales" $dest -Recurse -Force
New-Item -ItemType Directory -Force "$dest\resources\app" | Out-Null
$exeNeuf = -not (Test-Path "$dest\Custom Chess.exe")
if ($exeNeuf) { Copy-Item "$base\Colosses.exe" "$dest\Custom Chess.exe" -Force }
foreach ($f in 'main.js', 'package.json', 'icone.png') { Copy-Item (Join-Path $ici $f) "$dest\resources\app\$f" -Force }
# icône et nom du programme
$rcedit = Get-ChildItem "$env:LOCALAPPDATA\electron-builder\Cache\winCodeSign" -Recurse -Filter 'rcedit-x64.exe' -ErrorAction SilentlyContinue | Select-Object -First 1
$ico = Join-Path $ici '..\windows\CustomChess.ico'
# (le dossier et le fichier gardent l'ancien nom, pour que les raccourcis existants marchent toujours)
if ($rcedit) {
  & $rcedit.FullName "$dest\Custom Chess.exe" --set-icon $ico --set-version-string FileDescription 'Perfect Chess' --set-version-string ProductName 'Perfect Chess' --set-version-string OriginalFilename 'Custom Chess.exe' --set-version-string CompanyName 'Juldorange'
}
Copy-Item $ico "$dest\CustomChess.ico" -Force

# le moteur (Stockfish) : copie fixe + lancement avec Windows
New-Item -ItemType Directory -Force $moteurDir | Out-Null
$enMarche = Get-Process MoteurCustomChess -ErrorAction SilentlyContinue
$nouveau = Join-Path $ici '..\windows\MoteurCustomChess.exe'
if ((-not (Test-Path "$moteurDir\MoteurCustomChess.exe")) -or ((Get-FileHash $nouveau).Hash -ne (Get-FileHash "$moteurDir\MoteurCustomChess.exe").Hash)) {
  if ($enMarche) { $enMarche | Stop-Process -Force; Start-Sleep -Seconds 1 }
  Copy-Item $nouveau "$moteurDir\MoteurCustomChess.exe" -Force
}
Set-ItemProperty -Path HKCU:\Software\Microsoft\Windows\CurrentVersion\Run -Name MoteurCustomChess -Value ('"' + "$moteurDir\MoteurCustomChess.exe" + '" /demarrage')
if (-not $SansLancer -and -not (Get-Process MoteurCustomChess -ErrorAction SilentlyContinue)) { Start-Process "$moteurDir\MoteurCustomChess.exe" -ArgumentList '/demarrage' }

# raccourcis (ceux de l'ancien nom sont retirés)
$bureau = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Perfect Chess.lnk'
$surBureau = $exeNeuf -or (Test-Path $bureau) -or (Test-Path ($bureau -replace 'Perfect Chess', 'Custom Chess')) # retiré du Bureau par l'utilisateur : on ne le remet pas
foreach ($d in 'Desktop', 'Programs') { $v = Join-Path ([Environment]::GetFolderPath($d)) 'Custom Chess.lnk'; if (Test-Path $v) { Remove-Item $v -Force } }
$sh = New-Object -ComObject WScript.Shell
$menu = Join-Path ([Environment]::GetFolderPath('Programs')) 'Perfect Chess.lnk'
foreach ($l in $bureau, $menu) {
  if ($l -eq $bureau -and -not $surBureau) { continue }
  $s = $sh.CreateShortcut($l)
  $s.TargetPath = "$dest\Custom Chess.exe"; $s.WorkingDirectory = $dest; $s.IconLocation = "$dest\CustomChess.ico,0"
  $s.Description = 'Perfect Chess : échecs avec le vrai Stockfish'
  $s.Save()
}
"Installé dans $dest"
