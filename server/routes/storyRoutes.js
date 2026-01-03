const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  createStory,
  getStories,
  getUserStories,
  viewStory,
  deleteStory,
  getStoryViewers
} = require('../controllers/storyController');

// All routes require authentication
router.use(auth);

// Create story
router.post('/', createStory);

// Get all stories from followed users
router.get('/', getStories);

// Get stories for specific user
router.get('/user/:userId', getUserStories);

// Mark story as viewed
router.put('/:storyId/view', viewStory);

// Delete story
router.delete('/:storyId', deleteStory);

// Get story viewers
router.get('/:storyId/viewers', getStoryViewers);

module.exports = router;
