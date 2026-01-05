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

export default API;
