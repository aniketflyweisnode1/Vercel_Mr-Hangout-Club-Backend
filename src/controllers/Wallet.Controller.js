const Wallet = require('../models/Wallet.Model');
const WalletType = require('../models/WalletType.Model');
const User = require('../models/User.Model');

// Helper function to populate Wallet relations
const populateWalletRelations = async (wallet) => {
  const walletObj = wallet.toObject ? wallet.toObject() : wallet;
  
  // Fetch WalletType data
  if (wallet.WalletType_id) {
    const walletType = await WalletType.findOne({ walletType_id: wallet.WalletType_id });
    walletObj.walletType = walletType ? { walletType: walletType.walletType, Description: walletType.Description } : null;
  }
  
  // Fetch user data
  if (wallet.user_id) {
    const user = await User.findOne({ User_id: wallet.user_id });
    walletObj.user = user ? { name: user.name, email: user.email } : null;
  }
  
  // Fetch CreateBy user data
  if (wallet.CreateBy) {
    const createByUser = await User.findOne({ User_id: wallet.CreateBy });
    walletObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }
  
  // Fetch UpdatedBy user data
  if (wallet.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: wallet.UpdatedBy });
    walletObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }
  
  return walletObj;
};

// Create wallets for a new user (called from User controller)
const createWalletsForUser = async (userId, createBy = null) => {
  try {
    // Get all wallet types
    const walletTypes = await WalletType.find({ Status: true });
    
    const wallets = [];
    
    // Create a wallet for each wallet type with default amount 0
    for (const walletType of walletTypes) {
      const walletData = {
        WalletType_id: walletType.walletType_id,
        Amount: 0,
        user_id: userId,
        Status: true,
        CreateBy: createBy,
        CreateAt: new Date(),
        UpdatedAt: new Date()
      };
      
      const wallet = new Wallet(walletData);
      await wallet.save();
      wallets.push(wallet);
    }
    
    return wallets;
  } catch (error) {
    console.error('Error creating wallets for user:', error);
    throw error;
  }
};

