const Kundli_Plan = require('../models/Kundli_Plan.Model');
const User = require('../models/User.Model');

// Create a new kundli plan
const createKundliPlan = async (req, res) => {
  try {
    const { Emozi, Name, Price, Description, duration_days, features } = req.body;

    // Check if plan with same name already exists
    const existingPlan = await Kundli_Plan.findOne({ Name, Status: true });
    if (existingPlan) {
      return res.status(400).json({
        success: false,
        message: 'Plan with this name already exists'
      });
    }

    const kundliPlan = new Kundli_Plan({
      Emozi,
      Name,
      Price: Number(Price),
      Description,
      ...(duration_days && { duration_days: Number(duration_days) }),
      ...(features && { features }),
      CreateBy: req.user?.user_id,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    });

    await kundliPlan.save();

    res.status(201).json({
      success: true,
      message: 'Kundli plan created successfully',
      data: kundliPlan
    });
  } catch (error) {
    console.error('Error creating kundli plan:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all kundli plans with pagination and search
const getAllKundliPlans = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.$or = [
        { Name: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } },
        { Emozi: { $regex: search, $options: 'i' } },
        { features: { $regex: search, $options: 'i' } }
      ];
    }

    const kundliPlans = await Kundli_Plan.find(query)
      .sort({ Kundli_Plan_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Manually populate user data
    const populatedKundliPlans = await Promise.all(kundliPlans.map(async (plan) => {
      const creator = await User.findOne({ User_id: plan.CreateBy }, 'name email mobile');
      const updater = plan.UpdatedBy ? await User.findOne({ User_id: plan.UpdatedBy }, 'name email mobile') : null;

      return {
        ...plan.toObject(),
        CreateBy: creator,
        UpdatedBy: updater
      };
    }));

    const totalKundliPlans = await Kundli_Plan.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Kundli plans retrieved successfully',
      data: populatedKundliPlans,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalKundliPlans / limit),
        totalItems: totalKundliPlans,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting kundli plans:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get kundli plan by ID
const getKundliPlanById = async (req, res) => {
  try {
    const { id } = req.params;

    const kundliPlan = await Kundli_Plan.findOne({ 
      Kundli_Plan_id: parseInt(id), 
      Status: true 
    });

    if (!kundliPlan) {
      return res.status(404).json({
        success: false,
        message: 'Kundli plan not found'
      });
    }

    // Manually populate user data
    const creator = await User.findOne({ User_id: kundliPlan.CreateBy }, 'name email mobile');
    const updater = kundliPlan.UpdatedBy ? await User.findOne({ User_id: kundliPlan.UpdatedBy }, 'name email mobile') : null;

    const populatedKundliPlan = {
      ...kundliPlan.toObject(),
      CreateBy: creator,
      UpdatedBy: updater
    };

    res.status(200).json({
      success: true,
      message: 'Kundli plan retrieved successfully',
      data: populatedKundliPlan
    });
  } catch (error) {
    console.error('Error getting kundli plan by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update kundli plan
const updateKundliPlan = async (req, res) => {
  try {
    const { id, Emozi, Name, Price, Description, duration_days, features } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Kundli plan ID is required'
      });
    }

    const kundliPlan = await Kundli_Plan.findOne({ 
      Kundli_Plan_id: parseInt(id), 
      Status: true 
    });

    if (!kundliPlan) {
      return res.status(404).json({
        success: false,
        message: 'Kundli plan not found'
      });
    }

    // Check if name is being updated and if it already exists
    if (Name && Name !== kundliPlan.Name) {
      const existingPlan = await Kundli_Plan.findOne({ 
        Name, 
        Status: true, 
        Kundli_Plan_id: { $ne: parseInt(id) } 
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
      ...(duration_days && { duration_days: Number(duration_days) }),
      ...(features && { features }),
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedKundliPlan = await Kundli_Plan.findOneAndUpdate(
      { Kundli_Plan_id: parseInt(id) },
      updateData,
      { new: true }
    );

    // Manually populate user data
    const creator = await User.findOne({ User_id: updatedKundliPlan.CreateBy }, 'name email mobile');
    const updater = updatedKundliPlan.UpdatedBy ? await User.findOne({ User_id: updatedKundliPlan.UpdatedBy }, 'name email mobile') : null;

    const populatedUpdatedKundliPlan = {
      ...updatedKundliPlan.toObject(),
      CreateBy: creator,
      UpdatedBy: updater
    };

    res.status(200).json({
      success: true,
      message: 'Kundli plan updated successfully',
      data: populatedUpdatedKundliPlan
    });
  } catch (error) {
    console.error('Error updating kundli plan:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createKundliPlan,
  getAllKundliPlans,
  getKundliPlanById,
  updateKundliPlan
};
