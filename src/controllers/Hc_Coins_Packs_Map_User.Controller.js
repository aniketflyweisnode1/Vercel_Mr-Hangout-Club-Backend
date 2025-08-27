const Hc_Coins_Packs_Map_User = require('../models/Hc_Coins_Packs_Map_User.Model');

// Create new coins pack map user
const createCoinsPackMapUser = async (req, res) => {
  try {
    const { CoinsPacks_id, user_id, transaction_id, payment_status } = req.body;
    const userId = req.user.user_id;

    const newCoinsPackMapUser = new Hc_Coins_Packs_Map_User({
      CoinsPacks_id,
      user_id,
      transaction_id,
      payment_status,
      CreateBy: userId
    });

    const savedCoinsPackMapUser = await newCoinsPackMapUser.save();

    res.status(201).json({
      success: true,
      message: 'Coins pack map user created successfully',
      data: savedCoinsPackMapUser
    });
  } catch (error) {
    console.error('Error creating coins pack map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update coins pack map user
const updateCoinsPackMapUser = async (req, res) => {
  try {
    const { CoinsPacksmap_id, ...updateData } = req.body;
    const userId = req.user.user_id;

    if (!CoinsPacksmap_id) {
      return res.status(400).json({
        success: false,
        message: 'CoinsPacksmap_id is required in request body'
      });
    }

    updateData.UpdatedBy = userId;

    const updatedCoinsPackMapUser = await Hc_Coins_Packs_Map_User.findOneAndUpdate(
      { CoinsPacksmap_id: parseInt(CoinsPacksmap_id) },
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedCoinsPackMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Coins pack map user not found'
      });
    }

    res.json({
      success: true,
      message: 'Coins pack map user updated successfully',
      data: updatedCoinsPackMapUser
    });
  } catch (error) {
    console.error('Error updating coins pack map user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get coins pack map user by ID
const getCoinsPackMapUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const coinsPackMapUser = await Hc_Coins_Packs_Map_User.findOne({ 
      CoinsPacksmap_id: parseInt(id),
      Status: true 
    });

    if (!coinsPackMapUser) {
      return res.status(404).json({
        success: false,
        message: 'Coins pack map user not found'
      });
    }

    res.json({
      success: true,
      data: coinsPackMapUser
    });
  } catch (error) {
    console.error('Error getting coins pack map user by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all coins pack map users
const getAllCoinsPackMapUsers = async (req, res) => {
  try {
    const coinsPackMapUsers = await Hc_Coins_Packs_Map_User.find({ Status: true }).sort({ CreateAt: -1 });

    res.json({
      success: true,
      data: coinsPackMapUsers
    });
  } catch (error) {
    console.error('Error getting all coins pack map users:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createCoinsPackMapUser,
  updateCoinsPackMapUser,
  getCoinsPackMapUserById,
  getAllCoinsPackMapUsers
};
