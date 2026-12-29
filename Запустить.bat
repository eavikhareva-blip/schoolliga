@echo off
setlocal
cd /d "%~dp0"
title School League
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install it from https://nodejs.org/
  echo Then close this window and run this file again.
  pause
  exit /b 1
)
echo Starting School League...
echo Keep this window open while using the site.
echo Address: http://localhost:3000
start "" /min powershell -NoProfile -Command "Start-Sleep -Seconds 2; Start-Process 'http://localhost:3000'"
node server.js
echo.
echo The server has stopped.
pause
