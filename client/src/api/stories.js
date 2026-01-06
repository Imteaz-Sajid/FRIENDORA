import API from './api';

export const createStory = (data) => API.post('/stories', data);
export const getStories = () => API.get('/stories');
export const getUserStories = (userId) => API.get(`/stories/user/${userId}`);
export const deleteStory = (id) => API.delete(`/stories/${id}`);
