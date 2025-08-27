const Chat_Question_with_Answer = require('../models/Chat_Question_with_Answer.Model');
const Chat_Question = require('../models/Chat_Question.Model');
const User = require('../models/User.Model');

// Helper function to populate Chat_Question_with_Answer relations
const populateChatQuestionWithAnswerRelations = async (questionAnswer) => {
  const questionAnswerObj = questionAnswer.toObject ? questionAnswer.toObject() : questionAnswer;

  // Fetch question data
  const question = await Chat_Question.findOne({ Question_id: questionAnswer.Question_id });
  questionAnswerObj.question = question ? { 
    Question_id: question.Question_id, 
    Question_text: question.Question_text, 
    emozi: question.emozi,
    Description: question.Description 
  } : null;

  // Fetch CreateBy user data
  if (questionAnswer.CreateBy) {
    const createByUser = await User.findOne({ User_id: questionAnswer.CreateBy });
    questionAnswerObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (questionAnswer.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: questionAnswer.UpdatedBy });
    questionAnswerObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return questionAnswerObj;
};

// Create a new chat question with answer
const createChatQuestionWithAnswer = async (req, res) => {
  try {
    const {
      Question_id,
      Answer_text,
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

    const questionAnswerData = {
      Question_id: Number(Question_id),
      Answer_text,
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const questionAnswer = new Chat_Question_with_Answer(questionAnswerData);
    await questionAnswer.save();

    res.status(201).json({
      success: true,
      message: 'Chat question with answer created successfully',
      data: questionAnswer
    });

  } catch (error) {
    console.error('Error creating chat question with answer:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all chat questions with answers
const getAllChatQuestionsWithAnswers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, Question_id } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { Answer_text: { $regex: search, $options: 'i' } }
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

    const questionAnswers = await Chat_Question_with_Answer.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    const total = await Chat_Question_with_Answer.countDocuments(query);

    const populatedQuestionAnswers = await Promise.all(questionAnswers.map(populateChatQuestionWithAnswerRelations));

    res.status(200).json({
      success: true,
      data: populatedQuestionAnswers,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching chat questions with answers:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get chat question with answer by ID
const getChatQuestionWithAnswerById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const questionAnswer = await Chat_Question_with_Answer.findOne({ Question_Answer_id: id });

    if (!questionAnswer) {
      return res.status(404).json({
        success: false,
        message: 'Chat question with answer not found'
      });
    }

    const populatedQuestionAnswer = await populateChatQuestionWithAnswerRelations(questionAnswer);

    res.status(200).json({
      success: true,
      data: populatedQuestionAnswer
    });

  } catch (error) {
    console.error('Error fetching chat question with answer:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update chat question with answer
const updateChatQuestionWithAnswer = async (req, res) => {
  try {
    const { 
      id, 
      Question_id,
      Answer_text,
      Status 
    } = req.body;

    // Check if question answer exists
    const existingQuestionAnswer = await Chat_Question_with_Answer.findOne({ Question_Answer_id: id });
    if (!existingQuestionAnswer) {
      return res.status(404).json({
        success: false,
        message: 'Chat question with answer not found'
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

    const updateData = {
      ...req.body,
      Question_id: Question_id ? Number(Question_id) : undefined,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedQuestionAnswer = await Chat_Question_with_Answer.findOneAndUpdate(
      { Question_Answer_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    const populatedUpdatedQuestionAnswer = await populateChatQuestionWithAnswerRelations(updatedQuestionAnswer);

    res.status(200).json({
      success: true,
      message: 'Chat question with answer updated successfully',
      data: populatedUpdatedQuestionAnswer
    });

  } catch (error) {
    console.error('Error updating chat question with answer:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete chat question with answer
const deleteChatQuestionWithAnswer = async (req, res) => {
  try {
    const { id } = req.params;

    const questionAnswer = await Chat_Question_with_Answer.findOne({ Question_Answer_id: id });
    if (!questionAnswer) {
      return res.status(404).json({
        success: false,
        message: 'Chat question with answer not found'
      });
    }

    await Chat_Question_with_Answer.findOneAndDelete({ Question_Answer_id: id });

    res.status(200).json({
      success: true,
      message: 'Chat question with answer deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting chat question with answer:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete chat question with answer (update status to false)
const softDeleteChatQuestionWithAnswer = async (req, res) => {
  try {
    const { id } = req.params;

    const questionAnswer = await Chat_Question_with_Answer.findOne({ Question_Answer_id: id });
    if (!questionAnswer) {
      return res.status(404).json({
        success: false,
        message: 'Chat question with answer not found'
      });
    }

    const updatedQuestionAnswer = await Chat_Question_with_Answer.findOneAndUpdate(
      { Question_Answer_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    const populatedUpdatedQuestionAnswer = await populateChatQuestionWithAnswerRelations(updatedQuestionAnswer);

    res.status(200).json({
      success: true,
      message: 'Chat question with answer deactivated successfully',
      data: populatedUpdatedQuestionAnswer
    });

  } catch (error) {
    console.error('Error deactivating chat question with answer:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createChatQuestionWithAnswer,
  getAllChatQuestionsWithAnswers,
  getChatQuestionWithAnswerById,
  updateChatQuestionWithAnswer,
  deleteChatQuestionWithAnswer,
  softDeleteChatQuestionWithAnswer
};
