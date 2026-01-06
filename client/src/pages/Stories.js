import React, { useEffect, useState } from 'react';
import { getStories, deleteStory } from '../api/stories';
import StoryCircle from '../components/StoryCircle';
import StoryViewer from '../components/StoryViewer';
import CreateStoryModal from '../components/CreateStoryModal';

const Stories = () => {
  const [stories, setStories] = useState([]);
  const [selectedStory, setSelectedStory] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      const response = await getStories();
      setStories(response.data.stories || []);
    } catch (err) {
      // handle error
    }
  };

  const handleStoryClick = (story) => {
    setSelectedStory(story);
  };

  const handleDeleteStory = async (id) => {
    try {
      await deleteStory(id);
      fetchStories();
      setSelectedStory(null);
    } catch (err) {
      // handle error
    }
  };

  return (
    <div className="stories-page">
      <h2>Stories</h2>
      <button onClick={() => setShowCreateModal(true)}>Create Story</button>
      <div className="story-circles">
        {stories.map(story => (
          <StoryCircle key={story._id} user={story.owner} onClick={() => handleStoryClick(story)} />
        ))}
      </div>
      {selectedStory && (
        <StoryViewer 
          story={selectedStory} 
          onClose={() => setSelectedStory(null)} 
          onDelete={handleDeleteStory}
        />
      )}
      {showCreateModal && (
        <CreateStoryModal onClose={() => setShowCreateModal(false)} onStoryCreated={fetchStories} />
      )}
    </div>
  );
};

export default Stories;
