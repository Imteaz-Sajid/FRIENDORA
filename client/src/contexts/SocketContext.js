import React, { createContext, useEffect, useState, useContext } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from '../AuthContext';
import API from '../api';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // connect once when user becomes available
    if (!user) return;

    const s = io('/', { autoConnect: true });
    setSocket(s);

    s.on('connect', () => {
      // register this socket with server for this userId
      s.emit('register', user.id || user._id);
    });

    s.on('newNotification', (payload) => {
      // push notification locally and increment unread
      setNotifications((prev) => [payload, ...prev]);
      setUnreadCount((c) => c + 1);
    });

    // fetch initial unread count and recent notifications
    const fetchInitial = async () => {
      try {
        const res = await API.get('/users/notifications/count');
        setUnreadCount(res.data.count || 0);
        const res2 = await API.get('/users/notifications');
        setNotifications(res2.data.notifications || []);
      } catch (e) {
        console.error('Failed to load notifications', e);
      }
    };
    fetchInitial();

    return () => {
      s.disconnect();
      setSocket(null);
    };
  }, [user]);

  const markAsRead = async (id) => {
    try {
      await API.put(`/users/notifications/${id}/read`);
      setNotifications((prev) => prev.map(n => n._id === id ? { ...n, read: true } : n));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (e) {
      console.error('Mark as read failed', e);
    }
  };

  return (
    <SocketContext.Provider value={{ socket, notifications, unreadCount, setUnreadCount, markAsRead }}>
      {children}
    </SocketContext.Provider>
  );
};
