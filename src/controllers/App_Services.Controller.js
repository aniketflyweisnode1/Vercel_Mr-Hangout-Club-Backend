const App_Services = require('../models/App_Services.Model');
const User = require('../models/User.Model');

// Helper function to populate App_Services relations
const populateAppServicesRelations = async (service) => {
  const serviceObj = service.toObject ? service.toObject() : service;

  // Fetch CreateBy user data
  if (service.CreateBy) {
    const createByUser = await User.findOne({ User_id: service.CreateBy });
    serviceObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (service.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: service.UpdatedBy });
    serviceObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return serviceObj;
};

// Create new app service
const createAppService = async (req, res) => {
  try {
    const { Service_name, Description } = req.body;
    const userId = req.user.user_id;

    const newAppService = new App_Services({
      Service_name,
      Description,
      CreateBy: userId
    });

    const savedAppService = await newAppService.save();

    // Populate relations manually
    const serviceWithRelations = await populateAppServicesRelations(savedAppService);

    res.status(201).json({
      success: true,
      message: 'App service created successfully',
      data: serviceWithRelations
    });
  } catch (error) {
    console.error('Error creating app service:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update app service
const updateAppService = async (req, res) => {
  try {
    const { Service_id, ...updateData } = req.body;
    const userId = req.user.user_id;

    if (!Service_id) {
      return res.status(400).json({
        success: false,
        message: 'Service_id is required in request body'
      });
    }

    // Check if service exists
    const existingService = await App_Services.findOne({ Service_id: parseInt(Service_id) });
    if (!existingService) {
      return res.status(404).json({
        success: false,
        message: 'App service not found'
      });
    }

    updateData.UpdatedBy = userId;

    const updatedAppService = await App_Services.findOneAndUpdate(
      { Service_id: parseInt(Service_id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const serviceWithRelations = await populateAppServicesRelations(updatedAppService);

    res.json({
      success: true,
      message: 'App service updated successfully',
      data: serviceWithRelations
    });
  } catch (error) {
    console.error('Error updating app service:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get app service by ID
const getAppServiceById = async (req, res) => {
  try {
    const { id } = req.params;

    const appService = await App_Services.findOne({ 
      Service_id: parseInt(id),
      Status: true 
    });

    if (!appService) {
      return res.status(404).json({
        success: false,
        message: 'App service not found'
      });
    }

    // Populate relations manually
    const serviceWithRelations = await populateAppServicesRelations(appService);

    res.json({
      success: true,
      data: serviceWithRelations
    });
  } catch (error) {
    console.error('Error getting app service by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all app services
const getAllAppServices = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { Service_name: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    const appServices = await App_Services.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const servicesWithRelations = await Promise.all(appServices.map(populateAppServicesRelations));

    const total = await App_Services.countDocuments(query);

    res.status(200).json({
      success: true,
      data: servicesWithRelations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error getting all app services:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createAppService,
  updateAppService,
  getAppServiceById,
  getAllAppServices
};
