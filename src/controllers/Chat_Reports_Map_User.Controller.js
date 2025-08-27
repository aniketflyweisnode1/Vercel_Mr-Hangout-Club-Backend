const Chat_Reports_Map_User = require('../models/Chat_Reports_Map_User.Model');
const Chat_Reports = require('../models/Chat_Reports.Model');
const User = require('../models/User.Model');

// Helper function to populate Chat_Reports_Map_User relations
const populateChatReportsMapUserRelations = async (reportMapUser) => {
  const reportMapUserObj = reportMapUser.toObject ? reportMapUser.toObject() : reportMapUser;

  // Fetch report data
  const report = await Chat_Reports.findOne({ Report_id: reportMapUser.Report_id });
  reportMapUserObj.report = report ? { 
    Report_id: report.Report_id, 
    Report_text: report.Report_text, 
    emozi: report.emozi,
    Description: report.Description 
  } : null;

  // Fetch user data
  const user = await User.findOne({ User_id: reportMapUser.user_id });
  reportMapUserObj.user = user ? { 
    User_id: user.User_id, 
    name: user.name, 
    email: user.email 
  } : null;

  // Fetch CreateBy user data
  if (reportMapUser.CreateBy) {
    const createByUser = await User.findOne({ User_id: reportMapUser.CreateBy });
    reportMapUserObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (reportMapUser.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: reportMapUser.UpdatedBy });
    reportMapUserObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return reportMapUserObj;
};

// Create a new report map user
const createReportMapUser = async (req, res) => {
  try {
    const {
      Report_id,
      user_id,
      Status = true
    } = req.body;

    // Validate Report_id
    const report = await Chat_Reports.findOne({ 
      Report_id: Report_id, 
      Status: true 
    });
    if (!report) {
      return res.status(400).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Validate user_id
    const user = await User.findOne({ 
      User_id: user_id, 
      Status: true 
    });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if mapping already exists
    const existingMapping = await Chat_Reports_Map_User.findOne({ 
      Report_id: Report_id, 
      user_id: user_id 
    });
    if (existingMapping) {
      return res.status(400).json({
        success: false,
        message: 'Report mapping for this user already exists'
      });
    }

    const reportMapUserData = {
      Report_id: Number(Report_id),
      user_id: Number(user_id),
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const reportMapUser = new Chat_Reports_Map_User(reportMapUserData);
    await reportMapUser.save();

    res.status(201).json({
      success: true,
      message: 'Report mapping created successfully',
      data: reportMapUser
    });

  } catch (error) {
    console.error('Error creating report mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all report map users
const getAllReportMapUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, Report_id, user_id } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { Report_id: { $regex: search, $options: 'i' } },
        { user_id: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // Report_id filter
    if (Report_id) {
      query.Report_id = Number(Report_id);
    }

    // user_id filter
    if (user_id) {
      query.user_id = Number(user_id);
    }

    const reportMapUsers = await Chat_Reports_Map_User.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    const total = await Chat_Reports_Map_User.countDocuments(query);

    const populatedReportMapUsers = await Promise.all(reportMapUsers.map(populateChatReportsMapUserRelations));

    res.status(200).json({
      success: true,
      data: populatedReportMapUsers,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching report mappings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get report map user by ID
const getReportMapUserById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const reportMapUser = await Chat_Reports_Map_User.findOne({ Reports_Map_User_id: id });

    if (!reportMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Report mapping not found'
      });
    }

    const populatedReportMapUser = await populateChatReportsMapUserRelations(reportMapUser);

    res.status(200).json({
      success: true,
      data: populatedReportMapUser
    });

  } catch (error) {
    console.error('Error fetching report mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update report map user
const updateReportMapUser = async (req, res) => {
  try {
    const { 
      id, 
      Report_id,
      user_id,
      Status 
    } = req.body;

    // Check if report map user exists
    const existingReportMapUser = await Chat_Reports_Map_User.findOne({ Reports_Map_User_id: id });
    if (!existingReportMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Report mapping not found'
      });
    }

    // Validate Report_id if provided
    if (Report_id) {
      const report = await Chat_Reports.findOne({ 
        Report_id: parseInt(Report_id), 
        Status: true 
      });
      if (!report) {
        return res.status(400).json({
          success: false,
          message: 'Report not found'
        });
      }
    }

    // Validate user_id if provided
    if (user_id) {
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
    }

    const updateData = {
      ...req.body,
      Report_id: Report_id ? Number(Report_id) : undefined,
      user_id: user_id ? Number(user_id) : undefined,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedReportMapUser = await Chat_Reports_Map_User.findOneAndUpdate(
      { Reports_Map_User_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    const populatedUpdatedReportMapUser = await populateChatReportsMapUserRelations(updatedReportMapUser);

    res.status(200).json({
      success: true,
      message: 'Report mapping updated successfully',
      data: populatedUpdatedReportMapUser
    });

  } catch (error) {
    console.error('Error updating report mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete report map user
const deleteReportMapUser = async (req, res) => {
  try {
    const { id } = req.params;

    const reportMapUser = await Chat_Reports_Map_User.findOne({ Reports_Map_User_id: id });
    if (!reportMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Report mapping not found'
      });
    }

    await Chat_Reports_Map_User.findOneAndDelete({ Reports_Map_User_id: id });

    res.status(200).json({
      success: true,
      message: 'Report mapping deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting report mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete report map user (update status to false)
const softDeleteReportMapUser = async (req, res) => {
  try {
    const { id } = req.params;

    const reportMapUser = await Chat_Reports_Map_User.findOne({ Reports_Map_User_id: id });
    if (!reportMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Report mapping not found'
      });
    }

    const updatedReportMapUser = await Chat_Reports_Map_User.findOneAndUpdate(
      { Reports_Map_User_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    const populatedUpdatedReportMapUser = await populateChatReportsMapUserRelations(updatedReportMapUser);

    res.status(200).json({
      success: true,
      message: 'Report mapping deactivated successfully',
      data: populatedUpdatedReportMapUser
    });

  } catch (error) {
    console.error('Error deactivating report mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createReportMapUser,
  getAllReportMapUsers,
  getReportMapUserById,
  updateReportMapUser,
  deleteReportMapUser,
  softDeleteReportMapUser
};
