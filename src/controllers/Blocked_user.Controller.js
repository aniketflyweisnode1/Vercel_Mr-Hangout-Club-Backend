const Blocked_user = require('../models/Blocked_user.Model');

// Create new blocked user
const createBlockedUser = async (req, res) => {
  try {
    const { Blocked_user_id, Description } = req.body;
    const userId = req.user.user_id;

    // Check if already blocked
    const existingBlock = await Blocked_user.findOne({
      Blocked_user_id: parseInt(Blocked_user_id),
      CreateBy: userId,
      Status: true
    });

    if (existingBlock) {
      return res.status(400).json({
        success: false,
        message: 'User is already blocked'
      });
    }

    const newBlockedUser = new Blocked_user({
      Blocked_user_id: parseInt(Blocked_user_id),
      Description,
      CreateBy: userId
    });

    const savedBlockedUser = await newBlockedUser.save();

    res.status(201).json({
      success: true,
      message: 'User blocked successfully',
      data: savedBlockedUser
    });
  } catch (error) {
    console.error('Error creating blocked user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update blocked user
const updateBlockedUser = async (req, res) => {
  try {
    const { Blocked_id, ...updateData } = req.body;
    const userId = req.user.user_id;

    if (!Blocked_id) {
      return res.status(400).json({
        success: false,
        message: 'Blocked_id is required in request body'
      });
    }

    updateData.UpdatedBy = userId;

    const updatedBlockedUser = await Blocked_user.findOneAndUpdate(
      { Blocked_id: parseInt(Blocked_id) },
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedBlockedUser) {
      return res.status(404).json({
        success: false,
        message: 'Blocked user record not found'
      });
    }

    res.json({
      success: true,
      message: 'Blocked user updated successfully',
      data: updatedBlockedUser
    });
  } catch (error) {
    console.error('Error updating blocked user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Block/Unblock user
const blockUnblockUser = async (req, res) => {
  try {
    const { Blocked_user_id, Blocked_Status } = req.body;
    const userId = req.user.user_id;

    // Find existing block record
    let blockedUser = await Blocked_user.findOne({
      Blocked_user_id: parseInt(Blocked_user_id),
      CreateBy: userId
    });

    if (blockedUser) {
      // Update existing record
      blockedUser.Blocked_Status = Blocked_Status;
      blockedUser.UpdatedBy = userId;
      await blockedUser.save();
    } else {
      // Create new block record
      blockedUser = new Blocked_user({
        Blocked_user_id: parseInt(Blocked_user_id),
        Blocked_Status,
        CreateBy: userId
      });
      await blockedUser.save();
    }

    const action = Blocked_Status ? 'blocked' : 'unblocked';
    res.json({
      success: true,
      message: `User ${action} successfully`,
      data: blockedUser
    });
  } catch (error) {
    console.error('Error blocking/unblocking user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get blocked user by ID (only blocked users)
const getBlockedUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const blockedUser = await Blocked_user.findOne({ 
      Blocked_id: parseInt(id),
      Blocked_Status: true,
      Status: true 
    });

    if (!blockedUser) {
      return res.status(404).json({
        success: false,
        message: 'Blocked user not found'
      });
    }

    res.json({
      success: true,
      data: blockedUser
    });
  } catch (error) {
    console.error('Error getting blocked user by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all blocked users (only blocked users)
const getAllBlockedUsers = async (req, res) => {
  try {
    const blockedUsers = await Blocked_user.find({ 
      Blocked_Status: true,
      Status: true 
    }).sort({ CreateAt: -1 });

    res.json({
      success: true,
      data: blockedUsers
    });
  } catch (error) {
    console.error('Error getting all blocked users:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createBlockedUser,
  updateBlockedUser,
  blockUnblockUser,
  getBlockedUserById,
  getAllBlockedUsers
};
