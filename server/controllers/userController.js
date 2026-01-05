// ...existing code...
const User = require('../models/User');
const Post = require('../models/post');

// Get user profile by username or userId
const getUserProfile = async (req, res) => {
  try {
    const { username } = req.params;

    // Find user by username or userId
    let user;
    if (username && username.match(/^[0-9a-fA-F]{24}$/)) {
      // It's an ObjectId
      user = await User.findById(username).select('-password');
    } else {
      // It's a username
      user = await User.findOne({ username }).select('-password');
    }

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Find all posts by this user
    const posts = await Post.find({ owner: user._id })
      .sort({ createdAt: -1 })
      .populate('owner', 'username profilePicture')
      .populate('likes', 'username');

    // Calculate counts
    const postCount = posts.length;
    const followerCount = user.followers ? user.followers.length : 0;
    const followingCount = user.following ? user.following.length : 0;

    res.json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        bio: user.bio || '',
        profilePicture: user.profilePicture || '',
        followers: user.followers || [],
        following: user.following || [],
        chatBlocked: (user.chatBlocked || []).map(id => id.toString())
      },
      posts,
      counts: {
        posts: postCount,
        followers: followerCount,
        following: followingCount
      }
    });
  } catch (error) {
    console.error('Get profile error:', error.message);
    res.status(500).json({ error: 'Server error: ' + error.message });
  }
};

// Update user profile
const updateProfile = async (req, res) => {
  try {
    const userId = req.user && (req.user.userId || req.user.id);
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { bio, firstName, lastName } = req.body;

    // Validate bio length
    if (bio && bio.length > 150) {
      return res.status(400).json({ error: 'Bio must be 150 characters or less' });
    }

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update fields
    if (bio !== undefined) user.bio = bio;
    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;

    // Update profile picture if file provided
    if (req.file) {
      user.profilePicture = `/uploads/${req.file.filename}`;
    }

    // Save user
    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        bio: user.bio || '',
        profilePicture: user.profilePicture || ''
      }
    });
  } catch (error) {
    console.error('Update profile error:', error.message);
    res.status(500).json({ error: 'Server error: ' + error.message });
  }
};

