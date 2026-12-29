@echo off
setlocal
cd /d "%~dp0" || exit /b 1
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Install Node.js LTS from https://nodejs.org/ and run Start-Nexa.cmd again.
  pause
  exit /b 1
)
if not exist "serve-local.cjs" (
  echo Extract all files from Nexa-Local-Launch.zip into this folder.
  pause
  exit /b 1
)
node.exe serve-local.cjs
if errorlevel 1 pause
