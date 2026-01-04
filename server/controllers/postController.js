const Post = require('../models/post');
const User = require('../models/User');
const Notification = require('../models/notification');
const { emitToUser } = require('../utils/socket');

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

        // Sorting: default to newest first (-1). Accepts 'asc' or 'desc' via query.
        const sortQuery = (req.query && req.query.sort) || 'desc';
        const sortValue = sortQuery === 'asc' ? 1 : -1;

        // Optional date filter: return posts created on/after the given date (ISO or yyyy-mm-dd)
        const filter = { owner: { $in: feedUserIds } };
        if (req.query && req.query.date) {
            const parsed = new Date(req.query.date);
            if (!isNaN(parsed.getTime())) {
                filter.createdAt = { $gte: parsed };
            } else {
                return res.status(400).json({ success: false, message: 'Invalid date filter' });
            }
        }

        const posts = await Post.find(filter)
            .sort({ createdAt: sortValue })
            .populate('owner', 'username profilePicture firstName lastName')
            .populate('likes', 'username profilePicture')
            .populate({
                path: 'originalPost',
                populate: {
                    path: 'owner',
                    select: 'username profilePicture firstName lastName'
                }
            })
            .limit(50);

        return res.status(200).json({ success: true, posts });
    } catch (error) {
        return res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Create a new post
// Expects: { caption, imageUrl, taggedUsers (optional) } in body; req.user populated by verifyToken
exports.createPost = async (req, res) => {
    try {
        const { caption, imageUrl, taggedUsers } = req.body;
        const owner = (req.user && (req.user.userId || req.user.id || req.user._id)) || null;

        if (!owner) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        // Extract hashtags from caption using regex (words starting with #). Normalize to lowercase without '#'
        const hashtagRegex = /#([A-Za-z0-9_]+)/g;
        const hashtags = [];
        if (caption) {
            let match;
            while ((match = hashtagRegex.exec(caption)) !== null) {
                const tag = match[1].toLowerCase();
                if (!hashtags.includes(tag)) hashtags.push(tag);
            }
        }

        // Validate and filter taggedUsers to ensure they are valid ObjectIds
        let validTaggedUsers = [];
        if (taggedUsers && Array.isArray(taggedUsers)) {
            const mongoose = require('mongoose');
            validTaggedUsers = taggedUsers.filter(id => 
                id && mongoose.Types.ObjectId.isValid(id)
            );
        }

        const post = await Post.create({ 
            caption, 
            imageUrl, 
            owner, 
            hashtags,
            taggedUsers: validTaggedUsers 
        });

        // Create notifications for tagged users
        if (validTaggedUsers.length > 0) {
            try {
                for (const taggedUserId of validTaggedUsers) {
                    // Don't notify if user tagged themselves
                    if (taggedUserId.toString() !== owner.toString()) {
                        const notif = await Notification.create({
                            recipient: taggedUserId,
                            sender: owner,
                            type: 'tag',
                            post: post._id
                        });
                        // Emit socket event to tagged user
                        emitToUser(String(taggedUserId), 'newNotification', {
                            id: notif._id,
                            sender: owner,
                            type: 'tag',
                            post: post._id,
                            createdAt: notif.createdAt
                        });
                    }
                }
            } catch (e) {
                console.error('Error creating tag notifications:', e && e.message ? e.message : e);
            }
        }

        // Populate the post before returning
        const populatedPost = await Post.findById(post._id)
            .populate('owner', 'username profilePicture firstName lastName')
            .populate('taggedUsers', 'username profilePicture firstName lastName');

        return res.status(201).json({ success: true, post: populatedPost });
    } catch (error) {
        return res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Delete an existing post by ID
// Only the owner of the post can delete
// Delete a post by ID
exports.deletePost = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Validate MongoDB ObjectId format
        if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid post ID format' 
            });
        }

        // Extract user ID from token
        const userId = (req.user && (req.user.userId || req.user.id || req.user._id)) || null;
        if (!userId) {
            return res.status(401).json({ 
                success: false, 
                message: 'Unauthorized - Please login' 
            });
        }

        // Find the post by ID
        const post = await Post.findById(id);
        
        if (!post) {
            return res.status(404).json({ 
                success: false, 
                message: 'Post not found' 
            });
        }

        // Verify ownership - only post owner can delete
        if (post.owner.toString() !== userId.toString()) {
            return res.status(403).json({ 
                success: false, 
                message: 'Forbidden - You can only delete your own posts' 
            });
        }

        // Use findByIdAndDelete for atomic operation
        await Post.findByIdAndDelete(id);
        
        return res.status(200).json({ 
            success: true, 
            message: 'Post deleted successfully',
            deletedPostId: id
        });
    } catch (error) {
        console.error('Error deleting post:', error);
        return res.status(500).json({ 
            success: false, 
            message: 'Server error while deleting post', 
            error: error.message 
        });
    }
};

