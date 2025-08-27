const Level_Next_user = require('../models/Level_Next_user.Model');
const Level = require('../models/Level.Model');
const User = require('../models/User.Model');

// Helper function to populate Level_Next_user relations
const populateLevelNextUserRelations = async (mapping) => {
  const mappingObj = mapping.toObject ? mapping.toObject() : mapping;
  
  // Fetch level data
  const level = await Level.findOne({ Level_id: mapping.level_id });
  mappingObj.level = level ? { name: level.name, Description: level.Description } : null;
  
  // Fetch user data
  const user = await User.findOne({ User_id: mapping.user_id });
  mappingObj.user = user ? { name: user.name, email: user.email, mobile: user.mobile } : null;
  
  // Fetch CreateBy user data
  if (mapping.CreateBy) {
    const createByUser = await User.findOne({ User_id: mapping.CreateBy });
    mappingObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }
  
  // Fetch UpdatedBy user data
  if (mapping.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: mapping.UpdatedBy });
    mappingObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }
  
  return mappingObj;
};

// Create a new level next user mapping
const createLevelNextUser = async (req, res) => {
  try {
    const { level_id, user_id, Description, Status = true } = req.body;

    // Validate that level exists
    const level = await Level.findOne({ Level_id: level_id, Status: true });
    if (!level) {
      return res.status(400).json({
        success: false,
        message: 'Level not found'
      });
    }

    // Validate that user exists
    const user = await User.findOne({ User_id: user_id, Status: true });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if mapping already exists
    const existingMapping = await Level_Next_user.findOne({
      level_id,
      user_id,
      Status: true
    });
    if (existingMapping) {
      return res.status(400).json({
        success: false,
        message: 'Level-User mapping already exists'
      });
    }

    const mappingData = {
      level_id: Number(level_id),
      user_id: Number(user_id),
      Description,
      Status,
      CreateBy: req.user?.user_id,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const levelNextUser = new Level_Next_user(mappingData);
    await levelNextUser.save();

    res.status(201).json({
      success: true,
      message: 'Level-User mapping created successfully',
      data: levelNextUser
    });

  } catch (error) {
    console.error('Error creating level next user mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all level next user mappings
const getAllLevelNextUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, level_id, user_id } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { Description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // Level filter
    if (level_id) {
      query.level_id = Number(level_id);
    }

    // User filter
    if (user_id) {
      query.user_id = Number(user_id);
    }

    const mappings = await Level_Next_user.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const mappingsWithRelations = await Promise.all(mappings.map(populateLevelNextUserRelations));

    const total = await Level_Next_user.countDocuments(query);

    res.status(200).json({
      success: true,
      data: mappingsWithRelations,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching level next user mappings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get level next user mapping by ID
const getLevelNextUserById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const mapping = await Level_Next_user.findOne({ LevelmapUser_id: id });

    if (!mapping) {
      return res.status(404).json({
        success: false,
        message: 'Level-User mapping not found'
      });
    }

    // Populate relations manually
    const mappingWithRelations = await populateLevelNextUserRelations(mapping);

    res.status(200).json({
      success: true,
      data: mappingWithRelations
    });

  } catch (error) {
    console.error('Error fetching level next user mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update level next user mapping
const updateLevelNextUser = async (req, res) => {
  try {
    const { id, level_id, user_id, Description, Status } = req.body;

    // Check if mapping exists
    const existingMapping = await Level_Next_user.findOne({ LevelmapUser_id: id });
    if (!existingMapping) {
      return res.status(404).json({
        success: false,
        message: 'Level-User mapping not found'
      });
    }

    // Validate level if being updated
    if (level_id) {
      const level = await Level.findOne({ Level_id: level_id, Status: true });
      if (!level) {
        return res.status(400).json({
          success: false,
          message: 'Level not found'
        });
      }
    }

    // Validate user if being updated
    if (user_id) {
      const user = await User.findOne({ User_id: user_id, Status: true });
      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'User not found'
        });
      }
    }

    // Check if new mapping already exists (if level_id or user_id is being changed)
    if ((level_id && level_id !== existingMapping.level_id) || 
        (user_id && user_id !== existingMapping.user_id)) {
      const duplicateMapping = await Level_Next_user.findOne({
        level_id: level_id || existingMapping.level_id,
        user_id: user_id || existingMapping.user_id,
        Status: true,
        LevelmapUser_id: { $ne: id }
      });

      if (duplicateMapping) {
        return res.status(400).json({
          success: false,
          message: 'Level-User mapping already exists'
        });
      }
    }

    const updateData = {
      ...req.body,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedMapping = await Level_Next_user.findOneAndUpdate(
      { LevelmapUser_id: id },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const mappingWithRelations = await populateLevelNextUserRelations(updatedMapping);

    res.status(200).json({
      success: true,
      message: 'Level-User mapping updated successfully',
      data: mappingWithRelations
    });

  } catch (error) {
    console.error('Error updating level next user mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete level next user mapping
const deleteLevelNextUser = async (req, res) => {
  try {
    const { id } = req.params;

    const mapping = await Level_Next_user.findOne({ LevelmapUser_id: id });
    if (!mapping) {
      return res.status(404).json({
        success: false,
        message: 'Level-User mapping not found'
      });
    }

    await Level_Next_user.findOneAndDelete({ LevelmapUser_id: id });

    res.status(200).json({
      success: true,
      message: 'Level-User mapping deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting level next user mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete level next user mapping (update status to false)
const softDeleteLevelNextUser = async (req, res) => {
  try {
    const { id } = req.params;

    const mapping = await Level_Next_user.findOne({ LevelmapUser_id: id });
    if (!mapping) {
      return res.status(404).json({
        success: false,
        message: 'Level-User mapping not found'
      });
    }

    const updatedMapping = await Level_Next_user.findOneAndUpdate(
      { LevelmapUser_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    // Populate relations manually
    const mappingWithRelations = await populateLevelNextUserRelations(updatedMapping);

    res.status(200).json({
      success: true,
      message: 'Level-User mapping deactivated successfully',
      data: mappingWithRelations
    });

  } catch (error) {
    console.error('Error deactivating level next user mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createLevelNextUser,
  getAllLevelNextUsers,
  getLevelNextUserById,
  updateLevelNextUser,
  deleteLevelNextUser,
  softDeleteLevelNextUser
};
