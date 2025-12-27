const Post = require('../models/post');
const User = require('../models/User');

// Get feed posts (posts from users that current user follows)
exports.getFeed = async (req, res) => {
	try {
		const userId = (req.user && (req.user.userId || req.user.id || req.user._id)) || null;

		if (!userId) {
			return res.status(401).json({ message: 'Unauthorized' });
		}

		// Get current user with following list
		const user = await User.findById(userId);
		if (!user) {
			return res.status(404).json({ message: 'User not found' });
		}

		// Get posts from followed users + own posts
		const followingIds = user.following || [];
		const feedUserIds = [...followingIds, userId];

		const posts = await Post.find({ owner: { $in: feedUserIds } })
			.sort({ createdAt: -1 })
			.populate('owner', 'username profilePicture firstName lastName')
			.populate('likes', 'username profilePicture')
			.limit(50);

		return res.status(200).json({ success: true, posts });
	} catch (error) {
		return res.status(500).json({ message: 'Server error', error: error.message });
	}
};

// Create a new post
// Expects: { caption, imageUrl } in body; req.user populated by verifyToken
exports.createPost = async (req, res) => {
	try {
		const { caption, imageUrl } = req.body;
		const owner = (req.user && (req.user.userId || req.user.id || req.user._id)) || null;

		if (!owner) {
			return res.status(401).json({ message: 'Unauthorized' });
		}

		const post = await Post.create({ caption, imageUrl, owner });
		return res.status(201).json({ success: true, post });
	} catch (error) {
		return res.status(500).json({ message: 'Server error', error: error.message });
	}
};

// Delete an existing post by ID
// Only the owner of the post can delete
exports.deletePost = async (req, res) => {
	try {
		const { id } = req.params;
		const post = await Post.findById(id);

		if (!post) {
			return res.status(404).json({ message: 'Post not found' });
		}

		const userId = (req.user && (req.user.userId || req.user.id || req.user._id)) || null;
		if (!userId) {
			return res.status(401).json({ message: 'Unauthorized' });
		}

		if (post.owner.toString() !== userId.toString()) {
			return res.status(403).json({ message: 'Forbidden' });
		}

		await post.deleteOne();
		return res.status(200).json({ success: true, message: 'Post deleted' });
	} catch (error) {
		return res.status(500).json({ message: 'Server error', error: error.message });
	}
};

// Toggle like on a post (Like/Unlike)
exports.toggleLike = async (req, res) => {
	try {
		const { id } = req.params;
		const userId = (req.user && (req.user.userId || req.user.id || req.user._id)) || null;

		if (!userId) {
			return res.status(401).json({ message: 'Unauthorized' });
		}

		const post = await Post.findById(id);
		if (!post) {
			return res.status(404).json({ message: 'Post not found' });
		}

		// Check if user already liked the post
		const userIdStr = userId.toString();
		const isLiked = post.likes.some(likeId => likeId.toString() === userIdStr);

		if (isLiked) {
			// Unlike: Remove user from likes array
			post.likes = post.likes.filter(likeId => likeId.toString() !== userIdStr);
		} else {
			// Like: Add user to likes array (only if not already present)
			if (!post.likes.includes(userId)) {
				post.likes.push(userId);
			}
		}

		await post.save();

		// Return updated post with populated likes for the frontend
		const updatedPost = await Post.findById(id).populate('likes', 'username profilePicture');

		return res.status(200).json({ 
			success: true, 
			post: updatedPost,
			isLiked: !isLiked,
			likeCount: updatedPost.likes.length
		});
	} catch (error) {
		return res.status(500).json({ message: 'Server error', error: error.message });
	}
};

