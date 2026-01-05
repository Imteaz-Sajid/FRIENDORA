import React, { useState } from 'react';
import API from '../api';
import '../styles/FollowButton.css';

export default function FollowButton({ targetUserId, initialIsFollowing, onFollowChange, disabled }) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFollowClick = async () => {
    if (disabled) return;
    setLoading(true);
    setError('');

    try {
      const endpoint = isFollowing 
        ? `/users/${targetUserId}/unfollow`
        : `/users/${targetUserId}/follow`;

      await API.put(endpoint);

      // Update state based on response
      setIsFollowing(!isFollowing);

      // Notify parent component if callback provided
      if (onFollowChange) {
        onFollowChange(!isFollowing);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred');
      // Revert optimistic update on error
      setIsFollowing(isFollowing);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      className={`follow-button ${isFollowing ? 'following' : 'follow'} ${disabled ? 'disabled' : ''}`}
      onClick={handleFollowClick}
      disabled={loading || disabled}
      title={disabled ? 'You have blocked this user' : error}
    >
      {loading ? 'Loading...' : isFollowing ? 'Following' : 'Follow'}
    </button>
  );
}
