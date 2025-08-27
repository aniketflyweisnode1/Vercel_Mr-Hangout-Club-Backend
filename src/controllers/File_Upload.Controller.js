const File_Upload = require('../models/File_Upload.Model');
const User = require('../models/User.Model');
const { uploadToS3, deleteFromS3, getSignedUrl } = require('../config/s3Config');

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

// Create new file upload with S3
const createFileUpload = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const { Name, Status = true } = req.formData || req.body;

    // Upload file to S3
    const s3Result = await uploadToS3(req.file, 'file-uploads');
    
    if (!s3Result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to upload file to S3',
        error: s3Result.error
      });
    }

    const fileUploadData = {
      Name: Name || req.file.name,
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const fileUpload = new File_Upload(fileUploadData);
    await fileUpload.save();

    // Add S3 information to the response
    const populatedData = await populateUserData(fileUpload.toObject());
    populatedData.s3Info = {
      url: s3Result.url,
      key: s3Result.key,
      fileName: s3Result.fileName
    };

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error creating file upload:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all file uploads with search and pagination
const getAllFileUploads = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    if (search) {
      query.$or = [
        { Name: { $regex: search, $options: 'i' } }
      ];
    }

    const fileUploads = await File_Upload.find(query)
      .sort({ CreateAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await File_Upload.countDocuments(query);

    // Populate user data for each file upload
    const populatedFileUploads = await Promise.all(
      fileUploads.map(async (fileUpload) => {
        return await populateUserData(fileUpload.toObject());
      })
    );

    res.status(200).json({
      success: true,
      message: 'File uploads retrieved successfully',
      data: populatedFileUploads,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error retrieving file uploads:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get file upload by ID
const getFileUploadById = async (req, res) => {
  try {
    const { id } = req.params;
    const fileUpload = await File_Upload.findOne({ 
      file_id: parseInt(id),
      Status: true 
    });

    if (!fileUpload) {
      return res.status(404).json({
        success: false,
        message: 'File upload not found'
      });
    }

    // Populate user data
    const populatedData = await populateUserData(fileUpload.toObject());

    res.status(200).json({
      success: true,
      message: 'File upload retrieved successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error retrieving file upload:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update file upload
const updateFileUpload = async (req, res) => {
  try {
    const { id } = req.body;
    const updateData = { ...req.body };
    delete updateData.id;

    // Add UpdatedBy and UpdatedAt
    updateData.UpdatedBy = req.user?.user_id || null;
    updateData.UpdatedAt = new Date();

    const fileUpload = await File_Upload.findOneAndUpdate(
      { file_id: parseInt(id), Status: true },
      updateData,
      { new: true }
    );

    if (!fileUpload) {
      return res.status(404).json({
        success: false,
        message: 'File upload not found'
      });
    }

    // Populate user data
    const populatedData = await populateUserData(fileUpload.toObject());

    res.status(200).json({
      success: true,
      message: 'File upload updated successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error updating file upload:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get file uploads by authenticated user
const getFileUploadsByAuth = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;
    const userId = req.user?.user_id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    // Get file uploads created by the authenticated user
    const fileUploads = await File_Upload.find({
      CreateBy: userId,
      Status: true
    })
      .sort({ CreateAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await File_Upload.countDocuments({
      CreateBy: userId,
      Status: true
    });

    // Populate user data for each file upload
    const populatedFileUploads = await Promise.all(
      fileUploads.map(async (fileUpload) => {
        return await populateUserData(fileUpload.toObject());
      })
    );

    res.status(200).json({
      success: true,
      message: 'File uploads retrieved successfully',
      data: populatedFileUploads,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error retrieving file uploads by auth:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete file from S3 and database
const deleteFileUpload = async (req, res) => {
  try {
    const { id } = req.params;
    
    const fileUpload = await File_Upload.findOne({ 
      file_id: parseInt(id),
      Status: true 
    });

    if (!fileUpload) {
      return res.status(404).json({
        success: false,
        message: 'File upload not found'
      });
    }

    // Soft delete - update status to false
    fileUpload.Status = false;
    fileUpload.UpdatedBy = req.user?.user_id || null;
    fileUpload.UpdatedAt = new Date();
    await fileUpload.save();

    // Populate user data
    const populatedData = await populateUserData(fileUpload.toObject());

    res.status(200).json({
      success: true,
      message: 'File upload deleted successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error deleting file upload:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createFileUpload,
  getAllFileUploads,
  getFileUploadById,
  updateFileUpload,
  getFileUploadsByAuth,
  deleteFileUpload
};
