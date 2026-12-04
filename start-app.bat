@echo off
setlocal
cd /d "%~dp0"

where node.exe >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Install Node.js 20 or newer, then reopen this launcher.
  pause
  exit /b 1
)

where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Repair the Node.js installation, then reopen this launcher.
  pause
  exit /b 1
)

if not exist "node_modules\electron\dist\electron.exe" (
  echo Application dependencies are not installed.
  echo Run npm.cmd ci once from this folder, then launch this file again.
  pause
  exit /b 1
)

call npm.cmd start
exit /b %errorlevel%
