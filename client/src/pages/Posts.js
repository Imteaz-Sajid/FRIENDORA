import React, { useState, useEffect } from 'react';
import API from '../api';
import PostCard from '../components/PostCard';
import MentionInput from '../components/MentionInput';
import '../styles/Posts.css';

function Posts() {
  const [posts, setPosts] = useState([]);
  const [caption, setCaption] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [taggedUsers, setTaggedUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch user's own posts
  const fetchPosts = async () => {
    try {
      setError('');
      // Posts will be shown after creation, or user can view them on their profile
    } catch (err) {
      setError('Failed to fetch posts');
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // Create post
  const handleCreatePost = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await API.post('/posts', { 
        caption, 
        imageUrl,
        taggedUsers 
      });
      setSuccess('Post created successfully! 🎉');
      setPosts([response.data.post, ...posts]);
      setCaption('');
      setImageUrl('');
      setTaggedUsers([]);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  // Delete post
  const handleDeletePost = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    try {
      await API.delete(`/posts/${postId}`);
      setPosts(posts.filter(post => post._id !== postId));
      setSuccess('Post deleted successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete post');
    }
  };

  return (
    <div className="posts-container">
      <div className="posts-header">
        <h1>📸 Create New Post</h1>
        <p>Share your moments with the world</p>
      </div>

      {/* Messages */}
      {error && <div className="message error">{error}</div>}
      {success && <div className="message success">{success}</div>}

      {/* Create Post Form */}
      <div className="create-post-card">
        <h2>New Post</h2>
        <form onSubmit={handleCreatePost}>
          <div className="form-group">
            <label>Caption</label>
            <MentionInput
              value={caption}
              onChange={setCaption}
              onTaggedUsersChange={setTaggedUsers}
              placeholder="What's on your mind? Type @ to tag someone..."
              rows={3}
            />
            <p className="caption-hint">
              💡 Type <strong>@</strong> to tag people you follow, <strong>#</strong> to add hashtags
            </p>
          </div>

          <div className="form-group">
            <label>Image URL</label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
              required
            />
            {imageUrl && (
              <div className="image-preview">
                <img src={imageUrl} alt="Preview" onError={(e) => e.target.style.display = 'none'} />
              </div>
            )}
          </div>

          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Creating...' : '✨ Create Post'}
          </button>
        </form>
      </div>

      {/* Posts List */}
      <div className="posts-list">
        <h2>My Posts ({posts.length})</h2>
        
        {posts.length === 0 ? (
          <div className="empty-state">
            <p>No posts yet. Create your first post above! 👆</p>
          </div>
        ) : (
          <div className="posts-grid">
            {posts.map((post) => (
              <PostCard 
                key={post._id} 
                post={post} 
                onDelete={handleDeletePost}
              />
            ))}
          </div>
        )}
      </div>

      {/* Tips */}
      <div className="tips">
        <h3>💡 Tips:</h3>
        <ul>
          <li>Use <a href="https://picsum.photos/400" target="_blank" rel="noreferrer">Picsum Photos</a> for random images</li>
          <li>Type <strong>@username</strong> in your caption to tag people you follow</li>
          <li>Tagged people will see your post in their "Tagged" tab</li>
          <li>Only you can delete your own posts (FR-3 owner check)</li>
        </ul>
      </div>
    </div>
  );
}

export default Posts;
