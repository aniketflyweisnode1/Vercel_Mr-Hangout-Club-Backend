const WalletType = require('../models/WalletType.Model');
const User = require('../models/User.Model');

// Helper function to populate WalletType relations
const populateWalletTypeRelations = async (walletType) => {
  const walletTypeObj = walletType.toObject ? walletType.toObject() : walletType;
  
  // Fetch CreateBy user data
  if (walletType.CreateBy) {
    const createByUser = await User.findOne({ User_id: walletType.CreateBy });
    walletTypeObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }
  
  // Fetch UpdatedBy user data
  if (walletType.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: walletType.UpdatedBy });
    walletTypeObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }
  
  return walletTypeObj;
};

// Create a new wallet type
const createWalletType = async (req, res) => {
  try {
    const {
      walletType,
      Description,
      Status = true
    } = req.body;

    // Check if wallet type already exists with same name
    const existingWalletType = await WalletType.findOne({ walletType });

    if (existingWalletType) {
      return res.status(400).json({
        success: false,
        message: 'Wallet type with this name already exists'
      });
    }

    const walletTypeData = {
      walletType,
      Description,
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const newWalletType = new WalletType(walletTypeData);
    await newWalletType.save();

    res.status(201).json({
      success: true,
      message: 'Wallet type created successfully',
      data: newWalletType
    });

  } catch (error) {
    console.error('Error creating wallet type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all wallet types
const getAllWalletTypes = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { walletType: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    const walletTypes = await WalletType.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const walletTypesWithRelations = await Promise.all(walletTypes.map(populateWalletTypeRelations));

    const total = await WalletType.countDocuments(query);

    res.status(200).json({
      success: true,
      data: walletTypesWithRelations,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching wallet types:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get wallet type by ID
const getWalletTypeById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const walletType = await WalletType.findOne({ walletType_id: id });

    if (!walletType) {
      return res.status(404).json({
        success: false,
        message: 'Wallet type not found'
      });
    }

    // Populate relations manually
    const walletTypeWithRelations = await populateWalletTypeRelations(walletType);

    res.status(200).json({
      success: true,
      data: walletTypeWithRelations
    });

  } catch (error) {
    console.error('Error fetching wallet type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update wallet type
const updateWalletType = async (req, res) => {
  try {
    const { 
      id, 
      walletType, 
      Description, 
      Status 
    } = req.body;

    // Check if wallet type exists
    const existingWalletType = await WalletType.findOne({ walletType_id: id });
    if (!existingWalletType) {
      return res.status(404).json({
        success: false,
        message: 'Wallet type not found'
      });
    }

    // Check if name is already taken by another wallet type
    if (walletType && walletType !== existingWalletType.walletType) {
      const duplicateWalletType = await WalletType.findOne({
        walletType,
        walletType_id: { $ne: id }
      });

      if (duplicateWalletType) {
        return res.status(400).json({
          success: false,
          message: 'Wallet type with this name already exists'
        });
      }
    }

    const updateData = {
      ...req.body,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedWalletType = await WalletType.findOneAndUpdate(
      { walletType_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const walletTypeWithRelations = await populateWalletTypeRelations(updatedWalletType);

    res.status(200).json({
      success: true,
      message: 'Wallet type updated successfully',
      data: walletTypeWithRelations
    });

  } catch (error) {
    console.error('Error updating wallet type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete wallet type
const deleteWalletType = async (req, res) => {
  try {
    const { id } = req.params;

    const walletType = await WalletType.findOne({ walletType_id: id });
    if (!walletType) {
      return res.status(404).json({
        success: false,
        message: 'Wallet type not found'
      });
    }

    await WalletType.findOneAndDelete({ walletType_id: id });

    res.status(200).json({
      success: true,
      message: 'Wallet type deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting wallet type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete wallet type (update status to false)
const softDeleteWalletType = async (req, res) => {
  try {
    const { id } = req.params;

    const walletType = await WalletType.findOne({ walletType_id: id });
    if (!walletType) {
      return res.status(404).json({
        success: false,
        message: 'Wallet type not found'
      });
    }

    const updatedWalletType = await WalletType.findOneAndUpdate(
      { walletType_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    // Populate relations manually
    const walletTypeWithRelations = await populateWalletTypeRelations(updatedWalletType);

    res.status(200).json({
      success: true,
      message: 'Wallet type deactivated successfully',
      data: walletTypeWithRelations
    });

  } catch (error) {
    console.error('Error deactivating wallet type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createWalletType,
  getAllWalletTypes,
  getWalletTypeById,
  updateWalletType,
  deleteWalletType,
  softDeleteWalletType
};
