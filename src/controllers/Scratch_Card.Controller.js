const Scratch_Card = require('../models/Scratch_Card.Model');

// Create a new scratch card
const createScratchCard = async (req, res) => {
  try {
    const { emozi, images, CardName, TotalCoins, Prices, Description } = req.body;

    // Check if scratch card with same name already exists
    const existingScratchCard = await Scratch_Card.findOne({ CardName, Status: true });
    if (existingScratchCard) {
      return res.status(400).json({
        success: false,
        message: 'Scratch card with this name already exists'
      });
    }

    const scratchCard = new Scratch_Card({
      emozi,
      images,
      CardName,
      TotalCoins: Number(TotalCoins),
      Prices: Number(Prices),
      Description,
      CreateBy: req.user?.user_id,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    });

    await scratchCard.save();

    res.status(201).json({
      success: true,
      message: 'Scratch card created successfully',
      data: scratchCard
    });
  } catch (error) {
    console.error('Error creating scratch card:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all scratch cards with pagination and search
const getAllScratchCards = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.$or = [
        { CardName: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } }
      ];
    }

    const scratchCards = await Scratch_Card.find(query)
      .sort({ Scratch_Card_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalScratchCards = await Scratch_Card.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Scratch cards retrieved successfully',
      data: scratchCards,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalScratchCards / limit),
        totalItems: totalScratchCards,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting scratch cards:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get scratch card by ID
const getScratchCardById = async (req, res) => {
  try {
    const { id } = req.params;

    const scratchCard = await Scratch_Card.findOne({ Scratch_Card_id: parseInt(id), Status: true });

    if (!scratchCard) {
      return res.status(404).json({
        success: false,
        message: 'Scratch card not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Scratch card retrieved successfully',
      data: scratchCard
    });
  } catch (error) {
    console.error('Error getting scratch card by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update scratch card
const updateScratchCard = async (req, res) => {
  try {
    const { id, emozi, images, CardName, TotalCoins, Prices, Description } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Scratch card ID is required'
      });
    }

    const scratchCard = await Scratch_Card.findOne({ Scratch_Card_id: parseInt(id), Status: true });

    if (!scratchCard) {
      return res.status(404).json({
        success: false,
        message: 'Scratch card not found'
      });
    }

    // Check if name is being updated and if it already exists
    if (CardName && CardName !== scratchCard.CardName) {
      const existingScratchCard = await Scratch_Card.findOne({ 
        CardName, 
        Status: true, 
        Scratch_Card_id: { $ne: parseInt(id) } 
      });
      
      if (existingScratchCard) {
        return res.status(400).json({
          success: false,
          message: 'Scratch card with this name already exists'
        });
      }
    }

    const updateData = {
      ...(emozi && { emozi }),
      ...(images && { images }),
      ...(CardName && { CardName }),
      ...(TotalCoins && { TotalCoins: Number(TotalCoins) }),
      ...(Prices && { Prices: Number(Prices) }),
      ...(Description && { Description }),
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedScratchCard = await Scratch_Card.findOneAndUpdate(
      { Scratch_Card_id: parseInt(id) },
      updateData,
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Scratch card updated successfully',
      data: updatedScratchCard
    });
  } catch (error) {
    console.error('Error updating scratch card:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete scratch card (hard delete)
const deleteScratchCard = async (req, res) => {
  try {
    const { id } = req.params;

    const scratchCard = await Scratch_Card.findOne({ Scratch_Card_id: parseInt(id) });

    if (!scratchCard) {
      return res.status(404).json({
        success: false,
        message: 'Scratch card not found'
      });
    }

    await Scratch_Card.deleteOne({ Scratch_Card_id: parseInt(id) });

    res.status(200).json({
      success: true,
      message: 'Scratch card deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting scratch card:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete scratch card (deactivate)
const softDeleteScratchCard = async (req, res) => {
  try {
    const { id } = req.params;

    const scratchCard = await Scratch_Card.findOne({ Scratch_Card_id: parseInt(id), Status: true });

    if (!scratchCard) {
      return res.status(404).json({
        success: false,
        message: 'Scratch card not found'
      });
    }

    scratchCard.Status = false;
    scratchCard.UpdatedBy = req.user?.user_id;
    scratchCard.UpdatedAt = new Date();
    await scratchCard.save();

    res.status(200).json({
      success: true,
      message: 'Scratch card deactivated successfully'
    });
  } catch (error) {
    console.error('Error deactivating scratch card:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createScratchCard,
  getAllScratchCards,
  getScratchCardById,
  updateScratchCard,
  deleteScratchCard,
  softDeleteScratchCard
};
