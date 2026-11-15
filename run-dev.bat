@echo off
title Cost Analysis Tool Launcher
echo ========================================================
echo       Starting Cost Analysis Tool (MERN + AI)
echo ========================================================
echo.

:: 1. Check if mongod is running, if not start it in background
netstat -ano | findstr :27017 >nul
if %errorlevel% neq 0 (
    echo [1/3] Starting local MongoDB server on port 27017...
    if exist "C:\Program Files\MongoDB\Server\9.0\bin\mongod.exe" (
        start "MongoDB Server" /min "C:\Program Files\MongoDB\Server\9.0\bin\mongod.exe" --dbpath "%~dp0backend\data\db" --bind_ip 127.0.0.1 --port 27017
    ) else (
        echo [!] Warning: Local mongod.exe not found at standard path. Ensure MongoDB is running.
    )
    timeout /t 2 /nobreak >nul
) else (
    echo [1/3] MongoDB is already running on port 27017.
)

:: 2. Launch Backend API Server
echo [2/3] Launching Backend API Server (http://localhost:5000)...
start "Backend API Server" cmd /k "cd /d %~dp0backend && npm run dev"

:: 3. Launch Frontend Client Server
echo [3/3] Launching Frontend Vite Client (http://localhost:5173)...
start "Frontend Client" cmd /k "cd /d %~dp0frontend && npm run dev"

timeout /t 3 /nobreak >nul
echo.
echo Opening browser to http://localhost:5173...
start http://localhost:5173

echo.
echo ========================================================
echo  All services are running!
echo  Backend:  http://localhost:5000
echo  Frontend: http://localhost:5173
echo ========================================================
pause
