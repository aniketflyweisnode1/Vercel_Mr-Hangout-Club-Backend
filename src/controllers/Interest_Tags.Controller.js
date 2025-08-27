const Interest_Tags = require('../models/Interest_Tags.Model');

// Create new interest tag
const createInterestTag = async (req, res) => {
  try {
    const { Interest_Name, emozi, Description } = req.body;
    const userId = req.user.user_id;

    const newInterestTag = new Interest_Tags({
      Interest_Name,
      emozi,
      Description,
      CreateBy: userId
    });

    const savedInterestTag = await newInterestTag.save();

    res.status(201).json({
      success: true,
      message: 'Interest tag created successfully',
      data: savedInterestTag
    });
  } catch (error) {
    console.error('Error creating interest tag:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update interest tag
const updateInterestTag = async (req, res) => {
  try {
    const { Interest_Tags_id, ...updateData } = req.body;
    const userId = req.user.user_id;

    if (!Interest_Tags_id) {
      return res.status(400).json({
        success: false,
        message: 'Interest_Tags_id is required in request body'
      });
    }

    updateData.UpdatedBy = userId;

    const updatedInterestTag = await Interest_Tags.findOneAndUpdate(
      { Interest_Tags_id: parseInt(Interest_Tags_id) },
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedInterestTag) {
      return res.status(404).json({
        success: false,
        message: 'Interest tag not found'
      });
    }

    res.json({
      success: true,
      message: 'Interest tag updated successfully',
      data: updatedInterestTag
    });
  } catch (error) {
    console.error('Error updating interest tag:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get interest tag by ID
const getInterestTagById = async (req, res) => {
  try {
    const { id } = req.params;

    const interestTag = await Interest_Tags.findOne({ 
      Interest_Tags_id: parseInt(id),
      Status: true 
    });

    if (!interestTag) {
      return res.status(404).json({
        success: false,
        message: 'Interest tag not found'
      });
    }

    res.json({
      success: true,
      data: interestTag
    });
  } catch (error) {
    console.error('Error getting interest tag by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all interest tags
const getAllInterestTags = async (req, res) => {
  try {
    const interestTags = await Interest_Tags.find({ Status: true }).sort({ CreateAt: -1 });

    res.json({
      success: true,
      data: interestTags
    });
  } catch (error) {
    console.error('Error getting all interest tags:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createInterestTag,
  updateInterestTag,
  getInterestTagById,
  getAllInterestTags
};
