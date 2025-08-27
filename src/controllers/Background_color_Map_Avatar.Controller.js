const Background_color_Map_Avatar = require('../models/Background_color_Map_Avatar.Model');
const Background_color = require('../models/Background_color.Model');
const Avatars = require('../models/Avatars.Model');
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

// Helper function to populate related data
const populateRelatedData = async (data) => {
  if (data.Background_color_id) {
    const backgroundColor = await Background_color.findOne({ Background_color_id: data.Background_color_id });
    data.Background_color = backgroundColor ? {
      Background_color_id: backgroundColor.Background_color_id,
      Color_name: backgroundColor.Color_name,
      Color_Code: backgroundColor.Color_Code
    } : null;
  }
  if (data.Avatar_id) {
    const avatar = await Avatars.findOne({ Avatars_id: data.Avatar_id });
    data.Avatar = avatar ? {
      Avatars_id: avatar.Avatars_id,
      Avatars_img: avatar.Avatars_img,
      emozi: avatar.emozi,
      Description: avatar.Description
    } : null;
  }
  return data;
};

// Create new background color map avatar
const createBackgroundColorMapAvatar = async (req, res) => {
  try {
    const {
      Background_color_id,
      Avatar_id,
      Status = true
    } = req.body;

    // Validate that background color exists
    const backgroundColor = await Background_color.findOne({ 
      Background_color_id: parseInt(Background_color_id),
      Status: true 
    });
    if (!backgroundColor) {
      return res.status(400).json({
        success: false,
        message: 'Background color not found'
      });
    }

    // Validate that avatar exists
    const avatar = await Avatars.findOne({ 
      Avatars_id: parseInt(Avatar_id),
      Status: true 
    });
    if (!avatar) {
      return res.status(400).json({
        success: false,
        message: 'Avatar not found'
      });
    }

    // Check if mapping already exists
    const existingMapping = await Background_color_Map_Avatar.findOne({
      Background_color_id: parseInt(Background_color_id),
      Avatar_id: parseInt(Avatar_id),
      Status: true
    });
    if (existingMapping) {
      return res.status(400).json({
        success: false,
        message: 'Mapping already exists for this background color and avatar'
      });
    }

    const backgroundColorMapAvatarData = {
      Background_color_id: parseInt(Background_color_id),
      Avatar_id: parseInt(Avatar_id),
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const backgroundColorMapAvatar = new Background_color_Map_Avatar(backgroundColorMapAvatarData);
    await backgroundColorMapAvatar.save();

    // Populate user data and related data
    let populatedData = await populateUserData(backgroundColorMapAvatar.toObject());
    populatedData = await populateRelatedData(populatedData);

    res.status(201).json({
      success: true,
      message: 'Background color map avatar created successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error creating background color map avatar:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all background color map avatars with search and pagination
const getAllBackgroundColorMapAvatars = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    if (search) {
      // Search by background color name or avatar description
      const backgroundColors = await Background_color.find({
        Color_name: { $regex: search, $options: 'i' },
        Status: true
      });
      const avatars = await Avatars.find({
        Description: { $regex: search, $options: 'i' },
        Status: true
      });

      const backgroundColorIds = backgroundColors.map(bc => bc.Background_color_id);
      const avatarIds = avatars.map(avatar => avatar.Avatars_id);

      query.$or = [
        { Background_color_id: { $in: backgroundColorIds } },
        { Avatar_id: { $in: avatarIds } }
      ];
    }

    const backgroundColorMapAvatars = await Background_color_Map_Avatar.find(query)
      .sort({ CreateAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Background_color_Map_Avatar.countDocuments(query);

    // Populate user data and related data for each mapping
    const populatedMappings = await Promise.all(
      backgroundColorMapAvatars.map(async (mapping) => {
        let populatedData = await populateUserData(mapping.toObject());
        populatedData = await populateRelatedData(populatedData);
        return populatedData;
      })
    );

    res.status(200).json({
      success: true,
      message: 'Background color map avatars retrieved successfully',
      data: populatedMappings,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error retrieving background color map avatars:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get background color map avatar by ID
const getBackgroundColorMapAvatarById = async (req, res) => {
  try {
    const { id } = req.params;
    const backgroundColorMapAvatar = await Background_color_Map_Avatar.findOne({ 
      Background_color_Map_Avatar_id: parseInt(id),
      Status: true 
    });

    if (!backgroundColorMapAvatar) {
      return res.status(404).json({
        success: false,
        message: 'Background color map avatar not found'
      });
    }

    // Populate user data and related data
    let populatedData = await populateUserData(backgroundColorMapAvatar.toObject());
    populatedData = await populateRelatedData(populatedData);

    res.status(200).json({
      success: true,
      message: 'Background color map avatar retrieved successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error retrieving background color map avatar:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update background color map avatar
const updateBackgroundColorMapAvatar = async (req, res) => {
  try {
    const { id } = req.body;
    const updateData = { ...req.body };
    delete updateData.id;

    // Validate background color if provided
    if (updateData.Background_color_id) {
      const backgroundColor = await Background_color.findOne({ 
        Background_color_id: parseInt(updateData.Background_color_id),
        Status: true 
      });
      if (!backgroundColor) {
        return res.status(400).json({
          success: false,
          message: 'Background color not found'
        });
      }
      updateData.Background_color_id = parseInt(updateData.Background_color_id);
    }

    // Validate avatar if provided
    if (updateData.Avatar_id) {
      const avatar = await Avatars.findOne({ 
        Avatars_id: parseInt(updateData.Avatar_id),
        Status: true 
      });
      if (!avatar) {
        return res.status(400).json({
          success: false,
          message: 'Avatar not found'
        });
      }
      updateData.Avatar_id = parseInt(updateData.Avatar_id);
    }

    // Check for duplicate mapping if both IDs are being updated
    if (updateData.Background_color_id && updateData.Avatar_id) {
      const existingMapping = await Background_color_Map_Avatar.findOne({
        Background_color_id: updateData.Background_color_id,
        Avatar_id: updateData.Avatar_id,
        Background_color_Map_Avatar_id: { $ne: parseInt(id) },
        Status: true
      });
      if (existingMapping) {
        return res.status(400).json({
          success: false,
          message: 'Mapping already exists for this background color and avatar'
        });
      }
    }

    // Add UpdatedBy and UpdatedAt
    updateData.UpdatedBy = req.user?.user_id || null;
    updateData.UpdatedAt = new Date();

    const backgroundColorMapAvatar = await Background_color_Map_Avatar.findOneAndUpdate(
      { Background_color_Map_Avatar_id: parseInt(id), Status: true },
      updateData,
      { new: true }
    );

    if (!backgroundColorMapAvatar) {
      return res.status(404).json({
        success: false,
        message: 'Background color map avatar not found'
      });
    }

    // Populate user data and related data
    let populatedData = await populateUserData(backgroundColorMapAvatar.toObject());
    populatedData = await populateRelatedData(populatedData);

    res.status(200).json({
      success: true,
      message: 'Background color map avatar updated successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error updating background color map avatar:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createBackgroundColorMapAvatar,
  getAllBackgroundColorMapAvatars,
  getBackgroundColorMapAvatarById,
  updateBackgroundColorMapAvatar
};
