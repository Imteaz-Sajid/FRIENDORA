const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema(
	{
		caption: { type: String, trim: true },
		imageUrl: { type: String, trim: true },
		owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
		likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
	},
	{ timestamps: true }
);

module.exports = mongoose.model('Post', PostSchema);

