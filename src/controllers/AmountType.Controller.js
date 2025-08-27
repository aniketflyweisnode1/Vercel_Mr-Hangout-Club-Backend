const AmountType = require('../models/AmountType.Model');
const User = require('../models/User.Model');

// Helper function to populate AmountType relations
const populateAmountTypeRelations = async (amountType) => {
  const amountTypeObj = amountType.toObject ? amountType.toObject() : amountType;
  
  // Fetch CreateBy user data
  if (amountType.CreateBy) {
    const createByUser = await User.findOne({ User_id: amountType.CreateBy });
    amountTypeObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }
  
  // Fetch UpdatedBy user data
  if (amountType.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: amountType.UpdatedBy });
    amountTypeObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }
  
  return amountTypeObj;
};

// Create a new amount type
const createAmountType = async (req, res) => {
  try {
    // Check if AmountType model is properly imported
    if (!AmountType || typeof AmountType.findOne !== 'function') {
      console.error('AmountType model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const {
      AmountType: amountTypeName,
      Description,
      Status = true
    } = req.body;

    // Check if amount type already exists with same name
    const existingAmountType = await AmountType.findOne({ AmountType: amountTypeName });

    if (existingAmountType) {
      return res.status(400).json({
        success: false,
        message: 'Amount type with this name already exists'
      });
    }

    const amountTypeData = {
      AmountType: amountTypeName,
      Description,
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const amountType = new AmountType(amountTypeData);
    await amountType.save();

    res.status(201).json({
      success: true,
      message: 'Amount type created successfully',
      data: amountType
    });

  } catch (error) {
    console.error('Error creating amount type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all amount types
const getAllAmountTypes = async (req, res) => {
  try {
    // Check if AmountType model is properly imported
    if (!AmountType || typeof AmountType.find !== 'function') {
      console.error('AmountType model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const { page = 1, limit = 10, search, status } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { AmountType: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    const amountTypes = await AmountType.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const amountTypesWithRelations = await Promise.all(amountTypes.map(populateAmountTypeRelations));

    const total = await AmountType.countDocuments(query);

    res.status(200).json({
      success: true,
      data: amountTypesWithRelations,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching amount types:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get amount type by ID
const getAmountTypeById = async (req, res) => {
  try {
    // Check if AmountType model is properly imported
    if (!AmountType || typeof AmountType.findOne !== 'function') {
      console.error('AmountType model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const { id } = req.params;
    
    // Validate that id is provided and is a valid number
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        message: 'ID is required and must be a valid number'
      });
    }

    const amountTypeId = parseInt(id);
    const amountType = await AmountType.findOne({ AmountType_id: amountTypeId });

    if (!amountType) {
      return res.status(404).json({
        success: false,
        message: 'Amount type not found'
      });
    }

    // Populate relations manually
    const amountTypeWithRelations = await populateAmountTypeRelations(amountType);

    res.status(200).json({
      success: true,
      data: amountTypeWithRelations
    });

  } catch (error) {
    console.error('Error fetching amount type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update amount type
const updateAmountType = async (req, res) => {
  try {
    // Check if AmountType model is properly imported
    if (!AmountType || typeof AmountType.findOne !== 'function') {
      console.error('AmountType model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const { 
      id, 
      AmountType: amountTypeName, 
      Description 
    } = req.body;

    // Validate that AmountType_id is provided and is a valid number
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        message: 'AmountType_id is required and must be a valid number'
      });
    }

    const amountTypeId = parseInt(id);

    // Check if amount type exists
    const existingAmountType = await AmountType.findOne({ AmountType_id: amountTypeId });
    if (!existingAmountType) {
      return res.status(404).json({
        success: false,
        message: 'Amount type not found'
      });
    }

    // Check if name is already taken by another amount type
    if (amountTypeName && amountTypeName !== existingAmountType.AmountType) {
      const duplicateAmountType = await AmountType.findOne({
        AmountType: amountTypeName,
        AmountType_id: { $ne: amountTypeId }
      });

      if (duplicateAmountType) {
        return res.status(400).json({
          success: false,
          message: 'Amount type with this name already exists'
        });
      }
    }

    const updateData = {
      UpdatedBy: req.user?.user_id || null,
      UpdatedAt: new Date()
    };

    if (amountTypeName) updateData.AmountType = amountTypeName;
    if (Description) updateData.Description = Description;

    const updatedAmountType = await AmountType.findOneAndUpdate(
      { AmountType_id: amountTypeId },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const amountTypeWithRelations = await populateAmountTypeRelations(updatedAmountType);

    res.status(200).json({
      success: true,
      message: 'Amount type updated successfully',
      data: amountTypeWithRelations
    });

  } catch (error) {
    console.error('Error updating amount type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete amount type
const deleteAmountType = async (req, res) => {
  try {
    // Check if AmountType model is properly imported
    if (!AmountType || typeof AmountType.findOne !== 'function') {
      console.error('AmountType model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const { id } = req.params;
    
    // Validate that id is provided and is a valid number
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        message: 'ID is required and must be a valid number'
      });
    }

    const amountTypeId = parseInt(id);

    const amountType = await AmountType.findOne({ AmountType_id: amountTypeId });
    if (!amountType) {
      return res.status(404).json({
        success: false,
        message: 'Amount type not found'
      });
    }

    await AmountType.findOneAndDelete({ AmountType_id: amountTypeId });

    res.status(200).json({
      success: true,
      message: 'Amount type deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting amount type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete amount type (update status to false)
const softDeleteAmountType = async (req, res) => {
  try {
    // Check if AmountType model is properly imported
    if (!AmountType || typeof AmountType.findOne !== 'function') {
      console.error('AmountType model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const { id } = req.params;
    
    // Validate that id is provided and is a valid number
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        message: 'ID is required and must be a valid number'
      });
    }

    const amountTypeId = parseInt(id);

    const amountType = await AmountType.findOne({ AmountType_id: amountTypeId });
    if (!amountType) {
      return res.status(404).json({
        success: false,
        message: 'Amount type not found'
      });
    }

    const updatedAmountType = await AmountType.findOneAndUpdate(
      { AmountType_id: amountTypeId },
      {
        Status: false,
        UpdatedBy: req.user?.user_id || null,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    // Populate relations manually
    const amountTypeWithRelations = await populateAmountTypeRelations(updatedAmountType);

    res.status(200).json({
      success: true,
      message: 'Amount type deactivated successfully',
      data: amountTypeWithRelations
    });

  } catch (error) {
    console.error('Error deactivating amount type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createAmountType,
  getAllAmountTypes,
  getAmountTypeById,
  updateAmountType,
  deleteAmountType,
  softDeleteAmountType
};