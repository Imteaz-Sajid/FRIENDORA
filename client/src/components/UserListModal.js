import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/UserListModal.css';

export default function UserListModal({ title, show, onClose, users = [] }) {
  const navigate = useNavigate();

  if (!show) return null;

  const handleUserClick = (userId, username) => {
    navigate(`/profile/${username}`);
    onClose();
  };

  return (
    <div className="user-list-modal-overlay" onClick={onClose}>
      <div className="user-list-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="user-list-modal-header">
          <h2>{title}</h2>
          <button className="user-list-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Body - Scrollable List */}
        <div className="user-list-modal-body">
          {users.length === 0 ? (
            <div className="user-list-empty">
              <p>No users yet</p>
            </div>
          ) : (
            <ul className="user-list">
              {users.map((user) => (
                <li
                  key={user._id}
                  className="user-list-item"
                  onClick={() => handleUserClick(user._id, user.username)}
                >
                  <div className="user-avatar">
                    {user.profilePicture ? (
                      <img src={user.profilePicture} alt={user.username} />
                    ) : (
                      <div className="avatar-placeholder">
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  <div className="user-info">
                    <div className="user-username">{user.username}</div>
                    {user.firstName || user.lastName ? (
                      <div className="user-fullname">
                        {user.firstName} {user.lastName}
                      </div>
                    ) : null}
                  </div>

                  <div className="user-item-arrow">→</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
