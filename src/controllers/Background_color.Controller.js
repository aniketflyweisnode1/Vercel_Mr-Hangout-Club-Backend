const Background_color = require('../models/Background_color.Model');
const User = require('../models/User.Model');

// Helper function to populate user data
const populateUserData = async (data) => {
  if (data.CreateBy) {
    const createByUser = await User.findOne({ User_id: data.CreateBy });
    data.CreateBy = createByUser ? {
      User_id: createByUser.User_id,
      name: createByUser.name,
      email: createByUser.email
    } : null;
  }
  if (data.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: data.UpdatedBy });
    data.UpdatedBy = updatedByUser ? {
      User_id: updatedByUser.User_id,
      name: updatedByUser.name,
      email: updatedByUser.email
    } : null;
  }
  return data;
};

// Create new background color
const createBackgroundColor = async (req, res) => {
  try {
    const {
      Color_name,
      Color_Code,
      Status = true
    } = req.body;

    const backgroundColorData = {
      Color_name: Color_name.trim(),
      Color_Code: Color_Code.trim(),
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const backgroundColor = new Background_color(backgroundColorData);
    await backgroundColor.save();

    // Populate user data
    const populatedData = await populateUserData(backgroundColor.toObject());

    res.status(201).json({
      success: true,
      message: 'Background color created successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error creating background color:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all background colors with search and pagination
const getAllBackgroundColors = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    if (search) {
      query.$or = [
        { Color_name: { $regex: search, $options: 'i' } },
        { Color_Code: { $regex: search, $options: 'i' } }
      ];
    }

    const backgroundColors = await Background_color.find(query)
      .sort({ CreateAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Background_color.countDocuments(query);

    // Populate user data for each background color
    const populatedBackgroundColors = await Promise.all(
      backgroundColors.map(async (backgroundColor) => {
        return await populateUserData(backgroundColor.toObject());
      })
    );

    res.status(200).json({
      success: true,
      message: 'Background colors retrieved successfully',
      data: populatedBackgroundColors,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error retrieving background colors:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get background color by ID
const getBackgroundColorById = async (req, res) => {
  try {
    const { id } = req.params;
    const backgroundColor = await Background_color.findOne({ 
      Background_color_id: parseInt(id),
      Status: true 
    });

    if (!backgroundColor) {
      return res.status(404).json({
        success: false,
        message: 'Background color not found'
      });
    }

    // Populate user data
    const populatedData = await populateUserData(backgroundColor.toObject());

    res.status(200).json({
      success: true,
      message: 'Background color retrieved successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error retrieving background color:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update background color
const updateBackgroundColor = async (req, res) => {
  try {
    const { id } = req.body;
    const updateData = { ...req.body };
    delete updateData.id;

    // Add UpdatedBy and UpdatedAt
    updateData.UpdatedBy = req.user?.user_id || null;
    updateData.UpdatedAt = new Date();

    const backgroundColor = await Background_color.findOneAndUpdate(
      { Background_color_id: parseInt(id), Status: true },
      updateData,
      { new: true }
    );

    if (!backgroundColor) {
      return res.status(404).json({
        success: false,
        message: 'Background color not found'
      });
    }

    // Populate user data
    const populatedData = await populateUserData(backgroundColor.toObject());

    res.status(200).json({
      success: true,
      message: 'Background color updated successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error updating background color:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get background colors by astrologer ID (assuming astrologer is a user with specific role)
const getBackgroundColorsByAstrologerId = async (req, res) => {
  try {
    const { astrologer_id } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    // First verify if the user is an astrologer
    const astrologer = await User.findOne({ 
      User_id: parseInt(astrologer_id),
      Status: true 
    });

    if (!astrologer) {
      return res.status(404).json({
        success: false,
        message: 'Astrologer not found'
      });
    }

    // Get background colors created by this astrologer
    const backgroundColors = await Background_color.find({
      CreateBy: parseInt(astrologer_id),
      Status: true
    })
      .sort({ CreateAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Background_color.countDocuments({
      CreateBy: parseInt(astrologer_id),
      Status: true
    });

    // Populate user data for each background color
    const populatedBackgroundColors = await Promise.all(
      backgroundColors.map(async (backgroundColor) => {
        return await populateUserData(backgroundColor.toObject());
      })
    );

    res.status(200).json({
      success: true,
      message: 'Background colors retrieved successfully',
      data: populatedBackgroundColors,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error retrieving background colors by astrologer:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get background colors by authenticated user
const getBackgroundColorsByAuth = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;
    const userId = req.user?.user_id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    // Get background colors created by the authenticated user
    const backgroundColors = await Background_color.find({
      CreateBy: userId,
      Status: true
    })
      .sort({ CreateAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Background_color.countDocuments({
      CreateBy: userId,
      Status: true
    });

    // Populate user data for each background color
    const populatedBackgroundColors = await Promise.all(
      backgroundColors.map(async (backgroundColor) => {
        return await populateUserData(backgroundColor.toObject());
      })
    );

    res.status(200).json({
      success: true,
      message: 'Background colors retrieved successfully',
      data: populatedBackgroundColors,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error retrieving background colors by auth:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createBackgroundColor,
  getAllBackgroundColors,
  getBackgroundColorById,
  updateBackgroundColor,
  getBackgroundColorsByAstrologerId,
  getBackgroundColorsByAuth
};