// Create a new wallet
const createWallet = async (req, res) => {
  try {
    const {
      WalletType_id,
      Amount = 0,
      user_id,
      Status = true
    } = req.body;

    // Check if wallet already exists for this user and wallet type
    const existingWallet = await Wallet.findOne({ 
      WalletType_id, 
      user_id 
    });

    if (existingWallet) {
      return res.status(400).json({
        success: false,
        message: 'Wallet already exists for this user and wallet type'
      });
    }

    // Verify wallet type exists
    const walletType = await WalletType.findOne({ walletType_id: WalletType_id });
    if (!walletType) {
      return res.status(400).json({
        success: false,
        message: 'Wallet type not found'
      });
    }

    // Verify user exists
    const user = await User.findOne({ User_id: user_id });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    const walletData = {
      WalletType_id,
      Amount,
      user_id,
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const wallet = new Wallet(walletData);
    await wallet.save();

    // Populate relations
    const walletWithRelations = await populateWalletRelations(wallet);

    res.status(201).json({
      success: true,
      message: 'Wallet created successfully',
      data: walletWithRelations
    });

  } catch (error) {
    console.error('Error creating wallet:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all wallets
const getAllWallets = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, user_id, walletType_id } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { Amount: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // User filter
    if (user_id) {
      query.user_id = parseInt(user_id);
    }

    // Wallet type filter
    if (walletType_id) {
      query.WalletType_id = parseInt(walletType_id);
    }

    const wallets = await Wallet.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const walletsWithRelations = await Promise.all(wallets.map(populateWalletRelations));

    const total = await Wallet.countDocuments(query);

    res.status(200).json({
      success: true,
      data: walletsWithRelations,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching wallets:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get wallet by ID
const getWalletById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const wallet = await Wallet.findOne({ Wallet_id: id });

    if (!wallet) {
      return res.status(404).json({
        success: false,
        message: 'Wallet not found'
      });
    }

    // Populate relations manually
    const walletWithRelations = await populateWalletRelations(wallet);

    res.status(200).json({
      success: true,
      data: walletWithRelations
    });

  } catch (error) {
    console.error('Error fetching wallet:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get wallets by user ID
const getWalletsByUserId = async (req, res) => {
  try {
    const { user_id } = req.params;
    
    const wallets = await Wallet.find({ user_id: parseInt(user_id) });

    // Populate relations manually
    const walletsWithRelations = await Promise.all(wallets.map(populateWalletRelations));

    res.status(200).json({
      success: true,
      data: walletsWithRelations
    });

  } catch (error) {
    console.error('Error fetching user wallets:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update wallet amount (for transaction success)
const updateWalletAmount = async (walletTypeId, userId, amount, isAdd = true) => {
  try {
    const wallet = await Wallet.findOne({ 
      WalletType_id: walletTypeId, 
      user_id: userId 
    });

    if (!wallet) {
      throw new Error('Wallet not found');
    }

    const newAmount = isAdd ? wallet.Amount + amount : wallet.Amount - amount;
    
    if (newAmount < 0) {
      throw new Error('Insufficient balance');
    }

    wallet.Amount = newAmount;
    wallet.UpdatedAt = new Date();
    await wallet.save();

    return wallet;
  } catch (error) {
    console.error('Error updating wallet amount:', error);
    throw error;
  }
};

// Update wallet
const updateWallet = async (req, res) => {
  try {
    const { 
      id, 
      WalletType_id, 
      Amount, 
      user_id, 
      Status 
    } = req.body;

    // Check if wallet exists
    const existingWallet = await Wallet.findOne({ Wallet_id: id });
    if (!existingWallet) {
      return res.status(404).json({
        success: false,
        message: 'Wallet not found'
      });
    }

    // Check if wallet already exists for this user and wallet type (if changing wallet type)
    if (WalletType_id && WalletType_id !== existingWallet.WalletType_id) {
      const duplicateWallet = await Wallet.findOne({
        WalletType_id,
        user_id: user_id || existingWallet.user_id,
        Wallet_id: { $ne: id }
      });

      if (duplicateWallet) {
        return res.status(400).json({
          success: false,
          message: 'Wallet already exists for this user and wallet type'
        });
      }
    }

    const updateData = {
      ...req.body,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedWallet = await Wallet.findOneAndUpdate(
      { Wallet_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const walletWithRelations = await populateWalletRelations(updatedWallet);

    res.status(200).json({
      success: true,
      message: 'Wallet updated successfully',
      data: walletWithRelations
    });

  } catch (error) {
    console.error('Error updating wallet:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete wallet
const deleteWallet = async (req, res) => {
  try {
    const { id } = req.params;

    const wallet = await Wallet.findOne({ Wallet_id: id });
    if (!wallet) {
      return res.status(404).json({
        success: false,
        message: 'Wallet not found'
      });
    }

    await Wallet.findOneAndDelete({ Wallet_id: id });

    res.status(200).json({
      success: true,
      message: 'Wallet deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting wallet:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete wallet (update status to false)
const softDeleteWallet = async (req, res) => {
  try {
    const { id } = req.params;

    const wallet = await Wallet.findOne({ Wallet_id: id });
    if (!wallet) {
      return res.status(404).json({
        success: false,
        message: 'Wallet not found'
      });
    }

    const updatedWallet = await Wallet.findOneAndUpdate(
      { Wallet_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    // Populate relations manually
    const walletWithRelations = await populateWalletRelations(updatedWallet);

    res.status(200).json({
      success: true,
      message: 'Wallet deactivated successfully',
      data: walletWithRelations
    });

  } catch (error) {
    console.error('Error deactivating wallet:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createWalletsForUser,
  createWallet,
  getAllWallets,
  getWalletById,
  getWalletsByUserId,
  updateWalletAmount,
  updateWallet,
  deleteWallet,
  softDeleteWallet
};
