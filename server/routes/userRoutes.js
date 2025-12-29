// ...existing code...
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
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

// Get user profile by username (must come last - catches all other :param routes)
router.get('/:username', userController.getUserProfile);

module.exports = router;
```// filepath: e:\Friendora\server\routes\userRoutes.js
// ...existing code...
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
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

// Get user profile by username (must come last - catches all other :param routes)
router.get('/:username', userController.getUserProfile);

module.exports = router;