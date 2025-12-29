const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const noteController = require('../controllers/noteController');

// Upsert note for current user
router.post('/', auth, noteController.upsertNote);

// Get notes from people the current user follows
router.get('/friends', auth, noteController.getFriendsNotes);

// Get current user's own note
router.get('/me', auth, noteController.getMyNote);

// Get a user's note by user id (public)
router.get('/user/:id', noteController.getNoteByUser);

// Delete current user's note
router.delete('/', auth, noteController.deleteMyNote);

module.exports = router;
