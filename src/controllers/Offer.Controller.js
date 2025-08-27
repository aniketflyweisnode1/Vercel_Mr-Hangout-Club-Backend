const Offer = require('../models/Offer.Model');
const Offer_type = require('../models/Offer_type.Model');
const User = require('../models/User.Model');

// Helper function to populate Offer relations
const populateOfferRelations = async (offer) => {
  const offerObj = offer.toObject ? offer.toObject() : offer;

  // Fetch offer type data
  const offerType = await Offer_type.findOne({ offer_type_id: offer.offer_type_id });
  offerObj.offerType = offerType ? { name: offerType.name, offer_type_id: offerType.offer_type_id } : null;

  // Fetch CreateBy user data
  if (offer.CreateBy) {
    const createByUser = await User.findOne({ User_id: offer.CreateBy });
    offerObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (offer.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: offer.UpdatedBy });
    offerObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return offerObj;
};

// Create a new offer
const createOffer = async (req, res) => {
  try {
    const {
      offer_type_id,
      title,
      offer_text,
      price,
      earning_type,
      offer_emozi,
      Description,
      expiryDate,
      Status = true
    } = req.body;

    // Validate offer_type_id
    const offerType = await Offer_type.findOne({ 
      offer_type_id: offer_type_id, 
      Status: true 
    });
    if (!offerType) {
      return res.status(400).json({
        success: false,
        message: 'Offer type not found'
      });
    }

    const offerData = {
      offer_type_id: Number(offer_type_id),
      title,
      offer_text,
      price: Number(price),
      earning_type,
      offer_emozi,
      Description,
      expiryDate: new Date(expiryDate),
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const offer = new Offer(offerData);
    await offer.save();

    // Populate relations manually
    const offerWithRelations = await populateOfferRelations(offer);

    res.status(201).json({
      success: true,
      message: 'Offer created successfully',
      data: offerWithRelations
    });

  } catch (error) {
    console.error('Error creating offer:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all offers
const getAllOffers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, offer_type_id, earning_type } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { offer_text: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } },
        { offer_emozi: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // Offer type filter
    if (offer_type_id) {
      query.offer_type_id = Number(offer_type_id);
    }

    // Earning type filter
    if (earning_type) {
      query.earning_type = earning_type;
    }

    const offers = await Offer.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const offersWithRelations = await Promise.all(offers.map(populateOfferRelations));

    const total = await Offer.countDocuments(query);

    res.status(200).json({
      success: true,
      data: offersWithRelations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error fetching offers:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get offer by ID
const getOfferById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const offer = await Offer.findOne({ offer_id: parseInt(id) });

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found'
      });
    }

    // Populate relations manually
    const offerWithRelations = await populateOfferRelations(offer);

    res.status(200).json({
      success: true,
      data: offerWithRelations
    });

  } catch (error) {
    console.error('Error fetching offer:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update offer
const updateOffer = async (req, res) => {
  try {
    const { 
      id, 
      offer_type_id,
      title,
      offer_text,
      price,
      earning_type,
      offer_emozi,
      Description,
      expiryDate,
      Status 
    } = req.body;

    // Check if offer exists
    const existingOffer = await Offer.findOne({ offer_id: id });
    if (!existingOffer) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found'
      });
    }

    // Validate offer_type_id if provided
    if (offer_type_id) {
      const offerType = await Offer_type.findOne({ 
        offer_type_id: parseInt(offer_type_id), 
        Status: true 
      });
      if (!offerType) {
        return res.status(400).json({
          success: false,
          message: 'Offer type not found'
        });
      }
    }

    const updateData = {
      ...req.body,
      offer_type_id: offer_type_id ? Number(offer_type_id) : undefined,
      price: price ? Number(price) : undefined,
      expiryDate: expiryDate ? new Date(expiryDate) : undefined,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedOffer = await Offer.findOneAndUpdate(
      { offer_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const offerWithRelations = await populateOfferRelations(updatedOffer);

    res.status(200).json({
      success: true,
      message: 'Offer updated successfully',
      data: offerWithRelations
    });

  } catch (error) {
    console.error('Error updating offer:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete offer
const deleteOffer = async (req, res) => {
  try {
    const { id } = req.params;

    const offer = await Offer.findOne({ offer_id: parseInt(id) });
    if (!offer) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found'
      });
    }

    await Offer.findOneAndDelete({ offer_id: parseInt(id) });

    res.status(200).json({
      success: true,
      message: 'Offer deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting offer:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete offer (update status to false)
const softDeleteOffer = async (req, res) => {
  try {
    const { id } = req.params;

    const offer = await Offer.findOne({ offer_id: parseInt(id) });
    if (!offer) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found'
      });
    }

    const updatedOffer = await Offer.findOneAndUpdate(
      { offer_id: parseInt(id) },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    // Populate relations manually
    const offerWithRelations = await populateOfferRelations(updatedOffer);

    res.status(200).json({
      success: true,
      message: 'Offer deactivated successfully',
      data: offerWithRelations
    });

  } catch (error) {
    console.error('Error deactivating offer:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createOffer,
  getAllOffers,
  getOfferById,
  updateOffer,
  deleteOffer,
  softDeleteOffer
};
