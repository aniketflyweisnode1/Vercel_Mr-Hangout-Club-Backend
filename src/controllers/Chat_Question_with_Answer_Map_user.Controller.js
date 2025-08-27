const Chat_Question_with_Answer_Map_user = require('../models/Chat_Question_with_Answer_Map_user.Model');
const Chat_Question = require('../models/Chat_Question.Model');
const Chat_Question_with_Answer = require('../models/Chat_Question_with_Answer.Model');
const User = require('../models/User.Model');

// Helper function to populate Chat_Question_with_Answer_Map_user relations
const populateChatQuestionWithAnswerMapUserRelations = async (questionAnswerMapUser) => {
  const questionAnswerMapUserObj = questionAnswerMapUser.toObject ? questionAnswerMapUser.toObject() : questionAnswerMapUser;

  // Fetch question data
  const question = await Chat_Question.findOne({ Question_id: questionAnswerMapUser.Question_id });
  questionAnswerMapUserObj.question = question ? { 
    Question_id: question.Question_id, 
    Question_text: question.Question_text, 
    emozi: question.emozi,
    Description: question.Description 
  } : null;

  // Fetch question answer data
  const questionAnswer = await Chat_Question_with_Answer.findOne({ Question_Answer_id: questionAnswerMapUser.Chat_Question_with_Answer_id });
  questionAnswerMapUserObj.questionAnswer = questionAnswer ? { 
    Question_Answer_id: questionAnswer.Question_Answer_id, 
    Answer_text: questionAnswer.Answer_text 
  } : null;

  // Fetch user data
  const user = await User.findOne({ User_id: questionAnswerMapUser.For_user_id });
  questionAnswerMapUserObj.user = user ? { 
    User_id: user.User_id, 
    name: user.name, 
    email: user.email 
  } : null;

  // Fetch CreateBy user data
  if (questionAnswerMapUser.CreateBy) {
    const createByUser = await User.findOne({ User_id: questionAnswerMapUser.CreateBy });
    questionAnswerMapUserObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (questionAnswerMapUser.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: questionAnswerMapUser.UpdatedBy });
    questionAnswerMapUserObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return questionAnswerMapUserObj;
};

