const Kundli_service = require('../models/Kundli_service.Model');
const User = require('../models/User.Model');

// Create a new kundli service
const createKundliService = async (req, res) => {
  try {
    const { Kundli_Plans, emozi, service } = req.body;

    // Check if service with same name already exists
    const existingService = await Kundli_service.findOne({ service, Status: true });
    if (existingService) {
      return res.status(400).json({
        success: false,
        message: 'Service with this name already exists'
      });
    }

    const kundliService = new Kundli_service({
      Kundli_Plans: Kundli_Plans || [],
      emozi,
      service,
      CreateBy: req.user?.user_id,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    });

    await kundliService.save();

    res.status(201).json({
      success: true,
      message: 'Kundli service created successfully',
      data: kundliService
    });
  } catch (error) {
    console.error('Error creating kundli service:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all kundli services with pagination and search
const getAllKundliServices = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.$or = [
        { service: { $regex: search, $options: 'i' } },
        { emozi: { $regex: search, $options: 'i' } }
      ];
    }

    const kundliServices = await Kundli_service.find(query)
      .sort({ Kundli_service_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Manually populate user data
    const populatedKundliServices = await Promise.all(kundliServices.map(async (service) => {
      const creator = await User.findOne({ User_id: service.CreateBy }, 'name email mobile');
      const updater = service.UpdatedBy ? await User.findOne({ User_id: service.UpdatedBy }, 'name email mobile') : null;

      return {
        ...service.toObject(),
        CreateBy: creator,
        UpdatedBy: updater
      };
    }));

    const totalKundliServices = await Kundli_service.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Kundli services retrieved successfully',
      data: populatedKundliServices,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalKundliServices / limit),
        totalItems: totalKundliServices,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting kundli services:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get kundli service by ID
const getKundliServiceById = async (req, res) => {
  try {
    const { id } = req.params;

    const kundliService = await Kundli_service.findOne({ 
      Kundli_service_id: parseInt(id), 
      Status: true 
    });

    if (!kundliService) {
      return res.status(404).json({
        success: false,
        message: 'Kundli service not found'
      });
    }

    // Manually populate user data
    const creator = await User.findOne({ User_id: kundliService.CreateBy }, 'name email mobile');
    const updater = kundliService.UpdatedBy ? await User.findOne({ User_id: kundliService.UpdatedBy }, 'name email mobile') : null;

    const populatedKundliService = {
      ...kundliService.toObject(),
      CreateBy: creator,
      UpdatedBy: updater
    };

    res.status(200).json({
      success: true,
      message: 'Kundli service retrieved successfully',
      data: populatedKundliService
    });
  } catch (error) {
    console.error('Error getting kundli service by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update kundli service
const updateKundliService = async (req, res) => {
  try {
    const { id, Kundli_Plans, emozi, service } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Kundli service ID is required'
      });
    }

    const kundliService = await Kundli_service.findOne({ 
      Kundli_service_id: parseInt(id), 
      Status: true 
    });

    if (!kundliService) {
      return res.status(404).json({
        success: false,
        message: 'Kundli service not found'
      });
    }

    // Check if service name is being updated and if it already exists
    if (service && service !== kundliService.service) {
      const existingService = await Kundli_service.findOne({ 
        service, 
        Status: true, 
        Kundli_service_id: { $ne: parseInt(id) } 
      });
      
      if (existingService) {
        return res.status(400).json({
          success: false,
          message: 'Service with this name already exists'
        });
      }
    }

    const updateData = {
      ...(Kundli_Plans && { Kundli_Plans }),
      ...(emozi && { emozi }),
      ...(service && { service }),
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedKundliService = await Kundli_service.findOneAndUpdate(
      { Kundli_service_id: parseInt(id) },
      updateData,
      { new: true }
    );

    // Manually populate user data
    const creator = await User.findOne({ User_id: updatedKundliService.CreateBy }, 'name email mobile');
    const updater = updatedKundliService.UpdatedBy ? await User.findOne({ User_id: updatedKundliService.UpdatedBy }, 'name email mobile') : null;

    const populatedUpdatedKundliService = {
      ...updatedKundliService.toObject(),
      CreateBy: creator,
      UpdatedBy: updater
    };

    res.status(200).json({
      success: true,
      message: 'Kundli service updated successfully',
      data: populatedUpdatedKundliService
    });
  } catch (error) {
    console.error('Error updating kundli service:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createKundliService,
  getAllKundliServices,
  getKundliServiceById,
  updateKundliService
};
