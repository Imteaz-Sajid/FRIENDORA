# Update Cloudinary API Secret

## 🔍 The Issue

Your `.env` file has the Cloudinary API Secret set to `<your_secret>` which is a placeholder. You need to replace it with your actual Cloudinary API Secret.

## ✅ How to Fix

### Step 1: Get Your Cloudinary API Secret

1. Go to https://cloudinary.com/
2. Login to your account (or create one if you don't have it)
3. Go to **Dashboard**
4. You'll see:
   - **Cloud Name:** `dncjfyu19` (already set ✅)
   - **API Key:** `381947442352234` (already set ✅)
   - **API Secret:** `[Click to reveal]` ← **You need this!**

5. Click "Reveal" next to API Secret
6. Copy the secret (it's a long string)

### Step 2: Update .env File

**Option A: Edit manually**
1. Open `server/.env` in a text editor
2. Find the line: `CLOUDINARY_API_SECRET=<your_secret>`
3. Replace `<your_secret>` with your actual secret
4. Save the file

**Option B: PowerShell command**
```powershell
cd "C:\Users\SURAIYA\Documents\New folder (2)\Friendora\server"

# Read current .env
$content = Get-Content .env

# Replace the secret (replace YOUR_ACTUAL_SECRET with the real one)
$newContent = $content -replace 'CLOUDINARY_API_SECRET=<your_secret>', 'CLOUDINARY_API_SECRET=YOUR_ACTUAL_SECRET_HERE'

# Write back
$newContent | Set-Content .env
```

### Step 3: Restart Backend Server

After updating .env:

```powershell
# Stop backend (Ctrl+C in backend terminal)
# Then restart:
cd "C:\Users\SURAIYA\Documents\New folder (2)\Friendora\server"
npm start
```

## ✅ Verify It Works

After restarting, try uploading:
1. **Story:** ProfilePage → Profile Picture → Add Story → Upload image
2. **Profile Picture:** ProfilePage → Edit Profile → Upload picture
3. **Post:** Posts page → Create post with image

If uploads work, you're all set! 🎉

## 🔧 If You Don't Have Cloudinary Account

1. Go to https://cloudinary.com/
2. Click "Sign Up for Free"
3. Create account (free tier includes 25GB storage)
4. Get your credentials from Dashboard
5. Update `.env` with your credentials

## 📝 Current .env Should Look Like:

```env
CLOUDINARY_CLOUD_NAME=dncjfyu19
CLOUDINARY_API_KEY=381947442352234
CLOUDINARY_API_SECRET=your_actual_secret_here_not_placeholder
MONGODB_URI=mongodb+srv://Friendora:friendora@friendora.pxblfuv.mongodb.net/friendora
JWT_SECRET=a7f3d9e2b1c4f8a6e5d3c1b9f7a4e2d8c6b3f1a9d7e5c2b8f6a4d1e9c7b5f3a
PORT=5000
NODE_ENV=development
```

**Important:** The API Secret should be a long string, NOT `<your_secret>`

