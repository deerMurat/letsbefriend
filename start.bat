@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js 20+ kurun. & pause & exit /b 1)
if not exist node_modules\three (call npm install & if errorlevel 1 (pause & exit /b 1))
if not exist node_modules\ws (call npm install & if errorlevel 1 (pause & exit /b 1))
start "" http://localhost:3000
call npm start
pause
