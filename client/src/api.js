import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5001/api'
});

// Add token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me')
};

export const notificationAPI = {
  getNotifications: () => API.get('/users/notifications'),
  getUnreadCount: () => API.get('/users/notifications/count'),
  markAsRead: (id) => API.put(`/users/notifications/${id}/read`)
};

export const commentAPI = {
  getComments: (postId) => API.get(`/posts/${postId}/comments`),
  addComment: (postId, text) => API.post(`/posts/${postId}/comments`, { text }),
  updateComment: (postId, commentId, text) => API.put(`/posts/${postId}/comments/${commentId}`, { text }),
  deleteComment: (postId, commentId) => API.delete(`/posts/${postId}/comments/${commentId}`)
};

export const savePostAPI = {
  toggleSave: (postId) => API.put(`/users/save/${postId}`),
  getSavedPosts: () => API.get('/users/saved'),
  checkSaved: (postId) => API.get(`/users/saved/${postId}/check`)
};

export const repostAPI = {
  repost: (postId) => API.post(`/posts/${postId}/repost`),
  unrepost: (postId) => API.delete(`/posts/${postId}/repost`),
  checkReposted: (postId) => API.get(`/posts/${postId}/repost/check`)
};

export const blockUserAPI = {
  block: (userId) => API.put(`/users/block/${userId}`),
  unblock: (userId) => API.put(`/users/unblock/${userId}`),
  getBlockedUsers: () => API.get('/users/blocked'),
  checkBlocked: (userId) => API.get(`/users/blocked/${userId}/check`)
};

export const taggedPostsAPI = {
  getTaggedPosts: (userId) => API.get(`/posts/user/${userId}/tagged`)
};

export default API;
