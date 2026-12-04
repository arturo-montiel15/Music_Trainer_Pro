@echo off
setlocal

set "VENV_DIR=%LOCALAPPDATA%\Music Trainer Pro\stems-venv"
if not defined LOCALAPPDATA (
  echo LOCALAPPDATA was not found. Run this setup from a Windows user account.
  pause
  exit /b 1
)

where py.exe >nul 2>nul
if not errorlevel 1 (
  py -3 -c "import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)" >nul 2>nul
  if errorlevel 1 (
    echo Python 3.10 or newer was not found. Install Python and run this setup again.
    pause
    exit /b 1
  )
  py -3 -m venv "%VENV_DIR%"
) else (
  where python.exe >nul 2>nul
  if errorlevel 1 (
    echo Python 3.10 or newer was not found. Install Python and run this setup again.
    pause
    exit /b 1
  )
  python -c "import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)" >nul 2>nul
  if errorlevel 1 (
    echo Python 3.10 or newer was not found. Install Python and run this setup again.
    pause
    exit /b 1
  )
  python -m venv "%VENV_DIR%"
)

if errorlevel 1 (
  echo Could not create the stem separation environment.
  pause
  exit /b 1
)

"%VENV_DIR%\Scripts\python.exe" -m pip install --upgrade pip
if errorlevel 1 (
  echo Could not update pip in the stem separation environment.
  pause
  exit /b 1
)

"%VENV_DIR%\Scripts\python.exe" -m pip install -r "%~dp0requirements-stems.txt"
if errorlevel 1 (
  echo Stem separation setup failed. Check your internet connection and try again.
  pause
  exit /b 1
)

echo Stem separation is ready. You can now launch Music Trainer Pro.
pause
