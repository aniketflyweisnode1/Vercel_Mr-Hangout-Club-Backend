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

// Create new avatar
const createAvatar = async (req, res) => {
  try {
    const {
      Avatars_img,
      emozi,
      Description,
      Status = true
    } = req.body;

    const avatarData = {
      Avatars_img: Avatars_img.trim(),
      emozi: emozi.trim(),
      Description: Description.trim(),
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const avatar = new Avatars(avatarData);
    await avatar.save();

    // Populate user data
    const populatedData = await populateUserData(avatar.toObject());

    res.status(201).json({
      success: true,
      message: 'Avatar created successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error creating avatar:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all avatars with search and pagination
const getAllAvatars = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    if (search) {
      query.$or = [
        { Avatars_img: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } },
        { emozi: { $regex: search, $options: 'i' } }
      ];
    }

    const avatars = await Avatars.find(query)
      .sort({ CreateAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Avatars.countDocuments(query);

    // Populate user data for each avatar
    const populatedAvatars = await Promise.all(
      avatars.map(async (avatar) => {
        return await populateUserData(avatar.toObject());
      })
    );

    res.status(200).json({
      success: true,
      message: 'Avatars retrieved successfully',
      data: populatedAvatars,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting avatars:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get avatar by ID
const getAvatarById = async (req, res) => {
  try {
    const { id } = req.params;
    const avatar = await Avatars.findOne({ Avatars_id: parseInt(id), Status: true });

    if (!avatar) {
      return res.status(404).json({
        success: false,
        message: 'Avatar not found'
      });
    }

    // Populate user data
    const populatedData = await populateUserData(avatar.toObject());

    res.status(200).json({
      success: true,
      message: 'Avatar retrieved successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error getting avatar by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update avatar
const updateAvatar = async (req, res) => {
  try {

    const {
      id,
      Avatars_img,
      emozi,
      Description,
      Status
    } = req.body;

    const existingAvatar = await Avatars.findOne({ Avatars_id: parseInt(id) });
    if (!existingAvatar) {
      return res.status(404).json({
        success: false,
        message: 'Avatar not found'
      });
    }

    const updateData = {
      UpdatedBy: req.user?.user_id || null,
      UpdatedAt: new Date()
    };

    if (Avatars_img) updateData.Avatars_img = Avatars_img.trim();
    if (emozi) updateData.emozi = emozi.trim();
    if (Description) updateData.Description = Description.trim();
    if (Status !== undefined) updateData.Status = Status;

    const updatedAvatar = await Avatars.findOneAndUpdate(
      { Avatars_id: parseInt(id) },
      updateData,
      { new: true }
    );

    // Populate user data
    const populatedData = await populateUserData(updatedAvatar.toObject());

    res.status(200).json({
      success: true,
      message: 'Avatar updated successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error updating avatar:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete avatar (hard delete)
const deleteAvatar = async (req, res) => {
  try {
    const { id } = req.params;
    const avatar = await Avatars.findOneAndDelete({ Avatars_id: parseInt(id) });

    if (!avatar) {
      return res.status(404).json({
        success: false,
        message: 'Avatar not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Avatar deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting avatar:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete avatar
const softDeleteAvatar = async (req, res) => {
  try {
    const { id } = req.params;
    const avatar = await Avatars.findOneAndUpdate(
      { Avatars_id: parseInt(id) },
      { 
        Status: false,
        UpdatedBy: req.user?.user_id || null,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    if (!avatar) {
      return res.status(404).json({
        success: false,
        message: 'Avatar not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Avatar deactivated successfully'
    });
  } catch (error) {
    console.error('Error deactivating avatar:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createAvatar,
  getAllAvatars,
  getAvatarById,
  updateAvatar,
  deleteAvatar,
  softDeleteAvatar
};
