@echo off
chcp 65001 >nul
title MyTerminal - Install
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js پيدا نشد. ابتدا Node.js را نصب کن.
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo npm پيدا نشد.
  pause
  exit /b 1
)
echo Installing MyTerminal dependencies...
call npm install
if errorlevel 1 (
  echo Installation failed.
  pause
  exit /b 1
)
echo.
echo Installation completed.
pause
