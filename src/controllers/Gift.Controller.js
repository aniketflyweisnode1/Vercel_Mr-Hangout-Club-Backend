const Gift = require('../models/Gift.Model');
const Gift_type = require('../models/Gift_type.Model');
const User = require('../models/User.Model');

// Helper function to populate Gift relations
const populateGiftRelations = async (gift) => {
  const giftObj = gift.toObject ? gift.toObject() : gift;

  // Fetch gift type data
  const giftType = await Gift_type.findOne({ Gift_type_id: gift.Gift_type_id });
  giftObj.giftType = giftType ? { 
    Gift_type_id: giftType.Gift_type_id,
    emozi: giftType.emozi,
    type_name: giftType.type_name
  } : null;

  // Fetch CreateBy user data
  if (gift.CreateBy) {
    const createByUser = await User.findOne({ User_id: gift.CreateBy });
    giftObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (gift.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: gift.UpdatedBy });
    giftObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return giftObj;
};

// Create new gift with auth
const createGift = async (req, res) => {
  try {
    const { Gift_type_id, Emozi, Name, Price, Description } = req.body;
    const userId = req.user.user_id;

    // Validate user exists
    const user = await User.findOne({ User_id: parseInt(userId), Status: true });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    // Validate gift type exists
    const giftType = await Gift_type.findOne({ 
      Gift_type_id: parseInt(Gift_type_id), 
      Status: true 
    });
    if (!giftType) {
      return res.status(400).json({
        success: false,
        message: 'Gift type not found'
      });
    }

    const newGift = new Gift({
      Gift_type_id: parseInt(Gift_type_id),
      Emozi,
      Name,
      Price: parseFloat(Price),
      Description,
      CreateBy: userId
    });

    const savedGift = await newGift.save();

    // Populate relations manually
    const giftWithRelations = await populateGiftRelations(savedGift);

    res.status(201).json({
      success: true,
      message: 'Gift created successfully',
      data: giftWithRelations
    });
  } catch (error) {
    console.error('Error creating gift:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update gift with auth
const updateGift = async (req, res) => {
  try {
    const { Gift_id, ...updateData } = req.body;
    const userId = req.user.user_id;

    if (!Gift_id) {
      return res.status(400).json({
        success: false,
        message: 'Gift_id is required in request body'
      });
    }

    // Check if gift exists
    const existingGift = await Gift.findOne({ Gift_id: parseInt(Gift_id) });
    if (!existingGift) {
      return res.status(404).json({
        success: false,
        message: 'Gift not found'
      });
    }

    updateData.UpdatedBy = userId;

    // Validate gift type if provided
    if (updateData.Gift_type_id) {
      const giftType = await Gift_type.findOne({ 
        Gift_type_id: parseInt(updateData.Gift_type_id), 
        Status: true 
      });
      if (!giftType) {
        return res.status(400).json({
          success: false,
          message: 'Gift type not found'
        });
      }
      updateData.Gift_type_id = parseInt(updateData.Gift_type_id);
    }

    // Handle Price conversion
    if (updateData.Price) {
      updateData.Price = parseFloat(updateData.Price);
    }

    const updatedGift = await Gift.findOneAndUpdate(
      { Gift_id: parseInt(Gift_id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const giftWithRelations = await populateGiftRelations(updatedGift);

    res.json({
      success: true,
      message: 'Gift updated successfully',
      data: giftWithRelations
    });
  } catch (error) {
    console.error('Error updating gift:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get gift by ID with auth
const getGiftById = async (req, res) => {
  try {
    const { id } = req.params;

    const gift = await Gift.findOne({ 
      Gift_id: parseInt(id),
      Status: true 
    });

    if (!gift) {
      return res.status(404).json({
        success: false,
        message: 'Gift not found'
      });
    }

    // Populate relations manually
    const giftWithRelations = await populateGiftRelations(gift);

    res.json({
      success: true,
      data: giftWithRelations
    });
  } catch (error) {
    console.error('Error getting gift by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all gifts
const getAllGifts = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, Gift_type_id, minPrice, maxPrice } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { Name: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } },
        { Emozi: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // Gift type filter
    if (Gift_type_id) {
      query.Gift_type_id = parseInt(Gift_type_id);
    }

    // Price range filter
    if (minPrice || maxPrice) {
      query.Price = {};
      if (minPrice) query.Price.$gte = parseFloat(minPrice);
      if (maxPrice) query.Price.$lte = parseFloat(maxPrice);
    }

    const gifts = await Gift.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const giftsWithRelations = await Promise.all(gifts.map(populateGiftRelations));

    const total = await Gift.countDocuments(query);

    res.status(200).json({
      success: true,
      data: giftsWithRelations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error getting all gifts:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createGift,
  updateGift,
  getGiftById,
  getAllGifts
};