// Create a new chat question with answer map user
const createChatQuestionWithAnswerMapUser = async (req, res) => {
  try {
    const {
      Question_id,
      Chat_Question_with_Answer_id,
      For_user_id,
      For_Chat_id,
      Status = true
    } = req.body;

    // Validate Question_id
    const question = await Chat_Question.findOne({ 
      Question_id: Question_id, 
      Status: true 
    });
    if (!question) {
      return res.status(400).json({
        success: false,
        message: 'Chat question not found'
      });
    }

    // Validate Chat_Question_with_Answer_id
    const questionAnswer = await Chat_Question_with_Answer.findOne({ 
      Question_Answer_id: Chat_Question_with_Answer_id, 
      Status: true 
    });
    if (!questionAnswer) {
      return res.status(400).json({
        success: false,
        message: 'Chat question with answer not found'
      });
    }

    // Validate For_user_id
    const user = await User.findOne({ 
      User_id: For_user_id, 
      Status: true 
    });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if mapping already exists
    const existingMapping = await Chat_Question_with_Answer_Map_user.findOne({ 
      Question_id: Question_id, 
      Chat_Question_with_Answer_id: Chat_Question_with_Answer_id,
      For_user_id: For_user_id,
      For_Chat_id: For_Chat_id
    });
    if (existingMapping) {
      return res.status(400).json({
        success: false,
        message: 'Chat question with answer mapping for this user and chat already exists'
      });
    }

    const questionAnswerMapUserData = {
      Question_id: Number(Question_id),
      Chat_Question_with_Answer_id: Number(Chat_Question_with_Answer_id),
      For_user_id: Number(For_user_id),
      For_Chat_id,
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const questionAnswerMapUser = new Chat_Question_with_Answer_Map_user(questionAnswerMapUserData);
    await questionAnswerMapUser.save();

    res.status(201).json({
      success: true,
      message: 'Chat question with answer mapping created successfully',
      data: questionAnswerMapUser
    });

  } catch (error) {
    console.error('Error creating chat question with answer mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all chat questions with answer map users
const getAllChatQuestionsWithAnswerMapUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, Question_id, Chat_Question_with_Answer_id, For_user_id, For_Chat_id } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { For_Chat_id: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // Question_id filter
    if (Question_id) {
      query.Question_id = Number(Question_id);
    }

    // Chat_Question_with_Answer_id filter
    if (Chat_Question_with_Answer_id) {
      query.Chat_Question_with_Answer_id = Number(Chat_Question_with_Answer_id);
    }

    // For_user_id filter
    if (For_user_id) {
      query.For_user_id = Number(For_user_id);
    }

    // For_Chat_id filter
    if (For_Chat_id) {
      query.For_Chat_id = For_Chat_id;
    }

    const questionAnswerMapUsers = await Chat_Question_with_Answer_Map_user.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    const total = await Chat_Question_with_Answer_Map_user.countDocuments(query);

    const populatedQuestionAnswerMapUsers = await Promise.all(questionAnswerMapUsers.map(populateChatQuestionWithAnswerMapUserRelations));

    res.status(200).json({
      success: true,
      data: populatedQuestionAnswerMapUsers,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching chat questions with answer mappings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get chat question with answer map user by ID
const getChatQuestionWithAnswerMapUserById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const questionAnswerMapUser = await Chat_Question_with_Answer_Map_user.findOne({ Question_with_Answer_Map_user_id: id });

    if (!questionAnswerMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Chat question with answer mapping not found'
      });
    }

    const populatedQuestionAnswerMapUser = await populateChatQuestionWithAnswerMapUserRelations(questionAnswerMapUser);

    res.status(200).json({
      success: true,
      data: populatedQuestionAnswerMapUser
    });

  } catch (error) {
    console.error('Error fetching chat question with answer mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update chat question with answer map user
const updateChatQuestionWithAnswerMapUser = async (req, res) => {
  try {
    const { 
      id, 
      Question_id,
      Chat_Question_with_Answer_id,
      For_user_id,
      For_Chat_id,
      Status 
    } = req.body;

    // Check if question answer map user exists
    const existingQuestionAnswerMapUser = await Chat_Question_with_Answer_Map_user.findOne({ Question_with_Answer_Map_user_id: id });
    if (!existingQuestionAnswerMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Chat question with answer mapping not found'
      });
    }

    // Validate Question_id if provided
    if (Question_id) {
      const question = await Chat_Question.findOne({ 
        Question_id: parseInt(Question_id), 
        Status: true 
      });
      if (!question) {
        return res.status(400).json({
          success: false,
          message: 'Chat question not found'
        });
      }
    }

    // Validate Chat_Question_with_Answer_id if provided
    if (Chat_Question_with_Answer_id) {
      const questionAnswer = await Chat_Question_with_Answer.findOne({ 
        Question_Answer_id: parseInt(Chat_Question_with_Answer_id), 
        Status: true 
      });
      if (!questionAnswer) {
        return res.status(400).json({
          success: false,
          message: 'Chat question with answer not found'
        });
      }
    }

    // Validate For_user_id if provided
    if (For_user_id) {
      const user = await User.findOne({ 
        User_id: parseInt(For_user_id), 
        Status: true 
      });
      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'User not found'
        });
      }
    }

    const updateData = {
      ...req.body,
      Question_id: Question_id ? Number(Question_id) : undefined,
      Chat_Question_with_Answer_id: Chat_Question_with_Answer_id ? Number(Chat_Question_with_Answer_id) : undefined,
      For_user_id: For_user_id ? Number(For_user_id) : undefined,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedQuestionAnswerMapUser = await Chat_Question_with_Answer_Map_user.findOneAndUpdate(
      { Question_with_Answer_Map_user_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    const populatedUpdatedQuestionAnswerMapUser = await populateChatQuestionWithAnswerMapUserRelations(updatedQuestionAnswerMapUser);

    res.status(200).json({
      success: true,
      message: 'Chat question with answer mapping updated successfully',
      data: populatedUpdatedQuestionAnswerMapUser
    });

  } catch (error) {
    console.error('Error updating chat question with answer mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete chat question with answer map user
const deleteChatQuestionWithAnswerMapUser = async (req, res) => {
  try {
    const { id } = req.params;

    const questionAnswerMapUser = await Chat_Question_with_Answer_Map_user.findOne({ Question_with_Answer_Map_user_id: id });
    if (!questionAnswerMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Chat question with answer mapping not found'
      });
    }

    await Chat_Question_with_Answer_Map_user.findOneAndDelete({ Question_with_Answer_Map_user_id: id });

    res.status(200).json({
      success: true,
      message: 'Chat question with answer mapping deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting chat question with answer mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete chat question with answer map user (update status to false)
const softDeleteChatQuestionWithAnswerMapUser = async (req, res) => {
  try {
    const { id } = req.params;

    const questionAnswerMapUser = await Chat_Question_with_Answer_Map_user.findOne({ Question_with_Answer_Map_user_id: id });
    if (!questionAnswerMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Chat question with answer mapping not found'
      });
    }

    const updatedQuestionAnswerMapUser = await Chat_Question_with_Answer_Map_user.findOneAndUpdate(
      { Question_with_Answer_Map_user_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    const populatedUpdatedQuestionAnswerMapUser = await populateChatQuestionWithAnswerMapUserRelations(updatedQuestionAnswerMapUser);

    res.status(200).json({
      success: true,
      message: 'Chat question with answer mapping deactivated successfully',
      data: populatedUpdatedQuestionAnswerMapUser
    });

  } catch (error) {
    console.error('Error deactivating chat question with answer mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createChatQuestionWithAnswerMapUser,
  getAllChatQuestionsWithAnswerMapUsers,
  getChatQuestionWithAnswerMapUserById,
  updateChatQuestionWithAnswerMapUser,
  deleteChatQuestionWithAnswerMapUser,
  softDeleteChatQuestionWithAnswerMapUser
};
