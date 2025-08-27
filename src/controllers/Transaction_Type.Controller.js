const Transaction_Type = require('../models/Transaction_Type.Model');
const User = require('../models/User.Model');

// Helper function to populate Transaction_Type relations
const populateTransactionTypeRelations = async (transactionType) => {
  const transactionTypeObj = transactionType.toObject ? transactionType.toObject() : transactionType;
  
  // Fetch CreateBy user data
  if (transactionType.CreateBy) {
    const createByUser = await User.findOne({ User_id: transactionType.CreateBy });
    transactionTypeObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }
  
  // Fetch UpdatedBy user data
  if (transactionType.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: transactionType.UpdatedBy });
    transactionTypeObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }
  
  return transactionTypeObj;
};

// Create a new transaction type
const createTransactionType = async (req, res) => {
  try {
    const {
      emozi,
      transaction_type,
      Description,
      Status = true
    } = req.body;

    // Check if transaction type already exists with same name
    const existingTransactionType = await Transaction_Type.findOne({ transaction_type });

    if (existingTransactionType) {
      return res.status(400).json({
        success: false,
        message: 'Transaction type with this name already exists'
      });
    }

    const transactionTypeData = {
      emozi,
      transaction_type,
      Description,
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const transactionType = new Transaction_Type(transactionTypeData);
    await transactionType.save();

    res.status(201).json({
      success: true,
      message: 'Transaction type created successfully',
      data: transactionType
    });

  } catch (error) {
    console.error('Error creating transaction type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all transaction types
const getAllTransactionTypes = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { transaction_type: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } },
        { emozi: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    const transactionTypes = await Transaction_Type.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const transactionTypesWithRelations = await Promise.all(transactionTypes.map(populateTransactionTypeRelations));

    const total = await Transaction_Type.countDocuments(query);

    res.status(200).json({
      success: true,
      data: transactionTypesWithRelations,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching transaction types:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get transaction type by ID
const getTransactionTypeById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const transactionType = await Transaction_Type.findOne({ transaction_type_id: id });

    if (!transactionType) {
      return res.status(404).json({
        success: false,
        message: 'Transaction type not found'
      });
    }

    // Populate relations manually
    const transactionTypeWithRelations = await populateTransactionTypeRelations(transactionType);

    res.status(200).json({
      success: true,
      data: transactionTypeWithRelations
    });

  } catch (error) {
    console.error('Error fetching transaction type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update transaction type
const updateTransactionType = async (req, res) => {
  try {
    const { 
      id, 
      emozi, 
      transaction_type, 
      Description, 
      Status 
    } = req.body;

    // Check if transaction type exists
    const existingTransactionType = await Transaction_Type.findOne({ transaction_type_id: id });
    if (!existingTransactionType) {
      return res.status(404).json({
        success: false,
        message: 'Transaction type not found'
      });
    }

    // Check if name is already taken by another transaction type
    if (transaction_type && transaction_type !== existingTransactionType.transaction_type) {
      const duplicateTransactionType = await Transaction_Type.findOne({
        transaction_type,
        transaction_type_id: { $ne: id }
      });

      if (duplicateTransactionType) {
        return res.status(400).json({
          success: false,
          message: 'Transaction type with this name already exists'
        });
      }
    }

    const updateData = {
      ...req.body,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedTransactionType = await Transaction_Type.findOneAndUpdate(
      { transaction_type_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const transactionTypeWithRelations = await populateTransactionTypeRelations(updatedTransactionType);

    res.status(200).json({
      success: true,
      message: 'Transaction type updated successfully',
      data: transactionTypeWithRelations
    });

  } catch (error) {
    console.error('Error updating transaction type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete transaction type
const deleteTransactionType = async (req, res) => {
  try {
    const { id } = req.params;

    const transactionType = await Transaction_Type.findOne({ transaction_type_id: id });
    if (!transactionType) {
      return res.status(404).json({
        success: false,
        message: 'Transaction type not found'
      });
    }

    await Transaction_Type.findOneAndDelete({ transaction_type_id: id });

    res.status(200).json({
      success: true,
      message: 'Transaction type deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting transaction type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete transaction type (update status to false)
const softDeleteTransactionType = async (req, res) => {
  try {
    const { id } = req.params;

    const transactionType = await Transaction_Type.findOne({ transaction_type_id: id });
    if (!transactionType) {
      return res.status(404).json({
        success: false,
        message: 'Transaction type not found'
      });
    }

    const updatedTransactionType = await Transaction_Type.findOneAndUpdate(
      { transaction_type_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    // Populate relations manually
    const transactionTypeWithRelations = await populateTransactionTypeRelations(updatedTransactionType);

    res.status(200).json({
      success: true,
      message: 'Transaction type deactivated successfully',
      data: transactionTypeWithRelations
    });

  } catch (error) {
    console.error('Error deactivating transaction type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createTransactionType,
  getAllTransactionTypes,
  getTransactionTypeById,
  updateTransactionType,
  deleteTransactionType,
  softDeleteTransactionType
};
