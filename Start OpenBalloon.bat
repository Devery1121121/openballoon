@echo off
:: ============================================================
::  OpenBalloon launcher (Windows) - just double-click me.
::  First run: installs everything (needs internet, ~2-3 min).
::  After that: starts in seconds and opens your browser.
::  To stop: close the two "OpenBalloon" windows that appear.
:: ============================================================
title OpenBalloon Launcher
cd /d "%~dp0"

echo.
echo   ____                   ____        _ _
echo  / __ \____  ___ ____   / __ )____ _^| ^| ^|___  ___  ____
echo  OpenBalloon - starting up...
echo.

:: --- Check requirements --------------------------------------
where python >nul 2>nul
if errorlevel 1 (
    echo [!] Python not found.
    echo     Install it from https://www.python.org/downloads/
    echo     IMPORTANT: tick "Add Python to PATH" during install.
    echo.
    pause
    exit /b 1
)
where node >nul 2>nul
if errorlevel 1 (
    echo [!] Node.js not found.
    echo     Install the LTS version from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

:: --- First-run setup (only happens once) ----------------------
if not exist "backend\.venv" (
    echo [1/2] First run: setting up the simulation engine...
    python -m venv backend\.venv
    backend\.venv\Scripts\python -m pip install -q -r backend\requirements.txt
    if errorlevel 1 (
        echo [!] Backend setup failed. Are you online?
        pause
        exit /b 1
    )
)
if not exist "frontend\node_modules" (
    echo [2/2] First run: setting up the app... ^(2-3 minutes^)
    pushd frontend
    call npm install --no-audit --no-fund
    if errorlevel 1 (
        echo [!] Frontend setup failed. Are you online?
        popd
        pause
        exit /b 1
    )
    popd
)

:: --- Start both servers in their own windows ------------------
echo Starting simulation engine (port 8000)...
start "OpenBalloon - engine (close me to stop)" cmd /k "cd /d "%~dp0backend" && .venv\Scripts\uvicorn app.main:app --port 8000"

echo Starting app (port 3000)...
start "OpenBalloon - app (close me to stop)" cmd /k "cd /d "%~dp0frontend" && npm run dev"

:: --- Wait for the app to come up, then open the browser -------
echo Waiting for OpenBalloon to be ready...
set /a tries=0
:waitloop
timeout /t 2 /nobreak >nul
set /a tries+=1
curl -s -o nul http://localhost:3000 2>nul
if errorlevel 1 (
    if %tries% lss 30 goto waitloop
)

start "" http://localhost:3000
echo.
echo   OpenBalloon is running:  http://localhost:3000
echo   To stop it, close the two OpenBalloon windows.
echo   (This launcher window can be closed now.)
echo.
timeout /t 8 >nul
exit /b 0
