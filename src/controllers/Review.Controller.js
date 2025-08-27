const Review = require('../models/Review.Model');
const Review_type = require('../models/Review_type.Model');
const User = require('../models/User.Model');

// Helper function to populate Review relations
const populateReviewRelations = async (review) => {
  const reviewObj = review.toObject ? review.toObject() : review;

  // Fetch review type data
  const reviewType = await Review_type.findOne({ Review_type_id: review.Review_type_id });
  reviewObj.reviewType = reviewType ? { 
    Review_type_id: reviewType.Review_type_id,
    emozi: reviewType.emozi,
    type: reviewType.type,
    Description: reviewType.Description
  } : null;

  // Fetch CreateBy user data
  if (review.CreateBy) {
    const createByUser = await User.findOne({ User_id: review.CreateBy });
    reviewObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (review.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: review.UpdatedBy });
    reviewObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return reviewObj;
};

// Create new review with auth
const createReview = async (req, res) => {
  try {
    const { Emozi, Review_type_id, ReviewFor_id, Description } = req.body;
    const userId = req.user.user_id;

    // Validate user exists
    const user = await User.findOne({ User_id: parseInt(userId), Status: true });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    // Validate review type exists
    const reviewType = await Review_type.findOne({ 
      Review_type_id: parseInt(Review_type_id), 
      Status: true 
    });
    if (!reviewType) {
      return res.status(400).json({
        success: false,
        message: 'Review type not found'
      });
    }

    const newReview = new Review({
      Emozi,
      Review_type_id: parseInt(Review_type_id),
      ReviewFor_id: parseInt(ReviewFor_id),
      Description,
      CreateBy: userId
    });

    const savedReview = await newReview.save();

    // Populate relations manually
    const reviewWithRelations = await populateReviewRelations(savedReview);

    res.status(201).json({
      success: true,
      message: 'Review created successfully',
      data: reviewWithRelations
    });
  } catch (error) {
    console.error('Error creating review:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update review with auth
const updateReview = async (req, res) => {
  try {
    const { Review_id, ...updateData } = req.body;
    const userId = req.user.user_id;

    if (!Review_id) {
      return res.status(400).json({
        success: false,
        message: 'Review_id is required in request body'
      });
    }

    // Check if review exists
    const existingReview = await Review.findOne({ Review_id: parseInt(Review_id) });
    if (!existingReview) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    updateData.UpdatedBy = userId;

    // Validate review type if provided
    if (updateData.Review_type_id) {
      const reviewType = await Review_type.findOne({ 
        Review_type_id: parseInt(updateData.Review_type_id), 
        Status: true 
      });
      if (!reviewType) {
        return res.status(400).json({
          success: false,
          message: 'Review type not found'
        });
      }
      updateData.Review_type_id = parseInt(updateData.Review_type_id);
    }

    // Handle ReviewFor_id conversion
    if (updateData.ReviewFor_id) {
      updateData.ReviewFor_id = parseInt(updateData.ReviewFor_id);
    }

    const updatedReview = await Review.findOneAndUpdate(
      { Review_id: parseInt(Review_id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const reviewWithRelations = await populateReviewRelations(updatedReview);

    res.json({
      success: true,
      message: 'Review updated successfully',
      data: reviewWithRelations
    });
  } catch (error) {
    console.error('Error updating review:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get review by ID with auth
const getReviewById = async (req, res) => {
  try {
    const { id } = req.params;

    const review = await Review.findOne({ 
      Review_id: parseInt(id),
      Status: true 
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Populate relations manually
    const reviewWithRelations = await populateReviewRelations(review);

    res.json({
      success: true,
      data: reviewWithRelations
    });
  } catch (error) {
    console.error('Error getting review by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all reviews
const getAllReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, Review_type_id, ReviewFor_id } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { Description: { $regex: search, $options: 'i' } },
        { Emozi: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // Review type filter
    if (Review_type_id) {
      query.Review_type_id = parseInt(Review_type_id);
    }

    // Review for filter
    if (ReviewFor_id) {
      query.ReviewFor_id = parseInt(ReviewFor_id);
    }

    const reviews = await Review.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const reviewsWithRelations = await Promise.all(reviews.map(populateReviewRelations));

    const total = await Review.countDocuments(query);

    res.status(200).json({
      success: true,
      data: reviewsWithRelations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error getting all reviews:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createReview,
  updateReview,
  getReviewById,
  getAllReviews
};