// Follow a user
const followUser = async (req, res) => {
  try {
    const currentUserId = req.user && (req.user.userId || req.user.id);
    if (!currentUserId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const targetUserId = req.params.id;

    // Prevent self-follow
    if (currentUserId.toString() === targetUserId.toString()) {
      return res.status(400).json({ error: 'You cannot follow yourself' });
    }

    // Find both users
    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(targetUserId);

    if (!currentUser || !targetUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if already following
    if (currentUser.following.includes(targetUserId)) {
      return res.status(400).json({ error: 'Already following this user' });
    }

    // Add targetUserId to currentUser's following
    currentUser.following.push(targetUserId);
    await currentUser.save();

    // Add currentUserId to targetUser's followers
    targetUser.followers.push(currentUserId);
    await targetUser.save();

    // Create a follow notification for the target user (don't notify self but we already guarded)
    try {
      const Notification = require('../models/notification');
      const { emitToUser } = require('../utils/socket');
      const notif = await Notification.create({
        recipient: targetUserId,
        sender: currentUserId,
        type: 'follow'
      });
      emitToUser(String(targetUserId), 'newNotification', {
        id: notif._id,
        sender: currentUserId,
        type: 'follow',
        createdAt: notif.createdAt
      });
    } catch (e) {
      console.error('Error creating/emit follow notification:', e && e.message ? e.message : e);
    }

    res.json({
      success: true,
      message: 'Successfully followed user'
    });
  } catch (error) {
    console.error('Follow user error:', error.message);
    res.status(500).json({ error: 'Server error: ' + error.message });
  }
};

// Unfollow a user
const unfollowUser = async (req, res) => {
  try {
    const currentUserId = req.user && (req.user.userId || req.user.id);
    if (!currentUserId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const targetUserId = req.params.id;

    // Prevent self-unfollow error (same as follow)
    if (currentUserId.toString() === targetUserId.toString()) {
      return res.status(400).json({ error: 'You cannot unfollow yourself' });
    }

    // Find both users
    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(targetUserId);

    if (!currentUser || !targetUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Remove targetUserId from currentUser's following
    currentUser.following = currentUser.following.filter(
      id => id.toString() !== targetUserId.toString()
    );
    await currentUser.save();

    // Remove currentUserId from targetUser's followers
    targetUser.followers = targetUser.followers.filter(
      id => id.toString() !== currentUserId.toString()
    );
    await targetUser.save();

    res.json({
      success: true,
      message: 'Successfully unfollowed user'
    });
  } catch (error) {
    console.error('Unfollow user error:', error.message);
    res.status(500).json({ error: 'Server error: ' + error.message });
  }
};

// Get followers list with populated user details
const getUserFollowers = async (req, res) => {
  try {
    const { id } = req.params;

    // Find user and populate followers
    const user = await User.findById(id).populate(
      'followers',
      '_id username profilePicture firstName lastName'
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      success: true,
      followers: user.followers || []
    });
  } catch (error) {
    console.error('Get followers error:', error.message);
    res.status(500).json({ error: 'Server error: ' + error.message });
  }
};

// Get following list with populated user details
const getUserFollowing = async (req, res) => {
  try {
    const { id } = req.params;

    // Find user and populate following
    const user = await User.findById(id).populate(
      'following',
      '_id username profilePicture firstName lastName'
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      success: true,
      following: user.following || []
    });
  } catch (error) {
    console.error('Get following error:', error.message);
    res.status(500).json({ error: 'Server error: ' + error.message });
  }
};

// Block a user from chatting: currentUser adds targetId to their chatBlocked list
const blockUserChat = async (req, res) => {
  try {
    const currentUserId = req.user && (req.user.userId || req.user.id);
    const targetUserId = req.params.id;
    if (!currentUserId) return res.status(401).json({ error: 'Unauthorized' });
    if (currentUserId.toString() === targetUserId.toString()) return res.status(400).json({ error: 'Cannot block yourself' });

    const currentUser = await User.findById(currentUserId);
    if (!currentUser) return res.status(404).json({ error: 'User not found' });

    // Add if not already present
    if (!currentUser.chatBlocked) currentUser.chatBlocked = [];
    if (!currentUser.chatBlocked.some(id => id.toString() === targetUserId.toString())) {
      currentUser.chatBlocked.push(targetUserId);
      await currentUser.save();
    }

    return res.json({ success: true, message: 'User blocked from chat' });
  } catch (error) {
    console.error('Block user chat error:', error.message);
    return res.status(500).json({ error: 'Server error: ' + error.message });
  }
};

// Unblock a user from chatting
const unblockUserChat = async (req, res) => {
  try {
    const currentUserId = req.user && (req.user.userId || req.user.id);
    const targetUserId = req.params.id;
    if (!currentUserId) return res.status(401).json({ error: 'Unauthorized' });
    if (currentUserId.toString() === targetUserId.toString()) return res.status(400).json({ error: 'Cannot unblock yourself' });

    const currentUser = await User.findById(currentUserId);
    if (!currentUser) return res.status(404).json({ error: 'User not found' });

    currentUser.chatBlocked = (currentUser.chatBlocked || []).filter(
      id => id.toString() !== targetUserId.toString()
    );
    await currentUser.save();

    return res.json({ success: true, message: 'User unblocked from chat' });
  } catch (error) {
    console.error('Unblock user chat error:', error.message);
    return res.status(500).json({ error: 'Server error: ' + error.message });
  }
};

// Return current user's chatBlocked list
const getMyChatBlocks = async (req, res) => {
  try {
    const currentUserId = req.user && (req.user.userId || req.user.id);
    if (!currentUserId) return res.status(401).json({ error: 'Unauthorized' });
    const currentUser = await User.findById(currentUserId).select('chatBlocked');
    if (!currentUser) return res.status(404).json({ error: 'User not found' });
    return res.json({ chatBlocked: currentUser.chatBlocked || [] });
  } catch (error) {
    console.error('Get my chat blocks error:', error.message);
    return res.status(500).json({ error: 'Server error: ' + error.message });
  }
};

// Search users by username, firstName or lastName (case-insensitive). Query param: ?query=...
const searchUsers = async (req, res) => {
  try {
    const q = (req.query.query || '').trim();
    if (!q) {
      return res.status(200).json({ success: true, users: [] });
    }

    const regex = new RegExp(q, 'i');

    const users = await User.find({
      $or: [
        { username: { $regex: regex } },
        { firstName: { $regex: regex } },
        { lastName: { $regex: regex } }
      ]
    })
      .select('_id username firstName lastName profilePicture')
      .limit(10);

    return res.status(200).json({ success: true, users });
  } catch (error) {
    console.error('Search users error:', error.message);
    return res.status(500).json({ error: 'Server error: ' + error.message });
  }
};

module.exports = {
  getUserProfile,
  updateProfile,
  followUser,
  unfollowUser,
  getUserFollowers,
  getUserFollowing,
  searchUsers,
  blockUserChat,
  unblockUserChat,
  getMyChatBlocks
};