const Daily_Astro_boost_map_user = require('../models/Daily_Astro_boost_map_user.Model');
const Daily_Astro_boost = require('../models/Daily_Astro_boost.Model');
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
  if (data.Daily_Astro_boost_id) {
    const dailyBoost = await Daily_Astro_boost.findOne({ Daily_Astro_boost_id: data.Daily_Astro_boost_id });
    data.Daily_Astro_boost = dailyBoost ? {
      Daily_Astro_boost_id: dailyBoost.Daily_Astro_boost_id,
      Heading: dailyBoost.Heading,
      SubHeading: dailyBoost.SubHeading,
      image: dailyBoost.image,
      emozi: dailyBoost.emozi,
      Description: dailyBoost.Description
    } : null;
  }
  if (data.user_id) {
    const user = await User.findOne({ User_id: data.user_id });
    data.user = user ? {
      User_id: user.User_id,
      name: user.name,
      email: user.email
    } : null;
  }
  return data;
};

// Create new daily astro boost map user
const createDailyAstroBoostMapUser = async (req, res) => {
  try {
    const {
      Daily_Astro_boost_id,
      user_id,
      Heading,
      SubHeading,
      image,
      emozi,
      Description,
      Status = true
    } = req.body;

    // Validate Daily_Astro_boost_id exists
    const dailyBoost = await Daily_Astro_boost.findOne({ Daily_Astro_boost_id: parseInt(Daily_Astro_boost_id), Status: true });
    if (!dailyBoost) {
      return res.status(400).json({
        success: false,
        message: 'Daily astro boost not found'
      });
    }

    // Validate user_id exists
    const user = await User.findOne({ User_id: parseInt(user_id), Status: true });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if mapping already exists
    const existingMapping = await Daily_Astro_boost_map_user.findOne({ 
      Daily_Astro_boost_id: parseInt(Daily_Astro_boost_id), 
      user_id: parseInt(user_id) 
    });
    if (existingMapping) {
      return res.status(400).json({
        success: false,
        message: 'Daily astro boost mapping already exists for this user'
      });
    }

    const mappingData = {
      Daily_Astro_boost_id: parseInt(Daily_Astro_boost_id),
      user_id: parseInt(user_id),
      Heading: Heading.trim(),
      SubHeading: SubHeading.trim(),
      image: image.trim(),
      emozi: emozi.trim(),
      Description: Description.trim(),
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const mapping = new Daily_Astro_boost_map_user(mappingData);
    await mapping.save();

    // Populate user and related data
    let populatedData = await populateUserData(mapping.toObject());
    populatedData = await populateRelatedData(populatedData);

    res.status(201).json({
      success: true,
      message: 'Daily astro boost mapping created successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error creating daily astro boost mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all daily astro boost mappings with search and pagination
const getAllDailyAstroBoostMapUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    if (search) {
      query.$or = [
        { Heading: { $regex: search, $options: 'i' } },
        { SubHeading: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } },
        { emozi: { $regex: search, $options: 'i' } }
      ];
    }

    const mappings = await Daily_Astro_boost_map_user.find(query)
      .sort({ CreateAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Daily_Astro_boost_map_user.countDocuments(query);

    // Populate user and related data for each mapping
    const populatedMappings = await Promise.all(
      mappings.map(async (mapping) => {
        let populatedData = await populateUserData(mapping.toObject());
        return await populateRelatedData(populatedData);
      })
    );

    res.status(200).json({
      success: true,
      message: 'Daily astro boost mappings retrieved successfully',
      data: populatedMappings,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting daily astro boost mappings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get daily astro boost mapping by ID
const getDailyAstroBoostMapUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const mapping = await Daily_Astro_boost_map_user.findOne({ Daily_Astro_boost_map_user_id: parseInt(id), Status: true });

    if (!mapping) {
      return res.status(404).json({
        success: false,
        message: 'Daily astro boost mapping not found'
      });
    }

    // Populate user and related data
    let populatedData = await populateUserData(mapping.toObject());
    populatedData = await populateRelatedData(populatedData);

    res.status(200).json({
      success: true,
      message: 'Daily astro boost mapping retrieved successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error getting daily astro boost mapping by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get daily astro boost mappings by user ID
const getDailyAstroBoostMapUsersByUserId = async (req, res) => {
  try {
    const { user_id } = req.params;
    const mappings = await Daily_Astro_boost_map_user.find({ user_id: parseInt(user_id), Status: true })
      .sort({ CreateAt: -1 });

    // Populate user and related data for each mapping
    const populatedMappings = await Promise.all(
      mappings.map(async (mapping) => {
        let populatedData = await populateUserData(mapping.toObject());
        return await populateRelatedData(populatedData);
      })
    );

    res.status(200).json({
      success: true,
      message: 'Daily astro boost mappings retrieved successfully',
      data: populatedMappings
    });
  } catch (error) {
    console.error('Error getting daily astro boost mappings by user ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update daily astro boost mapping
const updateDailyAstroBoostMapUser = async (req, res) => {
  try {
    const { id } = req.body;
    const {
      Daily_Astro_boost_id,
      user_id,
      Heading,
      SubHeading,
      image,
      emozi,
      Description,
      Status
    } = req.body;

    // Validate that Daily_Astro_boost_map_user_id is provided and is a valid number
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        message: 'Daily_Astro_boost_map_user_id is required and must be a valid number'
      });
    }

    const mappingId = parseInt(id);

    const existingMapping = await Daily_Astro_boost_map_user.findOne({ Daily_Astro_boost_map_user_id: mappingId });
    if (!existingMapping) {
      return res.status(404).json({
        success: false,
        message: 'Daily astro boost mapping not found'
      });
    }

    // Validate Daily_Astro_boost_id if provided
    if (Daily_Astro_boost_id) {
      if (isNaN(parseInt(Daily_Astro_boost_id))) {
        return res.status(400).json({
          success: false,
          message: 'Daily_Astro_boost_id must be a valid number'
        });
      }
      const dailyBoost = await Daily_Astro_boost.findOne({ Daily_Astro_boost_id: parseInt(Daily_Astro_boost_id), Status: true });
      if (!dailyBoost) {
        return res.status(400).json({
          success: false,
          message: 'Daily astro boost not found'
        });
      }
    }

    // Validate user_id if provided
    if (user_id) {
      if (isNaN(parseInt(user_id))) {
        return res.status(400).json({
          success: false,
          message: 'user_id must be a valid number'
        });
      }
      const user = await User.findOne({ User_id: parseInt(user_id), Status: true });
      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'User not found'
        });
      }
    }

    // Check if new mapping already exists (excluding current record)
    if (Daily_Astro_boost_id && user_id) {
      const duplicateMapping = await Daily_Astro_boost_map_user.findOne({ 
        Daily_Astro_boost_id: parseInt(Daily_Astro_boost_id),
        user_id: parseInt(user_id),
        Daily_Astro_boost_map_user_id: { $ne: mappingId }
      });
      if (duplicateMapping) {
        return res.status(400).json({
          success: false,
          message: 'Daily astro boost mapping already exists for this user'
        });
      }
    }

    const updateData = {
      UpdatedBy: req.user?.user_id || null,
      UpdatedAt: new Date()
    };

    if (Daily_Astro_boost_id) updateData.Daily_Astro_boost_id = parseInt(Daily_Astro_boost_id);
    if (user_id) updateData.user_id = parseInt(user_id);
    if (Heading) updateData.Heading = Heading.trim();
    if (SubHeading) updateData.SubHeading = SubHeading.trim();
    if (image) updateData.image = image.trim();
    if (emozi) updateData.emozi = emozi.trim();
    if (Description) updateData.Description = Description.trim();
    if (Status !== undefined) updateData.Status = Status;

    const updatedMapping = await Daily_Astro_boost_map_user.findOneAndUpdate(
      { Daily_Astro_boost_map_user_id: mappingId },
      updateData,
      { new: true }
    );

    // Populate user and related data
    let populatedData = await populateUserData(updatedMapping.toObject());
    populatedData = await populateRelatedData(populatedData);

    res.status(200).json({
      success: true,
      message: 'Daily astro boost mapping updated successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error updating daily astro boost mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete daily astro boost mapping (hard delete)
const deleteDailyAstroBoostMapUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate that id is provided and is a valid number
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        message: 'ID is required and must be a valid number'
      });
    }

    const mappingId = parseInt(id);
    const mapping = await Daily_Astro_boost_map_user.findOneAndDelete({ Daily_Astro_boost_map_user_id: mappingId });

    if (!mapping) {
      return res.status(404).json({
        success: false,
        message: 'Daily astro boost mapping not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Daily astro boost mapping deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting daily astro boost mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete daily astro boost mapping
const softDeleteDailyAstroBoostMapUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate that id is provided and is a valid number
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        message: 'ID is required and must be a valid number'
      });
    }

    const mappingId = parseInt(id);
    const mapping = await Daily_Astro_boost_map_user.findOneAndUpdate(
      { Daily_Astro_boost_map_user_id: mappingId },
      { 
        Status: false,
        UpdatedBy: req.user?.user_id || null,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    if (!mapping) {
      return res.status(404).json({
        success: false,
        message: 'Daily astro boost mapping not found'
      });
    }

    // Populate user and related data
    let populatedData = await populateUserData(mapping.toObject());
    populatedData = await populateRelatedData(populatedData);

    res.status(200).json({
      success: true,
      message: 'Daily astro boost mapping deactivated successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error deactivating daily astro boost mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createDailyAstroBoostMapUser,
  getAllDailyAstroBoostMapUsers,
  getDailyAstroBoostMapUserById,
  getDailyAstroBoostMapUsersByUserId,
  updateDailyAstroBoostMapUser,
  deleteDailyAstroBoostMapUser,
  softDeleteDailyAstroBoostMapUser
};
