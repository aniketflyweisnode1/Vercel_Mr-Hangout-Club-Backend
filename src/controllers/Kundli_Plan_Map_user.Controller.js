const Kundli_Plan_Map_user = require('../models/Kundli_Plan_Map_user.Model');
const Kundli_Plan = require('../models/Kundli_Plan.Model');
const Transaction = require('../models/Transaction.Model');
const Wallet = require('../models/Wallet.Model');
const User = require('../models/User.Model');

// Create a new kundli plan map user with transaction and wallet balance deduction
const createKundliPlanMapUser = async (req, res) => {
  try {
    const { Kundli_Plan_id, user_id, payment_status } = req.body;

    // Validate required fields
    if (!Kundli_Plan_id || !user_id) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: Kundli_Plan_id, user_id'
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
    const plan = await Kundli_Plan.findOne({ 
      Kundli_Plan_id: parseInt(Kundli_Plan_id), 
      Status: true 
    });
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Kundli plan not found'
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
      transaction_type_id: 1, // Assuming 1 is for kundli plan payment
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

    // Create kundli plan map user
    const kundliPlanMapUser = new Kundli_Plan_Map_user({
      Kundli_Plan_id: parseInt(Kundli_Plan_id),
      user_id: parseInt(user_id),
      Payment_status: payment_status,
      Trangection_id: transaction.Transaction_id,
      CreateBy: req.user.user_id
    });

    await kundliPlanMapUser.save();

    res.status(201).json({
      success: true,
      message: 'Kundli plan map user created successfully',
      data: {
        kundliPlanMapUser,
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
    console.error('Error creating kundli plan map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all kundli plan map users with pagination and search
const getAllKundliPlanMapUsers = async (req, res) => {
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

    const kundliPlanMapUsers = await Kundli_Plan_Map_user.find(query)
      .sort({ Kundli_Map_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Manually populate related data
    const populatedKundliPlanMapUsers = await Promise.all(kundliPlanMapUsers.map(async (mapUser) => {
      const plan = await Kundli_Plan.findOne({ Kundli_Plan_id: mapUser.Kundli_Plan_id }, 'Name Price Description');
      const user = await User.findOne({ User_id: mapUser.user_id }, 'name email mobile');
      const creator = await User.findOne({ User_id: mapUser.CreateBy }, 'name email mobile');
      const updater = mapUser.UpdatedBy ? await User.findOne({ User_id: mapUser.UpdatedBy }, 'name email mobile') : null;
      const transaction = mapUser.Trangection_id ? await Transaction.findOne({ Transaction_id: mapUser.Trangection_id }, 'Transaction_No Amount Transaction_status') : null;

      return {
        ...mapUser.toObject(),
        Kundli_Plan_id: plan,
        user_id: user,
        CreateBy: creator,
        UpdatedBy: updater,
        Trangection_id: transaction
      };
    }));

    const totalKundliPlanMapUsers = await Kundli_Plan_Map_user.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Kundli plan map users retrieved successfully',
      data: populatedKundliPlanMapUsers,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalKundliPlanMapUsers / limit),
        totalItems: totalKundliPlanMapUsers,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting kundli plan map users:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get kundli plan map user by ID
const getKundliPlanMapUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const kundliPlanMapUser = await Kundli_Plan_Map_user.findOne({ 
      Kundli_Map_id: parseInt(id), 
      Status: true 
    });

    if (!kundliPlanMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Kundli plan map user not found'
      });
    }

    // Manually populate related data
    const plan = await Kundli_Plan.findOne({ Kundli_Plan_id: kundliPlanMapUser.Kundli_Plan_id }, 'Name Price Description');
    const user = await User.findOne({ User_id: kundliPlanMapUser.user_id }, 'name email mobile');
    const creator = await User.findOne({ User_id: kundliPlanMapUser.CreateBy }, 'name email mobile');
    const updater = kundliPlanMapUser.UpdatedBy ? await User.findOne({ User_id: kundliPlanMapUser.UpdatedBy }, 'name email mobile') : null;
    const transaction = kundliPlanMapUser.Trangection_id ? await Transaction.findOne({ Transaction_id: kundliPlanMapUser.Trangection_id }, 'Transaction_No Amount Transaction_status') : null;

    const populatedKundliPlanMapUser = {
      ...kundliPlanMapUser.toObject(),
      Kundli_Plan_id: plan,
      user_id: user,
      CreateBy: creator,
      UpdatedBy: updater,
      Trangection_id: transaction
    };

    res.status(200).json({
      success: true,
      message: 'Kundli plan map user retrieved successfully',
      data: populatedKundliPlanMapUser
    });
  } catch (error) {
    console.error('Error getting kundli plan map user by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update kundli plan map user
const updateKundliPlanMapUser = async (req, res) => {
  try {
    const { id, Payment_status, Status } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Kundli plan map user ID is required'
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

    const kundliPlanMapUser = await Kundli_Plan_Map_user.findOne({ 
      Kundli_Map_id: parseInt(id), 
      Status: true 
    });

    if (!kundliPlanMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Kundli plan map user not found'
      });
    }

    const updateData = {
      ...(Payment_status && { Payment_status }),
      ...(Status !== undefined && { Status }),
      UpdatedBy: req.user.user_id,
      UpdatedAt: new Date()
    };

    const updatedKundliPlanMapUser = await Kundli_Plan_Map_user.findOneAndUpdate(
      { Kundli_Map_id: parseInt(id) },
      updateData,
      { new: true }
    );

    // Manually populate related data
    const plan = await Kundli_Plan.findOne({ Kundli_Plan_id: updatedKundliPlanMapUser.Kundli_Plan_id }, 'Name Price Description');
    const user = await User.findOne({ User_id: updatedKundliPlanMapUser.user_id }, 'name email mobile');
    const creator = await User.findOne({ User_id: updatedKundliPlanMapUser.CreateBy }, 'name email mobile');
    const updater = updatedKundliPlanMapUser.UpdatedBy ? await User.findOne({ User_id: updatedKundliPlanMapUser.UpdatedBy }, 'name email mobile') : null;
    const transaction = updatedKundliPlanMapUser.Trangection_id ? await Transaction.findOne({ Transaction_id: updatedKundliPlanMapUser.Trangection_id }, 'Transaction_No Amount Transaction_status') : null;

    const populatedUpdatedKundliPlanMapUser = {
      ...updatedKundliPlanMapUser.toObject(),
      Kundli_Plan_id: plan,
      user_id: user,
      CreateBy: creator,
      UpdatedBy: updater,
      Trangection_id: transaction
    };

    res.status(200).json({
      success: true,
      message: 'Kundli plan map user updated successfully',
      data: populatedUpdatedKundliPlanMapUser
    });
  } catch (error) {
    console.error('Error updating kundli plan map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createKundliPlanMapUser,
  getAllKundliPlanMapUsers,
  getKundliPlanMapUserById,
  updateKundliPlanMapUser
};
