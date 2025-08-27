const FAQ = require('../models/FAQ.Model');
const User = require('../models/User.Model');

// Create a new FAQ
const createFAQ = async (req, res) => {
  try {
    const { question, question_emozi, answer, answer_emozi } = req.body;

    // Validate required fields
    if (!question || !question_emozi || !answer || !answer_emozi) {
      return res.status(400).json({
        success: false,
        message: 'Question, question emoji, answer, and answer emoji are required'
      });
    }

    const faq = new FAQ({
      question,
      question_emozi,
      answer,
      answer_emozi,
      CreateBy: req.user.user_id
    });

    await faq.save();

    res.status(201).json({
      success: true,
      message: 'FAQ created successfully',
      data: faq
    });
  } catch (error) {
    console.error('Error creating FAQ:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all FAQs with pagination and search
const getAllFAQs = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.$or = [
        { question: { $regex: search, $options: 'i' } },
        { answer: { $regex: search, $options: 'i' } },
        { question_emozi: { $regex: search, $options: 'i' } },
        { answer_emozi: { $regex: search, $options: 'i' } }
      ];
    }

    const faqs = await FAQ.find(query)
      .sort({ faq_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Manually populate user data
    const populatedFAQs = await Promise.all(faqs.map(async (faq) => {
      const creator = await User.findOne({ User_id: faq.CreateBy }, 'name email mobile');
      const updater = faq.UpdatedBy ? await User.findOne({ User_id: faq.UpdatedBy }, 'name email mobile') : null;

      return {
        ...faq.toObject(),
        CreateBy: creator,
        UpdatedBy: updater
      };
    }));

    const totalFAQs = await FAQ.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'FAQs retrieved successfully',
      data: populatedFAQs,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalFAQs / limit),
        totalItems: totalFAQs,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting FAQs:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get FAQ by ID
const getFAQById = async (req, res) => {
  try {
    const { id } = req.params;

    const faq = await FAQ.findOne({ 
      faq_id: parseInt(id), 
      Status: true 
    });

    if (!faq) {
      return res.status(404).json({
        success: false,
        message: 'FAQ not found'
      });
    }

    // Manually populate user data
    const creator = await User.findOne({ User_id: faq.CreateBy }, 'name email mobile');
    const updater = faq.UpdatedBy ? await User.findOne({ User_id: faq.UpdatedBy }, 'name email mobile') : null;

    const populatedFAQ = {
      ...faq.toObject(),
      CreateBy: creator,
      UpdatedBy: updater
    };

    res.status(200).json({
      success: true,
      message: 'FAQ retrieved successfully',
      data: populatedFAQ
    });
  } catch (error) {
    console.error('Error getting FAQ by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update FAQ
const updateFAQ = async (req, res) => {
  try {
    const { id, question, question_emozi, answer, answer_emozi } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'FAQ ID is required'
      });
    }

    const faq = await FAQ.findOne({ 
      faq_id: parseInt(id), 
      Status: true 
    });

    if (!faq) {
      return res.status(404).json({
        success: false,
        message: 'FAQ not found'
      });
    }

    const updateData = {
      ...(question && { question }),
      ...(question_emozi && { question_emozi }),
      ...(answer && { answer }),
      ...(answer_emozi && { answer_emozi }),
      UpdatedBy: req.user.user_id,
      UpdatedAt: new Date()
    };

    const updatedFAQ = await FAQ.findOneAndUpdate(
      { faq_id: parseInt(id) },
      updateData,
      { new: true }
    );

    // Manually populate user data
    const creator = await User.findOne({ User_id: updatedFAQ.CreateBy }, 'name email mobile');
    const updater = updatedFAQ.UpdatedBy ? await User.findOne({ User_id: updatedFAQ.UpdatedBy }, 'name email mobile') : null;

    const populatedUpdatedFAQ = {
      ...updatedFAQ.toObject(),
      CreateBy: creator,
      UpdatedBy: updater
    };

    res.status(200).json({
      success: true,
      message: 'FAQ updated successfully',
      data: populatedUpdatedFAQ
    });
  } catch (error) {
    console.error('Error updating FAQ:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createFAQ,
  getAllFAQs,
  getFAQById,
  updateFAQ
};
