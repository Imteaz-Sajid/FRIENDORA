# 🚀 Quick Start Guide for Windows

Get Friendora running on Windows in 3 simple steps!

## ⚡ Fast Setup (5 minutes)

### Step 1: Run Setup Script

Open PowerShell in the project folder and run:

```powershell
.\setup-windows.ps1
```

This will:
- ✓ Check Node.js installation
- ✓ Create `.env` file in `server/` folder
- ✓ Install all backend dependencies
- ✓ Install all frontend dependencies

### Step 2: Create .env File (if script didn't work)

If the script couldn't create the `.env` file, create it manually:

**Location:** `server\.env`

**Content:**
```env
CLOUDINARY_CLOUD_NAME=dncjfyu19
CLOUDINARY_API_KEY=381947442352234
CLOUDINARY_API_SECRET=<your_secret>
MONGODB_URI=mongodb+srv://Friendora:friendora@friendora.pxblfuv.mongodb.net/friendora
JWT_SECRET=a7f3d9e2b1c4f8a6e5d3c1b9f7a4e2d8c6b3f1a9d7e5c2b8f6a4d1e9c7b5f3a
PORT=5000
NODE_ENV=development
```

**PowerShell command to create it:**
```powershell
cd server
@"
CLOUDINARY_CLOUD_NAME=dncjfyu19
CLOUDINARY_API_KEY=381947442352234
CLOUDINARY_API_SECRET=<your_secret>
MONGODB_URI=mongodb+srv://Friendora:friendora@friendora.pxblfuv.mongodb.net/friendora
JWT_SECRET=a7f3d9e2b1c4f8a6e5d3c1b9f7a4e2d8c6b3f1a9d7e5c2b8f6a4d1e9c7b5f3a
PORT=5000
NODE_ENV=development
"@ | Out-File -FilePath .env -Encoding utf8
cd ..
```

### Step 3: Start the Servers

**Option A: Use the start script (easiest)**
```powershell
.\start-servers.ps1
```

**Option B: Manual start (two terminals)**

**Terminal 1 - Backend:**
```powershell
cd server
npm start
```

**Terminal 2 - Frontend:**
```powershell
cd client
npm start
```

## ✅ Verify It's Working

1. Backend should show: `Server running on port 5000`
2. Frontend should open automatically at `http://localhost:3000`
3. You should see the Friendora login/register page

## 🎯 That's It!

Your app is now running:
- **Backend:** http://localhost:5000
- **Frontend:** http://localhost:3000

## 🛑 To Stop

Press `Ctrl + C` in each terminal window.

## ❓ Need Help?

See `WINDOWS_SETUP.md` for detailed troubleshooting and setup instructions.

