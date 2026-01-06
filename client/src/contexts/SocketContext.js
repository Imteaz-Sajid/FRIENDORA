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

    let s;
    try {
      s = io('/', { 
        autoConnect: true,
        timeout: 5000, // 5 second connection timeout
        reconnection: false // Disable auto-reconnect to prevent hanging
      });
    setSocket(s);

      // Set connection timeout
      const connectionTimeout = setTimeout(() => {
        console.warn('Socket.io connection timeout, continuing without real-time features');
        if (s && s.connected === false) {
          s.disconnect();
          setSocket(null);
        }
      }, 5000);

    s.on('connect', () => {
        clearTimeout(connectionTimeout);
      // register this socket with server for this userId
      s.emit('register', user.id || user._id);
    });

      s.on('connect_error', (error) => {
        clearTimeout(connectionTimeout);
        console.warn('Socket.io connection error, continuing without real-time features:', error);
        setSocket(null);
      });

    s.on('newNotification', (payload) => {
      // push notification locally and increment unread
      setNotifications((prev) => [payload, ...prev]);
      setUnreadCount((c) => c + 1);
    });

      // fetch initial unread count and recent notifications (with timeout)
    const fetchInitial = async () => {
      try {
          const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Timeout')), 5000)
          );
          
          const [res, res2] = await Promise.all([
            Promise.race([API.get('/users/notifications/count'), timeoutPromise]),
            Promise.race([API.get('/users/notifications'), timeoutPromise])
          ]);
          
        setUnreadCount(res.data.count || 0);
        setNotifications(res2.data.notifications || []);
      } catch (e) {
          console.warn('Failed to load notifications (non-critical):', e);
          // Don't block app if notifications fail
      }
    };
    fetchInitial();

    return () => {
        clearTimeout(connectionTimeout);
        if (s) {
      s.disconnect();
        }
        setSocket(null);
      };
    } catch (error) {
      console.warn('Socket.io initialization failed, continuing without real-time features:', error);
      setSocket(null);
    }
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
