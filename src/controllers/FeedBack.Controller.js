const FeedBack = require('../models/FeedBack.Model');
const User = require('../models/User.Model');

// Helper function to populate FeedBack relations
const populateFeedBackRelations = async (feedback) => {
  const feedbackObj = feedback.toObject ? feedback.toObject() : feedback;

  // Fetch user data
  const user = await User.findOne({ User_id: feedback.user_id });
  feedbackObj.user = user ? { name: user.name, email: user.email } : null;

  // Fetch feedbackBy user data
  const feedbackByUser = await User.findOne({ User_id: feedback.feedbackBy_id });
  feedbackObj.feedbackByUser = feedbackByUser ? { name: feedbackByUser.name, email: feedbackByUser.email } : null;

  // Fetch CreateBy user data
  if (feedback.CreateBy) {
    const createByUser = await User.findOne({ User_id: feedback.CreateBy });
    feedbackObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (feedback.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: feedback.UpdatedBy });
    feedbackObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return feedbackObj;
};

// Create new feedback
const createFeedBack = async (req, res) => {
  try {
    const { emozi, reteing, feedbackFor, feedbackBy_id, Description, expiryDate } = req.body;
    const userId = req.user.user_id;

    // Validate user_id exists
    const user = await User.findOne({ User_id: parseInt(userId), Status: true });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    // Validate feedbackBy_id exists
    const feedbackByUser = await User.findOne({ User_id: parseInt(feedbackBy_id), Status: true });
    if (!feedbackByUser) {
      return res.status(400).json({
        success: false,
        message: 'Feedback by user not found'
      });
    }

    const newFeedBack = new FeedBack({
      emozi,
      reteing: parseInt(reteing),
      user_id: parseInt(userId),
      feedbackFor,
      feedbackBy_id: parseInt(feedbackBy_id),
      Description,
      CreateBy: userId
    });

    const savedFeedBack = await newFeedBack.save();

    // Populate relations manually
    const feedbackWithRelations = await populateFeedBackRelations(savedFeedBack);

    res.status(201).json({
      success: true,
      message: 'Feedback created successfully',
      data: feedbackWithRelations
    });
  } catch (error) {
    console.error('Error creating feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update feedback
const updateFeedBack = async (req, res) => {
  try {
    const { FeedBack_id, ...updateData } = req.body;
    const userId = req.user.user_id;

    if (!FeedBack_id) {
      return res.status(400).json({
        success: false,
        message: 'FeedBack_id is required in request body'
      });
    }

    // Check if feedback exists
    const existingFeedBack = await FeedBack.findOne({ FeedBack_id: parseInt(FeedBack_id) });
    if (!existingFeedBack) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      });
    }

    updateData.UpdatedBy = userId;

    // Validate user_id if provided
    if (updateData.user_id) {
      const user = await User.findOne({ User_id: parseInt(updateData.user_id), Status: true });
      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'User not found'
        });
      }
      updateData.user_id = parseInt(updateData.user_id);
    }

    // Validate feedbackBy_id if provided
    if (updateData.feedbackBy_id) {
      const feedbackByUser = await User.findOne({ User_id: parseInt(updateData.feedbackBy_id), Status: true });
      if (!feedbackByUser) {
        return res.status(400).json({
          success: false,
          message: 'Feedback by user not found'
        });
      }
      updateData.feedbackBy_id = parseInt(updateData.feedbackBy_id);
    }

    // Handle reteing conversion
    if (updateData.reteing) {
      updateData.reteing = parseInt(updateData.reteing);
    }

    // Handle expiryDate conversion
    if (updateData.expiryDate) {
      updateData.expiryDate = new Date(updateData.expiryDate);
    }

    const updatedFeedBack = await FeedBack.findOneAndUpdate(
      { FeedBack_id: parseInt(FeedBack_id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const feedbackWithRelations = await populateFeedBackRelations(updatedFeedBack);

    res.json({
      success: true,
      message: 'Feedback updated successfully',
      data: feedbackWithRelations
    });
  } catch (error) {
    console.error('Error updating feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get feedback by ID
const getFeedBackById = async (req, res) => {
  try {
    const { id } = req.params;

    const feedback = await FeedBack.findOne({ 
      FeedBack_id: parseInt(id),
      Status: true 
    });

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      });
    }

    // Populate relations manually
    const feedbackWithRelations = await populateFeedBackRelations(feedback);

    res.json({
      success: true,
      data: feedbackWithRelations
    });
  } catch (error) {
    console.error('Error getting feedback by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all feedback
const getAllFeedBack = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, feedbackFor, user_id } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { Description: { $regex: search, $options: 'i' } },
        { emozi: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // Feedback for filter
    if (feedbackFor) {
      query.feedbackFor = feedbackFor;
    }

    // User filter
    if (user_id) {
      query.user_id = parseInt(user_id);
    }

    const feedbacks = await FeedBack.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const feedbacksWithRelations = await Promise.all(feedbacks.map(populateFeedBackRelations));

    const total = await FeedBack.countDocuments(query);

    res.status(200).json({
      success: true,
      data: feedbacksWithRelations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error getting all feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createFeedBack,
  updateFeedBack,
  getFeedBackById,
  getAllFeedBack
};
