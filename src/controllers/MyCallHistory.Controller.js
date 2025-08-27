const MyCallHistory = require('../models/MyCallHistory.Model');
const User = require('../models/User.Model');

// Helper function to populate MyCallHistory relations
const populateMyCallHistoryRelations = async (myCallHistory) => {
  const myCallHistoryObj = myCallHistory.toObject ? myCallHistory.toObject() : myCallHistory;

  // Fetch Call_with_user data
  if (myCallHistory.Call_with_user_id) {
    const callWithUser = await User.findOne({ User_id: myCallHistory.Call_with_user_id });
    myCallHistoryObj.callWithUser = callWithUser ? { name: callWithUser.name, email: callWithUser.email } : null;
  }

  // Fetch CreateBy user data
  if (myCallHistory.CreateBy) {
    const createByUser = await User.findOne({ User_id: myCallHistory.CreateBy });
    myCallHistoryObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (myCallHistory.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: myCallHistory.UpdatedBy });
    myCallHistoryObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return myCallHistoryObj;
};

// Create a new call history
const createMyCallHistory = async (req, res) => {
  try {
    const {
      Emozi,
      Images,
      Call_with_user_id,
      Cost_Coins,
      DurationTime,
      Description,
      Status = true
    } = req.body;

    // Validate Call_with_user_id exists
    const callWithUser = await User.findOne({ User_id: Call_with_user_id });
    if (!callWithUser) {
      return res.status(400).json({
        success: false,
        message: 'Call with user not found'
      });
    }

    const myCallHistoryData = {
      Emozi,
      Images: Array.isArray(Images) ? Images : [],
      Call_with_user_id: Number(Call_with_user_id),
      Cost_Coins: Number(Cost_Coins),
      DurationTime: Number(DurationTime),
      Description,
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const myCallHistory = new MyCallHistory(myCallHistoryData);
    await myCallHistory.save();

    // Populate relations manually
    const myCallHistoryWithRelations = await populateMyCallHistoryRelations(myCallHistory);

    res.status(201).json({
      success: true,
      message: 'Call history created successfully',
      data: myCallHistoryWithRelations
    });

  } catch (error) {
    console.error('Error creating call history:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all call history
const getAllMyCallHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, call_with_user_id } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { Description: { $regex: search, $options: 'i' } },
        { Emozi: { $regex: search, $options: 'i' } }
      ];
    }

    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // Call with user filter
    if (call_with_user_id) {
      query.Call_with_user_id = Number(call_with_user_id);
    }

    const skip = (page - 1) * limit;
    
    const myCallHistory = await MyCallHistory.find(query)
      .sort({ CreateAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await MyCallHistory.countDocuments(query);

    // Populate relations for each call history
    const myCallHistoryWithRelations = await Promise.all(
      myCallHistory.map(history => populateMyCallHistoryRelations(history))
    );

    res.status(200).json({
      success: true,
      message: 'Call history retrieved successfully',
      data: myCallHistoryWithRelations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error getting call history:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get call history by ID
const getMyCallHistoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const myCallHistory = await MyCallHistory.findOne({ MyCallHistory_id: parseInt(id) });

    if (!myCallHistory) {
      return res.status(404).json({
        success: false,
        message: 'Call history not found'
      });
    }

    // Populate relations manually
    const myCallHistoryWithRelations = await populateMyCallHistoryRelations(myCallHistory);

    res.status(200).json({
      success: true,
      message: 'Call history retrieved successfully',
      data: myCallHistoryWithRelations
    });

  } catch (error) {
    console.error('Error getting call history by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update call history
const updateMyCallHistory = async (req, res) => {
  try {
    const { 
      MyCallHistory_id,
      Emozi,
      Images,
      Call_with_user_id,
      Cost_Coins,
      DurationTime,
      Description,
      Status
    } = req.body;

    const myCallHistory = await MyCallHistory.findOne({ MyCallHistory_id: parseInt(MyCallHistory_id) });

    if (!myCallHistory) {
      return res.status(404).json({
        success: false,
        message: 'Call history not found'
      });
    }

    // Validate Call_with_user_id if provided
    if (Call_with_user_id !== undefined) {
      const callWithUser = await User.findOne({ User_id: Call_with_user_id });
      if (!callWithUser) {
        return res.status(400).json({
          success: false,
          message: 'Call with user not found'
        });
      }
    }

    // Update fields
    if (Emozi !== undefined) myCallHistory.Emozi = Emozi;
    if (Images !== undefined) myCallHistory.Images = Array.isArray(Images) ? Images : [];
    if (Call_with_user_id !== undefined) myCallHistory.Call_with_user_id = Number(Call_with_user_id);
    if (Cost_Coins !== undefined) myCallHistory.Cost_Coins = Number(Cost_Coins);
    if (DurationTime !== undefined) myCallHistory.DurationTime = Number(DurationTime);
    if (Description !== undefined) myCallHistory.Description = Description;
    if (Status !== undefined) myCallHistory.Status = Status;
    
    myCallHistory.UpdatedBy = req.user?.user_id || null;
    myCallHistory.UpdatedAt = new Date();

    await myCallHistory.save();

    // Populate relations manually
    const myCallHistoryWithRelations = await populateMyCallHistoryRelations(myCallHistory);

    res.status(200).json({
      success: true,
      message: 'Call history updated successfully',
      data: myCallHistoryWithRelations
    });

  } catch (error) {
    console.error('Error updating call history:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete call history
const deleteMyCallHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const myCallHistory = await MyCallHistory.findOne({ MyCallHistory_id: parseInt(id) });

    if (!myCallHistory) {
      return res.status(404).json({
        success: false,
        message: 'Call history not found'
      });
    }

    await MyCallHistory.deleteOne({ MyCallHistory_id: parseInt(id) });

    res.status(200).json({
      success: true,
      message: 'Call history deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting call history:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete call history (deactivate)
const softDeleteMyCallHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const myCallHistory = await MyCallHistory.findOne({ MyCallHistory_id: parseInt(id) });

    if (!myCallHistory) {
      return res.status(404).json({
        success: false,
        message: 'Call history not found'
      });
    }

    myCallHistory.Status = false;
    myCallHistory.UpdatedBy = req.user?.user_id || null;
    myCallHistory.UpdatedAt = new Date();

    await myCallHistory.save();

    res.status(200).json({
      success: true,
      message: 'Call history deactivated successfully'
    });

  } catch (error) {
    console.error('Error deactivating call history:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createMyCallHistory,
  getAllMyCallHistory,
  getMyCallHistoryById,
  updateMyCallHistory,
  deleteMyCallHistory,
  softDeleteMyCallHistory
};
