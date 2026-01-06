# Fix Connection Error -102 🔧

Error -102 is a MongoDB connection error. Here's how to fix it:

## 🔍 Common Causes

1. **Missing .env file** - Environment variables not loaded
2. **MongoDB Atlas IP Whitelist** - Your IP not allowed
3. **Network/Firewall** - Connection blocked
4. **Wrong Connection String** - Invalid MongoDB URI
5. **MongoDB Atlas Authentication** - Wrong username/password

## ✅ Quick Fixes

### Step 1: Verify .env File Exists

Check if `server\.env` file exists:

```powershell
cd server
Test-Path .env
```

If it doesn't exist, create it:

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
```

### Step 2: Test MongoDB Connection

Run this test script:

```powershell
cd server
node test-mongodb.js
```

### Step 3: Check MongoDB Atlas IP Whitelist

1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Login to your account
3. Click on **Network Access** (left sidebar)
4. Click **Add IP Address**
5. Click **Allow Access from Anywhere** (for development) or add your current IP
6. Save changes

### Step 4: Verify Connection String

Make sure the MongoDB URI in `.env` is correct:
```
MONGODB_URI=mongodb+srv://Friendora:friendora@friendora.pxblfuv.mongodb.net/friendora
```

**Important:** 
- Replace `friendora` password if it's been changed
- Make sure there are no extra spaces
- The database name should be `friendora`

### Step 5: Check Firewall/Antivirus

- Temporarily disable Windows Firewall
- Check if antivirus is blocking Node.js
- Try running as Administrator

### Step 6: Use In-Memory Database (Temporary)

If MongoDB Atlas still doesn't work, the server will automatically try:
1. Local MongoDB (if installed)
2. In-memory MongoDB (for testing)

The server will still start, but you'll see warnings.

## 🧪 Test Connection Script

Create a test file `server/test-connection.js`:

```javascript
require('dotenv').config();
const mongoose = require('mongoose');

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/friendora';

console.log('Testing MongoDB connection...');
console.log('URI:', uri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')); // Hide password

mongoose.connect(uri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000
})
.then(() => {
  console.log('✅ Connection successful!');
  process.exit(0);
})
.catch((err) => {
  console.error('❌ Connection failed!');
  console.error('Error code:', err.code);
  console.error('Error message:', err.message);
  
  if (err.code === -102 || err.code === 'ENOTFOUND') {
    console.error('\n🔧 Troubleshooting:');
    console.error('1. Check your internet connection');
    console.error('2. Verify MongoDB Atlas IP whitelist');
    console.error('3. Check if MongoDB Atlas cluster is running');
    console.error('4. Verify connection string in .env');
  }
  
  process.exit(1);
});
```

Run it:
```powershell
cd server
node test-connection.js
```

## 🔄 Alternative: Use Local MongoDB

If MongoDB Atlas continues to fail:

1. **Install MongoDB locally:**
   - Download from: https://www.mongodb.com/try/download/community
   - Install and start MongoDB service

2. **Update .env:**
   ```
   MONGODB_URI=mongodb://127.0.0.1:27017/friendora
   ```

3. **Restart server**

## 📞 Still Having Issues?

1. Check server console for detailed error messages
2. Verify Node.js version: `node --version` (should be v14+)
3. Check if port 5000 is available
4. Try restarting your computer (clears network issues)

## ✅ Success Indicators

When connection works, you'll see:
```
MongoDB connected successfully to mongodb+srv://...
Server running on port 5000
```

If you see this, the connection is working! 🎉

