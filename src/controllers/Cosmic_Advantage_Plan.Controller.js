const Cosmic_Advantage_Plan = require('../models/Cosmic_Advantage_Plan.Model');
const User = require('../models/User.Model');

// Create a new cosmic advantage plan
const createCosmicAdvantagePlan = async (req, res) => {
  try {
    const { Emozi, Name, Price, Description } = req.body;

    // Check if plan with same name already exists
    const existingPlan = await Cosmic_Advantage_Plan.findOne({ Name, Status: true });
    if (existingPlan) {
      return res.status(400).json({
        success: false,
        message: 'Plan with this name already exists'
      });
    }

    const cosmicAdvantagePlan = new Cosmic_Advantage_Plan({
      Emozi,
      Name,
      Price: Number(Price),
      Description,
      CreateBy: req.user?.user_id,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    });

    await cosmicAdvantagePlan.save();

    res.status(201).json({
      success: true,
      message: 'Cosmic advantage plan created successfully',
      data: cosmicAdvantagePlan
    });
  } catch (error) {
    console.error('Error creating cosmic advantage plan:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all cosmic advantage plans with pagination and search
const getAllCosmicAdvantagePlans = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.$or = [
        { Name: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } },
        { Emozi: { $regex: search, $options: 'i' } }
      ];
    }

    const cosmicAdvantagePlans = await Cosmic_Advantage_Plan.find(query)
      .sort({ Cosmic_Advantage_Plan_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Manually populate user data
    const populatedCosmicAdvantagePlans = await Promise.all(cosmicAdvantagePlans.map(async (plan) => {
      const creator = await User.findOne({ User_id: plan.CreateBy }, 'name email mobile');
      const updater = plan.UpdatedBy ? await User.findOne({ User_id: plan.UpdatedBy }, 'name email mobile') : null;

      return {
        ...plan.toObject(),
        CreateBy: creator,
        UpdatedBy: updater
      };
    }));

    const totalCosmicAdvantagePlans = await Cosmic_Advantage_Plan.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Cosmic advantage plans retrieved successfully',
      data: populatedCosmicAdvantagePlans,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCosmicAdvantagePlans / limit),
        totalItems: totalCosmicAdvantagePlans,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting cosmic advantage plans:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get cosmic advantage plan by ID
const getCosmicAdvantagePlanById = async (req, res) => {
  try {
    const { id } = req.params;

    const cosmicAdvantagePlan = await Cosmic_Advantage_Plan.findOne({ 
      Cosmic_Advantage_Plan_id: parseInt(id), 
      Status: true 
    });

    if (!cosmicAdvantagePlan) {
      return res.status(404).json({
        success: false,
        message: 'Cosmic advantage plan not found'
      });
    }

    // Manually populate user data
    const creator = await User.findOne({ User_id: cosmicAdvantagePlan.CreateBy }, 'name email mobile');
    const updater = cosmicAdvantagePlan.UpdatedBy ? await User.findOne({ User_id: cosmicAdvantagePlan.UpdatedBy }, 'name email mobile') : null;

    const populatedCosmicAdvantagePlan = {
      ...cosmicAdvantagePlan.toObject(),
      CreateBy: creator,
      UpdatedBy: updater
    };

    res.status(200).json({
      success: true,
      message: 'Cosmic advantage plan retrieved successfully',
      data: populatedCosmicAdvantagePlan
    });
  } catch (error) {
    console.error('Error getting cosmic advantage plan by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update cosmic advantage plan
const updateCosmicAdvantagePlan = async (req, res) => {
  try {
    const { id, Emozi, Name, Price, Description } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Cosmic advantage plan ID is required'
      });
    }

    const cosmicAdvantagePlan = await Cosmic_Advantage_Plan.findOne({ 
      Cosmic_Advantage_Plan_id: parseInt(id), 
      Status: true 
    });

    if (!cosmicAdvantagePlan) {
      return res.status(404).json({
        success: false,
        message: 'Cosmic advantage plan not found'
      });
    }

    // Check if name is being updated and if it already exists
    if (Name && Name !== cosmicAdvantagePlan.Name) {
      const existingPlan = await Cosmic_Advantage_Plan.findOne({ 
        Name, 
        Status: true, 
        Cosmic_Advantage_Plan_id: { $ne: parseInt(id) } 
      });
      
      if (existingPlan) {
        return res.status(400).json({
          success: false,
          message: 'Plan with this name already exists'
        });
      }
    }

    const updateData = {
      ...(Emozi && { Emozi }),
      ...(Name && { Name }),
      ...(Price && { Price: Number(Price) }),
      ...(Description && { Description }),
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedCosmicAdvantagePlan = await Cosmic_Advantage_Plan.findOneAndUpdate(
      { Cosmic_Advantage_Plan_id: parseInt(id) },
      updateData,
      { new: true }
    );

    // Manually populate user data
    const creator = await User.findOne({ User_id: updatedCosmicAdvantagePlan.CreateBy }, 'name email mobile');
    const updater = updatedCosmicAdvantagePlan.UpdatedBy ? await User.findOne({ User_id: updatedCosmicAdvantagePlan.UpdatedBy }, 'name email mobile') : null;

    const populatedUpdatedCosmicAdvantagePlan = {
      ...updatedCosmicAdvantagePlan.toObject(),
      CreateBy: creator,
      UpdatedBy: updater
    };

    res.status(200).json({
      success: true,
      message: 'Cosmic advantage plan updated successfully',
      data: populatedUpdatedCosmicAdvantagePlan
    });
  } catch (error) {
    console.error('Error updating cosmic advantage plan:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createCosmicAdvantagePlan,
  getAllCosmicAdvantagePlans,
  getCosmicAdvantagePlanById,
  updateCosmicAdvantagePlan
};
