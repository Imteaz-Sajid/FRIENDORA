const express = require('express');
const router = express.Router();
// (No socket.io-client import needed in backend)

const { 
  createPost, 
  deletePost,
  updatePost,
  toggleLike, 
  getFeed, 
  getPostsByHashtag,
  getUserTaggedPosts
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

// (No socket.io-client usage in backend)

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

module.exports = router;

const postOwnerId = post.owner._id ? post.owner._id.toString() : post.owner.toString();
if (postOwnerId !== userId.toString()) {
  return res.status(403).json({ message: 'Forbidden' });
}

const isOwnPost = currentUser && post.owner && (
  (post.owner._id || post.owner) === (currentUser._id || currentUser.id)
);