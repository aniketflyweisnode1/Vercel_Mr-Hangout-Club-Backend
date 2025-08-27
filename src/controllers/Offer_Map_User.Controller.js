const Offer_Map_User = require('../models/Offer_Map_User.Model');
const Offer = require('../models/Offer.Model');
const User = require('../models/User.Model');

// Helper function to populate Offer_Map_User relations
const populateOfferMapUserRelations = async (offerMapUser) => {
  const offerMapUserObj = offerMapUser.toObject ? offerMapUser.toObject() : offerMapUser;

  // Fetch offer data
  const offer = await Offer.findOne({ offer_id: offerMapUser.offer_id });
  offerMapUserObj.offer = offer ? { 
    title: offer.title, 
    offer_text: offer.offer_text, 
    price: offer.price,
    earning_type: offer.earning_type,
    offer_emozi: offer.offer_emozi,
    offer_id: offer.offer_id
  } : null;

  // Fetch user data
  const user = await User.findOne({ User_id: offerMapUser.User_id });
  offerMapUserObj.user = user ? { name: user.name, email: user.email, User_id: user.User_id } : null;

  // Fetch CreateBy user data
  if (offerMapUser.CreateBy) {
    const createByUser = await User.findOne({ User_id: offerMapUser.CreateBy });
    offerMapUserObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (offerMapUser.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: offerMapUser.UpdatedBy });
    offerMapUserObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return offerMapUserObj;
};

// Create a new offer map user
const createOfferMapUser = async (req, res) => {
  try {
    const {
      offer_id,
      User_id,
      Status = true
    } = req.body;

    // Validate offer_id
    const offer = await Offer.findOne({ 
      offer_id: offer_id, 
      Status: true 
    });
    if (!offer) {
      return res.status(400).json({
        success: false,
        message: 'Offer not found'
      });
    }

    // Validate User_id
    const user = await User.findOne({ 
      User_id: User_id, 
      Status: true 
    });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if mapping already exists
    const existingMapping = await Offer_Map_User.findOne({
      offer_id: offer_id,
      User_id: User_id
    });

    if (existingMapping) {
      return res.status(400).json({
        success: false,
        message: 'Offer mapping for this user already exists'
      });
    }

    const offerMapUserData = {
      offer_id: Number(offer_id),
      User_id: Number(User_id),
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const offerMapUser = new Offer_Map_User(offerMapUserData);
    await offerMapUser.save();

    res.status(201).json({
      success: true,
      message: 'Offer mapping created successfully',
      data: offerMapUser
    });

  } catch (error) {
    console.error('Error creating offer mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all offer mappings
const getAllOfferMapUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, offer_id, User_id } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { offer_id: { $regex: search, $options: 'i' } },
        { User_id: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // Offer filter
    if (offer_id) {
      query.offer_id = Number(offer_id);
    }

    // User filter
    if (User_id) {
      query.User_id = Number(User_id);
    }

    const offerMappings = await Offer_Map_User.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    const total = await Offer_Map_User.countDocuments(query);

    const populatedOfferMappings = await Promise.all(offerMappings.map(async (mapping) => {
      return await populateOfferMapUserRelations(mapping);
    }));

    res.status(200).json({
      success: true,
      data: populatedOfferMappings,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching offer mappings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get offer mapping by ID
const getOfferMapUserById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const offerMapping = await Offer_Map_User.findOne({ offer_Map_id: id });

    if (!offerMapping) {
      return res.status(404).json({
        success: false,
        message: 'Offer mapping not found'
      });
    }

    const populatedOfferMapping = await populateOfferMapUserRelations(offerMapping);

    res.status(200).json({
      success: true,
      data: populatedOfferMapping
    });

  } catch (error) {
    console.error('Error fetching offer mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update offer mapping
const updateOfferMapUser = async (req, res) => {
  try {
    const { 
      id, 
      offer_id,
      User_id,
      Status 
    } = req.body;

    // Check if offer mapping exists
    const existingMapping = await Offer_Map_User.findOne({ offer_Map_id: id });
    if (!existingMapping) {
      return res.status(404).json({
        success: false,
        message: 'Offer mapping not found'
      });
    }

    // Validate offer_id if provided
    if (offer_id) {
      const offer = await Offer.findOne({ 
        offer_id: parseInt(offer_id), 
        Status: true 
      });
      if (!offer) {
        return res.status(400).json({
          success: false,
          message: 'Offer not found'
        });
      }
    }

    // Validate User_id if provided
    if (User_id) {
      const user = await User.findOne({ 
        User_id: parseInt(User_id), 
        Status: true 
      });
      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'User not found'
        });
      }
    }

    const updateData = {
      ...req.body,
      offer_id: offer_id ? Number(offer_id) : undefined,
      User_id: User_id ? Number(User_id) : undefined,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedMapping = await Offer_Map_User.findOneAndUpdate(
      { offer_Map_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    if (updatedMapping) {
      const populatedUpdatedMapping = await populateOfferMapUserRelations(updatedMapping);
      res.status(200).json({
        success: true,
        message: 'Offer mapping updated successfully',
        data: populatedUpdatedMapping
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'Offer mapping not found after update'
      });
    }

  } catch (error) {
    console.error('Error updating offer mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete offer mapping
const deleteOfferMapUser = async (req, res) => {
  try {
    const { id } = req.params;

    const offerMapping = await Offer_Map_User.findOne({ offer_Map_id: id });
    if (!offerMapping) {
      return res.status(404).json({
        success: false,
        message: 'Offer mapping not found'
      });
    }

    await Offer_Map_User.findOneAndDelete({ offer_Map_id: id });

    res.status(200).json({
      success: true,
      message: 'Offer mapping deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting offer mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete offer mapping (update status to false)
const softDeleteOfferMapUser = async (req, res) => {
  try {
    const { id } = req.params;

    const offerMapping = await Offer_Map_User.findOne({ offer_Map_id: id });
    if (!offerMapping) {
      return res.status(404).json({
        success: false,
        message: 'Offer mapping not found'
      });
    }

    const updatedMapping = await Offer_Map_User.findOneAndUpdate(
      { offer_Map_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    if (updatedMapping) {
      const populatedUpdatedMapping = await populateOfferMapUserRelations(updatedMapping);
      res.status(200).json({
        success: true,
        message: 'Offer mapping deactivated successfully',
        data: populatedUpdatedMapping
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'Offer mapping not found after deactivation'
      });
    }

  } catch (error) {
    console.error('Error deactivating offer mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createOfferMapUser,
  getAllOfferMapUsers,
  getOfferMapUserById,
  updateOfferMapUser,
  deleteOfferMapUser,
  softDeleteOfferMapUser
};
