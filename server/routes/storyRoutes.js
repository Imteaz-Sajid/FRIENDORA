const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const storyController = require('../controllers/storyController');

// Create a story
router.post('/', auth, storyController.createStory);
// Get all stories
router.get('/', storyController.getStories);
// Get stories for a user
router.get('/user/:userId', storyController.getUserStories);
// Delete a story
router.delete('/:id', auth, storyController.deleteStory);

module.exports = router;
