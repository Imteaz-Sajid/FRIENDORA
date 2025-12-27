const mongoose = require('mongoose');
require('dotenv').config();

console.log('🔍 Testing MongoDB Connection...\n');
console.log('URI:', process.env.MONGODB_URI.split('@')[1] || 'parsing...');

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('✅ MongoDB Connected Successfully!\n');
  
  // Test write
  console.log('📝 Testing Write Operation...');
  const testSchema = new mongoose.Schema({ 
    test: String, 
    timestamp: Date 
  });
  const TestModel = mongoose.model('TestConnection', testSchema);
  
  const doc = await TestModel.create({ 
    test: 'FR-3 Connection Test', 
    timestamp: new Date() 
  });
  console.log('✅ Document created:', doc._id);
  
  // Test read
  console.log('\n📖 Testing Read Operation...');
  const found = await TestModel.findById(doc._id);
  console.log('✅ Document found:', found.test);
  
  // Test delete
  console.log('\n🗑️  Testing Delete Operation...');
  await TestModel.deleteOne({ _id: doc._id });
  console.log('✅ Document deleted');
  
  console.log('\n✅ ALL MONGODB TESTS PASSED!');
  console.log('\nDatabase Info:');
  console.log('- Host: cluster0.pnfabzb.mongodb.net');
  console.log('- User: Friendora');
  console.log('- DB: friendora');
  
  process.exit(0);
})
.catch((err) => {
  console.error('❌ MongoDB Connection Failed!');
  console.error('Error:', err.message);
  console.error('\nTroubleshoot:');
  console.error('1. Check MONGODB_URI in .env');
  console.error('2. Verify IP whitelist in MongoDB Atlas');
  console.error('3. Check username/password');
  console.error('4. Ensure network connection');
  process.exit(1);
});
