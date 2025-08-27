const Astologer_book_Plan = require('../models/Astologer_book_Plan.Model');

// Create a new astrologer book plan
const createAstologerBookPlan = async (req, res) => {
  try {
    const { emozi, images, PlanName, facility_1, facility_2, facility_3, Prices, Description } = req.body;

    // Check if plan with same name already exists
    const existingPlan = await Astologer_book_Plan.findOne({ PlanName, Status: true });
    if (existingPlan) {
      return res.status(400).json({
        success: false,
        message: 'Plan with this name already exists'
      });
    }

    const astologerBookPlan = new Astologer_book_Plan({
      emozi,
      images,
      PlanName,
      facility_1,
      facility_2,
      facility_3,
      Prices: Number(Prices),
      Description,
      CreateBy: req.user?.user_id,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    });

    await astologerBookPlan.save();

    res.status(201).json({
      success: true,
      message: 'Astrologer book plan created successfully',
      data: astologerBookPlan
    });
  } catch (error) {
    console.error('Error creating astrologer book plan:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all astrologer book plans with pagination and search
const getAllAstologerBookPlans = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.$or = [
        { PlanName: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } },
        { facility_1: { $regex: search, $options: 'i' } },
        { facility_2: { $regex: search, $options: 'i' } },
        { facility_3: { $regex: search, $options: 'i' } }
      ];
    }

    const astologerBookPlans = await Astologer_book_Plan.find(query)
      .sort({ Astologer_book_Plan_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalAstologerBookPlans = await Astologer_book_Plan.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Astrologer book plans retrieved successfully',
      data: astologerBookPlans,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalAstologerBookPlans / limit),
        totalItems: totalAstologerBookPlans,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting astrologer book plans:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get astrologer book plan by ID
const getAstologerBookPlanById = async (req, res) => {
  try {
    const { id } = req.params;

    const astologerBookPlan = await Astologer_book_Plan.findOne({ 
      Astologer_book_Plan_id: parseInt(id), 
      Status: true 
    });

    if (!astologerBookPlan) {
      return res.status(404).json({
        success: false,
        message: 'Astrologer book plan not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Astrologer book plan retrieved successfully',
      data: astologerBookPlan
    });
  } catch (error) {
    console.error('Error getting astrologer book plan by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update astrologer book plan
const updateAstologerBookPlan = async (req, res) => {
  try {
    const { id, emozi, images, PlanName, facility_1, facility_2, facility_3, Prices, Description } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Astrologer book plan ID is required'
      });
    }

    const astologerBookPlan = await Astologer_book_Plan.findOne({ 
      Astologer_book_Plan_id: parseInt(id), 
      Status: true 
    });

    if (!astologerBookPlan) {
      return res.status(404).json({
        success: false,
        message: 'Astrologer book plan not found'
      });
    }

    // Check if name is being updated and if it already exists
    if (PlanName && PlanName !== astologerBookPlan.PlanName) {
      const existingPlan = await Astologer_book_Plan.findOne({ 
        PlanName, 
        Status: true, 
        Astologer_book_Plan_id: { $ne: parseInt(id) } 
      });
      
      if (existingPlan) {
        return res.status(400).json({
          success: false,
          message: 'Plan with this name already exists'
        });
      }
    }

    const updateData = {
      ...(emozi && { emozi }),
      ...(images && { images }),
      ...(PlanName && { PlanName }),
      ...(facility_1 && { facility_1 }),
      ...(facility_2 && { facility_2 }),
      ...(facility_3 && { facility_3 }),
      ...(Prices && { Prices: Number(Prices) }),
      ...(Description && { Description }),
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedAstologerBookPlan = await Astologer_book_Plan.findOneAndUpdate(
      { Astologer_book_Plan_id: parseInt(id) },
      updateData,
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Astrologer book plan updated successfully',
      data: updatedAstologerBookPlan
    });
  } catch (error) {
    console.error('Error updating astrologer book plan:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete astrologer book plan (hard delete)
const deleteAstologerBookPlan = async (req, res) => {
  try {
    const { id } = req.params;

    const astologerBookPlan = await Astologer_book_Plan.findOne({ 
      Astologer_book_Plan_id: parseInt(id) 
    });

    if (!astologerBookPlan) {
      return res.status(404).json({
        success: false,
        message: 'Astrologer book plan not found'
      });
    }

    await Astologer_book_Plan.deleteOne({ Astologer_book_Plan_id: parseInt(id) });

    res.status(200).json({
      success: true,
      message: 'Astrologer book plan deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting astrologer book plan:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete astrologer book plan (deactivate)
const softDeleteAstologerBookPlan = async (req, res) => {
  try {
    const { id } = req.params;

    const astologerBookPlan = await Astologer_book_Plan.findOne({ 
      Astologer_book_Plan_id: parseInt(id), 
      Status: true 
    });

    if (!astologerBookPlan) {
      return res.status(404).json({
        success: false,
        message: 'Astrologer book plan not found'
      });
    }

    astologerBookPlan.Status = false;
    astologerBookPlan.UpdatedBy = req.user?.user_id;
    astologerBookPlan.UpdatedAt = new Date();
    await astologerBookPlan.save();

    res.status(200).json({
      success: true,
      message: 'Astrologer book plan deactivated successfully'
    });
  } catch (error) {
    console.error('Error deactivating astrologer book plan:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createAstologerBookPlan,
  getAllAstologerBookPlans,
  getAstologerBookPlanById,
  updateAstologerBookPlan,
  deleteAstologerBookPlan,
  softDeleteAstologerBookPlan
};
