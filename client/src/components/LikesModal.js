import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';
import '../styles/LikesModal.css';

export default function LikesModal({ postId, onClose }) {
  const [likes, setLikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchLikes();
  }, [postId]);

  const fetchLikes = async () => {
    try {
      setLoading(true);
      const response = await API.get(`/posts/${postId}/likes`);
      setLikes(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching likes:', err);
      setError(err.response?.data?.message || 'Failed to load likes');
    } finally {
      setLoading(false);
    }
  };

  const handleUserClick = (username) => {
    onClose();
    navigate(`/profile/${username}`);
  };

  return (
    <div className="likes-modal-overlay" onClick={onClose}>
      <div className="likes-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="likes-modal-header">
          <h3>Liked by</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="likes-modal-body">
          {loading && (
            <div className="likes-loading">
              <div className="spinner"></div>
              <p>Loading...</p>
            </div>
          )}

          {error && (
            <div className="likes-error">
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && likes.length === 0 && (
            <div className="no-likes">
              <p>No likes yet</p>
            </div>
          )}

          {!loading && !error && likes.length > 0 && (
            <div className="likes-list">
              {likes.map((user) => (
                <div
                  key={user._id}
                  className="like-user-item"
                  onClick={() => handleUserClick(user.username)}
                >
                  <div className="like-user-avatar">
                    {user.profilePicture ? (
                      <img src={user.profilePicture} alt={user.username} />
                    ) : (
                      <div className="avatar-placeholder">
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="like-user-info">
                    <span className="like-username">{user.username}</span>
                    <span className="like-fullname">
                      {user.firstName} {user.lastName}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
