# Windows Setup Guide for Friendora 🪟

Complete guide to set up and run Friendora on Windows.

## 📋 Prerequisites

Before starting, ensure you have:

1. **Node.js** (v14 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: Open PowerShell and run:
     ```powershell
     node --version
     npm --version
     ```

2. **MongoDB Atlas Account** (Already configured)
   - Connection string is provided in the setup

3. **Cloudinary Account** (Optional, for image uploads)
   - Sign up at: https://cloudinary.com/
   - Get your API credentials

## 🚀 Quick Setup (Automated)

### Option 1: Use the Setup Script

1. Open PowerShell in the project directory
2. Run the setup script:
   ```powershell
   .\setup-windows.ps1
   ```

### Option 2: Manual Setup

Follow the steps below.

## 📝 Step-by-Step Manual Setup

### Step 1: Navigate to Project Directory

```powershell
cd "C:\Users\SURAIYA\Documents\New folder (2)\Friendora"
```

### Step 2: Create Environment Variables File

Create a file named `.env` in the `server` folder with the following content:

**Location:** `server\.env`

```env
CLOUDINARY_CLOUD_NAME=dncjfyu19
CLOUDINARY_API_KEY=381947442352234
CLOUDINARY_API_SECRET=<your_secret>
MONGODB_URI=mongodb+srv://Friendora:friendora@friendora.pxblfuv.mongodb.net/friendora
JWT_SECRET=a7f3d9e2b1c4f8a6e5d3c1b9f7a4e2d8c6b3f1a9d7e5c2b8f6a4d1e9c7b5f3a
PORT=5000
NODE_ENV=development
```

**⚠️ Important:** Replace `<your_secret>` with your actual Cloudinary API Secret if you have one.

**To create the file:**
```powershell
# Navigate to server folder
cd server

# Create .env file (PowerShell)
@"
CLOUDINARY_CLOUD_NAME=dncjfyu19
CLOUDINARY_API_KEY=381947442352234
CLOUDINARY_API_SECRET=<your_secret>
MONGODB_URI=mongodb+srv://Friendora:friendora@friendora.pxblfuv.mongodb.net/friendora
JWT_SECRET=a7f3d9e2b1c4f8a6e5d3c1b9f7a4e2d8c6b3f1a9d7e5c2b8f6a4d1e9c7b5f3a
PORT=5000
NODE_ENV=development
"@ | Out-File -FilePath .env -Encoding utf8

# Go back to project root
cd ..
```

### Step 3: Install Backend Dependencies

```powershell
cd server
npm install
cd ..
```

This will install all required packages including:
- express
- mongoose
- jsonwebtoken
- socket.io
- and more...

### Step 4: Install Frontend Dependencies

```powershell
cd client
npm install
cd ..
```

This will install:
- react
- react-router-dom
- axios
- socket.io-client
- and more...

### Step 5: Start the Backend Server

Open **Terminal 1** (PowerShell or Command Prompt):

```powershell
cd server
npm start
```

You should see:
```
MongoDB connected successfully to mongodb+srv://...
Server running on port 5000
```

**✅ Keep this terminal open!**

### Step 6: Start the Frontend

Open **Terminal 2** (New PowerShell or Command Prompt window):

```powershell
cd client
npm start
```

This will:
- Start the React development server
- Automatically open your browser at `http://localhost:3000`
- Hot-reload when you make changes

**✅ Keep this terminal open too!**

## 🎯 Running the Application

Once both servers are running:

1. **Backend:** Running on `http://localhost:5000`
2. **Frontend:** Running on `http://localhost:3000`

Open your browser and navigate to:
```
http://localhost:3000
```

## 🔧 Troubleshooting

### Port Already in Use

If you get an error that port 5000 or 3000 is already in use:

**For port 5000 (Backend):**
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

**For port 3000 (Frontend):**
```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process
taskkill /PID <PID> /F
```

### MongoDB Connection Error

If you see MongoDB connection errors:

1. Check your internet connection
2. Verify the MongoDB URI in `server/.env`
3. The server will try to fall back to local MongoDB or in-memory database

### Module Not Found Errors

If you get "module not found" errors:

```powershell
# Delete node_modules and reinstall
cd server
Remove-Item -Recurse -Force node_modules
npm install
cd ../client
Remove-Item -Recurse -Force node_modules
npm install
```

### Permission Errors

If you get permission errors, run PowerShell as Administrator:

1. Right-click PowerShell
2. Select "Run as Administrator"
3. Navigate to project directory
4. Run commands again

## 📱 Using the Application

1. **Register/Login:** Create an account or login
2. **Create Posts:** Upload images and add captions
3. **View Feed:** See posts from users you follow
4. **Profile:** Edit your profile, view followers/following
5. **Stories:** Create and view 24-hour stories
6. **Notifications:** Real-time notifications for likes, comments, follows

## 🛑 Stopping the Servers

To stop the servers:

1. In each terminal window, press `Ctrl + C`
2. Confirm if prompted
3. Both servers will stop

## 🔄 Restarting After Changes

After making code changes:

- **Backend changes:** Restart the backend server (Ctrl+C, then `npm start`)
- **Frontend changes:** Usually auto-reloads, but you can restart with `npm start`

## 📦 Project Structure

```
Friendora/
├── server/              # Backend (Node.js/Express)
│   ├── .env            # Environment variables (CREATE THIS!)
│   ├── server.js       # Main server file
│   ├── controllers/    # Request handlers
│   ├── models/         # Database models
│   ├── routes/         # API routes
│   └── package.json    # Backend dependencies
│
└── client/             # Frontend (React)
    ├── src/            # React source code
    ├── public/         # Static files
    └── package.json    # Frontend dependencies
```

## ✅ Verification Checklist

Before running, verify:

- [ ] Node.js is installed (`node --version`)
- [ ] npm is installed (`npm --version`)
- [ ] `.env` file exists in `server/` folder
- [ ] Backend dependencies installed (`server/node_modules` exists)
- [ ] Frontend dependencies installed (`client/node_modules` exists)
- [ ] Port 5000 is available (for backend)
- [ ] Port 3000 is available (for frontend)

## 🎉 You're All Set!

Once both servers are running, you can:
- Access the app at `http://localhost:3000`
- Test all features
- Make changes and see them hot-reload

**Happy coding! 🚀**

