
import React, { useContext } from 'react';
import { AuthContext } from '../AuthContext';

const StoryViewer = ({ story, onClose, onDelete }) => {
  const { user } = useContext(AuthContext);
  const isOwnStory = user && story.owner && (user.id === story.owner._id || user.id === story.owner);
  return (
    <div className="story-viewer-overlay" onClick={onClose}>
      <div className="story-viewer-content" onClick={e => e.stopPropagation()}>
        <img src={story.imageUrl} alt="Story" className="story-viewer-image" />
        <div className="story-viewer-caption">{story.caption}</div>
        <button className="story-viewer-close" onClick={onClose}>×</button>
        {isOwnStory && (
          <button className="story-viewer-delete" onClick={() => onDelete(story._id)} title="Delete Story">🗑️ Delete</button>
        )}
      </div>
    </div>
  );
};

export default StoryViewer;
