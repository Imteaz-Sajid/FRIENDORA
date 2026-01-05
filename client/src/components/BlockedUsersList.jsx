import React, { useState, useEffect } from 'react';
import { blockUserAPI } from '../api';
import '../styles/BlockedUsersList.css';

/**
 * BlockedUsersList Component
 * Displays a list of users that the current user has blocked
 * Allows unblocking users with a single click
 */
const BlockedUsersList = () => {
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [unblocking, setUnblocking] = useState({});

  // Fetch blocked users on component mount
  useEffect(() => {
    fetchBlockedUsers();
  }, []);

  /**
   * Fetch the list of blocked users from the API
   */
  const fetchBlockedUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await blockUserAPI.getBlockedUsers();
      
      if (response.data.success) {
        setBlockedUsers(response.data.blockedUsers || []);
      } else {
        setError('Failed to load blocked users');
      }
    } catch (err) {
      console.error('Error fetching blocked users:', err);
      setError(err.response?.data?.message || 'Failed to load blocked users');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Unblock a user and update the UI
   * @param {string} userId - The ID of the user to unblock
   * @param {string} username - The username of the user to unblock (for display)
   */
  const handleUnblock = async (userId, username) => {
    try {
      // Set loading state for this specific user
      setUnblocking(prev => ({ ...prev, [userId]: true }));

      const response = await blockUserAPI.unblock(userId);

      if (response.data.success) {
        // Remove the user from the local state immediately
        setBlockedUsers(prevUsers => 
          prevUsers.filter(user => user._id !== userId)
        );

        // Show success notification
        showNotification(`Successfully unblocked @${username}`, 'success');
      } else {
        showNotification('Failed to unblock user', 'error');
      }
    } catch (err) {
      console.error('Error unblocking user:', err);
      showNotification(
        err.response?.data?.message || 'Failed to unblock user',
        'error'
      );
    } finally {
      setUnblocking(prev => ({ ...prev, [userId]: false }));
    }
  };

  /**
   * Show a toast notification
   * @param {string} message - The message to display
   * @param {string} type - The type of notification ('success' or 'error')
   */
  const showNotification = (message, type = 'success') => {
    // Create a toast notification element
    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);

    // Remove after 3 seconds
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => document.body.removeChild(toast), 300);
    }, 3000);
  };

  /**
   * Get profile picture URL or default avatar
   * @param {string} profilePicture - The profile picture path
   * @returns {string} - The full URL to the profile picture
   */
  const getProfilePictureUrl = (profilePicture) => {
    if (!profilePicture) {
      return 'https://via.placeholder.com/50?text=User';
    }
    // If it's already a full URL, use it as is
    if (profilePicture.startsWith('http')) {
      return profilePicture;
    }
    // Otherwise, construct the URL with the backend server
    return `http://localhost:5001/${profilePicture}`;
  };

  // Loading state
  if (loading) {
    return (
      <div className="blocked-users-container">
        <div className="blocked-users-header">
          <h2>Blocked Accounts</h2>
        </div>
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading blocked users...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="blocked-users-container">
        <div className="blocked-users-header">
          <h2>Blocked Accounts</h2>
        </div>
        <div className="error-state">
          <p className="error-message">{error}</p>
          <button onClick={fetchBlockedUsers} className="retry-button">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Empty state
  if (blockedUsers.length === 0) {
    return (
      <div className="blocked-users-container">
        <div className="blocked-users-header">
          <h2>Blocked Accounts</h2>
        </div>
        <div className="empty-state">
          <div className="empty-icon">🚫</div>
          <h3>No Blocked Accounts</h3>
          <p>You haven't blocked anyone yet.</p>
          <p className="empty-description">
            When you block someone, they won't be able to see your posts or interact with you.
          </p>
        </div>
      </div>
    );
  }

  // List of blocked users
  return (
    <div className="blocked-users-container">
      <div className="blocked-users-header">
        <h2>Blocked Accounts</h2>
        <span className="blocked-count">
          {blockedUsers.length} {blockedUsers.length === 1 ? 'account' : 'accounts'}
        </span>
      </div>

      <div className="blocked-users-list">
        {blockedUsers.map((user) => (
          <div key={user._id} className="blocked-user-item">
            <div className="user-info">
              <img
                src={getProfilePictureUrl(user.profilePicture)}
                alt={user.username}
                className="user-avatar"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/50?text=User';
                }}
              />
              <div className="user-details">
                <h4 className="username">@{user.username}</h4>
                {(user.firstName || user.lastName) && (
                  <p className="full-name">
                    {user.firstName} {user.lastName}
                  </p>
                )}
              </div>
            </div>

            <button
              onClick={() => handleUnblock(user._id, user.username)}
              disabled={unblocking[user._id]}
              className={`unblock-button ${unblocking[user._id] ? 'loading' : ''}`}
            >
              {unblocking[user._id] ? (
                <>
                  <span className="button-spinner"></span>
                  Unblocking...
                </>
              ) : (
                'Unblock'
              )}
            </button>
          </div>
        ))}
      </div>

      <div className="blocked-users-info">
        <p>
          <strong>Note:</strong> Unblocking someone will allow them to follow you, 
          see your posts, and interact with your content again.
        </p>
      </div>
    </div>
  );
};

export default BlockedUsersList;
