// ...existing code...
const express = require('express');
const router = express.Router();

const { 
  createPost, 
  deletePost,
  updatePost,
  toggleLike, 
  getFeed, 
  getPostsByHashtag,
  getUserTaggedPosts,
  getLikes
} = require('../controllers/postController');

const {
  addComment,
  getComments,
  deleteComment,
  updateComment
} = require('../controllers/commentController');

const {
  repostPost,
  checkReposted,
  deleteRepost,
  getReposts
} = require('../controllers/repost');

const verifyToken = require('../middleware/auth');

// Get feed (posts from followed users)
router.get('/feed', verifyToken, getFeed);

// Create a new post
router.post('/posts', verifyToken, createPost);

// Get posts by hashtag (public)
router.get('/posts/hashtag/:hashtag', getPostsByHashtag);

// Get posts where a user is tagged
router.get('/posts/user/:id/tagged', verifyToken, getUserTaggedPosts);

// Comment routes
router.post('/posts/:id/comments', verifyToken, addComment);
router.get('/posts/:id/comments', getComments);
router.put('/posts/:postId/comments/:commentId', verifyToken, updateComment);
router.delete('/posts/:postId/comments/:commentId', verifyToken, deleteComment);

// Update a post (caption, tags)
router.put('/posts/:id', verifyToken, updatePost);

// Get likes for a post
router.get('/posts/:id/likes', getLikes);

// Delete a post by ID
router.delete('/posts/:id', verifyToken, deletePost);

// Toggle like on a post (Like/Unlike)
router.put('/posts/:id/like', verifyToken, toggleLike);

// Repost a post
router.post('/posts/:id/repost', verifyToken, repostPost);

// Check if post is reposted by current user
router.get('/posts/:id/repost/check', verifyToken, checkReposted);

// Delete a repost (unrepost)
router.delete('/posts/:id/repost', verifyToken, deleteRepost);

// Get reposts for a post (if implemented)
if (typeof getReposts === 'function') {
  router.get('/posts/:id/reposts', getReposts);
}

module.exports = router;
// ...existing code...
