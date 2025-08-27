const CallTypeModel = require('../models/Call_type.Model');
const User = require('../models/User.Model');

// Create a new call type
const createCallType = async (req, res) => {
  try {
    const { Call_type, emozi, Description } = req.body;

    // Validate required fields
    if (!emozi) {
      return res.status(400).json({
        success: false,
        message: 'Emoji is required'
      });
    }

    const callType = new CallTypeModel({
      Call_type: Call_type,
      emozi,
      Description,
      CreateBy: req.user.user_id
    });

    await callType.save();

    res.status(201).json({
      success: true,
      message: 'Call type created successfully',
      data: callType
    });
  } catch (error) {
    console.error('Error creating call type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all call types with pagination and search
const getAllCallTypes = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.$or = [
        { Call_type: { $regex: search, $options: 'i' } },
        { emozi: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } }
      ];
    }

    const callTypes = await CallTypeModel.find(query)
      .sort({ Call_type_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Manually populate user data
    const populatedCallTypes = await Promise.all(callTypes.map(async (callType) => {
      const creator = await User.findOne({ User_id: callType.CreateBy }, 'name email mobile');
      const updater = callType.UpdatedBy ? await User.findOne({ User_id: callType.UpdatedBy }, 'name email mobile') : null;

      return {
        ...callType.toObject(),
        CreateBy: creator,
        UpdatedBy: updater
      };
    }));

    const totalCallTypes = await CallTypeModel.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Call types retrieved successfully',
      data: populatedCallTypes,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCallTypes / limit),
        totalItems: totalCallTypes,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting call types:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get call type by ID
const getCallTypeById = async (req, res) => {
  try {
    const { id } = req.params;

    const callType = await CallTypeModel.findOne({ 
      Call_type_id: parseInt(id), 
      Status: true 
    });

    if (!callType) {
      return res.status(404).json({
        success: false,
        message: 'Call type not found'
      });
    }

    // Manually populate user data
    const creator = await User.findOne({ User_id: callType.CreateBy }, 'name email mobile');
    const updater = callType.UpdatedBy ? await User.findOne({ User_id: callType.UpdatedBy }, 'name email mobile') : null;

    const populatedCallType = {
      ...callType.toObject(),
      CreateBy: creator,
      UpdatedBy: updater
    };

    res.status(200).json({
      success: true,
      message: 'Call type retrieved successfully',
      data: populatedCallType
    });
  } catch (error) {
    console.error('Error getting call type by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update call type
const updateCallType = async (req, res) => {
  try {
    const { id, Call_type, emozi, Description } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Call type ID is required'
      });
    }

    const callType = await CallTypeModel.findOne({ 
      Call_type_id: parseInt(id), 
      Status: true 
    });

    if (!callType) {
      return res.status(404).json({
        success: false,
        message: 'Call type not found'
      });
    }

    const updateData = {
      ...(Call_type && { Call_type: Call_type }),
      ...(emozi && { emozi }),
      ...(Description && { Description }),
      UpdatedBy: req.user.user_id,
      UpdatedAt: new Date()
    };

    const updatedCallType = await CallTypeModel.findOneAndUpdate(
      { Call_type_id: parseInt(id) },
      updateData,
      { new: true }
    );

    // Manually populate user data
    const creator = await User.findOne({ User_id: updatedCallType.CreateBy }, 'name email mobile');
    const updater = updatedCallType.UpdatedBy ? await User.findOne({ User_id: updatedCallType.UpdatedBy }, 'name email mobile') : null;

    const populatedUpdatedCallType = {
      ...updatedCallType.toObject(),
      CreateBy: creator,
      UpdatedBy: updater
    };

    res.status(200).json({
      success: true,
      message: 'Call type updated successfully',
      data: populatedUpdatedCallType
    });
  } catch (error) {
    console.error('Error updating call type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createCallType,
  getAllCallTypes,
  getCallTypeById,
  updateCallType
};
