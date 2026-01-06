# Friendora Connection Diagnostic Script
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Friendora Connection Diagnostic" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$projectRoot = "C:\Users\SURAIYA\Documents\New folder (2)\Friendora"

# 1. Check backend port
Write-Host "1. Checking backend server (port 5000)..." -ForegroundColor Yellow
$port = netstat -ano | findstr ":5000"
if ($port) {
    Write-Host "   ✅ Port 5000 is in use (server running)" -ForegroundColor Green
} else {
    Write-Host "   ❌ Port 5000 is NOT in use (server NOT running)" -ForegroundColor Red
    Write-Host "   → Start server: cd server && npm start" -ForegroundColor Yellow
}

# 2. Test backend API
Write-Host "`n2. Testing backend API..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri http://localhost:5000/ -UseBasicParsing -TimeoutSec 5
    Write-Host "   ✅ Backend is responding" -ForegroundColor Green
    Write-Host "   Response: $($response.Content)" -ForegroundColor Gray
} catch {
    Write-Host "   ❌ Backend is NOT responding" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   → Check if server is running" -ForegroundColor Yellow
}

# 3. Check .env file
Write-Host "`n3. Checking environment configuration..." -ForegroundColor Yellow
$envPath = Join-Path $projectRoot "server\.env"
if (Test-Path $envPath) {
    Write-Host "   ✅ .env file exists" -ForegroundColor Green
    $mongodb = Get-Content $envPath | Select-String "MONGODB_URI"
    if ($mongodb) {
        Write-Host "   ✅ MONGODB_URI is configured" -ForegroundColor Green
    } else {
        Write-Host "   ❌ MONGODB_URI not found in .env" -ForegroundColor Red
    }
} else {
    Write-Host "   ❌ .env file NOT found" -ForegroundColor Red
    Write-Host "   → Create server\.env file" -ForegroundColor Yellow
}

# 4. Test MongoDB connection
Write-Host "`n4. Testing MongoDB connection..." -ForegroundColor Yellow
$testScript = Join-Path $projectRoot "server\test-connection.js"
if (Test-Path $testScript) {
    Push-Location (Join-Path $projectRoot "server")
    $result = node test-connection.js 2>&1
    if ($result -match "SUCCESS") {
        Write-Host "   ✅ MongoDB connection successful" -ForegroundColor Green
    } else {
        Write-Host "   ❌ MongoDB connection failed" -ForegroundColor Red
        Write-Host "   Check the error above" -ForegroundColor Yellow
    }
    Pop-Location
} else {
    Write-Host "   ⚠ Test script not found" -ForegroundColor Yellow
}

# 5. Check frontend API config
Write-Host "`n5. Checking frontend API configuration..." -ForegroundColor Yellow
$apiFile = Join-Path $projectRoot "client\src\api.js"
if (Test-Path $apiFile) {
    $apiConfig = Get-Content $apiFile | Select-String "baseURL"
    if ($apiConfig -match "5000") {
        Write-Host "   ✅ Frontend configured for port 5000" -ForegroundColor Green
        Write-Host "   Config: $apiConfig" -ForegroundColor Gray
    } elseif ($apiConfig -match "5001") {
        Write-Host "   ❌ Frontend configured for WRONG port (5001)" -ForegroundColor Red
        Write-Host "   → Fix: Change to port 5000 in client/src/api.js" -ForegroundColor Yellow
    } else {
        Write-Host "   ⚠ Could not determine port from config" -ForegroundColor Yellow
    }
} else {
    Write-Host "   ❌ api.js file not found" -ForegroundColor Red
}

# 6. Check if frontend dependencies installed
Write-Host "`n6. Checking dependencies..." -ForegroundColor Yellow
$serverModules = Join-Path $projectRoot "server\node_modules"
$clientModules = Join-Path $projectRoot "client\node_modules"

if (Test-Path $serverModules) {
    Write-Host "   ✅ Backend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "   ❌ Backend dependencies NOT installed" -ForegroundColor Red
    Write-Host "   → Run: cd server && npm install" -ForegroundColor Yellow
}

if (Test-Path $clientModules) {
    Write-Host "   ✅ Frontend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "   ❌ Frontend dependencies NOT installed" -ForegroundColor Red
    Write-Host "   → Run: cd client && npm install" -ForegroundColor Yellow
}

# 7. Check for Node processes
Write-Host "`n7. Checking running Node processes..." -ForegroundColor Yellow
$nodeProcesses = Get-Process -Name node -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    Write-Host "   ✅ Node.js processes running: $($nodeProcesses.Count)" -ForegroundColor Green
    $nodeProcesses | ForEach-Object {
        Write-Host "      - PID: $($_.Id), Started: $($_.StartTime)" -ForegroundColor Gray
    }
} else {
    Write-Host "   ⚠ No Node.js processes found" -ForegroundColor Yellow
    Write-Host "   → Start servers if needed" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Diagnostic Complete" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. If backend not running: cd server && npm start" -ForegroundColor White
Write-Host "2. If frontend not running: cd client && npm start" -ForegroundColor White
Write-Host "3. Check browser console (F12) for errors" -ForegroundColor White
Write-Host "4. Try accessing http://localhost:5000 in browser" -ForegroundColor White
Write-Host ""

