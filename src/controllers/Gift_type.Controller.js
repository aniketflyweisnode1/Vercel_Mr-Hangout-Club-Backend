const Gift_type = require('../models/Gift_type.Model');
const User = require('../models/User.Model');

// Helper function to populate Gift_type relations
const populateGiftTypeRelations = async (giftType) => {
  const giftTypeObj = giftType.toObject ? giftType.toObject() : giftType;

  // Fetch CreateBy user data
  if (giftType.CreateBy) {
    const createByUser = await User.findOne({ User_id: giftType.CreateBy });
    giftTypeObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (giftType.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: giftType.UpdatedBy });
    giftTypeObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return giftTypeObj;
};

// Create new gift type with auth
const createGiftType = async (req, res) => {
  try {
    const { emozi, images, type_name, Status = true } = req.body;
    const userId = req.user.user_id;

    // Validate user exists
    const user = await User.findOne({ User_id: parseInt(userId), Status: true });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    const newGiftType = new Gift_type({
      emozi,
      images: images || [],
      type_name,
      Status, // Use Status from request body or default
      CreateBy: userId,
      CreateAt: new Date(), // Explicitly set creation timestamp
      UpdatedBy: null, // Will be set by pre-save hook
      UpdatedAt: new Date() // Will be updated by pre-save hook
    });

    const savedGiftType = await newGiftType.save();

    // Populate relations manually
    const giftTypeWithRelations = await populateGiftTypeRelations(savedGiftType);

    res.status(201).json({
      success: true,
      message: 'Gift type created successfully',
      data: giftTypeWithRelations
    });
  } catch (error) {
    console.error('Error creating gift type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update gift type with auth
const updateGiftType = async (req, res) => {
  try {
    const { Gift_type_id, ...updateData } = req.body;
    const userId = req.user.user_id;

    if (!Gift_type_id) {
      return res.status(400).json({
        success: false,
        message: 'Gift_type_id is required in request body'
      });
    }

    // Check if gift type exists
    const existingGiftType = await Gift_type.findOne({ Gift_type_id: parseInt(Gift_type_id) });
    if (!existingGiftType) {
      return res.status(404).json({
        success: false,
        message: 'Gift type not found'
      });
    }

    updateData.UpdatedBy = userId;

    const updatedGiftType = await Gift_type.findOneAndUpdate(
      { Gift_type_id: parseInt(Gift_type_id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const giftTypeWithRelations = await populateGiftTypeRelations(updatedGiftType);

    res.json({
      success: true,
      message: 'Gift type updated successfully',
      data: giftTypeWithRelations
    });
  } catch (error) {
    console.error('Error updating gift type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get gift type by ID with auth
const getGiftTypeById = async (req, res) => {
  try {
    const { id } = req.params;

    const giftType = await Gift_type.findOne({ 
      Gift_type_id: parseInt(id),
      Status: true 
    });

    if (!giftType) {
      return res.status(404).json({
        success: false,
        message: 'Gift type not found'
      });
    }

    // Populate relations manually
    const giftTypeWithRelations = await populateGiftTypeRelations(giftType);

    res.json({
      success: true,
      data: giftTypeWithRelations
    });
  } catch (error) {
    console.error('Error getting gift type by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all gift types
const getAllGiftTypes = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, type_name } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { type_name: { $regex: search, $options: 'i' } },
        { emozi: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // Type name filter
    if (type_name) {
      query.type_name = type_name;
    }

    const giftTypes = await Gift_type.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const giftTypesWithRelations = await Promise.all(giftTypes.map(populateGiftTypeRelations));

    const total = await Gift_type.countDocuments(query);

    res.status(200).json({
      success: true,
      data: giftTypesWithRelations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error getting all gift types:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get gift types by Astrologer ID with auth
const getGiftTypesByAstrologerId = async (req, res) => {
  try {
    const { astrologerId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    // Validate astrologer exists
    const astrologer = await User.findOne({ 
      User_id: parseInt(astrologerId), 
      Status: true 
    });
    
    if (!astrologer) {
      return res.status(404).json({
        success: false,
        message: 'Astrologer not found'
      });
    }

    // Get gift types created by this astrologer
    const giftTypes = await Gift_type.find({ 
      CreateBy: parseInt(astrologerId),
      Status: true 
    })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const giftTypesWithRelations = await Promise.all(giftTypes.map(populateGiftTypeRelations));

    const total = await Gift_type.countDocuments({ 
      CreateBy: parseInt(astrologerId),
      Status: true 
    });

    res.status(200).json({
      success: true,
      data: giftTypesWithRelations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error getting gift types by astrologer ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get gift types by authenticated user
const getGiftTypesByAuth = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { page = 1, limit = 10 } = req.query;

    // Get gift types created by authenticated user
    const giftTypes = await Gift_type.find({ 
      CreateBy: parseInt(userId),
      Status: true 
    })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const giftTypesWithRelations = await Promise.all(giftTypes.map(populateGiftTypeRelations));

    const total = await Gift_type.countDocuments({ 
      CreateBy: parseInt(userId),
      Status: true 
    });

    res.status(200).json({
      success: true,
      data: giftTypesWithRelations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error getting gift types by auth:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createGiftType,
  updateGiftType,
  getGiftTypeById,
  getAllGiftTypes,
  getGiftTypesByAstrologerId,
  getGiftTypesByAuth
};
