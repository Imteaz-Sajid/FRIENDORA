import React, { useState, useContext } from 'react';
import { AuthContext } from '../AuthContext';
import API from '../api';
import '../styles/PostCard.css';

export default function PostCard({ post, onDelete, onLikeUpdate }) {
  const { user: currentUser } = useContext(AuthContext);
  
  // Initialize like state based on whether current user is in likes array
  const [isLiked, setIsLiked] = useState(() => {
    if (!currentUser || !post.likes) return false;
    return post.likes.some(like => {
      const likeId = typeof like === 'object' ? like._id : like;
      return likeId === currentUser.id;
    });
  });
  
  const [likeCount, setLikeCount] = useState(post.likes?.length || 0);
  const [isLiking, setIsLiking] = useState(false);

  const handleLike = async () => {
    if (!currentUser) {
      alert('Please login to like posts');
      return;
    }

    if (isLiking) return; // Prevent double-clicks

    // Optimistic UI update
    const previousIsLiked = isLiked;
    const previousLikeCount = likeCount;
    
    setIsLiked(!isLiked);
    setLikeCount(prevCount => isLiked ? prevCount - 1 : prevCount + 1);
    setIsLiking(true);

    try {
      const response = await API.put(`/posts/${post._id}/like`);
      
      // Update with server response
      setLikeCount(response.data.likeCount);
      setIsLiked(response.data.isLiked);

      // Notify parent if callback provided
      if (onLikeUpdate) {
        onLikeUpdate(post._id, response.data.likeCount, response.data.isLiked);
      }
    } catch (error) {
      console.error('Error toggling like:', error);
      
      // Revert optimistic update on error
      setIsLiked(previousIsLiked);
      setLikeCount(previousLikeCount);
      
      alert(error.response?.data?.message || 'Failed to update like');
    } finally {
      setIsLiking(false);
    }
  };

  const isOwnPost = currentUser && post.owner && 
    (currentUser.id === post.owner._id || currentUser.id === post.owner);

  return (
    <div className="post-card">
      <img src={post.imageUrl} alt={post.caption || 'Post'} className="post-image" />
      
      <div className="post-content">
        {/* Caption */}
        {post.caption && <p className="post-caption">{post.caption}</p>}
        
        {/* Like Section */}
        <div className="post-actions">
          <button 
            className={`like-button ${isLiked ? 'liked' : ''}`}
            onClick={handleLike}
            disabled={isLiking}
            aria-label={isLiked ? 'Unlike post' : 'Like post'}
          >
            <span className="heart-icon">
              {isLiked ? '❤️' : '🤍'}
            </span>
            <span className="like-count">{likeCount}</span>
          </button>
        </div>

        {/* Post Meta */}
        <div className="post-meta">
          <span className="post-date">
            {new Date(post.createdAt).toLocaleDateString()}
          </span>
          
          {/* Delete button for own posts */}
          {isOwnPost && onDelete && (
            <button
              onClick={() => onDelete(post._id)}
              className="btn-delete-post"
              aria-label="Delete post"
            >
              🗑️ Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
