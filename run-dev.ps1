# Windows PowerShell Single-Command Dev Runner
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "       Starting Cost Analysis Tool (MERN + AI)" -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# 1. MongoDB Check & Launch
$mongoRunning = Get-NetTCPConnection -LocalPort 27017 -State Listen -ErrorAction SilentlyContinue
if (-not $mongoRunning) {
    Write-Host "[1/3] Starting local MongoDB server on port 27017..." -ForegroundColor Yellow
    $mongodPath = "C:\Program Files\MongoDB\Server\9.0\bin\mongod.exe"
    $dbPath = Join-Path $scriptDir "backend\data\db"
    if (-not (Test-Path $dbPath)) { New-Item -ItemType Directory -Path $dbPath -Force | Out-Null }

    if (Test-Path $mongodPath) {
        Start-Process -FilePath $mongodPath -ArgumentList "--dbpath `"$dbPath`" --bind_ip 127.0.0.1 --port 27017" -WindowStyle Minimized
        Start-Sleep -Seconds 2
    } else {
        Write-Warning "mongod.exe not found at standard path. Ensure MongoDB is active."
    }
} else {
    Write-Host "[1/3] MongoDB is already active on port 27017." -ForegroundColor Green
}

# 2. Launch Backend
Write-Host "[2/3] Launching Backend API Server (http://localhost:5000)..." -ForegroundColor Yellow
Start-Process -FilePath "cmd.exe" -ArgumentList "/k cd /d `"$scriptDir\backend`" && npm run dev"

# 3. Launch Frontend
Write-Host "[3/3] Launching Frontend Client (http://localhost:5173)..." -ForegroundColor Yellow
Start-Process -FilePath "cmd.exe" -ArgumentList "/k cd /d `"$scriptDir\frontend`" && npm run dev"

Start-Sleep -Seconds 3
Write-Host "`nNavigating to http://localhost:5173 in default browser..." -ForegroundColor Cyan
Start-Process "http://localhost:5173"

Write-Host "`nAll services started! Keep the terminal windows open while working." -ForegroundColor Green
