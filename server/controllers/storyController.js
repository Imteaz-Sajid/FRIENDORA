const Story = require('../models/Story');
const User = require('../models/User');

// Create a new story
exports.createStory = async (req, res) => {
  try {
    const userId = req.user && (req.user.userId || req.user.id);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    const { imageUrl, caption } = req.body;
    if (!imageUrl) return res.status(400).json({ error: 'Image URL required' });
    const story = await Story.create({ owner: userId, imageUrl, caption });
    res.json({ success: true, story });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all stories (for feed)
exports.getStories = async (req, res) => {
  try {
    const stories = await Story.find({})
      .sort({ createdAt: -1 })
      .populate('owner', 'username profilePicture');
    res.json({ success: true, stories });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get stories for a specific user
exports.getUserStories = async (req, res) => {
  try {
    const userId = req.params.userId;
    const stories = await Story.find({ owner: userId })
      .sort({ createdAt: -1 })
      .populate('owner', 'username profilePicture');
    res.json({ success: true, stories });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete a story
exports.deleteStory = async (req, res) => {
  try {
    const userId = req.user && (req.user.userId || req.user.id);
    const storyId = req.params.id;
    const story = await Story.findById(storyId);
    if (!story) return res.status(404).json({ error: 'Story not found' });
    if (story.owner.toString() !== userId) return res.status(403).json({ error: 'Not authorized' });
    await story.deleteOne();
    res.json({ success: true, message: 'Story deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
