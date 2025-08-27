const Cosmic_Advantage = require('../models/Cosmic_Advantage.Model');
const User = require('../models/User.Model');

// Create a new cosmic advantage
const createCosmicAdvantage = async (req, res) => {
  try {
    const { Cosmic_Advantage_Plans, emozi, Advantage_Name, Description } = req.body;

    // Check if advantage with same name already exists
    const existingAdvantage = await Cosmic_Advantage.findOne({ Advantage_Name, Status: true });
    if (existingAdvantage) {
      return res.status(400).json({
        success: false,
        message: 'Advantage with this name already exists'
      });
    }

    const cosmicAdvantage = new Cosmic_Advantage({
      Cosmic_Advantage_Plans: Cosmic_Advantage_Plans || [],
      emozi,
      Advantage_Name,
      Description,
      CreateBy: req.user?.user_id,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    });

    await cosmicAdvantage.save();

    res.status(201).json({
      success: true,
      message: 'Cosmic advantage created successfully',
      data: cosmicAdvantage
    });
  } catch (error) {
    console.error('Error creating cosmic advantage:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all cosmic advantages with pagination and search
const getAllCosmicAdvantages = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.$or = [
        { Advantage_Name: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } },
        { emozi: { $regex: search, $options: 'i' } }
      ];
    }

    const cosmicAdvantages = await Cosmic_Advantage.find(query)
      .sort({ Cosmic_Advantage_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Manually populate user data
    const populatedCosmicAdvantages = await Promise.all(cosmicAdvantages.map(async (advantage) => {
      const creator = await User.findOne({ User_id: advantage.CreateBy }, 'name email mobile');
      const updater = advantage.UpdatedBy ? await User.findOne({ User_id: advantage.UpdatedBy }, 'name email mobile') : null;

      return {
        ...advantage.toObject(),
        CreateBy: creator,
        UpdatedBy: updater
      };
    }));

    const totalCosmicAdvantages = await Cosmic_Advantage.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Cosmic advantages retrieved successfully',
      data: populatedCosmicAdvantages,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCosmicAdvantages / limit),
        totalItems: totalCosmicAdvantages,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting cosmic advantages:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get cosmic advantage by ID
const getCosmicAdvantageById = async (req, res) => {
  try {
    const { id } = req.params;

    const cosmicAdvantage = await Cosmic_Advantage.findOne({ 
      Cosmic_Advantage_id: parseInt(id), 
      Status: true 
    });

    if (!cosmicAdvantage) {
      return res.status(404).json({
        success: false,
        message: 'Cosmic advantage not found'
      });
    }

    // Manually populate user data
    const creator = await User.findOne({ User_id: cosmicAdvantage.CreateBy }, 'name email mobile');
    const updater = cosmicAdvantage.UpdatedBy ? await User.findOne({ User_id: cosmicAdvantage.UpdatedBy }, 'name email mobile') : null;

    const populatedCosmicAdvantage = {
      ...cosmicAdvantage.toObject(),
      CreateBy: creator,
      UpdatedBy: updater
    };

    res.status(200).json({
      success: true,
      message: 'Cosmic advantage retrieved successfully',
      data: populatedCosmicAdvantage
    });
  } catch (error) {
    console.error('Error getting cosmic advantage by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update cosmic advantage
const updateCosmicAdvantage = async (req, res) => {
  try {
    const { id, Cosmic_Advantage_Plans, emozi, Advantage_Name, Description } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Cosmic advantage ID is required'
      });
    }

    const cosmicAdvantage = await Cosmic_Advantage.findOne({ 
      Cosmic_Advantage_id: parseInt(id), 
      Status: true 
    });

    if (!cosmicAdvantage) {
      return res.status(404).json({
        success: false,
        message: 'Cosmic advantage not found'
      });
    }

    // Check if name is being updated and if it already exists
    if (Advantage_Name && Advantage_Name !== cosmicAdvantage.Advantage_Name) {
      const existingAdvantage = await Cosmic_Advantage.findOne({ 
        Advantage_Name, 
        Status: true, 
        Cosmic_Advantage_id: { $ne: parseInt(id) } 
      });
    }

    const updateData = {
      ...(Cosmic_Advantage_Plans && { Cosmic_Advantage_Plans }),
      ...(emozi && { emozi }),
      ...(Advantage_Name && { Advantage_Name }),
      ...(Description && { Description }),
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedCosmicAdvantage = await Cosmic_Advantage.findOneAndUpdate(
      { Cosmic_Advantage_id: parseInt(id) },
      updateData,
      { new: true }
    );

    // Manually populate user data
    const creator = await User.findOne({ User_id: updatedCosmicAdvantage.CreateBy }, 'name email mobile');
    const updater = updatedCosmicAdvantage.UpdatedBy ? await User.findOne({ User_id: updatedCosmicAdvantage.UpdatedBy }, 'name email mobile') : null;

    const populatedUpdatedCosmicAdvantage = {
      ...updatedCosmicAdvantage.toObject(),
      CreateBy: creator,
      UpdatedBy: updater
    };

    res.status(200).json({
      success: true,
      message: 'Cosmic advantage updated successfully',
      data: populatedUpdatedCosmicAdvantage
    });
  } catch (error) {
    console.error('Error updating cosmic advantage:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createCosmicAdvantage,
  getAllCosmicAdvantages,
  getCosmicAdvantageById,
  updateCosmicAdvantage
};
