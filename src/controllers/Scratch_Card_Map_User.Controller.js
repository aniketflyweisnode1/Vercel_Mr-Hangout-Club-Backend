const Scratch_Card_Map_User = require('../models/Scratch_Card_Map_User.Model');
const Games = require('../models/Games.Model');
const User = require('../models/User.Model');

// Create a new scratch card map user
const createScratchCardMapUser = async (req, res) => {
  try {
    const { Game_id, user_id, IsScratch, payment_status, expiryDate } = req.body;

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

    const scratchCardMapUser = new Scratch_Card_Map_User({
      Game_id: Number(Game_id),
      user_id: Number(user_id),
      IsScratch: IsScratch || false,
      payment_status: payment_status || 'pending',
      expiryDate: new Date(expiryDate),
      CreateBy: req.user?.user_id,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    });

    await scratchCardMapUser.save();

    res.status(201).json({
      success: true,
      message: 'Scratch card map user created successfully',
      data: scratchCardMapUser
    });
  } catch (error) {
    console.error('Error creating scratch card map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all scratch card map users with pagination and search
const getAllScratchCardMapUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', user_id, Game_id, payment_status } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.$or = [
        { payment_status: { $regex: search, $options: 'i' } }
      ];
    }

    // Add filters
    if (user_id) {
      query.user_id = Number(user_id);
    }

    if (Game_id) {
      query.Game_id = Number(Game_id);
    }

    if (payment_status) {
      query.payment_status = payment_status;
    }

    const scratchCardMapUsers = await Scratch_Card_Map_User.find(query)
      .sort({ Scratch_Card_Map_User_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalScratchCardMapUsers = await Scratch_Card_Map_User.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Scratch card map users retrieved successfully',
      data: scratchCardMapUsers,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalScratchCardMapUsers / limit),
        totalItems: totalScratchCardMapUsers,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting scratch card map users:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get scratch card map user by ID
const getScratchCardMapUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const scratchCardMapUser = await Scratch_Card_Map_User.findOne({ 
      Scratch_Card_Map_User_id: parseInt(id), 
      Status: true 
    });

    if (!scratchCardMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Scratch card map user not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Scratch card map user retrieved successfully',
      data: scratchCardMapUser
    });
  } catch (error) {
    console.error('Error getting scratch card map user by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update scratch card map user
const updateScratchCardMapUser = async (req, res) => {
  try {
    const { id, Game_id, user_id, IsScratch, payment_status, expiryDate } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Scratch card map user ID is required'
      });
    }

    const scratchCardMapUser = await Scratch_Card_Map_User.findOne({ 
      Scratch_Card_Map_User_id: parseInt(id), 
      Status: true 
    });

    if (!scratchCardMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Scratch card map user not found'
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

    const updateData = {
      ...(Game_id && { Game_id: Number(Game_id) }),
      ...(user_id && { user_id: Number(user_id) }),
      ...(IsScratch !== undefined && { IsScratch }),
      ...(payment_status && { payment_status }),
      ...(expiryDate && { expiryDate: new Date(expiryDate) }),
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedScratchCardMapUser = await Scratch_Card_Map_User.findOneAndUpdate(
      { Scratch_Card_Map_User_id: parseInt(id) },
      updateData,
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Scratch card map user updated successfully',
      data: updatedScratchCardMapUser
    });
  } catch (error) {
    console.error('Error updating scratch card map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete scratch card map user (hard delete)
const deleteScratchCardMapUser = async (req, res) => {
  try {
    const { id } = req.params;

    const scratchCardMapUser = await Scratch_Card_Map_User.findOne({ 
      Scratch_Card_Map_User_id: parseInt(id) 
    });

    if (!scratchCardMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Scratch card map user not found'
      });
    }

    await Scratch_Card_Map_User.deleteOne({ Scratch_Card_Map_User_id: parseInt(id) });

    res.status(200).json({
      success: true,
      message: 'Scratch card map user deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting scratch card map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete scratch card map user (deactivate)
const softDeleteScratchCardMapUser = async (req, res) => {
  try {
    const { id } = req.params;

    const scratchCardMapUser = await Scratch_Card_Map_User.findOne({ 
      Scratch_Card_Map_User_id: parseInt(id), 
      Status: true 
    });

    if (!scratchCardMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Scratch card map user not found'
      });
    }

    scratchCardMapUser.Status = false;
    scratchCardMapUser.UpdatedBy = req.user?.user_id;
    scratchCardMapUser.UpdatedAt = new Date();
    await scratchCardMapUser.save();

    res.status(200).json({
      success: true,
      message: 'Scratch card map user deactivated successfully'
    });
  } catch (error) {
    console.error('Error deactivating scratch card map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createScratchCardMapUser,
  getAllScratchCardMapUsers,
  getScratchCardMapUserById,
  updateScratchCardMapUser,
  deleteScratchCardMapUser,
  softDeleteScratchCardMapUser
};
