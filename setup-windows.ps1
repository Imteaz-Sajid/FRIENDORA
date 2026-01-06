# Friendora Windows Setup Script
# This script automates the setup process for Windows

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Friendora Windows Setup Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "Checking prerequisites..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    $npmVersion = npm --version
    Write-Host "✓ Node.js found: $nodeVersion" -ForegroundColor Green
    Write-Host "✓ npm found: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js is not installed!" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Get the script directory (project root)
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$serverPath = Join-Path $projectRoot "server"
$clientPath = Join-Path $projectRoot "client"
$envPath = Join-Path $serverPath ".env"

# Check if .env file exists
Write-Host "Checking environment configuration..." -ForegroundColor Yellow
if (Test-Path $envPath) {
    Write-Host "✓ .env file already exists" -ForegroundColor Green
} else {
    Write-Host "Creating .env file..." -ForegroundColor Yellow
    
    $envContent = @"
CLOUDINARY_CLOUD_NAME=dncjfyu19
CLOUDINARY_API_KEY=381947442352234
CLOUDINARY_API_SECRET=<your_secret>
MONGODB_URI=mongodb+srv://Friendora:friendora@friendora.pxblfuv.mongodb.net/friendora
JWT_SECRET=a7f3d9e2b1c4f8a6e5d3c1b9f7a4e2d8c6b3f1a9d7e5c2b8f6a4d1e9c7b5f3a
PORT=5000
NODE_ENV=development
"@
    
    $envContent | Out-File -FilePath $envPath -Encoding utf8 -NoNewline
    Write-Host "✓ .env file created at $envPath" -ForegroundColor Green
    Write-Host "⚠ Remember to replace <your_secret> with your actual Cloudinary API Secret!" -ForegroundColor Yellow
}

Write-Host ""

# Install backend dependencies
Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
Set-Location $serverPath
if (Test-Path "node_modules") {
    Write-Host "✓ Backend dependencies already installed" -ForegroundColor Green
} else {
    Write-Host "Running npm install in server folder..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Backend dependencies installed successfully" -ForegroundColor Green
    } else {
        Write-Host "✗ Failed to install backend dependencies" -ForegroundColor Red
        Set-Location $projectRoot
        exit 1
    }
}

Write-Host ""

# Install frontend dependencies
Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
Set-Location $clientPath
if (Test-Path "node_modules") {
    Write-Host "✓ Frontend dependencies already installed" -ForegroundColor Green
} else {
    Write-Host "Running npm install in client folder..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Frontend dependencies installed successfully" -ForegroundColor Green
    } else {
        Write-Host "✗ Failed to install frontend dependencies" -ForegroundColor Red
        Set-Location $projectRoot
        exit 1
    }
}

# Return to project root
Set-Location $projectRoot

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Setup Complete! ✓" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Open Terminal 1 and run: cd server && npm start" -ForegroundColor White
Write-Host "2. Open Terminal 2 and run: cd client && npm start" -ForegroundColor White
Write-Host "3. Open your browser to http://localhost:3000" -ForegroundColor White
Write-Host ""
Write-Host "For detailed instructions, see WINDOWS_SETUP.md" -ForegroundColor Cyan
Write-Host ""

