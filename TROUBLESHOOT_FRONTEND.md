# Troubleshooting Frontend Connection Error -102

## Current Status
✅ Backend server is running on port 5000
✅ MongoDB connection is working
✅ .env file is configured correctly

## The Error -102

Error -102 typically means the frontend cannot connect to the backend. Let's diagnose:

### Step 1: Check Browser Console

Open your browser's Developer Tools (F12) and check:
1. **Console tab** - Look for red error messages
2. **Network tab** - Check if requests to `http://localhost:5000` are failing

### Step 2: Verify Backend is Accessible

Test if the backend is responding:

**In PowerShell:**
```powershell
# Test backend root
Invoke-WebRequest -Uri http://localhost:5000/ -UseBasicParsing

# Should return: {"message":"Friendora Server is running"}
```

**Or in browser:**
Open: http://localhost:5000/

Should see: `{"message":"Friendora Server is running"}`

### Step 3: Check Frontend API Configuration

Verify the frontend is pointing to the correct URL:

**File:** `client/src/api.js`
```javascript
const API = axios.create({
  baseURL: 'http://localhost:5000/api'  // Should be port 5000
});
```

### Step 4: Common Issues & Fixes

#### Issue 1: CORS Error
**Symptom:** Browser console shows "CORS policy" error

**Fix:** The server already has CORS enabled, but if you see this:
- Check `server/server.js` has: `app.use(cors());`
- Restart the backend server

#### Issue 2: Network Error
**Symptom:** "ERR_NETWORK" or "Failed to fetch"

**Possible causes:**
1. Backend server not running
2. Firewall blocking connection
3. Wrong port in frontend

**Fix:**
```powershell
# Kill any existing server
Get-Process -Name node | Stop-Process -Force

# Restart backend
cd server
npm start
```

#### Issue 3: Port Mismatch
**Symptom:** Frontend trying to connect to wrong port

**Fix:** Verify all files use port 5000:
- `client/src/api.js` - Should be `localhost:5000`
- `client/package.json` - proxy should be `localhost:5000`
- All component files using `localhost:5000`

#### Issue 4: Server Not Loading .env
**Symptom:** MongoDB connection fails when server starts

**Fix:**
```powershell
cd server
# Verify .env exists
Test-Path .env

# Check contents
Get-Content .env

# Restart server (it reads .env on startup)
npm start
```

### Step 5: Clear Browser Cache

Sometimes cached data causes issues:

1. **Hard Reload:** Ctrl + Shift + R (or Ctrl + F5)
2. **Clear Cache:**
   - Chrome: Settings → Privacy → Clear browsing data
   - Or use Incognito mode: Ctrl + Shift + N

### Step 6: Check Server Logs

Look at the backend server terminal for errors:

**Good signs:**
```
MongoDB connected successfully to mongodb+srv://...
Server running on port 5000
```

**Bad signs:**
```
MongoDB connection error...
Failed to connect...
```

### Step 7: Test API Endpoints Directly

**Test registration endpoint:**
```powershell
$body = @{
    username = "testuser"
    email = "test@test.com"
    password = "test123"
} | ConvertTo-Json

Invoke-WebRequest -Uri http://localhost:5000/api/auth/register -Method POST -Body $body -ContentType "application/json" -UseBasicParsing
```

### Step 8: Restart Everything

Sometimes a full restart fixes connection issues:

```powershell
# 1. Stop all Node processes
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force

# 2. Wait a moment
Start-Sleep -Seconds 2

# 3. Start backend
cd "C:\Users\SURAIYA\Documents\New folder (2)\Friendora\server"
npm start

# 4. In a NEW terminal, start frontend
cd "C:\Users\SURAIYA\Documents\New folder (2)\Friendora\client"
npm start
```

### Step 9: Check Windows Firewall

If nothing works, check if Windows Firewall is blocking:

1. Open Windows Defender Firewall
2. Check if Node.js is allowed
3. Or temporarily disable firewall to test

### Step 10: Verify Socket.io Connection

If using real-time features, check Socket.io:

**File:** `client/src/contexts/SocketContext.js`
```javascript
const s = io('/', { autoConnect: true });
```

This uses the proxy from `package.json`, which should be `localhost:5000`.

## Quick Diagnostic Script

Run this to check everything:

```powershell
Write-Host "=== Friendora Diagnostic ===" -ForegroundColor Cyan

# Check backend port
Write-Host "`n1. Checking backend port 5000..." -ForegroundColor Yellow
$port = netstat -ano | findstr :5000
if ($port) {
    Write-Host "✅ Port 5000 is in use (server running)" -ForegroundColor Green
} else {
    Write-Host "❌ Port 5000 is not in use (server NOT running)" -ForegroundColor Red
}

# Check .env file
Write-Host "`n2. Checking .env file..." -ForegroundColor Yellow
if (Test-Path "server\.env") {
    Write-Host "✅ .env file exists" -ForegroundColor Green
    $mongodb = Get-Content "server\.env" | Select-String "MONGODB_URI"
    if ($mongodb) {
        Write-Host "✅ MONGODB_URI is set" -ForegroundColor Green
    } else {
        Write-Host "❌ MONGODB_URI not found in .env" -ForegroundColor Red
    }
} else {
    Write-Host "❌ .env file NOT found" -ForegroundColor Red
}

# Test backend API
Write-Host "`n3. Testing backend API..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri http://localhost:5000/ -UseBasicParsing -TimeoutSec 5
    Write-Host "✅ Backend is responding" -ForegroundColor Green
    Write-Host "   Response: $($response.Content)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Backend is NOT responding" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Check frontend API config
Write-Host "`n4. Checking frontend API config..." -ForegroundColor Yellow
$apiConfig = Get-Content "client\src\api.js" | Select-String "baseURL"
if ($apiConfig -match "5000") {
    Write-Host "✅ Frontend configured for port 5000" -ForegroundColor Green
} else {
    Write-Host "❌ Frontend may be using wrong port" -ForegroundColor Red
    Write-Host "   Config: $apiConfig" -ForegroundColor Gray
}

Write-Host "`n=== Diagnostic Complete ===" -ForegroundColor Cyan
```

## Still Not Working?

1. **Check the exact error message** in browser console
2. **Check backend terminal** for error messages
3. **Try accessing backend directly** in browser: http://localhost:5000
4. **Check if antivirus** is blocking Node.js
5. **Try running as Administrator**

## Success Indicators

You'll know it's working when:
- ✅ Backend shows: "Server running on port 5000"
- ✅ Browser can access: http://localhost:5000
- ✅ Frontend loads without console errors
- ✅ API calls succeed (check Network tab)

