import React from 'react';

const StoryCircle = ({ user, onClick }) => (
  <div className="story-circle" onClick={onClick}>
    <img src={user.profilePicture} alt={user.username} className="story-avatar" />
    <span className="story-username">{user.username}</span>
  </div>
);

export default StoryCircle;
