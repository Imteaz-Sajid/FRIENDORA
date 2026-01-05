// Test MongoDB Connection
require('dotenv').config();
const mongoose = require('mongoose');

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/friendora';

console.log('========================================');
console.log('  MongoDB Connection Test');
console.log('========================================\n');
console.log('Testing connection to MongoDB...');
console.log('URI:', uri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')); // Hide password
console.log('');

mongoose.connect(uri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 10000, // 10 second timeout
  connectTimeoutMS: 10000
})
.then(() => {
  console.log('✅ SUCCESS: MongoDB connected successfully!');
  console.log('');
  console.log('Connection details:');
  console.log('- Host:', mongoose.connection.host || 'Atlas cluster');
  console.log('- Database:', mongoose.connection.name);
  console.log('- Ready state:', mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected');
  console.log('');
  console.log('You can now start your server!');
  mongoose.connection.close();
  process.exit(0);
})
.catch((err) => {
  console.error('❌ FAILED: MongoDB connection error!');
  console.error('');
  console.error('Error Details:');
  console.error('- Error code:', err.code || 'N/A');
  console.error('- Error name:', err.name || 'N/A');
  console.error('- Error message:', err.message || 'Unknown error');
  console.error('');
  
  if (err.code === -102 || err.code === 'ENOTFOUND' || err.name === 'MongoServerSelectionError') {
    console.error('🔧 This is a connection/network error. Try these fixes:');
    console.error('');
    console.error('1. Check MongoDB Atlas IP Whitelist:');
    console.error('   - Go to https://cloud.mongodb.com/');
    console.error('   - Network Access → Add IP Address');
    console.error('   - Click "Allow Access from Anywhere" (for dev)');
    console.error('');
    console.error('2. Verify your internet connection');
    console.error('');
    console.error('3. Check if MongoDB Atlas cluster is running');
    console.error('   - Go to MongoDB Atlas dashboard');
    console.error('   - Verify cluster status is "Active"');
    console.error('');
    console.error('4. Verify connection string in server/.env:');
    console.error('   - Check MONGODB_URI is correct');
    console.error('   - Verify username and password');
    console.error('   - Ensure no extra spaces');
    console.error('');
    console.error('5. Try using local MongoDB:');
    console.error('   - Install MongoDB Community Edition');
    console.error('   - Update .env: MONGODB_URI=mongodb://127.0.0.1:27017/friendora');
  } else if (err.name === 'MongoParseError') {
    console.error('🔧 Connection string format error:');
    console.error('   - Check MONGODB_URI format in .env');
    console.error('   - Should start with: mongodb+srv://');
  } else if (err.name === 'MongoAuthenticationError') {
    console.error('🔧 Authentication error:');
    console.error('   - Check username and password in connection string');
    console.error('   - Verify credentials in MongoDB Atlas');
  }
  
  console.error('');
  console.error('For more help, see FIX_CONNECTION_ERROR.md');
  process.exit(1);
});

