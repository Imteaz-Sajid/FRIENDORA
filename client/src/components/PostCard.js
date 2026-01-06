  // Delete handler for own post
  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      await API.delete(`/posts/${post._id}`);
      if (onDelete) onDelete(post._id); // Remove from list in parent
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete post');
    }
  };
// ...existing code...
import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import API from '../api';
import CommentSection from './CommentSection';
import EditPostModal from './EditPostModal';
import '../styles/PostCard.css';


export default function PostCard({ post: initialPost, onDelete, onLikeUpdate }) {
  const { user: currentUser } = useContext(AuthContext);
  const [post, setPost] = useState(initialPost);
  const [showEditModal, setShowEditModal] = useState(false);

  // Compute if this post belongs to the current user
  const isOwnPost = React.useMemo(() => {
    if (!currentUser) return false;
    // Try to support both _id and id for user
    const ownerId = post.owner?._id || post.owner?.id || post.owner;
    const userId = currentUser._id || currentUser.id;
    return ownerId && userId && ownerId.toString() === userId.toString();
  }, [post, currentUser]);

  // Initialize like state based on whether current user is in likes array
  const [isLiked, setIsLiked] = useState(() => {
    if (!currentUser || !post.likes) return false;
    return post.likes.some(like => {
      const likeId = typeof like === 'object' ? like._id : like;
      return likeId === (currentUser._id || currentUser.id);
    });
  });

  const [likeCount, setLikeCount] = useState(post.likes?.length || 0);
  const [isLiking, setIsLiking] = useState(false);
  const [commentCount, setCommentCount] = useState(post.comments?.length || 0);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isReposted, setIsReposted] = useState(false);
  const [isReposting, setIsReposting] = useState(false);
  const [repostCount, setRepostCount] = useState(post.repostCount || 0);

  // Get the actual post ID (if this is a repost, use the original post ID)
  const actualPostId = post.isRepost ? post.originalPost?._id : post._id;
  const displayPost = post.isRepost ? post.originalPost : post;

  // Check if post is saved on component mount
  React.useEffect(() => {
    if (currentUser && actualPostId) {
      checkIfSaved();
      checkIfReposted();
    }
  }, [actualPostId, currentUser]);

  const checkIfSaved = async () => {
    if (!currentUser) return;
    try {
      const response = await API.get(`/users/saved/${actualPostId}/check`);
      setIsSaved(response.data.isSaved);
    } catch (error) {
      console.error('Error checking saved status:', error);
    }
  };

  const checkIfReposted = async () => {
    if (!currentUser) return;
    try {
      const response = await API.get(`/posts/${actualPostId}/repost/check`);
      setIsReposted(response.data.isReposted);
    } catch (error) {
      console.error('Error checking repost status:', error);
    }
  };

  const handleSave = async () => {
    if (!currentUser) {
      alert('Please login to save posts');
      return;
    }

    if (isSaving) return; // Prevent double-clicks

    // Optimistic UI update
    const previousIsSaved = isSaved;
    setIsSaved(!isSaved);
    setIsSaving(true);

    try {
      const response = await API.put(`/users/save/${actualPostId}`);
      setIsSaved(response.data.isSaved);
    } catch (error) {
      console.error('Error toggling save:', error);
      // Revert optimistic update on error
      setIsSaved(previousIsSaved);
      alert(error.response?.data?.message || 'Failed to save post');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRepost = async () => {
    if (!currentUser) {
      alert('Please login to repost');
      return;
    }

    if (isReposting) return; // Prevent double-clicks

    // Optimistic UI update
    const previousIsReposted = isReposted;
    const previousRepostCount = repostCount;
    
    setIsReposted(!isReposted);
    setRepostCount(prev => isReposted ? prev - 1 : prev + 1);
    setIsReposting(true);

    try {
      if (isReposted) {
        // Delete repost
        await API.delete(`/posts/${actualPostId}/repost`);
        setIsReposted(false);
      } else {
        // Create repost
        await API.post(`/posts/${actualPostId}/repost`);
        setIsReposted(true);
      }
    } catch (error) {
      console.error('Error toggling repost:', error);
      // Revert optimistic update on error
      setIsReposted(previousIsReposted);
      setRepostCount(previousRepostCount);
      alert(error.response?.data?.message || 'Failed to repost');
    } finally {
      setIsReposting(false);
    }
  };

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
      const response = await API.put(`/posts/${actualPostId}/like`);
      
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

  // (Removed duplicate isOwnPost declaration; using useMemo version at top)

  // Handle post update from edit modal
  const handlePostUpdate = (updatedPost) => {
    setPost(updatedPost);
  };

  // Get profile picture URL helper
  const getProfilePictureUrl = (profilePicture) => {
    if (!profilePicture) return 'https://via.placeholder.com/24?text=User';
    if (profilePicture.startsWith('http')) return profilePicture;
    return `http://localhost:5001/${profilePicture}`;
  };

  return (
    <div className="post-card">
      {/* Repost Header */}
      {post.isRepost && post.originalPost && (
        <div className="repost-header">
          <span className="repost-icon">🔁</span>
          <Link to={`/profile/${post.owner.username}`} className="repost-user">
            {post.owner.username} reposted
          </Link>
        </div>
      )}

      <img src={displayPost?.imageUrl || post.imageUrl} alt={displayPost?.caption || post.caption || 'Post'} className="post-image" />
      
      <div className="post-content">
        {/* Original poster info for reposts */}
        {post.isRepost && displayPost?.owner && (
          <div className="original-poster">
            <Link to={`/profile/${displayPost.owner.username}`} className="original-poster-link">
              <img 
                src={displayPost.owner.profilePicture || `https://ui-avatars.com/api/?name=${displayPost.owner.username}`} 
                alt={displayPost.owner.username}
                className="original-poster-avatar"
              />
              <span className="original-poster-name">{displayPost.owner.username}</span>
            </Link>
          </div>
        )}

        {/* Caption (hashtags become links) */}
        {(displayPost?.caption || post.caption) && <p className="post-caption">{renderCaption(displayPost?.caption || post.caption)}</p>}
        
        {/* Tagged Users */}
        {post.taggedUsers && post.taggedUsers.length > 0 && (
          <div className="tagged-users-section">
            <span className="tagged-icon">🏷️</span>
            <span className="tagged-label">Tagged: </span>
            {post.taggedUsers.map((user, index) => (
              <span key={user._id || user}>
                <Link 
                  to={`/profile/${user.username || user}`} 
                  className="tagged-user-link"
                >
                  @{user.username || user}
                </Link>
                {index < post.taggedUsers.length - 1 && ', '}
              </span>
            ))}
          </div>
        )}
        
        {/* Like Section */}
        <div className="post-actions">
          <div className="post-actions-left">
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

            <button 
              className="comment-button"
              aria-label="View comments"
            >
              <span className="comment-icon">💬</span>
              <span className="comment-count">{commentCount}</span>
            </button>

            <button 
              className={`repost-button ${isReposted ? 'reposted' : ''}`}
              onClick={handleRepost}
              disabled={isReposting || isOwnPost}
              aria-label={isReposted ? 'Unrepost' : 'Repost'}
              title={isOwnPost ? 'Cannot repost your own post' : ''}
            >
              <span className="repost-icon-btn">🔁</span>
              <span className="repost-count">{repostCount}</span>
            </button>


            {/* Trash icon for own posts */}
            {isOwnPost && (
              <button
                onClick={handleDelete}
                className="btn-delete-post"
                aria-label="Delete post"
                title="Delete post"
                style={{marginLeft: '8px', color: 'red', background: 'none', border: 'none', cursor: 'pointer'}}>
                🗑️
              </button>
            )}

            {/* Trash icon for own posts */}
            {isOwnPost && onDelete && (
              <button
                onClick={() => onDelete(post._id)}
                className="btn-delete-post"
                aria-label="Delete post"
                title="Delete post"
                style={{marginLeft: '8px'}}
              >
                <span role="img" aria-label="trash" style={{fontSize: '1.3em'}}>
                  🗑️
                </span>
              </button>
            )}
          </div>

          <button 
            className={`save-button ${isSaved ? 'saved' : ''}`}
            onClick={handleSave}
            disabled={isSaving}
            aria-label={isSaved ? 'Unsave post' : 'Save post'}
          >
            <span className="bookmark-icon">
              {isSaved ? '🔖' : '📑'}
            </span>
          </button>
        </div>

        {/* Post Meta */}
        <div className="post-meta">
          <span className="post-date">
            {new Date(post.createdAt).toLocaleDateString()}
          </span>
          
          {/* Edit and Delete buttons for own posts */}
          {isOwnPost && (
            <div className="post-owner-actions">
              <button
                onClick={() => setShowEditModal(true)}
                className="btn-edit-post"
                aria-label="Edit post"
              >
                ✏️ Edit
              </button>
              {onDelete && (
                <button
                  onClick={() => onDelete(post._id)}
                  className="btn-delete-post"
                  aria-label="Delete post"
                  title="Delete post"
                >
                  <span role="img" aria-label="trash" style={{fontSize: '1.3em'}}>
                    🗑️
                  </span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Comment Section */}
        <CommentSection postId={actualPostId} onCommentCountChange={setCommentCount} />
      </div>

      {/* Edit Post Modal */}
      {showEditModal && (
        <EditPostModal
          post={post}
          onClose={() => setShowEditModal(false)}
          onUpdate={handlePostUpdate}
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