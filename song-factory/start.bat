@echo off
setlocal EnableExtensions
cd /d "%~dp0"
echo ==^> Song Factory

where python >nul 2>nul
if errorlevel 1 (
  echo ==^> Python not found, trying winget...
  where winget >nul 2>nul
  if errorlevel 1 (
    echo Please install Python 3.9+ from https://www.python.org/downloads/
    echo Remember to check "Add python.exe to PATH"
    exit /b 1
  )
  winget install -e --id Python.Python.3.11 --accept-package-agreements --accept-source-agreements
  rem refresh PATH for current session is limited; ask user to re-run if needed
  where python >nul 2>nul
  if errorlevel 1 (
    echo Python installed. Close this window and run start.bat again.
    exit /b 1
  )
)

where ffmpeg >nul 2>nul
if errorlevel 1 (
  echo ==^> ffmpeg not found, trying winget...
  where winget >nul 2>nul
  if not errorlevel 1 (
    winget install -e --id Gyan.FFmpeg --accept-package-agreements --accept-source-agreements
  ) else (
    echo WARNING: install ffmpeg manually: https://ffmpeg.org/download.html
  )
)

if not exist .venv (
  echo ==^> create venv
  python -m venv .venv
)

call .venv\Scripts\activate.bat
python -m pip install -U pip >nul
echo ==^> install deps
pip install -r requirements.txt
echo ==^> start http://127.0.0.1:8790/admin/
python server.py
