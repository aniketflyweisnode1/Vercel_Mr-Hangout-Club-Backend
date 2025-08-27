const Games_Map_User = require('../models/Games_Map_User.Model');
const Games = require('../models/Games.Model');
const User = require('../models/User.Model');

// Create a new games map user
const createGamesMapUser = async (req, res) => {
  try {
    const { Game_id, user_id, GameStatus, Win_user_id, Description } = req.body;

    // Validate foreign key references
    const game = await Games.findOne({ Games_id: Game_id, Status: true });
    if (!game) {
      return res.status(400).json({
        success: false,
        message: 'Game not found'
      });
    }

    const user = await User.findOne({ User_id: user_id, Status: true });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    // Validate Win_user_id if provided
    if (Win_user_id) {
      const winUser = await User.findOne({ User_id: Win_user_id, Status: true });
      if (!winUser) {
        return res.status(400).json({
          success: false,
          message: 'Win user not found'
        });
      }
    }

    const gamesMapUser = new Games_Map_User({
      Game_id: Number(Game_id),
      user_id: Number(user_id),
      GameStatus: GameStatus || 'pending',
      Win_user_id: Win_user_id ? Number(Win_user_id) : null,
      Description: Description || '',
      CreateBy: req.user?.user_id,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    });

    await gamesMapUser.save();

    res.status(201).json({
      success: true,
      message: 'Games map user created successfully',
      data: gamesMapUser
    });
  } catch (error) {
    console.error('Error creating games map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all games map users with pagination and search
const getAllGamesMapUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', user_id, Game_id, GameStatus, Win_user_id } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.$or = [
        { GameStatus: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } }
      ];
    }

    // Add filters
    if (user_id) {
      query.user_id = Number(user_id);
    }

    if (Game_id) {
      query.Game_id = Number(Game_id);
    }

    if (GameStatus) {
      query.GameStatus = GameStatus;
    }

    if (Win_user_id) {
      query.Win_user_id = Number(Win_user_id);
    }

    const gamesMapUsers = await Games_Map_User.find(query)
      .sort({ Games_Map_User_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalGamesMapUsers = await Games_Map_User.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Games map users retrieved successfully',
      data: gamesMapUsers,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalGamesMapUsers / limit),
        totalItems: totalGamesMapUsers,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting games map users:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get games map user by ID
const getGamesMapUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const gamesMapUser = await Games_Map_User.findOne({ 
      Games_Map_User_id: parseInt(id), 
      Status: true 
    });

    if (!gamesMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Games map user not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Games map user retrieved successfully',
      data: gamesMapUser
    });
  } catch (error) {
    console.error('Error getting games map user by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update games map user
const updateGamesMapUser = async (req, res) => {
  try {
    const { id, Game_id, user_id, GameStatus, Win_user_id, Description } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Games map user ID is required'
      });
    }

    const gamesMapUser = await Games_Map_User.findOne({ 
      Games_Map_User_id: parseInt(id), 
      Status: true 
    });

    if (!gamesMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Games map user not found'
      });
    }

    // Validate foreign key references if being updated
    if (Game_id) {
      const game = await Games.findOne({ Games_id: Game_id, Status: true });
      if (!game) {
        return res.status(400).json({
          success: false,
          message: 'Game not found'
        });
      }
    }

    if (user_id) {
      const user = await User.findOne({ User_id: user_id, Status: true });
      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'User not found'
        });
      }
    }

    if (Win_user_id) {
      const winUser = await User.findOne({ User_id: Win_user_id, Status: true });
      if (!winUser) {
        return res.status(400).json({
          success: false,
          message: 'Win user not found'
        });
      }
    }

    const updateData = {
      ...(Game_id && { Game_id: Number(Game_id) }),
      ...(user_id && { user_id: Number(user_id) }),
      ...(GameStatus && { GameStatus }),
      ...(Win_user_id && { Win_user_id: Number(Win_user_id) }),
      ...(Description && { Description }),
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedGamesMapUser = await Games_Map_User.findOneAndUpdate(
      { Games_Map_User_id: parseInt(id) },
      updateData,
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Games map user updated successfully',
      data: updatedGamesMapUser
    });
  } catch (error) {
    console.error('Error updating games map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete games map user (hard delete)
const deleteGamesMapUser = async (req, res) => {
  try {
    const { id } = req.params;

    const gamesMapUser = await Games_Map_User.findOne({ 
      Games_Map_User_id: parseInt(id) 
    });

    if (!gamesMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Games map user not found'
      });
    }

    await Games_Map_User.deleteOne({ Games_Map_User_id: parseInt(id) });

    res.status(200).json({
      success: true,
      message: 'Games map user deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting games map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete games map user (deactivate)
const softDeleteGamesMapUser = async (req, res) => {
  try {
    const { id } = req.params;

    const gamesMapUser = await Games_Map_User.findOne({ 
      Games_Map_User_id: parseInt(id), 
      Status: true 
    });

    if (!gamesMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Games map user not found'
      });
    }

    gamesMapUser.Status = false;
    gamesMapUser.UpdatedBy = req.user?.user_id;
    gamesMapUser.UpdatedAt = new Date();
    await gamesMapUser.save();

    res.status(200).json({
      success: true,
      message: 'Games map user deactivated successfully'
    });
  } catch (error) {
    console.error('Error deactivating games map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createGamesMapUser,
  getAllGamesMapUsers,
  getGamesMapUserById,
  updateGamesMapUser,
  deleteGamesMapUser,
  softDeleteGamesMapUser
};
