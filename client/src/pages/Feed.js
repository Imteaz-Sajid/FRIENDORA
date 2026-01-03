// ...existing code...
import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import API from '../api';
import { getStories } from '../api/stories';
import PostCard from '../components/PostCard';
import StoryViewer from '../components/StoryViewer';
import '../styles/Feed.css';

function Feed() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [storiesData, setStoriesData] = useState([]);
  const [viewingStories, setViewingStories] = useState(null);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortOrder, setSortOrder] = useState('desc'); // 'desc' = newest first
  const [filterDate, setFilterDate] = useState(''); // optional YYYY-MM-DD

  useEffect(() => {
    fetchFeed();
    fetchStoriesData();
  }, [sortOrder, filterDate]);

  const fetchFeed = async () => {
    try {
      setLoading(true);
      setError('');
      // Include sort and optional date filter in request
      const dateParam = filterDate ? `&date=${encodeURIComponent(filterDate)}` : '';
      const response = await API.get(`/feed?sort=${encodeURIComponent(sortOrder)}${dateParam}`);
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

  const fetchStoriesData = async () => {
    try {
      const response = await getStories();
      if (response.success) {
        setStoriesData(response.stories);
      }
    } catch (error) {
      console.error('Error fetching stories:', error);
    }
  };

  const getUserStories = (userId) => {
    const userStoryData = storiesData.find(s => s.user._id === userId);
    return userStoryData ? userStoryData.stories : null;
  };

  const handleProfileClick = (post) => {
    const userStories = getUserStories(post.owner._id || post.owner.id);
    if (userStories && userStories.length > 0) {
      setViewingStories(userStories);
      setCurrentStoryIndex(0);
    } else {
      navigate(`/profile/${post.owner.username}`);
    }
  };

  const handleCloseViewer = () => {
    setViewingStories(null);
    setCurrentStoryIndex(0);
  };

  const handleNext = () => {
    if (currentStoryIndex < viewingStories.length - 1) {
      setCurrentStoryIndex(currentStoryIndex + 1);
    } else {
      setViewingStories(null);
    }
  };

  const handlePrev = () => {
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex(currentStoryIndex - 1);
    }
  };

  const handleSortChange = (e) => {
    setSortOrder(e.target.value);
  };

  const handleDateChange = (e) => {
    setFilterDate(e.target.value);
  };

  const clearFilters = () => {
    setFilterDate('');
    setSortOrder('desc');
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

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    // Optimistic UI Update - Remove immediately
    const previousPosts = [...posts];
    setPosts(posts.filter(post => post._id !== postId));
    
    try {
      await API.delete(`/posts/${postId}`);
    } catch (err) {
      // Revert on error
      console.error('Error deleting post:', err);
      setPosts(previousPosts);
      alert(err.response?.data?.message || 'Failed to delete post');
    }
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
      <div className="feed-header flex items-center justify-between">
        <div>
          <h1>Your Feed</h1>
          <p>Posts from people you follow</p>
        </div>

        {/* Filter / Sort UI */}
        <div className="sort-controls">
          <div className="sort-pills" role="tablist" aria-label="Sort posts">
            <button
              className={`sort-pill ${sortOrder === 'desc' ? 'active' : ''}`}
              onClick={() => setSortOrder('desc')}
              aria-pressed={sortOrder === 'desc'}
            >
              Newest
            </button>
            <button
              className={`sort-pill ${sortOrder === 'asc' ? 'active' : ''}`}
              onClick={() => setSortOrder('asc')}
              aria-pressed={sortOrder === 'asc'}
            >
              Oldest
            </button>
          </div>

          <div className="date-filter">
            <label className="sr-only">Since</label>
            <input
              type="date"
              value={filterDate}
              onChange={handleDateChange}
              className="date-input"
              aria-label="Filter posts since date"
            />
          </div>

          <button onClick={clearFilters} className="clear-filters" aria-label="Clear filters">Clear</button>
        </div>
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
          {posts.map((post) => {
            const hasStory = getUserStories(post.owner._id || post.owner.id);
            return (
            <div key={post._id} className="feed-post-wrapper">
              {/* Post Owner Header */}
              <div className="post-owner-header">
                <div 
                  className={`owner-avatar ${hasStory ? 'has-story' : ''}`}
                  onClick={() => handleProfileClick(post)}
                  style={{ cursor: 'pointer' }}
                  title={hasStory ? 'View story' : 'Go to profile'}
                >
                  {post.owner.profilePicture ? (
                    <img src={post.owner.profilePicture} alt={post.owner.username} />
                  ) : (
                    <div className="avatar-placeholder">
                      {post.owner.username.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div 
                  className="owner-info"
                  onClick={() => handlePostClick(post.owner.username)}
                  style={{ cursor: 'pointer' }}
                >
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
                onDelete={handleDeletePost}
              />
            </div>
          )})}
        </div>
      )}

      {/* Story Viewer */}
      {viewingStories && (
        <StoryViewer
          stories={viewingStories}
          currentIndex={currentStoryIndex}
          onClose={handleCloseViewer}
          onNext={handleNext}
          onPrev={handlePrev}
          isOwnStory={viewingStories[0]?.owner?._id === user?.id}
        />
      )}
    </div>
  );
}

export default Feed;