const Story = require('../models/Story');
const User = require('../models/User');

// Create a new story
exports.createStory = async (req, res) => {
  try {
    const { imageUrl, caption } = req.body;
    const userId = req.user.userId || req.user.id;

    if (!imageUrl) {
      return res.status(400).json({
        success: false,
        message: 'Image URL is required'
      });
    }

    const story = await Story.create({
      owner: userId,
      imageUrl,
      caption: caption || ''
    });

    const populatedStory = await Story.findById(story._id)
      .populate('owner', 'username firstName lastName');

    res.status(201).json({
      success: true,
      message: 'Story created successfully',
      story: populatedStory
    });
  } catch (error) {
    console.error('Error creating story:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating story'
    });
  }
};

// Get all active stories from users you follow (and your own)
exports.getStories = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;
    const mongoose = require('mongoose');

    // Get current user with following list
    const currentUser = await User.findById(userId);
    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get stories from followed users and own stories
    // Always include current user ID, then add their following list
    const followingIds = [
      new mongoose.Types.ObjectId(userId),
      ...(currentUser.following || []).map(id => new mongoose.Types.ObjectId(id))
    ];

    console.log('Fetching stories for user:', userId);
    console.log('Following IDs:', followingIds);

    // Aggregate stories by user (group multiple stories per user)
    const stories = await Story.aggregate([
      {
        $match: {
          owner: { $in: followingIds },
          createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
        }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $group: {
          _id: '$owner',
          stories: {
            $push: {
              _id: '$_id',
              imageUrl: '$imageUrl',
              caption: '$caption',
              viewers: '$viewers',
              createdAt: '$createdAt'
            }
          },
          lastStoryAt: { $max: '$createdAt' }
        }
      },
      {
        $sort: { lastStoryAt: -1 }
      }
    ]);

    // Populate user information
    await User.populate(stories, {
      path: '_id',
      select: 'username firstName lastName profilePicture'
    });

    // Format response
    const formattedStories = stories.map(userStory => ({
      user: userStory._id,
      stories: userStory.stories,
      lastStoryAt: userStory.lastStoryAt,
      hasViewed: userStory.stories.every(s => s.viewers.includes(userId))
    }));

    console.log('Found stories:', formattedStories.length);
    console.log('Stories data:', JSON.stringify(formattedStories, null, 2));

    res.status(200).json({
      success: true,
      stories: formattedStories
    });
  } catch (error) {
    console.error('Error fetching stories:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching stories'
    });
  }
};

// Get stories for a specific user
exports.getUserStories = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.userId || req.user.id;

    const stories = await Story.find({
      owner: userId,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    })
      .populate('owner', 'username firstName lastName')
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      stories
    });
  } catch (error) {
    console.error('Error fetching user stories:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user stories'
    });
  }
};

// Mark story as viewed
exports.viewStory = async (req, res) => {
  try {
    const { storyId } = req.params;
    const userId = req.user.userId || req.user.id;

    const story = await Story.findById(storyId);

    if (!story) {
      return res.status(404).json({
        success: false,
        message: 'Story not found'
      });
    }

    // Add viewer if not already viewed (convert to strings for proper comparison)
    const hasViewed = story.viewers.some(viewerId => viewerId.toString() === userId.toString());
    if (!hasViewed) {
      story.viewers.push(userId);
      await story.save();
    }

    res.status(200).json({
      success: true,
      message: 'Story viewed'
    });
  } catch (error) {
    console.error('Error viewing story:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while viewing story'
    });
  }
};

// Delete own story
exports.deleteStory = async (req, res) => {
  try {
    const { storyId } = req.params;
    const userId = req.user.userId || req.user.id;

    const story = await Story.findById(storyId);

    if (!story) {
      return res.status(404).json({
        success: false,
        message: 'Story not found'
      });
    }

    // Check ownership
    if (story.owner.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own stories'
      });
    }

    await Story.findByIdAndDelete(storyId);

    res.status(200).json({
      success: true,
      message: 'Story deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting story:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting story'
    });
  }
};

// Get story viewers
exports.getStoryViewers = async (req, res) => {
  try {
    const { storyId } = req.params;
    const userId = req.user.userId || req.user.id;

    const story = await Story.findById(storyId)
      .populate('viewers', 'username firstName lastName')
      .populate('owner', '_id');

    if (!story) {
      return res.status(404).json({
        success: false,
        message: 'Story not found'
      });
    }

    // Only owner can see viewers
    if (story.owner._id.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Only story owner can view viewers list'
      });
    }

    res.status(200).json({
      success: true,
      viewers: story.viewers,
      viewCount: story.viewers.length
    });
  } catch (error) {
    console.error('Error fetching story viewers:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching viewers'
    });
  }
};
