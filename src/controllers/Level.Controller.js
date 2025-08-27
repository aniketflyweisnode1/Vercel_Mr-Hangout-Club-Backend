const Level = require('../models/Level.Model');
const User = require('../models/User.Model');

// Helper function to populate Level relations
const populateLevelRelations = async (level) => {
  const levelObj = level.toObject ? level.toObject() : level;
  
  // Fetch CreateBy user data
  if (level.CreateBy) {
    const createByUser = await User.findOne({ User_id: level.CreateBy });
    levelObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }
  
  // Fetch UpdatedBy user data
  if (level.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: level.UpdatedBy });
    levelObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }
  
  return levelObj;
};

// Create a new level
const createLevel = async (req, res) => {
  try {
    console.log("user DATA - \n",req.user);
    const { name, Description, level_emozi_img, Status = true } = req.body;

    // Check if level with same name already exists
    const existingLevel = await Level.findOne({ name, Status: true });
    if (existingLevel) {
      return res.status(400).json({
        success: false,
        message: 'Level with this name already exists'
      });
    }

    const levelData = {
      name,
      Description,
      level_emozi_img,
      Status,
      CreateBy: req.user?.user_id,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const level = new Level(levelData);
    await level.save();

    res.status(201).json({
      success: true,
      message: 'Level created successfully',
      data: level
    });

  } catch (error) {
    console.error('Error creating level:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all levels
const getAllLevels = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } },
        { level_emozi_img: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    const levels = await Level.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const levelsWithRelations = await Promise.all(levels.map(populateLevelRelations));

    const total = await Level.countDocuments(query);

    res.status(200).json({
      success: true,
      data: levelsWithRelations,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching levels:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get level by ID
const getLevelById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const level = await Level.findOne({ Level_id: id });

    if (!level) {
      return res.status(404).json({
        success: false,
        message: 'Level not found'
      });
    }

    // Populate relations manually
    const levelWithRelations = await populateLevelRelations(level);

    res.status(200).json({
      success: true,
      data: levelWithRelations
    });

  } catch (error) {
    console.error('Error fetching level:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update level
const updateLevel = async (req, res) => {
  try {
    const { id, name, Description, level_emozi_img, Status } = req.body;

    // Check if level exists
    const existingLevel = await Level.findOne({ Level_id: id });
    if (!existingLevel) {
      return res.status(404).json({
        success: false,
        message: 'Level not found'
      });
    }

    // Check if name is already taken by another level
    if (name && name !== existingLevel.name) {
      const duplicateLevel = await Level.findOne({
        name,
        Status: true,
        Level_id: { $ne: id }
      });

      if (duplicateLevel) {
        return res.status(400).json({
          success: false,
          message: 'Level with this name already exists'
        });
      }
    }

    const updateData = {
      ...req.body,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedLevel = await Level.findOneAndUpdate(
      { Level_id: id },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const levelWithRelations = await populateLevelRelations(updatedLevel);

    res.status(200).json({
      success: true,
      message: 'Level updated successfully',
      data: levelWithRelations
    });

  } catch (error) {
    console.error('Error updating level:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete level
const deleteLevel = async (req, res) => {
  try {
    const { id } = req.params;

    const level = await Level.findOne({ Level_id: id });
    if (!level) {
      return res.status(404).json({
        success: false,
        message: 'Level not found'
      });
    }

    await Level.findOneAndDelete({ Level_id: id });

    res.status(200).json({
      success: true,
      message: 'Level deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting level:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete level (update status to false)
const softDeleteLevel = async (req, res) => {
  try {
    const { id } = req.params;

    const level = await Level.findOne({ Level_id: id });
    if (!level) {
      return res.status(404).json({
        success: false,
        message: 'Level not found'
      });
    }

    const updatedLevel = await Level.findOneAndUpdate(
      { Level_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    // Populate relations manually
    const levelWithRelations = await populateLevelRelations(updatedLevel);

    res.status(200).json({
      success: true,
      message: 'Level deactivated successfully',
      data: levelWithRelations
    });

  } catch (error) {
    console.error('Error deactivating level:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createLevel,
  getAllLevels,
  getLevelById,
  updateLevel,
  deleteLevel,
  softDeleteLevel
};
