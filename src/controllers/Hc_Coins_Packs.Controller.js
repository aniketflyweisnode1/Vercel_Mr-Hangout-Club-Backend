const Hc_Coins_Packs = require('../models/Hc_Coins_Packs.Model');

// Create new coins pack
const createCoinsPack = async (req, res) => {
  try {
    const { emozi, images, PackName, TotalCoins, Prices, Description, expiryDate } = req.body;
    const userId = req.user.user_id;

    const newCoinsPack = new Hc_Coins_Packs({
      emozi,
      images,
      PackName,
      TotalCoins,
      Prices,
      Description,
      expiryDate: new Date(expiryDate),
      CreateBy: userId
    });

    const savedCoinsPack = await newCoinsPack.save();

    res.status(201).json({
      success: true,
      message: 'Coins pack created successfully',
      data: savedCoinsPack
    });
  } catch (error) {
    console.error('Error creating coins pack:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update coins pack
const updateCoinsPack = async (req, res) => {
  try {
    const { CoinsPacks_id, ...updateData } = req.body;
    const userId = req.user.user_id;

    if (!CoinsPacks_id) {
      return res.status(400).json({
        success: false,
        message: 'CoinsPacks_id is required in request body'
      });
    }

    updateData.UpdatedBy = userId;
    if (updateData.expiryDate) {
      updateData.expiryDate = new Date(updateData.expiryDate);
    }

    const updatedCoinsPack = await Hc_Coins_Packs.findOneAndUpdate(
      { CoinsPacks_id: parseInt(CoinsPacks_id) },
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedCoinsPack) {
      return res.status(404).json({
        success: false,
        message: 'Coins pack not found'
      });
    }

    res.json({
      success: true,
      message: 'Coins pack updated successfully',
      data: updatedCoinsPack
    });
  } catch (error) {
    console.error('Error updating coins pack:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get coins pack by ID
const getCoinsPackById = async (req, res) => {
  try {
    const { id } = req.params;

    const coinsPack = await Hc_Coins_Packs.findOne({ 
      CoinsPacks_id: parseInt(id),
      Status: true 
    });

    if (!coinsPack) {
      return res.status(404).json({
        success: false,
        message: 'Coins pack not found'
      });
    }

    res.json({
      success: true,
      data: coinsPack
    });
  } catch (error) {
    console.error('Error getting coins pack by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all coins packs
const getAllCoinsPacks = async (req, res) => {
  try {
    const coinsPacks = await Hc_Coins_Packs.find({ Status: true }).sort({ CreateAt: -1 });

    res.json({
      success: true,
      data: coinsPacks
    });
  } catch (error) {
    console.error('Error getting all coins packs:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createCoinsPack,
  updateCoinsPack,
  getCoinsPackById,
  getAllCoinsPacks
};
