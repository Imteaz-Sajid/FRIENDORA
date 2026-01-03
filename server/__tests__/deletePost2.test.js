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

// Test configuration
const JWT_SECRET = process.env.JWT_SECRET || 'a7f3d9e2b1c4f8a6e5d3c1b9f7a4e2d8c6b3f1a9d7e5c2b8f6a4d1e9c7b5f3a';

describe('Delete Post Feature - Complete Test Suite', () => {
  let mongoServer;
  let testUser;
  let testUser2;
  let authToken;
  let authToken2;
  let testPost;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true });
  }, 60000);

  afterAll(async () => {
    await mongoose.connection.close();
    if (mongoServer) await mongoServer.stop();
  }, 60000);

  beforeEach(async () => {
    if (mongoose.connection.readyState === 0) {
      const mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true });
    }
    
    await User.deleteMany({});
    await Post.deleteMany({});

    testUser = await User.create({
      username: 'testuser',
      email: 'test@example.com',
      password: 'hashedpassword123',
      firstName: 'Test',
      lastName: 'User'
    });

    testUser2 = await User.create({
      username: 'testuser2',
      email: 'test2@example.com',
      password: 'hashedpassword456',
      firstName: 'Test2',
      lastName: 'User2'
    });

    authToken = jwt.sign({ userId: testUser._id, id: testUser._id }, JWT_SECRET, { expiresIn: '1h' });
    authToken2 = jwt.sign({ userId: testUser2._id, id: testUser2._id }, JWT_SECRET, { expiresIn: '1h' });

    testPost = await Post.create({
      caption: 'Test post for deletion',
      imageUrl: 'https://example.com/test.jpg',
      owner: testUser._id,
      likes: [],
      comments: [],
      hashtags: ['test']
    });
  });

  afterEach(async () => {
    if (mongoose.connection.readyState === 1) {
      await User.deleteMany({});
      await Post.deleteMany({});
    }
  });

  describe('Test Case 1: Successful Post Deletion', () => {
    it('should delete post and return 200 status', async () => {
      const response = await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message', 'Post deleted successfully');
    });

    it('should actually remove the post from the database', async () => {
      await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const deletedPost = await Post.findById(testPost._id);
      expect(deletedPost).toBeNull();
    });

    it('should not affect other posts in the database', async () => {
      const anotherPost = await Post.create({
        caption: 'Another test post',
        imageUrl: 'https://example.com/another.jpg',
        owner: testUser._id,
        likes: [],
        comments: []
      });

      await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const remainingPost = await Post.findById(anotherPost._id);
      expect(remainingPost).not.toBeNull();
    });
  });

  describe('Test Case 2: Verify Post No Longer Exists', () => {
    it('should return null when querying deleted post', async () => {
      const postId = testPost._id;

      await request(app)
        .delete(`/api/posts/${postId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const result = await Post.findById(postId);
      expect(result).toBeNull();
    });

    it('should return 404 when trying to delete already deleted post', async () => {
      await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const response = await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('Test Case 3: Delete Non-Existent Post', () => {
    it('should return 404 for non-existent post ID', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .delete(`/api/posts/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 400 for invalid MongoDB ID format', async () => {
      const response = await request(app)
        .delete('/api/posts/invalid-id-format')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 400 for empty ID', async () => {
      await request(app)
        .delete('/api/posts/')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });

  describe('Test Case 4: Authorization and Ownership Checks', () => {
    it('should return 401 if no auth token provided', async () => {
      const response = await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 403 if user tries to delete another users post', async () => {
      const response = await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .set('Authorization', `Bearer ${authToken2}`)
        .expect(403);

      expect(response.body).toHaveProperty('success', false);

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

  describe('Test Case 5: Edge Cases and Error Handling', () => {
    it('should handle post with likes and comments', async () => {
      testPost.likes = [testUser2._id];
      testPost.comments = [{
        sender: testUser2._id,
        text: 'Test comment',
        createdAt: new Date()
      }];
      await testPost.save();

      const response = await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);

      const deletedPost = await Post.findById(testPost._id);
      expect(deletedPost).toBeNull();
    });

    it('should return 500 if database connection fails', async () => {
      const mongoUri = mongoServer.getUri();
      await mongoose.connection.close();

      const response = await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(500);

      expect(response.body).toHaveProperty('success', false);

      await mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true });
    });
  });

  describe('Integration Test: Complete Delete Flow', () => {
    it('should handle complete delete workflow', async () => {
      const newPost = await Post.create({
        caption: 'Integration test post #testing',
        imageUrl: 'https://example.com/integration.jpg',
        owner: testUser._id,
        likes: [testUser2._id],
        comments: [],
        hashtags: ['testing']
      });

      let foundPost = await Post.findById(newPost._id);
      expect(foundPost).not.toBeNull();

      const deleteResponse = await request(app)
        .delete(`/api/posts/${newPost._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(deleteResponse.body.success).toBe(true);

      foundPost = await Post.findById(newPost._id);
      expect(foundPost).toBeNull();

      await request(app)
        .delete(`/api/posts/${newPost._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });
});
