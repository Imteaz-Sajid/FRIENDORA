/**
 * Save Post Feature - Instagram Clone
 * 
 * This module implements the bookmark/save post functionality
 * Users can toggle saving posts to their private collection
 */

const User = require('../models/User');
const Post = require('../models/post');

/**
 * Toggle save/unsave post
 * @route PUT /api/users/save/:id
 * @access Private (requires authentication)
 * @param {string} id - Post ID to save/unsave
 * @returns {object} JSON response with success status and updated savedPosts array
 */
const savePost = async (req, res) => {
  try {
    const postId = req.params.id; // Get post ID from URL params
    const userId = req.user.userId; // Get authenticated user ID from middleware

    // Validate post ID format
    if (!postId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid post ID format' 
      });
    }

    // Check if post exists
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ 
        success: false, 
        message: 'Post not found' 
      });
    }

    // Find the user and check if post is already saved
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    // Initialize savedPosts array if it doesn't exist
    if (!user.savedPosts) {
      user.savedPosts = [];
    }

    // Check if post is already in savedPosts array
    const postIndex = user.savedPosts.indexOf(postId);
    let isSaved = false;
    let message = '';

    if (postIndex > -1) {
      // Post is already saved, so remove it (unsave)
      user.savedPosts.splice(postIndex, 1);
      isSaved = false;
      message = 'Post removed from saved collection';
    } else {
      // Post is not saved, so add it (save)
      user.savedPosts.push(postId);
      isSaved = true;
      message = 'Post saved to collection';
    }

    // Save the updated user document
    await user.save();

    // Return success response
    return res.status(200).json({
      success: true,
      message,
      isSaved,
      savedPostsCount: user.savedPosts.length,
      savedPosts: user.savedPosts
    });

  } catch (error) {
    console.error('Error in savePost controller:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error while saving post',
      error: error.message 
    });
  }
};

/**
 * Get all saved posts for the authenticated user
 * @route GET /api/users/saved
 * @access Private (requires authentication)
 * @returns {object} JSON response with saved posts array
 */
const getSavedPosts = async (req, res) => {
  try {
    const userId = req.user.userId;

    // Find user and populate saved posts with full post details
    const user = await User.findById(userId)
      .populate({
        path: 'savedPosts',
        populate: {
          path: 'owner',
          select: 'username profilePicture firstName lastName'
        }
      });

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    // Return saved posts (most recent first)
    const savedPosts = user.savedPosts || [];
    
    return res.status(200).json({
      success: true,
      count: savedPosts.length,
      savedPosts: savedPosts.reverse()
    });

  } catch (error) {
    console.error('Error in getSavedPosts controller:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching saved posts',
      error: error.message 
    });
  }
};

/**
 * Check if a specific post is saved by the authenticated user
 * @route GET /api/users/saved/:id/check
 * @access Private (requires authentication)
 * @param {string} id - Post ID to check
 * @returns {object} JSON response with isSaved boolean
 */
const checkPostSaved = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user.userId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    const isSaved = user.savedPosts && user.savedPosts.includes(postId);

    return res.status(200).json({
      success: true,
      isSaved
    });

  } catch (error) {
    console.error('Error in checkPostSaved controller:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error while checking saved status',
      error: error.message 
    });
  }
};

module.exports = {
  savePost,
  getSavedPosts,
  checkPostSaved
};
