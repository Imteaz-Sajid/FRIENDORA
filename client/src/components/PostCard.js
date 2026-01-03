// ...existing code...
import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import API from '../api';
import LikesModal from './LikesModal';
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
  const [showLikesModal, setShowLikesModal] = useState(false);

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
        onLikeUpdate(post._1d ?? post._id, response.data.likeCount, response.data.isLiked);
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
        {/* Caption (hashtags become links) */}
        {post.caption && <p className="post-caption">{renderCaption(post.caption)}</p>}
        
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
            <span 
              className="like-count"
              onClick={(e) => {
                e.stopPropagation();
                if (likeCount > 0) setShowLikesModal(true);
              }}
              style={{ cursor: likeCount > 0 ? 'pointer' : 'default' }}
            >
              {likeCount}
            </span>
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

      {/* Likes Modal */}
      {showLikesModal && (
        <LikesModal
          postId={post._id}
          onClose={() => setShowLikesModal(false)}
        />
      )}
    </div>
  );
}

// Render caption text, turning hashtags into clickable Links
function renderCaption(text) {
  if (!text) return null;
  const regex = /#([A-Za-z0-9_]+)/g;
  const parts = [];
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    const index = match.index;
    if (index > lastIndex) {
      parts.push(text.slice(lastIndex, index));
    }
    const tag = match[1];
    parts.push(
      <Link to={`/posts/hashtag/${encodeURIComponent(tag)}`} key={`tag-${key++}`} className="hashtag-link">
        #{tag}
      </Link>
    );
    lastIndex = index + match[0].length;
  }

  if (lastIndex < text.length) parts.push(text.slice(lastIndex));

  return parts;
}