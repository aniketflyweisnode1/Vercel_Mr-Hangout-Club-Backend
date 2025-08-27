const Trending_vibes = require('../models/Trending_vibes.Model');
const User = require('../models/User.Model');

// Helper function to populate Trending_vibes relations
const populateTrendingVibesRelations = async (trendingVibe) => {
  const trendingVibeObj = trendingVibe.toObject ? trendingVibe.toObject() : trendingVibe;
  
  // Fetch CreateBy user data
  if (trendingVibe.CreateBy) {
    const createByUser = await User.findOne({ User_id: trendingVibe.CreateBy });
    trendingVibeObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }
  
  // Fetch UpdatedBy user data
  if (trendingVibe.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: trendingVibe.UpdatedBy });
    trendingVibeObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }
  
  return trendingVibeObj;
};

// Create a new trending vibe
const createTrendingVibe = async (req, res) => {
  try {
    const {
      emozi,
      name,
      Description,
      Short_name,
      emozi_two,
      Status = true
    } = req.body;

    // Check if trending vibe already exists with same name
    const existingTrendingVibe = await Trending_vibes.findOne({ name });

    if (existingTrendingVibe) {
      return res.status(400).json({
        success: false,
        message: 'Trending vibe with this name already exists'
      });
    }

    const trendingVibeData = {
      emozi,
      name,
      Description,
      Short_name,
      emozi_two,
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const trendingVibe = new Trending_vibes(trendingVibeData);
    await trendingVibe.save();

    res.status(201).json({
      success: true,
      message: 'Trending vibe created successfully',
      data: trendingVibe
    });

  } catch (error) {
    console.error('Error creating trending vibe:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all trending vibes
const getAllTrendingVibes = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } },
        { emozi: { $regex: search, $options: 'i' } },
        { Short_name: { $regex: search, $options: 'i' } },
        { emozi_two: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    const trendingVibes = await Trending_vibes.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const trendingVibesWithRelations = await Promise.all(trendingVibes.map(populateTrendingVibesRelations));

    const total = await Trending_vibes.countDocuments(query);

    res.status(200).json({
      success: true,
      data: trendingVibesWithRelations,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching trending vibes:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get trending vibe by ID
const getTrendingVibeById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const trendingVibe = await Trending_vibes.findOne({ Trending_vibes_id: id });

    if (!trendingVibe) {
      return res.status(404).json({
        success: false,
        message: 'Trending vibe not found'
      });
    }

    // Populate relations manually
    const trendingVibeWithRelations = await populateTrendingVibesRelations(trendingVibe);

    res.status(200).json({
      success: true,
      data: trendingVibeWithRelations
    });

  } catch (error) {
    console.error('Error fetching trending vibe:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update trending vibe
const updateTrendingVibe = async (req, res) => {
  try {
    const { 
      id, 
      emozi, 
      name, 
      Description, 
      Short_name,
      emozi_two,
      Status 
    } = req.body;

    // Check if trending vibe exists
    const existingTrendingVibe = await Trending_vibes.findOne({ Trending_vibes_id: id });
    if (!existingTrendingVibe) {
      return res.status(404).json({
        success: false,
        message: 'Trending vibe not found'
      });
    }

    // Check if name is already taken by another trending vibe
    if (name && name !== existingTrendingVibe.name) {
      const duplicateTrendingVibe = await Trending_vibes.findOne({
        name,
        Trending_vibes_id: { $ne: id }
      });

      if (duplicateTrendingVibe) {
        return res.status(400).json({
          success: false,
          message: 'Trending vibe with this name already exists'
        });
      }
    }

    const updateData = {
      ...req.body,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedTrendingVibe = await Trending_vibes.findOneAndUpdate(
      { Trending_vibes_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const trendingVibeWithRelations = await populateTrendingVibesRelations(updatedTrendingVibe);

    res.status(200).json({
      success: true,
      message: 'Trending vibe updated successfully',
      data: trendingVibeWithRelations
    });

  } catch (error) {
    console.error('Error updating trending vibe:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete trending vibe
const deleteTrendingVibe = async (req, res) => {
  try {
    const { id } = req.params;

    const trendingVibe = await Trending_vibes.findOne({ Trending_vibes_id: id });
    if (!trendingVibe) {
      return res.status(404).json({
        success: false,
        message: 'Trending vibe not found'
      });
    }

    await Trending_vibes.findOneAndDelete({ Trending_vibes_id: id });

    res.status(200).json({
      success: true,
      message: 'Trending vibe deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting trending vibe:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete trending vibe (update status to false)
const softDeleteTrendingVibe = async (req, res) => {
  try {
    const { id } = req.params;

    const trendingVibe = await Trending_vibes.findOne({ Trending_vibes_id: id });
    if (!trendingVibe) {
      return res.status(404).json({
        success: false,
        message: 'Trending vibe not found'
      });
    }

    const updatedTrendingVibe = await Trending_vibes.findOneAndUpdate(
      { Trending_vibes_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    // Populate relations manually
    const trendingVibeWithRelations = await populateTrendingVibesRelations(updatedTrendingVibe);

    res.status(200).json({
      success: true,
      message: 'Trending vibe deactivated successfully',
      data: trendingVibeWithRelations
    });

  } catch (error) {
    console.error('Error deactivating trending vibe:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createTrendingVibe,
  getAllTrendingVibes,
  getTrendingVibeById,
  updateTrendingVibe,
  deleteTrendingVibe,
  softDeleteTrendingVibe
};
