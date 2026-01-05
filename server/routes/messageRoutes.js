const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
// ChatNickname feature removed
const auth = require('../middleware/auth');

// GET conversation between two users: /api/messages/conversation?user1=...&user2=...
router.get('/conversation', auth, async (req, res) => {
  const { user1, user2 } = req.query;
  if (!user1 || !user2) return res.status(400).json({ error: 'user1 and user2 required' });

  try {
    const msgs = await Message.find({
      $or: [
        { fromUserId: user1, toUserId: user2 },
        { fromUserId: user2, toUserId: user1 }
      ]
    }).sort({ timestamp: 1 }).lean();

    res.json({ messages: msgs });
  } catch (e) {
    console.error('Failed to load conversation', e);
    res.status(500).json({ error: 'Failed to load conversation' });
  }
});

// GET search messages by keyword: /api/messages/search?q=keyword&user1=...&user2=...
router.get('/search', auth, async (req, res) => {
  const { q, user1, user2 } = req.query;
  if (!q || q.trim().length === 0) return res.status(400).json({ error: 'q (query) is required' });

  try {
    const regex = { $regex: q, $options: 'i' };
    const baseFilter = { message: regex };

    // If user1 and user2 provided, restrict search to their conversation
    if (user1 && user2) {
      baseFilter.$or = [
        { fromUserId: user1, toUserId: user2 },
        { fromUserId: user2, toUserId: user1 }
      ];
    } else if (user1) {
      // If only user1 provided, return messages where user1 is sender or recipient
      baseFilter.$or = [ { fromUserId: user1 }, { toUserId: user1 } ];
    }

    const results = await Message.find(baseFilter).sort({ timestamp: 1 }).lean();
    res.json({ messages: results });
  } catch (e) {
    console.error('Failed to search messages', e);
    res.status(500).json({ error: 'Failed to search messages' });
  }
});

// POST create a message (optional; socket also saves)
router.post('/', auth, async (req, res) => {
  const { fromUserId, toUserId, message, timestamp } = req.body;
  if (!fromUserId || !toUserId || !message) return res.status(400).json({ error: 'missing fields' });
  try {
    const m = await Message.create({ fromUserId, toUserId, message, timestamp: timestamp || Date.now() });
    res.json({ message: m });
  } catch (e) {
    console.error('Failed to create message', e);
    res.status(500).json({ error: 'Failed to create message' });
  }
});

// Nickname endpoints removed

module.exports = router;

