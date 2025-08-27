const Gift_Send_user = require('../models/Gift_Send_user.Model');
const User = require('../models/User.Model');
const Gift = require('../models/Gift.Model');

// Helper function to populate Gift_Send_user relations
const populateGiftSendUserRelations = async (giftSendUser) => {
  const giftSendUserObj = giftSendUser.toObject ? giftSendUser.toObject() : giftSendUser;

  // Fetch To_user data
  const toUser = await User.findOne({ User_id: giftSendUser.To_user_id });
  giftSendUserObj.toUser = toUser ? { name: toUser.name, email: toUser.email } : null;

  // Fetch From_user data
  const fromUser = await User.findOne({ User_id: giftSendUser.From_user_id });
  giftSendUserObj.fromUser = fromUser ? { name: fromUser.name, email: fromUser.email } : null;

  // Fetch Gift data
  const gift = await Gift.findOne({ Gift_id: giftSendUser.Gift_id });
  giftSendUserObj.gift = gift ? { 
    Gift_id: gift.Gift_id,
    Name: gift.Name,
    Price: gift.Price,
    Emozi: gift.Emozi
  } : null;

  // Fetch CreateBy user data
  if (giftSendUser.CreateBy) {
    const createByUser = await User.findOne({ User_id: giftSendUser.CreateBy });
    giftSendUserObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (giftSendUser.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: giftSendUser.UpdatedBy });
    giftSendUserObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return giftSendUserObj;
};

// Create new gift send user with auth
const createGiftSendUser = async (req, res) => {
  try {
    const { To_user_id, From_user_id, Gift_id, Description } = req.body;
    const userId = req.user.user_id;

    // Validate user exists
    const user = await User.findOne({ User_id: parseInt(userId), Status: true });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    // Validate To_user exists
    const toUser = await User.findOne({ User_id: parseInt(To_user_id), Status: true });
    if (!toUser) {
      return res.status(400).json({
        success: false,
        message: 'To user not found'
      });
    }

    // Validate From_user exists
    const fromUser = await User.findOne({ User_id: parseInt(From_user_id), Status: true });
    if (!fromUser) {
      return res.status(400).json({
        success: false,
        message: 'From user not found'
      });
    }

    // Validate Gift exists
    const gift = await Gift.findOne({ 
      Gift_id: parseInt(Gift_id), 
      Status: true 
    });
    if (!gift) {
      return res.status(400).json({
        success: false,
        message: 'Gift not found'
      });
    }

    const newGiftSendUser = new Gift_Send_user({
      To_user_id: parseInt(To_user_id),
      From_user_id: parseInt(From_user_id),
      Gift_id: parseInt(Gift_id),
      Description,
      CreateBy: userId
    });

    const savedGiftSendUser = await newGiftSendUser.save();

    // Populate relations manually
    const giftSendUserWithRelations = await populateGiftSendUserRelations(savedGiftSendUser);

    res.status(201).json({
      success: true,
      message: 'Gift send user created successfully',
      data: giftSendUserWithRelations
    });
  } catch (error) {
    console.error('Error creating gift send user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update gift send user with auth
const updateGiftSendUser = async (req, res) => {
  try {
    const { Gift_Send_user_id, ...updateData } = req.body;
    const userId = req.user.user_id;

    if (!Gift_Send_user_id) {
      return res.status(400).json({
        success: false,
        message: 'Gift_Send_user_id is required in request body'
      });
    }

    // Check if gift send user exists
    const existingGiftSendUser = await Gift_Send_user.findOne({ Gift_Send_user_id: parseInt(Gift_Send_user_id) });
    if (!existingGiftSendUser) {
      return res.status(404).json({
        success: false,
        message: 'Gift send user not found'
      });
    }

    updateData.UpdatedBy = userId;

    // Validate To_user if provided
    if (updateData.To_user_id) {
      const toUser = await User.findOne({ User_id: parseInt(updateData.To_user_id), Status: true });
      if (!toUser) {
        return res.status(400).json({
          success: false,
          message: 'To user not found'
        });
      }
      updateData.To_user_id = parseInt(updateData.To_user_id);
    }

    // Validate From_user if provided
    if (updateData.From_user_id) {
      const fromUser = await User.findOne({ User_id: parseInt(updateData.From_user_id), Status: true });
      if (!fromUser) {
        return res.status(400).json({
          success: false,
          message: 'From user not found'
        });
      }
      updateData.From_user_id = parseInt(updateData.From_user_id);
    }

    // Validate Gift if provided
    if (updateData.Gift_id) {
      const gift = await Gift.findOne({ 
        Gift_id: parseInt(updateData.Gift_id), 
        Status: true 
      });
      if (!gift) {
        return res.status(400).json({
          success: false,
          message: 'Gift not found'
        });
      }
      updateData.Gift_id = parseInt(updateData.Gift_id);
    }

    // Validate accepted_Status if provided
    if (updateData.accepted_Status && !['Pending', 'Accepted', 'Reject'].includes(updateData.accepted_Status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid accepted_Status value'
      });
    }

    const updatedGiftSendUser = await Gift_Send_user.findOneAndUpdate(
      { Gift_Send_user_id: parseInt(Gift_Send_user_id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const giftSendUserWithRelations = await populateGiftSendUserRelations(updatedGiftSendUser);

    res.json({
      success: true,
      message: 'Gift send user updated successfully',
      data: giftSendUserWithRelations
    });
  } catch (error) {
    console.error('Error updating gift send user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get gift send user by ID with auth
const getGiftSendUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const giftSendUser = await Gift_Send_user.findOne({ 
      Gift_Send_user_id: parseInt(id),
      Status: true 
    });

    if (!giftSendUser) {
      return res.status(404).json({
        success: false,
        message: 'Gift send user not found'
      });
    }

    // Populate relations manually
    const giftSendUserWithRelations = await populateGiftSendUserRelations(giftSendUser);

    res.json({
      success: true,
      data: giftSendUserWithRelations
    });
  } catch (error) {
    console.error('Error getting gift send user by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all gift send users
const getAllGiftSendUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, To_user_id, From_user_id, Gift_id, accepted_Status } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { Description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // To_user filter
    if (To_user_id) {
      query.To_user_id = parseInt(To_user_id);
    }

    // From_user filter
    if (From_user_id) {
      query.From_user_id = parseInt(From_user_id);
    }

    // Gift filter
    if (Gift_id) {
      query.Gift_id = parseInt(Gift_id);
    }

    // Accepted status filter
    if (accepted_Status) {
      query.accepted_Status = accepted_Status;
    }

    const giftSendUsers = await Gift_Send_user.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const giftSendUsersWithRelations = await Promise.all(giftSendUsers.map(populateGiftSendUserRelations));

    const total = await Gift_Send_user.countDocuments(query);

    res.status(200).json({
      success: true,
      data: giftSendUsersWithRelations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error getting all gift send users:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createGiftSendUser,
  updateGiftSendUser,
  getGiftSendUserById,
  getAllGiftSendUsers
};
