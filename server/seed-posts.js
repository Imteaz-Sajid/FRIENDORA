const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const http = require('http');
require('dotenv').config();

console.log('🔍 Creating test post for MongoDB Compass visualization...\n');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('✅ MongoDB Connected\n');
  
  // Import Post model
  const Post = require('./models/post');
  
  // Create test user ID (you can use a real user ID from your users collection)
  const testUserId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439011');
  
  // Create sample posts
  const posts = [
    {
      caption: 'Beautiful sunset at the beach 🌅',
      imageUrl: 'https://picsum.photos/400/400?random=1',
      owner: testUserId,
      likes: []
    },
    {
      caption: 'Coffee time ☕',
      imageUrl: 'https://picsum.photos/400/400?random=2',
      owner: testUserId,
      likes: []
    },
    {
      caption: 'Weekend vibes 🎉',
      imageUrl: 'https://picsum.photos/400/400?random=3',
      owner: testUserId,
      likes: []
    }
  ];
  
  console.log('📝 Creating 3 sample posts...\n');
  
  for (const postData of posts) {
    const post = await Post.create(postData);
    console.log(`✅ Created Post:`);
    console.log(`   ID: ${post._id}`);
    console.log(`   Caption: ${post.caption}`);
    console.log(`   Created: ${post.createdAt}\n`);
  }
  
  // Count total posts
  const count = await Post.countDocuments();
  console.log(`📊 Total posts in database: ${count}`);
  
  console.log('\n🎯 NOW CHECK MONGODB COMPASS:');
  console.log('1. Refresh the "posts" collection');
  console.log('2. You should see your 3 new posts');
  console.log('3. Click any post to see details');
  console.log('4. Try filtering: { "owner": ObjectId("507f1f77bcf86cd799439011") }');
  
  process.exit(0);
})
.catch((err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
