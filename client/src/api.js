import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "/api",
});

// Add token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data) => API.post("/auth/register", data),
  login: (data) => API.post("/auth/login", data),
  getMe: () => API.get("/auth/me"),
};

export const notificationAPI = {
  getNotifications: () => API.get("/users/notifications"),
  getUnreadCount: () => API.get("/users/notifications/count"),
  markAsRead: (id) => API.put(`/users/notifications/${id}/read`),
};

export const messagesAPI = {
  // q: search keyword, optional user1 and user2 to restrict to a conversation
  search: (q, user1, user2) => {
    const params = new URLSearchParams();
    if (q) params.append("q", q);
    if (user1) params.append("user1", user1);
    if (user2) params.append("user2", user2);
    return API.get(`/messages/search?${params.toString()}`);
  },
};
export const userAPI = {
  blockChat: (id) => API.put(`/users/${id}/block-chat`),
  unblockChat: (id) => API.put(`/users/${id}/unblock-chat`),
  getMyChatBlocks: () => API.get("/users/me/blocks"),
};
export default API;
