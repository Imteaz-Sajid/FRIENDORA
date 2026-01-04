import React, { useState, useEffect, useContext } from 'react';
import { getStories } from '../api/stories';
import { AuthContext } from '../AuthContext';
import StoryCircle from '../components/StoryCircle';
import StoryViewer from '../components/StoryViewer';
import CreateStoryModal from '../components/CreateStoryModal';
import '../styles/Stories.css';

const Stories = () => {
  const { user } = useContext(AuthContext);
  const [storiesData, setStoriesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewingStories, setViewingStories] = useState(null);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      const response = await getStories();
      console.log('Stories API Response:', response);
      if (response.success) {
        setStoriesData(response.stories || []);
      } else {
        console.error('Stories fetch failed:', response.message);
        setStoriesData([]);
      }
    } catch (error) {
      console.error('Error fetching stories:', error);
      setStoriesData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStoryClick = (userStories) => {
    setViewingStories(userStories);
    setCurrentStoryIndex(0);
  };

  const handleNext = () => {
    if (viewingStories && currentStoryIndex < viewingStories.stories.length - 1) {
      setCurrentStoryIndex(currentStoryIndex + 1);
    } else {
      setViewingStories(null);
    }
  };

  const handlePrev = () => {
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex(currentStoryIndex - 1);
    }
  };

  const handleCloseViewer = () => {
    setViewingStories(null);
    setCurrentStoryIndex(0);
  };

  const handleStoryCreated = () => {
    fetchStories();
  };

  const handleStoryDeleted = (deletedStoryId) => {
    // Refresh stories list after deletion
    fetchStories();
  };

  if (loading) {
    return (
      <div className="stories-container">
        <div className="loading">Loading stories...</div>
      </div>
    );
  }

  const isOwnStory = viewingStories && viewingStories.user && viewingStories.user._id === user?.id;

  return (
    <div className="stories-container">
      <div className="stories-header">
        <h2>Stories</h2>
        <button className="create-story-btn" onClick={() => setShowCreateModal(true)}>
          <span className="btn-icon">+</span> Add Your Story
        </button>
      </div>

      <div className="stories-scroll">
        {storiesData.length === 0 ? (
          <div className="no-stories">
            <div className="no-stories-icon">📸</div>
            <p>No stories available yet</p>
            <p className="no-stories-hint">Be the first to share a story!</p>
            <button className="create-first-story-btn" onClick={() => setShowCreateModal(true)}>
              <span className="btn-icon">+</span> Create Your First Story
            </button>
          </div>
        ) : (
          <div className="stories-list">
            {storiesData.map((userStory) => (
              <StoryCircle
                key={userStory.user._id}
                user={userStory.user}
                hasViewed={userStory.hasViewed}
                onClick={() => handleStoryClick(userStory)}
              />
            ))}
          </div>
        )}
      </div>

      {viewingStories && (
        <StoryViewer
          stories={viewingStories.stories}
          currentIndex={currentStoryIndex}
          onClose={handleCloseViewer}
          onNext={handleNext}
          onPrev={handlePrev}
          isOwnStory={isOwnStory}
          onDelete={handleStoryDeleted}
        />
      )}

      {showCreateModal && (
        <CreateStoryModal
          onClose={() => setShowCreateModal(false)}
          onStoryCreated={handleStoryCreated}
        />
      )}
    </div>
  );
};

export default Stories;
