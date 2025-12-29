const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true // ensure one active note per user
  },
  text: {
    type: String,
    required: true,
    maxlength: 60,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// TTL index: documents expire 24 hours (86400 seconds) after `createdAt`
noteSchema.index({ createdAt: 1 }, { expireAfterSeconds: 86400 });

// Export the Note model
module.exports = mongoose.model('Note', noteSchema);
