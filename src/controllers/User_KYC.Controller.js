const User_KYC = require('../models/User_KYC.Model');
const User = require('../models/User.Model');

// Create a new user KYC
const createUserKYC = async (req, res) => {
  try {
    const { User_Id, Document_Name, Attech, Description } = req.body;

    // Validate required fields
    if (!User_Id || !Document_Name || !Attech) {
      return res.status(400).json({
        success: false,
        message: 'User ID, Document Name, and Attachment are required'
      });
    }

    // Check if user exists
    const user = await User.findOne({ User_id: parseInt(User_Id), Status: true });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const userKYC = new User_KYC({
      User_Id: parseInt(User_Id),
      Document_Name,
      Attech,
      Description,
      CreateBy: req.user.user_id
    });

    await userKYC.save();

    res.status(201).json({
      success: true,
      message: 'User KYC created successfully',
      data: userKYC
    });
  } catch (error) {
    console.error('Error creating user KYC:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all user KYCs with pagination and search
const getAllUserKYCs = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.$or = [
        { Document_Name: { $regex: search, $options: 'i' } },
        { Attech: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } }
      ];
    }

    const userKYCs = await User_KYC.find(query)
      .sort({ User_KYC_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Manually populate user data
    const populatedUserKYCs = await Promise.all(userKYCs.map(async (userKYC) => {
      const user = await User.findOne({ User_id: userKYC.User_Id }, 'name email mobile');
      const creator = await User.findOne({ User_id: userKYC.CreateBy }, 'name email mobile');
      const updater = userKYC.UpdatedBy ? await User.findOne({ User_id: userKYC.UpdatedBy }, 'name email mobile') : null;

      return {
        ...userKYC.toObject(),
        User_Id: user,
        CreateBy: creator,
        UpdatedBy: updater
      };
    }));

    const totalUserKYCs = await User_KYC.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'User KYCs retrieved successfully',
      data: populatedUserKYCs,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalUserKYCs / limit),
        totalItems: totalUserKYCs,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting user KYCs:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get user KYC by ID
const getUserKYCById = async (req, res) => {
  try {
    const { id } = req.params;

    const userKYC = await User_KYC.findOne({ 
      User_KYC_id: parseInt(id), 
      Status: true 
    });

    if (!userKYC) {
      return res.status(404).json({
        success: false,
        message: 'User KYC not found'
      });
    }

    // Manually populate user data
    const user = await User.findOne({ User_id: userKYC.User_Id }, 'name email mobile');
    const creator = await User.findOne({ User_id: userKYC.CreateBy }, 'name email mobile');
    const updater = userKYC.UpdatedBy ? await User.findOne({ User_id: userKYC.UpdatedBy }, 'name email mobile') : null;

    const populatedUserKYC = {
      ...userKYC.toObject(),
      User_Id: user,
      CreateBy: creator,
      UpdatedBy: updater
    };

    res.status(200).json({
      success: true,
      message: 'User KYC retrieved successfully',
      data: populatedUserKYC
    });
  } catch (error) {
    console.error('Error getting user KYC by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update user KYC
const updateUserKYC = async (req, res) => {
  try {
    const { id, User_Id, Document_Name, Attech, Description } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'User KYC ID is required'
      });
    }

    const userKYC = await User_KYC.findOne({ 
      User_KYC_id: parseInt(id), 
      Status: true 
    });

    if (!userKYC) {
      return res.status(404).json({
        success: false,
        message: 'User KYC not found'
      });
    }

    // Check if user exists if User_Id is being updated
    if (User_Id) {
      const user = await User.findOne({ User_id: parseInt(User_Id), Status: true });
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
    }

    const updateData = {
      ...(User_Id && { User_Id: parseInt(User_Id) }),
      ...(Document_Name && { Document_Name }),
      ...(Attech && { Attech }),
      ...(Description && { Description }),
      UpdatedBy: req.user.user_id,
      UpdatedAt: new Date()
    };

    const updatedUserKYC = await User_KYC.findOneAndUpdate(
      { User_KYC_id: parseInt(id) },
      updateData,
      { new: true }
    );

    // Manually populate user data
    const user = await User.findOne({ User_id: updatedUserKYC.User_Id }, 'name email mobile');
    const creator = await User.findOne({ User_id: updatedUserKYC.CreateBy }, 'name email mobile');
    const updater = updatedUserKYC.UpdatedBy ? await User.findOne({ User_id: updatedUserKYC.UpdatedBy }, 'name email mobile') : null;

    const populatedUpdatedUserKYC = {
      ...updatedUserKYC.toObject(),
      User_Id: user,
      CreateBy: creator,
      UpdatedBy: updater
    };

    res.status(200).json({
      success: true,
      message: 'User KYC updated successfully',
      data: populatedUpdatedUserKYC
    });
  } catch (error) {
    console.error('Error updating user KYC:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createUserKYC,
  getAllUserKYCs,
  getUserKYCById,
  updateUserKYC
};
