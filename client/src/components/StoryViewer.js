import React, { useState, useEffect } from 'react';
import { viewStory, getStoryViewers, deleteStory } from '../api/stories';
import '../styles/StoryViewer.css';

const StoryViewer = ({ stories, currentIndex, onClose, onNext, onPrev, isOwnStory, onDelete }) => {
  const [viewers, setViewers] = useState([]);
  const [showViewers, setShowViewers] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const currentStory = stories[currentIndex];

  useEffect(() => {
    if (!currentStory) return;

    // Mark as viewed
    viewStory(currentStory._id).catch(err => console.error('Error viewing story:', err));

    // Progress bar animation
    setProgress(0);
    const duration = 5000; // 5 seconds per story
    const interval = 50;
    let elapsed = 0;

    const timer = setInterval(() => {
      elapsed += interval;
      setProgress((elapsed / duration) * 100);

      if (elapsed >= duration) {
        clearInterval(timer);
        onNext();
      }
    }, interval);

    return () => clearInterval(timer);
  }, [currentStory, onNext]);

  const handleViewersClick = async () => {
    if (isOwnStory && currentStory) {
      try {
        const response = await getStoryViewers(currentStory._id);
        setViewers(response.viewers);
        setShowViewers(true);
      } catch (error) {
        console.error('Error fetching viewers:', error);
      }
    }
  };

  const handleDelete = async () => {
    try {
      await deleteStory(currentStory._id);
      setShowDeleteConfirm(false);
      if (onDelete) {
        onDelete(currentStory._id);
      }
      onClose();
    } catch (error) {
      console.error('Error deleting story:', error);
      alert('Failed to delete story');
    }
  };

  if (!currentStory) return null;

  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  return (
    <div className="story-viewer-overlay" onClick={onClose}>
      <div className="story-viewer" onClick={(e) => e.stopPropagation()}>
        {/* Progress bars */}
        <div className="story-progress-bars">
          {stories.map((_, index) => (
            <div key={index} className="story-progress-bar">
              <div
                className="story-progress-fill"
                style={{
                  width: index < currentIndex ? '100%' : index === currentIndex ? `${progress}%` : '0%'
                }}
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="story-header">
          <div className="story-user-info">
            <div className="story-avatar-small">
              {currentStory.owner?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <span className="story-username-header">{currentStory.owner?.username}</span>
            <span className="story-time">{timeAgo(currentStory.createdAt)}</span>
          </div>
          <div className="story-header-actions">
            {isOwnStory && (
              <button className="story-delete-btn" onClick={() => setShowDeleteConfirm(true)} title="Delete story">
                🗑️
              </button>
            )}
            <button className="story-close-btn" onClick={onClose}>×</button>
          </div>
        </div>

        {/* Story content */}
        <div className="story-content">
          <img src={currentStory.imageUrl} alt="Story" className="story-image" />
          {currentStory.caption && (
            <div className="story-caption">{currentStory.caption}</div>
          )}
        </div>

        {/* Navigation */}
        <button className="story-nav story-prev" onClick={onPrev}>‹</button>
        <button className="story-nav story-next" onClick={onNext}>›</button>

        {/* Viewers (for own stories) */}
        {isOwnStory && (
          <div className="story-viewers-btn" onClick={handleViewersClick}>
            <span>👁️ {currentStory.viewers?.length || 0}</span>
          </div>
        )}

        {/* Viewers modal */}
        {showViewers && (
          <div className="story-viewers-modal" onClick={() => setShowViewers(false)}>
            <div className="story-viewers-content" onClick={(e) => e.stopPropagation()}>
              <h3>Viewers</h3>
              <ul className="viewers-list">
                {viewers.map(viewer => (
                  <li key={viewer._id}>
                    <div className="viewer-avatar">
                      {viewer.username?.charAt(0).toUpperCase()}
                    </div>
                    <span>{viewer.username}</span>
                  </li>
                ))}
              </ul>
              <button onClick={() => setShowViewers(false)}>Close</button>
            </div>
          </div>
        )}

        {/* Delete confirmation modal */}
        {showDeleteConfirm && (
          <div className="story-delete-modal" onClick={() => setShowDeleteConfirm(false)}>
            <div className="story-delete-content" onClick={(e) => e.stopPropagation()}>
              <h3>Delete Story?</h3>
              <p>Are you sure you want to delete this story? This cannot be undone.</p>
              <div className="story-delete-actions">
                <button className="story-delete-cancel" onClick={() => setShowDeleteConfirm(false)}>Cancel</button>
                <button className="story-delete-confirm" onClick={handleDelete}>Delete</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StoryViewer;
