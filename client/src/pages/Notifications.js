import React, { useContext } from 'react';
import { SocketContext } from '../contexts/SocketContext';
import '../styles/Notifications.css';

export default function NotificationsPage() {
  const { notifications, markAsRead } = useContext(SocketContext);

  return (
    <div className="notifications-page" style={{ padding: 24, marginTop: 80 }}>
      <h2>Notifications</h2>
      {notifications.length === 0 && <p>No notifications</p>}
      <ul className="notifications-list">
        {notifications.map((n) => (
          <li key={n._id || n.id} className={`notif-item ${n.read ? 'read' : 'unread'}`}>
            <div className="notif-body">
              <strong>{n.sender && (n.sender.username || 'Someone')}</strong>
              {' '}
              {n.type === 'like' && 'liked your post.'}
              {n.type === 'follow' && 'started following you.'}
              {n.type === 'comment' && 'commented on your post.'}
            </div>
            <div className="notif-actions">
              {!n.read && <button onClick={() => markAsRead(n._id || n.id)}>Mark read</button>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
