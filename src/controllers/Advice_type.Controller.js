const Advice_type = require('../models/Advice_type.Model');
const User = require('../models/User.Model');

// Helper function to populate user data
const populateUserData = async (data) => {
  if (data.CreateBy) {
    const createByUser = await User.findOne({ User_id: data.CreateBy });
    data.CreateBy = createByUser ? {
      User_id: createByUser.User_id,
      name: createByUser.name,
      email: createByUser.email
    } : null;
  }
  if (data.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: data.UpdatedBy });
    data.UpdatedBy = updatedByUser ? {
      User_id: updatedByUser.User_id,
      name: updatedByUser.name,
      email: updatedByUser.email
    } : null;
  }
  return data;
};

// Create new advice type
const createAdviceType = async (req, res) => {
  try {
    // Check if Advice_type model is properly imported
    if (!Advice_type || typeof Advice_type.findOne !== 'function') {
      console.error('Advice_type model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const {
      Advice_type: adviceTypeName,
      emozi,
      Description,
      Status = true
    } = req.body;

    // Check if advice type already exists
    const existingAdviceType = await Advice_type.findOne({ Advice_type: adviceTypeName.trim() });
    if (existingAdviceType) {
      return res.status(400).json({
        success: false,
        message: 'Advice type already exists'
      });
    }

    const adviceTypeData = {
      Advice_type: adviceTypeName.trim(),
      emozi: emozi.trim(),
      Description: Description.trim(),
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const adviceType = new Advice_type(adviceTypeData);
    await adviceType.save();

    // Populate user data
    const populatedData = await populateUserData(adviceType.toObject());

    res.status(201).json({
      success: true,
      message: 'Advice type created successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error creating advice type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all advice types with search and pagination
const getAllAdviceTypes = async (req, res) => {
  try {
    // Check if Advice_type model is properly imported
    if (!Advice_type || typeof Advice_type.find !== 'function') {
      console.error('Advice_type model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const { page = 1, limit = 10, search, status } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    } else {
      query.Status = true; // Default to active records
    }

    if (search) {
      query.$or = [
        { Advice_type: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } },
        { emozi: { $regex: search, $options: 'i' } }
      ];
    }

    const adviceTypes = await Advice_type.find(query)
      .sort({ CreateAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Advice_type.countDocuments(query);

    // Populate user data for each advice type
    const populatedAdviceTypes = await Promise.all(
      adviceTypes.map(async (adviceType) => {
        return await populateUserData(adviceType.toObject());
      })
    );

    res.status(200).json({
      success: true,
      message: 'Advice types retrieved successfully',
      data: populatedAdviceTypes,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting advice types:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get advice type by ID
const getAdviceTypeById = async (req, res) => {
  try {
    // Check if Advice_type model is properly imported
    if (!Advice_type || typeof Advice_type.findOne !== 'function') {
      console.error('Advice_type model is not properly imported or initialized');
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

    const adviceTypeId = parseInt(id);
    const adviceType = await Advice_type.findOne({ Advice_type_id: adviceTypeId });

    if (!adviceType) {
      return res.status(404).json({
        success: false,
        message: 'Advice type not found'
      });
    }

    // Populate user data
    const populatedData = await populateUserData(adviceType.toObject());

    res.status(200).json({
      success: true,
      message: 'Advice type retrieved successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error getting advice type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update advice type
const updateAdviceType = async (req, res) => {
  try {
    // Check if Advice_type model is properly imported
    if (!Advice_type || typeof Advice_type.findOne !== 'function') {
      console.error('Advice_type model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const { 
      id, 
      Advice_type: adviceTypeName, 
      emozi, 
      Description 
    } = req.body;

    // Validate that Advice_type_id is provided and is a valid number
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        message: 'Advice_type_id is required and must be a valid number'
      });
    }

  const adviceTypeId = parseInt(id);

    // Check if advice type exists
    const existingAdviceType = await Advice_type.findOne({ Advice_type_id: adviceTypeId });
    if (!existingAdviceType) {
      return res.status(404).json({
        success: false,
        message: 'Advice type not found'
      });
    }

    // Check if name is already taken by another advice type
    if (adviceTypeName && adviceTypeName !== existingAdviceType.Advice_type) {
      const duplicateAdviceType = await Advice_type.findOne({
        Advice_type: adviceTypeName,
        Advice_type_id: { $ne: adviceTypeId }
      });

      if (duplicateAdviceType) {
        return res.status(400).json({
          success: false,
          message: 'Advice type with this name already exists'
        });
      }
    }

    const updateData = {
      UpdatedBy: req.user?.user_id || null,
      UpdatedAt: new Date()
    };

    if (adviceTypeName) updateData.Advice_type = adviceTypeName.trim();
    if (emozi) updateData.emozi = emozi.trim();
    if (Description) updateData.Description = Description.trim();

    const updatedAdviceType = await Advice_type.findOneAndUpdate(
      { Advice_type_id: adviceTypeId },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate user data
    const populatedData = await populateUserData(updatedAdviceType.toObject());

    res.status(200).json({
      success: true,
      message: 'Advice type updated successfully',
      data: populatedData
    });

  } catch (error) {
    console.error('Error updating advice type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete advice type
const deleteAdviceType = async (req, res) => {
  try {
    // Check if Advice_type model is properly imported
    if (!Advice_type || typeof Advice_type.findOne !== 'function') {
      console.error('Advice_type model is not properly imported or initialized');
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

    const adviceTypeId = parseInt(id);

    const adviceType = await Advice_type.findOne({ Advice_type_id: adviceTypeId });
    if (!adviceType) {
      return res.status(404).json({
        success: false,
        message: 'Advice type not found'
      });
    }

    await Advice_type.findOneAndDelete({ Advice_type_id: adviceTypeId });

    res.status(200).json({
      success: true,
      message: 'Advice type deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting advice type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete advice type (update status to false)
const softDeleteAdviceType = async (req, res) => {
  try {
    // Check if Advice_type model is properly imported
    if (!Advice_type || typeof Advice_type.findOne !== 'function') {
      console.error('Advice_type model is not properly imported or initialized');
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

    const adviceTypeId = parseInt(id);

    const adviceType = await Advice_type.findOne({ Advice_type_id: adviceTypeId });
    if (!adviceType) {
      return res.status(404).json({
        success: false,
        message: 'Advice type not found'
      });
    }

    const updatedAdviceType = await Advice_type.findOneAndUpdate(
      { Advice_type_id: adviceTypeId },
      {
        Status: false,
        UpdatedBy: req.user?.user_id || null,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    // Populate user data
    const populatedData = await populateUserData(updatedAdviceType.toObject());

    res.status(200).json({
      success: true,
      message: 'Advice type deactivated successfully',
      data: populatedData
    });

  } catch (error) {
    console.error('Error deactivating advice type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createAdviceType,
  getAllAdviceTypes,
  getAdviceTypeById,
  updateAdviceType,
  deleteAdviceType,
  softDeleteAdviceType
};