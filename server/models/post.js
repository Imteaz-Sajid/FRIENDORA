const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema(
	{
		caption: { type: String, trim: true },
		imageUrl: { type: String, trim: true },
		owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
		likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
		hashtags: [{ type: String, trim: true, lowercase: true }],
		comments: [
			{
				sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
				text: { type: String, trim: true, required: true },
				createdAt: { type: Date, default: Date.now }
			}
		]
	},
	{ timestamps: true }
);

module.exports = mongoose.model('Post', PostSchema);

