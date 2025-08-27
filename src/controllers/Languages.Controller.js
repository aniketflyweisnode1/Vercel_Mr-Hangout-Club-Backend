const Languages = require('../models/Languages.Model');

// Create new language
const createLanguage = async (req, res) => {
  try {
    const { emozi, Languages, Description } = req.body;
    const userId = req.user.user_id;

    const newLanguage = new Languages({
      emozi,
      Languages,
      Description,
      CreateBy: userId
    });

    const savedLanguage = await newLanguage.save();

    res.status(201).json({
      success: true,
      message: 'Language created successfully',
      data: savedLanguage
    });
  } catch (error) {
    console.error('Error creating language:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update language
const updateLanguage = async (req, res) => {
  try {
    const { Languages_id, ...updateData } = req.body;
    const userId = req.user.user_id;

    if (!Languages_id) {
      return res.status(400).json({
        success: false,
        message: 'Languages_id is required in request body'
      });
    }

    updateData.UpdatedBy = userId;

    const updatedLanguage = await Languages.findOneAndUpdate(
      { Languages_id: parseInt(Languages_id) },
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedLanguage) {
      return res.status(404).json({
        success: false,
        message: 'Language not found'
      });
    }

    res.json({
      success: true,
      message: 'Language updated successfully',
      data: updatedLanguage
    });
  } catch (error) {
    console.error('Error updating language:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get language by ID
const getLanguageById = async (req, res) => {
  try {
    const { id } = req.params;

    const language = await Languages.findOne({ 
      Languages_id: parseInt(id),
      Status: true 
    });

    if (!language) {
      return res.status(404).json({
        success: false,
        message: 'Language not found'
      });
    }

    res.json({
      success: true,
      data: language
    });
  } catch (error) {
    console.error('Error getting language by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all languages
const getAllLanguages = async (req, res) => {
  try {
    const languages = await Languages.find({ Status: true }).sort({ CreateAt: -1 });

    res.json({
      success: true,
      data: languages
    });
  } catch (error) {
    console.error('Error getting all languages:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createLanguage,
  updateLanguage,
  getLanguageById,
  getAllLanguages
};
