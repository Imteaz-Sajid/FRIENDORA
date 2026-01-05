const Post = require('../models/post');
const User = require('../models/User');
const Notification = require('../models/notification');
const { emitToUser } = require('../utils/socket');

/**
 * Add a comment to a post
 * POST /api/posts/:id/comments
 * Body: { text: string }
 */
exports.addComment = async (req, res) => {
    try {
        const { id } = req.params;
        const { text } = req.body;
        const userId = (req.user && (req.user.userId || req.user.id || req.user._id)) || null;

        // Validate authentication
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        // Validate comment text
        if (!text || !text.trim()) {
            return res.status(400).json({ message: 'Comment text is required' });
        }

        // Find the post
        const post = await Post.findById(id);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Create comment object
        const comment = {
            sender: userId,
            text: text.trim(),
            createdAt: new Date()
        };

        // Add comment to post
        post.comments.push(comment);
        await post.save();

        // Get the newly added comment (with its generated _id)
        const newComment = post.comments[post.comments.length - 1];

        // Populate sender details for response
        await post.populate('comments.sender', 'username profilePicture firstName lastName');
        const populatedComment = post.comments.id(newComment._id);

        // Create notification for post owner (if commenter is not the owner)
        try {
            const recipientId = post.owner;
            if (recipientId && recipientId.toString() !== String(userId)) {
                const notif = await Notification.create({
                    recipient: recipientId,
                    sender: userId,
                    type: 'comment',
                    post: post._id
                });

                // Emit real-time notification
                emitToUser(String(recipientId), 'newNotification', {
                    id: notif._id,
                    sender: userId,
                    type: 'comment',
                    post: post._id,
                    createdAt: notif.createdAt
                });
            }
        } catch (error) {
            console.error('Error creating comment notification:', error.message);
            // Don't fail the request if notification fails
        }

        return res.status(201).json({
            success: true,
            comment: populatedComment,
            message: 'Comment added successfully'
        });
    } catch (error) {
        console.error('Error adding comment:', error);
        return res.status(500).json({
            message: 'Server error',
            error: error.message
        });
    }
};

/**
 * Get all comments for a post
 * GET /api/posts/:id/comments
 */
exports.getComments = async (req, res) => {
    try {
        const { id } = req.params;

        const post = await Post.findById(id)
            .populate('comments.sender', 'username profilePicture firstName lastName');

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        return res.status(200).json({
            success: true,
            comments: post.comments || [],
            count: post.comments.length
        });
    } catch (error) {
        console.error('Error fetching comments:', error);
        return res.status(500).json({
            message: 'Server error',
            error: error.message
        });
    }
};

/**
 * Delete a comment from a post
 * DELETE /api/posts/:postId/comments/:commentId
 */
exports.deleteComment = async (req, res) => {
    try {
        const { postId, commentId } = req.params;
        const userId = (req.user && (req.user.userId || req.user.id || req.user._id)) || null;

        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Find the comment
        const comment = post.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        // Check if user is the comment author or post owner
        const isCommentAuthor = comment.sender.toString() === userId.toString();
        const isPostOwner = post.owner.toString() === userId.toString();

        if (!isCommentAuthor && !isPostOwner) {
            return res.status(403).json({
                message: 'You can only delete your own comments or comments on your posts'
            });
        }

        // Remove comment using pull
        post.comments.pull(commentId);
        await post.save();

        return res.status(200).json({
            success: true,
            message: 'Comment deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting comment:', error);
        return res.status(500).json({
            message: 'Server error',
            error: error.message
        });
    }
};

/**
 * Update a comment
 * PUT /api/posts/:postId/comments/:commentId
 * Body: { text: string }
 */
exports.updateComment = async (req, res) => {
    try {
        const { postId, commentId } = req.params;
        const { text } = req.body;
        const userId = (req.user && (req.user.userId || req.user.id || req.user._id)) || null;

        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        if (!text || !text.trim()) {
            return res.status(400).json({ message: 'Comment text is required' });
        }

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Find the comment
        const comment = post.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        // Check if user is the comment author
        if (comment.sender.toString() !== userId.toString()) {
            return res.status(403).json({
                message: 'You can only edit your own comments'
            });
        }

        // Update comment text
        comment.text = text.trim();
        await post.save();

        // Populate sender details
        await post.populate('comments.sender', 'username profilePicture firstName lastName');
        const updatedComment = post.comments.id(commentId);

        return res.status(200).json({
            success: true,
            comment: updatedComment,
            message: 'Comment updated successfully'
        });
    } catch (error) {
        console.error('Error updating comment:', error);
        return res.status(500).json({
            message: 'Server error',
            error: error.message
        });
    }
};
