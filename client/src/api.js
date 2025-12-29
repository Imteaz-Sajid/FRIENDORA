import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api'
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

export default API;
