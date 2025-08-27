const Cosmic_Advantage_Plan_Map_user = require('../models/Cosmic_Advantage_Plan_Map_user.Model');
const Cosmic_Advantage_Plan = require('../models/Cosmic_Advantage_Plan.Model');
const Transaction = require('../models/Transaction.Model');
const Wallet = require('../models/Wallet.Model');
const User = require('../models/User.Model');

// Create a new cosmic advantage plan map user with transaction and wallet balance deduction
const createCosmicAdvantagePlanMapUser = async (req, res) => {
  try {
    const { Cosmic_Advantage_Plan_id, user_id, payment_status = 'Pending' } = req.body;

    // Validate required fields
    if (!Cosmic_Advantage_Plan_id || !user_id) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: Cosmic_Advantage_Plan_id, user_id'
      });
    }

    // Validate payment_status
    if (!['Pending', 'Failed', 'Success'].includes(payment_status)) {
      return res.status(400).json({
        success: false,
        message: 'Payment_status must be one of: Pending, Failed, Success'
      });
    }

    // Check if plan exists
    const plan = await Cosmic_Advantage_Plan.findOne({ 
      Cosmic_Advantage_Plan_id: parseInt(Cosmic_Advantage_Plan_id), 
      Status: true 
    });
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Cosmic advantage plan not found'
      });
    }

    // Check if user exists
    const user = await User.findOne({ User_id: parseInt(user_id), Status: true });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user has sufficient balance (only for successful payments)
    let userWallet = null;
    if (payment_status === 'Success') {
      userWallet = await Wallet.findOne({ 
        user_id: parseInt(user_id), 
        Status: true 
      });

      if (!userWallet || userWallet.Amount < plan.Price) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient wallet balance'
        });
      }
    }

    // Create transaction
    const transaction = new Transaction({
      transaction_type_id: 1, // Assuming 1 is for cosmic advantage payment
      'Send-By-User_id': parseInt(user_id),
      AmountType_id: 1, // Assuming 1 is for debit
      Amount: plan.Price,
      walletType_id: userWallet ? userWallet.WalletType_id : 1, // Default wallet type if no wallet found
      Transaction_status: payment_status,
      Payment_Method_details_id: 1, // Assuming 1 is for wallet payment
      Transaction_No: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      CreateBy: req.user.user_id
    });

    await transaction.save();

    // Deduct balance from wallet only if payment is successful
    let remainingBalance = null;
    if (payment_status === 'Success' && userWallet) {
      userWallet.Amount -= plan.Price;
      userWallet.UpdatedBy = req.user.user_id;
      await userWallet.save();
      remainingBalance = userWallet.Amount;
    }

    // Create cosmic advantage plan map user
    const cosmicAdvantagePlanMapUser = new Cosmic_Advantage_Plan_Map_user({
      Cosmic_Advantage_Plan_id: parseInt(Cosmic_Advantage_Plan_id),
      user_id: parseInt(user_id),
      Payment_status: payment_status,
      Trangection_id: transaction.Transaction_id,
      CreateBy: req.user.user_id
    });

    await cosmicAdvantagePlanMapUser.save();

    res.status(201).json({
      success: true,
      message: 'Cosmic advantage plan map user created successfully',
      data: {
        cosmicAdvantagePlanMapUser,
        transaction: {
          Transaction_id: transaction.Transaction_id,
          Transaction_No: transaction.Transaction_No,
          Amount: transaction.Amount,
          Transaction_status: transaction.Transaction_status
        },
        ...(remainingBalance !== null && { remainingBalance }),
        payment_status: payment_status
      }
    });
  } catch (error) {
    console.error('Error creating cosmic advantage plan map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all cosmic advantage plan map users with pagination and search
const getAllCosmicAdvantagePlanMapUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.$or = [
        { Payment_status: { $regex: search, $options: 'i' } }
      ];
    }

    const cosmicAdvantagePlanMapUsers = await Cosmic_Advantage_Plan_Map_user.find(query)
      .sort({ Advmap_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Manually populate related data
    const populatedCosmicAdvantagePlanMapUsers = await Promise.all(cosmicAdvantagePlanMapUsers.map(async (mapUser) => {
      const plan = await Cosmic_Advantage_Plan.findOne({ Cosmic_Advantage_Plan_id: mapUser.Cosmic_Advantage_Plan_id }, 'Name Price Description');
      const user = await User.findOne({ User_id: mapUser.user_id }, 'name email mobile');
      const creator = await User.findOne({ User_id: mapUser.CreateBy }, 'name email mobile');
      const updater = mapUser.UpdatedBy ? await User.findOne({ User_id: mapUser.UpdatedBy }, 'name email mobile') : null;
      const transaction = mapUser.Trangection_id ? await Transaction.findOne({ Transaction_id: mapUser.Trangection_id }, 'Transaction_No Amount Transaction_status') : null;

      return {
        ...mapUser.toObject(),
        Cosmic_Advantage_Plan_id: plan,
        user_id: user,
        CreateBy: creator,
        UpdatedBy: updater,
        Trangection_id: transaction
      };
    }));

    const totalCosmicAdvantagePlanMapUsers = await Cosmic_Advantage_Plan_Map_user.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Cosmic advantage plan map users retrieved successfully',
      data: populatedCosmicAdvantagePlanMapUsers,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCosmicAdvantagePlanMapUsers / limit),
        totalItems: totalCosmicAdvantagePlanMapUsers,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting cosmic advantage plan map users:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get cosmic advantage plan map user by ID
const getCosmicAdvantagePlanMapUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const cosmicAdvantagePlanMapUser = await Cosmic_Advantage_Plan_Map_user.findOne({ 
      Advmap_id: parseInt(id), 
      Status: true 
    });

    if (!cosmicAdvantagePlanMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Cosmic advantage plan map user not found'
      });
    }

    // Manually populate related data
    const plan = await Cosmic_Advantage_Plan.findOne({ Cosmic_Advantage_Plan_id: cosmicAdvantagePlanMapUser.Cosmic_Advantage_Plan_id }, 'Name Price Description');
    const user = await User.findOne({ User_id: cosmicAdvantagePlanMapUser.user_id }, 'name email mobile');
    const creator = await User.findOne({ User_id: cosmicAdvantagePlanMapUser.CreateBy }, 'name email mobile');
    const updater = cosmicAdvantagePlanMapUser.UpdatedBy ? await User.findOne({ User_id: cosmicAdvantagePlanMapUser.UpdatedBy }, 'name email mobile') : null;
    const transaction = cosmicAdvantagePlanMapUser.Trangection_id ? await Transaction.findOne({ Transaction_id: cosmicAdvantagePlanMapUser.Trangection_id }, 'Transaction_No Amount Transaction_status') : null;

    const populatedCosmicAdvantagePlanMapUser = {
      ...cosmicAdvantagePlanMapUser.toObject(),
      Cosmic_Advantage_Plan_id: plan,
      user_id: user,
      CreateBy: creator,
      UpdatedBy: updater,
      Trangection_id: transaction
    };

    res.status(200).json({
      success: true,
      message: 'Cosmic advantage plan map user retrieved successfully',
      data: populatedCosmicAdvantagePlanMapUser
    });
  } catch (error) {
    console.error('Error getting cosmic advantage plan map user by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update cosmic advantage plan map user
const updateCosmicAdvantagePlanMapUser = async (req, res) => {
  try {
    const { id, Payment_status, Status } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Cosmic advantage plan map user ID is required'
      });
    }

    // Validate Payment_status if provided
    if (Payment_status && !['Pending', 'Failed', 'Success'].includes(Payment_status)) {
      return res.status(400).json({
        success: false,
        message: 'Payment_status must be one of: Pending, Failed, Success'
      });
    }

    // Validate Status if provided
    if (Status !== undefined && typeof Status !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Status must be a boolean value (true or false)'
      });
    }

    const cosmicAdvantagePlanMapUser = await Cosmic_Advantage_Plan_Map_user.findOne({ 
      Advmap_id: parseInt(id), 
      Status: true 
    });

    if (!cosmicAdvantagePlanMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Cosmic advantage plan map user not found'
      });
    }

    const updateData = {
      ...(Payment_status && { Payment_status }),
      ...(Status !== undefined && { Status }),
      UpdatedBy: req.user.user_id,
      UpdatedAt: new Date()
    };

    const updatedCosmicAdvantagePlanMapUser = await Cosmic_Advantage_Plan_Map_user.findOneAndUpdate(
      { Advmap_id: parseInt(id) },
      updateData,
      { new: true }
    );

    // Manually populate related data
    const plan = await Cosmic_Advantage_Plan.findOne({ Cosmic_Advantage_Plan_id: updatedCosmicAdvantagePlanMapUser.Cosmic_Advantage_Plan_id }, 'Name Price Description');
    const user = await User.findOne({ User_id: updatedCosmicAdvantagePlanMapUser.user_id }, 'name email mobile');
    const creator = await User.findOne({ User_id: updatedCosmicAdvantagePlanMapUser.CreateBy }, 'name email mobile');
    const updater = updatedCosmicAdvantagePlanMapUser.UpdatedBy ? await User.findOne({ User_id: updatedCosmicAdvantagePlanMapUser.UpdatedBy }, 'name email mobile') : null;
    const transaction = updatedCosmicAdvantagePlanMapUser.Trangection_id ? await Transaction.findOne({ Transaction_id: updatedCosmicAdvantagePlanMapUser.Trangection_id }, 'Transaction_No Amount Transaction_status') : null;

    const populatedUpdatedCosmicAdvantagePlanMapUser = {
      ...updatedCosmicAdvantagePlanMapUser.toObject(),
      Cosmic_Advantage_Plan_id: plan,
      user_id: user,
      CreateBy: creator,
      UpdatedBy: updater,
      Trangection_id: transaction
    };

    res.status(200).json({
      success: true,
      message: 'Cosmic advantage plan map user updated successfully',
      data: populatedUpdatedCosmicAdvantagePlanMapUser
    });
  } catch (error) {
    console.error('Error updating cosmic advantage plan map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createCosmicAdvantagePlanMapUser,
  getAllCosmicAdvantagePlanMapUsers,
  getCosmicAdvantagePlanMapUserById,
  updateCosmicAdvantagePlanMapUser
};
