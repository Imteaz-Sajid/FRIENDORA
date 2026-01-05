import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 10000 // 10 second timeout
});

// Add token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add response interceptor for better error handling
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      console.error('Request timeout - server took too long to respond');
    } else if (error.code === 'ERR_NETWORK') {
      console.error('Network error - cannot reach server');
    } else if (error.response) {
      // Server responded with error status
      console.error('API error:', error.response.status, error.response.data);
    } else {
      console.error('Request error:', error.message);
    }
    return Promise.reject(error);
  }
);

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
