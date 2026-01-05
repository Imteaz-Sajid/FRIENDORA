// ...existing code...
const mongoose = require('mongoose');
const { Schema } = mongoose;

const CommentSchema = new Schema({
  sender: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now }
});

const PostSchema = new Schema({
  caption: { type: String, trim: true, default: '' },
  imageUrl: { type: String, required: true },
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  comments: [CommentSchema],
  hashtags: [{ type: String }],
}, {
  timestamps: true
});

// Optional: index hashtags for faster hashtag queries
PostSchema.index({ hashtags: 1 });
PostSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Post', PostSchema);