const Review_type = require('../models/Review_type.Model');
const User = require('../models/User.Model');

// Helper function to populate Review_type relations
const populateReviewTypeRelations = async (reviewType) => {
  const reviewTypeObj = reviewType.toObject ? reviewType.toObject() : reviewType;

  // Fetch CreateBy user data
  if (reviewType.CreateBy) {
    const createByUser = await User.findOne({ User_id: reviewType.CreateBy });
    reviewTypeObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (reviewType.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: reviewType.UpdatedBy });
    reviewTypeObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return reviewTypeObj;
};

// Create new review type with auth
const createReviewType = async (req, res) => {
  try {
    const { emozi, images, type, Description, Status = true } = req.body;
    const userId = req.user.user_id;

    // Validate user exists
    const user = await User.findOne({ User_id: parseInt(userId), Status: true });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    const newReviewType = new Review_type({
      emozi,
      images: images || [],
      type,
      Description,
      Status, // Use Status from request body or default
      CreateBy: userId,
      CreateAt: new Date(), // Explicitly set creation timestamp
      UpdatedBy: null, // Will be set by pre-save hook
      UpdatedAt: new Date() // Will be updated by pre-save hook
    });

    const savedReviewType = await newReviewType.save();

    // Populate relations manually
    const reviewTypeWithRelations = await populateReviewTypeRelations(savedReviewType);

    res.status(201).json({
      success: true,
      message: 'Review type created successfully',
      data: reviewTypeWithRelations
    });
  } catch (error) {
    console.error('Error creating review type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update review type with auth
const updateReviewType = async (req, res) => {
  try {
    const { Review_type_id, ...updateData } = req.body;
    const userId = req.user.user_id;

    if (!Review_type_id) {
      return res.status(400).json({
        success: false,
        message: 'Review_type_id is required in request body'
      });
    }

    // Check if review type exists
    const existingReviewType = await Review_type.findOne({ Review_type_id: parseInt(Review_type_id) });
    if (!existingReviewType) {
      return res.status(404).json({
        success: false,
        message: 'Review type not found'
      });
    }

    updateData.UpdatedBy = userId;

    const updatedReviewType = await Review_type.findOneAndUpdate(
      { Review_type_id: parseInt(Review_type_id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const reviewTypeWithRelations = await populateReviewTypeRelations(updatedReviewType);

    res.json({
      success: true,
      message: 'Review type updated successfully',
      data: reviewTypeWithRelations
    });
  } catch (error) {
    console.error('Error updating review type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get review type by ID with auth
const getReviewTypeById = async (req, res) => {
  try {
    const { id } = req.params;

    const reviewType = await Review_type.findOne({ 
      Review_type_id: parseInt(id),
      Status: true 
    });

    if (!reviewType) {
      return res.status(404).json({
        success: false,
        message: 'Review type not found'
      });
    }

    // Populate relations manually
    const reviewTypeWithRelations = await populateReviewTypeRelations(reviewType);

    res.json({
      success: true,
      data: reviewTypeWithRelations
    });
  } catch (error) {
    console.error('Error getting review type by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all review types
const getAllReviewTypes = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, type } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { Description: { $regex: search, $options: 'i' } },
        { emozi: { $regex: search, $options: 'i' } },
        { type: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // Type filter
    if (type) {
      query.type = type;
    }

    const reviewTypes = await Review_type.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const reviewTypesWithRelations = await Promise.all(reviewTypes.map(populateReviewTypeRelations));

    const total = await Review_type.countDocuments(query);

    res.status(200).json({
      success: true,
      data: reviewTypesWithRelations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error getting all review types:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get review types by Astrologer ID with auth
const getReviewTypesByAstrologerId = async (req, res) => {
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

    // Get review types created by this astrologer
    const reviewTypes = await Review_type.find({ 
      CreateBy: parseInt(astrologerId),
      Status: true 
    })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const reviewTypesWithRelations = await Promise.all(reviewTypes.map(populateReviewTypeRelations));

    const total = await Review_type.countDocuments({ 
      CreateBy: parseInt(astrologerId),
      Status: true 
    });

    res.status(200).json({
      success: true,
      data: reviewTypesWithRelations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error getting review types by astrologer ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get review types by authenticated user
const getReviewTypesByAuth = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { page = 1, limit = 10 } = req.query;

    // Get review types created by authenticated user
    const reviewTypes = await Review_type.find({ 
      CreateBy: parseInt(userId),
      Status: true 
    })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const reviewTypesWithRelations = await Promise.all(reviewTypes.map(populateReviewTypeRelations));

    const total = await Review_type.countDocuments({ 
      CreateBy: parseInt(userId),
      Status: true 
    });

    res.status(200).json({
      success: true,
      data: reviewTypesWithRelations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error getting review types by auth:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createReviewType,
  updateReviewType,
  getReviewTypeById,
  getAllReviewTypes,
  getReviewTypesByAstrologerId,
  getReviewTypesByAuth
};
