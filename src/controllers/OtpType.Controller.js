const OtpType = require('../models/OtpType.Model');
const User = require('../models/User.Model');

// Helper function to populate OtpType relations
const populateOtpTypeRelations = async (otpType) => {
  const otpTypeObj = otpType.toObject ? otpType.toObject() : otpType;
  
  // Fetch CreateBy user data
  if (otpType.CreateBy) {
    const createByUser = await User.findOne({ User_id: otpType.CreateBy });
    otpTypeObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }
  
  // Fetch UpdatedBy user data
  if (otpType.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: otpType.UpdatedBy });
    otpTypeObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }
  
  return otpTypeObj;
};

// Create a new OTP type
const createOtpType = async (req, res) => {
  try {
    const {
      name,
      Status = true
    } = req.body;

    // Check if OTP type already exists with same name
    const existingOtpType = await OtpType.findOne({ name });

    if (existingOtpType) {
      return res.status(400).json({
        success: false,
        message: 'OTP type with this name already exists'
      });
    }

    const otpTypeData = {
      name,
      Status,
      CreateBy: req.user?.user_id,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const otpType = new OtpType(otpTypeData);
    await otpType.save();

    res.status(201).json({
      success: true,
      message: 'OTP type created successfully',
      data: otpType
    });

  } catch (error) {
    console.error('Error creating OTP type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all OTP types
const getAllOtpTypes = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    const otpTypes = await OtpType.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const otpTypesWithRelations = await Promise.all(otpTypes.map(populateOtpTypeRelations));

    const total = await OtpType.countDocuments(query);

    res.status(200).json({
      success: true,
      data: otpTypesWithRelations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error fetching OTP types:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get OTP type by ID
const getOtpTypeById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const otpType = await OtpType.findOne({ otp_type_id: parseInt(id) });

    if (!otpType) {
      return res.status(404).json({
        success: false,
        message: 'OTP type not found'
      });
    }

    // Populate relations manually
    const otpTypeWithRelations = await populateOtpTypeRelations(otpType);

    res.status(200).json({
      success: true,
      data: otpTypeWithRelations
    });

  } catch (error) {
    console.error('Error fetching OTP type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update OTP type
const updateOtpType = async (req, res) => {
  try {
    const { id, name, Status } = req.body;

    // Check if OTP type exists
    const existingOtpType = await OtpType.findOne({ otp_type_id: parseInt(id) });
    if (!existingOtpType) {
      return res.status(404).json({
        success: false,
        message: 'OTP type not found'
      });
    }

    // Check if name is already taken by another OTP type
    if (name && name !== existingOtpType.name) {
      const duplicateOtpType = await OtpType.findOne({
        name,
        otp_type_id: { $ne: parseInt(id) }
      });

      if (duplicateOtpType) {
        return res.status(400).json({
          success: false,
          message: 'OTP type with this name already exists'
        });
      }
    }

    const updateData = {
      ...req.body,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedOtpType = await OtpType.findOneAndUpdate(
      { otp_type_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const otpTypeWithRelations = await populateOtpTypeRelations(updatedOtpType);

    res.status(200).json({
      success: true,
      message: 'OTP type updated successfully',
      data: otpTypeWithRelations
    });

  } catch (error) {
    console.error('Error updating OTP type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete OTP type
const deleteOtpType = async (req, res) => {
  try {
    const { id } = req.params;

    const otpType = await OtpType.findOne({ otp_type_id: parseInt(id) });
    if (!otpType) {
      return res.status(404).json({
        success: false,
        message: 'OTP type not found'
      });
    }

    await OtpType.findOneAndDelete({ otp_type_id: parseInt(id) });

    res.status(200).json({
      success: true,
      message: 'OTP type deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting OTP type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete OTP type (update status to false)
const softDeleteOtpType = async (req, res) => {
  try {
    const { id } = req.params;

    const otpType = await OtpType.findOne({ otp_type_id: parseInt(id) });
    if (!otpType) {
      return res.status(404).json({
        success: false,
        message: 'OTP type not found'
      });
    }

    const updatedOtpType = await OtpType.findOneAndUpdate(
      { otp_type_id: parseInt(id) },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    // Populate relations manually
    const otpTypeWithRelations = await populateOtpTypeRelations(updatedOtpType);

    res.status(200).json({
      success: true,
      message: 'OTP type deactivated successfully',
      data: otpTypeWithRelations
    });

  } catch (error) {
    console.error('Error deactivating OTP type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createOtpType,
  getAllOtpTypes,
  getOtpTypeById,
  updateOtpType,
  deleteOtpType,
  softDeleteOtpType
};
