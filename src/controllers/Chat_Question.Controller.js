const Chat_Question = require('../models/Chat_Question.Model');
const User = require('../models/User.Model');

// Helper function to populate Chat_Question relations
const populateChatQuestionRelations = async (question) => {
  const questionObj = question.toObject ? question.toObject() : question;

  // Fetch CreateBy user data
  if (question.CreateBy) {
    const createByUser = await User.findOne({ User_id: question.CreateBy });
    questionObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (question.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: question.UpdatedBy });
    questionObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return questionObj;
};

// Create a new chat question
const createChatQuestion = async (req, res) => {
  try {
    const {
      emozi,
      Question_text,
      Description,
      Status = true,
      expiryDate
    } = req.body;

    const questionData = {
      emozi,
      Question_text,
      Description,
      Status,
      expiryDate: new Date(expiryDate),
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const question = new Chat_Question(questionData);
    await question.save();

    res.status(201).json({
      success: true,
      message: 'Chat question created successfully',
      data: question
    });

  } catch (error) {
    console.error('Error creating chat question:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all chat questions
const getAllChatQuestions = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { Question_text: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } },
        { emozi: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    const questions = await Chat_Question.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    const total = await Chat_Question.countDocuments(query);

    const populatedQuestions = await Promise.all(questions.map(populateChatQuestionRelations));

    res.status(200).json({
      success: true,
      data: populatedQuestions,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching chat questions:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get chat question by ID
const getChatQuestionById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const question = await Chat_Question.findOne({ Question_id: id });

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Chat question not found'
      });
    }

    const populatedQuestion = await populateChatQuestionRelations(question);

    res.status(200).json({
      success: true,
      data: populatedQuestion
    });

  } catch (error) {
    console.error('Error fetching chat question:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update chat question
const updateChatQuestion = async (req, res) => {
  try {
    const { 
      id, 
      emozi,
      Question_text,
      Description, 
      Status,
      expiryDate
    } = req.body;

    // Check if question exists
    const existingQuestion = await Chat_Question.findOne({ Question_id: id });
    if (!existingQuestion) {
      return res.status(404).json({
        success: false,
        message: 'Chat question not found'
      });
    }

    const updateData = {
      ...req.body,
      expiryDate: expiryDate ? new Date(expiryDate) : undefined,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedQuestion = await Chat_Question.findOneAndUpdate(
      { Question_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    const populatedUpdatedQuestion = await populateChatQuestionRelations(updatedQuestion);

    res.status(200).json({
      success: true,
      message: 'Chat question updated successfully',
      data: populatedUpdatedQuestion
    });

  } catch (error) {
    console.error('Error updating chat question:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete chat question
const deleteChatQuestion = async (req, res) => {
  try {
    const { id } = req.params;

    const question = await Chat_Question.findOne({ Question_id: id });
    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Chat question not found'
      });
    }

    await Chat_Question.findOneAndDelete({ Question_id: id });

    res.status(200).json({
      success: true,
      message: 'Chat question deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting chat question:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete chat question (update status to false)
const softDeleteChatQuestion = async (req, res) => {
  try {
    const { id } = req.params;

    const question = await Chat_Question.findOne({ Question_id: id });
    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Chat question not found'
      });
    }

    const updatedQuestion = await Chat_Question.findOneAndUpdate(
      { Question_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    const populatedUpdatedQuestion = await populateChatQuestionRelations(updatedQuestion);

    res.status(200).json({
      success: true,
      message: 'Chat question deactivated successfully',
      data: populatedUpdatedQuestion
    });

  } catch (error) {
    console.error('Error deactivating chat question:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createChatQuestion,
  getAllChatQuestions,
  getChatQuestionById,
  updateChatQuestion,
  deleteChatQuestion,
  softDeleteChatQuestion
};
