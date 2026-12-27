@echo off
setlocal
title AI Engineering Handbook - Local Dev Server
cd /d "%~dp0"

echo ============================================================
echo   AI Engineering Handbook - local test
echo ============================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js was not found on PATH.
  echo Install Node.js 20.9 or newer from https://nodejs.org and run this file again.
  echo.
  pause
  exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do set NODE_VER=%%v
echo Node version: %NODE_VER%
echo.

if not exist "node_modules\" (
  echo [1/2] Installing dependencies ^(first run only^)...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo.
    echo [ERROR] npm install failed. Check the output above.
    pause
    exit /b 1
  )
  echo.
) else (
  echo [1/2] Dependencies already installed - skipping npm install.
  echo.
)

echo [2/2] Starting dev server at http://localhost:3000
echo.
echo   - Press Ctrl+C to stop the server.
echo   - The browser will open automatically in a few seconds.
echo.

start "" cmd /c "timeout /t 6 /nobreak >nul & start http://localhost:3000"

call npm run dev
set EXITCODE=%errorlevel%

echo.
if not "%EXITCODE%"=="0" (
  echo [ERROR] Dev server exited with code %EXITCODE%.
) else (
  echo Dev server stopped.
)
echo.
pause
exit /b %EXITCODE%
