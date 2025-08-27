const Emozis = require('../models/Emozis.Model');
const User = require('../models/User.Model');

// Create a new emoji
const createEmoji = async (req, res) => {
  try {
    const { emozi, name, Description } = req.body;

    // Validate required fields
    if (!emozi || !name) {
      return res.status(400).json({
        success: false,
        message: 'Emoji and name are required'
      });
    }

    const emoji = new Emozis({
      emozi,
      name,
      Description,
      CreateBy: req.user.user_id
    });

    await emoji.save();

    res.status(201).json({
      success: true,
      message: 'Emoji created successfully',
      data: emoji
    });
  } catch (error) {
    console.error('Error creating emoji:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all emojis with pagination and search
const getAllEmojis = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.$or = [
        { emozi: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } }
      ];
    }

    const emojis = await Emozis.find(query)
      .sort({ Emozi_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Manually populate user data
    const populatedEmojis = await Promise.all(emojis.map(async (emoji) => {
      const creator = await User.findOne({ User_id: emoji.CreateBy }, 'name email mobile');
      const updater = emoji.UpdatedBy ? await User.findOne({ User_id: emoji.UpdatedBy }, 'name email mobile') : null;

      return {
        ...emoji.toObject(),
        CreateBy: creator,
        UpdatedBy: updater
      };
    }));

    const totalEmojis = await Emozis.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Emojis retrieved successfully',
      data: populatedEmojis,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalEmojis / limit),
        totalItems: totalEmojis,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting emojis:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get emoji by ID
const getEmojiById = async (req, res) => {
  try {
    const { id } = req.params;

    const emoji = await Emozis.findOne({ 
      Emozi_id: parseInt(id), 
      Status: true 
    });

    if (!emoji) {
      return res.status(404).json({
        success: false,
        message: 'Emoji not found'
      });
    }

    // Manually populate user data
    const creator = await User.findOne({ User_id: emoji.CreateBy }, 'name email mobile');
    const updater = emoji.UpdatedBy ? await User.findOne({ User_id: emoji.UpdatedBy }, 'name email mobile') : null;

    const populatedEmoji = {
      ...emoji.toObject(),
      CreateBy: creator,
      UpdatedBy: updater
    };

    res.status(200).json({
      success: true,
      message: 'Emoji retrieved successfully',
      data: populatedEmoji
    });
  } catch (error) {
    console.error('Error getting emoji by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update emoji
const updateEmoji = async (req, res) => {
  try {
    const { id, emozi, name, Description } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Emoji ID is required'
      });
    }

    const emoji = await Emozis.findOne({ 
      Emozi_id: parseInt(id), 
      Status: true 
    });

    if (!emoji) {
      return res.status(404).json({
        success: false,
        message: 'Emoji not found'
      });
    }

    const updateData = {
      ...(emozi && { emozi }),
      ...(name && { name }),
      ...(Description && { Description }),
      UpdatedBy: req.user.user_id,
      UpdatedAt: new Date()
    };

    const updatedEmoji = await Emozis.findOneAndUpdate(
      { Emozi_id: parseInt(id) },
      updateData,
      { new: true }
    );

    // Manually populate user data
    const creator = await User.findOne({ User_id: updatedEmoji.CreateBy }, 'name email mobile');
    const updater = updatedEmoji.UpdatedBy ? await User.findOne({ User_id: updatedEmoji.UpdatedBy }, 'name email mobile') : null;

    const populatedUpdatedEmoji = {
      ...updatedEmoji.toObject(),
      CreateBy: creator,
      UpdatedBy: updater
    };

    res.status(200).json({
      success: true,
      message: 'Emoji updated successfully',
      data: populatedUpdatedEmoji
    });
  } catch (error) {
    console.error('Error updating emoji:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createEmoji,
  getAllEmojis,
  getEmojiById,
  updateEmoji
};
