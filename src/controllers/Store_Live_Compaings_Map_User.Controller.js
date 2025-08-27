const Store_Live_Compaings_Map_User = require('../models/Store_Live_Compaings_Map_User.Model');

// Create new live compaings map user
const createLiveCompaingsMapUser = async (req, res) => {
  try {
    const { live_compaings_id, user_id, transaction_id, payment_status } = req.body;
    const userId = req.user.user_id;

    const newLiveCompaingsMapUser = new Store_Live_Compaings_Map_User({
      live_compaings_id,
      user_id,
      transaction_id,
      payment_status,
      CreateBy: userId
    });

    const savedLiveCompaingsMapUser = await newLiveCompaingsMapUser.save();

    res.status(201).json({
      success: true,
      message: 'Live compaings map user created successfully',
      data: savedLiveCompaingsMapUser
    });
  } catch (error) {
    console.error('Error creating live compaings map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update live compaings map user
const updateLiveCompaingsMapUser = async (req, res) => {
  try {
    const { LiveCompaingsMap_id, ...updateData } = req.body;
    const userId = req.user.user_id;

    if (!LiveCompaingsMap_id) {
      return res.status(400).json({
        success: false,
        message: 'LiveCompaingsMap_id is required in request body'
      });
    }

    updateData.UpdatedBy = userId;

    const updatedLiveCompaingsMapUser = await Store_Live_Compaings_Map_User.findOneAndUpdate(
      { LiveCompaingsMap_id: parseInt(LiveCompaingsMap_id) },
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedLiveCompaingsMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Live compaings map user not found'
      });
    }

    res.json({
      success: true,
      message: 'Live compaings map user updated successfully',
      data: updatedLiveCompaingsMapUser
    });
  } catch (error) {
    console.error('Error updating live compaings map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get live compaings map user by ID
const getLiveCompaingsMapUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const liveCompaingsMapUser = await Store_Live_Compaings_Map_User.findOne({ 
      LiveCompaingsMap_id: parseInt(id),
      Status: true 
    });

    if (!liveCompaingsMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Live compaings map user not found'
      });
    }

    res.json({
      success: true,
      data: liveCompaingsMapUser
    });
  } catch (error) {
    console.error('Error getting live compaings map user by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all live compaings map users
const getAllLiveCompaingsMapUsers = async (req, res) => {
  try {
    const liveCompaingsMapUsers = await Store_Live_Compaings_Map_User.find({ Status: true }).sort({ CreateAt: -1 });

    res.json({
      success: true,
      data: liveCompaingsMapUsers
    });
  } catch (error) {
    console.error('Error getting all live compaings map users:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createLiveCompaingsMapUser,
  updateLiveCompaingsMapUser,
  getLiveCompaingsMapUserById,
  getAllLiveCompaingsMapUsers
};
