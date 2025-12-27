const express = require('express');
const router = express.Router();

const { createPost, deletePost, toggleLike, getFeed } = require('../controllers/postController');
const verifyToken = require('../middleware/auth');

// Get feed (posts from followed users)
router.get('/feed', verifyToken, getFeed);

// Create a new post
router.post('/posts', verifyToken, createPost);

// Delete a post by ID
router.delete('/posts/:id', verifyToken, deletePost);

// Toggle like on a post (Like/Unlike)
router.put('/posts/:id/like', verifyToken, toggleLike);

module.exports = router;

