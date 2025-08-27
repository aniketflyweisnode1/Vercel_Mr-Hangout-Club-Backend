const GameHistory = require('../models/GameHistory.Model');
const User = require('../models/User.Model');

// Helper function to populate GameHistory relations
const populateGameHistoryRelations = async (gameHistory) => {
  const gameHistoryObj = gameHistory.toObject ? gameHistory.toObject() : gameHistory;

  // Fetch CreateBy user data
  if (gameHistory.CreateBy) {
    const createByUser = await User.findOne({ User_id: gameHistory.CreateBy });
    gameHistoryObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (gameHistory.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: gameHistory.UpdatedBy });
    gameHistoryObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return gameHistoryObj;
};

// Create a new game history
const createGameHistory = async (req, res) => {
  try {
    const {
      Emozi,
      Images,
      game_id,
      play_Status,
      Win_Price_Coins,
      Streaks,
      Description,
      Status = true
    } = req.body;

    const gameHistoryData = {
      Emozi,
      Images: Array.isArray(Images) ? Images : [],
      game_id: Number(game_id),
      play_Status,
      Win_Price_Coins: Number(Win_Price_Coins),
      Streaks: Number(Streaks),
      Description,
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const gameHistory = new GameHistory(gameHistoryData);
    await gameHistory.save();

    // Populate relations manually
    const gameHistoryWithRelations = await populateGameHistoryRelations(gameHistory);

    res.status(201).json({
      success: true,
      message: 'Game history created successfully',
      data: gameHistoryWithRelations
    });

  } catch (error) {
    console.error('Error creating game history:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all game history
const getAllGameHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, game_id, play_Status } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { Description: { $regex: search, $options: 'i' } },
        { Emozi: { $regex: search, $options: 'i' } }
      ];
    }

    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // Game ID filter
    if (game_id) {
      query.game_id = Number(game_id);
    }

    // Play status filter
    if (play_Status) {
      query.play_Status = play_Status;
    }

    const skip = (page - 1) * limit;
    
    const gameHistory = await GameHistory.find(query)
      .sort({ CreateAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await GameHistory.countDocuments(query);

    // Populate relations for each game history
    const gameHistoryWithRelations = await Promise.all(
      gameHistory.map(history => populateGameHistoryRelations(history))
    );

    res.status(200).json({
      success: true,
      message: 'Game history retrieved successfully',
      data: gameHistoryWithRelations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error getting game history:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get game history by ID
const getGameHistoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const gameHistory = await GameHistory.findOne({ GameHistory_id: parseInt(id) });

    if (!gameHistory) {
      return res.status(404).json({
        success: false,
        message: 'Game history not found'
      });
    }

    // Populate relations manually
    const gameHistoryWithRelations = await populateGameHistoryRelations(gameHistory);

    res.status(200).json({
      success: true,
      message: 'Game history retrieved successfully',
      data: gameHistoryWithRelations
    });

  } catch (error) {
    console.error('Error getting game history by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update game history
const updateGameHistory = async (req, res) => {
  try {
    const { 
      GameHistory_id,
      Emozi,
      Images,
      game_id,
      play_Status,
      Win_Price_Coins,
      Streaks,
      Description,
      Status
    } = req.body;

    const gameHistory = await GameHistory.findOne({ GameHistory_id: parseInt(GameHistory_id) });

    if (!gameHistory) {
      return res.status(404).json({
        success: false,
        message: 'Game history not found'
      });
    }

    // Update fields
    if (Emozi !== undefined) gameHistory.Emozi = Emozi;
    if (Images !== undefined) gameHistory.Images = Array.isArray(Images) ? Images : [];
    if (game_id !== undefined) gameHistory.game_id = Number(game_id);
    if (play_Status !== undefined) gameHistory.play_Status = play_Status;
    if (Win_Price_Coins !== undefined) gameHistory.Win_Price_Coins = Number(Win_Price_Coins);
    if (Streaks !== undefined) gameHistory.Streaks = Number(Streaks);
    if (Description !== undefined) gameHistory.Description = Description;
    if (Status !== undefined) gameHistory.Status = Status;
    
    gameHistory.UpdatedBy = req.user?.user_id || null;
    gameHistory.UpdatedAt = new Date();

    await gameHistory.save();

    // Populate relations manually
    const gameHistoryWithRelations = await populateGameHistoryRelations(gameHistory);

    res.status(200).json({
      success: true,
      message: 'Game history updated successfully',
      data: gameHistoryWithRelations
    });

  } catch (error) {
    console.error('Error updating game history:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete game history
const deleteGameHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const gameHistory = await GameHistory.findOne({ GameHistory_id: parseInt(id) });

    if (!gameHistory) {
      return res.status(404).json({
        success: false,
        message: 'Game history not found'
      });
    }

    await GameHistory.deleteOne({ GameHistory_id: parseInt(id) });

    res.status(200).json({
      success: true,
      message: 'Game history deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting game history:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete game history (deactivate)
const softDeleteGameHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const gameHistory = await GameHistory.findOne({ GameHistory_id: parseInt(id) });

    if (!gameHistory) {
      return res.status(404).json({
        success: false,
        message: 'Game history not found'
      });
    }

    gameHistory.Status = false;
    gameHistory.UpdatedBy = req.user?.user_id || null;
    gameHistory.UpdatedAt = new Date();

    await gameHistory.save();

    res.status(200).json({
      success: true,
      message: 'Game history deactivated successfully'
    });

  } catch (error) {
    console.error('Error deactivating game history:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createGameHistory,
  getAllGameHistory,
  getGameHistoryById,
  updateGameHistory,
  deleteGameHistory,
  softDeleteGameHistory
};
