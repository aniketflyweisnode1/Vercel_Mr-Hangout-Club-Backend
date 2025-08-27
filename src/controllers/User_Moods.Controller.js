const User_Moods = require('../models/User_Moods.Model');
const User = require('../models/User.Model');

// Helper function to populate User_Moods relations
const populateUserMoodsRelations = async (userMood) => {
  const userMoodObj = userMood.toObject ? userMood.toObject() : userMood;
  
  // Fetch CreateBy user data
  if (userMood.CreateBy) {
    const createByUser = await User.findOne({ User_id: userMood.CreateBy });
    userMoodObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }
  
  // Fetch UpdatedBy user data
  if (userMood.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: userMood.UpdatedBy });
    userMoodObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }
  
  return userMoodObj;
};

// Create a new user mood
const createUserMood = async (req, res) => {
  try {
    const {
      emozi,
      title,
      offer_text,
      Description,
      Status = true
    } = req.body;

    const userMoodData = {
      emozi,
      title,
      offer_text,
      Description,
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const userMood = new User_Moods(userMoodData);
    await userMood.save();

    res.status(201).json({
      success: true,
      message: 'User mood created successfully',
      data: userMood
    });

  } catch (error) {
    console.error('Error creating user mood:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all user moods
const getAllUserMoods = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { emozi: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
        { offer_text: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    const userMoods = await User_Moods.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const userMoodsWithRelations = await Promise.all(userMoods.map(populateUserMoodsRelations));

    const total = await User_Moods.countDocuments(query);

    res.status(200).json({
      success: true,
      data: userMoodsWithRelations,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching user moods:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get user mood by ID
const getUserMoodById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const userMood = await User_Moods.findOne({ User_Moods_id: id });

    if (!userMood) {
      return res.status(404).json({
        success: false,
        message: 'User mood not found'
      });
    }

    // Populate relations manually
    const userMoodWithRelations = await populateUserMoodsRelations(userMood);

    res.status(200).json({
      success: true,
      data: userMoodWithRelations
    });

  } catch (error) {
    console.error('Error fetching user mood:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update user mood
const updateUserMood = async (req, res) => {
  try {
    const { 
      id, 
      emozi,
      title,
      offer_text,
      Description, 
      Status 
    } = req.body;

    // Check if user mood exists
    const existingUserMood = await User_Moods.findOne({ User_Moods_id: id });
    if (!existingUserMood) {
      return res.status(404).json({
        success: false,
        message: 'User mood not found'
      });
    }

    const updateData = {
      ...req.body,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedUserMood = await User_Moods.findOneAndUpdate(
      { User_Moods_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const userMoodWithRelations = await populateUserMoodsRelations(updatedUserMood);

    res.status(200).json({
      success: true,
      message: 'User mood updated successfully',
      data: userMoodWithRelations
    });

  } catch (error) {
    console.error('Error updating user mood:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete user mood
const deleteUserMood = async (req, res) => {
  try {
    const { id } = req.params;

    const userMood = await User_Moods.findOne({ User_Moods_id: id });
    if (!userMood) {
      return res.status(404).json({
        success: false,
        message: 'User mood not found'
      });
    }

    await User_Moods.findOneAndDelete({ User_Moods_id: id });

    res.status(200).json({
      success: true,
      message: 'User mood deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting user mood:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete user mood (update status to false)
const softDeleteUserMood = async (req, res) => {
  try {
    const { id } = req.params;

    const userMood = await User_Moods.findOne({ User_Moods_id: id });
    if (!userMood) {
      return res.status(404).json({
        success: false,
        message: 'User mood not found'
      });
    }

    const updatedUserMood = await User_Moods.findOneAndUpdate(
      { User_Moods_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    // Populate relations manually
    const userMoodWithRelations = await populateUserMoodsRelations(updatedUserMood);

    res.status(200).json({
      success: true,
      message: 'User mood deactivated successfully',
      data: userMoodWithRelations
    });

  } catch (error) {
    console.error('Error deactivating user mood:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createUserMood,
  getAllUserMoods,
  getUserMoodById,
  updateUserMood,
  deleteUserMood,
  softDeleteUserMood
};
