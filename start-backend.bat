@echo off
cd /d "%~dp0"
echo Starting EcoGestion Academy backend...
echo.
set "NODE_CMD=node"
if exist "%ProgramFiles%\nodejs\node.exe" set "NODE_CMD=%ProgramFiles%\nodejs\node.exe"
if exist "%LocalAppData%\Programs\nodejs\node.exe" set "NODE_CMD=%LocalAppData%\Programs\nodejs\node.exe"

"%NODE_CMD%" backend\server.js
if errorlevel 1 (
  echo.
  echo Impossible de lancer le backend avec Node.js.
  echo Installe Node.js LTS depuis https://nodejs.org puis relance ce fichier.
)
echo.
echo Backend stopped. Press any key to close.
pause >nul
