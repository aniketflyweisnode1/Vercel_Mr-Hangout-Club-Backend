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

// Create new daily astro boost
const createDailyAstroBoost = async (req, res) => {
  try {
    const {
      Heading,
      SubHeading,
      image,
      emozi,
      Description,
      Status = true
    } = req.body;

    const dailyBoostData = {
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

    const dailyBoost = new Daily_Astro_boost(dailyBoostData);
    await dailyBoost.save();

    // Populate user data
    const populatedData = await populateUserData(dailyBoost.toObject());

    res.status(201).json({
      success: true,
      message: 'Daily astro boost created successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error creating daily astro boost:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all daily astro boosts with search and pagination
const getAllDailyAstroBoosts = async (req, res) => {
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

    const dailyBoosts = await Daily_Astro_boost.find(query)
      .sort({ CreateAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Daily_Astro_boost.countDocuments(query);

    // Populate user data for each daily boost
    const populatedDailyBoosts = await Promise.all(
      dailyBoosts.map(async (boost) => {
        return await populateUserData(boost.toObject());
      })
    );

    res.status(200).json({
      success: true,
      message: 'Daily astro boosts retrieved successfully',
      data: populatedDailyBoosts,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting daily astro boosts:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get daily astro boost by ID
const getDailyAstroBoostById = async (req, res) => {
  try {
    const { id } = req.params;
    const dailyBoost = await Daily_Astro_boost.findOne({ Daily_Astro_boost_id: parseInt(id), Status: true });

    if (!dailyBoost) {
      return res.status(404).json({
        success: false,
        message: 'Daily astro boost not found'
      });
    }

    // Populate user data
    const populatedData = await populateUserData(dailyBoost.toObject());

    res.status(200).json({
      success: true,
      message: 'Daily astro boost retrieved successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error getting daily astro boost by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update daily astro boost
const updateDailyAstroBoost = async (req, res) => {
  try {
    const { id } = req.body;
    const {
      Heading,
      SubHeading,
      image,
      emozi,
      Description,
      Status
    } = req.body;

    // Validate that Daily_Astro_boost_id is provided and is a valid number
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        message: 'Daily_Astro_boost_id is required and must be a valid number'
      });
    }

    const dailyAstroBoostId = parseInt(id);

    const existingDailyBoost = await Daily_Astro_boost.findOne({ Daily_Astro_boost_id: dailyAstroBoostId });
    if (!existingDailyBoost) {
      return res.status(404).json({
        success: false,
        message: 'Daily astro boost not found'
      });
    }

    const updateData = {
      UpdatedBy: req.user?.user_id || null,
      UpdatedAt: new Date()
    };

    if (Heading) updateData.Heading = Heading.trim();
    if (SubHeading) updateData.SubHeading = SubHeading.trim();
    if (image) updateData.image = image.trim();
    if (emozi) updateData.emozi = emozi.trim();
    if (Description) updateData.Description = Description.trim();
    if (Status !== undefined) updateData.Status = Status;

    const updatedDailyBoost = await Daily_Astro_boost.findOneAndUpdate(
      { Daily_Astro_boost_id: dailyAstroBoostId },
      updateData,
      { new: true }
    );

    // Populate user data
    const populatedData = await populateUserData(updatedDailyBoost.toObject());

    res.status(200).json({
      success: true,
      message: 'Daily astro boost updated successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error updating daily astro boost:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete daily astro boost (hard delete)
const deleteDailyAstroBoost = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate that id is provided and is a valid number
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        message: 'ID is required and must be a valid number'
      });
    }

    const dailyBoostId = parseInt(id);
    const dailyBoost = await Daily_Astro_boost.findOneAndDelete({ Daily_Astro_boost_id: dailyBoostId });

    if (!dailyBoost) {
      return res.status(404).json({
        success: false,
        message: 'Daily astro boost not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Daily astro boost deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting daily astro boost:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete daily astro boost
const softDeleteDailyAstroBoost = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate that id is provided and is a valid number
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        message: 'ID is required and must be a valid number'
      });
    }

    const dailyBoostId = parseInt(id);
    const dailyBoost = await Daily_Astro_boost.findOneAndUpdate(
      { Daily_Astro_boost_id: dailyBoostId },
      { 
        Status: false,
        UpdatedBy: req.user?.user_id || null,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    if (!dailyBoost) {
      return res.status(404).json({
        success: false,
        message: 'Daily astro boost not found'
      });
    }

    // Populate user data
    const populatedData = await populateUserData(dailyBoost.toObject());

    res.status(200).json({
      success: true,
      message: 'Daily astro boost deactivated successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error deactivating daily astro boost:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createDailyAstroBoost,
  getAllDailyAstroBoosts,
  getDailyAstroBoostById,
  updateDailyAstroBoost,
  deleteDailyAstroBoost,
  softDeleteDailyAstroBoost
};
