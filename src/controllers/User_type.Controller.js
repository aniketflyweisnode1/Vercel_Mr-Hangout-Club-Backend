const User_type = require('../models/User_type.Model');
const User = require('../models/User.Model');

// Helper function to populate user relations for User_type
const populateUserTypeRelations = async (userType) => {
  const userTypeObj = userType.toObject ? userType.toObject() : userType;
  
  // Fetch CreateBy user data
  if (userType.CreateBy) {
    const createByUser = await User.findOne({ User_id: userType.CreateBy });
    userTypeObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }
  
  // Fetch UpdatedBy user data
  if (userType.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: userType.UpdatedBy });
    userTypeObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }
  
  return userTypeObj;
};

// Create a new user type
const createUserType = async (req, res) => {
  try {
    const {
      emozi,
      name,
      Description,
      Status = true
    } = req.body;

    // Check if user type already exists with same name
    const existingUserType = await User_type.findOne({ name });

    if (existingUserType) {
      return res.status(400).json({
        success: false,
        message: 'User type with this name already exists'
      });
    }

    const userTypeData = {
      emozi,
      name,
      Description,
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const userType = new User_type(userTypeData);
    await userType.save();

    res.status(201).json({
      success: true,
      message: 'User type created successfully',
      data: userType
    });

  } catch (error) {
    console.error('Error creating user type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all user types
const getAllUserTypes = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } },
        { emozi: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    const userTypes = await User_type.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate user relations manually
    const userTypesWithRelations = await Promise.all(userTypes.map(populateUserTypeRelations));

    const total = await User_type.countDocuments(query);

    res.status(200).json({
      success: true,
      data: userTypesWithRelations,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching user types:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get user type by ID
const getUserTypeById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const userType = await User_type.findOne({ User_type_id: id });

    if (!userType) {
      return res.status(404).json({
        success: false,
        message: 'User type not found'
      });
    }

    // Populate user relations manually
    const userTypeWithRelations = await populateUserTypeRelations(userType);

    res.status(200).json({
      success: true,
      data: userTypeWithRelations
    });

  } catch (error) {
    console.error('Error fetching user type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update user type
const updateUserType = async (req, res) => {
  try {
    const { 
      id, 
      emozi, 
      name, 
      Description, 
      Status 
    } = req.body;

    // Check if user type exists
    const existingUserType = await User_type.findOne({ User_type_id: id });
    if (!existingUserType) {
      return res.status(404).json({
        success: false,
        message: 'User type not found'
      });
    }

    // Check if name is already taken by another user type
    if (name && name !== existingUserType.name) {
      const duplicateUserType = await User_type.findOne({
        name,
        User_type_id: { $ne: id }
      });

      if (duplicateUserType) {
        return res.status(400).json({
          success: false,
          message: 'User type with this name already exists'
        });
      }
    }

    const updateData = {
      ...req.body,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedUserType = await User_type.findOneAndUpdate(
      { User_type_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate user relations manually
    const userTypeWithRelations = await populateUserTypeRelations(updatedUserType);

    res.status(200).json({
      success: true,
      message: 'User type updated successfully',
      data: userTypeWithRelations
    });

  } catch (error) {
    console.error('Error updating user type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete user type
const deleteUserType = async (req, res) => {
  try {
    const { id } = req.params;

    const userType = await User_type.findOne({ User_type_id: id });
    if (!userType) {
      return res.status(404).json({
        success: false,
        message: 'User type not found'
      });
    }

    await User_type.findOneAndDelete({ User_type_id: id });

    res.status(200).json({
      success: true,
      message: 'User type deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting user type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete user type (update status to false)
const softDeleteUserType = async (req, res) => {
  try {
    const { id } = req.params;

    const userType = await User_type.findOne({ User_type_id: id });
    if (!userType) {
      return res.status(404).json({
        success: false,
        message: 'User type not found'
      });
    }

    const updatedUserType = await User_type.findOneAndUpdate(
      { User_type_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    // Populate user relations manually
    const userTypeWithRelations = await populateUserTypeRelations(updatedUserType);

    res.status(200).json({
      success: true,
      message: 'User type deactivated successfully',
      data: userTypeWithRelations
    });

  } catch (error) {
    console.error('Error deactivating user type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createUserType,
  getAllUserTypes,
  getUserTypeById,
  updateUserType,
  deleteUserType,
  softDeleteUserType
};
