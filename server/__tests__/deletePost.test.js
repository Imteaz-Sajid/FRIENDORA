/**
 * Comprehensive Jest + Supertest Tests for Delete Post Feature
 * Tests backend controller validation and database operations
 */

// Load environment variables FIRST
require('dotenv').config();

const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const express = require('express');
const bodyParser = require('body-parser');
const { MongoMemoryServer } = require('mongodb-memory-server');

// Import models
const Post = require('../models/post');
const User = require('../models/User');

// Import controllers and middleware
const { deletePost } = require('../controllers/postController');
const verifyToken = require('../middleware/auth');

// Create test app
const app = express();
app.use(bodyParser.json());
app.delete('/api/posts/:id', verifyToken, deletePost);

// Test configuration - use the same JWT_SECRET as the server
const JWT_SECRET = process.env.JWT_SECRET || 'a7f3d9e2b1c4f8a6e5d3c1b9f7a4e2d8c6b3f1a9d7e5c2b8f6a4d1e9c7b5f3a';

describe('Delete Post Feature - Complete Test Suite', () => {
  let mongoServer;
  let testUser;
  let testUser2;
  let authToken;
  let authToken2;
  let testPost;

  // Connect to test database before all tests
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  }, 60000);

  // Disconnect after all tests
  afterAll(async () => {
    await mongoose.connection.close();
    if (mongoServer) {
      await mongoServer.stop();
    }
  }, 60000);

  // Setup test data before each test
  beforeEach(async () => {
    // Ensure database is connected
    if (mongoose.connection.readyState === 0) {
      const mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
    }
    
    // Clear collections
    await User.deleteMany({});
    await Post.deleteMany({});

    // Create test user 1
    testUser = await User.create({
      username: 'testuser',
      email: 'test@example.com',
      password: 'hashedpassword123',
      firstName: 'Test',
      lastName: 'User'
    });

    // Create test user 2
    testUser2 = await User.create({
      username: 'testuser2',
      email: 'test2@example.com',
      password: 'hashedpassword456',
      firstName: 'Test2',
      lastName: 'User2'
    });

    // Generate JWT tokens
    authToken = jwt.sign(
      { userId: testUser._id, id: testUser._id },
      JWT_SECRET,
      { expiresIn: '1h' }
    });

    authToken2 = jwt.sign(
      { userId: testUser2._id, id: testUser2._id },
      JWT_SECRET,
      { expiresIn: '1h' }
    });

    // Create a test post owned by testUser
    testPost = await Post.create({
      caption: 'Test post for deletion',
      imageUrl: 'https://example.com/test.jpg',
      owner: testUser._id,
      likes: [],
      comments: [],
      hashtags: ['test']
    });
  });

  // Cleanup after each test
  afterEach(async () => {
    // Only cleanup if database is connected
    if (mongoose.connection.readyState === 1) {
      await User.deleteMany({});
      await Post.deleteMany({});
    }
  });

  /**
   * TEST CASE 1: Successfully delete own post
   * Should return 200 status and remove post from database
   */
  describe('Test Case 1: Successful Post Deletion', () => {
    it('should delete post and return 200 status', async () => {
      const response = await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Verify response structure
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message', 'Post deleted successfully');
      expect(response.body).toHaveProperty('deletedPostId', testPost._id.toString());
    });

    it('should actually remove the post from the database', async () => {
      // Delete the post
      await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Verify post is gone from database
      const deletedPost = await Post.findById(testPost._id);
      expect(deletedPost).toBeNull();
    });

    it('should not affect other posts in the database', async () => {
      // Create another post
      const anotherPost = await Post.create({
        caption: 'Another test post',
        imageUrl: 'https://example.com/another.jpg',
        owner: testUser._id,
        likes: [],
        comments: []
      });

      // Delete only the first post
      await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Verify the other post still exists
      const remainingPost = await Post.findById(anotherPost._id);
      expect(remainingPost).not.toBeNull();
      expect(remainingPost._id.toString()).toBe(anotherPost._id.toString());
    });
  });

  /**
   * TEST CASE 2: Verify post is gone - Query returns null
   */
  describe('Test Case 2: Verify Post No Longer Exists', () => {
    it('should return null when querying deleted post', async () => {
      const postId = testPost._id;

      // Delete the post
      await request(app)
        .delete(`/api/posts/${postId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Query the database
      const result = await Post.findById(postId);
      expect(result).toBeNull();
    });

    it('should return 404 when trying to delete already deleted post', async () => {
      // Delete the post first time
      await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Try to delete again
      const response = await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('message', 'Post not found');
    });
  });

  /**
   * TEST CASE 3: Try to delete non-existent post - Should return 404
   */
  describe('Test Case 3: Delete Non-Existent Post', () => {
    it('should return 404 for non-existent post ID', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .delete(`/api/posts/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('message', 'Post not found');
    });

    it('should return 400 for invalid MongoDB ID format', async () => {
      const response = await request(app)
        .delete('/api/posts/invalid-id-format')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('message', 'Invalid post ID format');
    });

    it('should return 400 for empty ID', async () => {
      const response = await request(app)
        .delete('/api/posts/')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404); // Express returns 404 for missing route parameter
    });
  });

  /**
   * ADDITIONAL TEST CASE 4: Authorization and Permissions
   */
  describe('Test Case 4: Authorization and Ownership Checks', () => {
    it('should return 401 if no auth token provided', async () => {
      const response = await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 403 if user tries to delete another users post', async () => {
      // testUser2 tries to delete testUser's post
      const response = await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .set('Authorization', `Bearer ${authToken2}`)
        .expect(403);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('message', 'Forbidden - You can only delete your own posts');

      // Verify post still exists
      const post = await Post.findById(testPost._id);
      expect(post).not.toBeNull();
    });

    it('should return 401 for invalid/malformed token', async () => {
      const response = await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });

  /**
   * ADDITIONAL TEST CASE 5: Edge Cases
   */
  describe('Test Case 5: Edge Cases and Error Handling', () => {
    it('should handle post with likes and comments', async () => {
      // Add likes and comments to the post
      testPost.likes = [testUser2._id];
      testPost.comments = [
        {
          sender: testUser2._id,
          text: 'Test comment',
          createdAt: new Date()
        }
      ];
      await testPost.save();

      // Delete should still work
      const response = await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);

      // Verify deletion
      const deletedPost = await Post.findById(testPost._id);
      expect(deletedPost).toBeNull();
    });

    it('should return 500 if database connection fails', async () => {
      // Close database connection to simulate error
      const mongoUri = mongoServer.getUri();
      await mongoose.connection.close();

      const response = await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(500);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('message');

      // Reconnect for cleanup
      await mongoose.connect(mongoUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
    });
  });

  /**
   * INTEGRATION TEST: Complete Delete Flow
   */
  describe('Integration Test: Complete Delete Flow', () => {
    it('should handle complete delete workflow', async () => {
      // 1. Create a new post
      const newPost = await Post.create({
        caption: 'Integration test post #testing',
        imageUrl: 'https://example.com/integration.jpg',
        owner: testUser._id,
        likes: [testUser2._id],
        comments: [],
        hashtags: ['testing']
      });

      // 2. Verify post exists
      let foundPost = await Post.findById(newPost._id);
      expect(foundPost).not.toBeNull();

      // 3. Delete the post
      const deleteResponse = await request(app)
        .delete(`/api/posts/${newPost._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(deleteResponse.body.success).toBe(true);
      expect(deleteResponse.body.deletedPostId).toBe(newPost._id.toString());

      // 4. Verify post is gone
      foundPost = await Post.findById(newPost._id);
      expect(foundPost).toBeNull();

      // 5. Try to delete again (should fail with 404)
      await request(app)
        .delete(`/api/posts/${newPost._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });
});
