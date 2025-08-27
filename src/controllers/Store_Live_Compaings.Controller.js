const Store_Live_Compaings = require('../models/Store_Live_Compaings.Model');

// Create new live compaings
const createLiveCompaings = async (req, res) => {
  try {
    const { emozi, images, PackName, TotalCoins, Prices, Description, expiryDate } = req.body;
    const userId = req.user.user_id;

    const newLiveCompaings = new Store_Live_Compaings({
      emozi,
      images,
      PackName,
      TotalCoins,
      Prices,
      Description,
      expiryDate: new Date(expiryDate),
      CreateBy: userId
    });

    const savedLiveCompaings = await newLiveCompaings.save();

    res.status(201).json({
      success: true,
      message: 'Live compaings created successfully',
      data: savedLiveCompaings
    });
  } catch (error) {
    console.error('Error creating live compaings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update live compaings
const updateLiveCompaings = async (req, res) => {
  try {
    const { live_compaings_id, ...updateData } = req.body;
    const userId = req.user.user_id;

    if (!live_compaings_id) {
      return res.status(400).json({
        success: false,
        message: 'live_compaings_id is required in request body'
      });
    }

    updateData.UpdatedBy = userId;
    if (updateData.expiryDate) {
      updateData.expiryDate = new Date(updateData.expiryDate);
    }

    const updatedLiveCompaings = await Store_Live_Compaings.findOneAndUpdate(
      { live_compaings_id: parseInt(live_compaings_id) },
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedLiveCompaings) {
      return res.status(404).json({
        success: false,
        message: 'Live compaings not found'
      });
    }

    res.json({
      success: true,
      message: 'Live compaings updated successfully',
      data: updatedLiveCompaings
    });
  } catch (error) {
    console.error('Error updating live compaings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get live compaings by ID
const getLiveCompaingsById = async (req, res) => {
  try {
    const { id } = req.params;

    const liveCompaings = await Store_Live_Compaings.findOne({ 
      live_compaings_id: parseInt(id),
      Status: true 
    });

    if (!liveCompaings) {
      return res.status(404).json({
        success: false,
        message: 'Live compaings not found'
      });
    }

    res.json({
      success: true,
      data: liveCompaings
    });
  } catch (error) {
    console.error('Error getting live compaings by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all live compaings
const getAllLiveCompaings = async (req, res) => {
  try {
    const liveCompaings = await Store_Live_Compaings.find({ Status: true }).sort({ CreateAt: -1 });

    res.json({
      success: true,
      data: liveCompaings
    });
  } catch (error) {
    console.error('Error getting all live compaings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createLiveCompaings,
  updateLiveCompaings,
  getLiveCompaingsById,
  getAllLiveCompaings
};
