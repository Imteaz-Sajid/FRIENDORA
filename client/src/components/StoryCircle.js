import React from 'react';
import '../styles/StoryCircle.css';

const StoryCircle = ({ user, hasViewed, onClick }) => {
  const displayName = user.username || `${user.firstName} ${user.lastName}`;

  return (
    <div className="story-circle" onClick={onClick}>
      <div className={`story-ring ${hasViewed ? 'viewed' : 'unviewed'}`}>
        <div className="story-avatar">
          {user.profilePicture ? (
            <img src={user.profilePicture} alt={displayName} />
          ) : (
            displayName.charAt(0).toUpperCase()
          )}
        </div>
      </div>
      <span className="story-username">{displayName}</span>
    </div>
  );
};

export default StoryCircle;
