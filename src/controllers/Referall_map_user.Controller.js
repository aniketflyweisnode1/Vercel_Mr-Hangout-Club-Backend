const Referall_map_user = require('../models/Referall_map_user.Model');
const User = require('../models/User.Model');
const Transaction = require('../models/Transaction.Model');
const { updateWalletAmount } = require('./Wallet.Controller');

// Helper function to populate Referall_map_user relations
const populateReferallMapUserRelations = async (referallMapUser) => {
  const referallMapUserObj = referallMapUser.toObject ? referallMapUser.toObject() : referallMapUser;
  
  // Fetch Byuser data
  if (referallMapUser.Byuser_id) {
    const byUser = await User.findOne({ User_id: referallMapUser.Byuser_id });
    referallMapUserObj.byUser = byUser ? { name: byUser.name, email: byUser.email } : null;
  }
  
  // Fetch CreateBy user data
  if (referallMapUser.CreateBy) {
    const createByUser = await User.findOne({ User_id: referallMapUser.CreateBy });
    referallMapUserObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }
  
  // Fetch UpdatedBy user data
  if (referallMapUser.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: referallMapUser.UpdatedBy });
    referallMapUserObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }
  
  return referallMapUserObj;
};

// Generate unique transaction number for referral
const generateReferralTransactionNumber = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `REF${timestamp}${random}`;
};

// Create a new referral map user
const createReferallMapUser = async (req, res) => {
  try {
    const {
      Byuser_id,
      Earning_Amount,
      Status = true
    } = req.body;

    // Validate user exists
    const byUser = await User.findOne({ User_id: Byuser_id });
    if (!byUser) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if referral already exists for this user
    const existingReferall = await Referall_map_user.findOne({ Byuser_id });
    if (existingReferall) {
      return res.status(400).json({
        success: false,
        message: 'Referral already exists for this user'
      });
    }

    const referallData = {
      Byuser_id,
      Earning_Amount,
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const referallMapUser = new Referall_map_user(referallData);
    await referallMapUser.save();

    // Create transaction for referral earning
    try {
      const transactionData = {
        transaction_type_id: 1, // Assuming 1 is for referral earnings
        'Send-By-User_id': Byuser_id,
        AmountType_id: 1, // Assuming 1 is for referral amount type
        Amount: Earning_Amount,
        walletType_id: 1, // Assuming 1 is the main wallet type
        Transaction_status: 'Success',
        Payment_Method_details_id: 1, // Default payment method
        Transaction_No: generateReferralTransactionNumber(),
        Status: true,
        CreateBy: req.user?.user_id || null,
        CreateAt: new Date(),
        UpdatedAt: new Date()
      };

      const transaction = new Transaction(transactionData);
      await transaction.save();

      // Update wallet amount
      await updateWalletAmount(1, Byuser_id, Earning_Amount, true);

    } catch (transactionError) {
      console.error('Error creating transaction for referral:', transactionError);
      // Don't fail the referral creation if transaction creation fails
    }

    // Populate relations
    const referallMapUserWithRelations = await populateReferallMapUserRelations(referallMapUser);

    res.status(201).json({
      success: true,
      message: 'Referral created successfully',
      data: referallMapUserWithRelations
    });

  } catch (error) {
    console.error('Error creating referral:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all referral map users
const getAllReferallMapUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, user_id } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { Earning_Amount: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // User filter
    if (user_id) {
      query.Byuser_id = parseInt(user_id);
    }

    const referallMapUsers = await Referall_map_user.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const referallMapUsersWithRelations = await Promise.all(referallMapUsers.map(populateReferallMapUserRelations));

    const total = await Referall_map_user.countDocuments(query);

    res.status(200).json({
      success: true,
      data: referallMapUsersWithRelations,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching referral map users:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get referral map user by ID
const getReferallMapUserById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const referallMapUser = await Referall_map_user.findOne({ Referall_map_user_id: id });

    if (!referallMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Referral map user not found'
      });
    }

    // Populate relations manually
    const referallMapUserWithRelations = await populateReferallMapUserRelations(referallMapUser);

    res.status(200).json({
      success: true,
      data: referallMapUserWithRelations
    });

  } catch (error) {
    console.error('Error fetching referral map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get referral map user by user ID
const getReferallMapUserByUserId = async (req, res) => {
  try {
    const { user_id } = req.params;
    
    const referallMapUser = await Referall_map_user.findOne({ Byuser_id: parseInt(user_id) });

    if (!referallMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Referral not found for this user'
      });
    }

    // Populate relations manually
    const referallMapUserWithRelations = await populateReferallMapUserRelations(referallMapUser);

    res.status(200).json({
      success: true,
      data: referallMapUserWithRelations
    });

  } catch (error) {
    console.error('Error fetching referral by user ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update referral map user
const updateReferallMapUser = async (req, res) => {
  try {
    const { 
      id, 
      Byuser_id, 
      Earning_Amount, 
      Status 
    } = req.body;

    // Check if referral exists
    const existingReferall = await Referall_map_user.findOne({ Referall_map_user_id: id });
    if (!existingReferall) {
      return res.status(404).json({
        success: false,
        message: 'Referral map user not found'
      });
    }

    // Check if user exists if changing Byuser_id
    if (Byuser_id && Byuser_id !== existingReferall.Byuser_id) {
      const user = await User.findOne({ User_id: Byuser_id });
      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'User not found'
        });
      }

      // Check if referral already exists for the new user
      const duplicateReferall = await Referall_map_user.findOne({
        Byuser_id,
        Referall_map_user_id: { $ne: id }
      });

      if (duplicateReferall) {
        return res.status(400).json({
          success: false,
          message: 'Referral already exists for this user'
        });
      }
    }

    const updateData = {
      ...req.body,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedReferall = await Referall_map_user.findOneAndUpdate(
      { Referall_map_user_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const referallMapUserWithRelations = await populateReferallMapUserRelations(updatedReferall);

    res.status(200).json({
      success: true,
      message: 'Referral map user updated successfully',
      data: referallMapUserWithRelations
    });

  } catch (error) {
    console.error('Error updating referral map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete referral map user
const deleteReferallMapUser = async (req, res) => {
  try {
    const { id } = req.params;

    const referallMapUser = await Referall_map_user.findOne({ Referall_map_user_id: id });
    if (!referallMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Referral map user not found'
      });
    }

    await Referall_map_user.findOneAndDelete({ Referall_map_user_id: id });

    res.status(200).json({
      success: true,
      message: 'Referral map user deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting referral map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete referral map user (update status to false)
const softDeleteReferallMapUser = async (req, res) => {
  try {
    const { id } = req.params;

    const referallMapUser = await Referall_map_user.findOne({ Referall_map_user_id: id });
    if (!referallMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Referral map user not found'
      });
    }

    const updatedReferall = await Referall_map_user.findOneAndUpdate(
      { Referall_map_user_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    // Populate relations manually
    const referallMapUserWithRelations = await populateReferallMapUserRelations(updatedReferall);

    res.status(200).json({
      success: true,
      message: 'Referral map user deactivated successfully',
      data: referallMapUserWithRelations
    });

  } catch (error) {
    console.error('Error deactivating referral map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createReferallMapUser,
  getAllReferallMapUsers,
  getReferallMapUserById,
  getReferallMapUserByUserId,
  updateReferallMapUser,
  deleteReferallMapUser,
  softDeleteReferallMapUser
};