// Update an existing post (caption, taggedUsers)
// Only the owner of the post can update
exports.updatePost = async (req, res) => {
    try {
        const { id } = req.params;
        const { caption, taggedUsers } = req.body;
        
        const post = await Post.findById(id);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        const userId = (req.user && (req.user.userId || req.user.id || req.user._id)) || null;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        if (post.owner.toString() !== userId.toString()) {
            return res.status(403).json({ message: 'Forbidden - only the owner can edit this post' });
        }

        // Update caption if provided
        if (caption !== undefined) {
            post.caption = caption;
            
            // Re-extract hashtags from new caption
            const hashtagRegex = /#([A-Za-z0-9_]+)/g;
            const hashtags = [];
            if (caption) {
                let match;
                while ((match = hashtagRegex.exec(caption)) !== null) {
                    const tag = match[1].toLowerCase();
                    if (!hashtags.includes(tag)) hashtags.push(tag);
                }
            }
            post.hashtags = hashtags;
        }

        // Update tagged users if provided
        if (taggedUsers !== undefined) {
            const mongoose = require('mongoose');
            const previousTaggedUsers = (post.taggedUsers || []).map(id => id.toString());
            
            // Validate and filter taggedUsers
            let validTaggedUsers = [];
            if (Array.isArray(taggedUsers)) {
                validTaggedUsers = taggedUsers.filter(id => 
                    id && mongoose.Types.ObjectId.isValid(id)
                );
            }
            
            post.taggedUsers = validTaggedUsers;

            // Find newly tagged users (not in previous list)
            const newlyTaggedUsers = validTaggedUsers.filter(
                id => !previousTaggedUsers.includes(id.toString())
            );

            // Create notifications for newly tagged users
            if (newlyTaggedUsers.length > 0) {
                try {
                    for (const taggedUserId of newlyTaggedUsers) {
                        // Don't notify if user tagged themselves
                        if (taggedUserId.toString() !== userId.toString()) {
                            const notif = await Notification.create({
                                recipient: taggedUserId,
                                sender: userId,
                                type: 'tag',
                                post: post._id
                            });
                            // Emit socket event to tagged user
                            emitToUser(String(taggedUserId), 'newNotification', {
                                id: notif._id,
                                sender: userId,
                                type: 'tag',
                                post: post._id,
                                createdAt: notif.createdAt
                            });
                        }
                    }
                } catch (e) {
                    console.error('Error creating tag notifications:', e && e.message ? e.message : e);
                }
            }
        }

        await post.save();

        // Return updated post with populated fields
        const updatedPost = await Post.findById(id)
            .populate('owner', 'username profilePicture firstName lastName')
            .populate('taggedUsers', 'username profilePicture firstName lastName')
            .populate('likes', 'username profilePicture');

        return res.status(200).json({ success: true, post: updatedPost });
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
            if (!post.likes.some(likeId => likeId.toString() === userIdStr)) {
                post.likes.push(userId);
            }

            // Create notification for post owner (don't notify self)
            try {
                const recipientId = post.owner;
                if (recipientId && recipientId.toString() !== userIdStr) {
                    const notif = await Notification.create({
                        recipient: recipientId,
                        sender: userId,
                        type: 'like',
                        post: post._id
                    });
                    // Emit socket event to recipient
                    emitToUser(String(recipientId), 'newNotification', {
                        id: notif._id,
                        sender: userId,
                        type: 'like',
                        post: post._id,
                        createdAt: notif.createdAt
                    });
                }
            } catch (e) {
                console.error('Error creating/emit like notification:', e && e.message ? e.message : e);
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

// Get posts matching a hashtag (case-insensitive). Route: GET /posts/hashtag/:hashtag
exports.getPostsByHashtag = async (req, res) => {
    try {
        const raw = req.params.hashtag || '';
        const hashtag = raw.toString().toLowerCase();

        if (!hashtag) {
            return res.status(400).json({ message: 'Hashtag is required' });
        }

        // Allow sort and optional date filtering via query params
        const sortQuery = (req.query && req.query.sort) || 'desc';
        const sortValue = sortQuery === 'asc' ? 1 : -1;

        const filter = { hashtags: hashtag };
        if (req.query && req.query.date) {
            const parsed = new Date(req.query.date);
            if (!isNaN(parsed.getTime())) {
                filter.createdAt = { $gte: parsed };
            } else {
                return res.status(400).json({ success: false, message: 'Invalid date filter' });
            }
        }

        const posts = await Post.find(filter)
            .sort({ createdAt: sortValue })
            .populate('owner', 'username profilePicture firstName lastName')
            .populate('likes', 'username profilePicture')
            .limit(100);

        return res.status(200).json({ success: true, posts });
    } catch (error) {
        return res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get posts where a specific user is tagged
// Route: GET /posts/user/:id/tagged
exports.getUserTaggedPosts = async (req, res) => {
    try {
        const { id: userId } = req.params;

        // Validate userId format
        const mongoose = require('mongoose');
        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({ message: 'Invalid user ID' });
        }

        // Check if user exists
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Find all posts where this user is in taggedUsers array
        const posts = await Post.find({ taggedUsers: userId })
            .sort({ createdAt: -1 })
            .populate('owner', 'username profilePicture firstName lastName')
            .populate('taggedUsers', 'username profilePicture firstName lastName')
            .populate('likes', 'username profilePicture')
            .populate({
                path: 'originalPost',
                populate: {
                    path: 'owner',
                    select: 'username profilePicture firstName lastName'
                }
            })
            .limit(100);

        return res.status(200).json({ 
            success: true, 
            posts,
            count: posts.length
        });
    } catch (error) {
        return res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get likes for a post
// GET /posts/:id/likes
exports.getLikes = async (req, res) => {
    try {
        const { id } = req.params;

        // Find post and populate likes with user details
        const post = await Post.findById(id)
            .populate('likes', 'username profilePicture firstName lastName');

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        return res.status(200).json(post.likes);
    } catch (error) {
        console.error('Error fetching likes:', error);
        return res.status(500).json({ message: 'Server error', error: error.message });
    }
};
