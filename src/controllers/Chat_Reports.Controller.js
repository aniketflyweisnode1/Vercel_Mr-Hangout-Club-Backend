const Chat_Reports = require('../models/Chat_Reports.Model');
const User = require('../models/User.Model');

// Helper function to populate Chat_Reports relations
const populateChatReportsRelations = async (report) => {
  const reportObj = report.toObject ? report.toObject() : report;

  // Fetch CreateBy user data
  if (report.CreateBy) {
    const createByUser = await User.findOne({ User_id: report.CreateBy });
    reportObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (report.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: report.UpdatedBy });
    reportObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return reportObj;
};

// Create a new report
const createReport = async (req, res) => {
  try {
    const {
      emozi,
      Report_text,
      Description,
      Status = true,
      expiryDate
    } = req.body;

    const reportData = {
      emozi,
      Report_text,
      Description,
      Status,
      expiryDate: new Date(expiryDate),
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const report = new Chat_Reports(reportData);
    await report.save();

    res.status(201).json({
      success: true,
      message: 'Report created successfully',
      data: report
    });

  } catch (error) {
    console.error('Error creating report:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all reports
const getAllReports = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { Report_text: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } },
        { emozi: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    const reports = await Chat_Reports.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    const total = await Chat_Reports.countDocuments(query);

    const populatedReports = await Promise.all(reports.map(populateChatReportsRelations));

    res.status(200).json({
      success: true,
      data: populatedReports,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get report by ID
const getReportById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const report = await Chat_Reports.findOne({ Report_id: id });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    const populatedReport = await populateChatReportsRelations(report);

    res.status(200).json({
      success: true,
      data: populatedReport
    });

  } catch (error) {
    console.error('Error fetching report:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update report
const updateReport = async (req, res) => {
  try {
    const { 
      id, 
      emozi,
      Report_text,
      Description, 
      Status,
      expiryDate
    } = req.body;

    // Check if report exists
    const existingReport = await Chat_Reports.findOne({ Report_id: id });
    if (!existingReport) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    const updateData = {
      ...req.body,
      expiryDate: expiryDate ? new Date(expiryDate) : undefined,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedReport = await Chat_Reports.findOneAndUpdate(
      { Report_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    const populatedUpdatedReport = await populateChatReportsRelations(updatedReport);

    res.status(200).json({
      success: true,
      message: 'Report updated successfully',
      data: populatedUpdatedReport
    });

  } catch (error) {
    console.error('Error updating report:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete report
const deleteReport = async (req, res) => {
  try {
    const { id } = req.params;

    const report = await Chat_Reports.findOne({ Report_id: id });
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    await Chat_Reports.findOneAndDelete({ Report_id: id });

    res.status(200).json({
      success: true,
      message: 'Report deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting report:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete report (update status to false)
const softDeleteReport = async (req, res) => {
  try {
    const { id } = req.params;

    const report = await Chat_Reports.findOne({ Report_id: id });
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    const updatedReport = await Chat_Reports.findOneAndUpdate(
      { Report_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    const populatedUpdatedReport = await populateChatReportsRelations(updatedReport);

    res.status(200).json({
      success: true,
      message: 'Report deactivated successfully',
      data: populatedUpdatedReport
    });

  } catch (error) {
    console.error('Error deactivating report:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createReport,
  getAllReports,
  getReportById,
  updateReport,
  deleteReport,
  softDeleteReport
};
