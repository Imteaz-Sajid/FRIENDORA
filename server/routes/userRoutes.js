// ...existing code...
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const savePostController = require('../controllers/save_post');
const blockUserController = require('../controllers/block_user');
const auth = require('../middleware/auth');
const { upload } = require('../config/cloudinary');
const notificationController = require('../controllers/notificationController');

// Get followers list (public) - specific route before generic
router.get('/followers/:id', userController.getUserFollowers);

// Get following list (public) - specific route before generic
router.get('/following/:id', userController.getUserFollowing);

// Search users by query: /users/search?query=...
router.get('/search', userController.searchUsers);

// Notifications
router.get('/notifications', auth, notificationController.getNotifications);
router.get('/notifications/count', auth, notificationController.getUnreadCount);
router.put('/notifications/:id/read', auth, notificationController.markAsRead);

// Update user profile (protected)
router.put('/profile', auth, upload.single('profilePic'), userController.updateProfile);

// Follow a user (protected)
router.put('/:id/follow', auth, userController.followUser);

// Unfollow a user (protected)
router.put('/:id/unfollow', auth, userController.unfollowUser);

// Save/Unsave post (protected) - toggle bookmark
router.put('/save/:id', auth, savePostController.savePost);

// Get all saved posts (protected)
router.get('/saved', auth, savePostController.getSavedPosts);

// Check if post is saved (protected)
router.get('/saved/:id/check', auth, savePostController.checkPostSaved);

// Block a user (protected)
router.put('/block/:id', auth, blockUserController.blockUser);

// Unblock a user (protected)
router.put('/unblock/:id', auth, blockUserController.unblockUser);

// Get blocked users list (protected)
router.get('/blocked', auth, blockUserController.getBlockedUsers);

// Check if user is blocked (protected)
router.get('/blocked/:id/check', auth, blockUserController.checkBlocked);

// Get user profile by username (must come last - catches all other :param routes)
router.get('/:username', userController.getUserProfile);

module.exports = router;
// ...existing code...
