# Friendora Start Servers Script for Windows
# This script starts both backend and frontend servers

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Starting Friendora Servers" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Get the script directory (project root)
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$serverPath = Join-Path $projectRoot "server"
$clientPath = Join-Path $projectRoot "client"

# Check if .env exists
$envPath = Join-Path $serverPath ".env"
if (-not (Test-Path $envPath)) {
    Write-Host "✗ .env file not found in server folder!" -ForegroundColor Red
    Write-Host "Please run setup-windows.ps1 first or create server/.env manually" -ForegroundColor Yellow
    exit 1
}

# Check if node_modules exist
if (-not (Test-Path (Join-Path $serverPath "node_modules"))) {
    Write-Host "✗ Backend dependencies not installed!" -ForegroundColor Red
    Write-Host "Please run setup-windows.ps1 first" -ForegroundColor Yellow
    exit 1
}

if (-not (Test-Path (Join-Path $clientPath "node_modules"))) {
    Write-Host "✗ Frontend dependencies not installed!" -ForegroundColor Red
    Write-Host "Please run setup-windows.ps1 first" -ForegroundColor Yellow
    exit 1
}

Write-Host "Starting backend server..." -ForegroundColor Yellow
Write-Host "Backend will run on http://localhost:5000" -ForegroundColor Cyan
Write-Host ""

# Start backend in a new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$serverPath'; Write-Host 'Backend Server (Port 5000)' -ForegroundColor Green; Write-Host 'Press Ctrl+C to stop' -ForegroundColor Yellow; Write-Host ''; npm start"

# Wait a bit for backend to start
Start-Sleep -Seconds 3

Write-Host "Starting frontend server..." -ForegroundColor Yellow
Write-Host "Frontend will run on http://localhost:3000" -ForegroundColor Cyan
Write-Host ""

# Start frontend in a new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$clientPath'; Write-Host 'Frontend Server (Port 3000)' -ForegroundColor Green; Write-Host 'Press Ctrl+C to stop' -ForegroundColor Yellow; Write-Host ''; npm start"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Servers Starting..." -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Two new PowerShell windows have been opened:" -ForegroundColor White
Write-Host "  • Backend server (Port 5000)" -ForegroundColor Cyan
Write-Host "  • Frontend server (Port 3000)" -ForegroundColor Cyan
Write-Host ""
Write-Host "The app will open automatically in your browser." -ForegroundColor Yellow
Write-Host "To stop servers, press Ctrl+C in each window." -ForegroundColor Yellow
Write-Host ""

