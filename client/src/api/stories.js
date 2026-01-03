import api from '../api';

// Create a new story
export const createStory = async (storyData) => {
  const response = await api.post('/stories', storyData);
  return response.data;
};

// Get all stories from followed users
export const getStories = async () => {
  const response = await api.get('/stories');
  return response.data;
};

// Get stories for a specific user
export const getUserStories = async (userId) => {
  const response = await api.get(`/stories/user/${userId}`);
  return response.data;
};

// Mark story as viewed
export const viewStory = async (storyId) => {
  const response = await api.put(`/stories/${storyId}/view`);
  return response.data;
};

// Delete story
export const deleteStory = async (storyId) => {
  const response = await api.delete(`/stories/${storyId}`);
  return response.data;
};

// Get story viewers
export const getStoryViewers = async (storyId) => {
  const response = await api.get(`/stories/${storyId}/viewers`);
  return response.data;
};
