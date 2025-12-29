const Note = require('../models/Note');
const User = require('../models/User');

// Upsert a note for the authenticated user
// If a note exists for the user, update its text and reset createdAt; otherwise create a new note.
const upsertNote = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { text } = req.body;

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({ error: 'Note text is required' });
    }

    const trimmed = text.trim().slice(0, 60);

    // Find existing note for the user
    let note = await Note.findOne({ user: userId });

    if (note) {
      note.text = trimmed;
      note.createdAt = Date.now(); // reset expiry window
      await note.save();
    } else {
      note = new Note({ user: userId, text: trimmed });
      await note.save();
    }

    // Populate user info for response
    await note.populate({ path: 'user', select: 'username firstName lastName profilePicture' });

    return res.status(200).json({ note });
  } catch (error) {
    console.error('upsertNote error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Get friends' notes: fetch notes for users that the current user follows
const getFriendsNotes = async (req, res) => {
  try {
    const userId = req.user.userId;

    // Load current user's following list
    const currentUser = await User.findById(userId).select('following');
    if (!currentUser) return res.status(404).json({ error: 'User not found' });

    const followingIds = currentUser.following || [];

    // Fetch active notes for following users. TTL index will remove expired notes automatically.
    const notes = await Note.find({ user: { $in: followingIds } })
      .sort({ createdAt: -1 })
      .populate('user', 'username firstName lastName profilePicture')
      .lean();

    return res.status(200).json({ notes });
  } catch (error) {
    console.error('getFriendsNotes error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Get current user's own active note
const getMyNote = async (req, res) => {
  try {
    const userId = req.user.userId;
    const note = await Note.findOne({ user: userId }).populate('user', 'username firstName lastName profilePicture').lean();
    if (!note) return res.status(200).json({ note: null });
    return res.status(200).json({ note });
  } catch (error) {
    console.error('getMyNote error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Get a specific user's note by user id (public)
const getNoteByUser = async (req, res) => {
  try {
    const { id } = req.params;
    const note = await Note.findOne({ user: id }).populate('user', 'username firstName lastName profilePicture').lean();
    if (!note) return res.status(200).json({ note: null });
    return res.status(200).json({ note });
  } catch (error) {
    console.error('getNoteByUser error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Delete current user's note
const deleteMyNote = async (req, res) => {
  try {
    const userId = req.user.userId;
    const note = await Note.findOneAndDelete({ user: userId });
    if (!note) return res.status(200).json({ message: 'No active note to delete' });
    return res.status(200).json({ message: 'Note deleted' });
  } catch (error) {
    console.error('deleteMyNote error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  upsertNote,
  getFriendsNotes,
  getMyNote,
  getNoteByUser,
  deleteMyNote
};
