@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist "node_modules\electron" (
  echo Dependencies are missing. Run install.bat first.
  pause
  exit /b 1
)
if "%~1"=="" (
  npm start
) else (
  npm start -- "%~1"
)
