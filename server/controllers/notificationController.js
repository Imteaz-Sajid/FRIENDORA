const Notification = require('../models/notification');

// Get notifications for current user (most recent first)
const getNotifications = async (req, res) => {
  try {
    const userId = req.user && (req.user.userId || req.user.id);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const notifications = await Notification.find({ recipient: userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('sender', 'username profilePicture firstName lastName')
      .populate('post', 'caption imageUrl');

    res.json({ success: true, notifications });
  } catch (e) {
    console.error('Get notifications error:', e && e.message ? e.message : e);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get unread notifications count
const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user && (req.user.userId || req.user.id);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const count = await Notification.countDocuments({ recipient: userId, read: false });
    res.json({ success: true, count });
  } catch (e) {
    console.error('Get unread count error:', e && e.message ? e.message : e);
    res.status(500).json({ error: 'Server error' });
  }
};

// Mark a notification as read
const markAsRead = async (req, res) => {
  try {
    const userId = req.user && (req.user.userId || req.user.id);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { id } = req.params;
    const notif = await Notification.findById(id);
    if (!notif) return res.status(404).json({ error: 'Notification not found' });
    if (notif.recipient.toString() !== userId.toString()) return res.status(403).json({ error: 'Forbidden' });

    notif.read = true;
    await notif.save();
    res.json({ success: true, message: 'Marked as read' });
  } catch (e) {
    console.error('Mark notification read error:', e && e.message ? e.message : e);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getNotifications, getUnreadCount, markAsRead };
