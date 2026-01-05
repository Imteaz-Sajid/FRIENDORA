const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) return console.error('MONGODB_URI not set');

  try {
    await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
  } catch (err) {
    console.error('Connection error:', err.message || err);
    process.exit(1);
  }

  const User = require('./models/User');

  try {
    const count = await User.countDocuments();
    console.log(`Found ${count} users. Showing up to 20:`);
    const users = await User.find({}, { password: 0 }).limit(20).lean();
    users.forEach((u, i) => {
      console.log(`#${i+1}`, { _id: u._id.toString(), username: u.username, email: u.email, firstName: u.firstName, lastName: u.lastName, createdAt: u.createdAt });
    });
  } catch (err) {
    console.error('Query error:', err.message || err);
  } finally {
    await mongoose.disconnect();
  }
})();
