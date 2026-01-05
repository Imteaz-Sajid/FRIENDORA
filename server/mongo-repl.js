const mongoose = require('mongoose');
const repl = require('repl');
const { MongoClient, ObjectId } = require('mongodb');
require('dotenv').config();

(async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI not set in environment');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('✅ Connected to MongoDB');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  }

  const r = repl.start({ prompt: 'mongo-repl> ' });
  r.context.mongoose = mongoose;
  r.context.db = mongoose.connection.db;
  r.context.ObjectId = ObjectId;
  r.context.disconnect = async () => {
    await mongoose.disconnect();
    console.log('Disconnected and exiting.');
    process.exit(0);
  };

  console.log('\nInteractive REPL ready. Available variables:');
  console.log('- mongoose');
  console.log('- db (native DB handle)');
  console.log('- ObjectId');
  console.log("- disconnect() -> disconnects mongoose and exits\n");
})();
