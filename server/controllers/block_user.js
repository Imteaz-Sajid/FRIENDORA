/**
 * Block User Feature - Instagram Clone
 * 
 * This module implements the block user functionality
 * Users can block other users to prevent interactions
 */

const User = require('../models/User');

/**
 * Block a user
 * Adds target user to blockedUsers array and auto-unfollows if following each other
 * @route PUT /api/users/block/:id
 * @access Private (requires authentication)
 * @param {string} id - User ID to block
 * @returns {object} JSON response with success status
 */
const blockUser = async (req, res) => {
  try {
    const { id: targetUserId } = req.params;
    const currentUserId = req.user && (req.user.userId || req.user.id || req.user._id);

    if (!currentUserId) {
      return res.status(401).json({ 
        success: false, 
        message: 'Unauthorized' 
      });
    }

    // Validate target user ID
    if (!targetUserId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid user ID format' 
      });
    }

    // Cannot block yourself
    if (currentUserId.toString() === targetUserId.toString()) {
      return res.status(400).json({ 
        success: false, 
        message: 'You cannot block yourself' 
      });
    }

    // Check if target user exists
    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    // Get current user
    const currentUser = await User.findById(currentUserId);
    if (!currentUser) {
      return res.status(404).json({ 
        success: false, 
        message: 'Current user not found' 
      });
    }

    // Check if already blocked
    if (currentUser.blockedUsers && currentUser.blockedUsers.includes(targetUserId)) {
      return res.status(400).json({ 
        success: false, 
        message: 'User is already blocked' 
      });
    }

    // Add target user to current user's blockedUsers array using $addToSet to avoid duplicates
    await User.findByIdAndUpdate(
      currentUserId,
      { $addToSet: { blockedUsers: targetUserId } },
      { new: true }
    );

    // Auto-unfollow: Remove each other from followers/following arrays if they follow each other
    
    // Remove target user from current user's following
    await User.findByIdAndUpdate(
      currentUserId,
      { $pull: { following: targetUserId } }
    );

    // Remove current user from target user's followers
    await User.findByIdAndUpdate(
      targetUserId,
      { $pull: { followers: currentUserId } }
    );

    // Remove current user from target user's following
    await User.findByIdAndUpdate(
      targetUserId,
      { $pull: { following: currentUserId } }
    );

    // Remove target user from current user's followers
    await User.findByIdAndUpdate(
      currentUserId,
      { $pull: { followers: targetUserId } }
    );

    return res.status(200).json({
      success: true,
      message: 'User blocked successfully'
    });

  } catch (error) {
    console.error('Error blocking user:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error while blocking user',
      error: error.message 
    });
  }
};

/**
 * Unblock a user
 * Removes target user from blockedUsers array
 * @route PUT /api/users/unblock/:id
 * @access Private (requires authentication)
 * @param {string} id - User ID to unblock
 * @returns {object} JSON response with success status
 */
const unblockUser = async (req, res) => {
  try {
    const { id: targetUserId } = req.params;
    const currentUserId = req.user && (req.user.userId || req.user.id || req.user._id);

    if (!currentUserId) {
      return res.status(401).json({ 
        success: false, 
        message: 'Unauthorized' 
      });
    }

    // Validate target user ID
    if (!targetUserId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid user ID format' 
      });
    }

    // Remove target user from current user's blockedUsers array
    const result = await User.findByIdAndUpdate(
      currentUserId,
      { $pull: { blockedUsers: targetUserId } },
      { new: true }
    );

    if (!result) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    return res.status(200).json({
      success: true,
      message: 'User unblocked successfully'
    });

  } catch (error) {
    console.error('Error unblocking user:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error while unblocking user',
      error: error.message 
    });
  }
};

/**
 * Get list of blocked users
 * @route GET /api/users/blocked
 * @access Private (requires authentication)
 * @returns {object} JSON response with array of blocked users
 */
const getBlockedUsers = async (req, res) => {
  try {
    const currentUserId = req.user && (req.user.userId || req.user.id || req.user._id);

    if (!currentUserId) {
      return res.status(401).json({ 
        success: false, 
        message: 'Unauthorized' 
      });
    }

    const user = await User.findById(currentUserId)
      .populate('blockedUsers', 'username profilePicture firstName lastName');

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    return res.status(200).json({
      success: true,
      blockedUsers: user.blockedUsers || [],
      count: user.blockedUsers ? user.blockedUsers.length : 0
    });

  } catch (error) {
    console.error('Error fetching blocked users:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching blocked users',
      error: error.message 
    });
  }
};

/**
 * Check if a specific user is blocked
 * @route GET /api/users/blocked/:id/check
 * @access Private (requires authentication)
 * @param {string} id - User ID to check
 * @returns {object} JSON response with isBlocked boolean
 */
const checkBlocked = async (req, res) => {
  try {
    const { id: targetUserId } = req.params;
    const currentUserId = req.user && (req.user.userId || req.user.id || req.user._id);

    if (!currentUserId) {
      return res.status(401).json({ 
        success: false, 
        message: 'Unauthorized' 
      });
    }

    const user = await User.findById(currentUserId);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    const isBlocked = user.blockedUsers && user.blockedUsers.some(
      id => id.toString() === targetUserId.toString()
    );

    return res.status(200).json({
      success: true,
      isBlocked
    });

  } catch (error) {
    console.error('Error checking blocked status:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error while checking blocked status',
      error: error.message 
    });
  }
};

module.exports = {
  blockUser,
  unblockUser,
  getBlockedUsers,
  checkBlocked
};
