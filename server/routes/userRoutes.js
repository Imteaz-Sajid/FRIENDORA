const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

// Get followers list (public) - specific route before generic
router.get('/followers/:id', userController.getUserFollowers);

// Get following list (public) - specific route before generic
router.get('/following/:id', userController.getUserFollowing);

// Update user profile (protected)
router.put('/profile', auth, upload.single('profilePic'), userController.updateProfile);

// Follow a user (protected)
router.put('/:id/follow', auth, userController.followUser);

// Unfollow a user (protected)
router.put('/:id/unfollow', auth, userController.unfollowUser);

// Get user profile by username (must come last - catches all other :param routes)
router.get('/:username', userController.getUserProfile);

module.exports = router;

