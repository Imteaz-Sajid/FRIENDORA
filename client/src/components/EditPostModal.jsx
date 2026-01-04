import React, { useState, useEffect } from 'react';
import API from '../api';
import MentionInput from './MentionInput';
import '../styles/EditPostModal.css';

/**
 * EditPostModal Component
 * Allows editing post caption and tagged users
 */
const EditPostModal = ({ post, onClose, onUpdate }) => {
  const [caption, setCaption] = useState(post.caption || '');
  const [taggedUsers, setTaggedUsers] = useState(
    post.taggedUsers ? post.taggedUsers.map(u => u._id || u) : []
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await API.put(`/posts/${post._id}`, {
        caption,
        taggedUsers
      });

      if (response.data.success) {
        onUpdate(response.data.post);
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update post');
    } finally {
      setLoading(false);
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Get profile picture URL
  const getProfilePictureUrl = (profilePicture) => {
    if (!profilePicture) return 'https://via.placeholder.com/40?text=User';
    if (profilePicture.startsWith('http')) return profilePicture;
    return `http://localhost:5001/${profilePicture}`;
  };

  return (
    <div className="edit-post-modal-overlay" onClick={handleOverlayClick}>
      <div className="edit-post-modal">
        <div className="edit-post-modal-header">
          <h2>Edit Post</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        {error && <div className="edit-post-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Post Preview */}
          <div className="post-preview">
            <img 
              src={post.imageUrl} 
              alt="Post" 
              className="post-preview-image"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/200?text=Image';
              }}
            />
          </div>

          {/* Caption Input with Mentions */}
          <div className="form-group">
            <label>Caption</label>
            <MentionInput
              value={caption}
              onChange={setCaption}
              onTaggedUsersChange={setTaggedUsers}
              placeholder="Write a caption... Type @ to tag someone"
              rows={3}
            />
          </div>

          {/* Currently Tagged Users */}
          {post.taggedUsers && post.taggedUsers.length > 0 && (
            <div className="current-tags">
              <label>Currently Tagged:</label>
              <div className="tagged-users-list">
                {post.taggedUsers.map(user => (
                  <div key={user._id} className="tagged-user-item">
                    <img 
                      src={getProfilePictureUrl(user.profilePicture)}
                      alt={user.username}
                      className="tagged-user-avatar"
                    />
                    <span>@{user.username}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="edit-post-actions">
            <button 
              type="button" 
              className="btn-cancel"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn-save"
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditPostModal;
