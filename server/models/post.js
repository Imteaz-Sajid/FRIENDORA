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
  // Tagged users (mentioned with @)
  taggedUsers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  // Repost fields
  isRepost: { type: Boolean, default: false },
  originalPost: { type: Schema.Types.ObjectId, ref: 'Post', default: null },
  repostCount: { type: Number, default: 0 }
}, {
  timestamps: true
});

// Optional: index hashtags for faster hashtag queries
PostSchema.index({ hashtags: 1 });
PostSchema.index({ createdAt: -1 });
// Index taggedUsers for faster lookup of posts where a user is tagged
PostSchema.index({ taggedUsers: 1 });

module.exports = mongoose.model('Post', PostSchema);