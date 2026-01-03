const express = require('express');
const router = express.Router();

const { 
  createPost, 
  deletePost, 
  toggleLike, 
  getFeed, 
  getPostsByHashtag,
  addComment,
  getLikes
} = require('../controllers/postController');
const verifyToken = require('../middleware/auth');

// Get feed (posts from followed users)
router.get('/feed', verifyToken, getFeed);

// Create a new post
router.post('/posts', verifyToken, createPost);

// Get posts by hashtag (public)
router.get('/posts/hashtag/:hashtag', getPostsByHashtag);

// Add comment to post
router.post('/posts/:id/comments', verifyToken, addComment);

// Get likes for a post
router.get('/posts/:id/likes', getLikes);

// Delete a post by ID
router.delete('/posts/:id', verifyToken, deletePost);

// Toggle like on a post (Like/Unlike)
router.put('/posts/:id/like', verifyToken, toggleLike);

module.exports = router;