const Offer_type = require('../models/Offer_type.Model');
const User = require('../models/User.Model');

// Helper function to populate Offer_type relations
const populateOfferTypeRelations = async (offerType) => {
  const offerTypeObj = offerType.toObject ? offerType.toObject() : offerType;
  
  // Fetch CreateBy user data
  if (offerType.CreateBy) {
    const createByUser = await User.findOne({ User_id: offerType.CreateBy });
    offerTypeObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }
  
  // Fetch UpdatedBy user data
  if (offerType.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: offerType.UpdatedBy });
    offerTypeObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }
  
  return offerTypeObj;
};

// Create a new offer type
const createOfferType = async (req, res) => {
  try {
    const {
      name,
      Description,
      Status = true
    } = req.body;

    // Check if offer type already exists with same name
    const existingOfferType = await Offer_type.findOne({ name });

    if (existingOfferType) {
      return res.status(400).json({
        success: false,
        message: 'Offer type with this name already exists'
      });
    }

    const offerTypeData = {
      name,
      Description,
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const offerType = new Offer_type(offerTypeData);
    await offerType.save();

    res.status(201).json({
      success: true,
      message: 'Offer type created successfully',
      data: offerType
    });

  } catch (error) {
    console.error('Error creating offer type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all offer types
const getAllOfferTypes = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    const offerTypes = await Offer_type.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const offerTypesWithRelations = await Promise.all(offerTypes.map(populateOfferTypeRelations));

    const total = await Offer_type.countDocuments(query);

    res.status(200).json({
      success: true,
      data: offerTypesWithRelations,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching offer types:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get offer type by ID
const getOfferTypeById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const offerType = await Offer_type.findOne({ offer_type_id: id });

    if (!offerType) {
      return res.status(404).json({
        success: false,
        message: 'Offer type not found'
      });
    }

    // Populate relations manually
    const offerTypeWithRelations = await populateOfferTypeRelations(offerType);

    res.status(200).json({
      success: true,
      data: offerTypeWithRelations
    });

  } catch (error) {
    console.error('Error fetching offer type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update offer type
const updateOfferType = async (req, res) => {
  try {
    const { 
      id, 
      name, 
      Description, 
      Status 
    } = req.body;

    // Check if offer type exists
    const existingOfferType = await Offer_type.findOne({ offer_type_id: id });
    if (!existingOfferType) {
      return res.status(404).json({
        success: false,
        message: 'Offer type not found'
      });
    }

    // Check if name is already taken by another offer type
    if (name && name !== existingOfferType.name) {
      const duplicateOfferType = await Offer_type.findOne({
        name,
        offer_type_id: { $ne: id }
      });

      if (duplicateOfferType) {
        return res.status(400).json({
          success: false,
          message: 'Offer type with this name already exists'
        });
      }
    }

    const updateData = {
      ...req.body,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedOfferType = await Offer_type.findOneAndUpdate(
      { offer_type_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const offerTypeWithRelations = await populateOfferTypeRelations(updatedOfferType);

    res.status(200).json({
      success: true,
      message: 'Offer type updated successfully',
      data: offerTypeWithRelations
    });

  } catch (error) {
    console.error('Error updating offer type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete offer type
const deleteOfferType = async (req, res) => {
  try {
    const { id } = req.params;

    const offerType = await Offer_type.findOne({ offer_type_id: id });
    if (!offerType) {
      return res.status(404).json({
        success: false,
        message: 'Offer type not found'
      });
    }

    await Offer_type.findOneAndDelete({ offer_type_id: id });

    res.status(200).json({
      success: true,
      message: 'Offer type deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting offer type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete offer type (update status to false)
const softDeleteOfferType = async (req, res) => {
  try {
    const { id } = req.params;

    const offerType = await Offer_type.findOne({ offer_type_id: id });
    if (!offerType) {
      return res.status(404).json({
        success: false,
        message: 'Offer type not found'
      });
    }

    const updatedOfferType = await Offer_type.findOneAndUpdate(
      { offer_type_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    // Populate relations manually
    const offerTypeWithRelations = await populateOfferTypeRelations(updatedOfferType);

    res.status(200).json({
      success: true,
      message: 'Offer type deactivated successfully',
      data: offerTypeWithRelations
    });

  } catch (error) {
    console.error('Error deactivating offer type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createOfferType,
  getAllOfferTypes,
  getOfferTypeById,
  updateOfferType,
  deleteOfferType,
  softDeleteOfferType
};
