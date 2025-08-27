const File_Map_User = require('../models/File_Map_User.Model');
const File_Upload = require('../models/File_Upload.Model');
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

// Helper function to populate related data
const populateRelatedData = async (data) => {
  if (data.file_id) {
    const fileUpload = await File_Upload.findOne({ file_id: data.file_id });
    data.File_Upload = fileUpload ? {
      file_id: fileUpload.file_id,
      Name: fileUpload.Name
    } : null;
  }
  if (data.user_id) {
    const user = await User.findOne({ User_id: data.user_id });
    data.User = user ? {
      User_id: user.User_id,
      name: user.name,
      email: user.email
    } : null;
  }
  return data;
};

// Create new file map user
const createFileMapUser = async (req, res) => {
  try {
    const {
      file_id,
      user_id,
      Status = true
    } = req.body;

    // Validate that file exists
    const fileUpload = await File_Upload.findOne({ 
      file_id: parseInt(file_id),
      Status: true 
    });
    if (!fileUpload) {
      return res.status(400).json({
        success: false,
        message: 'File not found'
      });
    }

    // Validate that user exists
    const user = await User.findOne({ 
      User_id: parseInt(user_id),
      Status: true 
    });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if mapping already exists
    const existingMapping = await File_Map_User.findOne({
      file_id: parseInt(file_id),
      user_id: parseInt(user_id),
      Status: true
    });
    if (existingMapping) {
      return res.status(400).json({
        success: false,
        message: 'Mapping already exists for this file and user'
      });
    }

    const fileMapUserData = {
      file_id: parseInt(file_id),
      user_id: parseInt(user_id),
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const fileMapUser = new File_Map_User(fileMapUserData);
    await fileMapUser.save();

    // Populate user data and related data
    let populatedData = await populateUserData(fileMapUser.toObject());
    populatedData = await populateRelatedData(populatedData);

    res.status(201).json({
      success: true,
      message: 'File map user created successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error creating file map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all file map users with search and pagination
const getAllFileMapUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    if (search) {
      // Search by file name or user name
      const files = await File_Upload.find({
        Name: { $regex: search, $options: 'i' },
        Status: true
      });
      const users = await User.find({
        name: { $regex: search, $options: 'i' },
        Status: true
      });

      const fileIds = files.map(file => file.file_id);
      const userIds = users.map(user => user.User_id);

      query.$or = [
        { file_id: { $in: fileIds } },
        { user_id: { $in: userIds } }
      ];
    }

    const fileMapUsers = await File_Map_User.find(query)
      .sort({ CreateAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await File_Map_User.countDocuments(query);

    // Populate user data and related data for each mapping
    const populatedMappings = await Promise.all(
      fileMapUsers.map(async (mapping) => {
        let populatedData = await populateUserData(mapping.toObject());
        populatedData = await populateRelatedData(populatedData);
        return populatedData;
      })
    );

    res.status(200).json({
      success: true,
      message: 'File map users retrieved successfully',
      data: populatedMappings,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error retrieving file map users:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get file map user by ID
const getFileMapUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const fileMapUser = await File_Map_User.findOne({ 
      file_Map_user_id: parseInt(id),
      Status: true 
    });

    if (!fileMapUser) {
      return res.status(404).json({
        success: false,
        message: 'File map user not found'
      });
    }

    // Populate user data and related data
    let populatedData = await populateUserData(fileMapUser.toObject());
    populatedData = await populateRelatedData(populatedData);

    res.status(200).json({
      success: true,
      message: 'File map user retrieved successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error retrieving file map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update file map user
const updateFileMapUser = async (req, res) => {
  try {
    const { id } = req.body;
    const updateData = { ...req.body };
    delete updateData.id;

    // Validate file if provided
    if (updateData.file_id) {
      const fileUpload = await File_Upload.findOne({ 
        file_id: parseInt(updateData.file_id),
        Status: true 
      });
      if (!fileUpload) {
        return res.status(400).json({
          success: false,
          message: 'File not found'
        });
      }
      updateData.file_id = parseInt(updateData.file_id);
    }

    // Validate user if provided
    if (updateData.user_id) {
      const user = await User.findOne({ 
        User_id: parseInt(updateData.user_id),
        Status: true 
      });
      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'User not found'
        });
      }
      updateData.user_id = parseInt(updateData.user_id);
    }

    // Check for duplicate mapping if both IDs are being updated
    if (updateData.file_id && updateData.user_id) {
      const existingMapping = await File_Map_User.findOne({
        file_id: updateData.file_id,
        user_id: updateData.user_id,
        file_Map_user_id: { $ne: parseInt(id) },
        Status: true
      });
      if (existingMapping) {
        return res.status(400).json({
          success: false,
          message: 'Mapping already exists for this file and user'
        });
      }
    }

    // Add UpdatedBy and UpdatedAt
    updateData.UpdatedBy = req.user?.user_id || null;
    updateData.UpdatedAt = new Date();

    const fileMapUser = await File_Map_User.findOneAndUpdate(
      { file_Map_user_id: parseInt(id), Status: true },
      updateData,
      { new: true }
    );

    if (!fileMapUser) {
      return res.status(404).json({
        success: false,
        message: 'File map user not found'
      });
    }

    // Populate user data and related data
    let populatedData = await populateUserData(fileMapUser.toObject());
    populatedData = await populateRelatedData(populatedData);

    res.status(200).json({
      success: true,
      message: 'File map user updated successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error updating file map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createFileMapUser,
  getAllFileMapUsers,
  getFileMapUserById,
  updateFileMapUser
};
