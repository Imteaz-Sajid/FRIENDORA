/**
 * Repost Feature - Instagram Clone
 * 
 * This module implements the repost functionality
 * Users can repost posts to their profile (similar to Instagram's repost feature)
 */

const Post = require('../models/post');
const Notification = require('../models/notification');
const { emitToUser } = require('../utils/socket');

/**
 * Repost a post (Instagram-style repost)
 * Creates a new post with isRepost=true and originalPost reference
 * Increments the original post's repostCount
 * @route POST /api/posts/:id/repost
 * @access Private (requires authentication)
 * @param {string} id - Post ID to repost
 * @returns {object} JSON response with success status and repost data
 */
const repostPost = async (req, res) => {
  try {
    const { id: postId } = req.params;
    const userId = (req.user && (req.user.userId || req.user.id || req.user._id)) || null;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // Find the original post
    const originalPost = await Post.findById(postId);
    if (!originalPost) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user is trying to repost their own post
    if (originalPost.owner.toString() === userId.toString()) {
      return res.status(400).json({ message: 'You cannot repost your own post' });
    }

    // Check if user has already reposted this post
    const existingRepost = await Post.findOne({
      owner: userId,
      isRepost: true,
      originalPost: postId
    });

    if (existingRepost) {
      return res.status(400).json({ message: 'You have already reposted this post' });
    }

    // Determine the actual original post (in case user is reposting a repost)
    const actualOriginalId = originalPost.isRepost ? originalPost.originalPost : postId;

    // Create the repost
    const repost = await Post.create({
      caption: originalPost.caption,
      imageUrl: originalPost.imageUrl,
      owner: userId,
      isRepost: true,
      originalPost: actualOriginalId,
      hashtags: originalPost.hashtags || []
    });

    // Increment the original post's repostCount
    await Post.findByIdAndUpdate(
      actualOriginalId,
      { $inc: { repostCount: 1 } },
      { new: true }
    );

    // Create notification for original post owner
    try {
      const originalPostOwner = originalPost.isRepost
        ? (await Post.findById(actualOriginalId)).owner
        : originalPost.owner;

      if (originalPostOwner && originalPostOwner.toString() !== userId.toString()) {
        const notif = await Notification.create({
          recipient: originalPostOwner,
          sender: userId,
          type: 'repost',
          post: actualOriginalId
        });
        // Emit socket event
        emitToUser(String(originalPostOwner), 'newNotification', {
          id: notif._id,
          sender: userId,
          type: 'repost',
          post: actualOriginalId,
          createdAt: notif.createdAt
        });
      }
    } catch (e) {
      console.error('Error creating/emit repost notification:', e && e.message ? e.message : e);
    }

    // Populate and return the repost
    const populatedRepost = await Post.findById(repost._id)
      .populate('owner', 'username profilePicture firstName lastName')
      .populate({
        path: 'originalPost',
        populate: {
          path: 'owner',
          select: 'username profilePicture firstName lastName'
        }
      });

    return res.status(201).json({
      success: true,
      message: 'Post reposted successfully',
      repost: populatedRepost
    });
  } catch (error) {
    console.error('Error reposting post:', error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * Check if a post has been reposted by the current user
 * @route GET /api/posts/:id/repost/check
 * @access Private (requires authentication)
 * @param {string} id - Post ID to check
 * @returns {object} JSON response with isReposted boolean
 */
const checkReposted = async (req, res) => {
  try {
    const { id: postId } = req.params;
    const userId = (req.user && (req.user.userId || req.user.id || req.user._id)) || null;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const existingRepost = await Post.findOne({
      owner: userId,
      isRepost: true,
      originalPost: postId
    });

    return res.status(200).json({
      success: true,
      isReposted: !!existingRepost
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * Delete a repost (unrepost)
 * Removes the repost and decrements the original post's repostCount
 * @route DELETE /api/posts/:id/repost
 * @access Private (requires authentication)
 * @param {string} id - Original post ID
 * @returns {object} JSON response with success status
 */
const deleteRepost = async (req, res) => {
  try {
    const { id: postId } = req.params;
    const userId = (req.user && (req.user.userId || req.user.id || req.user._id)) || null;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // Find the repost
    const repost = await Post.findOne({
      owner: userId,
      isRepost: true,
      originalPost: postId
    });

    if (!repost) {
      return res.status(404).json({ message: 'Repost not found' });
    }

    // Decrement the original post's repostCount
    await Post.findByIdAndUpdate(
      repost.originalPost,
      { $inc: { repostCount: -1 } },
      { new: true }
    );

    // Delete the repost
    await repost.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Repost deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting repost:', error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * Get all reposts of a specific post
 * @route GET /api/posts/:id/reposts
 * @access Public
 * @param {string} id - Post ID
 * @returns {object} JSON response with array of users who reposted
 */
const getReposts = async (req, res) => {
  try {
    const { id: postId } = req.params;

    // Find all reposts of this post
    const reposts = await Post.find({
      isRepost: true,
      originalPost: postId
    })
      .populate('owner', 'username profilePicture firstName lastName')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reposts.length,
      reposts: reposts.map(r => ({
        id: r._id,
        owner: r.owner,
        createdAt: r.createdAt
      }))
    });
  } catch (error) {
    console.error('Error fetching reposts:', error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  repostPost,
  checkReposted,
  deleteRepost,
  getReposts
};
