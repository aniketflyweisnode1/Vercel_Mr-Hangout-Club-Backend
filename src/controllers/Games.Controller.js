const Games = require('../models/Games.Model');

// Create a new game
const createGame = async (req, res) => {
  try {
    const { emozi, images, Name, Playing_Prices, Totel_Earning_Prices, Description } = req.body;

    // Check if game with same name already exists
    const existingGame = await Games.findOne({ Name, Status: true });
    if (existingGame) {
      return res.status(400).json({
        success: false,
        message: 'Game with this name already exists'
      });
    }

    const game = new Games({
      emozi,
      images,
      Name,
      Playing_Prices: Number(Playing_Prices),
      Totel_Earning_Prices: Number(Totel_Earning_Prices),
      Description,
      CreateBy: req.user?.user_id,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    });

    await game.save();

    res.status(201).json({
      success: true,
      message: 'Game created successfully',
      data: game
    });
  } catch (error) {
    console.error('Error creating game:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all games with pagination and search
const getAllGames = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.$or = [
        { Name: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } }
      ];
    }

    const games = await Games.find(query)
      .sort({ Games_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalGames = await Games.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Games retrieved successfully',
      data: games,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalGames / limit),
        totalItems: totalGames,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting games:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get game by ID
const getGameById = async (req, res) => {
  try {
    const { id } = req.params;

    const game = await Games.findOne({ Games_id: parseInt(id), Status: true });

    if (!game) {
      return res.status(404).json({
        success: false,
        message: 'Game not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Game retrieved successfully',
      data: game
    });
  } catch (error) {
    console.error('Error getting game by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update game
const updateGame = async (req, res) => {
  try {
    const { id, emozi, images, Name, Playing_Prices, Totel_Earning_Prices, Description } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Game ID is required'
      });
    }

    const game = await Games.findOne({ Games_id: parseInt(id), Status: true });

    if (!game) {
      return res.status(404).json({
        success: false,
        message: 'Game not found'
      });
    }

    // Check if name is being updated and if it already exists
    if (Name && Name !== game.Name) {
      const existingGame = await Games.findOne({ 
        Name, 
        Status: true, 
        Games_id: { $ne: parseInt(id) } 
      });
      
      if (existingGame) {
        return res.status(400).json({
          success: false,
          message: 'Game with this name already exists'
        });
      }
    }

    const updateData = {
      ...(emozi && { emozi }),
      ...(images && { images }),
      ...(Name && { Name }),
      ...(Playing_Prices && { Playing_Prices: Number(Playing_Prices) }),
      ...(Totel_Earning_Prices && { Totel_Earning_Prices: Number(Totel_Earning_Prices) }),
      ...(Description && { Description }),
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedGame = await Games.findOneAndUpdate(
      { Games_id: parseInt(id) },
      updateData,
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Game updated successfully',
      data: updatedGame
    });
  } catch (error) {
    console.error('Error updating game:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete game (hard delete)
const deleteGame = async (req, res) => {
  try {
    const { id } = req.params;

    const game = await Games.findOne({ Games_id: parseInt(id) });

    if (!game) {
      return res.status(404).json({
        success: false,
        message: 'Game not found'
      });
    }

    await Games.deleteOne({ Games_id: parseInt(id) });

    res.status(200).json({
      success: true,
      message: 'Game deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting game:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete game (deactivate)
const softDeleteGame = async (req, res) => {
  try {
    const { id } = req.params;

    const game = await Games.findOne({ Games_id: parseInt(id), Status: true });

    if (!game) {
      return res.status(404).json({
        success: false,
        message: 'Game not found'
      });
    }

    game.Status = false;
    game.UpdatedBy = req.user?.user_id;
    game.UpdatedAt = new Date();
    await game.save();

    res.status(200).json({
      success: true,
      message: 'Game deactivated successfully'
    });
  } catch (error) {
    console.error('Error deactivating game:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createGame,
  getAllGames,
  getGameById,
  updateGame,
  deleteGame,
  softDeleteGame
};
