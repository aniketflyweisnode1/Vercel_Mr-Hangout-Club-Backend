const Streak = require('../models/Streak.Model');
const User = require('../models/User.Model');

// Helper function to populate Streak relations
const populateStreakRelations = async (streak) => {
  const streakObj = streak.toObject ? streak.toObject() : streak;

  // Fetch CreateBy user data
  if (streak.CreateBy) {
    const createByUser = await User.findOne({ User_id: streak.CreateBy });
    streakObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (streak.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: streak.UpdatedBy });
    streakObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return streakObj;
};

// Create a new streak
const createStreak = async (req, res) => {
  try {
    const {
      Emozi,
      Images,
      SteakDay,
      Heading,
      Days,
      Description,
      Status = true
    } = req.body;

    const streakData = {
      Emozi,
      Images: Array.isArray(Images) ? Images : [],
      SteakDay: Number(SteakDay),
      Heading,
      Days,
      Description,
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const streak = new Streak(streakData);
    await streak.save();

    // Populate relations manually
    const streakWithRelations = await populateStreakRelations(streak);

    res.status(201).json({
      success: true,
      message: 'Streak created successfully',
      data: streakWithRelations
    });

  } catch (error) {
    console.error('Error creating streak:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all streaks
const getAllStreaks = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, Days } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { Heading: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } },
        { Emozi: { $regex: search, $options: 'i' } }
      ];
    }

    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // Days filter
    if (Days) {
      query.Days = Days;
    }

    const skip = (page - 1) * limit;
    
    const streaks = await Streak.find(query)
      .sort({ CreateAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Streak.countDocuments(query);

    // Populate relations for each streak
    const streaksWithRelations = await Promise.all(
      streaks.map(streak => populateStreakRelations(streak))
    );

    res.status(200).json({
      success: true,
      message: 'Streaks retrieved successfully',
      data: streaksWithRelations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error getting streaks:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get streak by ID
const getStreakById = async (req, res) => {
  try {
    const { id } = req.params;

    const streak = await Streak.findOne({ Streak_id: parseInt(id) });

    if (!streak) {
      return res.status(404).json({
        success: false,
        message: 'Streak not found'
      });
    }

    // Populate relations manually
    const streakWithRelations = await populateStreakRelations(streak);

    res.status(200).json({
      success: true,
      message: 'Streak retrieved successfully',
      data: streakWithRelations
    });

  } catch (error) {
    console.error('Error getting streak by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update streak
const updateStreak = async (req, res) => {
  try {
    const { 
      Streak_id,
      Emozi,
      Images,
      SteakDay,
      Heading,
      Days,
      Description,
      Status
    } = req.body;

    const streak = await Streak.findOne({ Streak_id: parseInt(Streak_id) });

    if (!streak) {
      return res.status(404).json({
        success: false,
        message: 'Streak not found'
      });
    }

    // Update fields
    if (Emozi !== undefined) streak.Emozi = Emozi;
    if (Images !== undefined) streak.Images = Array.isArray(Images) ? Images : [];
    if (SteakDay !== undefined) streak.SteakDay = Number(SteakDay);
    if (Heading !== undefined) streak.Heading = Heading;
    if (Days !== undefined) streak.Days = Days;
    if (Description !== undefined) streak.Description = Description;
    if (Status !== undefined) streak.Status = Status;
    
    streak.UpdatedBy = req.user?.user_id || null;
    streak.UpdatedAt = new Date();

    await streak.save();

    // Populate relations manually
    const streakWithRelations = await populateStreakRelations(streak);

    res.status(200).json({
      success: true,
      message: 'Streak updated successfully',
      data: streakWithRelations
    });

  } catch (error) {
    console.error('Error updating streak:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete streak
const deleteStreak = async (req, res) => {
  try {
    const { id } = req.params;

    const streak = await Streak.findOne({ Streak_id: parseInt(id) });

    if (!streak) {
      return res.status(404).json({
        success: false,
        message: 'Streak not found'
      });
    }

    await Streak.deleteOne({ Streak_id: parseInt(id) });

    res.status(200).json({
      success: true,
      message: 'Streak deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting streak:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete streak (deactivate)
const softDeleteStreak = async (req, res) => {
  try {
    const { id } = req.params;

    const streak = await Streak.findOne({ Streak_id: parseInt(id) });

    if (!streak) {
      return res.status(404).json({
        success: false,
        message: 'Streak not found'
      });
    }

    streak.Status = false;
    streak.UpdatedBy = req.user?.user_id || null;
    streak.UpdatedAt = new Date();

    await streak.save();

    res.status(200).json({
      success: true,
      message: 'Streak deactivated successfully'
    });

  } catch (error) {
    console.error('Error deactivating streak:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createStreak,
  getAllStreaks,
  getStreakById,
  updateStreak,
  deleteStreak,
  softDeleteStreak
};
