import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import API from '../api';
import PostCard from '../components/PostCard';
import '../styles/Feed.css';

function Feed() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchFeed();
  }, []);

  const fetchFeed = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await API.get('/feed');
      setPosts(response.data.posts || []);
    } catch (err) {
      // Only show error if it's a real network/server error, not just empty feed
      if (err.response?.status === 401) {
        setError('Please log in again');
      } else if (err.code === 'ERR_NETWORK' || !err.response) {
        setError('Cannot connect to server. Please check if the server is running.');
      } else {
        setError(err.response?.data?.message || 'Failed to load feed');
      }
      console.error('Feed error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLikeUpdate = (postId, newLikeCount, isLiked) => {
    setPosts(prevPosts =>
      prevPosts.map(post =>
        post._id === postId
          ? { ...post, likes: Array(newLikeCount).fill(null) }
          : post
      )
    );
  };

  const handlePostClick = (username) => {
    navigate(`/profile/${username}`);
  };

  if (loading) {
    return (
      <div className="feed-loading">
        <div className="spinner"></div>
        <p>Loading your feed...</p>
      </div>
    );
  }

  return (
    <div className="feed-container">
      <div className="feed-header">
        <h1>Your Feed</h1>
        <p>Posts from people you follow</p>
      </div>

      {error && (
        <div className="feed-error">
          <p>{error}</p>
          <button onClick={fetchFeed} className="retry-btn">Retry</button>
        </div>
      )}

      {posts.length === 0 ? (
        <div className="empty-feed">
          <div className="empty-feed-icon">📭</div>
          <h2>Your feed is empty</h2>
          <p>Follow other users to see their posts here!</p>
          <button 
            onClick={() => navigate(`/profile/${user?.username}`)}
            className="go-profile-btn"
          >
            Go to My Profile
          </button>
        </div>
      ) : (
        <div className="feed-posts">
          {posts.map((post) => (
            <div key={post._id} className="feed-post-wrapper">
              {/* Post Owner Header */}
              <div 
                className="post-owner-header"
                onClick={() => handlePostClick(post.owner.username)}
              >
                <div className="owner-avatar">
                  {post.owner.profilePicture ? (
                    <img src={post.owner.profilePicture} alt={post.owner.username} />
                  ) : (
                    <div className="avatar-placeholder">
                      {post.owner.username.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="owner-info">
                  <span className="owner-username">{post.owner.username}</span>
                  <span className="owner-fullname">
                    {post.owner.firstName} {post.owner.lastName}
                  </span>
                </div>
              </div>

              {/* Post Content */}
              <PostCard
                post={post}
                onLikeUpdate={handleLikeUpdate}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Feed;
