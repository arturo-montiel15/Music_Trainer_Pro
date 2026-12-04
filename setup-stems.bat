@echo off
setlocal

set "VENV_DIR=%LOCALAPPDATA%\Music Trainer Pro\stems-venv-313"
if not defined LOCALAPPDATA (
  echo LOCALAPPDATA was not found. Run this setup from a Windows user account.
  pause
  exit /b 1
)

where py.exe >nul 2>nul
if not errorlevel 1 (
  py -3.13 -c "import sys; sys.exit(0 if sys.version_info[:2] == (3, 13) else 1)" >nul 2>nul
  if errorlevel 1 (
    echo Python 3.13 was not found. Install Python 3.13 and run this setup again.
    pause
    exit /b 1
  )
  py -3.13 -m venv "%VENV_DIR%"
) else (
  where python.exe >nul 2>nul
  if errorlevel 1 (
    echo Python 3.13 was not found. Install Python 3.13 and run this setup again.
    pause
    exit /b 1
  )
  python -c "import sys; sys.exit(0 if sys.version_info[:2] == (3, 13) else 1)" >nul 2>nul
  if errorlevel 1 (
    echo Python 3.13 was not found. Install Python 3.13 and run this setup again.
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

"%VENV_DIR%\Scripts\python.exe" -c "from audio_separator.separator import Separator; import demucs, onnxruntime, torch, torchaudio; print('Audio Separator, Demucs, ONNX Runtime, and Torch are ready.')"
if errorlevel 1 (
  echo Stem separation verification failed. Run this setup again or check the error above.
  pause
  exit /b 1
)

echo Stem separation is ready. Models download the first time they are used.
pause
