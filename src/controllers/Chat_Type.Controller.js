const Chat_Type = require('../models/Chat_Type.Model');
const User = require('../models/User.Model');

// Helper function to populate user data
const populateUserData = async (data) => {
  if (data.CreateBy) {
    const createByUser = await User.findOne({ User_id: data.CreateBy });
    data.CreateBy = createByUser ? {
      User_id: createByUser.User_id,
      name: createByUser.name,
      email: createByUser.email
    } : null;
  }
  if (data.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: data.UpdatedBy });
    data.UpdatedBy = updatedByUser ? {
      User_id: updatedByUser.User_id,
      name: updatedByUser.name,
      email: updatedByUser.email
    } : null;
  }
  return data;
};

// Create new chat type
const createChatType = async (req, res) => {
  try {
    // Check if Chat_Type model is properly imported
    if (!Chat_Type || typeof Chat_Type.findOne !== 'function') {
      console.error('Chat_Type model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const {
      Chat_Type: chatTypeName,
      Chat_Type_emozi,
      Description,
      Status = true
    } = req.body;

    // Check if chat type already exists
    const existingChatType = await Chat_Type.findOne({ Chat_Type: chatTypeName.trim() });
    if (existingChatType) {
      return res.status(400).json({
        success: false,
        message: 'Chat type already exists'
      });
    }

    const chatTypeData = {
      Chat_Type: chatTypeName.trim(),
      Chat_Type_emozi: Chat_Type_emozi.trim(),
      Description: Description.trim(),
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const chatType = new Chat_Type(chatTypeData);
    await chatType.save();

    // Populate user data
    const populatedData = await populateUserData(chatType.toObject());

    res.status(201).json({
      success: true,
      message: 'Chat type created successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error creating chat type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all chat types with search and pagination
const getAllChatTypes = async (req, res) => {
  try {
    // Check if Chat_Type model is properly imported
    if (!Chat_Type || typeof Chat_Type.find !== 'function') {
      console.error('Chat_Type model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const { page = 1, limit = 10, search, status } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    } else {
      query.Status = true; // Default to active records
    }

    if (search) {
      query.$or = [
        { Chat_Type: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } },
        { Chat_Type_emozi: { $regex: search, $options: 'i' } }
      ];
    }

    const chatTypes = await Chat_Type.find(query)
      .sort({ CreateAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Chat_Type.countDocuments(query);

    // Populate user data for each chat type
    const populatedChatTypes = await Promise.all(
      chatTypes.map(async (chatType) => {
        return await populateUserData(chatType.toObject());
      })
    );

    res.status(200).json({
      success: true,
      message: 'Chat types retrieved successfully',
      data: populatedChatTypes,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting chat types:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get chat type by ID
const getChatTypeById = async (req, res) => {
  try {
    // Check if Chat_Type model is properly imported
    if (!Chat_Type || typeof Chat_Type.findOne !== 'function') {
      console.error('Chat_Type model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const { id } = req.params;
    
    // Validate that id is provided and is a valid number
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        message: 'ID is required and must be a valid number'
      });
    }

    const chatTypeId = parseInt(id);
    const chatType = await Chat_Type.findOne({ Chat_Type_id: chatTypeId });

    if (!chatType) {
      return res.status(404).json({
        success: false,
        message: 'Chat type not found'
      });
    }

    // Populate user data
    const populatedData = await populateUserData(chatType.toObject());

    res.status(200).json({
      success: true,
      message: 'Chat type retrieved successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error getting chat type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update chat type
const updateChatType = async (req, res) => {
  try {
    // Check if Chat_Type model is properly imported
    if (!Chat_Type || typeof Chat_Type.findOne !== 'function') {
      console.error('Chat_Type model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const { 
      id, 
      Chat_Type: chatTypeName, 
      Chat_Type_emozi, 
      Description, 
      Status 
    } = req.body;

    // Validate that id is provided and is a valid number
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        message: 'ID is required and must be a valid number'
      });
    }

    const chatTypeId = parseInt(id);

    // Check if chat type exists
    const existingChatType = await Chat_Type.findOne({ Chat_Type_id: chatTypeId });
    if (!existingChatType) {
      return res.status(404).json({
        success: false,
        message: 'Chat type not found'
      });
    }

    // Check if name is already taken by another chat type
    if (chatTypeName && chatTypeName !== existingChatType.Chat_Type) {
      const duplicateChatType = await Chat_Type.findOne({
        Chat_Type: chatTypeName,
        Chat_Type_id: { $ne: chatTypeId }
      });

      if (duplicateChatType) {
        return res.status(400).json({
          success: false,
          message: 'Chat type with this name already exists'
        });
      }
    }

    const updateData = {
      UpdatedBy: req.user?.user_id || null,
      UpdatedAt: new Date()
    };

    if (chatTypeName) updateData.Chat_Type = chatTypeName.trim();
    if (Chat_Type_emozi) updateData.Chat_Type_emozi = Chat_Type_emozi.trim();
    if (Description) updateData.Description = Description.trim();
    if (Status !== undefined) updateData.Status = Status;

    const updatedChatType = await Chat_Type.findOneAndUpdate(
      { Chat_Type_id: chatTypeId },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate user data
    const populatedData = await populateUserData(updatedChatType.toObject());

    res.status(200).json({
      success: true,
      message: 'Chat type updated successfully',
      data: populatedData
    });

  } catch (error) {
    console.error('Error updating chat type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete chat type
const deleteChatType = async (req, res) => {
  try {
    // Check if Chat_Type model is properly imported
    if (!Chat_Type || typeof Chat_Type.findOne !== 'function') {
      console.error('Chat_Type model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const { id } = req.params;
    
    // Validate that id is provided and is a valid number
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        message: 'ID is required and must be a valid number'
      });
    }

    const chatTypeId = parseInt(id);

    const chatType = await Chat_Type.findOne({ Chat_Type_id: chatTypeId });
    if (!chatType) {
      return res.status(404).json({
        success: false,
        message: 'Chat type not found'
      });
    }

    await Chat_Type.findOneAndDelete({ Chat_Type_id: chatTypeId });

    res.status(200).json({
      success: true,
      message: 'Chat type deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting chat type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete chat type (update status to false)
const softDeleteChatType = async (req, res) => {
  try {
    // Check if Chat_Type model is properly imported
    if (!Chat_Type || typeof Chat_Type.findOne !== 'function') {
      console.error('Chat_Type model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const { id } = req.params;
    
    // Validate that id is provided and is a valid number
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        message: 'ID is required and must be a valid number'
      });
    }

    const chatTypeId = parseInt(id);

    const chatType = await Chat_Type.findOne({ Chat_Type_id: chatTypeId });
    if (!chatType) {
      return res.status(404).json({
        success: false,
        message: 'Chat type not found'
      });
    }

    const updatedChatType = await Chat_Type.findOneAndUpdate(
      { Chat_Type_id: chatTypeId },
      {
        Status: false,
        UpdatedBy: req.user?.user_id || null,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    // Populate user data
    const populatedData = await populateUserData(updatedChatType.toObject());

    res.status(200).json({
      success: true,
      message: 'Chat type deactivated successfully',
      data: populatedData
    });

  } catch (error) {
    console.error('Error deactivating chat type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createChatType,
  getAllChatTypes,
  getChatTypeById,
  updateChatType,
  deleteChatType,
  softDeleteChatType
};