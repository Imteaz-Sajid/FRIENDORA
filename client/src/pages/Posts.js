// ...existing code...
import React, { useState, useEffect } from 'react';
import API from '../api';
import PostCard from '../components/PostCard';
import MentionInput from '../components/MentionInput';
import '../styles/Posts.css';

function Posts() {
  const [posts, setPosts] = useState([]);
  const [uploadMethod, setUploadMethod] = useState('file'); // 'file' or 'url'
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [caption, setCaption] = useState('');
  const [taggedUsers, setTaggedUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch user's own posts (placeholder - implement as needed)
  const fetchPosts = async () => {
    try {
      setError('');
      // implement fetching if required, e.g. const res = await API.get('/posts/me');
      // setPosts(res.data.posts || []);
    } catch (err) {
      setError('Failed to fetch posts');
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Image size must be less than 10MB');
      return;
    }

    setImageFile(file);
    setError('');

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleUrlChange = (e) => {
    const url = e.target.value;
    setImageUrl(url);
    setImagePreview(url);
  };

  const uploadImageToCloudinary = async () => {
    const formData = new FormData();
    formData.append('image', imageFile);

    setUploading(true);
    try {
      const response = await API.post('/upload/story-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        return response.data.imageUrl;
      } else {
        throw new Error(response.data.message || 'Upload failed');
      }
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  // Create post
  const handleCreatePost = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    let finalImageUrl = '';

    if (uploadMethod === 'file') {
      if (!imageFile) {
        setError('Please select an image file');
        setLoading(false);
        return;
      }

      try {
        finalImageUrl = await uploadImageToCloudinary();
      } catch (err) {
        setError(err.message);
        setLoading(false);
        return;
      }
    } else {
      if (!imageUrl.trim()) {
        setError('Please enter an image URL');
        setLoading(false);
        return;
      }
      finalImageUrl = imageUrl.trim();
    }

    try {
      const response = await API.post('/posts', { caption, imageUrl: finalImageUrl, taggedUsers });
      setSuccess('Post created successfully! 🎉');
      if (response.data.post) {
        setPosts([response.data.post, ...posts]);
      }
      setCaption('');
      setImageUrl('');
      setImageFile(null);
      setImagePreview('');
      setTaggedUsers([]);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  // Delete post with Optimistic UI Update
  const handleDeletePost = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    const previousPosts = [...posts];
    setPosts(posts.filter(post => post._id !== postId));
    
    try {
      const response = await API.delete(`/posts/${postId}`);
      if (response.data.success) {
        setSuccess('Post deleted successfully! ✅');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      console.error('Error deleting post:', err);
      setPosts(previousPosts);
      setError(err.response?.data?.message || 'Failed to delete post. Please try again.');
      setTimeout(() => setError(''), 5000);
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
              💡 Type <strong>@</strong> to tag people, <strong>#</strong> to add hashtags
            </p>
          </div>

          {/* Upload Method Toggle */}
          <div className="upload-method-toggle">
            <button
              type="button"
              className={`toggle-btn ${uploadMethod === 'file' ? 'active' : ''}`}
              onClick={() => setUploadMethod('file')}
            >
              📁 Upload from Device
            </button>
            <button
              type="button"
              className={`toggle-btn ${uploadMethod === 'url' ? 'active' : ''}`}
              onClick={() => setUploadMethod('url')}
            >
              🔗 Use Image URL
            </button>
          </div>

          {/* File Upload */}
          {uploadMethod === 'file' && (
            <div className="form-group">
              <label>Select Image *</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="file-input"
              />
              <small className="form-hint">
                Max size: 10MB. Auto-compressed for optimal performance.
              </small>
            </div>
          )}

          {/* URL Input */}
          {uploadMethod === 'url' && (
            <div className="form-group">
              <label>Image URL</label>
              <input
                type="url"
                value={imageUrl}
                onChange={handleUrlChange}
                placeholder="https://example.com/image.jpg"
              />
            </div>
          )}

          {imagePreview && (
            <div className="image-preview">
              <img src={imagePreview} alt="Preview" onError={(e) => e.target.style.display = 'none'} />
            </div>
          )}

          <button type="submit" disabled={loading || uploading} className="btn-primary">
            {uploading ? 'Uploading...' : loading ? 'Creating...' : '✨ Create Post'}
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
          <li>Type <strong>@username</strong> in your caption to tag people</li>
          <li>Tagged people will see your post in their "Tagged" tab</li>
          <li>Only you can delete your own posts (FR-3 owner check)</li>
        </ul>
      </div>
    </div>
  );
}

export default Posts;
// ...existing code...