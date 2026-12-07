@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Instale o Node.js para abrir o Galpao Fiscal.
  pause
  exit /b 1
)
start "Galpao Fiscal" /min cmd /c node server.js
ping -n 2 127.0.0.1 >nul
start "" http://127.0.0.1:8765/
