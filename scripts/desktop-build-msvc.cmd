@echo off
setlocal

set "ROOT=%~dp0.."
set "VSW=%ProgramFiles(x86)%\Microsoft Visual Studio\Installer\vswhere.exe"
set "ANYVS="

if not exist "%VSW%" (
  echo Visual Studio Installer introuvable.
  echo Installe Visual Studio Build Tools 2022 avec "Desktop development with C++".
  exit /b 1
)

for /f "usebackq delims=" %%I in (`"%VSW%" -latest -prerelease -products * -property installationPath`) do set "ANYVS=%%I"

for /f "usebackq delims=" %%I in (`"%VSW%" -latest -prerelease -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath`) do set "VSINSTALL=%%I"

if not defined VSINSTALL (
  if defined ANYVS (
    echo Visual Studio detecte:
    echo %ANYVS%
    echo Le workload C++ "Desktop development with C++" n'est pas encore installe pour cette instance.
    echo Ouvre Visual Studio Installer, clique sur Modifier, puis ajoute "Desktop development with C++".
  ) else (
    echo Aucun Visual Studio avec outils C++ detecte.
    echo Ouvre Visual Studio Installer et installe "Desktop development with C++".
  )
  exit /b 1
)

set "VCVARS=%VSINSTALL%\VC\Auxiliary\Build\vcvars64.bat"

if not exist "%VCVARS%" (
  echo Fichier vcvars64.bat introuvable:
  echo %VCVARS%
  exit /b 1
)

call "%VCVARS%"
if errorlevel 1 exit /b %errorlevel%

if exist "%USERPROFILE%\.cargo\bin\cargo.exe" (
  set "PATH=%USERPROFILE%\.cargo\bin;%PATH%"
)

where link >nul 2>nul
if errorlevel 1 (
  echo link.exe reste introuvable apres chargement de l'environnement MSVC.
  exit /b 1
)

where cargo >nul 2>nul
if errorlevel 1 (
  echo cargo.exe reste introuvable apres chargement de l'environnement desktop.
  echo Verifie l'installation de Rust via rustup.
  exit /b 1
)

cd /d "%ROOT%"
call npm run desktop:build
exit /b %errorlevel%
